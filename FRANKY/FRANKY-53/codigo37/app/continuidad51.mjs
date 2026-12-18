// Una sesión conserva la conversación en RAM. El perfil confirma únicamente
// el estado del predictor y eventos categóricos sin los datos de la tarea.
import {pulso50} from './pulso50.mjs'
import {informe50} from './vida50.mjs'
import {sinArchivo51,LOTE51} from './archivo51.mjs'
import {anota28,categoria51,sinAnotar28} from './memoria28.mjs'
import {sinRegistro45} from './habla45.mjs'

export const ayuda51=[
 'FRANKY 53 · Continuidad del aprendizaje',
 '/continuidad · Consultar el diario, el último evento adaptativo y las previsiones.',
 '/diario ver · Últimos 20 eventos. /diario ver 1 · Desde el primero. /diario verificar · Revisar todas las páginas.',
 '/diario desactivar · Detener el registro de categorías. /diario activar · Retomarlo. La elección se conserva.',
 '/diario borrar · Eliminar los eventos del diario actual. El modelo y las copias de respaldo siguen intactos.',
 '/vida borrar · Reiniciar solo el modelo adaptativo. /vida contraste · Consultar el estado completo.',
 '/nuevo · Otro hilo sin perder el aprendizaje. /pausa · Suspender el aprendizaje. /reanuda · Continuar.',
 'En escucha privada no incorporo mensajes al diario ni al modelo. Las notas del Loto y el texto de las cuentas quedan fuera de estos registros.'
].join('\n')
export function continuidad51(archivo){
 const motor=pulso50()
 let pendientes=[]
 const pulso=Object.freeze({...motor,continuo:true,
  paso(canal,evento,...resto){
   const r=motor.paso(canal,evento,...resto)
   pendientes.push(categoria51(canal,evento))
   return r
  }
 })
 function cargar(p,anterior,recuperar=false){
  if(anterior){
   // La edición anterior usaba false incluso en perfiles nuevos.
   if(!p.memoria28.diario.length)p.memoria28.activo=true
   p.archivo51=sinArchivo51()
   p.pulso51=pulso50().exportar()
  }
  if(!p.archivo51||!p.pulso51||p.memoria28.diario.length>=LOTE51)throw Error('Perfil incompleto de continuidad. No hice cambios.')
  motor.restaurar(p.pulso51)
  if(recuperar)archivo.recuperar(p.archivo51)
  archivo.verificar(p.archivo51)
  pendientes=[]
 }
 const total=p=>p.archivo51.total+p.memoria28.diario.length
 function resumen(p){
  const n=total(p)
  return 'Diario '+(p.memoria28.activo?'activo':'inactivo')+' · '+n+(n===1?' evento.':' eventos.')
 }
 function menu(q,p,save,silencio){
  if(q==='/ayuda51')return ayuda51
  if(q==='/continuidad')return silencio?'La revisión está en pausa.':[
   resumen(p)+' '+p.archivo51.total+' en archivo y '+p.memoria28.diario.length+' en el perfil.',
   informe50(motor,true),
   'Probabilidad de incidencia por canal · '+['cuenta','medidas','catalogo','dialogo','loto'].map((k,i)=>
    ['aritmética','medidas','catálogo','interpretación','Loto'][i]+' '+(motor.predecir(k)*100).toFixed(1).replace('.',',')+' %').join(' · ')+'.'
  ].join('\n')
  if(q==='/vida borrar'){
   const antes=p.pulso51
   motor.borrar();p.pulso51=motor.exportar()
   try{save()}catch(e){p.pulso51=antes;motor.restaurar(antes);throw e}
   return 'Reinicié el modelo adaptativo de los cinco canales. Conservé el diario y las demás habilidades.'
  }
  if(!/^\/diario(?:\s|$)/.test(q))return null
  const d=p.memoria28
  if(q==='/diario borrar'){
   const a=p.archivo51,cola=d.diario
   archivo.verificar(a)
   d.diario=[];p.archivo51=sinArchivo51()
   try{save()}catch(e){p.archivo51=a;d.diario=cola;throw e}
   try{archivo.retirar(a)}catch{return 'El diario se vació en el perfil, pero quedaron archivos antiguos sin retirar. Las copias se conservan.'}
   return 'Borré el diario actual. '+resumen(p)+' Conservé el modelo y las copias de respaldo.'
  }
  if(q==='/diario activar'||q==='/diario desactivar'){
   const antes=d.activo
   if(p.topics.paused&&q==='/diario activar')return 'El aprendizaje está en pausa.'
   d.activo=q==='/diario activar'
   try{save()}catch(e){d.activo=antes;throw e}
   return resumen(p)+(d.activo?' Guardaré la fecha y la categoría sin copiar mensajes.':' El modelo sigue aprendiendo. Usa /pausa para suspender ambos.')
  }
  if(silencio&&!p.topics.paused)return 'La revisión está en pausa.'
  if(q==='/diario verificar'){
   archivo.verificar(p.archivo51)
   return resumen(p)+' Integridad del archivo comprobada.'
  }
  const m=q.match(/^\/diario(?: ver(?: ([1-9]\d{0,15}))?)?$/)
  if(!m)return 'Usa /diario ver, /diario ver 1 o /ayuda51.'
  const n=total(p),desde=m[1]?Number(m[1])-1:Math.max(0,n-20)
  if(!n)return resumen(p)+(d.activo?' Todavía no hay eventos.':' Usa /diario activar para retomarlo.')
  if(!Number.isSafeInteger(desde)||desde>=n)return resumen(p)+' Índice fuera del diario.'
  const hasta=Math.min(n,desde+20)
  const lineas=archivo.tramo(p,desde,hasta).map((e,i)=>'#'+(desde+i+1)+' · '+new Date(e.fecha).toISOString().slice(0,19).replace('T',' ')+' UTC · '+e.tipo)
  if(hasta<n)lineas.push('Siguiente página · /diario ver '+(hasta+1))
  return [resumen(p),...lineas].join('\n')
 }
 function turno(q,p,s,loto,save,responder){
  const silencio=!!(p.topics.paused||s.hilo23?.escucha||s.sesion24?.escucha||loto.pausado())
  const orden=menu(q,p,save,silencio)
  if(orden!==null)return orden
  const anterior=p.pulso51
  pendientes=[]
  try{
   const privado=silencio||(!q.startsWith('/')&&sinRegistro45(q))
   const respuesta=privado?sinAnotar28(p.memoria28,()=>responder(q)):responder(q)
   if(!pendientes.length)return respuesta
   if(privado||p.topics.paused){
    motor.restaurar(anterior)
    return respuesta
   }
   const cola=p.memoria28.diario.length
   p.pulso51=motor.exportar()
   try{
    for(const tipo of pendientes)anota28(p.memoria28,tipo)
    save()
   }catch(e){
    p.pulso51=anterior
    p.memoria28.diario.length=cola
    // Cerrar el hilo impide que reutilice una cuenta sin confirmar.
    e.code??='PERSISTENCIA'
    throw e
   }
   return respuesta
  }catch(e){
   if(pendientes.length)motor.restaurar(anterior)
   throw e
  }finally{pendientes=[]}
 }
 return {pulso,cargar,turno,resumen}
}
