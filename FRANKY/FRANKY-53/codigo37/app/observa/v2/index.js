// Adaptador Genesis V2. La ubicación del evento final puede faltar.
import {fromV2} from '../observer-normalize.mjs';
import {scope} from '../scope.mjs';
export default {id:'reverse.genesis.observer',async setup(ctx){
  const opt=scope(ctx.location?.directory);if(!opt)return;
  const controller=new AbortController(),seen=new Set(),excluded=new Set();
  const collector=opt.make(async id=>{
    if(!seen.has(id)||excluded.has(id))return null;
    const s=await ctx.session.get({sessionID:id});
    if(!opt.allowed(s,id,s?.location?.directory))return null;
    const history=await ctx.session.context({sessionID:id});
    if(!Array.isArray(history)||excluded.has(id))return null;
    return history;
  },fromV2);
  const done=['session.step.ended','session.execution.succeeded','session.execution.failed','session.execution.interrupted'];
  const start=['session.created','session.inbox.enqueued','session.step.started'];
  void(async()=>{
    try{
      for await(const ev of ctx.event.subscribe({types:[...start,...done,'session.moved','session.forked'],signal:controller.signal})){
        const id=ev.data?.sessionID||ev.data?.id;
        if(!id||excluded.has(id))continue;
        const dir=ev.location?.directory;
        if(['session.moved','session.forked'].includes(ev.type)||(dir&&!opt.same(dir))){excluded.add(id);seen.delete(id);continue}
        if(start.includes(ev.type)&&opt.same(dir))seen.add(id);
        if(done.includes(ev.type)&&seen.has(id))void collector.collect(id);
      }
    }catch{if(!controller.signal.aborted)console.warn('REVERSE · Se interrumpió la observación.')}
  })();
  return async()=>{controller.abort();await collector.drain();collector.stop()};
}};
