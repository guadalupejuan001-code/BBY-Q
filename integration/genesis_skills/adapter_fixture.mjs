// Real plugin callbacks and authenticated A0 HTTP receiver. The only simulated
// surfaces are the SDK snapshots and the isolated session completion events.
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {writeFileSync,readFileSync,realpathSync} from 'node:fs';
import {setTimeout as delay} from 'node:timers/promises';
import {once} from 'node:events';
import {api,store} from '../genesis/observer.mjs';
import {BBYQObserver} from '../genesis/opencode-v1.mjs';
import v2 from '../genesis/opencode-v2.mjs';

const root=realpathSync(process.cwd());
const texts=JSON.parse(readFileSync('samples.json','utf8'));
assert.equal(texts.length,6);
const key=randomBytes(32).toString('hex');
writeFileSync('access',key,{flag:'wx',mode:0o600});
const db=store('observed.sqlite');
const server=api(db,key);
server.listen(0,'127.0.0.1');
await once(server,'listening');
const target='http://127.0.0.1:'+server.address().port;
const original=globalThis.fetch;
let accepted=0;
// Avoid sending even a synthetic event to anyone else's listening service.
globalThis.fetch=async(url,opts)=>{
  assert.equal(url,'http://127.0.0.1:8765/v1/experience');
  const response=await original(target+'/v1/experience',opts);
  if(response.ok)accepted++;
  return response;
};
async function received(n){
  for(let k=0;k<500&&accepted<n;k++)await delay(10);
  assert.equal(accepted,n);
}
try {
  assert.equal((await original(target+'/v1/status')).status,401);
  Object.assign(process.env,{BBYQ_OBSERVE:'1',BBYQ_OBSERVE_PROJECT:root,
    BBYQ_OBSERVER_TOKEN_FILE:root+'/access',BBYQ_OBSERVE_SESSIONS:'lab-1,lab-2'});
  const a='lab-1',b='lab-2';
  const first=texts.slice(0,3).map((text,i)=>({info:{id:'a'+i,sessionID:a,role:'assistant',
    time:{completed:1},providerID:'own',modelID:'example'},parts:[
    {id:'p'+i,sessionID:a,messageID:'a'+i,type:'text',text},
    {id:'u'+i,sessionID:a,messageID:'a'+i,type:'text',text:'excluded',ignored:true}
  ]}));
  first[0].parts.push({id:'tool',sessionID:a,messageID:'a0',type:'tool',tool:'bash',
    state:{status:'completed',input:{command:'touch SHOULD_NOT_EXIST'},output:'test failed',metadata:{exitCode:1}}});
  const p1=await BBYQObserver({worktree:root,client:{session:{
    get:async()=>({data:{id:a,directory:root}}),messages:async()=>({data:first})
  },app:{log:async()=>{throw Error('failed V1')}}}});
  const signal={event:{type:'session.idle',properties:{sessionID:a}}};
  await p1.event(signal);
  await received(4);
  await p1.event(signal);
  await received(8);
  await p1.dispose();
  const second=texts.slice(3).map((text,i)=>({type:'assistant',id:'b'+i,finish:'stop',
    model:{providerID:'own',id:'example'},content:[{type:'text',text}]}));
  second.push({type:'assistant',id:'more',finish:'stop',content:[
    {type:'tool',name:'write',state:{status:'completed',input:{filePath:'never',content:'ignored'},
      content:[{type:'text',text:'tool reported completion'}]}},
    {type:'tool',name:'edit',state:{status:'running',input:{}}}
  ]});
  let reads=0;
  const stop=await v2.setup({location:{directory:root},session:{
    get:async()=>({id:b,location:{directory:root}}),context:async()=>{reads++;return second;}
  },event:{async *subscribe(){
    for(const id of ['unapproved',b]) yield {type:'session.idle',location:{directory:root},data:{sessionID:id}};
  }}});
  await received(12);
  stop();
  assert.equal(reads,1);
  assert.deepEqual(db.status(),{dialogue:6,tool:2,learnedSkills:0,phase:'capture-only'});
  console.log(JSON.stringify({adapters:['V1','V2'],sdk:'synthetic',http:'loopback',
    unauthorized_status:401,accepted,duplicates:4,...db.status()}));
} finally {
  globalThis.fetch=original;
  server.closeAllConnections();
  server.close();
  db.close();
}
