import {registro37,deFila37} from './registro37.mjs';
import {datos37,componer37,formula,evaluar37,prueba37,hipotesis37,esWindows,delArchivo,reglaWindows37,columnas,llave,validarEstudios37} from './evidencia37.mjs';
import {perfilFlujo35,premioEstudio37,premioEnsayo37,huella} from './flujo35.mjs';
import {impedimentos35} from './proposito35.mjs';
import {leer} from './estudio36.mjs';
const casos=libro=>libro.ideas.flatMap(f=>(f.estudios??[]).map((e,i)=>({f,e,i})));
const firma=e=>JSON.stringify([e.ajuste.map(String).sort(),e.control.map(String).sort()]);
export const habilitado37=p=>!p.topics.paused&&!(p.viaje35&&(p.viaje35.promesa||impedimentos35(p.viaje35).length));
function fuentes(libro,p){
 const fuentes=[];
 for(const {e,f,i} of casos(libro)){
  // Solo se propone una fuente directa para evitar cadenas circulares.
  if(e.estado!=='verificada'||e.origen!=='ajuste')continue;
  const conocidas=new Set([...e.ajuste,...e.control].map(llave));
  fuentes.push({regla:e.regla,origen:'idea '+f.id+'.'+(i+1),ancho:e.ajuste[0].length,conocida:r=>conocidas.has(llave(r))})
 }
 if(libro.ideas.some(esWindows)){
  const t=reglaWindows37();
  if(t)fuentes.push({regla:t.regla,origen:'trazas 128 y 129',ancho:columnas.length+1,conocida:delArchivo})
 }
 for(const s of p.destrezas35??[]){
  // Las versiones antiguas no registraban las entradas. Su uso explícito sigue disponible.
  if(!s.entradas)continue;
  const usadas=new Set(s.entradas);
  fuentes.push({regla:{tipo:'expresion',a:s.a},origen:'lote '+s.id,conocida:r=>usadas.has(huella(r.slice(1)))})
 }
 return fuentes
}
function transferir(ajuste,reservadas,banco,componer,motivo){
 const candidatas=new Map(),aptas=[];
 for(const {regla,origen,ancho,conocida} of banco){
  if(ancho&&ancho!==ajuste[0].length)continue;
  if(reservadas.some(conocida))continue;
  aptas.push({regla,origen});
  if(prueba37(regla,ajuste).fallo)continue;
  candidatas.set(JSON.stringify(regla),{regla,origen});
  if(candidatas.size>1)return null
 }
 if(candidatas.size)return [...candidatas.values()][0];
 return componer&&motivo==='sin ajuste'?componer37(ajuste,aptas):null
}
export function descripcion37(f,e,i){
 const id='Idea '+f.id+' · tabla '+(i+1)+' · ';
 if(e.estado==='pendiente')return id+'pendiente ('+e.motivo+'). Controles reservados sin usar.';
 return id+e.estado+' · total = '+formula(e.regla)+' · origen '+(e.regla.tipo==='combinacion'?'composición ('+e.fuentes.join(' y ')+')':e.origen)+' · '+e.aciertos+'/'+e.control.length+' controles.'
}
function resolver(f,e,i,eleccion,d,ahora,reg){
 e.origen=eleccion.origen;e.regla=structuredClone(eleccion.regla);delete e.motivo;
 if(eleccion.fuentes)e.fuentes=eleccion.fuentes.slice();
 const t=prueba37(e.regla,e.control);
 e.estado=t.fallo?'refutada':'verificada';e.aciertos=t.aciertos;
 const aviso=t.fallo?'Falló el control '+(t.fallo.fila+1)+'. Esperaba '+t.fallo.esperado+' y obtuve '+t.fallo.obtenido+'. Mantengo el resultado sin reajustarlo.':premioEstudio37(d,f.id,e,ahora,reg);
 reg.anotar(e.control.map(deFila37),!!t.fallo);
 return descripcion37(f,e,i)+'\n'+aviso
}
function revisar(libro,p,d,ahora,reg){
 const pendientes=casos(libro).filter(x=>x.e.estado==='pendiente');
 if(!pendientes.length)return [];
 const banco=fuentes(libro,p),mensajes=[];
 // Se revisan los dos caminos aun con racha cero. Primero
 // se prueban los vínculos directos para que el orden de las ideas no la impida.
 for(const combinar of [false,true]){
  for(const {f,e,i} of pendientes){
   if(e.estado!=='pendiente'||(combinar&&e.motivo!=='sin ajuste'))continue;
   // Al selector solo llegan las entradas reservadas, sin resultados.
   if(e.control.some(r=>reg.vista(deFila37(r))))continue;
   const eleccion=transferir(e.ajuste,e.control.map(r=>[null,...r.slice(1)]),banco,combinar,e.motivo);
   if(eleccion)mensajes.push('Retomé el proyecto «'+f.notas[0].texto+'».\n'+resolver(f,e,i,eleccion,d,ahora,reg))
  }
 }
 return mensajes
}
// Un cambio de cuaderno, todas sus transferencias y sus puntos se publican con un solo rename.
function guardar(p,libro,d,save,reg){
 const previo={cuaderno36:p.cuaderno36,flujo35:p.flujo35,reserva37:p.reserva37};
 for(const f of libro.ideas)validarEstudios37(f);
 const flujo35=perfilFlujo35(d);
 Object.assign(p,{cuaderno36:libro,flujo35,reserva37:reg.exportar()});
 try{save()}catch(e){Object.assign(p,previo);throw e}
}
export function investigar37(p,libro,f,raw,save,ahora){
 if(!habilitado37(p))return 'La investigación está en pausa.';
 const v=datos37(JSON.parse(raw)),id=firma(v);
 const anterior=f.estudios?.findIndex(e=>firma(e)===id)??-1;
 if(anterior>=0)return descripcion37(f,f.estudios[anterior],anterior)+'\nTabla repetida. Conservé la racha y el plazo.';
 const tabla=f.estudios??=[];
 if(tabla.length>=8)throw Error('Esta idea ya tiene ocho tablas. Usa /ideas para revisar tus proyectos.');
 // Impide probar hipótesis sucesivas sobre el mismo control que ya falló.
 const reg=registro37(p.reserva37);
 reg.anotar(v.ajuste.map(deFila37));
 if(v.control.some(r=>reg.refutada(deFila37(r)))&&v.control.filter(r=>!reg.vista(deFila37(r))).length<3)throw Error('Ese control ya refutó una hipótesis. Reserva entradas nuevas.');
 const h=hipotesis37(v.ajuste);
 const d=perfilFlujo35(p.flujo35),i=tabla.length,e={...v,estado:'pendiente',motivo:h.motivo};
 tabla.push(e);
 let resultado=h.regla?resolver(f,e,i,h,d,ahora,reg):'';
 const mas=revisar(libro,p,d,ahora,reg);
 if(e.estado==='pendiente')resultado=descripcion37(f,e,i)+'\n'+siguiente37(f);
 guardar(p,libro,d,save,reg);
 return [resultado,...mas].filter(Boolean).join('\n')
}
export function registrarEnsayo37(p,libro,f,save,ahora,tipo){
 if(!habilitado37(p))return 'La investigación está en pausa.';
 const d=perfilFlujo35(p.flujo35);
 const reg=registro37(p.reserva37);
 const cobro=premioEnsayo37(d,f.id,ahora,tipo),mas=revisar(libro,p,d,ahora,reg);
 guardar(p,libro,d,save,reg);
 return [cobro,...mas].join('\n')
}
export function alAprender37(p,save,ahora,forzarGuardado=true){
 if(!habilitado37(p)||!p.cuaderno36?.ideas.some(f=>f.estudios?.some(e=>e.estado==='pendiente'))){if(forzarGuardado)save();return []}
 const libro=structuredClone(p.cuaderno36),d=perfilFlujo35(p.flujo35);
 const reg=registro37(p.reserva37);
 const cambios=revisar(libro,p,d,ahora,reg);
 if(cambios.length)guardar(p,libro,d,save,reg);else if(forzarGuardado)save();
 return cambios
}
export function siguiente37(f){
 const e=f.estudios?.find(x=>x.estado==='pendiente')??f.estudios?.at(-1);
 if(e?.estado==='pendiente')return (e.motivo==='ambigua'?'¿Qué columnas podemos variar por separado para distinguir las reglas?':'¿Tenemos otra regla que explique el ajuste?')+' Revisaré esta tabla cuando aprenda una regla compatible.';
 if(e?.estado==='refutada')return '¿Qué cambió en el caso que falló? Aporta otra tabla con controles nuevos.';
 if(e)return '¿En qué condiciones podría fallar '+formula(e.regla)+'? Usa /predecir-idea con una entrada nueva y contrasta el resultado.';
 if(esWindows(f))return '¿Se mantiene la contabilidad de pasos en otra corrida? Para medir velocidad faltan tiempos comparables.';
 return ''
}
export function resumen37(libro,soloPendientes=false){
 return libro.ideas.flatMap(f=>{
  const items=(f.estudios??[]).flatMap((e,i)=>soloPendientes&&e.estado!=='pendiente'?[]:[descripcion37(f,e,i)]);
  if(!soloPendientes)for(const n of f.notas.filter(n=>n.tipo==='resultado')){
   items.push('Idea '+f.id+' · '+(n.texto==='windows'?'REVERSE Windows · '+(reglaWindows37()?.r.segunda.join(' + ')??'revisión inconclusa'):'tamaño del registro JSON')+' · /investiga '+n.texto)
  }
  return items
 }).join('\n')
}
export function predecir37(f,arg){
 const m=arg.match(/^(?:(\d+)\s+)?(\[.+\])$/);
 if(!m)return 'Usa /predecir-idea [4,7,9] o /predecir-idea N [4,7,9] para elegir una tabla.';
 const e=m[1]?f.estudios?.[Number(m[1])-1]:f.estudios?.findLast(x=>x.estado==='verificada');
 const win=!m[1]&&!e&&esWindows(f)?reglaWindows37():null;
 if(!win&&e?.estado!=='verificada')return 'Necesito una regla verificada en esta idea.';
 const r=win?win.regla:e.regla,ancho=win?columnas.length+1:e.ajuste[0].length;
 const datos=JSON.parse(m[2]);
 const [x]=leer([[0,...datos]],ancho);
 return 'Predicción · '+evaluar37(r,x.slice(1))+' · '+formula(r)+'. Falta comprobarla con una referencia independiente.'
}

// El dato de X amplía solo el ajuste. Los controles originales permanecen aparte.
export function contrasteIdea37(p,libro,f,arg,save,ahora){
 if(!habilitado37(p))return 'La investigación está en pausa.';
 const m=arg.match(/^([1-8])\s+(\[.+\])$/),i=m?Number(m[1])-1:-1,e=f.estudios?.[i];
 if(!m||e?.estado!=='pendiente')return 'Usa /contraste-idea N [total,entrada1,entrada2,…] con el número de una tabla pendiente de esta idea.';
 const nuevo=JSON.parse(m[2]);
 const reg=registro37(p.reserva37);
 const {ajuste}=datos37({ajuste:[...e.ajuste,nuevo],control:e.control});
 const fila=ajuste.at(-1);
 if(reg.vista(deFila37(fila))||casos(libro).some(x=>x.e.control.some(r=>llave(r)===llave(fila))))throw Error('Usa una entrada nueva, distinta de las reservadas.');
 if(e.control.some(r=>reg.vista(deFila37(r))))throw Error('Parte de la reserva se utilizó en otro estudio. Prepara una tabla con controles nuevos.');
 e.ajuste=ajuste;reg.anotar([deFila37(fila)]);
 const d=perfilFlujo35(p.flujo35),h=hipotesis37(e.ajuste);
 let resultado='';
 if(h.regla)resultado=resolver(f,e,i,h,d,ahora,reg);
 else e.motivo=h.motivo;
 const mas=revisar(libro,p,d,ahora,reg);
 if(e.estado==='pendiente')resultado=descripcion37(f,e,i)+'\n'+siguiente37(f);
 guardar(p,libro,d,save,reg);
 return [resultado,...mas].filter(Boolean).join('\n')
}
