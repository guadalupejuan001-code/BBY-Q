// Un evento puede restringirse por fecha, por la tarea y por sus
// participantes. La fecha no se confunde con una duración ni con una hora.
import {grupo,articulo} from './semlexico72.mjs'
import {concluir,resolver,hay,texto,unicos} from './creenciasBase73.mjs'

const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
const sesiones=grupo('cita reunion turno visita clase examen concierto entrevista evento consulta partido ensayo viaje salida encuentro reserva sesion taller')
const contexto=grupo('a al para por de con en del ahora solo sola una un unico unica su mi tu otra otro vez el la los las cada primero primera proxima proximo semana entonces hay va voy es sera queda dia fecha de tengo tienes tiene que cual quien cuando me se le')
const omitir=grupo('decir hablar conocer creer pensar poder hacer ir tener querer ser estar saber llamar dar ver recibir ganar perder')
const informe=grupo('figura aparece consta anotado anotada designado designada asignado asignada')
const general=grupo('solo sola unico unica persona alguien cada todos todas siempre nadie cualquiera')
const indefinido=grupo('otro otra distinta distinto')
const direccion=grupo('adelantaron retrasaron retrasado adelantado dias despues antes proximo siguiente ayer mañana pasado')
const orden=grupo('primero primera segundo segunda tercero tercera ultimo ultima')
const propio=t=>/^\p{Lu}/u.test(t.t)&&!dias.has(t.k)&&!contexto.has(t.k)&&!general.has(t.k)&&!informe.has(t.k)
const dia=xs=>xs.find(x=>dias.has(x.k))
const mismas=(xs,ys)=>xs.some(x=>ys.some(y=>x.k===y.k))
const claves=xs=>xs.filter(t=>!contexto.has(t.k)&&!articulo.has(t.k)&&!t.forma&&!dias.has(t.k))
const focos=xs=>xs.filter(t=>sesiones.has(t.k))
function fecha(partes,q){
 if(hay(q,direccion)||partes.some(d=>hay(d.xs,grupo('adelantaron retrasaron retrasado adelantado despues antes'))))return null
 const anclas=claves(q)
 if(!anclas.length)return null
 const vinculos=partes.filter(d=>!d.neg&&!d.fuente&&!d.previa&&mismas(d.xs,anclas)&&focos(d.xs).length===1)
 const nombres=unicos([...focos(q),...vinculos.flatMap(d=>focos(d.xs))].map(x=>x.k))
 if(nombres.length!==1)return null
 const evento=nombres[0]
 const apoyos=vinculos.filter(d=>!dia(d.xs))
 const datos=[]
 for(const d of partes){
  const {xs}=d
  const j=xs.findIndex(t=>t.k===evento)
  const cuando=dia(xs)
  if(j<0||d.previa)continue
  if(xs.some((t,i)=>i>j&&propio(t)&&!anclas.some(x=>x.k===t.k)))return null
  if(!cuando){
   if(hay(xs,indefinido))return null
   continue
  }
  if(xs.filter(x=>dias.has(x.k)).length>1||!xs.some(t=>['es','sera','queda','empieza','tengo','celebra','cambiado','pasan','cambio'].includes(t.k)))return null
  datos.push({...d,valor:cuando.t})
 }
 if(!datos.length&&!apoyos.length)return null
 const tema='la fecha de «'+evento+'»'
 return concluir(resolver(datos,tema,'¿Qué día es el evento «'+evento+'»?',apoyos),'fecha del evento')
}
function responsable(partes,q){
 const cuando=dia(q)
 if(!cuando||hay(q,orden))return null
 const accion=q.find(t=>t.forma&&!omitir.has(t.v)&&t.forma.persona===3)
 if(!accion)return null
 const restricciones=claves(q).filter(x=>x!==accion)
 const datos=[],apoyos=[]
 for(const d of partes){
  const {xs}=d
  const j=xs.findIndex(t=>t.v===accion.v)
  if(j<0||d.previa)continue
  if(dia(xs)?.k!==cuando.k){
   if(hay(xs,general)&&mismas(xs,restricciones))apoyos.push(d)
   continue
  }
  if(xs.filter(t=>dias.has(t.k)).length!==1||xs.some(t=>['y','o','pero'].includes(t.k)))return null
  const k=xs.findIndex(t=>informe.has(t.k))
  const a=xs.slice(k+1).filter(t=>propio(t)&&t.v!==accion.v&&!restricciones.some(x=>x.k===t.k))
  if(a.length!==1)continue
  const ambiguo=xs.slice(k+1).filter(t=>t!==a[0]&&t.v!==accion.v&&!['toca','encarga','encargara','debe'].includes(t.k))
  const otras=claves(ambiguo).filter(t=>!restricciones.some(x=>x.k===t.k))
  if(otras.length)return null
  const fuente=d.fuente||(k>0?texto(xs.slice(0,k)):'')
  datos.push({...d,fuente,valor:a[0].t})
 }
 if(!datos.length&&!apoyos.length)return null
 const p='¿Quién '+accion.t+' el '+cuando.t+'?'
 return concluir(resolver(datos,'quién '+accion.t+' el '+cuando.t,p,apoyos),'agente de la acción en la fecha solicitada')
}
export function eventos73(partes,q){
 if(q.some(t=>t.k==='dia'||t.k==='fecha'))return fecha(partes,q)
 if(q.some(t=>t.k==='quien'))return responsable(partes,q)
 return null
}
