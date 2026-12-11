// Shared bounded delivery. Source adapters supply only authorized session snapshots.
export function makeCollector({load,normalize,send,warn=()=>{},maxSessions=128}) {
 const active=new Map(), pending=new Set();
 let stopped=false;
 async function run(id) {
   do {
     pending.delete(id);
     try{
       const snapshot=await load(id);
       if(!snapshot||stopped)break;
       for(const record of normalize(snapshot,id)){
         if(stopped)break;
         await send(record);
       }
     }catch{try{await warn();}catch{}}
   }while(!stopped&&pending.has(id));
 }
 return {
   collect(id){
     if(stopped||typeof id!=='string')return Promise.resolve();
     if(active.has(id)){pending.add(id);return active.get(id);}
     if(active.size>=maxSessions)return Promise.resolve();
     const job=Promise.resolve().then(()=>run(id)).finally(()=>{active.delete(id);pending.delete(id);});
     active.set(id,job);return job;
   },
   stop(){stopped=true;pending.clear();},
   async drain(){await Promise.allSettled([...active.values()]);}
 };
}
export function sender(token){
 return async record=>{
   const r=await fetch('http://127.0.0.1:8765/v1/experience',{
     method:'POST',redirect:'error',signal:AbortSignal.timeout(2500),
     headers:{authorization:'Bearer '+token,'content-type':'application/json'},
     body:JSON.stringify(record)
   });
   if(!r.ok)throw Error('experience rejected');
   const receipt=await r.json();
   if(receipt.accepted!==true)throw Error('no receipt');
 };
}
