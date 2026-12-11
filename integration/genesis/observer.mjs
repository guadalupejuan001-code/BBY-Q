// Genesis A0: transport and evidence, NOT an intelligence implementation.
import { createHash, timingSafeEqual } from 'node:crypto';
import { createServer as httpServer } from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, readFileSync, chmodSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const MAX_TEXT = 16000, MAX_BODY = 65536;
const secret = /(?:-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{12,}|gh[pousr]_[A-Za-z0-9_]{12,}|github_pat_[A-Za-z0-9_]{12,}|AKIA[A-Z0-9]{16})\b|\b(?:authorization\s*:\s*bearer|(?:api[_ -]?key|access[_ -]?token|password|secret)\s*[:=])\s*\S+|(?:^|[\s/])\.env(?:[.\s/]|$)|\/\.ssh\/|\/\.aws\/|(?:^|\s)(?:printenv|env|set)(?:\s|$))/i;
const tools = new Set(['bash','write','edit']);
const ident = s => typeof s === 'string' && /^[A-Za-z0-9_.:/-]{1,180}$/.test(s);
function safe(s) {
  return typeof s === 'string' && Buffer.byteLength(s) <= MAX_TEXT && !secret.test(s);
}
export function normalize(raw) {
  if (!raw || raw.v !== 1 || raw.source !== 'opencode' ||
      ![raw.session,raw.message,raw.part].every(ident) ||
      !['user','assistant'].includes(raw.role)) return null;
  const e = {v:1,source:'opencode',session:raw.session,message:raw.message,part:raw.part,role:raw.role};
  for (const k of ['provider','model']) {
    if (raw[k] != null) { if (!ident(raw[k])) return null; e[k]=raw[k]; }
  }
  if (raw.kind === 'dialogue') {
    if (!safe(raw.text) || !raw.text.trim()) return null;
    return {...e,kind:'dialogue',text:raw.text};
  }
  if (raw.kind !== 'tool' || raw.role !== 'assistant' || !tools.has(raw.tool) ||
      !['completed','error'].includes(raw.status) || !raw.input ||
      typeof raw.input !== 'object' || Array.isArray(raw.input) || !safe(raw.output)) return null;
  const keys = raw.tool === 'bash' ? ['command','workdir'] :
    raw.tool === 'write' ? ['filePath','content'] : ['filePath','oldString','newString'];
  const required = raw.tool === 'bash' ? ['command'] : keys;
  if (required.some(k => typeof raw.input[k] !== 'string')) return null;
  const input = {};
  for (const k of keys) {
    if (raw.input[k] == null) continue;
    if (!safe(raw.input[k])) return null;
    input[k] = raw.input[k];
  }
  // The model/tool's reported completion is not proof that the user's task succeeded.
  return {...e,kind:'tool',tool:raw.tool,status:raw.status,input,output:raw.output,
    exitCode:Number.isInteger(raw.exitCode) ? raw.exitCode : null};
}
export function fromV1(messages, session) {
  if (!Array.isArray(messages) || !ident(session)) return [];
  const result = [];
  for (const m of messages) {
    const i = m?.info;
    if (!i || i.sessionID !== session || !ident(i.id) || i.summary ||
        !['user','assistant'].includes(i.role) || !Array.isArray(m.parts)) continue;
    if (i.role === 'assistant' && !Number.isFinite(i.time?.completed)) continue;
    for (const p of m.parts) {
      if (!p || p.synthetic || p.ignored || p.sessionID !== session ||
          p.messageID !== i.id || !ident(p.id)) continue;
      const base = {v:1,source:'opencode',session,message:i.id,part:p.id,role:i.role,
        provider:i.providerID ?? i.model?.providerID,model:i.modelID ?? i.model?.modelID};
      let event;
      if (p.type === 'text') event = normalize({...base,kind:'dialogue',text:p.text});
      else if (p.type === 'tool' && p.state) {
        const s = p.state;
        event = normalize({...base,kind:'tool',tool:p.tool,status:s.status,input:s.input,
          output:s.status === 'error' ? s.error : s.output,
          exitCode:s.metadata?.exitCode ?? s.metadata?.exit});
      }
      // No reasoning, attachments, raw metadata, system prompts, headers or environment dumps.
      if (event) result.push(event);
    }
  }
  return result;
}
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
        learnedSkills:0,phase:'capture-only'};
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
  },{});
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
