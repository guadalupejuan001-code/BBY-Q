// Candidate V2 adapter following the documented Plugin.setup and session.context API.
// No hooks that intercept model traffic, no writes to the session, no tool execution.
import {readFileSync,realpathSync} from 'node:fs';
import {fromV2} from './observer-normalize.mjs';
import {makeCollector,sender} from './collector.mjs';
export default {
 id:'bbyq.genesis.observer',
 async setup(ctx){
   let root,token;
   try{
     if(process.env.BBYQ_OBSERVE!=='1'||!process.env.BBYQ_OBSERVE_PROJECT)return;
     root=realpathSync(process.env.BBYQ_OBSERVE_PROJECT);
     if(realpathSync(ctx.location.directory)!==root)return;
     token=readFileSync(process.env.BBYQ_OBSERVER_TOKEN_FILE,'utf8').trim();
     if(token.length<32)return;
   }catch{return;}
   // Explicit IDs for initial V2 rollout. Never import arbitrary global history.
   const admitted=new Set((process.env.BBYQ_OBSERVE_SESSIONS??'').split(',').filter(Boolean));
   const controller=new AbortController();
   const collector=makeCollector({
     normalize:fromV2,send:sender(token),
     load:async id=>{
       if(!admitted.has(id))return null;
       const session=await ctx.session.get({sessionID:id});
       if(session?.id!==id||session.parentID||session.location?.directory!==root)return null;
       return ctx.session.context({sessionID:id});
     },
     warn:()=>console.warn('BBY Q Observer V2: incomplete import; retry on next completion')
   });
   const done=['session.execution.succeeded','session.execution.failed','session.execution.interrupted','session.idle'];
   void (async()=>{
     try{
       for await(const event of ctx.event.subscribe({types:done,signal:controller.signal})){
         const id=event.data?.sessionID;
         if(done.includes(event.type)&&admitted.has(id)&&event.location?.directory===root)void collector.collect(id);
       }
     }catch{if(!controller.signal.aborted)console.warn('BBY Q Observer V2: event stream interrupted');}
   })();
   return ()=>{controller.abort();collector.stop();};
 }
};
