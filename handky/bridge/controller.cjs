'use strict';
// Headless state for the commander and four floating hands. Keep this in the trusted host.
const {runMission,readPanel,catalog}=require('./franky.cjs');
const {performance}=require('node:perf_hooks');

function createController(options){
  const {home,project,key,onChange=()=>{},onEvent=()=>{}}=options;
  const context={home,project,key};
  const slots=()=>Array.from({length:4},(_,i)=>({
    hand:i+1,status:'idle',task:null,phase:null,elapsed_ms:0,gesture:'idle',completed:0,failed:0
  }));
  let hands=slots(),abort=null,mission='idle',history=[],order=0;
  const started=new Map();
  const state=()=>({
    mission,order,busy:!!abort,
    hands:hands.map(h=>({...h,elapsed_ms:started.has(h.hand)?
      Math.max(0,Math.floor(performance.now()-started.get(h.hand))):h.elapsed_ms})),
    history:history.map(row=>({...row}))
  });
  function apply(e){
    order=e.order;
    const h=hands[e.hand-1];
    if(e.event.startsWith('mission_'))mission=e.event;
    if(e.event==='brain_contract'){
      h.status='ready';h.gesture='think';h.brain_pid=e.brain_pid;
    }
    if(e.event==='task_started'){
      Object.assign(h,{task:e.task,label:e.label,tool:e.tool,action:e.action,status:'working',
        gesture:e.gesture,phase:'running',progress:null,error:null,elapsed_ms:0,elapsed_ns:null});
      started.set(h.hand,performance.now());
    }
    if(e.event==='task_phase'){
      h.phase=e.phase;
      if(e.detail?.total>0)h.progress={completed:e.detail.completed,total:e.detail.total};
    }
    if(['task_verified','task_failed','task_blocked'].includes(e.event)){
      if(e.event!=='task_blocked'){
        started.delete(h.hand);
        h.status=e.cancelled?'cancelled':e.event==='task_verified'?'verified':'failed';
        h.elapsed_ms=Math.floor(e.elapsed_ns/1e6);h.elapsed_ns=e.elapsed_ns;
        h.gesture=h.status;h.phase=null;h.error=e.error||null;
        if(e.event==='task_verified')h.completed++;else h.failed++;
      }
      history.push({task:e.task,hand:e.hand,tool:e.tool,event:e.event,reason:e.reason,elapsed_ns:e.elapsed_ns});
    }
    if(e.event==='brain_review'||e.event==='brain_review_failed')h.review=e.event;
    onEvent(e);onChange(state());
  }
  return Object.freeze({
    catalog,state,
    read:request=>readPanel({...context,request}),
    cancel(){if(!abort)return false;abort.abort();return true;},
    async submit(plan,{allowExec=false}={}){
      if(abort)throw Error('Hay una misión activa');
      hands=slots();history=[];order=0;started.clear();
      abort=new AbortController();mission='preparing';
      try{
        onChange(state());
        return await runMission({...context,plan,allowExec,approveRestore:options.approveRestore,
                                signal:abort.signal,onEvent:apply});
      }catch(e){
        if(!['mission_verified','mission_failed','mission_cancelled'].includes(mission))
          mission=abort.signal.aborted?'mission_cancelled':'mission_rejected';
        throw e;
      }finally{
        for(const hand of hands)if(started.has(hand.hand)){
          hand.elapsed_ms=Math.floor(performance.now()-started.get(hand.hand));
          hand.status=abort.signal.aborted?'cancelled':'interrupted';hand.phase=null;
        }
        abort=null;started.clear();onChange(state());
      }
    }
  });
}
module.exports={createController};
