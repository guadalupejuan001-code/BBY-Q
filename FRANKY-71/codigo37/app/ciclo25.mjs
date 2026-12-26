import {azar25,fila25,juegos25,metodos25,reducir25,resultado25} from './fichas25.mjs';
export const vacia25=()=>juegos25.map(()=>metodos25.map(()=>[0,0]));
const copia=x=>JSON.parse(JSON.stringify(x));
const entero=(x,b)=>Number.isSafeInteger(x)&&x>=0&&x<=b;
function exigir(x){if(!x)throw Error('Revisa los datos del ciclo de fichas.')}
export function validar25(tabla){
 exigir(Array.isArray(tabla)&&tabla.length===4);
 for(const fila of tabla){
  exigir(Array.isArray(fila)&&fila.length===6);
  for(const p of fila)exigir(Array.isArray(p)&&p.length===2&&entero(p[0],1e9)&&entero(p[1],p[0]));
 }
 return tabla;
}
// Intentos y hallazgos por familia y método. La media suavizada evita
// identificar un acierto aislado con un éxito garantizado.
export function ranking25(fila){
 return fila.map(([n,h],m)=>({m,n,h,tasa:(h+1)/(n+4)})).sort((a,b)=>b.tasa-a.tasa||a.m-b.m);
}
function elegir(fila,modo,intento,offset,r){
 if(modo==='rotacion')return (offset+intento)%6;
 if(modo==='uniforme')return r(6);
 // Mantiene exploración incluso con un historial largo.
 if(r(100)<18)return r(6);
 const orden=ranking25(fila),empate=orden.filter(x=>x.tasa===orden[0].tasa);
 return empate[r(empate.length)].m;
}
function muestra(semilla,serie){
 const r=azar25(semilla),out=[];
 for(let j=0;j<4;j++){
  const k=serie==='reserva'?5:serie==='libre'?3+r(3):3+r(2);
  const par=serie==='vecina'?7:serie==='reserva'?3:serie==='desplazada'?5:serie==='libre'?1+2*r(k===5?2:4):1;
  const fichas=[0,par,par+1];
  for(let i=2;i>0;i--){const t=r(i+1);[fichas[i],fichas[t]]=[fichas[t],fichas[i]]}
  for(const v of fichas)out.push({j,k,v,clave:r(4294967296)});
 }
 return out;
}
export function ciclo25(tabla,semilla,serie='libre',modo='pares',limite=6){
 validar25(tabla);exigir(entero(semilla,4294967295));
 exigir(['libre','practica','reserva','desplazada','vecina'].includes(serie));
 exigir(['memoria','uniforme','rotacion','pares'].includes(modo)&&entero(limite,24)&&limite>=1);
 const nueva=copia(tabla),detalle=[];
 const resumen={retos:0,detectados:0,controles:0,falsas:0,ensayos:0,primero:0,reducidos:0,verificaciones:0};
 for(const {j,k,v,clave} of muestra(semilla,serie)){
  const selector=azar25(clave),inicio=selector(6),pruebas=[];
  // Un flujo por método y reto para que las estrategias comparadas reciban
  // exactamente la misma primera fila al elegir el mismo método.
  const flujos=metodos25.map((_,i)=>azar25((clave^Math.imul(0x9e3779b9,i+1))>>>0));
  const lado=1+(clave%2);
  let caso=null;
  for(let t=0;t<limite;t++){
   // La revisión compara pares relacionados y alterna los dos márgenes.
   // Cada miembro cuesta un intento. Jamás consulta la versión del ejercicio.
   const parPrevio=modo==='pares'&&t%2===1?pruebas.at(-1):null;
   const forma=modo!=='pares'||t>=4?0:t<2?lado:3-lado;
   const m=parPrevio?parPrevio.m:elegir(tabla[j],modo,t,inicio,selector);
   const fila=parPrevio?parPrevio.fila.map(x=>5-x):fila25(m,k,flujos[m],forma);
   const par=resultado25(j,k,v,fila),difiere=par.esperado!==par.observado;
   pruebas.push({m,fila,...par});
   const contador=nueva[j][m];
   contador[0]++;resumen.ensayos++;
   if(!difiere)continue;
   const replica=resultado25(j,k,v,fila);
   exigir(par.esperado===replica.esperado&&par.observado===replica.observado);
   caso=reducir25(j,k,v,fila);
   resumen.verificaciones+=1+caso.consultas;
   resumen.reducidos+=Number(fila.length>caso.fila.length);
   contador[1]++;
   break;
  }
  // La etiqueta de control solo se utiliza para calificar después de la búsqueda.
  if(v===0){resumen.controles++;resumen.falsas+=Number(!!caso)}
  else {resumen.retos++;resumen.detectados+=Number(!!caso);resumen.primero+=Number(!!caso&&pruebas.length===1)}
  detalle.push({j,k,v,pruebas,caso});
 }
 return {version:25,semilla,serie,modo,limite,resumen,detalle,nueva};
}
export function comprobar25(casos){
 exigir(Array.isArray(casos)&&casos.length<=80);
 const visitados=new Set();
 for(const {j,k,v,fila,esperado,observado} of casos){
  const clave=[j,k,v].join('/');
  exigir(!visitados.has(clave));visitados.add(clave);
  const a=resultado25(j,k,v,fila),b=resultado25(j,k,0,fila);
  exigir(a.observado===observado&&a.esperado===esperado&&esperado!==observado&&b.esperado===b.observado&&b.esperado===esperado);
 }
 return casos.length;
}
export function memoria25(tabla){return {ciclos:0,tabla:copia(validar25(tabla)),casos:[],ultimo:null}}
export function revisar25(mem){
 exigir(mem&&entero(mem.ciclos,10000000));validar25(mem.tabla);comprobar25(mem.casos);
 if(mem.ciclos===0)exigir(mem.ultimo===null);
 else{
  exigir(mem.ultimo&&entero(mem.ultimo.semilla,4294967295)&&typeof mem.ultimo.sello==='string'&&/^[0-9a-f]{8}$/.test(mem.ultimo.sello));
  validar25(mem.ultimo.antes);
 }
 return mem;
}
export function sello25(ronda){
 // Identificador de reproducción, sin función criptográfica.
 let h=0x811c9dc5;
 for(const x of JSON.stringify(ronda))h=Math.imul(h^x.charCodeAt(0),16777619);
 return (h>>>0).toString(16).padStart(8,'0');
}
export function jugar25(mem,semilla){
 revisar25(mem);
 const ronda=ciclo25(mem.tabla,semilla),casos=mem.casos.slice();
 for(const {j,k,v,caso} of ronda.detalle){
  if(!caso)continue;
  const {fila,esperado,observado}=caso;
  const i=casos.findIndex(e=>e.j===j&&e.k===k&&e.v===v);
  const x={j,k,v,fila,esperado,observado};
  if(i<0)casos.push(x);
  else if(fila.length<casos[i].fila.length||fila.length===casos[i].fila.length&&fila.join('')<casos[i].fila.join(''))casos[i]=x;
 }
 const siguiente={tabla:ronda.nueva,ciclos:mem.ciclos+1,casos,ultimo:{antes:copia(mem.tabla),semilla,sello:sello25(ronda)}};
 return {ronda,siguiente:revisar25(siguiente)};
}
export function repetir25(mem){
 revisar25(mem);
 if(!mem.ultimo)throw Error('Aún no hay una ronda guardada. Ejecuta /fuzz.');
 const {antes,semilla,sello}=mem.ultimo;
 const r=ciclo25(antes,semilla);
 if(sello25(r)!==sello||JSON.stringify(r.nueva)!==JSON.stringify(mem.tabla))throw Error('La repetición no coincide con el registro guardado.');
 return r;
}
