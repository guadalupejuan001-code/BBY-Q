// El intérprete nuevo y el de compatibilidad comparten un único plan local.
// Se trabaja sobre una copia hasta comprobar orden, identidad y requisitos.
import {planes52,resolver52,describir52,orden52} from './planes52.mjs'
import {acciones53} from './acciones53.mjs'
import {relaciones53,consultaRelacion53} from './relaciones53.mjs'
import {indice53} from './lexico53.mjs'
import {sustantivo56} from './numero56.mjs'
import {agenda60,consultarAgenda60,consultaPlan60,cotejarAgenda60,nombreDia60} from './planes60.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const limpia=t=>t.trim().replace(/^[ ,¡¿]+|[.!?,; …]+$/gu,'')
const normal=t=>limpia(t).toLowerCase().replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)]).replace(/[,¿?]/g,' ').replace(/ +/g,' ').trim()
const r=(texto,evento=null)=>({texto,evento})
const duda=(texto='No sé a cuál te refieres. ¿Qué paso quieres señalar?')=>r(texto,'duda')
const cita=t=>'«'+t+'»'
const ords=['primer','segund','tercer','cuart','quint','sext','septim','octav']
const item=x=>cita(x.texto)+(x.hecho?' (hecho)':'')
const pregunta=n=>/^(?:(?:ahora|y|entonces|bien|con todo esto|franky|pues|oye) )*(?:(?:a|hacia|para|en|con|de|por) )?(?:que|cual(?:es)?|como|cuando|donde|cuant[oa]s?|recuerda(?:me)?|repiteme|repasame|dime|muestrame|dame|enumera|puedes|me recuerdas|me dices|me das|hay alguna|se (?:puede|contradicen)|son compatibles)\b/.test(n)
export function admisible53(q){
 return typeof q==='string'&&q.length<=900&&!/[\p{C}'"«»“”/\\|\[\]{}<>]/u.test(q)&&!sinRegistro45(q)&&!reservado24(q
 // El nombre de un tipo de documento al final de una lista de requisitos
 // no incluye dirección, titular ni valor. Nunca procesar datos añadidos.
 .replace(/^((?:para [\p{L} ,]{1,90} (?:me |nos )?(?:piden|exigen|solicitan|requieren)|(?:me |nos )?(?:piden|exigen|solicitan|requieren)|necesito)(?: [\p{L}, ]{1,70} y)? (?:un |el )?comprobante de )domicilio([.!]?)$/iu,'$1residencia$2')
 .replace(/\b(?:ir al|(?:revisar|contestar|responder|enviar|leer|escribir|le[ií]|contest[eé]|respond[ií]|envi[eé]|revis[eé]) (?:al|el|un)) correo(?=[.! ]*$)/iu,'gestionar un mensaje'))&&
 !/\b(?:solo escucha(?:me)?|no me des consejos|no analices|esto es privado|sin consejos|segun|me dijo|dice que|dijo que|por ejemplo|imagina que|supongamos que|en caso de que|si acaso|no guardes|no recuerdes|no anotes|contrase[ñn]a|telefono|correo electronico)\b/.test(normal(q))
}
function resolver(p,ref){
 if(!ref)return
 let s=normal(ref).replace(/^(?:el|la|lo|los|las|un|una) (?:de (?:la |el )?|del )/,'').replace(/^(?:el |la |lo )?(?:paso|tarea|accion) (?:de |numero )?/,'')
 const m=s.match(/^(?:(?:el|la|lo) )?(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|ultim[oa]|penultim[oa]|[1-8])(?: (?:paso|tarea|accion|cosa|parte|de ellos|de ellas))?$/)
 if(m)return p.pasos[m[1].startsWith('ultim')?p.pasos.length-1:m[1].startsWith('penultim')?p.pasos.length-2:/^\d/.test(m[1])?Number(m[1])-1:ords.findIndex(k=>m[1].startsWith(k))]
 if(/^(?:eso|esa|ese|esto|esa tarea|ese paso|lo mismo|esa misma)$/.test(s))return p.pasos.find(x=>x.id===p.foco)
 const i=indice53(s,p.pasos.map(x=>x.texto))
 if(i>=0)return p.pasos[i]
 return resolver52(p,s)
}
function siguiente(p,todos=false){
 const xs=p.pasos.filter(x=>!x.hecho)
 if(!xs.length)return p.pasos.length?'Según lo que me dijiste, terminaste todos los pasos.':'Me faltan los pasos de tu plan.'
 if(p.sinOrden&&!todos&&xs.length>1)return 'Todavía no sé qué va primero. ¿En qué orden lo hacemos?'
 p.foco=todos&&xs.length>1?null:xs[0].id
 return (todos?'Te queda '+xs.map(item).join(', '):'Te toca '+item(xs[0]))+'.'+(p.freno?' Queda un obstáculo, '+cita(p.freno)+'.':'')
}
const api={resolver,describir:describir52,siguiente}
function objetivo(t,p){
 const n=normal(t)
 if(/\b(?:eso depende de|no he decidido|sin decidir|no se (?:como|que|cual)|si pudiera)\b/.test(n))return null
 const interrupcion=t.match(/^(?:quiero|quer[ií]a|necesito|planeo|pienso|voy a|mi (?:meta|objetivo) es) ([^.;]+)[.;] +([^.;]+?)[, ]+(?:y |pero )?(?:por eso|por lo que|as[ií] que|por lo cual) no (?:he podido|puedo|pude|logro|consegu[ií]|podr[eé]) .+$/iu)
 if(interrupcion&&!p.pasos.length&&!/[¿?]/u.test(t)){
  Object.assign(p,{meta:limpia(interrupcion[1]),freno:limpia(interrupcion[2]),carencia:false,provisional:'',conflicto:''})
  return r(describir52(p),'verificada')
 }
 const meta=t.match(/^(?:(?:hoy|ahora|esta tarde)[, ]+)?(mi (?:meta|objetivo|intenci[oó]n|prop[oó]sito) (?:es|era)|estoy (?:intentando|tratando de)|me (?:propuse|plante[eé])|mi idea es|quisiera|quiero|quer[ií]a|pretendo|me gustar[ií]a|necesito|trato de|voy a|no (?:puedo|logro|consigo)) (.+)$/iu)
 let fin='',s=t
 if(meta){
  const partes=meta[2].replace(/([.;]) (?:ahora mismo|ahora|por ahora|de momento|actualmente)[, ]+/iu,'$1 ').split(/(?:[,;.]? (?:pero|porque|aunque|sin embargo,?|ya que) |[.;] (?=el problema|lo que me|me |no |se me))/iu)
  if(partes.length===1){
   if(/\b(?:rey|piratas|nakama|creador|proposito de franky)\b/.test(n)||!/^(?:mi |estoy |trato |pretendo|me propuse|me plante)/i.test(meta[1])||/\b(?:primero|luego|antes|despues|y|necesito)\b/.test(n))return null
   if(p.meta&&normal(p.meta)!==normal(partes[0])){
    if(p.pasos.length)return duda('Ya teníamos otro plan. ¿Este objetivo lo sustituye o forma parte de él?')
    Object.assign(p,{freno:'',carencia:false,conflicto:'',cita:null})
   }
   Object.assign(p,{meta:partes[0],provisional:''})
   return r(describir52(p),'verificada')
  }
  if(partes.length!==2)return null
  fin=partes[0];s=partes[1]
  if(/^(?:empezar|hacerlo|seguir|continuar|terminar|avanzar)$/i.test(fin)&&p.meta)fin=p.meta
 }
 const m=s.match(/^(?:(?:pero|y|ahora|todav[ií]a) )?(?:lo dif[ií]cil es|el (?:problema|obst[aá]culo|impedimento|bloqueo) (?:es|era)(?: que)?|lo que me (?:frena|bloquea|detiene|impide avanzar) es|me (?:frena[n]?|bloquea[n]?|detiene[n]?|impide avanzar)|estoy atascad[oa] (?:por|con)) (.+)$/iu)
 const falta=s.match(/^(?:ya |todav[ií]a )?(?:me falta[n]?|no (?:me queda[n]?|tengo|encuentro|hay|he conseguido|consigo|dispongo de|cuento con|he encontrado)|se (?:me )?(?:acab[oó]|acabaron|agot[oó]|agotaron)|me qued[eé] sin|carezco de) (.+)$/iu)
 if(!fin&&!m&&!falta||!fin&&!p.meta&&!p.provisional&&!p.pasos.length)return null
 if(!fin&&/^no tengo (?:que|ganas de) |^me falta (?:hacer|terminar) /i.test(s))return null
 if(fin&&p.meta&&normal(p.meta)!==normal(fin)&&p.pasos.length)return null
 Object.assign(p,{meta:fin||p.meta||p.provisional||'',freno:limpia(m?.[1]||falta?.[1]||s),carencia:!!falta,provisional:''})
 return r(describir52(p),'verificada')
}
// Una referencia de conversación puede cambiar el orden de las palabras.
// Para descartar el plan exigimos además una mención literal e inequívoca.
function sobre(tema,texto){
 const claves=tema.split(' ').filter(x=>!/^(?:de|del|el|la|los|las|mi|mis|un|una|que|ese|esa|esto|eso|lo)$/.test(x))
 const palabras=new Set(normal(texto).split(' '))
 return claves.length>0&&claves.every(x=>palabras.has(x))
}
const recordarPlan=/^(?:(?:dime si |aun |todavia )?(?:te acuerdas de |recuerdas ))?(?:que (?:ibamos|iba|vamos) a hacer|cual (?:es|era) (?:el|mi|nuestro) plan|en que (?:quedamos|habiamos quedado))$/
const pideOlvido=/^(?:ahora[, ]+)?(?:olvida|borra|descarta) (?:lo|el plan|mi plan) de/iu
function ordenDeOlvido(q){
 if(!pideOlvido.test(q))return null
 const [orden,despues,...resto]=q.split(/[.;] +/u)
 if(/[¿?]/.test(orden)||resto.length||despues&&!recordarPlan.test(normal(despues)))return null
 const m=normal(orden).match(/^(?:ahora )?(?:olvida|borra|descarta) (?:lo|el plan|mi plan) (?:del |de (?:la |las |los |mi )?)([a-zñ ]+?)(?: por favor)?$/)
 return m?{tema:m[1],despues}:null
}
const entradaPlan=/^(?:(?:ahora|y|entonces|bien|bueno|andale|con todo esto|franky|pues|oye|por favor) )+/
const enMiLugar=/^(?:tu )?que harias (?:tu )?(?:en mi (?:lugar|situacion|caso)|si fueras yo)$/
function pensarPlan(t,n,p){
 if(recordarPlan.test(n))return r(describir52(p))
 const preocupacion=n.match(/^(?:que (?:es lo que )?(?:me|nos) preocupa(?:ba)?|cual (?:es|era) mi preocupacion)(?: (?:del|de|sobre|con) (.+))?$/)
 if(preocupacion&&(!preocupacion[1]||sobre(preocupacion[1],p.meta)))
  return p.freno?r('Sobre el plan me dijiste '+cita(p.freno)+'.'):r('Todavía no me dijiste qué te preocupa del plan.','faltan')
 const consejo=enMiLugar.test(n)
 if(consejo&&p.conflicto)return r(p.conflicto,'conflicto')
 if(consejo&&p.pasos.length)return r(siguiente({...p}))
 if(!p.meta)return null
 const recurso=/\b(?:se (?:me |nos )?(?:acab[ae]n?|agot[ae]n?|termin[ae]n?)|quedar(?:me|nos) sin|faltar|falta de)\b/.test(normal(p.freno))
 if(consejo){
  const inicio='Tu objetivo es '+cita(p.meta)+'. '
  if(!p.freno)return r(inicio+'Yo empezaría por una prueba pequeña. ¿Qué tendría que salir bien para que valga la pena seguir?')
  return r(inicio+'Me dijiste '+cita(p.freno)+'. '+(recurso?
   'Mediría la reserva y el gasto diario para calcular cuánto dura. ¿Cuánto tienes y cuánto usas al día?':
   'Haría una prueba pequeña para comprobar si ese obstáculo impide dar el primer paso. ¿Qué podrías probar sin comprometer todo el plan?'))
 }
 const ahorro=n.match(/^(?:lo (?:del|de) (.+?) )?como (?:le hacemos para |podemos |puedo |hacemos para )?ahorrar (.+)$/)
 if(ahorro&&(!ahorro[1]||sobre(ahorro[1],p.meta))&&sobre(ahorro[2],p.freno))
  return r('Pensando en '+cita(p.meta)+', mediría el consumo de '+ahorro[2]+' por tarea. Probaría un cambio en la que más gasta y compararía el consumo para el mismo resultado. ¿En qué se gasta más?')
 const idea=t.match(/^(?:se me ocurri[oó]|pens[eé] en|podr[ií]amos) ([^.;?]+)[.;] +¿?(?:eso|esto|con eso) (?:resuelve|soluciona|resolver[ií]a) (?:el problema|el obst[aá]culo)(?: o .+)?$/iu)
 if(idea&&p.freno)return r('Todavía no sé si '+cita(idea[1])+' basta. Me dijiste '+cita(p.freno)+'. '+(recurso?
  'Compararía lo que aporta con lo que gastas en el mismo periodo. También habría que cubrir los días sin aportes.':
  '¿Qué resultado de una prueba demostraría que el obstáculo quedó resuelto?'))
 return null
}
function consultar(t,p){
 const n=normal(t).replace(entradaPlan,'').replace(/ (?:por favor|ahora mismo|ahorita)$/,'')
  .replace(/ (?:justo |inmediatamente )?(?:tras|luego de|a continuacion de) /,' despues de ')
 const agenda=consultarAgenda60(n,p)
 if(agenda)return agenda
 if(p.conflicto&&/\b(?:cuadra|encaja|conflicto|problema|horario|contradiccion|compatibles|imposible|requisitos|organizar|puedo empezar|puedo comenzar)\b/.test(n))return r(p.conflicto,'conflicto')
 const rel=consultaRelacion53(t,p,api)
 if(rel)return rel
 if(!p.meta&&!p.pasos.length&&!p.sinOrden&&!p.freno)return null
 const razon=consultaPlan60(n,p,api)??pensarPlan(t,n,p)
 if(razon)return razon
 const meta=/\b(?:(?:mi|la|el) (?:objetivo|meta|intencion|proposito)|que (?:queria|quiero|intentaba|estoy intentando) (?:conseguir|lograr|hacer|terminar)|que me (?:propuse|proponia)|que tenia pensado)\b/.test(n)
 const freno=/\b(?:bloque(?:a|ando|o)|fren(?:a|o|ando|aba)|obstaculo|impedimento|dificulta|poniendo dificil|problema|impid(?:e|iendo|io)|detiene|ata(sco|scado)|traba)\b/.test(n)||/^(?:.* y )?(?:que (?:me |nos )?(?:falta|faltaba|hace falta)|de que carezco)(?: para .+)?$/.test(n)&&p.freno
 if(meta&&freno)return r(/^que (?:me )?(?:impide|frena|detiene|bloquea)/.test(n)&&p.freno?'Me dijiste que te frena '+cita(p.freno)+'. Tu objetivo es '+cita(p.meta)+'.':describir52({...p,pasos:[]}).replace(/\n/g,' '))
 if(meta)return p.meta?r('Tu objetivo es '+cita(p.meta)+'.'):r('No me dijiste todavía el objetivo.','faltan')
 if(freno)return p.freno?r((p.carencia?'Te falta ':'Me dijiste que te frena ')+cita(p.freno)+'.'):r('No me has mencionado un obstáculo concreto.','faltan')
 const xs=p.pasos
 if(p.dudaAbierta&&/\b(?:te dije|te especifique|te aclare|te indique|te conte|dije cual|te he dicho)\b/.test(n))return duda('No me dijiste cuál de las opciones elegiste. ¿A qué paso te refieres?')
 const pend=xs.filter(x=>!x.hecho)
 const resume=/\b(?:orden|lista|secuencia|plan|itinerario|programa|recorrido|de principio a fin|pasos|tareas|recados|actividades|acciones|cosas|todo|todas|todos)\b/.test(n)
 const avance=/\b(?:queda[n]?|pendiente[s]?|falta[n]?|por hacer|sin hacer|siguen|faltaria[n]?|resta[n]?)\b/.test(n)&&!/(?:como (?:me )?queda[n]?|en que orden queda[n]?|queda (?:el|mi|nuestro) plan)/.test(n)
 if(p.sinOrden&&(/\b(?:orden|primero|primera|antes|despues|empiezo|inicio)\b/.test(n)||pend.length>1&&/\b(?:sigue|toca)\b/.test(n)))return duda('No me dijiste qué va primero. ¿Qué paso prefieres?')
 if(!xs.length)return null
 function paso(x){
  if(!x)return duda()
  p.foco=x.id
  return r('Paso '+(xs.indexOf(x)+1)+' · '+item(x)+'.')
 }
 let m
 if((m=n.match(/^(?:de|entre) (.+?) (?:y|o) (.+?) (?:que|cual) .*(antes|primero|despues|ultimo)$/))){
  const a=resolver(p,m[1]),b=resolver(p,m[2])
  if(!a||!b||a===b)return duda()
  return paso((xs.indexOf(a)<xs.indexOf(b))===(/antes|primero/.test(m[3]))?a:b)
 }
 if((m=n.match(/\bentre (.+?) y (.+)$/))&&/^(?:que|cual)/.test(n)){
  const a=resolver(p,m[1]),b=resolver(p,m[2])
  if(!a||!b||a===b)return duda()
  const i=xs.indexOf(a),j=xs.indexOf(b),ys=xs.slice(Math.min(i,j)+1,Math.max(i,j))
  if(ys.length===1){p.foco=ys[0].id;return r('En medio va '+item(ys[0])+'.')}
  return r(ys.length?orden52(ys):'No hay otro paso entre los dos.')
 }
 if((m=n.match(/\b(antes|despues) (?:del? |que )(.+)$/))&&!/\b(?:para que|necesito|requisito|depende)\b/.test(n)){
  const a=resolver(p,m[2].replace(/ (?:que|cual) (?:(?:paso|accion|tarea|me) )?(?:sigue|toca|va|viene|hago).*$/,''))
  if(!a)return duda()
  const b=xs[xs.indexOf(a)+(m[1]==='antes'?-1:1)]
  return b?paso(b):r('No hay otro paso '+m[1]+'.')
 }
 if(/\b(?:que (?:ya )?(?:hice|termine|complete)|ya (?:hice|termine|complete|estan hechos)|he hecho|completados|terminadas|hechos)\b/.test(n)){
  const ys=xs.filter(x=>x.hecho)
  return r(ys.length?'Ya completaste '+ys.map(x=>cita(x.texto)).join(', ')+'.':'Aún no registré ningún paso como hecho.')
 }
 if(avance&&!/\b(?:para|requisito|necesito|cambie|cambiado)\b/.test(n)){
  if(/^cuant/.test(n))return r('Quedan '+pend.length+' pasos.')
  return r(siguiente(p,true))
 }
 if(/\b(?:al final|para el final|en ultimo lugar|lo ultimo|ultimo paso)\b/.test(n)&&!/\b(?:orden|entre|todo|antes|despues)\b/.test(n))return paso(xs.at(-1))
 if(/\b(?:primer (?:paso|lugar)|primera (?:cosa|tarea|actividad)|al inicio|al principio)\b/.test(n)&&!/\b(?:orden|entre|antes|despues|siguiente|terminado)\b/.test(n))return paso(xs[0])
 if(n==='que va primero'){p.foco=xs[0].id;return r('Paso 1 · '+xs[0].texto+'.')}
 if(/\b(?:siguiente|sigue|toca|va ahora|viene ahora|continuo|prosigo|empiezo|empezamos|comienzo|arranco|siguiente paso)\b/.test(n)||/^(?:que hago ahora|ahora que|que va primero|que hago primero|que viene despues|que paso va primero)$/.test(n))return r(siguiente(p))
 if(/\b(?:cambiado|cambie|sustituimos|para que|por que|necesito|depende|requisito|sirve|prioridad|antes de|despues de)\b/.test(n))return null
 if((m=n.match(/\b((?:primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|ultim[oa]|penultim[oa])(?: (?:paso|tarea|accion|cosa))?|paso [1-8])(?: (?:ahora|del plan))?$/)))return paso(resolver(p,m[1]))
 if(resume&&/^(?:recuerdame|dime|enumera|muestrame|repiteme|dame|como (?:va|qued|era|es|sigue|hago)|cual(?:es)? (?:es|son|era|fue)|en que|puedes|me (?:das|dices|recuerdas|muestras)|repasame|que (?:pasos|tareas|orden|tenia))/.test(n))return r(describir52(p))
 return null
}
function coherente(p){
 const xs=p.pasos,ids=xs.map(x=>x.id)
 return xs.length<=8&&new Set(ids).size===xs.length&&xs.every(x=>typeof x.texto==='string'&&x.texto.trim()&&x.texto.length<=900)&&p.enlaces.every(([a,b])=>ids.includes(a)&&ids.indexOf(a)<ids.indexOf(b)&&(!xs[ids.indexOf(b)].hecho||xs[ids.indexOf(a)].hecho))
}
export function planes53(){
 const base=planes52()
 let pendiente=false,retirado=false,citaPendiente=null
 function borrar(){pendiente=false;retirado=false;citaPendiente=null;base.borrar()}
 // El puente comprueba homónimos en otras memorias antes de ejecutar la orden.
 function temaOlvido(q){
  if(typeof q!=='string'||q.length>900||/[\p{C}]/u.test(q))return null
  q=q.normalize('NFC').trim().replace(/\s+/gu,' ')
  const orden=ordenDeOlvido(q)
  if(!orden||!admisible53(q))return null
  return sobre(orden.tema,base.leer53().meta)?orden.tema:null
 }
 function turno(q){
  const citaParaCambiar=citaPendiente
  citaPendiente=null
  if(typeof q!=='string'||q.length>900||/[\p{C}]/u.test(q))return null
  q=q.normalize('NFC').trim().replace(/\s+/gu,' ').replace(/^\/plan53\b/i,'/plan52')
  if(q&&!q.startsWith('/')&&/\b(?:segun|me dijo|dice que|dijo que|por ejemplo|imagina que|supongamos que|en caso de que|si acaso|no recuerdes|no anotes)\b/.test(normal(q))){pendiente=false;return null}
  if(!q||q.startsWith('/')||!admisible53(q)){
   pendiente=false
   if(/^\/(?:nuevo|pausa|salir|loto cerrar|reiniciar-temas confirmar|contexto45 borrar)$/.test(q))retirado=false
   return base.turno(q)
  }
  if(/^(?:segun |por ejemplo|imagina que|supongamos que|si |quiza[s]? |tal vez |creo que |cuando |no se si |me dijo |me dijeron )/.test(normal(q)))return null
  const t=limpia(q),n=normal(t)
  if(/^(?:cambiemos de tema|olvida este tema|otra cosa|hablemos de otra cosa|(?:borra|olvida|descarta|cancela|suelta) (?:mi|el|nuestro) plan)$/.test(n)){
   const respuesta=base.turno(q)
   pendiente=false;retirado=!!respuesta
   return respuesta
  }
  if(/\b(?:no (?:he |hemos )?(?:decidido|decidi|decidimos|elegido|definido|defini|se)|sin (?:elegir|decidir|definir)) (?:aun |todavia )?(?:el orden|cual (?:sera |va )?primero)\b/.test(n))return base.turno(q)
  // Mencionar varias opciones no elige su orden. Analizar la lista por
  // separado y dejar constancia de la decisión pendiente.
  const incierto=t.match(/^(?:(.+?)[.;,] +)?(?:(?:todav[ií]a|a[uú]n|por ahora) )?(?:no (?:decido|hemos decidido|he decidido|decid[ií]|eleg[ií]|s[eé]|defin[ií])|sigo sin decidir|sin decidir) (?:a[uú]n |todav[ií]a )?(?:en qu[eé] orden|cu[aá]l (?:voy a hacer|hago|hacer|har[eé]|ser[aá]|va) primero)(?: [\p{L} ]{1,30})?$/iu)
  if(incierto&&!/[?¿]/u.test(q)){
   if(incierto[1]){
    const declaracion=turno(incierto[1])
    if(!declaracion||declaracion.evento!=='verificada')return declaracion
   }
   const plan=base.leer53()
   if(plan.pasos.length>1){
    plan.sinOrden=true
    base.cargar53(plan)
    return duda('Dejaste el orden por decidir. ¿Qué paso quieres hacer primero?')
   }
   return null
  }
  const antes=base.leer53(),p=structuredClone(antes)
  const aclarar=pendiente
  pendiente=false
  if(p.meta||p.pasos.length)retirado=false
  const olvido=ordenDeOlvido(q)
  if(!olvido&&pideOlvido.test(q))return null
  if(retirado&&(olvido||recordarPlan.test(n)||/^cual (?:es|era) mi (?:meta|objetivo)$/.test(n)))return r('Ya no tengo un plan activo en esta conversación.','faltan')
  if(olvido){
   const {tema,despues}=olvido,meta=normal(p.meta)
   if(!sobre(tema,meta))return null
   if(!(' '+meta+' ').includes(' '+tema+' ')||/(?:^| )(?:y|o|tambien|ademas)(?: |$)/.test(meta)&&tema!==meta||
      p.pasos.some(x=>sobre(tema,x.texto)&&normal(x.texto)!==meta))
    return duda('Podrías referirte solo a una parte del plan. Para descartarlo entero, dime «olvida mi plan».')
   borrar();retirado=true
   return r('Descarté el plan de esta conversación.'+(despues?' Ya no tengo un objetivo activo.':''))
  }
  const compuesto=q.match(/^(.+?)[.,;]?\s*¿(.+?)\??$/u)
  if(compuesto&&!compuesto[1].includes('¿')&&!/^(?:de|entre|con|segun|entonces|y|ahora|oye|bien|pues|franky)(?: |$)/.test(normal(compuesto[1]))&&!pregunta(n)){
   const a=turno(limpia(compuesto[1]))
   if(a&&['verificada','correccion'].includes(a.evento)){
    const b=turno('¿'+compuesto[2]+'?')
    if(b)return r(b.texto,a.evento)
   }
   if(a)return a
   base.cargar53(antes)
  }
  const consulta=/[?¿]/u.test(q)||pregunta(n)||enMiLugar.test(n.replace(entradaPlan,''))||/^puedo .+ (?:antes de|sin) /.test(n)
  let result
  if(consulta)result=consultar(t,p)
  else if(!/^(?:si |quiza|tal vez|creo que|cuando |no se si )/.test(n)){
   if(aclarar&&!/\b(?:no|nunca|manana|todavia|sin|casi|aun|antes|despues|luego|cambia|quiero|voy)\b/.test(n)){
    const x=resolver(p,t)
    if(x)result=acciones53('Ya hice el paso '+(p.pasos.indexOf(x)+1),p,api)
   }
   if(!result){
    result=aclararCita(t,p,citaParaCambiar)??agenda60(t,p)??agenda(t,p)??ambiguedad(t,p)??objetivo(t,p)
    if(result?.citaPendiente){citaPendiente=result.citaPendiente;delete result.citaPendiente}
    if(!result){
     const rel={...p}
     result=relaciones53(t,rel,api)
     if(result)Object.assign(p,rel)
    }
    if(!result)result=acciones53(t.replace(/^(?:he cambiado|cambié) (?:el|la) [^.]+\. (?=en (?:vez|lugar) de )/iu,''),p,api)
   }
  }
  if(!result){
   result=base.turno(q)
   if(!coherente(base.leer53())){base.cargar53(antes);return duda()}
   if(antes.agenda||antes.plazo||antes.extremo){const actual=base.leer53();cotejarAgenda60(actual);base.cargar53(actual)}
  }else{
   if(!coherente(p))return duda('El cambio rompe el orden necesario. ¿Qué requisito quieres revisar?')
   if(['verificada','correccion'].includes(result.evento)||consulta){
    p.provisional=''
    cotejarAgenda60(p)
    base.cargar53(p)
   }else if(p.conflicto&&result.evento==='conflicto')base.cargar53({...antes,conflicto:p.conflicto})
  }
  if(result?.evento==='duda'&&!consulta)base.cargar53({...base.leer53(),dudaAbierta:true})
  else if(result&&['correccion','verificada'].includes(result.evento))base.cargar53({...base.leer53(),dudaAbierta:false})
  if(aclarar&&consulta&&result?.evento==='duda')pendiente=true
  if(result?.evento==='duda'&&/^(?:ya |he |termine)/.test(n)&&/\b(?:hice|termin|complet|hecho)/.test(n))pendiente=true
  return result
 }
 return {borrar,turno,estado:base.estado,temaOlvido}
}

// No convertir una indicación de calendario en un requisito causal.
// Se distinguen compromisos, restricciones de disponibilidad y solapamientos.
const dias=/\b(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/
function agenda(t,p){
 const s=normal(t)
 const dia=s.match(dias)?.[1],previo=p.cita??(p.agenda?.length?{...p.agenda.at(-1),tema:[]}:null)
 const choca=texto=>{p.conflicto=texto+' ¿Qué horario quieres cambiar?';return r(p.conflicto,'conflicto')}
 if(previo){
  if(/\b(?:a (?:esa|la misma) hora|al mismo tiempo|a la vez)\b/.test(s)&&/\b(?:en otra parte|en otro lugar|en otro sitio|otra (?:cita|reunion))\b/.test(s)&&/\b(?:estar|asistir|visitar|ir|acudir)\b/.test(s))
   return choca('Hay un conflicto entre las dos citas. No puedes estar en dos lugares a la vez. Ya tenías previsto '+cita(previo.texto)+'.')
  const comun=previo.tema.some(x=>s.split(' ').includes(x))
  if(dia&&dia!==previo.dia&&comun&&/\b(?:solo|unicamente|exclusivamente|nada mas)\b/.test(s))
   return choca('Los días son incompatibles. Anotaste '+cita(previo.texto)+' y la otra indicación dice '+cita(t)+'.')
 }
 if(!dia||/\b(?:luego|despues|primero|antes|y|cambia|pendientes|encargos|plan)\b/.test(s))return null
 const meta=t.match(/^(?:para (?:el )?\p{L}+[, ]+)?(?:tengo que|debo|necesito|voy a|he de|me toca) (.+)$/iu)
 if(!meta||p.pasos.length||p.meta)return null
 const tema=normal(meta[1]).split(' ').filter(x=>x.length>3&&!dias.test(x)&&!['para','tengo','debo','necesito','otra','mismo','esta','este','hora','cita','solo','falta'].includes(x))
 p.cita={dia,tema,texto:limpia(t)}
 p.pasos=[{id:1,texto:limpia(meta[1]),hecho:false}]
 p.provisional=''
 return r('Lo anoté para el '+dia+'. '+describir52(p),'verificada')
}
function ambiguedad(t,p){
 const s=normal(t)
 const lista=t.match(/^(?:tengo|hay|me quedan|anot[eé]) (?:pendientes? )?(?:dos|2) (\p{L}+s),? (?:una?|el primero|la primera) (para .+?|de .+?) y (?:otr[oa]|la segunda|el segundo) (.+)$/iu)
 if(lista&&!p.pasos.length){
  const nombre=lista[1].slice(0,-1)
  p.pasos=[lista[2],lista[3]].map((x,i)=>({texto:nombre+' '+x,hecho:false,id:i+1}))
  p.sinOrden=true
  return r(describir52(p),'verificada')
 }
 if(p.pasos.length<2)return null
 const imprecisa=s.match(/^(?:(?:mejor|ahora) )?(?:pasa|aplaza|cambia|mueve|pospon|retrasa|quita|elimina|borra|cancela|deja) (?:una?|uno|alguna?|alguno) de (?:mis|las|los|esas|esos|estas|estos) (\p{L}+)s\b/u)
 if(imprecisa){
  const nombre=normal(sustantivo56(imprecisa[1]+'s')?.baseSingular||imprecisa[1])
  const opciones=p.pasos.filter(x=>normal(x.texto).split(' ').includes(nombre))
  if(opciones.length>1){
   const r=duda('Hay varias opciones. ¿Cuál quieres cambiar, '+opciones.map(item).join(' o ')+'?')
   const dia=s.match(/ (?:al|a el|para el) (lunes|martes|miercoles|jueves|viernes|sabado|domingo)$/)?.[1]
   if(dia&&opciones.every(x=>/\((?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)\)$/.test(normal(x.texto))))r.citaPendiente={dia,ids:opciones.map(x=>x.id)}
   return r
  }
 }
 const edicion=s.match(/^(?:mejor |ahora )?(?:pasa|aplaza|cambia|mueve|pospon|retrasa|quita|elimina|borra|cancela|deja) (.+?)(?: (?:para |a |de dia|de fecha|de hora|de mi lista|de la lista).*)?$/)
 if(!edicion||/\b(?:al principio|al final|despues de|antes de|por|en vez de|al inicio|en lugar de)\b/.test(s))return null
 const candidatos=p.pasos.filter(x=>resolver({...p,pasos:[x]},edicion[1]))
 if(candidatos.length>1&&!resolver(p,edicion[1])){
  const opciones=candidatos.map(item)
  return duda('Hay varias opciones. ¿Cuál quieres cambiar, '+opciones.slice(0,-1).join(', ')+' o '+opciones.at(-1)+'?')
 }
 return null
}

// La aclaración vale para un turno y para las opciones del mismo hilo. Esta
// edición se limita a la nota local. No hay ningún vínculo con un calendario.
function aclararCita(t,p,cambio){
 if(!cambio||t.length>80||/[.;?!¿¡]/u.test(t)||/\b(?:no|o|y|otra|olvida|cambia|mueve|ninguna|ambas|sin|primero voy)\b/.test(normal(t)))return null
 const opciones=p.pasos.filter(x=>cambio.ids.includes(x.id))
 const x=resolver({...p,pasos:opciones},t)
 if(!x||x.hecho||!dias.test(normal(x.texto)))return null
 x.texto=x.texto.replace(/\(\p{L}+\)$/u,'('+nombreDia60(cambio.dia)+')')
 p.foco=x.id
 return r('En el plan de este chat cambié la fecha de '+cita(x.texto)+'.','correccion')
}
