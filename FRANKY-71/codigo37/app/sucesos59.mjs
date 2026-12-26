// Un registro por suceso, sin persistencia. La fecha del acuerdo, la del
// plan y la de su ejecución no son intercambiables. Una entrega se ve
// también desde quien recibe, solo si puede identificarse el destinatario.
import {analizarFrase56,fecha56,limpio,norm,nucleo56} from './lengua56.mjs'
import {sustantivo56} from './numero56.mjs'

const dias='lunes martes miércoles jueves viernes sábado domingo'.split(' ')
const semana=new Map(dias.map(d=>[norm(d),d]))
const marca=/\b(?:el |al |para el )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/
const duda=/\b(?:tal vez|quizas?|creo|a lo mejor|podria|puede que|parece|ojala|supuestamente|probablemente|no se si|no recuerdo|no estoy segur[oa]|habria|hubiera|posiblemente)\b/
const ficcion=/\b(?:soñe|soñaba|imagina|imaginemos|supongamos|supon|en (?:el|ese|nuestro) (?:cuento|juego|sueño)|vamos a jugar|en esa historia)\b/
const negado=/\b(?:no|nunca|tampoco|jamas|ni|sin)\b/
const anulado=/\b(?:cancel\p{L}*|anul\p{L}*|suspend\p{L}*|descart\p{L}*|no (?:fuimos|fui|se hizo|pudimos ir)|se cayo el plan)\b/u
const inicio=/^(?:(?:al final|finalmente|primero|luego|despues|mas tarde|entonces|ese dia|ese mismo dia|ese dia mismo|ahi mismo|alli mismo|ahi|alli|en ese mismo lugar|en realidad|de verdad|fuera del juego|al despertar|y) )+/
const contraste=/\b(?:en realidad|de verdad|fuera del juego|al despertar)\b/
const pregunta=/^(que dia(?: de la semana)?|cuando|en que fecha|donde|en que (?:sitio|lugar)) (.+)$/
const mismoLugar=/^(?:ahi|alli|en ese mismo lugar) | (?:ahi|alli)(?: mismo)?$/
const mismoDia=/\bese (?:mismo )?dia\b/
const trayecto=/^(?:ir|venir|salir|volver|pasar|entrar|llegar|viajar|regresar|acudir|caminar)$/
const transferencia=/^(?:dar|entregar|regalar|devolver|prestar)$/
const traslado=/^(?:llevar|dejar|poner|guardar|meter|mover|pasar)$/
const permitidos=/^(?:llevar|traer|dejar|olvidar|guardar|poner|meter|perder|encontrar|ver|conocer|recoger|comprar|vender|adquirir|recibir|hacer|visitar|llamar|marcar|jugar|comer|cenar|desayunar|estudiar|trabajar|celebrar|firmar|pagar|buscar|abrir|cerrar|empezar|terminar|tomar|leer|escribir|correr|entrenar|nadar|nacer)$/
const persona=/^\p{Lu}[\p{L}-]+$/u
const objeto=s=>norm(s).replace(/^(?:al?|hasta|para|hacia) /,'').replace(/^(?:mis?|sus?|el|la|los|las|un|una|unos|unas|nuestro|nuestra) /,'')
const unicos=xs=>[...new Set(xs)]
const quitar=(s,re)=>s.slice(norm(s).match(re)?.[0].length||0).trim()

function fecha(s){
 const t=norm(s),m=t.match(marca)
 if(m)return semana.get(m[1])
 return /^(?:hoy|ayer|anteayer|anoche)$/.test(t)?t:''
}
function lugar(s){
 return s.replace(/^al /iu,'en el ').replace(/^(?:a|hasta|hacia|por) /iu,'en ')
}
function desglosar(s,consulta=false){
 const {t,marca:cuando}=fecha56(limpio(s))
 let a=analizarFrase56(s,null,true)
 // «Compramos» comparte forma entre presente y pasado. Para identificar
 // un acontecimiento basta comprobar el mismo lema y la misma persona.
 if(a?.error==='ambiguo'&&a.aa.every(v=>v.lema===a.aa[0].lema&&v.persona===1&&v.numero==='plural')){
  const xs=t.split(' '),i=/^(?:nos|le|les|lo|la|los|las)$/i.test(xs[0])?1:0
  const v=nucleo56(xs,i,{persona:1,numero:'plural'},'pasado')[0]
  if(v?.lema===a.aa[0].lema)a={...v,actor:'nosotros',resto:xs.slice(i+v.largo).join(' '),cliticos:xs.slice(0,i).map(norm)}
 }
 if(!a||a.error||a.neg||a.tiempo!=='pasado'||!['simple','compuesto'].includes(a.modo))return null
 let {lema,resto}=a,actor=norm(a.actor)
 if(lema==='ser'&&/^con .+ (?:a|al|hasta|hacia) /i.test(resto))lema='ir'
 const estado=consulta&&lema==='quedar'&&a.desconocido
 if(estado||/^(?:quedar|olvidar)$/.test(lema)&&a.cliticos.includes('me')){
  lema='dejar'
  actor='yo'
 }else if(a.desconocido){
  const [quien,...xs]=resto.split(' ')
  if(!persona.test(quien))return null
  actor=norm(quien)
  resto=xs.join(' ')
 }
 if(!permitidos.test(lema)&&!trayecto.test(lema)&&!transferencia.test(lema)&&!traslado.test(lema))return null
 const pron=a.cliticos.find(x=>/^(?:la|lo|las|los)$/.test(x))
 if(pron&&/^mientras /iu.test(resto))resto=''
 if(/\b(?:y|o|que|cuando|mientras|porque|pero)\b/.test(norm(resto)))return null
 const viaje=trayecto.test(lema)
 const zona=resto.match(/(?:^| )((?:en|sobre|bajo|dentro de|debajo de|junto a|frente a|al lado de) .+)$/iu)
 const destino=!zona&&(viaje||traslado.test(lema))&&resto.match(/(?:^| )((?:al|a la|a las|a los|hasta|hacia|por|a) [\p{L}-]+(?: [\p{L}-]+){0,7})$/iu)
 const z=zona||destino
 let sitio='',tema=resto
 if(z){
  sitio=lugar(z[1])
  tema=resto.slice(0,z.index)
  if(!viaje&&lema==='llevar'&&!tema&&!pron){
   // En «llevé a mi amigo al concierto», el primer "a" marca persona.
   const final=resto.match(/ ((?:al|a la|a los|a las|hasta) .+)$/iu)
   tema=final?resto.slice(0,final.index):resto
   sitio=final?lugar(final[1]):''
  }
 }
 if(viaje&&sitio&&!pron)tema=sitio.replace(/^en /iu,'')
 if(!tema&&viaje&&!sitio)return null
 return {actor,lema,tema,fecha:fecha(cuando),sitio,le:a.cliticos.includes('le'),pron,estado}
}

function reparto(e,anterior){
 if(!transferencia.test(e.lema))return null
 const inicial=e.tema.match(/^a (\p{Lu}[\p{L}-]+) (.+)$/u)
 const final=e.tema.match(/^(.+) a (\p{Lu}[\p{L}-]+)$/u)
 const quien=inicial?.[1]||final?.[2]||(e.le&&anterior?.contacto)
 if(!quien)return null
 e.tema=inicial?.[2]||final?.[1]||e.tema
 return {actor:norm(quien),lema:'recibir',tema:e.tema,fecha:e.fecha,sitio:e.sitio}
}

// Separar «pasamos por» (trayecto) de «pasamos el día en» (estancia).
// Una visita propuesta no añade una segunda ciudad al día observado.
const estancia=/^(?:el )?(pase|pasamos|paso|pasaron|estuve|estuvimos|estuvo|estuvieron|nos quedamos|me quede) (?:todo )?(?:el|ese|aquel) (\p{L}+) en (.+)$/u
const localizacion=/^(?:en que (?:ciudad|lugar|pueblo|sitio)|donde) (pase|pasamos|paso|pasaron|estuve|estuvimos|estuvo|estuvieron|nos quedamos|me quede) (?:todo )?(?:el|ese|aquel) (\p{L}+)$/u
function anotarEstancia(hechos,s){
 const sinInciso=limpio(s.split(/,|\s+donde\s+/iu)[0])
 const m=norm(sinInciso).match(estancia)
 if(!m||!semana.has(m[2])||!/^[\p{L}-]+(?: [\p{L}-]+){0,5}$/u.test(m[3])||/\b(?:y|o|pero|luego)\b/.test(m[3]))return
 hechos.push({estancia:m[1],fecha:m[2],sitio:sinInciso.slice(-m[3].length)})
 if(hechos.length>96)hechos.shift()
}
const tipos=[
 ['envio',/\b(?:entreg\p{L}*|recib\p{L}*|lleg\p{L}*|pedido|paquet[ea]s?|envio)\b/u],
 ['visita',/\b(?:visit\p{L}*|vendria|venir|vinieron|vino)\b/u],
 ['apertura',/\b(?:abri\p{L}*|apertura|abiert[oa]s?)\b/u]
]
const categoria=t=>tipos.find(([,re])=>re.test(t))?.[0]
const sinNoticia=/\b(?:sin (?:noticias|confirmacion|novedad\p{L}*)|nadie .*(?:noticias|confirm\p{L}*|avis\p{L}*)|no (?:hay|tengo|tenemos|recibi) (?:mas )?(?:noticias|confirmacion)|no (?:se|sabemos) si)\b/u

export function crearSucesos59(){
 let hechos,anterior,planes,simulado,pendiente,prestamos
 function borrar(){hechos=[];anterior=null;planes=[];simulado=false;pendiente=null;prestamos=new Map()}
 borrar()
 function guardar(e){
  e.tema=objeto(e.tema)
  if(!e.tema&&!e.sitio)return
  hechos.push(e)
  if(hechos.length>96)hechos.shift()
 }
 function agenda(t){
  if(anulado.test(t)){planes=[];return true}
  const p=t.match(/^(?:quedamos|acordamos|decidimos|planeamos|hab[ií]amos quedado)(?: de| en)? ir (.+?) (?:para )?el (\p{L}+)$/u)
  if(p){
   const fecha=semana.get(p[2])
   if(fecha)planes.push({tema:objeto(p[1]),fecha})
   if(planes.length>4)planes.shift()
   return true
  }
  const cambio=t.match(/^(?:cambiamos|movimos|pasamos|reprogramamos|pospusimos|aplazamos|adelantamos|trasladamos) (?:.+? )?(?:al|para el) (\p{L}+)(?: y (.+))?$/u)
  if(cambio){
   if(planes.length!==1||!semana.has(cambio[1])){planes=[];return true}
   planes[0].fecha=semana.get(cambio[1])
   t=cambio[2]||''
   if(!t)return true
  }
  if(/^(?:(?:ese|aquel) (?:mismo )?dia )?(?:si )?(?:fuimos|terminamos yendo)(?: ese dia)?$/.test(t)){
   if(planes.length===1&&planes[0].fecha)guardar({...planes[0],actor:'nosotros',lema:'ir'})
   planes=[]
   return true
  }
  return false
 }
 function contar(s){
  const previo=anterior
  anterior=null
  const t=norm(s)
  if(ficcion.test(t)){simulado=true;return}
  if(/^(?:en realidad|de verdad|fuera del juego|al despertar) /.test(t))simulado=false
  if(simulado)return
  if(sinNoticia.test(t)){
   const tipo=categoria(t)
   if(pendiente&&(!tipo||tipo===pendiente.tipo))pendiente.sinConfirmar=true
   return
  }
  if(duda.test(t)){
   const tipo=categoria(t)
   if(tipo)pendiente={tipo,sinConfirmar:false}
   // Si la fecha del cambio sigue abierta, «sí fuimos» por sí solo ya
   // no permite situar la visita en el día anunciado al principio.
   if(anulado.test(t)||marca.test(t)&&/\b(?:salida|viaje|cita|cambi\p{L}*|mov\p{L}*|pasamos|aplaz\p{L}*)\b/u.test(t))planes=[]
   return
  }
  if(/\bsi\b/.test(norm(s.replace(/\bsí(?= |$)/giu,'')))||/\b(?:queria|pensaba|ibamos a|iba a|planeaba)\b/.test(t))return
  if(pendiente&&categoria(t)===pendiente.tipo&&/\b(?:llego|llegaron|recibi|recibimos|entregaron|entrego|confirm\p{L}*|vino|vinieron|abrio|abrieron)\b/u.test(t))pendiente=null
  const base=quitar(limpio(s),inicio).replace(/ (?:ah[ií]|all[ií])(?: mismo)?$/iu,'')
  if(agenda(norm(base))||negado.test(t))return
  anotarEstancia(hechos,s)
  // Solo una entrega consumada acredita la posesión. Una promesa de
  // devolución o un posible préstamo posterior no completa el cambio.
  const enunciado=quitar(base,/^(?:ayer|hoy|anoche|el \p{L}+) /u).replace(/^\p{Lu}/u,c=>c.toLowerCase())
  const prestamo=enunciado.match(/^(?:yo )?(?:le )?(?:prest[eé]|entregu[eé]|regal[eé]) (.+?) a (\p{Lu}[\p{L}-]*)(?: y (?:se )?(?:lo|la|los|las) (?:llev[oó]|guard[oó]).*)?$/u)
  if(prestamo&&!/\b(?:o|y)\b/.test(norm(prestamo[1]))){
   prestamos.set(objeto(prestamo[1]),prestamo[2])
   if(prestamos.size>32)prestamos.delete(prestamos.keys().next().value)
  }else if(/\b(?:devolvio|devolvieron|recupere|presto|prestaron|regalo|entrego|perdio|vendio|recibio)\b/.test(t)){
   // Ante un traspaso sin vínculo seguro, no retener un titular obsoleto.
   prestamos.clear()
  }
  const e=desglosar(base)
  if(!e)return
  if(e.pron&&traslado.test(e.lema)&&!e.tema){
   const o=previo?.tema&&sustantivo56(previo.tema)
   if(!o||!traslado.test(previo.lema)||e.actor!==previo.actor||
    (o.numero==='plural')!==e.pron.endsWith('s')||o.genero&&o.genero!==(e.pron.includes('a')?'f':'m'))return
   e.tema=previo.tema
  }
  if(mismoDia.test(t)&&!e.fecha)e.fecha=previo?.fecha||''
  if(mismoLugar.test(t)&&!e.sitio)e.sitio=previo?.sitio||''
  if(/^(?:ver|encontrar|conocer)$/.test(e.lema)){
   const contacto=e.tema.replace(/^(?:a|con) /iu,'')
   if(persona.test(contacto))e.contacto=contacto
  }
  const recepcion=reparto(e,previo)
  if(recepcion)guardar(recepcion)
  guardar(e)
  anterior=e
 }
 function responder(s){
  const preguntaNeta=s.split('?')[0]
  const literal=norm(preguntaNeta)
  if(!simulado&&!ficcion.test(literal)){
   if(pendiente?.sinConfirmar&&categoria(literal)===pendiente.tipo&&/\b(?:sabemos|se sabe|podemos|puedo|seguro|certeza|confirmado|concluir|ocurrio|paso)\b/.test(literal))return 'No se sabe.'
   const consulta=norm(preguntaNeta.split('¿').at(-1))
   const dia=consulta.match(localizacion)
   if(dia&&semana.has(dia[2])){
    const xs=unicos(hechos.filter(x=>x.estancia===dia[1]&&x.fecha===dia[2]).map(x=>x.sitio))
    return xs.length===1?xs[0]+'.':null
   }
   const poseedor=consulta.match(/^quien (?:tenia|tiene|conserva|conservaba|se llevo) (.+)$/)
   if(poseedor&&!duda.test(literal)&&!negado.test(literal)&&!/\bsi\b/.test(literal)){
    const quien=prestamos.get(objeto(poseedor[1]))
    if(quien)return literal===consulta?quien+'.':'La última entrega que me consta fue a '+quien+'. No puedo confirmar ese momento concreto.'
   }
  }
  s=limpio(preguntaNeta)
  const marco=norm(s).match(contraste)
  if(simulado&&!marco)return null
  if(marco)s=limpio(s.slice(0,marco.index)+' '+s.slice(marco.index+marco[0].length))
  const t=norm(s)
  if(duda.test(t)||negado.test(t)||ficcion.test(t)||/\b(?:si|podria|habria|seria|quizas?)\b/.test(t))return null
  const m=t.match(pregunta)
  if(!m)return null
  const cual=/^(?:donde|en que (?:sitio|lugar))$/.test(m[1])?'sitio':'fecha'
  const q=desglosar(s.slice(-m[2].length),true)
  if(!q)return null
  const tema=objeto(q.tema)
  const candidatos=hechos.filter(e=>e.actor===q.actor&&(q.estado?traslado.test(e.lema):e.lema===q.lema)&&
   (!tema||e.tema===tema)&&(!q.fecha||e.fecha===q.fecha)&&(!q.sitio||trayecto.test(q.lema)||norm(e.sitio)===norm(q.sitio)))
  const elegidos=q.estado&&tema?candidatos.slice(-1):candidatos
  const respuestas=unicos(elegidos.map(e=>e[cual]))
  const r=respuestas.length===1&&respuestas[0]
  return r?r[0].toUpperCase()+r.slice(1)+'.':null
 }
 function turno(q){
  if(typeof q!=='string'||q.length>700||/[\r\n/\\<>\x00-\x1f]/.test(q))return null
  const partes=q.normalize('NFC').split(/[.!;]+/u).map(x=>x.trim()).filter(Boolean)
  if(partes.length>8)return null
  let r=null
  for(const s of partes){
   if(/[¿?]/.test(s)||pregunta.test(norm(s)))r=responder(s)
   else contar(s)
  }
  return r
 }
 return {turno,borrar}
}
