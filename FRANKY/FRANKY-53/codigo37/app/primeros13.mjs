// Modelos pequeños de las primeras ediciones de Genesis.
import {answer,abstain,integer,record,check,ask} from './nucleo13.mjs';
function transduce(m,x){
 check(typeof x==='string'&&x.length&&x.length<=1024&&!/[\p{C}\p{Zl}\p{Zp}]/u.test(x));
 const ts=x.match(/[\p{L}_][\p{L}\p{N}_]*|\p{Nd}+|\s+|[^\s\p{L}\p{N}_]/gu)??[];
 check(ts.join('')===x&&ts.length<=192);
 const kind=t=>/^\p{Nd}+$/u.test(t)?'digit':/^\s+$/u.test(t)?'space':/^[\p{L}_]/u.test(t)?(/\p{Nd}/u.test(t)?'mixed':'word'):'punct';
 const types=ts.map(kind),id=c=>c==='word'||c==='mixed';
 function atom([f,c,k,...tail]){
   if(f===4)return k;
   if(f===3){
     let last=-1;const matches=[];
     for(let i=0;i<ts.length;i++)if(id(types[i])||types[i]==='digit'){
       if(last>=0&&last+1<i&&ts[last]===k&&ts.slice(last+1,i).join('')===tail[0])matches.push(i);
       last=id(types[i])?i:-1
     }
     if(matches.length!==1)return null;
     const i=matches[0];
     if(c==='sequence'){
       let j=i;
       while(j<ts.length&&types[j]!=='space'){
         if((j-i)%2?!tail.slice(1).includes(ts[j]):!id(types[j]))return null;
         j++
       }
       return (j-i)%2?ts.slice(i,j).join(''):null
     }
     if(tail.length>1&&ts[i+1]!==tail[1])return null;
     return (c==='identifier'?id(types[i]):types[i]===c)?ts[i]:null
   }
   const values=f<2?ts:ts.filter((_,i)=>types[i]===c);
   const j=k<0?values.length+k:k;
   if(j<0||j>=values.length||tail.some(([d,sep])=>values[j+d]!==sep))return null;
   return kind(values[j])===c?values[j]:null
 }
 let result='';
 for(const group of m.options){
   const choices=group.map(atom);
   if(new Set(choices).size!==1||choices[0]==null)return abstain('Los selectores no coinciden sobre el campo.');
   result+=choices[0]
 }
 return answer(result)
}
function words(s){
 if(typeof s!=='string'||!s||new TextEncoder().encode(s).length>512)return [];
 s=s.normalize('NFC').toLowerCase();if(/[^a-záéíóúñü¿?.,!¡\s]/u.test(s))return [];
 return s.match(/[a-záéíóúñü]+/gu)??[]
}
function focus(m,x){
 const w=words(x);if(w.length>32||w.some(k=>!m.vocab.includes(k)))return abstain();
 const keys=new Set([...w,...w.slice(1).map((v,i)=>w[i]+' '+v)]);
 const hits=[...keys].filter(k=>Object.hasOwn(m.votes,k)).map(k=>m.votes[k]);
 return hits.length>=2&&new Set(hits).size===1?answer(hits[0]):abstain()
}
function cursor(m,x){
 record(x,['pasos','previo','pregunta']);const n=integer(x.pasos,1,4096),v=integer(x.previo,-1,n-1),w=words(x.pregunta);
 if(w.some(k=>!Object.hasOwn(m.votes,k)))return abstain();
 const votes=new Set(w.map(k=>m.votes[k]).filter(i=>i>=0));
 const j=[0,n-1,v-1,v,v<0?-1:v+1][[...votes][0]];
 return votes.size===1&&j>=0&&j<n?answer(j):abstain()
}
function q12(m,x){
 check(Array.isArray(x)&&x.length===64&&x.every(t=>Number.isFinite(t)&&t>=-1&&t<=1),'Se esperan 64 números entre −1 y 1.');
 const features=Array(8).fill(0);let seed=m.seed;
 for(let i=0;i<64;i++){
   seed=(Math.imul(seed,1103515245)+12345)&0x7fffffff;
   features[(i%4)+4*(i>>5)]+=(seed<1073741824?-x[i]:x[i])
 }
 const p=m.params;
 function hidden(h){
   let sum=0;
   for(let i=4*h;i<4*h+4;i++)sum+=p[i]*features[i];
   if(p.length>8)for(let i=32*h;i<32*h+32;i++)sum+=p[8+i]*x[i];
   // Valor esperado analítico del observable tras la rotación del estado GHZ.
   return Math.sin(sum)
 }
 return answer((hidden(0)+hidden(1))*.5)
}
function policy(m,x,run){
 const keys=['inicio','meta','a','b','contexto','horizonte'];record(x,[...keys,'excluir']);
 const missing=keys.filter(k=>x[k]==null);if(missing.length)return ask(missing);
 const start=integer(x.inicio,0,31),goal=integer(x.meta,0,31),ctx=integer(x.contexto,0,m.cost.length-1);
 const a=integer(x.a,1,6),b=integer(x.b,1,6),h=integer(x.horizonte,1,32),skip=integer(x.excluir??-1,-1,m.effects.length-1);
 const trans=Array.from({length:32},(_,s)=>m.effects.map(k=>run(k,[s,a,b,0,0,0,0,0]).value));
 const cost=m.cost[ctx],choices=[[]];
 let scores=trans.map((_,s)=>s===goal?0:Infinity);
 for(let i=1;i<=h;i++){
   const pick=[];
   scores=trans.map((row,s)=>{
     if(s===goal)return 0;
     let best=Infinity;
     row.forEach((next,j)=>{
       if(j===skip||cost[j]<=0||next<0||next>=32)return;
       const val=cost[j]+scores[next];
       if(val<best){best=val;pick[s]=j}
     });
     return best
   });
   choices.push(pick)
 }
 let cur=start,paid=0;const moves=[];
 for(let i=h;i>0&&cur!==goal;i--){
   const j=choices[i][cur];if(j==null)break;
   paid+=cost[j];cur=trans[cur][j];moves.push([m.effects[j],cur])
 }
 return answer({alcanza:cur===goal,coste:paid,pasos:moves})
}
export function early(c,x,run){
 const m=c.run;
 switch(c.rep){
  case 'policy':return policy(m,x,run);
  case 'q12':return q12(m,x);
  case 'focus':return focus(m,x);
  case 'transduction':return transduce(m,x);
  case 'reliability':{
    record(x,['metodo','nueva','separador']);const j=m.methods.indexOf(x.metodo);
    check(j>=0&&typeof x.nueva==='boolean'&&typeof x.separador==='boolean');
    return answer(m.rates[j][Number(x.nueva)+2*Number(x.separador)])
  }
  case 'language':{
    if(m.votes)return cursor(m,x);
    record(x,['evento']);if(typeof x.evento!=='string'||!Object.hasOwn(m.events,x.evento))return abstain('Se necesita un evento verificado del banco.');
    const [ctx,a,b]=m.events[x.evento],line=m.table[ctx*10+a*2+b];return line?answer(line):abstain()
  }
  default:return abstain()
 }
}
