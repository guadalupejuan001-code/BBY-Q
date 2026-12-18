import {azar30} from './ejercicios30.mjs';
import {juegos31,marco31} from './juegos31.mjs';
import {elegir31} from './practica31.mjs';
import {episodio31,balance31} from './revision31.mjs';
// El depósito contiene listas de números. No contiene etiquetas, resultados ni la versión de prueba.
export function clave31(e){return e.j+'-'+([0,1,2,8].includes(e.j)?e.k:0)}
export function codificar31(e,x){return e.j===10?x.map((t,i)=>(4+t-e.color[i])%4):x.slice()}
export function evocar31(e,banco){
 const filas=banco[clave31(e)]||[];
 return filas.map(x=>e.j===10?x.map((t,i)=>(t+e.color[i])%4):x.slice())
}
export function prueba31(politica,banco,j,v,seed,m='auto'){
 const e=marco31(j,seed),estrategia=m==='auto'?elegir31(politica,j):m;
 const recuerdos=m==='auto'?evocar31(e,banco):[];
 const r=episodio31(j,v,seed,estrategia,recuerdos);
 return {...r,v,evocados:r.pasos.filter(p=>p.recordado).length,recordado:!!(r.hallado&&r.pasos.at(-1).recordado)}
}
export function rondaMemoria31(politica,banco,seed){
 const r=azar30(seed),orden=juegos31.map(t=>t.j);
 for(let i=orden.length-1;i>0;i--){const t=r(i+1);[orden[i],orden[t]]=[orden[t],orden[i]]}
 const filas=orden.map((j,i)=>{
  const s=r(4294967296),v=i<3?0:1+r(5);
  return prueba31(politica,banco,j,v,s)
 }).sort((a,b)=>a.j-b.j);
 return {seed,filas,...balance31(filas)}
}


// Una segunda pasada se aplica a TODA mesa sin diferencia, aun si es un control.
export function repaso31(r){
 if(r.hallado)return null;
 const metodo=r.metodo==='azar'?'hibrido':'azar';
 return episodio31(r.j,r.v,r.seed,metodo)
}
