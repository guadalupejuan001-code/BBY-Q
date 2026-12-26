// Búsqueda interactiva portable. Escala el esfuerzo cuando el primer
// procedimiento no encuentra un programa corto o se solicita transferencia.
import {inventar40,ordenar40,discriminar40} from './inventar40.mjs';
import {recombinar40} from './recombinar40.mjs';
import {forma40,computar40} from './lenguaje40.mjs';
import {evidencia40} from './banco40.mjs';
const json=JSON.stringify;
const nodos=a=>a[0]==='f'||a[0]==='k'?1:1+a.slice(1).reduce((n,b)=>n+nodos(b),0);
export function resolver40(ajuste,config={}){
 const r=inventar40(ajuste,config);
 if(r.a&&r.nodos<5&&(!config.transferir||nodos(config.memoria?.[0]??["k",0])<5))return r;
 const extra=recombinar40(ajuste,config);
 r.ampliaciones++;r.propuestas+=extra.propuestas;r.refutadas+=extra.refutadas;
 r.fases.push('recombinación de tres operandos');
 if(!extra.candidatas.length)return r;
 const distintas=new Map();
 for(const d of r.candidatas.concat(extra.candidatas)){
  const clave=json(d.a);
  if(!distintas.has(clave))distintas.set(clave,{...d,clave})
 }
 const mejores=ordenar40(Array.from(distintas.values()),config.apoyo);
 for(const d of mejores){
  const e=evidencia40(d.a);
  if(e)d.coste-=.18*Math.log2(1+e.aciertos)*(e.aciertos/e.tareas);
  if(config.transferir&&d.via==='transferencia')d.coste-=1;
  if(d.via==='memoria')d.coste-=1.1
 }
 mejores.sort((a,b)=>a.coste-b.coste||a.clave.localeCompare(b.clave));
 const {a,via}=mejores[0],vistas=ajuste.map(([x])=>x);
 let contraste=null;
 for(const otra of mejores.slice(1)){
  const prueba=discriminar40(a,otra.a,vistas);
  if(prueba){contraste={...prueba,alternativa:otra.a};break}
 }
 if(!ajuste.every(([x,y])=>computar40(a,x)===y))throw Error('Ajuste incompatible.');
 return {...r,a,via,forma:forma40(a),estado:contraste?'ambigua':'provisional',
  contraste,nodos:nodos(a),superaPrimera:r.superaPrimera&&json(r.a)===json(a),
  candidatas:mejores.slice(0,64).map(({a,via})=>({a,via})),exactas:mejores.length}
}
