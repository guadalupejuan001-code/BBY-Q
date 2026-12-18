import {idioma29} from './idioma29.mjs';
import {juegos31,marco31} from './juegos31.mjs';
import {explicarCaso31} from './aula31.mjs';
import {recomendar31} from './lecciones31.mjs';
import {resumenSalud32} from './salud32.mjs';
import {ciclo32,recordar32} from './estrategia32.mjs';
const js=JSON.stringify;
const valido=n=>Number.isInteger(n)&&n>=0&&n<=4294967295;
function codigo(d){let h=2166136261;for(const a of js(d))h=Math.imul(h^a.charCodeAt(0),16777619);return (h>>>0).toString(16).padStart(8,'0')}
const error='Memoria de la edición 32 incompatible.';
function lista(v){
 if(!Array.isArray(v)||v.length>24)throw Error(error);
 return v.map(f=>{
  if(!f||typeof f.clave!=='string'||!/^(?:[0-9]|10)-(?:0|[5-9]|1[0-2])$/.test(f.clave))throw Error(error);
  const [j,k]=f.clave.split('-').map(Number),e=marco31(j,0);
  const base=({0:k+1,1:4*k+1,2:2*k+2,8:2*k+1})[j]??e.base;
  if([0,1,2,8].includes(j)!==!!k||!Array.isArray(f.x)||f.x.length<e.min||f.x.length>e.max||![...f.x].every(t=>valido(t)&&t<base))throw Error(error);
  return {clave:f.clave,x:f.x.slice()}
 })
}
export function perfil32(d){
 if(d===undefined)return {memoria:[],ultima:null};
 if(!d)throw Error(error);
 const memoria=lista(d.memoria),u=d.ultima;
 if(u===null)return {memoria,ultima:null};
 if(!u||!valido(u.seed)||typeof u.sello!=='string'||!/^[0-9a-f]{8}$/.test(u.sello))throw Error(error);
 return {memoria,ultima:{seed:u.seed,ciega:u.ciega===true,antes:lista(u.antes),sello:u.sello}}
}
export const guia32=[
 'Defensa local · Módulo 32',
 '/defensa real · Comprueba el motor y sus ejemplos. En la terminal instalada también revisa el código.',
 '/defensa 32 · Explora once ejercicios y cambia de método automáticamente. Hasta 48 entradas y 48 de respaldo sin señal.',
 '/defensa ciega 32 · Once reglas aparte del entrenamiento inicial, con tres controles por ronda.',
 '/defensa caso · Muestra el ejemplo, la reducción y el contraste.',
 '/defensa criterio · Explica el reparto de intentos.',
 '/defensa repite · Reproduce la ronda con su memoria original.',
 '/defensa progreso · Consulta los ejemplos añadidos a este perfil.',
 '/defensa incidente copia · Simula una copia dañada.',
 '/defensa31 3 · Abre una ronda clásica. /defensa ensayo mantiene los métodos manuales.',
 'Las simulaciones no vigilan el teléfono. En la terminal, /defensa copia crea un respaldo privado del aprendizaje y /defensa verificar revisa la copia.'
].join('\n');
function informar(c){
 const primera=c.filas.find(t=>t.decision.confirmado);
 return ['Ronda '+c.seed+' · Simulación local','Hasta 24 intentos · '+c.primera+'/8. Hasta 48 · '+c.media+'/8. Total con respaldo · '+c.detectados+'/8. Falsas alarmas · '+c.alarmas+'/3. '+c.intentos+' entradas.','',
 ...c.filas.map(t=>juegos31[t.j].id+' · '+(t.hallado?'prioridad '+t.decision.prioridad+' · '+t.metodo:t.v?'omitido':'control sin señal')+' · '+t.n),
 '','Las etiquetas se revelan al corregir. '+(primera?'Para examinar una diferencia usa /defensa caso '+juegos31[primera.j].id+'.':'Falta evidencia para concluir.')].join('\n')
}
export function aula32(datos,selector){
 let temporal=null,activo=null,clasico=false;
 function reset(){temporal=null;activo=null;clasico=false}
 function turno(q,p,save){
  let n=idioma29(q);
  if(/^\/defensa31(?: |$)/.test(n)){activo=null;clasico=true;return null}
  if(/^\/fuzz(?:ing)? elige /.test(n))return recomendar31(selector,n.replace(/^\/fuzz(?:ing)? elige /,''));
  const consulta=n.match(/^(?:que (?:tipo|metodo|tecnica) de fuzzing (?:usarias|uso|recomiendas|elegirias)|elige (?:una )?tecnica de fuzzing)(?: si| para)?[ ,:]+(.+)/);
  if(consulta)return recomendar31(selector,consulta[1]);
  if(/^(?:inicia|ejecuta|haz|prueba)(?: la| el| una| un)? (?:defensa simulada|ronda de defensa|fuzzing defensivo|simulacro de defensa|defensa completa)(?: (?:con )?semilla \d+)?$/.test(n))n='/defensa '+(n.match(/\d+$/)?.[0]||32);
  if(/^(?:revisa tu integridad|comprueba tu estado|como esta tu integridad|revisa tus calculos)$/.test(n))n='/defensa real';
  if(activo!==null&&!clasico){
   if(/^(?:como elegiste|por que ese metodo|por que lo elegiste)$/.test(n))n='/defensa criterio';
   if(/^(?:que fallo|que paso|como lo comprobaste|muestrame el contraejemplo)$/.test(n))n='/defensa caso';
   if(/^(?:repite la ronda|repite el simulacro|vuelve a probarlo)$/.test(n))n='/defensa repite';
   if(/^(?:prueba otra tecnica|intenta otro metodo|haz una segunda pasada)$/.test(n))n='/defensa segunda'
  }
  n=n.replace(/^\/fuzz(?:ing)? defensa\b/,'/defensa');
  if(!/^\/defensa(?: |$)/.test(n)){
   if(!/^\/(?:pausa|reanuda)$/.test(n))activo=null;
   return null
  }
  const arg=n.slice(8).trim();
  if(!arg||arg==='ayuda')return guia32;
  if(arg==='real')return resumenSalud32(datos)+'\nEn el navegador solo puedo comprobar los datos y cálculos cargados. La instalación se verifica desde la terminal.';
  if(arg==='copia'||arg==='verificar')return 'La copia del perfil de terminal se gestiona en la instalación local. En este chat puedes activar el guardado en Memoria.';
  if(/^(?:ensayo|incidente|anterior|compara|practica|juegos|tipos)(?: |$)/.test(arg)){activo=null;clasico=true;return null}
  const previo=p.fuzz32,mem=perfil32(previo);
  if(arg==='progreso'||arg==='memoria')return 'Edición 32 · '+Object.values(datos.casos).flat().length+' ejemplos de referencia y '+mem.memoria.length+'/24 recuerdos locales. Última semilla guardada · '+(mem.ultima?.seed??'ninguna')+'. La práctica de selección de la 31 sigue disponible en /defensa31 progreso.';
  const go=arg.match(/^(?:reto |completa |ciega )?(\d{1,10})$/);
  if(go||arg==='completa'||arg==='ciega'){
   const seed=go?+go[1]:32;if(!valido(seed))return 'Semilla fuera de rango. Usa un entero de 0 a 4294967295.';
   const ciega=arg.startsWith('ciega'),c=ciclo32(datos,mem.memoria,seed,ciega),spec={seed,ciega,antes:mem.memoria,sello:codigo(c)};
   const posterior=recordar32(mem.memoria,c.filas),nuevas=posterior.filter(t=>!mem.memoria.some(b=>js(t)===js(b))).length;
   if(!p.topics.paused){
    p.fuzz32=perfil32({memoria:posterior,ultima:spec});
    try{save()}catch(e){p.fuzz32=previo;throw e}
   }
   temporal=spec;activo=(c.filas.find(t=>t.decision.confirmado)??c.filas[0]).j;clasico=false;
   return (ciega?'Prueba fuera del entrenamiento inicial. Los recuerdos de este perfil pueden ayudar.\n':'')+informar(c)+(p.topics.paused?'\nEn pausa. El ensayo es temporal.':'\nEjemplos nuevos conservados · '+nuevas+'.')
  }
  if(clasico||!temporal&&!mem.ultima)return null;
  const m=arg.match(/^(caso|criterio|segunda|repite)(?: ([a-z]+))?$/);
  if(!m||m[2]&&m[1]!=='caso')return 'Consulta /defensa ayuda.';
  const spec=temporal??mem.ultima,r=ciclo32(datos,spec.antes,spec.seed,spec.ciega);
  if(codigo(r)!==spec.sello)return 'La reproducción no coincide. No uses este resultado sin revisar la memoria.';
  if(m[1]==='repite')return 'Reproducción idéntica · '+spec.sello+'\n'+informar(r);
  if(m[1]==='segunda')return 'La segunda pasada ya se ejecutó en '+r.filas.filter(t=>t.segunda).length+' ejercicios sin señal. Recuperé '+(r.media-r.primera)+' casos antes del intento 49 y '+(r.detectados-r.media)+' con el respaldo de la edición 31. Total · '+r.detectados+'/8.';
  const j=m[2]?juegos31.findIndex(t=>t.id===m[2]):activo??r.filas.find(t=>t.hallado)?.j??0;
  if(j<0)return 'Esa mesa no figura aquí. Consulta /defensa juegos.';
  const t=r.filas[j];activo=j;
  if(m[1]==='caso')return explicarCaso31(t);
  const conteos={};for(const a of t.pasos)conteos[a.m]=(conteos[a.m]??0)+1;
  return 'Intentos en '+juegos31[j].nombre+' · '+Object.entries(conteos).map(([k,v])=>k+' × '+v).join(', ')+'.\n'+(t.reserva?'Tras 48 intentos sin señal, repetí la estrategia anterior con su propio presupuesto.':t.hallado&&t.metodo==='memoria'?'Un ejemplo confirmado bastó para mostrar la discrepancia.':conteos.matriz?'Completé las combinaciones de la matriz del ejercicio. En la escalera esto incluye los dos lados de cada cambio de tramo.':'Probé técnicas compatibles usando la recompensa histórica, las observaciones nuevas y los intentos sin progreso.')+'\nUna repetición confirma la diferencia del ejercicio. La causa externa no se deduce de esta prueba.'
 }
 return {turno,reset}
}

