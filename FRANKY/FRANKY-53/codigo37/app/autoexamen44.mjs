// Reloj simulado y perfil nuevo por historial. El plazo es la única
// preferencia leída del perfil personal. La intensidad y la atención
// proceden del motor real, sin sumar ruido a sus respuestas.
import {verificarLote35, perfilFlujo35, minutos35, ritmo37, foco35} from './flujo35.mjs'
import {azar30} from './ejercicios30.mjs'
import {discernir43} from './discernir43.mjs'
import {evaluar44, cortes44} from './ruido44.mjs'

const etiquetas=['cantidad de logros','agrupación por tarea','espera']
const condiciones=Array.from({length:8},(_,j)=>j.toString(2).padStart(3,'0'))
const semilla=4412026, semillaReserva=4412027, margen=2, alto=70
const t=1800000000000
const porcentaje=v=>Math.round(10000*v)/100
const mostrar=v=>v.toFixed(2).replace('.',',')+' %'

function perfil(minutos,ronda,logros,misma){
 const d=perfilFlujo35()
 d.minutos=minutos
 for(let k=1;k<=logros;k++){
  const pares=Array.from({length:9},(_,i)=>[[ronda,k,i],ronda+k+i])
  const r=verificarLote35(d,misma?'grupo':'grupo'+k,['f',5],pares.slice(0,3),pares.slice(3),t-1000*(logros-k))
  if(!r.ok||!r.puntos)throw Error('Falló la validación aislada de un lote. Detengo la calibración.')
 }
 return d
}

// Los dos tiempos se emparejan dentro de la ronda y varían entre rondas.
// Orden de los bits de izquierda a derecha. 4 o 12 logros, tareas distintas
// o la misma, espera corta o larga. Las salidas están en puntos porcentuales.
function medir(minutos,ronda,rnd){
 const plazo=minutos*60000
 const demorasMs=[.02,.58].map((base,i)=>Math.floor(plazo*(base+rnd(i?70000:60000)/1e6)))
 const intensidad=[],atencion=[],combinar=[],refuerzo=[],foco=[]
 for(const cantidad of [4,12])for(const misma of [false,true]){
  const d=perfil(minutos,ronda,cantidad,misma)
  for(const espera of demorasMs){
   const global=ritmo37(d,t+espera),local=foco35(d,t+espera)
   intensidad.push(porcentaje(global.intensidad))
   atencion.push(porcentaje(local.atencion))
   combinar.push(global.combinar)
   refuerzo.push(global.refuerzo)
   foco.push(local.atencion>=alto/100)
  }
 }
 return {demorasMs,intensidad,atencion,combinar,refuerzo,foco}
}

// La edición 43 admite 128 lecturas. Ambas ediciones reciben las mismas
// primeras 12 rondas de 8 combinaciones para la comparación directa.
function comparar(muestras,clave){
 const datos=muestras.slice(0,12).map(x=>x[clave])
 const a=discernir43(3,datos.flatMap(f=>f.map((v,i)=>[condiciones[i],v])))
 const b=evaluar44(3,datos,margen)
 return {lecturas:datos.length*8,conflictos43:a.conflictos,estado44:b.estado,factores44:b.factores}
}

// Para cada grupo de condiciones escogido por el motor, se fija el voto
// mayoritario del ajuste. La reserva permanece cerrada hasta ese momento.
function pronosticar(muestras,factores){
 const clave=b=>factores.map(i=>b[i]).join('')
 return condiciones.map(c=>{
  const votos=muestras.flatMap(x=>x.foco.filter((_,j)=>clave(condiciones[j])===clave(c)))
  const saldo=votos.reduce((s,v)=>s+(v?1:-1),0)
  return saldo===0?null:saldo>0
 })
}

export function autoexamen44(p={}){
 const minutos=p.flujo35?.minutos??minutos35
 if(!Number.isInteger(minutos)||minutos<1||minutos>1440)throw Error('Plazo de Flow fuera de rango.')
 const rnd=azar30(semilla),muestras=[]
 let intensidad,atencion
 for(const limite of cortes44){
  while(muestras.length<limite)muestras.push(medir(minutos,muestras.length+1,rnd))
  intensidad=evaluar44(3,muestras.map(m=>m.intensidad),margen)
  atencion=evaluar44(3,muestras.map(m=>m.atencion),margen)
  if([intensidad,atencion].some(r=>r.estado==='cambio')||
     [intensidad,atencion].every(r=>r.estado==='resuelto'))break
 }
 const contraste={intensidad:comparar(muestras,'intensidad'),atencion:comparar(muestras,'atencion')}
 const base={minutos,margen,alto,semilla,semillaReserva,etiquetas:[...etiquetas],condiciones:[...condiciones],
  rondas:muestras.length,muestras,intensidad,atencion,contraste}
 if(atencion.estado!=='resuelto'||intensidad.estado!=='resuelto')return {...base,reserva:null}
 const prediccion=pronosticar(muestras,atencion.factores)
 const observar=azar30(semillaReserva)
 const reserva=Array.from({length:16},(_,i)=>medir(minutos,101+i,observar))
 // La disponibilidad de la composición no predice el foco local.
 // Se contrasta el refuerzo alto contra la atención de la tarea y se
 // registra la disponibilidad por separado en ambas condiciones.
 const disponibilidad={conRefuerzo:0,sinRefuerzo:0,ausente:0}
 let aciertos=0,aciertosPorFlow=0,sinDecision=0,ejemplo=null
 for(const r of reserva){
  for(const [i,y] of r.foco.entries()){
   if(prediccion[i]===null)sinDecision++
   else if(prediccion[i]===y)aciertos++
   if(r.combinar[i])disponibilidad[r.refuerzo[i]?'conRefuerzo':'sinRefuerzo']++
   else disponibilidad.ausente++
   if(r.refuerzo[i]===y)aciertosPorFlow++
   if(!ejemplo&&r.refuerzo[i]&&!y){
    const c=condiciones[i]
    ejemplo={bits:c,logros:c[0]==='1'?12:4,misma:c[1]==='1',esperaMs:r.demorasMs[+c[2]],
     intensidad:r.intensidad[i],atencion:r.atencion[i],
     otraIntensidad:r.intensidad[i^2],otraAtencion:r.atencion[i^2]}
   }
  }
 }
 return {...base,reserva:{prediccion,medidas:reserva,total:reserva.length*8,aciertos,aciertosPorFlow,sinDecision,ejemplo,disponibilidad}}
}

export function mostrarAutoexamen44(p){
 const r=autoexamen44(p)
 const explicar=x=>x.estado==='resuelto'?(x.factores.map(i=>r.etiquetas[i]).join(', ')||'sin cambios por encima del margen'):'resultado '+x.estado
 const s=['🪷 Loto · ¿Mi Flow global basta para conocer mi atención local?',
  'Reloj simulado · plazo de '+r.minutos+' min · '+r.rondas+' rondas de 8 condiciones · margen de '+r.margen+' puntos porcentuales.',
  'Comparé 4 y 12 logros, repartidos o en una tarea, con esperas del 2 al 8 % y del 58 al 65 % del plazo.',
  'Factores que distinguí en la intensidad global · '+explicar(r.intensidad)+'.',
  'Factores que distinguí en la atención local · '+explicar(r.atencion)+'.']
 if(r.contraste.atencion.conflictos43.length)s.push('En las primeras 12 rondas, la edición 43 habría detenido la conclusión sobre la atención por variaciones entre lecturas.')
 if(!r.reserva)s.push('Faltan contrastes estables. Dejo la predicción abierta.')
 else{
  const v=r.reserva,x=v.ejemplo
  const {conRefuerzo,sinRefuerzo,ausente}=v.disponibilidad
  s.push('Combinación disponible en '+(conRefuerzo+sinRefuerzo)+' de '+v.total+' casos de reserva · '+conRefuerzo+' con refuerzo alto y '+sinRefuerzo+' sin él.')
  if(ausente)s.push('Advertencia. Faltó la combinación en '+ausente+' casos.')
  if(x)s.push(x.logros+' logros '+(x.misma?'en una tarea':'repartidos')+' · intensidad '+mostrar(x.intensidad)+' · atención '+mostrar(x.atencion)+'. El refuerzo fue alto aun con la atención por debajo del '+r.alto+' %.')
  if(x&&x.intensidad===x.otraIntensidad&&x.atencion!==x.otraAtencion)
   s.push('Con los mismos logros y la misma espera, al '+(x.misma?'repartirlos':'agruparlos')+' mi atención pasó al '+mostrar(x.otraAtencion)+' y mi intensidad global se mantuvo. Para conocer el foco conviene medir la tarea concreta.')
  s.push('En otras 16 rondas con tiempos nuevos, anticipé si la atención llegaría al '+r.alto+' % en '+v.aciertos+' de '+v.total+' casos. Tomar solo el refuerzo global como señal habría acertado '+v.aciertosPorFlow+'.')
  if(v.sinDecision)s.push('Sin decisión por empate · '+v.sinDecision+'.')
 }
 s.push('Estas medidas describen mis reglas internas en las condiciones ensayadas. La prueba dejó tu perfil y los puntos intactos.')
 return s.join('\n')
}
