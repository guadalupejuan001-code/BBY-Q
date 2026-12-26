// Programas recuperados del banco de estados y de los descriptores de XI.
// Las acciones de un plan son etiquetas de una simulación y nunca se ejecutan.
import {answer,ask,abstain,integer,check,record} from './nucleo13.mjs';
function array(v,lo,hi){check(Array.isArray(v)&&v.length>=lo&&v.length<=hi);return v}
function text(x){check(typeof x==='string'&&x.trim()&&[...x].length<=96&&!/[\p{C}\p{Zl}\p{Zp}]/u.test(x));return x}
function op(n,a,b){
 const z=[a,a+b,a-b,a*b,Math.min(a,b),Math.max(a,b),+(a===b),+(a<b),Math.abs(a-b),+(a!==b)][n];
 check(Number.isSafeInteger(z));return z
}
export function stream(m,x){
 let state=0;const seq=[];
 for(const s of array(x,1,512)){
   const k=m.alphabet.indexOf(text(s));if(k<0)return abstain('El símbolo no pertenece al alfabeto de esta secuencia.');
   const p=2*(state*m.alphabet.length+k);state=m.table[p];seq.push(m.outputs[m.table[p+1]])
 }
 return answer(seq)
}
export function series(m,x){
 const {fields,group,limits}=m.layout,[part,code,a,b,mode,post,i,rev]=m.rule;
 const memory=new Map();
 return answer(array(x,1,4096).map(item=>{
   record(item,[group,...fields]);const key=text(item[group]);
   const row=fields.map((f,j)=>integer(item[f],...limits[j]));while(row.length<4)row.push(0);
   const id=part?key:'',old=memory.get(id),v=op(code,row[a],row[b]);
   let u;
   if(mode===6){
     const low=Math.min(old?.low??v,v),high=Math.max(old?.high??v,v);
     u=high-low;memory.set(id,{low,high})
   }else{
     u=[(old??0)+v,Math.min(old??v,v),Math.max(old??v,v),old??v,old??v,v?(old??0)+1:0][mode];
     memory.set(id,mode===4?v:u)
   }
   return rev?op(post,row[i],u):op(post,u,row[i])
 }))
}
export function paths(m,x){
 record(x,['inicio',...m.fields]);
 const start=text(x.inicio),edges=[],nodes=new Set([start]);
 for(const name of m.fields){
    const d=new Map(),r=new Map();
    for(const edge of array(x[name],0,1024)){
      const [a,b]=array(edge,2,2).map(text);nodes.add(a);nodes.add(b);check(nodes.size<=256);
      if(!d.has(a))d.set(a,new Set());if(!r.has(b))r.set(b,new Set());d.get(a).add(b);r.get(b).add(a)
    }
    edges.push(d,r)
 }
 function step(src,n){
    if(!n)return src;
    const rel=edges[(n-1)%4],seen=new Set(n>8?src:[]),queue=[...src];
    for(let i=0;i<(n<=4?src.size:queue.length);i++)for(const b of rel.get(queue[i])??[]){
       if(!seen.has(b)){seen.add(b);queue.push(b)}
    }
    return seen
 }
 const reach=(a,b)=>a?step(step(new Set([start]),a),b):new Set();
 const [a,b,c,d,o]=m.rule,left=reach(a,b),right=reach(c,d);
 return answer([...nodes].filter(v=>{
    if(v===start)return false;
    const l=left.has(v),r=right.has(v);return [l,l||r,l&&r,l&&!r,l!==r][o]
 }).sort())
}
export function choice(m,x){
 const [gate,u,v,code,a,b,order,t,sign]=m.rule,ids=new Set();
 let top=-Infinity,tie=-Infinity,winners=[];
 for(const item of array(x,1,1024)){
    record(item,['id',...m.fields]);const id=text(item.id);
    check(!ids.has(id),'Identificador repetido.');ids.add(id);
    const row=m.fields.map(k=>integer(item[k],-1000000,1000000));
    if(![true,row[u]<=row[v],row[u]<row[v],row[u]===row[v],row[u]!==row[v]][gate])continue;
    const val=op(code,row[a],row[b])*order,other=sign*row[t];
    if(val>top||(val===top&&other>tie)){winners=[];top=val;tie=other}
    if(val===top&&other===tie)winners.push(id)
 }
 return answer(winners.sort())
}
export function plan(m,x){
 record(x,['inicio','meta','sin','bloqueadas','costes']);
 const need=['inicio','meta'].filter(k=>x[k]==null);if(need.length)return ask(need);
 const mask=(xs,names)=>{
   let bits=0;
   for(const val of array(xs,0,names.length)){
     const i=names.indexOf(val);check(i!==-1&&!(bits&(1<<i)),'Revisa los nombres y evita duplicados. Valores posibles · '+names.join(', '));bits|=1<<i
   }
   return bits
 };
 const {facts,actions,rule}=m,start=mask(x.inicio,facts),yes=mask(x.meta,facts),no=mask(x.sin??[],facts);
 check((yes||no)&&!(yes&no),'Elige una meta válida y sin contradicciones.');
 const banned=mask(x.bloqueadas??[],actions),prices=x.costes??{};record(prices,actions);
 const cost=actions.map((k,i)=>{
    if(banned&(1<<i)){check(!Object.hasOwn(prices,k),'No puedes asignar un coste a una acción bloqueada.');return 0}
    return Object.hasOwn(prices,k)?integer(prices[k],1,1e6):rule[i][4]
 });
 // Mismo orden de desempate del recorrido original. Minimiza coste y después pasos.
 const pending=new Set([start]),queue=[start],best=Array(256).fill(Infinity),back=[];
 best[start]=0;let target=-1,limit=Infinity;
 for(let j=0;j<queue.length;j++){
    const state=queue[j],score=best[state];pending.delete(state);
    if(score>=limit)continue;
    if((state&yes)===yes&&!(state&no)){target=state;limit=score;continue}
    for(let i=0;i<rule.length;i++){
      const [requires,forbid,add,drop]=rule[i];
      if(!cost[i]||(state&requires)!==requires||(state&forbid))continue;
      const next=(state|add)&~drop,val=score+256*cost[i]+1;
      if(val>=limit||val>=best[next])continue;
      back[next]=[state,i];best[next]=val;
      if(!pending.has(next)){pending.add(next);queue.push(next)}
    }
 }
 if(target<0)return answer({situacion:'sin_ruta',coste:null,acciones:[],estados:[],costes:[]});
 const names=s=>facts.filter((_,j)=>s&(1<<j)),estados=[names(target)],costes=[],acciones=[];
 while(target!==start){
    const [from,i]=back[target];costes.unshift(cost[i]);acciones.unshift(actions[i]);estados.unshift(names(from));target=from
 }
 return answer({situacion:acciones.length?'plan':'logrado',coste:Math.floor(limit/256),acciones,costes,estados})
}
export function compose(m,x,cards,run){
 record(x,Object.keys(m.fields));const history=[],steps=[];
 for(const {id,wires}of m.program.steps){
   const c=cards[id],cfg=c.run,kind=c.rep;
   const keys=kind==='plan'?['escenario']:kind==='amplitude'?cfg.inputs:Object.keys(cfg.fields);
   const row={},blocked=new Map();
   for(const k of keys){
     if(Object.hasOwn(wires,k)){
       const [j,field]=wires[k],p=history[j];
       if(p.status==='answer'&&p.ports[field]!=null)row[k]=p.ports[field];
       else blocked.set(k,p.status==='answer'?abstain('No existe un recorrido válido.'):p)
     }else if(x[k]!=null)row[k]=x[k]
   }
   const absent=keys.filter(k=>row[k]==null);
   let r=absent.length&&['plan','amplitude'].includes(kind)?ask(absent):
      run(id,kind==='plan'?row.escenario:kind==='amplitude'?keys.map(k=>row[k]):row);
   if(r.status==='ask'){
     const missing=new Set();let refusal;
     for(const k of r.missing){
       const source=blocked.get(k);
       if(!source)missing.add(k);
       else if(source.status==='ask')for(const n of source.missing)missing.add(n);
       else{refusal=source;break}
     }
     r=refusal??ask([...missing])
   }
   if(r.status==='answer'){
     r.ports=kind==='amplitude'?Object.fromEntries(cfg.outputs.map((k,i)=>[k,r.value[i]])):
         kind==='plan'?{coste:r.value.coste,pasos:r.value.acciones.length,situacion:r.value.situacion}:
         typeof r.value==='object'?r.value:{value:r.value};
     steps.push({key:id,label:'Paso '+(history.length+1),value:r.ports})
   }
   history.push(r)
 }
 const last=history.at(-1);
 return last.status==='answer'?answer(last.ports[m.program.output],{steps}):last
}
