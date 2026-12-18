import {foco35,ritmo37} from './ritmo40.mjs';
import {patron40,ordenar40} from './inventar40.mjs';
import {validar40} from './lenguaje40.mjs';
const clave=JSON.stringify;
function subir(tabla,k){tabla[k]=(tabla[k]??0)+1}
// Únicamente observaciones de ajuste. Ninguna etiqueta de examen retroalimenta
// las propuestas y ninguna señal de investigación concede puntos al usuario.
export function campana40({flow=true,minutos=180}={}){
 const actividad={minutos,tarea:'laboratorio',racha:0,continuidad:0,ultima:0};
 const apoyo={programas:Object.create(null),patrones:Object.create(null)};
 const porPatron=new Map();
 let rondas=0,aceptadas=0;
 function registrar(respuestas,ahora=Date.now()){
  let aciertos=0;
  for(const r of respuestas){
   if(!r.a)continue;
   if(r.superaPrimera)aciertos++;
   // Una tarea aporta como máximo un voto por esquema, independientemente
   // del número de expresiones equivalentes que la reproduzcan.
   const emite=new Set();
   if(r.a[0]==='k'||r.exactas>128)continue;
   for(const {a} of r.candidatas.slice(0,16)){
    const h=clave(a),p=patron40(a);
    if(p==='k')continue;
    subir(apoyo.programas,h);
    if(!emite.has(p)){subir(apoyo.patrones,p);emite.add(p)}
    const previo=porPatron.get(p);
    if(!previo||apoyo.programas[h]>apoyo.programas[previo])porPatron.set(p,h)
   }
  }
  if(aciertos&&flow){
   if(!foco35(actividad,ahora).restan)actividad.racha=actividad.continuidad=0;
   actividad.racha+=aciertos;actividad.continuidad+=aciertos;
   actividad.ultima=ahora
  }
  aceptadas+=aciertos;rondas++;
  return aciertos
 }
 function plan(ahora=Date.now()){
  const ritmo=ritmo37(actividad,ahora);
  const capacidad=flow?ritmo.capacidad:6;
  const patrones=Object.keys(apoyo.patrones).sort((a,b)=>apoyo.patrones[b]-apoyo.patrones[a]||a.localeCompare(b));
  const programas=Object.keys(apoyo.programas).sort((a,b)=>apoyo.programas[b]-apoyo.programas[a]||a.localeCompare(b));
  const activos=new Set(patrones.slice(0,Math.ceil(capacidad/3)).map(p=>porPatron.get(p)));
  for(const h of programas){if(activos.size>=capacidad)break;activos.add(h)}
  const memoria=[...activos].map(h=>validar40(JSON.parse(h)));
  const tomar=(tabla,indices,n)=>Object.fromEntries(indices.slice(0,n).map(k=>[k,tabla[k]]));
  return {flow,capacidad,memoria,apoyo:{patrones:tomar(apoyo.patrones,patrones,96),programas:tomar(apoyo.programas,programas,512)},
    intensidad:ritmo.intensidad,combinar:true,refuerzo:flow&&ritmo.refuerzo,aceptadas,rondas}
 }
 function elegir(candidatas){
  if(!candidatas.length)return null;
  const datos=candidatas.map(d=>({...d,clave:clave(d.a)}));
  return ordenar40(datos,apoyo)[0]
 }
 return {registrar,plan,elegir}
}
