// Install in one authorized project's .opencode/plugins directory.
// OpenCode V1 adapter: no mutation, no tool execution.
import { readFileSync, realpathSync } from 'node:fs';
import { fromV1 } from './observer-normalize.mjs';
export const BBYQObserver = async ({client,worktree}) => {
  let root;
  let token;
  try {
    if(process.env.BBYQ_OBSERVE!=='1'||!process.env.BBYQ_OBSERVE_PROJECT||!worktree)return {};
    root=realpathSync(process.env.BBYQ_OBSERVE_PROJECT);
    if(realpathSync(worktree)!==root)return {};
    token=readFileSync(process.env.BBYQ_OBSERVER_TOKEN_FILE,'utf8').trim();
    if(token.length<32)return {};
  } catch {return {};}
  const admitted=new Set((process.env.BBYQ_OBSERVE_SESSIONS??'').split(',').filter(Boolean));
  const busy=new Set();
  async function ingest(id) {
    if(!admitted.has(id)||busy.has(id))return;
    busy.add(id);
    try {
      const session=await client.session.get({path:{id},query:{directory:root}});
      if(session.error||!session.data||session.data.directory!==root||session.data.parentID)return;
      const response=await client.session.messages({path:{id},query:{directory:root}});
      if(!response.data || response.error)throw Error('session read failed');
      for(const record of fromV1(response.data,id)){
        const r=await fetch('http://127.0.0.1:8765/v1/experience',{
          method:'POST',redirect:'error',signal:AbortSignal.timeout(2500),
          headers:{authorization:'Bearer '+token,'content-type':'application/json'},
          body:JSON.stringify(record)
        });
        if(!r.ok)throw Error('ingest failed');
      }
    }catch{
      // Do not block or log sensitive content; next idle can re-read durable history.
      try {await client.app.log({body:{service:'bbyq-observer',level:'warn',message:'Observer import incomplete; retry on next idle'}});}catch{}
    }finally{busy.delete(id);}
  }
  return {event:async({event})=>{
    // Explicit project opt-in applies only to new top-level sessions in this worktree.
    if(event.type==='session.created'){
      const i=event.properties?.info;
      if(i?.id && !i.parentID && i.directory===root)admitted.add(i.id);
    }
    if(event.type==='session.idle')void ingest(event.properties?.sessionID);
  }};
};
