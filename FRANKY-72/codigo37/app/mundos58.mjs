// Reconstruye dos vistas locales a partir de las intervenciones originales.
// El juego toma una instantánea del relato al abrirse. Las entradas se
// reemplazan completas para que una vista no pueda escribir en la otra.
import {limpio,norm} from './lengua56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'

const dias=['lunes','martes','miércoles','jueves','viernes','sábado','domingo']
const posible=/\b(?:en (?:el|ese|este|la|esa|esta) (?:mism[ao] )?(?:juego|cuento|relato|caso|supuesto|escenario|historia|ficcion|fantasia|situacion)(?: que imaginamos| imaginari[ao])?|dentro del (?:juego|cuento)|en mi imaginacion)\b/
const real=/\b(?:en realidad|de verdad|realmente|en la realidad|fuera (?:del|de la) (?:juego|cuento|historia|ficcion|supuesto)|en la vida real|en el mundo real|sin imaginar)\b/
const apertura=/^(?:imagina(?:te|mos)?|supongamos|supon|finge|haz de cuenta|hagamos de cuenta|vamos a imaginar) que /
const seguro=n=>Number.isSafeInteger(n)&&n>=0
const incluye=(t,s)=>!!s&&(' '+t+' ').includes(' '+norm(s)+' ')
const quitarArticulo=s=>norm(s).replace(/^(?:mis?|el|la|las|los|un|una) /,'')
const duda=()=>[{duda:'¿A qué objeto o a qué parte de la historia te refieres?'}]
const unicos=xs=>[...new Set(xs)]
function afirmar(respuesta,e,juego,pista){
 return [{tipo:'escenario',clave:norm(respuesta),respuesta,verificado:true,fuentes:unicos(e.fuentes),criterios:[juego?'seguí solo esa situación imaginada':'conservé los datos reales',pista]}]
}
function extraer(s){
 let t=norm(s).replace(/^(?:(?:y|luego|despues|entonces|ahora|al final) )+/,'')
 let nueva=apertura.test(t)
 const cond=s.match(/^si [^,]+,\s*(.+)$/iu)
 const juego=!!cond||nueva||posible.test(t)
 if(cond){t=norm(cond[1]);nueva=true}
 if(juego&&real.test(t))return null
 t=t.replace(apertura,'').replace(posible,'').replace(real,'').trim()
 t=t.replace(/^(?:(?:y|luego|despues|entonces|ahora|al final) )+/,'')
 if(/\b(?:ni|no|nunca|quizas?|tal vez|podria|quiero|pienso|parece|creo|segun|dijo|dicen|si|a lo mejor|ojala)\b/.test(t))return null
 // Normalizar solo al comparar. Los lugares y ocupaciones conservan tilde.
 const palabras=limpio(s).split(' ')
 const frase=palabras.slice(-t.split(' ').length).join(' ')
 if(norm(frase)!==t)return null
 return {s,t,frase,juego,nueva}
}
function guardar(m,tipo,id,valor,f,extras={}){
 const k=tipo+'|'+id,anterior=m.get(k)
 m.set(k,{tipo,id,valor,fuentes:[...(anterior?.fuentes||[]),f.s],imaginado:f.juego,...extras})
}
const entradas=(m,tipo)=>[...m.values()].filter(x=>x.tipo===tipo)
function asignacion(m,f){
 const {t,frase}=f
 const dia=t.match(/^hoy (?:es|seria) (\p{L}+)$/u)
 if(dia){
  const i=dias.findIndex(d=>norm(d)===dia[1])
  if(i>=0)guardar(m,'dia','hoy',i,f)
  return
 }
 const perfil=frase.match(/^(?:yo )?(soy|trabajo de|trabajo como|vivo en|resido en|habito en) (.+)$/iu)
 if(perfil){
  const tipo=/ en$/i.test(perfil[1])?'residencia':'oficio'
  guardar(m,tipo,'yo',perfil[2],f)
  return
 }
 const posicion=frase.match(/^((?:mi|mis|el|la|las|los) .+?) est[aá]n? ((?:en|sobre|bajo|dentro de|debajo de|junto a) .+)$/iu)
 if(posicion){
  const id=quitarArticulo(posicion[1])
  guardar(m,'sitio',id,posicion[2],f,{obj:sustantivo56(id)})
  return
 }
 const rasgo=frase.match(/^(?:((?:mi|el|la) .+?) )?(?:es|ser[ií]a) (?:de color )?(\p{L}+(?: claro| oscuro)?)$/iu)
 if(rasgo){
  const posibles=entradas(m,'rasgo')
  const id=rasgo[1]?quitarArticulo(rasgo[1]):posibles.length===1?posibles[0].id:null
  if(id)guardar(m,'rasgo',id,rasgo[2],f)
  return
 }
 trasladar(m,f)
 contar(m,f)
}
function trasladar(m,f){
 const a=f.frase.match(/^(?:\p{L}+ )?(?:se )?(lo|la|los|las) (?:(?:voy|va|vamos|van) a )?(?:llevo|lleva|llevar|muevo|mueve|mover|dejo|deja|dejar|paso|pasa|pasar|pongo|pone|poner|meto|mete|meter|guardo|guarda|guardar) (al|a|en|sobre|bajo|dentro de) (.+)$/iu)
 if(!a||!f.juego&&/\b(?:voy|va|vamos|van) a\b/.test(f.t))return
 const pron=norm(a[1])
 const candidatos=entradas(m,'sitio').filter(({obj})=>obj&&pron.endsWith('s')===(obj.numero==='plural')&&(!obj.genero||obj.genero===(pron.includes('a')?'f':'m')))
 const prep=norm(a[2])==='al'?'en el':norm(a[2])==='a'?'en':a[2]
 for(const e of candidatos){
  guardar(m,e.tipo,e.id,prep+' '+a[3],f,{obj:e.obj,dudoso:candidatos.length>1||e.dudoso})
 }
}
function contar(m,f){
 if(/\d[.,]\d|[-+−=]/.test(f.s))return
 const a=f.frase.match(/^(?:en .+? )?(?:yo )?(tengo|tuviera|adopto|compro|recibo|consigo|encuentro|gano|pierdo|regalo|vendo|gasto|entrego) (.+)$/iu)
 if(!a)return
 const texto=a[2].replace(/^otro /i,'un ').replace(/^otra /i,'una ').replace(/^otr[oa]s /i,'').replace(/ m[aá]s$/iu,'')
 const obj=sustantivo56(texto)
 const n=cantidad56(texto)??obj?.cantidad
 if(!seguro(n))return
 const id=obj?.correcto&&seguro(obj.cantidad)?norm(obj.baseSingular):null
 if(/^(?:tengo|tuviera)$/i.test(a[1])){
  if(id)guardar(m,'cantidad',id,n,f,{obj})
  return
 }
 const bases=entradas(m,'cantidad').filter(e=>id?e.id===id:cantidad56(texto)!==null)
 if(bases.length!==1)return
 const e=bases[0],valor=e.valor+(/^(?:pierdo|regalo|vendo|gasto|entrego)$/i.test(a[1])?-n:n)
 guardar(m,e.tipo,e.id,valor,f,{obj:e.obj,dudoso:e.dudoso||!seguro(valor)})
}
function reconstruir(turnos){
 const hechos=new Map()
 let ensayo=null
 for(const turno of turnos){
  for(const parte of turno.split(/[.!;]+|,?\s+(?:pero|aunque)\s+/iu)){
   if(!parte.trim()||/[¿?]/.test(parte)||parte.length>900)continue
   const f=extraer(parte.trim())
   if(!f)continue
   if(f.juego&&(!ensayo||f.nueva))ensayo=new Map(hechos)
   asignacion(f.juego?ensayo:hechos,f)
  }
 }
 return {hechos,ensayo}
}
function pregunta(t){
 if(/\b(?:de que color|que color)\b/.test(t))return 'rasgo'
 if(/\b(?:en que trabajo|a que me dedico|que soy|mi (?:oficio|profesion|trabajo))\b/.test(t))return 'oficio'
 if(/\bdonde (?:vivo|viviria|resido|habito)\b/.test(t))return 'residencia'
 if(/\bdonde (?:esta|estan|quedo|quedaron|estaria|quedaria|termino|terminaria)\b/.test(t))return 'sitio'
 if(/\bque dia\b/.test(t))return 'dia'
 if(/\bcuant[oa]s? (?:.+? )?(?:tendria|tengo|me quedarian)\b/.test(t))return 'cantidad'
 return null
}
export function interpretarMundos58(q,{intercambios=[]}={}){
 if(typeof q!=='string'||q.length>500||!intercambios.length)return []
 const t=norm(q),juego=posible.test(t)
 if(juego===real.test(t)||/\b(?:si|no|quizas|tal vez|nunca)\b/.test(t))return []
 let consulta=t,tipo=pregunta(t)
 if(!tipo&&/^(?:y)?$/.test(t.replace(posible,'').replace(real,'').trim())){
  const previa=intercambios.at(-1)
  if(/[?¿]/.test(previa)){consulta=norm(previa);tipo=pregunta(consulta)}
 }
 if(!tipo||tipo==='cantidad'&&!juego&&consulta===t)return []
 const {hechos,ensayo}=reconstruir(intercambios)
 if(!ensayo)return []
 const candidatos=entradas(juego?ensayo:hechos,tipo).filter(e=>juego?e.imaginado:ensayo.get(tipo+'|'+e.id)?.imaginado)
 if(!candidatos.length)return []
 const filtrados=candidatos.filter(e=>!['sitio','rasgo','cantidad'].includes(tipo)||incluye(consulta,e.id)||incluye(consulta,e.obj?.basePlural))
 const omitido=/\b(?:donde (?:esta|quedo|estaria)|de que color es|cuant[oa]s? tendria)$/.test(consulta.replace(real,'').replace(posible,'').trim())
 const elegibles=filtrados.length?filtrados:omitido?candidatos:[]
 if(!elegibles.length)return []
 if(elegibles.length>1||elegibles[0].dudoso)return duda()
 const e=elegibles[0],v=e.valor
 if(tipo==='dia'){
  const avance=/pasado mañana/.test(consulta)?2:/mañana/.test(consulta)?1:/anteayer/.test(consulta)?-2:/ayer/.test(consulta)?-1:0
  return afirmar((juego?'En ese caso, ':'Según tu relato, ')+dias[(v+avance+7)%7]+'.',e,juego,'día de partida y desplazamiento semanal')
 }
 if(tipo==='cantidad')return afirmar((juego?'En ese caso tendrías ':'Tienes ')+v+' '+(v===1?e.obj.baseSingular:e.obj.basePlural)+'.',e,juego,'cantidad inicial y movimientos de la misma unidad')
 if(tipo==='sitio')return afirmar((juego?'En esa historia terminaría ':'Según tu relato, está ')+v+'.',e,juego,'última ubicación del objeto identificado')
 const prefijo={rasgo:juego?'En ese caso sería ':'Es ',oficio:juego?'En esa historia eres ':'Eres ',residencia:juego?'En ese caso vives en ':'Vives en '}
 return afirmar(prefijo[tipo]+v+'.',e,juego,'mismo sujeto y atributo')
}
