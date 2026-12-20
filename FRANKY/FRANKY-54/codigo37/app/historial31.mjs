import {mesas30,escenario30,medir30,ver30} from './ejercicios30.mjs';
import {ensayo30} from './muestreo30.mjs';
// El banco almacena solo listas reducidas de fichas de ejercicios que no cambian de alfabeto ni de ley.
// El motor de prueba recibe la fila completa y desconoce qué variante dio origen a cada ejemplo.
export function revisar31(j,v,seed,banco,plan){
 const e=escenario30(j,seed),xs=banco[j];
 let n=0;
 for(const x of xs){
  n++;
  const o=medir30(e,v,x);
  if(o.fallo)return {hallado:true,n,metodo:'memoria',x,o}
 }
 const r=ensayo30(j,v,seed,j===5?'pares':'plan',plan,32-n,false);
 return {hallado:r.hallado,n:n+r.n,metodo:r.caso?.m??null,x:r.caso?.x??null,o:r.caso?medir30(e,v,r.caso.x):null}
}
export function comparar31(seed,banco,plan){
 const casos=mesas30.map(({id},j)=>{
  const filas=[0,1,2,3].map(v=>{
   const antes=ensayo30(j,v,seed,'plan',plan,32,false),despues=revisar31(j,v,seed,banco,plan);
   return {v,antes:antes.hallado,nueva:despues.hallado,fichas:despues.x?ver30(j,despues.x):[],metodo:despues.metodo,n:despues.n}
  });
  return {id,filas}
 });
 const filas=casos.flatMap(a=>a.filas);
 return {casos,antes:filas.filter(f=>f.v&&f.antes).length,ahora:filas.filter(f=>f.v&&f.nueva).length,alarmas:filas.filter(f=>!f.v&&f.nueva).length}
}
