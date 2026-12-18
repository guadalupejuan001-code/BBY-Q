// Adaptador Genesis V1. La raíz de un proyecto sin Git puede ser / en worktree.
import {fromV1} from './observer-normalize.mjs';
import {scope} from './scope.mjs';
export const BBYQObserver=async({client,directory,worktree})=>{
  const opt=scope(directory||worktree);if(!opt)return {};
  const seen=new Set();
  const collector=opt.make(async id=>{
    if(!seen.has(id))return null;
    const arg={path:{id},query:{directory:opt.root}};
    const s=await client.session.get(arg);
    if(s.error||!opt.allowed(s.data,id,s.data?.directory))return null;
    const r=await client.session.messages(arg);
    if(!Array.isArray(r.data)||r.error)throw Error('Sesión inaccesible');
    return r.data;
  },fromV1);
  return {event:async({event})=>{
    const d=event.properties,i=d?.info;
    if(event.type==='session.created' && i?.id && opt.allowed(i,i.id,i.directory))seen.add(i.id);
    if(event.type==='session.deleted')seen.delete(i?.id);
    const done=event.type==='message.updated'&&i?.role==='assistant'&&Number.isFinite(i?.time?.completed);
    const idle=event.type==='session.idle'||(event.type==='session.status'&&d?.status?.type==='idle');
    const id=done?i.sessionID:d?.sessionID;
    if((done||idle)&&seen.has(id))await collector.collect(id);
  },dispose:async()=>{await collector.drain();collector.stop()}};
};
