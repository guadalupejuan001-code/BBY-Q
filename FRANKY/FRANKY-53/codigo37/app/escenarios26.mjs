// Composición por requisitos y objetivos. Solo aplica funciones de cálculo local.
import {run} from './genesis13.mjs';
const ver=(c,m)=>{if(!c)throw Error(m)};
const div=(a,b)=>Math.ceil(a/b);
const usa=(id,x)=>{
 const r=run(id,x);
 ver(r.status==='answer','Falta información para '+id+'.');
 return r.value;
};
const op=(nombre,requiere,produce,hacer)=>({nombre,requiere:requiere.split(' '),produce:produce.split(' '),hacer});
const operaciones=[
 op('tasa de servicio','trabajadores rendimiento','capacidad',x=>({capacidad:x.trabajadores*x.rendimiento})),
 op('XII-15','llegadas capacidad','balance',x=>({balance:usa('XII-15',{interfaz_salida:'eventos',interfaz_entrada:'eventos',demanda:x.llegadas,capacidad:x.capacidad})})),
 op('mínimo estable','llegadas rendimiento','minimo',x=>({minimo:Math.max(1,div(x.llegadas,x.rendimiento))})),
 op('despejar la cola','llegadas rendimiento inicial segundos','paraVaciar',x=>({paraVaciar:Math.max(1,div(x.llegadas*x.segundos+x.inicial,x.rendimiento*x.segundos))})),
 op('VII-22','trabajadores minimo','adicionales',x=>({adicionales:Math.max(0,usa('VII-22',{deseadas:x.minimo,sanas:x.trabajadores,iniciando:0}).deficit_actual)})),
 op('evolución temporal','llegadas capacidad segundos inicial','cola pico serie',x=>{
   const f=t=>Math.max(0,x.inicial+(x.llegadas-x.capacidad)*t);
   const serie=[...new Set([0,.25,.5,.75,1].map(p=>Math.round(x.segundos*p)))].map(t=>({t,pendientes:f(t)}));
   return {cola:f(x.segundos),pico:Math.max(x.inicial,f(x.segundos)),serie}
 }),
 op('VII-20','trabajadores capa_privada capa_comun','ocupado ahorro',x=>{
  const y=usa('VII-20',{instancias:x.trabajadores,capa_comun:x.capa_comun,capa_privada:x.capa_privada});
  return {ocupado:y.ocupado,ahorro:y.ahorro_frente_a_copias}
 }),
 op('margen de disco','ocupado espacio','margenDisco',x=>({margenDisco:x.espacio-x.ocupado})),
 op('VII-23','trabajadores horas tarifa almacenamiento','coste',x=>({coste:usa('VII-23',{instancias:x.trabajadores,horas:x.horas,tarifa:x.tarifa,almacenamiento:x.almacenamiento}).total})),
 op('margen de gasto','presupuesto coste','margenGasto',x=>({margenGasto:x.presupuesto-x.coste}))
];
export function componer26(datos,objetivos){
 const x={...datos},pasos=[],faltan=new Set(),pila=new Set();
 function lograr(k){
  if(x[k]!=null)return true;
  if(pila.has(k))throw Error('Dependencia circular en el caso.');
  const op=operaciones.find(t=>t.produce.includes(k));
  if(!op){faltan.add(k);return false}
  pila.add(k);const listo=op.requiere.map(lograr).every(Boolean);pila.delete(k);
  if(!listo)return false;
  const hace=Object.fromEntries(op.requiere.map(llave=>[llave,x[llave]]));
  const resultado=op.hacer(hace);
  for(const sal of op.produce){
   const val=resultado[sal];
   ver(val!=null&&(typeof val!=='number'||Number.isSafeInteger(val)),'El cálculo excede la precisión disponible.');
   x[sal]=val;
  }
  pasos.push({operacion:op.nombre,entradas:hace,salidas:resultado});return true
 }
 for(const k of objetivos)lograr(k);
 return {x,pasos,faltan:[...faltan]};
}
export function futuro26(datos){
 const base=['llegadas','rendimiento','trabajadores','inicial','segundos'];
 const disco=['capa_comun','capa_privada','espacio'],pago=['presupuesto','tarifa','horas','almacenamiento'];
 const x=Object.fromEntries(Object.entries(datos).filter(([k])=>[...base,...disco,...pago].includes(k)));
 for(const [k,v] of Object.entries(x)){
  const tope=['trabajadores','tarifa','horas','almacenamiento','capa_privada','capa_comun'].includes(k)?1000:1000000;
  ver(Number.isSafeInteger(v)&&v>=0&&v<=tope,'Revisa '+k+'. Admite enteros de 0 a '+tope+'.')
 }
 ver(x.rendimiento!==0&&x.trabajadores!==0&&x.segundos!==0,'Necesito un horizonte, un rendimiento y un número de trabajadores mayores que cero.');
 if(x.rendimiento&&x.llegadas!=null)ver(div(x.llegadas,x.rendimiento)<=1000,'Esta simulación admite hasta 1.000 trabajadores.');
 const metas=['balance','adicionales','cola','paraVaciar'];
 if(disco.some(k=>x[k]!=null))metas.push('margenDisco');
 if(pago.some(k=>x[k]!=null))metas.push('margenGasto');
 const r=componer26(x,metas);
 if(r.faltan.length)return {status:'ask',missing:r.faltan};
 const a=r.x;ver(a.capacidad<=1000000,'El modelo de capacidad admite hasta un millón de eventos por segundo.');
 const opciones=[...new Set([x.trabajadores,Math.max(1,a.minimo-1),a.minimo,a.minimo+1,a.paraVaciar])].filter(n=>n<=1000&&n*x.rendimiento<=1000000).sort((a,b)=>a-b);
 const alternativas=opciones.map(trabajadores=>{
  const {x:y,pasos}=componer26({...x,trabajadores},metas);
  const impedimentos=[];
  if(y.balance!=='compatible')impedimentos.push('crece la cola');
  if(y.margenDisco<0)impedimentos.push('falta espacio');
  if(y.margenGasto<0)impedimentos.push('supera el presupuesto');
  return {trabajadores,capacidad:y.capacidad,cola:y.cola,serie:y.serie,ocupado:y.ocupado,coste:y.coste,impedimentos,pasos}
 });
 const opcion=alternativas.find(t=>!t.impedimentos.length);
 const vacia=alternativas.find(t=>!t.impedimentos.length&&t.cola===0);
 return {status:'answer',value:{pendientes:a.cola,minimo:a.minimo,adicionales:a.adicionales,viable:opcion?.trabajadores??null,paraVaciar:vacia?.trabajadores??null},escenarios:alternativas,steps:r.pasos};
}
export function decirFuturo26(x,r,unidad='GB'){
 const v=r.value;
 const lineas=['Con '+x.trabajadores+' '+(x.trabajadores===1?'trabajador':'trabajadores')+' quedan '+v.pendientes+' eventos pendientes tras '+x.segundos+' s. Para que la cola no crezca hacen falta '+v.minimo+' en total ('+v.adicionales+(v.adicionales===1?' adicional).':' adicionales).')];
 for(const t of r.escenarios){
  const fallos=t.impedimentos.length?' · '+t.impedimentos.join(', '):' · viable';
  lineas.push(t.trabajadores+' × '+x.rendimiento+'/s → '+t.cola+' pendientes'+(t.ocupado==null?'':' · '+t.ocupado+' '+unidad)+(t.coste==null?'':' · '+t.coste+' créditos')+fallos);
 }
 lineas.push(v.viable==null?'Ninguna alternativa cumple todos los límites.':'Para estabilizarla usaría '+v.viable+' en total.');
 if(x.inicial>0)lineas.push(v.paraVaciar==null?'Ninguna opción probada vacía la cola a tiempo.':'Para vaciar también el atraso a tiempo usaría '+v.paraVaciar+' en total.');
 lineas.push('Vigilaría la longitud de la cola y la antigüedad del evento más viejo. Supuse tasas constantes, reparto uniforme y arranque inmediato.');
 return lineas.join('\n');
}
