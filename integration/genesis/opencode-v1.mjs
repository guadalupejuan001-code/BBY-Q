// Install in one authorized project's .opencode/plugins directory.
// OpenCode V1 adapter: no mutation, no tool execution.
import { readFileSync, realpathSync } from 'node:fs';
import { fromV1 } from './observer-normalize.mjs';
import {makeCollector,sender} from './collector.mjs';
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
  const collector=makeCollector({
    normalize:fromV1,send:sender(token),
    load:async id=>{
      if(!admitted.has(id))return null;
      const session=await client.session.get({path:{id},query:{directory:root}});
      if(session.error||session.data?.id!==id||session.data.directory!==root||session.data.parentID)return null;
      const response=await client.session.messages({path:{id},query:{directory:root}});
      if(!Array.isArray(response.data)||response.error)throw Error('session read failed');
      return response.data;
    },
    warn:async()=>{await client.app.log({body:{service:'bbyq-observer',level:'warn',message:'Observer import incomplete; retry on next completion'}});}
  });
  return {event:async({event})=>{
    // Explicit project opt-in applies only to new top-level sessions in this worktree.
    if(event.type==='session.created'){
      const i=event.properties?.info;
      if(i?.id && !i.parentID && i.directory===root)admitted.add(i.id);
    }
    if(event.type==='session.idle'||(event.type==='session.status'&&event.properties?.status?.type==='idle')){
      const id=event.properties?.sessionID;if(admitted.has(id))void collector.collect(id);
    }
  },dispose:async()=>{collector.stop();await collector.drain();}};
};
