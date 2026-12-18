// Genesis A0: transport and evidence, NOT an intelligence implementation.
import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer as httpServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, chmodSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

import { normalize } from './observer-normalize.mjs';
export { normalize, fromV1 } from './observer-normalize.mjs';
const MAX_BODY=65536;
export function store(file) {
  process.umask(0o077);
  mkdirSync(dirname(resolve(file)),{recursive:true,mode:0o700});
  const db = new DatabaseSync(file);
  chmodSync(file,0o600);
  db.exec('PRAGMA journal_mode=WAL; PRAGMA synchronous=FULL; PRAGMA busy_timeout=3000; CREATE TABLE IF NOT EXISTS experience(id TEXT PRIMARY KEY, kind TEXT NOT NULL, payload TEXT NOT NULL, received INTEGER NOT NULL)');
  const put=db.prepare('INSERT OR IGNORE INTO experience VALUES(?,?,?,?)');
  return {
    ingest(raw) {
      const e=normalize(raw);
      if (!e) return {accepted:false};
      const payload=JSON.stringify(e);
      const id=createHash('sha256').update(payload).digest('hex');
      const duplicate=put.run(id,e.kind,payload,Date.now()).changes===0;
      return {accepted:true,duplicate,id};
    },
    status() {
      const rows=db.prepare('SELECT kind,count(*) AS n FROM experience GROUP BY kind').all();
      return {dialogue:rows.find(r=>r.kind==='dialogue')?.n??0,tool:rows.find(r=>r.kind==='tool')?.n??0,
        ...(rows.some(r=>r.kind==='gap')?{omitted:rows.find(r=>r.kind==='gap').n}:{}),learnedSkills:0,phase:'capture-only'};
    },
    export() { return db.prepare('SELECT id,payload,received FROM experience ORDER BY received,rowid').iterate(); },
    close() {db.close();}
  };
}
export function api(db,token) {
  if (typeof token !== 'string' || token.length < 32) throw Error('Token must have at least 32 characters');
  const expected=Buffer.from('Bearer '+token);
  return httpServer(async(req,res)=>{
    const reply=(status,value)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store'});res.end(JSON.stringify(value));};
    const supplied=Buffer.from(req.headers.authorization??'');
    if (supplied.length!==expected.length || !timingSafeEqual(supplied,expected)) return reply(401,{error:'unauthorized'});
    if (req.method==='GET' && req.url==='/v1/status') return reply(200,db.status());
    if (req.method!=='POST' || req.url!=='/v1/experience') return reply(404,{error:'not_found'});
    if (!/^application\/json(?:;|$)/i.test(req.headers['content-type']??'')) return reply(415,{error:'content_type'});
    try {
      let n=0;const chunks=[];
      for await (const chunk of req) {
        n+=chunk.length;if(n>MAX_BODY){reply(413,{error:'too_large'});return;}
        chunks.push(chunk);
      }
      const input=JSON.parse(Buffer.concat(chunks).toString('utf8'));
      const receipt=db.ingest(input);
      reply(receipt.accepted?200:422,receipt);
    } catch {if(!res.headersSent)reply(400,{error:'invalid_input'});}
  });
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  const [mode,file,tokenFile]=process.argv.slice(2);
  if(!file || !['serve','export'].includes(mode)) throw Error('serve DB TOKEN_FILE | export DB');
  if(mode==='serve' && !tokenFile) throw Error('Token file required');
  const db=store(file);
  if(mode==='export') {for(const row of db.export())console.log(JSON.stringify({...row,payload:JSON.parse(row.payload)}));db.close();}
  else {
    const server=api(db,readFileSync(tokenFile,'utf8').trim());
    server.requestTimeout=10000;server.headersTimeout=5000;
    server.listen(8765,'127.0.0.1',()=>console.log('BBY Q Observer: 127.0.0.1:8765'));
    for(const sig of ['SIGTERM','SIGINT']) process.once(sig,()=>server.close(()=>db.close()));
  }
}
