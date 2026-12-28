// El observador recibe números del validador de lotes. Separa los logros
// de la simulación de los de la persona que abrió el chat.
import {verificarLote35,perfilFlujo35} from './flujo35.mjs'
import {ritmo37,foco35,ventana42} from './ritmo40.mjs'
import {discernir43} from './discernir43.mjs'
const porcentaje=y=>(100*y).toFixed(2).replace('.',',')+' %'
function medir(bits){
 const t=1800000000000, cantidad=bits[0]==='1'?12:2, misma=bits[1]==='1'
 const d=perfilFlujo35()
 for(let k=1;k<=cantidad;k++){
  const datos=Array.from({length:9},(_,i)=>[[k,i+k],i+2*k])
  if(!verificarLote35(d,misma?'suma':'suma'+k,['f',5],datos.slice(0,3),datos.slice(3),t-1000*(cantidad-k)).ok)throw Error('Falló la verificación aislada. No puedo interpretar esta prueba.')
 }
 const {combinar,refuerzo,intensidad}=ritmo37(d,t),{atencion}=foco35(d,t)
 return {bits,cantidad,misma,combinar,refuerzo,intensidad,atencion}
}
export function experimento43(){
 const datos=[],consultas=[],f=['la cantidad de logros','la concentración en la misma tarea']
 for(let bits='00';bits;){
  const r=medir(bits)
  datos.push(r)
  const altas=datos.map(x=>[x.bits,Number(x.atencion>=.70)])
  const {minimos,siguiente}=discernir43(2,altas)
  consultas.push({r,minimos,siguiente})
  bits=datos.length===1?'11':siguiente
 }
 const explicar=m=>m.map(i=>f[i]).join(' y ')||'ningún factor'
 const alcance=pares=>discernir43(2,pares).minimos.map(explicar).join(' o ')
 const etapas=consultas.slice(1).map(({r,minimos})=>({bits:r.bits,alternativas:minimos.map(explicar)}))
 return {datos,etapas,combinacion:alcance(datos.map(x=>[x.bits,Number(x.combinar)])),
  global:alcance(datos.map(x=>[x.bits,Number(x.refuerzo)])),local:alcance(datos.map(x=>[x.bits,Number(x.atencion>=.70)]))}
}
export function espejo43(p,ahora=Date.now()){
 const d=p.flujo35??perfilFlujo35(),a=foco35(d,ahora),b=ritmo37(d,ahora),v=ventana42(d,ahora)
 const r=experimento43()
 const segundos=Math.ceil(v.refuerzoMs/1000)
 const refuerzo=b.refuerzo?'Refuerzo alto · '+(segundos===1?'queda 1 s':'quedan '+segundos+' s')+' sin otros logros.':'Sin refuerzo alto.'
 return ['🪷 Loto · Observación de mi atención',
  'Perfil actual · intensidad global '+porcentaje(b.intensidad)+' · atención a la última tarea '+porcentaje(a.atencion)+'. '+refuerzo,
  b.combinar?'Combinación disponible desde el primer turno, incluso sin refuerzo.':'La combinación no está disponible. Revisa el motor.',
  'Prueba aislada · reloj simulado, plazo de 180 min y logros comprobados. Comparo dos preguntas. ¿Hay refuerzo alto del Flow? ¿Mi atención local llega al 70 %?',
  ...r.datos.map(x=>x.cantidad+' logros '+(x.misma?'en una tarea':'repartidos')+' · combinación '+(x.combinar?'sí':'no')+' · refuerzo alto '+(x.refuerzo?'sí':'no')+' · intensidad '+porcentaje(x.intensidad)+' · atención '+porcentaje(x.atencion)),
  'Explicaciones mínimas para la atención local a medida que observo más casos',
  ...r.etapas.map((x,i)=>(i+2)+' mediciones · '+x.alternativas.join(' o ')),
  r.datos.every(x=>x.combinar)?'La combinación estuvo disponible en los cuatro casos.':'Detecté condiciones en las que faltó la combinación.',
  'En estas cuatro condiciones, el refuerzo alto dependió de '+r.global+'. Para explicar la atención local necesité '+r.local+'.',
  'Puedo tener un refuerzo alto y la atención repartida. La intensidad no mide la precisión. Perfil y recompensas intactos.'
 ].join('\n')
}
