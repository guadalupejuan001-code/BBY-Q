// Plan local de X. Distingue el orden elegido de los requisitos declarados.
// Los vínculos apuntan a acciones, no a posiciones. Una corrección conserva
// el vínculo aunque cambie la frase. Nada de este grafo se escribe al perfil.
import {reservado24} from './aprender24.mjs'
import {completada52,referencia52} from './morfologia52.mjs'
import {sinRegistro45} from './habla45.mjs'

const normal=t=>t.toLocaleLowerCase('es').replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)])
const limpio=t=>t.trim().replace(/^[¿¡ ,:]+|[ ,.:!?…]+$/g,'')
const infinitivo=/^\p{L}*(?:ar|er|ir)(?:se|me|te|nos|le|les|lo|la|los|las)?(?: |$)/iu
const irregulares=new Map(Object.entries({podr:'poder',querr:'querer',habr:'haber',sabr:'saber',cabr:'caber',pondr:'poner',tendr:'tener',saldr:'salir',vendr:'venir',valdr:'valer',dir:'decir',har:'hacer'}))
function futuro(t){
 // Conservar tildes hasta distinguir el futuro del pretérito.
 return t.replace(/^(\p{L}*r)(?:é|emos)(?= |$)/iu,(v,raiz)=>{
  const r=normal(raiz)
  return irregulares.get(r)??(infinitivo.test(r)?raiz:v)
 })
}
const nombre=t=>futuro(limpio(t)
 .replace(/^(?:yo )?(le|les|lo|la|los|las) (?:voy a|tengo que|debo|necesito) (\p{L}+(?:ar|er|ir))(?= |$)/iu,'$2$1')
 .replace(/^(?:(?:yo )?(?:tengo que|hay que|debo|necesito|quiero|voy a|vamos a|tenemos que|debemos) |(?:primero|antes) )/iu,'')
 .replace(/^a (?=\p{L}*(?:ar|er|ir)(?:se|me|te|nos|le|les|lo|la|los|las)?(?: |$))/iu,''))
const clave=t=>normal(limpio(t)).replace(/^(?:el|la|las|los|un|una) /u,'')
const cita=t=>'«'+t+'»'
const salida=(texto,evento=null)=>({texto,evento})
const falta=t=>salida(t,'faltan')
const duda=t=>salida(t,'duda')
const conflicto=t=>salida(t,'conflicto')
const vacio=()=>({pasos:[],enlaces:[],meta:'',freno:'',carencia:false,foco:null,cambiado:null})
const ordinales=['primer','segund','tercer','cuart']
// Las mismas categorías interpretan preguntas y referencias en una orden.
// Un nombre temático fuera del vocabulario no se elimina para forzar una lectura.
const grupos={
 articulo:'el la lo los las un una mis mi nuestro nuestra nuestros nuestras este esta estos estas',
 particula:'en al como por para con de del a se me nos yo que',
 paso:'paso tarea accion punto actividad etapa movimiento cosa lugar puesto posicion fase',
 lista:'pasos tareas acciones puntos actividades etapas movimientos cosas fases',
 plan:'plan orden secuencia lista itinerario',
 interrogativo:'que cual cuales como donde',
 pedir:'recuerdas recuerde recordarias dices enseñas muestras dime dame muestrame repasa recuerdame resume retomemos repite enumera ordena explica indicame',
 verbo:'hare haremos harian haria sigue seguira toca tocara es son seria serian esta estan era eran fue van va hago voy hacemos hacia haria toca tocan sigue siguen viene vienen quedan queda quedo iba iban habia hay venia tenia',
 auxiliar:'debo deberia deberiamos necesitamos necesito tengo tenemos hacer hacen',
 inicio:'antes inicio principio empezar comenzar arranque iniciar inicial',
 fin:'final terminar acabar finaliza',
 adverbio:'despues entonces aun inmediatamente finalmente exactamente concretamente hoy ahora luego despues justo inmediatamente todavia aun',
 adjetivo:'nuevo nueva nuevos nuevas actual actuales actualizado actualizada definitivo definitiva',
 pendiente:'siguiente siguientes proximo proxima pendientes pendiente faltan falta'
}
const roles=new Map()
for(const [id,palabras] of Object.entries(grupos))
 for(const palabra of palabras.split(' '))if(!roles.has(palabra))roles.set(palabra,id)
const ordinal=/^(?:primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|ultim[oa]|[0-9]+)$/
const etiqueta=w=>ordinal.test(w)?'ordinal':roles.get(w)||'otro'
function posicion(t){
 const ws=t.split(' '),ord=ws.filter(x=>ordinal.test(x))
 if(ord.length!==1||ws.some(x=>!['ordinal','articulo','paso','particula'].includes(etiqueta(x))))return null
 return ord[0]
}
const eso=/^(?:esto|eso|aquello|es[ea]|est[ea]|ese paso|esa tarea|esa accion|ese punto|lo anterior|hacerlo|hacer eso)$/
const vago=t=>eso.test(normal(t))||posicion(normal(t))!==null
const valido=t=>!!t&&t.length<=160&&!vago(t)&&!/[;?!¿¡]|[.]\s/u.test(t)&&
 !/^(?:no|nunca|si|o|y|despues|antes|eso|eso mismo|todavia|pero|quiz[aá]s?|tal vez)(?: |$)|(?:^| )(?:o|pero|en lugar de|en vez de|y no|aunque|salvo|excepto|si puedo|si quieres)(?: |$)/iu.test(t)
const enlace=/[,;.]?\s+(?:y )?(?:luego|despu[eé]s de eso|despu[eé]s|tras eso|para terminar|m[aá]s tarde|a continuaci[oó]n|enseguida|por [uú]ltimo|al final|finalmente|segundo|tercero|cuarto|al [uú]ltimo)(?:[,.:])?\s+/iu
const introducir=/^(?:(?:mi plan es|quiero|voy a|vamos a|tengo que|tenemos que|necesito|mi plan:) )?(?:primero|para empezar|en primer lugar|lo primero es|de entrada)[,:]? (.+)$/iu
const objetivo=/^(?:mi (?:objetivo|meta|plan) (?:es|ser[aá])|lo que (?:quiero|busco) (?:hacer |lograr )?es|quiero (?:conseguir|lograr)) (.+)$/iu
const freno=/^(?:pero |y )?(?:me (?:frena|bloquea|impide avanzar|detiene|preocupa)|(?:mi |el )?(?:problema|impedimento|obst[aá]culo) es|lo que me (?:frena|bloquea) es|estoy (?:atascad[oa]|bloquead[oa]) (?:con|por)) (.+)$/iu
const ausencia=/^(?:pero |y )?(?:me (?:faltan?|hacen? falta)|no (?:tengo|tenemos|dispongo de|contamos con|cuento con|hay|consigo)|carezco de|estoy sin|nos faltan?) (.+)$/iu
function obstaculo(t){
 const motivo=t.match(/^(?:no (?:puedo|podemos|logro|consigo)|me cuesta|me resulta imposible) .+? (?:porque|ya que|debido a que|debido a|por) (.+)$/iu)
 const causa=limpio((motivo?.[1]??t).split(/(?:[,.;] | y )?(?:por (?:eso|ello|tanto)|as[ií] que|entonces|de modo que) /iu)[0])
 const r=causa.match(ausencia)??causa.match(freno)
 if(r&&valido(r[1]))return {freno:r[1],carencia:ausencia.test(causa)}
 if(motivo&&valido(causa))return {freno:causa,carencia:false}
}
const bloqueo=/^(.+?)[,; ]+(?:pero|sin embargo|aunque|solo que)[, ]+(.+)$/iu
const preguntaMeta=/^(?:(?:cual|que) (?:es|era|seria) (?:mi|el|la|nuestro|nuestra) (?:objetivo|meta|proposito|fin)(?: del plan)?|que (?:quiero|queria|busco|intento|planeo|pretendo) (?:lograr|conseguir|hacer|alcanzar)|para que (?:es|era) (?:todo )?(?:esto|ese plan|el plan))$/
const preguntaFreno=/^(?:que (?:me )?(?:frena|frenaba|bloquea|detiene|impide avanzar|preocupa|esta frenando|impide seguir|hace falta|falta|impide|no tengo|necesito todavia)|cual (?:es|era) (?:mi|el) (?:freno|problema|obstaculo|impedimento)|por que (?:no puedo|no podia) (?:seguir|avanzar))$/
function asunto(t){
 const palabras=t.replace(/^(?:dime |recuerdame )/,'').replace(/^(cual (?:es|era) (?:el|mi) (?:obstaculo|impedimento|problema)) para .+$/,'$1')
  .replace(/^(que (?:me )?impide) \p{L}*(?:ar|er|ir)$/u,'$1').replace(/ (?:esta |estaba )?(?:frenando|deteniendo|bloqueando|impidiendo)$/,' frena').split(' ')
 const canon=palabras.filter((x,i)=>!(i===1&&palabras[0]==='que'&&['la','lo','las','los','nos'].includes(x))).join(' ')
 return preguntaMeta.test(canon)?'meta':preguntaFreno.test(canon)?'freno':null
}
function describirContexto(p,id){
 if(id==='meta')return p.meta?'Tu objetivo es '+cita(p.meta)+'.':'Me falta saber qué quieres conseguir.'
 if(!p.freno)return 'No mencionaste un obstáculo concreto.'
 return (p.carencia?'Me dijiste que te falta conseguir ':'Me dijiste que te frena ')+cita(p.freno)+'.'
}
const interrogativos=new Set(grupos.interrogativo.split(' '))
// Cuantificadores y partículas intermedias solo se suprimen en la
// consulta. Los datos originales de cada paso permanecen intactos.
function reducir(t){
 return t.replace(/[,¿?]/g,' ').replace(/\s+/g,' ').trim()
  .replace(/^(?:me |nos )(?=recuerdas|recordarias|muestras|dices|enseñas)/,'')
  .replace(/\b(?:dos|tres|cuatro|[234]) (?=pasos|tareas|etapas|cosas|actividades|acciones|puntos)/g,'')
  .replace(/ (?:ahora|actualmente|entonces|hoy|exactamente|concretamente) (?=\S)/g,' ')
  .replace(/^(?:ahora|entonces) (?=que |cual )/,'')
}
const interroga=w=>interrogativos.has(w)
function lectura(t){
 const palabras=reducir(t).split(/ +/)
 const primero=palabras[0]
 const categorias=palabras.map(etiqueta)
 const hay=id=>categorias.includes(id)
 const pregunta=interroga(primero)||etiqueta(primero)==='pedir'||
  (['en','con','por'].includes(primero)&&interroga(palabras[1]))
 if(!pregunta||hay('otro')||palabras.length>16)return null
 const ord=palabras.filter(x=>ordinal.test(x))
 if(ord.length>1)return {modo:'duda'}
 if(ord.length)return {modo:'posicion',id:ord[0]}
 if(hay('inicio')||hay('fin'))return {modo:'posicion',id:hay('inicio')?'primero':'ultimo'}
 if(hay('pendiente')||palabras.includes('siguen')||palabras.includes('faltan'))return {modo:'pendiente',todos:hay('lista')}
 if(hay('lista')||hay('plan'))return {modo:'orden',solo:!palabras.includes('plan')}
 if(hay('paso')||hay('verbo')||hay('auxiliar'))return {modo:'accion'}
 return null
}
// La acción nombrada y la pregunta pueden aparecer en cualquiera de los
// dos órdenes. Nunca se descartan verbos o sustantivos de la referencia.
function relativa(t){
 const k=t.replace(/[,¿?]/g,' ').replace(/\s+/g,' ').trim()
   .replace(/^(tras|luego de|a continuacion de) /,'despues de ')
   .replace(/ (tras|luego de|a continuacion de) /,' despues de ')
 const m=k.match(/^(?:(.+?) )?(antes|despues) de (.+)$/)
 if(!m)return null
 let pregunta=m[1],referencia=m[3]
 if(!pregunta){
  const r=referencia.match(/^(.+?) ((?:que|cual|como|dime|recuerdame) .+)$/)
  if(!r)return null
  pregunta=r[2];referencia=r[1]
 }
 const intento=lectura(pregunta.replace(/^(que (?:necesito|debo|tengo que)) \p{L}*(?:ar|er|ir)$/u,'$1'))
 return intento&&['accion','pendiente'].includes(intento.modo)?{ref:referencia,direccion:m[2]}:null
}
function terminado(t){
 const palabras=t.replace(/[,;:]/g,' ').trim().split(/ +/)
 if(palabras.includes('no')||palabras.includes('nunca'))return null
 const accion=/^(?:hice|termine|complete|acabe|finalice|conclui|realice)$/
 const resultado=/^(?:list[oa]|hech[oa]|acabad[oa]|terminad[oa]|completad[oa]|finalizad[oa])$/
 const indice=palabras.findIndex(w=>accion.test(w)||resultado.test(w))
 if(indice<0)return null
 const aux=w=>['ya','esta','quedo','tengo','he'].includes(w)
 const pasado=palabras.slice(0,indice),posterior=palabras.slice(indice+1)
 if(pasado.every(aux)&&posterior.length)return posterior.join(' ').replace(/^con /,'')
 if(posterior.length)return null
 if(pasado.some(w=>['lo','la'].includes(w))&&accion.test(palabras[indice])&&pasado.every(w=>aux(w)||w==='lo'||w==='la'))return 'eso'
 const ref=pasado.filter(w=>!aux(w)).join(' ')
 return ref&&resultado.test(palabras[indice])?ref:null
}
const pendiente=/^(?:que (?:sigue|toca|queda|falta|va ahora|hago|hacemos|me queda|me falta|me toca|viene|viene ahora|tengo que hacer|debo hacer)(?: (?:despues|luego|a continuacion|ahora|por hacer|pendiente))?|(?:ahora|luego|despues) que|cual (?:es|seria) (?:mi |el |nuestro )?(?:siguiente|proximo) paso|(?:por donde|con que|por que paso|con que paso) (?:empiezo|empiezo ahora|empezamos|comienzo|comenzamos|sigo|seguimos|arranco|arrancamos|debo empezar|tengo que empezar|deberia comenzar)|que (?:pasos|tareas) (?:me )?(?:faltan|quedan|siguen)(?: pendientes)?|que (?:tengo|queda) pendiente)$/
const entrada=t=>t.replace(/^(?:(?:oye|pues|pz|ok|va|bro|franky|entonces|a ver|y|por favor|porfa)[, ]+)+/iu,'').replace(/^[¿ ]+/u,'').replace(/[, ]+(?:por favor|porfa|xd+)$/iu,'')
const ambigua='No identifiqué un solo paso. ¿A qué paso te refieres? Dime su número o la acción completa.'
const limite='Puedo seguir hasta cuatro pasos en este plan. ¿Qué parte trabajamos primero?'
const repetida='Hay dos pasos con el mismo nombre. ¿Qué distingue a cada uno?'
const noClaro='No tengo claro el orden. ¿Puedes separar las acciones e indicar cuál va primero?'

// Reconocer la dirección de la relación de manera independiente del orden
// superficial de los dos fragmentos. A se debe completar antes que B.
function relacion(t){
 let r
 if((r=t.match(/^(?:para|a fin de) (.+?)[, ]+(?:primero )?(?:necesito|tengo que|debo|hay que|tenemos que|necesitamos|me hace falta) (.+)$/iu)))return [r[2],r[1],true]
 if((r=t.match(/^(?:necesito|tengo que|debo|hay que|tenemos que|necesitamos|me hace falta) (.+?) para (.+)$/iu)))return [r[1],r[2],true]
 if((r=t.match(/^antes de (.+?)(?:, (?:primero )?| )(?:tengo que|necesito|debo|hay que|tenemos que|necesitamos|deber[ií]a|quiero|voy a|vamos a) (.+)$/iu)))return [r[2],r[1]]
 if((r=t.match(/^despu[eé]s de (.+?)[, ]+(?:tengo que|necesito|debo|hay que|quiero|voy a|vamos a) (.+)$/iu)))return [r[1],r[2]]
 if((r=t.match(/^(?:tengo que|necesito|debo|hay que|quiero|voy a|vamos a) (.+?) (antes|despu[eé]s) de (.+)$/iu)))return normal(r[2])==='antes'?[r[1],r[3]]:[r[3],r[1]]
 return null
}

function resolver(p,t){
 const k=reducir(normal(limpio(t)))
 if(eso.test(k))return p.pasos.find(x=>x.id===p.foco)
 const o=posicion(k)
 if(o!==null){
  return p.pasos[o.startsWith('ultim')?p.pasos.length-1:/^\d+$/.test(o)?Number(o)-1:ordinales.findIndex(s=>o.startsWith(s))]
 }
 const equivalente=t=>clave(t).replace(/(?:^| )(?:las?|los?|el|una?|unos?|unas) (?=\p{L})/gu,' ').trim()
 const exacto=p.pasos.find(x=>clave(x.texto)===clave(t))
 if(exacto)return exacto
 const mencionado=referencia52(t,p.pasos.map(x=>x.texto))
 if(mencionado>=0&&mencionado!==null)return p.pasos[mencionado]
 const otros=p.pasos.filter(x=>equivalente(x.texto)===equivalente(t))
 if(otros.length===1)return otros[0]
 // Solo una coincidencia por palabras completas permite abreviar una acción.
 const frase=clave(t).replace(/^(?:lo de|el de|la de|el paso de|la tarea de|poder) /,'')
  .replace(/(\p{L}+(?:ar|er|ir))(?:se)?(?:lo|la|los|las|le|les)$/u,'$1')
 if(frase.length<3)return
 const xs=p.pasos.filter(x=>(' '+clave(x.texto)+' ').includes(' '+frase+' '))
 return xs.length===1?xs[0]:undefined
}
const orden=xs=>xs.map((x,i)=>(i+1)+'. '+x.texto+(x.hecho?' (hecho)':'')).join('\n')
function describir(p){
 return [p.meta?'Tu objetivo es '+cita(p.meta)+'.':'',orden(p.pasos),p.freno?describirContexto(p,'freno'):''].filter(Boolean).join('\n')||'Todavía no hemos definido los pasos de tu plan.'
}
function ordenar(p){
 const xs=[],cola=p.pasos.slice()
 while(cola.length){
  const i=cola.findIndex(x=>!p.enlaces.some(([a,b])=>b===x.id&&cola.some(y=>y.id===a)))
  if(i<0)return false
  xs.push(...cola.splice(i,1))
 }
 p.pasos=xs
 return true
}
const hayCiclo='Ese requisito forma un ciclo. Cada paso acabaría necesitando su propio resultado. ¿Cuál de las dos indicaciones corrijo?'
function proponer(p,[a,b,final]){
 const antes=nombre(a),despues=nombre(b)
 if(!antes||!despues)return falta(noClaro)
 const xs=[antes,despues].map(t=>vago(t)?resolver(p,t):p.pasos.find(x=>clave(x.texto)===clave(t)))
 if(xs.some((x,i)=>!x&&vago([antes,despues][i])))return duda(ambigua)
 if([antes,despues].some((t,i)=>!xs[i]&&!valido(t)))return duda(noClaro)
 if(!xs[0]&&!xs[1]&&p.pasos.length)return duda('No reconozco ninguno de esos dos pasos. ¿Es otro plan? Si lo es, puedes decir «olvida mi plan» antes de empezar.')
 const insertar=(x,t)=>{
  if(x)return x
  const paso={texto:t,id:p.pasos.length+1,hecho:false}
  p.pasos.push(paso)
  return paso
 }
 const x=insertar(xs[0],antes),y=insertar(xs[1],despues)
 if(p.pasos.length>4)return falta(limite)
 if(x.id===y.id||clave(x.texto)===clave(y.texto))return conflicto(hayCiclo)
 if(!p.enlaces.some(([a,b])=>a===x.id&&b===y.id))p.enlaces.push([x.id,y.id])
 if(!ordenar(p))return conflicto(hayCiclo)
 if(y.hecho&&!x.hecho)return conflicto('El requisito nuevo sería anterior a algo que ya marcaste como hecho. ¿Qué dato corregimos?')
 if(final&&!p.meta)p.meta=y.texto
 p.foco=null
 return salida(describir(p),'verificada')
}

export function planes52(){
 let p=vacio(),provisional='',sinOrden=false
 const borrar=()=>{p=vacio();provisional='';sinOrden=false}
 function estado(){
  const pasos=p.pasos.length,hechos=p.pasos.filter(x=>x.hecho).length
  return {pasos,hechos,pendientes:pasos-hechos,objetivo:!!p.meta,obstaculo:!!p.freno,
   foco:p.foco===null?null:p.pasos.findIndex(x=>x.id===p.foco)+1,restricciones:p.enlaces.length}
 }
 function siguiente(todos=false){
  const xs=p.pasos.filter(x=>!x.hecho)
  if(!xs.length)return salida(p.pasos.length?'Según lo que me dijiste, terminaste todos los pasos.':'Me faltan las acciones. ¿Qué pasos tienes pensados para ese objetivo?')
  p.foco=todos&&xs.length>1?null:xs[0].id
  return salida((todos?'Te queda '+xs.map(x=>cita(x.texto)).join(', '):'Te toca '+cita(xs[0].texto))+'.'+(p.freno?' Sigue pendiente el obstáculo que mencionaste, '+cita(p.freno)+'.':''))
 }
 function consultar(t){
  const x=resolver(p,t)
  if(!x)return duda(ambigua)
  p.foco=x.id
  return salida('Paso '+(p.pasos.indexOf(x)+1)+' · '+x.texto+(x.hecho?' (hecho).':'.'))
 }
 function turno(q){
  if(typeof q!=='string'||q.length>900||/[\p{C}]/u.test(q))return null
  const t=entrada(limpio(q.normalize('NFC').replace(/\s+/gu,' ').replace(/([,;])(?=\p{L})/gu,'$1 '))),n=normal(t)
  const antecedente=provisional
  provisional=''
  let tiene=p.meta||p.pasos.length
  if(/^(?:\/nuevo|\/pausa|\/salir|\/loto cerrar|\/reiniciar-temas confirmar|\/contexto45 borrar|pausa el aprendizaje|cambiemos de tema|olvida este tema|otra cosa|hablemos de otra cosa)$/.test(n)){
   borrar();return null
  }
  if(n==='/plan52')return salida(describir(p))
  if(!/[¿?]/u.test(q)&&(n==='/plan52 borrar'||tiene&&/^(?:borra|olvida|descarta|cancela|suelta) (?:mi|el|nuestro) plan$/.test(n))){
   borrar();return salida('Descarté el plan de esta conversación.')
  }
  // Una mención nominal sin datos se reduce al tipo de recurso. Rechazar
  // cifras, valores, contenido privado y cualquier identificador directo.
  const clase=n.match(/^me (?:falta|hace falta) (?:la |el |un |una )?(direccion|telefono|correo)(?: de [a-zñ]+)?(?: y por eso no puedo \p{L}+)?$/u)
  if(clase&&tiene&&!/[?¿]/u.test(q)&&!sinRegistro45(q)){
   p.freno=clase[1]==='direccion'?'una dirección':clase[1]==='telefono'?'un teléfono':'un correo'
   p.carencia=true
   return salida('Identifiqué el tipo de dato de contacto que te falta. Dejé fuera los datos personales.','verificada')
  }
  if(!t||t.startsWith('/')||/['"«»“”/\\|\[\]{}]/u.test(t)||sinRegistro45(q)||reservado24(q)||
     /\b(?:solo escucha|no me des consejos|no analices|esto es privado|sin consejos|segun|me dijo|dice que)\b/.test(n))return null
  const interrogacion=/[?¿]/u.test(q)
  // Mencionar acciones no equivale a haber elegido una prioridad.
  if(!interrogacion&&/\b(?:no (?:he |hemos )?(?:decidido|decidi|decidimos|elegido|definido|defini|se)|sin (?:elegir|decidir|definir)) (?:aun |todavia )?(?:el orden|cual (?:sera |va )?primero)\b/.test(n)){
   sinOrden=true
   return duda('Todavía no elegiste el orden. ¿Qué paso quieres hacer primero?')
  }
  if(sinOrden&&interrogacion&&/\b(?:primero|primera|primer|antes|orden|inicio)\b/.test(n))
   return duda('No me dijiste qué va primero. ¿En qué orden quieres hacerlo?')
  if(!interrogacion)sinOrden=false
  const palabras=t.replace(/^(?:hoy|ahora|por ahora|de momento)[, ]+(?=quiero |tengo que |voy a |vamos a )/iu,'')
  const baseMeta=palabras.match(/^(?:quiero|voy a|tengo que|necesito|debo|vamos a) (.+)$/iu)
  // Una intención aislada sigue llegando al diálogo habitual. Solo un
  // requisito o bloqueo contiguo la convierte en meta explícita del plan.
  const impedimento=!interrogacion&&obstaculo(t)
  if(antecedente&&!tiene&&(impedimento||relacion(t))){p.meta=antecedente;tiene=true}
  if(tiene&&impedimento){
   Object.assign(p,impedimento)
   return salida(describirContexto(p,'freno'),'verificada')
  }
  // Reconocer una referencia ordinal y una acción pasada por separado.
  // El estado solo se modifica después de resolver ambas sin ambigüedad.
  const compuesto=t.match(/^(.+?)[.,] [¿]?(?:y )?(.+)$/u)
  if(compuesto&&tiene&&/^ya /iu.test(compuesto[1])){
   const lecturaFinal=lectura(normal(compuesto[2]))
   if(lecturaFinal&&['accion','pendiente'].includes(lecturaFinal.modo)){
    const marcado=turno(compuesto[1])
    if(marcado&&marcado.evento==='verificada'){
     const sigue=turno(compuesto[2])
     if(sigue&&sigue.evento===null)return salida(sigue.texto,'verificada')
    }
    return marcado
   }
  }
  // Permite informar y preguntar en la misma frase sin ejecutar otra orden.
  const seguido=t.match(/^((?:ya )?(?:lo )?(?:hice|termin[eé]|complet[eé]|acab[eé]|finalic[eé])(?: .+?)?)[., ]+¿?(?:y )?(?:qu[eé] sigue|qu[eé] toca|qu[eé] hago ahora|ahora qu[eé])$/iu)
  if(seguido&&tiene)return turno(seguido[1])
  let m
  if(!interrogacion){
   const extra=palabras.match(bloqueo)
   const base=extra?extra[1]:palabras
   let bloqueoNuevo=extra&&obstaculo(extra[2])
   if(extra&&!bloqueoNuevo&&baseMeta&&valido(extra[2])&&/\b(?:esta[n]?|es|son|sigue|siguen|quedo|quedaron|impide|falla|falta)\b/.test(normal(extra[2])))bloqueoNuevo={freno:extra[2],carencia:false}
   if(extra&&!bloqueoNuevo)return null
   const inicio=base.match(/^(?:quiero|mi (?:objetivo|plan|meta) es) (.+?)[.:,] (?:para eso,? )?((?:primero|para empezar|en primer lugar) .+)$/iu)
   if(inicio&&!valido(inicio[1]))return duda(noClaro)
   const sec=(inicio?inicio[2]:base).match(introducir),meta=base.match(objetivo)
   const dos=base.match(/^(.+?)[, ]+(?:y )?(?:luego|despu[eé]s|a continuaci[oó]n) (.+)$/iu)
   // Una enumeración con comas necesita una declaración de plan y
   // verbos en cada tramo. «Harina, sal y agua» no fija una secuencia.
   const enumeracion=base.match(/^(?:mi plan es|voy a|quiero|tengo que) (.+,.+)$/iu)?.[1]?.split(/, (?:y )?| y /iu).map(nombre)
   const serie=enumeracion?.length>=2&&enumeracion.every(x=>infinitivo.test(x))?enumeracion:null
   if(serie||sec||dos&&/^(?:quiero|voy a|tengo que|mi plan es) /iu.test(base)&&!/despu[eé]s de /iu.test(base)){
    const tareas=serie??(sec?sec[1]:base.replace(/^mi plan es /iu,'')).split(enlace).map(nombre)
    if(tareas.length>4)return falta(limite)
    if(tareas.length<2)return sec&&/\b(?:luego|despues|y al final)\b/.test(n)?falta(noClaro):null
    if(!tareas.every(valido))return duda(noClaro)
    if(new Set(tareas.map(clave)).size!==tareas.length)return duda(repetida)
    // Una secuencia expresada de nuevo no invalida dependencias ni logros.
    if(p.pasos.length){
     const prev=tareas.map(t=>p.pasos.find(x=>clave(x.texto)===clave(t)))
     if(prev.every(Boolean)&&prev.length===p.pasos.length)return reordenar(prev,bloqueoNuevo,inicio?.[1])
     if(prev.some(Boolean)||p.pasos.some(x=>x.hecho))return duda('Ese orden también cambia los pasos. ¿Cuál quieres sustituir? Para empezar de cero, di «olvida mi plan».')
    }
    const nuevo=vacio()
    if(!p.pasos.length){nuevo.meta=p.meta;nuevo.freno=p.freno;nuevo.carencia=p.carencia}
    if(inicio)nuevo.meta=inicio[1]
    if(extra)Object.assign(nuevo,bloqueoNuevo)
    nuevo.pasos=tareas.map((texto,i)=>({texto,id:i+1,hecho:false}))
    p=nuevo
    return salida(describir(p),'verificada')
   }
   const requisitos=relacion(base)
   if(requisitos){
    // Ensayar en una copia antes de aceptar todas las precedencias del turno.
    const nuevo={...p,pasos:p.pasos.slice(),enlaces:p.enlaces.slice()}
    if(extra)Object.assign(nuevo,bloqueoNuevo)
    const partes=base.split(/[,;. ]+(?:y )?(?=(?:antes de|despu[eé]s de|para) .+? (?:tengo que|necesito|debo|hay que) )/iu)
    if(partes.length>4)return falta(limite)
    for(const parte of partes){
     const par=relacion(parte)
     if(!par)return duda(noClaro)
     // «Para Z necesito X y después Y» aporta dos requisitos y una
     // relación de orden. Una conjunción sin marcador no fija el orden.
     const [accion,objetivo,meta]=par
     const verbo=t=>clave(t).split(' ')[0].replace(/(ar|er|ir)(?:se|me|nos|la|lo|las|los|le|les)$/u,'$1')
     const fin=nuevo.meta&&(!nuevo.pasos.length||!nuevo.foco)&&
      (eso.test(normal(objetivo))||(!objetivo.includes(' ')&&verbo(objetivo)===verbo(nuevo.meta)))?nuevo.meta:objetivo
     const serie=accion.split(enlace)
     const lista=serie.length>1?serie:accion.split(/ y (?=(?:\p{L}+(?:ar|er|ir)|el|la|los|las|un|una|unos|unas)(?: |$))/iu)
     if(lista.length>3)return falta(limite)
     for(let i=0;i<lista.length;i++){
      const res=proponer(nuevo,[lista[i],fin,meta])
      if(res.evento!=='verificada')return res
      if(i&&serie.length>1){
       const temporal=proponer(nuevo,[lista[i-1],lista[i]])
       if(temporal.evento!=='verificada')return temporal
      }
     }
    }
    p=nuevo
    return salida(describir(p),'verificada')
   }
   if(meta||extra&&baseMeta){
    const fin=meta?meta[1]:nombre(base)
    if(/\b(?:rey del mundo|rey de los piratas)\b/.test(normal(fin)))return null
    if(!valido(fin))return duda(noClaro)
    p={...vacio(),meta:fin,...bloqueoNuevo}
    return salida(describir(p)+' ¿Qué paso quieres dar primero?','verificada')
   }
   if(baseMeta&&!tiene&&valido(baseMeta[1])&&infinitivo.test(baseMeta[1]))provisional=baseMeta[1]
  }
  const rectificacion=t.replace(/^(?:he cambiado|cambi[eé]|he sustituido|rectifico|corrijo)(?: [^.]+)?[.:] /iu,'')
  const invertir=rectificacion.match(/^en (?:vez|lugar) de (.+?)[, ]+((?:quiero|voy a|prefiero|tengo que|vamos a) .+|\p{L}*r[eé] .+)$/iu)
  const sustituir=invertir??rectificacion.replace(/^(?:voy a|quiero|tengo que) /iu,'').match(/^(?:(?:corrijo|correcci[oó]n|no)[,:]? )?(?:cambiar?|sustituye|sustituir|reemplazar?|modificar?) (.+?) (?:por|con) (.+)$/iu)
  const mejor=t.match(/^(?:(?:corrijo|no)[,:]? )?(?:mejor|prefiero) (.+?) (?:en vez|en lugar) de (.+)$/iu)
  if(!tiene){
   const referencia=sustituir?.[1]||mejor?.[2]
   return referencia&&vago(referencia)?duda(ambigua):null
  }
  if(/^(?:pensemos juntos|trabajemos juntos|hagamos equipo|vamos a trabajar juntos) (?:en|con|para|sobre) /.test(n)){borrar();return null}
  if(/^(?:que|cual)(?: de los pasos| (?:paso|accion|tarea))? (?:he )?(?:cambie|cambiado|sustituido|sustitui|reemplazado|reemplace)$/.test(n)){
   const paso=p.pasos.find(x=>x.id===p.cambiado)
   return paso?salida('Cambiaste el paso '+(p.pasos.indexOf(paso)+1)+' por '+cita(paso.texto)+'.'):duda('No sé qué paso querías sustituir. ¿A qué paso te refieres?')
  }
  const entre=n.match(/^(.+) entre (.+?) y (.+)$/u)
  if(entre&&lectura(entre[1])){
   const a=resolver(p,entre[2]),b=resolver(p,entre[3])
   if(!a||!b)return duda(ambigua)
   const antes=p.pasos.indexOf(a),despues=p.pasos.indexOf(b)
   if(antes>=despues)return conflicto('Esos extremos no siguen el orden de tu plan. ¿Quieres cambiarlo?')
   const intermedios=p.pasos.slice(antes+1,despues)
   p.foco=intermedios.length===1?intermedios[0].id:null
   return salida(intermedios.length?'En medio va '+intermedios.map(x=>cita(x.texto)).join(' y luego ')+'.':'No has indicado otro paso entre ambos.')
  }
  if(p.carencia&&/^(?:que|cual) .+ (?:me )?(?:falta|hace falta)(?: exactamente| en concreto)?$/.test(n)&&/^(?:un|una|algun|alguna) /.test(normal(p.freno)))
   return duda('Solo mencionaste '+cita(p.freno)+'. No me dijiste cuál. ¿Puedes precisarlo?')
  if(p.enlaces.length&&/^(?:que|cuales) (?:\w+ )?(?:cosas|requisitos|elementos|recursos) (?:me )?(?:hacen falta|faltan|necesito|se necesitan)$/.test(n)){
   const meta=p.pasos.find(x=>clave(x.texto)===clave(p.meta))
   const previos=p.pasos.filter(x=>!x.hecho&&p.enlaces.some(([a,b])=>a===x.id&&(!meta||b===meta.id)))
   return previos.length?salida('Mencionaste '+previos.map(x=>cita(x.texto)).join(' y ')+'.'):falta('No tengo requisitos pendientes para esa meta.')
  }
  const temas=n.split(/[,? ]+y [¿]?/).map(asunto)
  if(temas.length<=2&&temas.every(Boolean)&&!(n==='que me falta'&&p.pasos.length&&!p.freno)){
   const ausente=temas.some(k=>!p[k])
   const cuerpo=temas.map(k=>describirContexto(p,k)).join(' ')
   return ausente?falta(cuerpo+' ¿Puedes completar ese dato?'):salida(cuerpo)
  }
  if(/^(?:despues|antes|luego|que viene despues|que va despues|que va antes|que habia antes)$/.test(n)&&p.foco!==null)
   return turno('¿Qué va '+(n.endsWith('antes')?'antes':'después')+' de eso?')
  if(pendiente.test(n))return siguiente(/\b(?:falta|quedan|faltan|pendiente|tareas|pasos)\b/.test(n))
  const relativo=relativa(n)
  if(relativo){
   const {ref,direccion}=relativo,x=resolver(p,ref)
   if(!x)return vago(ref)?duda(ambigua):null
   const y=p.pasos[p.pasos.indexOf(x)+(direccion==='antes'?-1:1)]
   if(!y)return salida('No mencionaste otro paso '+direccion+' de '+cita(x.texto)+'.')
   p.foco=y.id
   return salida((direccion==='antes'?'Antes':'Después')+' va '+cita(y.texto)+'.')
  }
  const consulta=lectura(n)
  if(consulta?.modo==='duda')return duda(ambigua)
  if(consulta?.modo==='posicion')return consultar(consulta.id)
  if(consulta?.modo==='orden'){
   p.foco=null
   return salida(p.pasos.length&&consulta.solo?orden(p.pasos):describir(p))
  }
  if(consulta?.modo==='pendiente')return siguiente(consulta.todos)
  if(vago(n)&&!/^\d+$/.test(n))return consultar(n)
  if((m=n.match(/^(?:que (?:necesito|necesitaba|hace falta|me hace falta|debo hacer|me falta|tengo que hacer) para|de que depende) (.+)$/))){
   const explicito=resolver(p,m[1])
   const elipsis=!explicito&&p.meta&&/^(?:\p{L}*(?:ar|er|ir))$/u.test(m[1])
   const x=explicito??((eso.test(m[1])||elipsis)&&p.meta?resolver(p,p.meta):undefined)
   if(!x)return vago(m[1])?duda(ambigua):null
   const previos=p.pasos.filter(y=>p.enlaces.some(([a,b])=>b===x.id&&a===y.id))
   if(!previos.length)return falta('No mencionaste requisitos para '+cita(x.texto)+'.')
   if(elipsis)return duda('Si te refieres a '+cita(x.texto)+', mencionaste '+previos.map(y=>cita(y.texto)).join(' y ')+'. ¿Es esa la meta?')
   p.foco=previos.length===1?previos[0].id:null
   return salida('Antes de '+cita(x.texto)+' mencionaste '+previos.map(y=>cita(y.texto)+(y.hecho?' (hecho)':'')).join(' y ')+'.')
  }
  if((m=n.match(/^(?:para que (?:sirve|me sirve|es|necesito|necesitaba|quiero|tengo que|debo|hago|haria|queria)|por que (?:necesito|tengo que|debo|quiero)) (.+)$/))){
   const x=resolver(p,m[1])
   if(!x)return vago(m[1])?duda(ambigua):null
   p.foco=x.id
   const metas=p.enlaces.filter(([id])=>id===x.id).map(([,b])=>p.pasos.find(y=>y.id===b).texto)
   if(metas.length)return salida('Dijiste que necesitas '+cita(x.texto)+' para '+metas.map(cita).join(' y ')+'.')
   return falta('No me dijiste para qué hace falta '+cita(x.texto)+'. ¿Qué buscas conseguir con ese paso?')
  }
  if(interrogacion)return null
  if((m=t.match(freno)??t.match(ausencia))){
   if(!valido(m[1]))return duda('Me falta identificar el obstáculo. ¿Qué te impide avanzar?')
   Object.assign(p,obstaculo(t))
   return salida(describirContexto(p,'freno'),'verificada')
  }
  if(p.freno&&/^(?:ya )?(?:resolvi el problema|supere el obstaculo|nada me frena|no me frena|no hay obstaculos|solucione el problema)$/.test(n)){
   p.freno='';p.carencia=false
   return salida('Quité el obstáculo del plan.','correccion')
  }
  const hecho=terminado(n)
  const finalizada=hecho?null:completada52(t,p.pasos.map(x=>x.texto))
  if(hecho||finalizada!==null){
   const x=hecho?resolver(p,hecho):p.pasos[finalizada]
   if(!x)return duda(ambigua)
   if(x.hecho)return salida('Ya me habías dicho que terminaste '+cita(x.texto)+'.')
   const previo=p.pasos.find(y=>!y.hecho&&p.enlaces.some(([a,b])=>a===y.id&&b===x.id))
   if(previo)return conflicto('Antes de '+cita(x.texto)+' necesitabas '+cita(previo.texto)+'. ¿Ese requisito ya está hecho o cambió?')
   x.hecho=true
   return salida('Según me dices, terminaste '+cita(x.texto)+'. '+siguiente().texto,'verificada')
  }
  if(sustituir||mejor){
   const x=resolver(p,sustituir?sustituir[1]:mejor[2]),nueva=nombre(sustituir?sustituir[2]:mejor[1])
   if(!x){p.cambiado=null;return duda(ambigua)}
   if(x.hecho)return conflicto('Ese paso ya figuraba como hecho. ¿Quieres empezar otro plan?')
   if(!valido(nueva))return duda(noClaro)
   if(p.pasos.some(y=>y!==x&&clave(y.texto)===clave(nueva)))return duda(repetida)
   if(p.meta&&clave(p.meta)===clave(x.texto))p.meta=nueva
   x.texto=nueva;p.foco=x.id;p.cambiado=x.id
   return salida('Cambié el paso '+(p.pasos.indexOf(x)+1)+'.\n'+describir(p),'correccion')
  }
  const instruccion=reducir(n).replace(/^(?:mejor|prefiero|ahora|hazlo|ponlo|corrijo)[, ]+/,'')
  if(p.pasos.length&&/^(?:(?:invierte|invertir|dale la vuelta a|cambia|invierte ahora) (?:el |la )?(?:orden|secuencia|lista)(?: de (?:los pasos|las tareas))?|(?:hazlo |ponlo )?al reves|invierte (?:los pasos|las tareas))$/.test(instruccion))return reordenar(p.pasos.slice().reverse())
  if((m=n.match(/^(?:pon|mueve|pasa) (.+?) (antes|despues) de (.+)$/))){
   const x=resolver(p,m[1]),y=resolver(p,m[3])
   if(!x||!y)return duda(ambigua)
   if(x===y)return conflicto(hayCiclo)
   const xs=p.pasos.filter(z=>z!==x)
   xs.splice(xs.indexOf(y)+(m[2]==='despues'?1:0),0,x)
   return reordenar(xs)
  }
  return null
 }
 function reordenar(xs,freno,meta){
  if(xs.some((x,i)=>x.hecho&&p.pasos[i]!==x))return conflicto('Ese cambio movería un paso que ya figura como hecho. ¿Qué paso pendiente quieres cambiar?')
  const pos=id=>xs.findIndex(x=>x.id===id)
  const r=p.enlaces.find(([a,b])=>pos(a)>pos(b))
  if(r)return conflicto('Antes de '+cita(xs[pos(r[1])].texto)+' necesitabas '+cita(xs[pos(r[0])].texto)+'. ¿Ha cambiado ese requisito?')
  p.pasos=xs;p.foco=null
  if(freno)Object.assign(p,freno)
  if(meta)p.meta=meta
  return salida(describir(p),'correccion')
 }
 return {turno,borrar,estado,
  leer53:()=>structuredClone({...p,sinOrden,provisional}),
  cargar53:nuevo=>{const {provisional:a='',sinOrden:b=false,...d}=nuevo;p=d;provisional=a;sinOrden=b}}

}

export {resolver as resolver52,describir as describir52,orden as orden52}
