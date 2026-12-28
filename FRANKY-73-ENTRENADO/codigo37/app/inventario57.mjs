// Pistas de muy corto plazo. Un turno ajeno invalida la referencia.
// Nunca se reescribe un hecho para convertir un traslado en una pérdida.
import {admisible53} from './planes53.mjs'
import {norm} from './lengua56.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'

const entero=n=>Number.isSafeInteger(n)&&n>=0
const mismo=(a,b)=>a&&b&&norm(a.baseSingular)===norm(b.baseSingular)
const zona=s=>s.replace(/^(?:la|el|mi|tu|un|una) /,'')
function indicio(k){
 const en=k.match(/^en (mi [\p{L}]+) (?:hay|habia) (.+)$/u)
 if(en){
  const obj=sustantivo56(en[2])
  if(obj?.correcto&&entero(obj.cantidad))return {obj,recipiente:en[1]}
 }
 // Un único grupo y un único desplazamiento parcial explícito. Guardar
 // el lugar de salida y destino, no alterar el total de posesiones.
 const paso=k.match(/^(?:yo )?(?:tenia|tengo) (.+?) en ((?:el|la|mi) \p{L}+) (?:ya |luego |despues )?(?:meti|traslade|lleve|movi|pase) (\p{L}+|\d+) (?:a|en) ((?:el|la|mi) \p{L}+)$/u)
 if(!paso||zona(paso[2])===zona(paso[4]))return null
 const obj=sustantivo56(paso[1]),traslado=cantidad56(paso[3])
 if(!obj?.correcto||!entero(obj.cantidad)||!entero(traslado)||traslado>obj.cantidad)return null
 return {obj,traslado,origen:paso[2],destino:paso[4]}
}
function posible(k,anterior){
 if(anterior.recipiente){
  const m=k.match(/^(?:a lo mejor|tal vez|quizas?|puede que) (?:mañana )?(?:mi \p{L}+|\p{L}+) me (regala|regale|da|de|entrega|entregue) (?:otr[oa]s? |mas )?(.+)$/u)
  if(!m)return null
  const n=cantidad56(m[2]),obj=sustantivo56(m[2])
  const cantidad=n??(mismo(obj,anterior.obj)&&obj.correcto?obj.cantidad:null)
  return entero(cantidad)?{...anterior,cantidad,verbo:({regale:'regala',de:'da',entregue:'entrega'})[m[1]]||m[1]}:null
 }
 const m=k.match(/^(?:estoy pensando en|pienso|tal vez vaya a) comprar (?:otr[oa]s? )?(.+?) para ((?:el|mi|la) \p{L}+)(?: aunque (?:todavia |aun )?no me decido)?$/u)
 if(!m||m[2]!==anterior.origen)return null
 const obj=sustantivo56(m[1])
 const cantidad=cantidad56(m[1])??(mismo(obj,anterior.obj)&&obj.correcto?obj.cantidad:null)
 return entero(cantidad)?{...anterior,cantidad}:null
}
function proyectar(k,f){
 if(f.recipiente){
  const m=k.match(/^si (?:si )?me l[oa]s (\p{L}+)(?: y (?:conservo|guardo) l[oa]s que tengo)? cuant[oa]s (.+?) tendria(?: en total)?$/u)
  if(!m||m[1]!==f.verbo||!mismo(sustantivo56(m[2]),f.obj))return null
  return 'Si recibiera '+f.cantidad+', ¿cuánt'+(k.includes('cuantos ')?'os':'as')+' '+f.obj.basePlural+' habría?'
 }
 const m=k.match(/^si compro (?:es[oa]s |otr[oa]s )?(.+?) y l[ao]s (?:pongo|dejo|coloco) en ((?:la|el|mi) \p{L}+) cuant[oa]s (.+?) (?:habria|quedarian) (.+)$/u)
 if(!m||cantidad56(m[1])!==f.cantidad||m[2]!==f.origen||!mismo(sustantivo56(m[3]),f.obj))return null
 const afuera=/^(?:ahi |alli )?(?:afuera|fuera)$/.test(m[4])&&/^(?:patio|jardin|terraza|balcon|exterior)$/.test(zona(f.origen))&&/^(?:cocina|sala|cuarto|comedor|recamara|dormitorio|interior|casa)$/.test(zona(f.destino))
 if(!afuera&&m[4]!=='en '+f.origen)return null
 const n=f.obj.cantidad-f.traslado+f.cantidad
 if(!entero(n))return null
 return {texto:'En ese caso, en '+f.origen+' habría '+n+' '+(n===1?f.obj.baseSingular:f.obj.basePlural)+'.',evento:null}
}
export function normalInventario57(q,estado={}){
 const anterior=estado.pista
 delete estado.pista
 if(typeof q!=='string'||q.length>380||!admisible53(q)||/\d[.,]\d|[+\-−=%]/.test(q))return q
 const k=norm(q)
 if(anterior&&entero(anterior.cantidad)){
  const r=proyectar(k,anterior)
  if(r)return r
 }
 estado.pista=indicio(k)||(anterior&&!entero(anterior.cantidad)?posible(k,anterior):null)
 if(/^¿?cu[aá]nt[oa]s? /iu.test(q)&&/\b(?:tengo|quedan?|hay)\b/iu.test(q)){
  return q.replace(/ ahorita(?=[ ?.!]|$)/giu,'').replace(/ para (?:vender|repartir|entregar)(?=[?.!]*$)/iu,'')
 }
 const inicio=q.match(/^(?:arranqu[eé]|empec[eé]|comenc[eé]|inici[eé]) (?:la venta|el d[ií]a|la jornada|el turno|el negocio) con ([^.!?]+)[.!]?$/iu)
 if(inicio){
  const o=sustantivo56(inicio[1])
  if(o?.correcto&&entero(o.cantidad))return 'Tenía '+inicio[1]+'.'
 }
 return q.replace(/^hace (?:un rato|poco|un momento) (?=(?:les? )?(?:vend[ií]|regal[eé]|compr[eé]|entregu[eé]|recib[ií]|di) )/iu,'')
}
export function crearInventario57(){
 const estado={}
 return q=>normalInventario57(q,estado)
}
