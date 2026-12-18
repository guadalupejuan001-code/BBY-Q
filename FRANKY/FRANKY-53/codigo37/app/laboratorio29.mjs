import {atributos29,computar29,arbol29,complejidad29,datos29,rasgos29,operar29,forma29,huella29} from './formula29.mjs';
const j=huella29;
const predict=(a,x,features)=>{try{return computar29(a,x,features)}catch{return null}};
export function muestras29(seed,n){
 let z=seed>>>0;
 const rnd=m=>{z=(Math.imul(1664525,z)+1013904223)>>>0;return (z>>>8)%m};
 return Array.from({length:n},(_,i)=>{
  const x=Array.from({length:2+rnd(7)},()=>rnd(15)-7);
  if(i%3===1)x[x.length-1]=x[0];if(i%5===0)x[1]=0;return x
 })
}
const s=[-2,-1,0,1,3];
const sondas=[[],...s.flatMap(x=>[[x],...s.map(y=>[x,y])]),[1,2,1,2],[1,2,2,3],[4,2,4],[-2,3,-2,3,3],[2,2,2,-1,1],...muestras29(15305,45)];
const banco=sondas.map(x=>[x,rasgos29(x)]);
export function inducir29(datos,extra=[]){
 datos29(datos,2);
 const f=datos.map(([x])=>rasgos29(x)),y=datos.map(([,v])=>v);
 if(y.every(t=>t===y[0])){
  const xs=new Set(datos.map(t=>j(t[0]))),x=sondas.find(x=>!xs.has(j(x)));
  return {n:0,grupos:0,provisional:true,intentos:0,consulta:{x},posibles:[]}
 }
 const sol=new Map();let intentos=0;
 function incluir(a){
  const key=j(a);if(sol.has(key))return;
  try{arbol29(a);sol.set(key,{a,c:complejidad29(a)})}catch{}
 }
 function probar(a,v){
  intentos++;if(v.some(t=>t===null||!Number.isSafeInteger(t)))return;
  if(v.every((z,i)=>z===y[i])){incluir(a);return}
  const k=v.findIndex(t=>t!==v[0]);if(k===-1)return;
  const r=(y[k]-y[0])/(v[k]-v[0]),b=y[0]-v[0]*r;
  if(!Number.isInteger(r)||r===0||Math.abs(r)>64||Math.abs(b)>10000||!Number.isSafeInteger(b))return;
  intentos++;if(v.every((z,i)=>Number.isSafeInteger(r*z)&&r*z+b===y[i]))incluir(['afin',a,r,b])
 }
 const hojas=atributos29.map((_,i)=>['f',i]);
 for(const x of [-4,-3,-2,-1,2,3,4])hojas.push(['serie',x]);
 for(const t of extra.slice(0,6)){const a=arbol29(t);if(!hojas.some(u=>j(u)===j(a)))hojas.push(a)}
 const valores=hojas.map(a=>datos.map(([x],i)=>predict(a,x,f[i])));
 for(let a=0;a<hojas.length;a++){
  const t=hojas[a],u=valores[a];
  if(u.includes(null))continue;
  probar(t,u);
  for(const op of ['abs','cuad'])probar([op,t],u.map(x=>op==='abs'?Math.abs(x):x*x));
  for(let b=0;b<=a;b++){
   const p=hojas[b],v=valores[b];if(v.includes(null))continue;
   if(a===b)continue;
   for(const op of ['+','-','*','min','max','dist']){
    let w;try{w=u.map((x,i)=>operar29(op,x,v[i]))}catch{continue}
    const e=[op,t,p];probar(e,w);
    if(op!=='dist')probar(['cuad',e],w.map(x=>x*x))
   }
  }
 }
 const candidatos=[...sol.values()].sort((a,b)=>a.c-b.c||(j(a.a)<j(b.a)?-1:1));
 if(!candidatos.length)return {intentos,n:0,grupos:0,posibles:[],consulta:null};
 const firmas=new Map(),vistos=new Set(datos.map(t=>j(t[0])));
 for(const {a,c}of candidatos){
  const col=banco.map(([x,f])=>predict(a,x,f)),firma=j(col);
  if(!firmas.has(firma))firmas.set(firma,{a,c,col})
 }
 const grupos=[...firmas.values()];let consulta=null,mejor=Infinity;
 if(grupos.length>1){
  for(let i=0;i<banco.length;i++){
   const [x]=banco[i];if(vistos.has(j(x)))continue;
   const ramas=new Map();
   for(const g of grupos){const z=g.col[i];ramas.set(z,(ramas.get(z)||0)+1)}
   if(ramas.has(null)||ramas.size<=1)continue;
   const counts=[...ramas.values()],peor=Math.max(...counts);
   const coste=peor+counts.reduce((a,b)=>a+b*b,0)/(2*grupos.length**2)+x.length*.001;
   if(coste<mejor){
    mejor=coste;const separadas=new Set(),alternativas=[];
    for(const g of grupos){if(!separadas.has(g.col[i])){separadas.add(g.col[i]);alternativas.push({a:g.a,y:g.col[i]})}if(alternativas.length>=3)break}
    consulta={x,peor,clases:ramas.size,alternativas}
   }
  }
 }
 return {intentos,n:candidatos.length,grupos:grupos.length,hipotesis:grupos[0].a,posibles:grupos.slice(0,4).map(g=>g.a),consulta}
}
export function contraste29(datos,r,controles){
 if(!r?.hipotesis||r.grupos!==1)throw Error('Aún necesito separar hipótesis con nuevas observaciones.');
 datos29(controles,3);
 const original=new Set(datos.map(([x])=>j(x)));
 if(controles.some(([x])=>original.has(j(x))))throw Error('Los controles deben ser entradas nuevas y distintas de las de ajuste.');
 const preds=controles.map(([x])=>predict(r.hipotesis,x)),i=preds.findIndex((y,i)=>y!==controles[i][1]);
 return {n:preds.length,acierta:i===-1,fallo:i<0?null:{x:controles[i][0],esperada:controles[i][1],predicha:preds[i]}}
}
export function investigar29(medir,seed=0,extra=[]){
 const history=[],vistos=new Set(),datos=[];
 const separar=x=>{if(vistos.has(j(x)))throw Error('Consulta interna repetida.');vistos.add(j(x));datos.push([x,medir(x.slice())])};
 for(const x of [[2,1,3,2,-1],[1,-2,-1,4],[-1,3,5,0,3,-2]])separar(x);
 for(let i=0;i<=9;i++){
  const r=inducir29(datos,extra);
  history.push({n:r.n,grupos:r.grupos,consulta:r.consulta?.x??null,hipotesis:r.hipotesis});
  if(r.provisional){if(i===9)break;separar(r.consulta.x);continue}
  if(!r.n)return {estado:'sin regla',history,datos};
  if(r.grupos!==1){if(!r.consulta||i===9)break;separar(r.consulta.x);continue}
  const xs=muestras29(seed^0x5157842,50).filter(x=>{if(vistos.has(j(x)))return false;vistos.add(j(x));return true}).slice(0,20);
  const pred=xs.map(x=>predict(r.hipotesis,x)),control=xs.map(x=>[x,medir(x.slice())]);
  const idx=pred.findIndex((z,i)=>z===null||z!==control[i][1]);
  return {estado:idx===-1?'verificada':'refutada',history,datos,a:r.hipotesis,pred,control,fallo:idx<0?null:{x:xs[idx],real:control[idx][1],pred:pred[idx]}}
 }
 return {estado:'ambigua',history,datos}
}
// Profesor separado. El buscador sólo tiene acceso a las medidas solicitadas.
export function caja29(id){
 if(!Number.isInteger(id)||id<0||id>999999)throw Error('Usa un número de 0 a 999999.');
 const indice=id%10,k=(Math.floor(id/10)%7)+1,b=(Math.floor(id/70)%13)-6;
 return x=>{
  const ultimo=x.at(-1)??0,primero=x[0]??0,n=x.length,total=x.reduce((a,t)=>a+t,0);
  const a=[()=>Math.max(ultimo,primero)**2,()=>Math.abs(total-n),()=>new Set(x).size**2,()=>x.reduce((s,t)=>s*2+t,0),()=>x.reduce((s,t,i)=>s+t*(i+1),0),()=>x.reduce((s,t,i)=>s+(i?Math.abs(t-x[i-1]):0),0),()=>primero*ultimo,()=>x.reduce((s,t,i)=>s+(i?t*x[i-1]:0),0),()=>x.reduce((s,t)=>s*(-3)+t,0),()=>total**2][indice]();
  return k*a+b
 }
}
export function textoHallazgo29(r){
 if(r.provisional)return 'Todas las salidas coinciden. Necesito variar la entrada antes de estimar coeficientes. ¿Qué devuelve '+j(r.consulta.x)+'?';
 if(!r.n)return 'No encontré una expresión compatible. Puedo incorporar nuevas observaciones si cambias los ejemplos.';
 const q=r.consulta;
 let s='Amplié la búsqueda. '+(r.n===1?'Queda una expresión. ':'Quedan '+r.n+' expresiones. ')+(r.grupos===1?'Las sondas muestran un solo comportamiento. ':'Las sondas distinguen '+r.grupos+' comportamientos. ');
 if(q){
  s+='Para distinguirlos, ¿qué devuelve '+j(q.x)+'?\n\n'+q.alternativas.map(t=>forma29(t.a)+' → '+t.y).join('\n')+'\n\nSon hipótesis. Responde con la salida observada. Aún no guardé una regla.'
 }else s+='Mi hipótesis es '+forma29(r.hipotesis)+'. Compruébala con tres o más controles distintos, por ejemplo «Valida con [entrada] da resultado, …».'
 return s
}
