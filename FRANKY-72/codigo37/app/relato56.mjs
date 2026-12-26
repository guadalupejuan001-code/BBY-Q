// Memoria episódica de la sesión. Ninguna historia se escribe en el perfil.
// La concordancia y el tiempo proceden del mismo analizador que /verbo.
import {lemas56,gerundio56,conjugar56} from './verbos56.mjs'
import {escena53} from './escena53.mjs'
import {posibles57} from './posibles57.mjs'
import {admisible53} from './planes53.mjs'
import {consulta56,analizarFrase56,diagnostico56,fecha56,nucleo56,norm,limpio} from './lengua56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'

const respuesta=texto=>({texto,evento:null})
const falta='No lo sé. Me faltan datos en esta historia.'
const duda='No puedo distinguirlo con esos datos. ¿Puedes precisar a qué te refieres?'
const real=e=>!e.neg&&e.tiempo!=='futuro'&&e.modo!=='intención'
const clave=t=>norm(t).replace(/^(?:el|la|los|las|un|una|unos|unas) /,'')
const tipo=s=>new Set(s.split(' '))
const dar=tipo('regalar vender prestar dar entregar enviar devolver repartir pasar donar ceder')
const entra=tipo('comprar recibir encontrar ganar recoger recuperar obtener adquirir traer conseguir juntar recolectar fabricar preparar')
const sale=tipo('comer beber perder gastar consumir romper tirar usar quemar gastar vender regalar prestar dar entregar donar repartir enviar devolver')
const ubica=tipo('guardar esconder dejar colocar poner situar meter mover trasladar llevar depositar ubicar cambiar pasar almacenar conservar colgar llevar')
const estado=tipo('estar quedar permanecer seguir encontrarse')
const sitios=/(?:^| )((?:dentro del?|encima del?|debajo del?|al lado del?|junto a[l]?|detrás del?|fuera del?|frente a[l]?|(?<!\b(?:el|un|mi|tu|su) )sobre|en|bajo|al|a|hacia|hasta) .+)$/iu
const mental=/\b(?:segun|piensa|pensaba|cree|creia|imagina|imagino|creyo|supone|sabe|sabia|buscara|buscaria|a buscar|espera encontrar|dijo|aviso|dice que|conto que|vio que|vio el cambio|no vio|escucho|se entero|desconoce|sab[a-z]+ donde)\b/
const evita=/\b(?:si|quizas?|tal vez|puede que|podria|supongamos|supongo|siempre que|parece que|imagina que|ojala|probablemente|estoy pensando|quiero que|voy a ver si|en caso de|me gustaria)\b/
const inicio=/^(?:y )?(?:(?:a|en|de|con|por|hacia) )?(?:quien(?:es)?|donde|cuando|cuant[oa]s?|que|cual(?:es)?)\b/
const tema=t=>sustantivo56(t.replace(/^(?:vari[oa]s|much[oa]s|poc[oa]s|algun[oa]s|bastantes|demasiad[oa]s) /iu,'').replace(/^(?:otras?|otros?|las otras|los otros|las mismas|los mismos) /iu,''),true)
const mismo=(o,s)=>o&&s&&clave(o.baseSingular)===clave(s.baseSingular)
const compatible=(o,s)=>mismo(o,s)||!!o&&!!s&&norm(o.lema)===norm(s.lema)&&s.lema===s.baseSingular
const esObjeto=e=>estado.has(e.lema)&&e.lugar&&e.nom
const forma=(x,n)=>n===1?x.baseSingular:x.basePlural
const ubicacion=x=>x.replace(/^al /i,'en el ').replace(/^(?:a|hasta|hacia) /i,'en ')
const personas=(t,a)=>clave(t)===clave(a)
function ultimoNombre(h,actor){
 return h.findLast(e=>e.obj&&personas(e.actor,actor)&&!e.neg)?.obj??h.findLast(e=>e.obj&&!e.neg)?.obj
}
// Una cantidad de cada clase se registra por separado. La conjunción entre
// nombres propios y el «y» de los numerales no dividen una acción.
function repartirObjetos(e){
 const s=e.resto.replace(/^en total /iu,'')
 const xs=s.split(/ y (?=(?:\d+|\p{L}+) )/iu)
 if(xs.length<2||xs.some(x=>tema(x)?.cantidad==null))return [e]
 return xs.map(x=>({...e,resto:x}))
}
function existencial(x){
 const {t,marca}=fecha56(limpio(x))
 const m=t.match(/^(?:(en .+?) )?(hay|había|habia|hubo|habrá|habra) (.+)$/iu)
 if(!m)return null
 const tiempo=norm(m[2])==='hay'?'presente':norm(m[2])==='habra'?'futuro':'pasado'
 return {actor:m[1]||'En total',persona:3,numero:'singular',lema:'haber',forma:m[2],resto:m[3],marca,
  modo:'simple',tiempo,gramatical:tiempo,cliticos:[],neg:false,comun:true,frase:x}
}
// Separa los complementos igual al anotar y al preguntar. Una pista que
// el analizador nominal no entienda nunca debe convertirse en un comodín.
function separarComplementos(s,lema){
 let texto=s.replace(/(?:^| )en total(?= |$)/iu,'').trim().replace(/ para \p{L}+(?:ar|er|ir)(?: .+)?$/iu,'')
 let destino='',lugar=''
 if(dar.has(lema)){
  const para=texto.match(/(?:^| )a (\p{Lu}[\p{L}-]*)(?= |$)/u)
  if(para){
   destino=para[1]
   texto=(texto.slice(0,para.index)+texto.slice(para.index+para[0].length)).trim()
  }
 }
 const d=texto.match(sitios)
 if(d){
  lugar=d[1]
  texto=texto.slice(0,d.index).trim()
 }
 return {texto,destino,lugar}
}
const cliticoNominal=e=>e.cliticos.some(x=>/^(?:las?|los?)$/.test(x))
function completar(e,h){
 const u=h.at(-1)
 if(e.pronombre&&e.persona===3&&/^(?:él|ella|ellos|ellas)$/iu.test(e.actor)){
  const a=h.findLast(x=>x.numero===e.numero&&!x.desconocido)
  if(a)e.actor=a.actor
 }
 const llegada=/^(?:llegar|venir|entrar)$/u.test(e.lema)&&/^con /iu.test(e.resto)
 if(llegada)e.acompaña=true
 const {texto:s,lugar,destino}=separarComplementos(llegada?e.resto.slice(4):e.resto,e.lema)
 if(lugar)e.lugar=lugar
 if(destino)e.destino=destino
 const anterior=cliticoNominal(e)?h.findLast(x=>x.obj&&!x.neg)?.obj:ultimoNombre(h,e.actor)
 const n=cantidad56(s.replace(/^(?:l[oa]s? )?(?:otr[oa]s? )?/iu,'').replace(/ (?:más|menos|de ell[ao]s)$/iu,''))
 e.obj=esObjeto(e)?e.nom:tema(s.replace(/ (?:más|menos)$/iu,''))
 const cl=e.cliticos.find(x=>/^(?:las?|los?)$/.test(x))
 if(!e.obj&&anterior&&(n!==null||!s&&cl||/^(?:otr[ao]s?|el resto|las demás|los demás|el otro|la otra)$/iu.test(s))){
  const cuantos=n??(/^(?:otra|otro|la otra|el otro)$/iu.test(s)||/^(?:la|lo)$/.test(cl)?1:null)
  e.obj={...anterior,cantidad:cuantos,numero:cuantos===null?anterior.numero:cuantos===1?'singular':'plural'}
 }
 e.cantidad=n??e.obj?.cantidad??null
 e.objeto=s
 if(e.obj&&e.obj.correcto===false)return 'No concuerdan las palabras de «'+s+'». Revisa el singular y el plural.'
 if(e.obj&&e.cantidad===null&&e.obj.numero==='singular'&&/^(?:la|el|mi|tu|su|esta|este|esa|ese) /iu.test(s))e.cantidad=1
 if(!e.obj&&e.lema==='tener'&&u?.obj&&n!==null)e.obj={...u.obj,cantidad:n}
 if(e.obj&&e.lugar&&(ubica.has(e.lema)||esObjeto(e)))e.sitio=ubicacion(e.lugar)
 if(e.obj&&e.lema==='tener'&&e.lugar)e.sitio=ubicacion(e.lugar)
 return null
}
function breve(e){
 const t=[e.actor,e.neg?'no':'',...e.cliticos,e.forma.toLowerCase(),e.resto,e.hora].filter(Boolean).join(' ')
 return t+(e.marca?' ('+e.marca+')':'')
}
function lista(h){return h.map(e=>(e.tiempo==='futuro'?'Previsto · ':'')+breve(e)).join('. ')+'.'}
// Se reproduce el inventario sobre los hechos pertinentes. Una cantidad imprecisa
// invalida el saldo hasta recibir otra medición explícita.
export function saldo(h,actor,obj,tiempo,marca,numerico=false){
 let n=null,empieza=false
 const lugares=new Set(h.filter(e=>e.comun&&compatible(e.obj,obj)).map(e=>clave(e.actor)))
 if(!actor&&lugares.size>1)return duda
 const comun=!actor&&lugares.size===1
 if(!actor&&!comun){
  const duenios=[...new Set(h.filter(e=>compatible(e.obj,obj)&&real(e)&&e.lema==='tener').map(e=>e.actor))]
  if(duenios.length===1)actor=duenios[0]
  if(duenios.length>1)return duda
  if(!duenios.length){
   const ingresos=[...new Set(h.filter(e=>compatible(e.obj,obj)&&!e.neg&&(tiempo==='futuro'||real(e))&&entra.has(e.lema)).map(e=>e.actor))]
   if(ingresos.length===1)actor=ingresos[0]
   if(ingresos.length>1)return duda
  }
 }
 actor=actor||h.at(-1).actor
 for(const e of h){
  if(e.neg||e.modo==='intención'&&e.tiempo!=='futuro'||!compatible(e.obj,obj))continue
  if(tiempo!=='futuro'&&e.tiempo==='futuro'||tiempo==='pasado'&&e.tiempo==='presente'||marca==='ayer'&&norm(e.marca)==='hoy')continue
  const recibe=e.destino&&personas(e.destino,actor)
  if(!recibe&&!personas(e.actor,actor)&&!(comun&&(e.comun||sale.has(e.lema)||entra.has(e.lema))))continue
  const k=e.cantidad
  const suma=recibe||entra.has(e.lema)
  if(!suma&&!sale.has(e.lema)&&e.lema!=='tener'&&e.lema!=='quedar'&&!e.comun)continue
  if(e.modo==='en curso')continue
  if(k===null)n=null
  else if(e.comun||!recibe&&['tener','quedar'].includes(e.lema))n=k
  else if(!empieza&&suma)n=k
  else if(n!==null)n+=suma?k:-k
  empieza=true
  if(n!==null&&(n<0||!Number.isSafeInteger(n)))return 'Las cantidades se contradicen. No puedo obtener un saldo seguro.'
 }
 if(numerico)return n
 if(n===null)return 'No sé cuántas unidades hay exactamente. Falta una cantidad.'
 return (tiempo==='futuro'?'Si se cumple lo previsto, ':'')+(comun?'':actor+' · ')+n+' '+forma(obj,n)+'.'
}
function elegirVerbo(t,h){
 let primero=null
 const xs=t.split(' ')
 for(let i=0;i<xs.length;i++){
  if(/^(?:qué|que|los|las|lo|la|se|me|te|le|les|a|de|por|el|con|no|en|y|ya|más|como|cómo|su|mi|para|una?|antes|después|hayas)$/iu.test(xs[i]))continue
  if(i>0&&/^\p{Lu}/u.test(xs[i]))continue
  if(i===0&&xs[1]&&h.some(e=>personas(e.actor,xs[0]))){
   let j=1
   while(j<xs.length&&/^(?:no|ya|nunca|tampoco|se|le|les|me|nos|las?|los?)$/iu.test(xs[j]))j++
   if(j<xs.length&&nucleo56(xs,j,{persona:3,numero:'singular'}).length)continue
  }
  const aa=nucleo56(xs,i)
  if(aa.length){
   const ficha={aa,izq:xs.slice(0,i).join(' '),der:xs.slice(i+aa[0].largo).join(' ')}
   if(aa.some(a=>a.lema==='hacer'||h.some(e=>e.lema===a.lema))||i===0&&aa.some(a=>['estar','haber','tener','quedar'].includes(a.lema)))return ficha
   primero??=ficha
  }
 }
 return primero
}
function extraerActor(s,h){
 const t=limpio(s).replace(/(?:^| )(?:en total|exactamente|todavía|aún|entre todos|entre ambas|entre ambos)(?= |$)/giu,'').trim().replace(/^(?:a|de|por|con|en) /iu,'')
 const nombres=[...new Set(h.flatMap(e=>[!esObjeto(e)&&e.actor,e.destino]).filter(Boolean))]
 const nombre=' '+norm(t)+' '
 let actor=null,i=Infinity
 for(const a of nombres){
  const j=nombre.indexOf(' '+norm(a)+' ')
  // «Paula a Héctor» tiene dos personas. La longitud de sus nombres no
  // decide quién actuó ni quién recibió el objeto.
  if(j<0||/(?:^| )(?:a|en|para|hacia|de) $/iu.test(t.slice(0,j)))continue
  if(j<i||j===i&&a.length>actor.length){actor=a;i=j}
 }
 if(actor)return {actor,resto:(t.slice(0,i)+t.slice(i+actor.length)).trim().replace(/\s+/gu,' ')}
 const m=t.match(/^(\p{Lu}[\p{L}-]*(?: y \p{Lu}[\p{L}-]*)?)(?: (.+))?$/u)
 if(m&&!/^(?:el|la|las|los|un|una|unos|unas)$/iu.test(m[1]))return {actor:m[1],resto:m[2]||''}
 return {actor:null,resto:t}
}
const mismaZona=(a,b)=>!!a&&norm(ubicacion(a))===norm(ubicacion(b))
const dia=m=>/^(?:el (?:lunes|martes|miercoles|jueves|viernes|sabado|domingo)|anoche|anteayer|ayer|hoy|mañana|pasado mañana|esta (?:mañana|tarde|noche)|la semana|la proxima semana|el año|el proximo año)/.test(norm(m))
function mismaFecha(a,b){
 const x=norm(a),y=norm(b)
 if(x===y||x.startsWith(y+' por la '))return true
 if(y==='hoy')return /^(?:ahora|actualmente|en este momento|esta (?:mañana|tarde|noche))/.test(x)
 return false
}
function enRespuesta(nombre){
 const k=norm(nombre)
 if(k==='yo')return 'Tú'
 if(k==='tu')return 'Yo'
 return nombre.replace(/^(mi|mis|tu|tus) /iu,(_,m)=>({mi:'Tu ',mis:'Tus ',tu:'Mi ',tus:'Mis '})[norm(m)])
}
// Solo se recuerda una pregunta, con su actor identificado en el relato.
// Una continuación sustituye a la persona y vuelve a aplicar todos los
// filtros. Nunca reutiliza la respuesta anterior.
function completarPregunta(q,anterior,h){
 if(!anterior||!admisible53(q))return q
 const m=limpio(q).match(/^y (.+)$/iu)
 if(!m)return q
 const nueva=h.find(e=>!e.desconocido&&norm(e.actor)===norm(m[1]))?.actor||
  (/^\p{Lu}[\p{L}-]*$/u.test(m[1])&&!fecha56(m[1]).marca?m[1]:null)
 if(!nueva)return q
 const t=limpio(anterior.q)
 const indice=(' '+norm(t)+' ').indexOf(' '+norm(anterior.actor)+' ')
 if(indice<0){
  // Si el actor venía en «volvamos a ...», estaba fuera de la pregunta.
  // Restituir el referente de la misma manera sin copiar ninguna cantidad.
  return anterior.retomada?'Volvamos a '+nueva+'. ¿'+t+'?':q
 }
 return '¿'+t.slice(0,indice)+nueva+t.slice(indice+anterior.actor.length)+'?'
}
// Volver al relato selecciona sus hechos comprobados, no los resultados de
// la última simulación. Un nombre debe existir como actor o destinatario.
const marco='(?:la (?:historia|situación|situacion)|el (?:relato|caso|escenario)) (?:original|real|de antes)'
const finMarco=new RegExp('(?:,? en '+marco+'|,? sin contar (?:el supuesto|la hip[oó]tesis))(?= *[?]?$)','iu')
const abreMarco=new RegExp('^¿?(?:en |volviendo a |volvamos a |retomando )'+marco+'[,. :]+¿?(?=cu[aá]nt|qu[eé] |d[oó]nde |cu[aá]ndo )','iu')
function retorno(q,h){
 if(!h.length||!/[¿?]/u.test(q)||!admisible53(q))return {q}
 q=q.replace(finMarco,'').replace(abreMarco,'¿')
 const m=q.match(/^(?:y |ahora )?(?:volvamos a|volviendo a|regresemos a|regresando a|retomemos|retomando|de vuelta a|sobre) (?:lo de |la historia de |el caso de )?([\p{L}-]+(?: [\p{L}-]+)?)[,.: ]+¿?((?:cu[aá]nt[oa]s?|d[oó]nde|cu[aá]ndo|qu[eé]) [^?!.]+)[?]?$/iu)
 if(!m)return {q}
 const actores=new Set(h.flatMap(e=>[e.actor,e.destino]).filter(a=>a&&norm(a)===norm(m[1])))
 if(actores.size!==1)return {q}
 return {q:'¿'+m[2]+'?',actor:[...actores][0]}
}
function consultaRelato(q,h,base,recordar,referente){
 const k=norm(q),u=h.at(-1)
 if(!u||mental.test(k))return null
 const inicial=/\b(?:al principio|inicialmente|al inicio|antes de todo)\b/.test(k)
 const conjunto=/\b(?:entre (?:l[oa]s (?:dos|tres|cuatro)|todos|todas|amb[oa]s)|en conjunto|en total)\b/.test(k)
 const {marca,pista,t}=fecha56(limpio(q).replace(/^y /iu,'').replace(/(?:^| )(?:al principio|al inicio|inicialmente|antes de todo|entre (?:l[oa]s (?:dos|tres|cuatro)|todos|todas|amb[oa]s)|en conjunto)(?= |$)/giu,'').trim())
 const kk=norm(t)
 const lugar=/^(?:(?:en|hacia|a) )?(?:donde|adonde|que lugar)\b/.test(kk)
 const quien=/^quien(?:es)?\b/.test(kk)
 const cuanto=/^cuant[oa]s?\b/.test(kk)
 const hora=/^(?:a )?que hora\b/.test(kk)
 const cuando=hora||/^(?:cuando|(?:en )?que dia)\b/.test(kk)
 const que=!cuando&&/^que\b/.test(kk)
 const cuerpo=t.replace(/^(?:(?:en|hacia|a) )?(?:d[oó]nde|ad[oó]nde|qu[eé] lugar|qu[eé] hora|qu[eé] d[ií]a|qu[ií][eé]nes|qui[eé]n|cu[aá]nt[oa]s?|cu[aá]ndo|qu[eé])(?= |$) */iu,'')
 const junto=quien&&cuerpo.match(/ con (\p{Lu}[\p{L}-]*)$/u)
 const v=elegirVerbo(junto?cuerpo.slice(0,junto.index):cuerpo,h)
 if(!v)return null
 if(!lugar&&!quien&&!cuanto&&!cuando&&!que&&!/[¿?]/u.test(q))return null
 let aa=v.aa
 if(pista&&aa.some(a=>a.tiempo===pista))aa=aa.filter(a=>a.tiempo===pista)
 const a=aa[0],tiempo=pista==='futuro'?'futuro':a.tiempo
 if(pista==='futuro'&&a.tiempo==='pasado'||pista==='pasado'&&a.tiempo==='futuro')return falta
 const existencia=estado.has(a.lema)||a.lema==='haber'
 const polar=!quien&&!que&&!cuando&&!cuanto&&!lugar
 const det=v.izq.replace(/(?:^| )(?:(?:no|nunca|tampoco|jamás|ya) )?(?:se |le |les |me |nos )?(?:lo|la|las|los|le|les|se|me|nos|te|ya|no|nunca|tampoco|jamás)$/iu,'').trim()
 const loc=lugar&&existencia
 // «¿Marcos compró leche?» y «¿Compró Marcos leche?» preguntan lo mismo.
 // En «¿Cuántas cartas escribió Marcos?» el prefijo describe el objeto.
 let actor=null,resto=v.der
 if(polar&&det&&!/^(?:no|ya|nunca|jamás|tampoco)$/iu.test(det))actor=det
 else if(!quien&&!loc){
  const s=cuanto&&!v.der?'':v.der||det
  if(!/^(?:en|sobre|junto a|bajo|dentro de|hacia|hasta|al|a) /iu.test(s)||cuanto&&a.lema==='quedar'){
   const dato=extraerActor(s,h)
   if(dato.actor){actor=dato.actor;resto=dato.resto}
  }
 }
 const pistas=separarComplementos(resto.replace(/(?:^| )en realidad$/iu,''),a.lema)
 if(cuanto&&det&&pistas.texto&&!/^(?:en total|exactamente|de \p{L}+(?:ar|er|ir) .+)$/iu.test(pistas.texto))return falta
 const otro=(cuanto&&det?det:pistas.texto)
  .replace(/^(?:a|de) /iu,'')
  .replace(/(?:^| )(?:en total|exactamente|en realidad|en conjunto|todavía|a[uú]n|más|primero|antes|despu[eé]s)$/iu,'')
  .replace(/^(?:algo|alguna cosa|algún objeto|alguna vez|lo|la|los|las)$/iu,'')
 const buscado=tema(otro)
 const cantidad=buscado?.cantidad??cantidad56(otro.replace(/^l[oa]s /iu,''))
 const precisiones=!!(pistas.lugar||pistas.destino||cantidad!==null||dia(marca))
 // La escena conoce posesiones y traslados. Las precisiones adicionales
 // necesitan el registro de acciones, incluso si hay objetos en la escena.
 const escena=base.estado().objetos||(quien||loc)&&h.some(e=>e.neg&&e.nativo)
 if(escena&&loc&&/\bantes de\b/u.test(k))return null
 if(escena&&!cuanto&&!precisiones&&tiempo!=='futuro'&&(!marca||['ahora','antes','al final'].includes(norm(marca)))&&
   (loc||a.lema==='tener'||a.lema==='recibir')&&
   !h.some(e=>!e.nativo&&real(e)&&(e.sitio||e.lema===a.lema&&compatible(e.obj,buscado))))return null
 if(referente&&!actor&&a.persona===3&&!quien&&!conjunto&&!/\b(?:me|nos|yo|nosotros|nosotras)\b/iu.test(kk))actor=referente
 if(actor&&h.some(e=>personas(e.actor,actor)))recordar({q,actor,retomada:actor===referente})
 if(cuanto&&['tener','quedar','haber','conservar'].includes(a.lema)){
  if(!actor){
   if(a.lema==='quedar'&&/\bme\b/iu.test(v.izq))actor='yo'
   else if(a.persona!==3&&!aa.some(x=>x.persona===3)){
    const previo=h.findLast(e=>e.persona===a.persona&&e.numero===a.numero)
    if(!previo)return falta
    actor=previo.actor
   }
  }
  const dueño=actor||u.actor
  const obj=buscado||ultimoNombre(h,dueño)
  if(!obj)return falta
  if(otro&&!buscado)return falta
  let datos=pistas.lugar?h.filter(e=>mismaZona(e.lugar,pistas.lugar)||e.comun&&mismaZona(e.actor,pistas.lugar)):h
  if(!datos.length)return falta
  // Un saldo fechado necesita algún movimiento pertinente de ese día.
  // Una medición posterior no es la respuesta a una pregunta anterior.
  if(dia(marca)&&!(tiempo==='presente'&&norm(marca)==='hoy')){
   const hasta=datos.findLastIndex(e=>mismaFecha(e.marca,marca)&&compatible(e.obj,obj)&&
    (!actor||personas(e.actor,actor)||personas(e.destino,actor)))
   if(hasta<0)return falta
   datos=datos.slice(0,hasta+1)
  }
  let filas=datos
  if(a.lema==='tener'&&tiempo==='pasado'&&!inicial){
   const medido=datos.findLastIndex(e=>real(e)&&e.tiempo==='pasado'&&e.lema==='tener'&&(!actor||personas(actor,e.actor))&&compatible(e.obj,obj)&&(!dia(marca)||mismaFecha(e.marca,marca)))
   if(medido>=0)filas=datos.slice(0,medido+1)
  }
  if(inicial){
   const i=datos.findIndex(e=>!e.neg&&(e.lema==='tener'||e.comun||entra.has(e.lema))&&(!actor||personas(actor,e.actor))&&compatible(e.obj,obj))
   if(i<0)return falta
   filas=datos.slice(0,i+1)
  }
  if(conjunto&&!actor&&!filas.some(e=>e.comun)){
   const propietarios=[...new Set(filas.filter(e=>!e.neg&&compatible(e.obj,obj)&&e.lema==='tener'&&(tiempo==='futuro'||real(e))).map(e=>e.actor))]
   if(propietarios.length>1){
    if(propietarios.some(p=>p.includes(' y ')))return duda
    const vals=propietarios.map(p=>saldo(filas,p,obj,tiempo,norm(marca),true))
    if(vals.some(n=>!Number.isSafeInteger(n)))return falta
    const total=vals.reduce((n,x)=>n+x,0)
    return Number.isSafeInteger(total)?'En total, '+total+' '+forma(obj,total)+'.':falta
   }
  }
  return saldo(filas,actor,obj,tiempo,norm(marca))
 }
 const comodin=a.lema==='hacer'&&que
 const niega=/\b(?:no|nunca|tampoco|jamas)\b/.test(kk)
 // Se requiere un solo evento que justifique simultáneamente cada pista.
 // P. ej., dos unidades en un sitio y cinco en otro no autorizan cruzarlos.
 const afines=h.filter(e=>{
  if(loc?!e.sitio:!comodin&&!aa.some(x=>x.lema===e.lema||e.acompaña&&buscado&&['llevar','traer'].includes(x.lema)))return false
  if(actor&&(!personas(actor,e.actor)||e.desconocido))return false
  if(!actor&&!quien&&!loc&&a.persona!==3&&(e.persona!==a.persona||e.numero!==a.numero))return false
  if(junto&&!e.actor.split(/ (?:y|e) /iu).some(n=>personas(n,junto[1])))return false
  if(pistas.destino&&!personas(pistas.destino,e.destino))return false
  if(cantidad!==null&&e.cantidad!==cantidad)return false
  if(buscado&&!compatible(e.obj,buscado))return false
  if(otro&&!buscado&&cantidad===null&&norm(e.objeto)!==norm(otro))return false
  if(dia(marca)&&!mismaFecha(e.marca,marca))return false
  if(loc&&tiempo==='presente')return real(e)
  return e.tiempo===tiempo||!pista&&aa.some(v=>v.tiempo===e.tiempo)
 })
 const filas=pistas.lugar?afines.filter(e=>mismaZona(e.lugar,pistas.lugar)):afines
 // Un plan sin destino no demuestra la ubicación sugerida al preguntar.
 if(!filas.length&&que&&actor&&tiempo==='futuro'&&pistas.lugar&&afines.length===1&&!afines[0].lugar&&!afines[0].neg&&!niega)
  return 'No consta el lugar. '+lista(afines)
 const hechos=filas.filter(e=>e.neg===niega)
 if(!hechos.length){
  if(polar&&filas.length&&(actor||buscado&&existencia))return 'No. '+lista(filas.slice(-1))
  if(loc&&tiempo!=='futuro'&&base.estado().objetos&&!precisiones)return null
  if(!filas.length&&['ser','saber','querer','poder','deber','decir','creer','pensar'].includes(a.lema))return null
  return falta
 }
 if(polar&&hechos.length!==filas.length)return duda
 if(loc&&!buscado&&new Set(hechos.map(e=>e.obj.baseSingular)).size>1)return duda
 if(hora)return hechos.every(e=>e.hora)?[...new Set(hechos.map(e=>e.hora))].join(', ')+'.':falta
 if(cuando){
  if(!/^cuando\b/.test(kk)&&hechos.some(e=>!dia(e.marca)))return falta
  return [...new Set(hechos.map(e=>e.marca||e.tiempo))].join(', ')+'.'
 }
 if(quien){
  const nombres=hechos.flatMap(e=>e.desconocido?[]:e.actor.split(/ (?:y|e) /iu)).filter(n=>!junto||!personas(n,junto[1]))
  return nombres.length?[...new Set(nombres.map(enRespuesta))].join(' y ')+'.':falta
 }
 if(lugar&&(!que||existencia)){
  if(!loc&&new Set(hechos.map(e=>norm(e.lugar))).size>1)return duda
  const e=hechos.at(-1)
  return e.lugar?(e.tiempo==='futuro'?'Según el plan, '+e.lugar+'.':e.lugar+'.'):falta
 }
 if(cuanto){
  const tipos=new Set(hechos.map(e=>e.obj?.baseSingular))
  if(tipos.size!==1||!actor&&new Set(hechos.map(e=>norm(e.actor))).size>1)return duda
  const obj=hechos.at(-1).obj
  if(hechos.some(e=>e.cantidad===null))return 'No se sabe la cantidad exacta.'
  const n=hechos.reduce((s,e)=>s+e.cantidad,0)
  return Number.isSafeInteger(n)?n+(obj?' '+forma(obj,n):'')+'.':falta
 }
 if(que)return lista(hechos)
 if(/^[¿]|[?]$/.test(q))return 'Sí. '+lista(hechos)
 return null
}
// Una consecuencia que la persona declaró se queda ligada al suceso. Al
// corregir, expulsar u olvidar el suceso también desaparece su explicación.
function consecuencias57(k,h){
 const efecto=k.match(/^(?:(?:tu )?que crees que |que |cual fue la razon (?:de|por) (?:la )?que )me (?:hizo sentir|ayudo a sentirme|hizo sentirme) (?:mucho |un poco )?(.+)$/u)
 if(efecto){
  const previos=h.filter(e=>e.efecto&&norm(e.efecto).replace(/^(?:mucho |un poco )/,'')===efecto[1])
  if(previos.length)return respuesta('Lo vinculaste con esto · '+previos.map(e=>'«'+breve(e)+'»').join(' y ')+'.')
 }
 if(/^(?:que te conte|resume (?:lo que te conte|la historia))$/.test(k)&&h.at(-1)?.efecto)
  return respuesta('Me contaste «'+breve(h.at(-1))+'. Eso me hizo sentir '+h.at(-1).efecto+'».')
 // Unir dos lugares observados es una hipótesis sobre un desencuentro.
 // El último lugar de cada persona reemplaza al anterior en la comparación.
 if(/^(?:por que (?:crees que )?no se (?:vieron|encontraron|juntaron|cruzaron)|que les (?:dirias|recomendarias)|que paso entre )/.test(k)){
  const sitios=new Map()
  for(const e of h.slice(-10))if(e.lugar&&real(e)&&['esperar','llegar','estar','quedar'].includes(e.lema))sitios.set(norm(e.actor),e)
  if(sitios.size!==2)return null
  const [a,b]=sitios.values()
  if(mismaZona(a.lugar,b.lugar)||k.startsWith('que paso entre ')&&![a,b].every(e=>k.includes(norm(e.actor))))return null
  if(k.startsWith('que les '))return respuesta('Les propondría acordar un solo punto y confirmarlo juntos. '+a.actor+' estaba '+a.lugar+' y '+b.actor+' '+b.lugar+'.')
  return respuesta('Una posibilidad es que estuvieran en lugares distintos. '+a.actor+' estaba '+a.lugar+' y '+b.actor+' '+b.lugar+'. Eso no basta para asegurar la causa.')
 }
 return null
}
// Reconstruye solamente las coordinaciones de sujeto explícito con un
// núcleo verbal anterior. No se hereda el lugar del primer participante.
function coordinadas57(q){
 if(/[¿?]/.test(q))return q
 const t=q.replace(/^para (mañana|hoy|pasado mañana) (?:quedaron|acordaron|decidieron) en que /iu,'$1 ')
 const partes=t.split(/(?:, |,? y )(?=\p{Lu}[\p{L}-]* )/u)
 if(partes.length<2)return q
 const a=analizarFrase56(partes[0])
 if(!a||a.error||a.neg||a.numero!=='singular')return q
 let cambio=false
 for(let i=1;i<partes.length;i++){
  const m=partes[i].match(/^(\p{Lu}[\p{L}-]*) ((?:en|junto a|sobre|al|a|las?|los?|el|una?|unas?|unos|dos|tres) .+)$/u)
  const prefijo=a.marca?a.marca+' ':''
  if(m&&!analizarFrase56(partes[i])){
   partes[i]=prefijo+m[1]+' '+[...a.cliticos,a.forma,m[2]].join(' ')
   cambio=true
  }else if(prefijo&&!fecha56(partes[i]).marca&&analizarFrase56(partes[i])){
   partes[i]=prefijo+partes[i]
   cambio=true
  }
 }
 return cambio?partes.join('. '):q
}
export function relato56(){
 const base=escena53()
 let h=[],pendiente=null,anterior=null,mencion=null
 function borrar(){base.borrar();h=[];pendiente=null;anterior=null;mencion=null}
 function turno(q){
  if(typeof q!=='string'||q.length>900)return null
  const regreso=retorno(completarPregunta(q,anterior,h),h)
  q=regreso.q
   .replace(/ (?:de verdad|realmente|en realidad)(?=[?]$)/iu,'')
   .replace(/^(?:entonces|a ver|dime|bueno|pues|oye)[, ]+¿/iu,'¿')
   .replace(/^(?:perd[oó]n[, ]+)?me equivoqu[eé][.!:]+ +/iu,'Corrijo, ')
  anterior=null
  // Una proyección explícita a saldo constante no agrega hechos al relato.
  const proyeccion=/^[¿ ]*cu[aá]nt[oa]s? .+ si no (?:hay|hubiera|ocurren) (?:otros|más) cambios[? ]*$/iu.test(q)
  if(proyeccion)q=q.replace(/(?: justo)? despu[eé]s de (?:la |el )?[\p{L} ]+? de (mañana|hoy|ayer) si no .+$/iu,' $1?').replace(/ si no .+$/iu,'?')
  let k=norm(q)
  if(/^(?:\/nuevo|\/pausa|\/salir|\/escena borrar|olvida (?:la|esta) historia|otra cosa|cambiemos de tema|hablemos de otra cosa|olvida este tema)$/.test(k)){
   borrar()
   return k==='/escena borrar'||/^olvida (?:la|esta) historia$/.test(k)?respuesta('Olvidé las acciones, los objetos, las cantidades y las perspectivas del relato.'):null
  }
  if(q==='/tiempos')return respuesta(h.map(e=>e.tiempo+' · '+e.lema+' · '+e.numero+' · '+breve(e)).join('\n')||'No tengo acciones en esta historia.')
  if(!q.startsWith('/')&&admisible53(q)){
   // Analizar la acción afirmada sin promover el comentario o creencia
   // de la segunda cláusula a otro hecho del mundo.
   const referencia=mencion
   mencion=null
   if(!/[¿?]/.test(q)&&!evita.test(k)){
    // Una preferencia proporciona un antecedente, nunca una compra.
    const deseo=q.match(/^(\p{Lu}[\p{L}-]*) (?:quería|deseaba|buscaba) (el|la|las|los) (\p{L}+) (\p{L}+)(?= |[.]|$)/u)
    if(deseo&&!mental.test(k)){
     mencion={persona:deseo[1],art:deseo[2],nombre:deseo[3]}
     return respuesta('Entiendo que '+deseo[1]+' quería '+deseo[2]+' '+deseo[3]+' '+deseo[4]+'.')
    }
    const fin=q.match(/^(?:Terminó|Acabó) (\p{L}+) (las?|los?|el) (\p{L}+)[.!](?: +Al \p{L}+ .*)?$/u)
    if(fin&&referencia&&fin[2]===referencia.art){
     const lema=lemas56().find(l=>gerundio56(l)===fin[1])
     if(lema){
      const antes=h.at(-1)
      const r=turno(referencia.persona+' '+conjugar56(lema,'pasado',3,'singular')+' '+fin[2]+' '+referencia.nombre+' '+fin[3]+'.')
      if(h.at(-1)!==antes)Object.assign(h.at(-1),{nombre:referencia.nombre,atributo:fin[3]})
      return r
     }
    }
    // Las emociones pueden introducir al protagonista sin afirmar el
    // contenido temido. Una subordinada no desplaza al sujeto principal.
    q=q.replace(/^(A \p{Lu}[\p{L}-]* le (?:daba|dio|da) (?:miedo|pena|vergüenza|coraje|alegría)) que [^.?!]+[.!]*$/u,'$1.')
     .replace(/^Al \p{L}+(?:ar|er|ir),? (?=se )/u,'')
     .replace(/^(\p{Lu}[\p{L}-]* (?:llegó|vino|entró) con [\p{L} ]{1,48}?) y se \p{L}+ cuando .+$/u,'$1.')
   }
   k=norm(q)
   const mixto=q.trim().match(/^([^?!.;]{3,220}?)(?:[.!;] +((?:eso |esto )?me (?:alegr[oó]|asust[oó]|preocup[oó]|sorprendi[oó]|emocion[oó]|gust[oó]|encant[oó]|decepcion[oó]|dio (?:un susto|miedo|alegr[ií]a|pena)|puso (?:feliz|triste|content[oa]))(?= |[.!]|$)[^?!.;]{0,180})|,? +porque +([^?!.;]{3,160}))[.!]*$/iu)
   if(mixto&&!evita.test(k)&&!mental.test(norm(mixto[1]))&&!/\b(?:no|tal vez|creo|me dijeron|a lo mejor|quizas|seguramente)\b/.test(norm(mixto[1]))){
    const a=analizarFrase56(mixto[1],h.at(-1))
    if(a&&!a.error&&real(a)&&!['pensar','creer','decir','imaginar','suponer','querer','saber','esperar que'].includes(a.lema)){
     const previo=h.at(-1),r=turno(mixto[1])
     if(h.at(-1)===previo)return r
     const e=h.at(-1)
     if(mixto[3])e.motivo=mixto[3]
     else e.reaccion=mixto[2]
     return respuesta('Me contaste «'+breve(e)+(e.motivo?' porque '+e.motivo:'. '+e.reaccion)+'».')
    }
   }
   if(/^por que /.test(k)&&h.some(e=>e.motivo)){
    const {t,marca}=fecha56(limpio(q).replace(/^por qu[eé] /iu,''))
    const candidatos=h.filter(e=>{
     if(!e.motivo||!real(e)||marca&&!mismaFecha(e.marca,marca))return false
     let resto=' '+norm(t)+' '
     for(const w of [e.actor,e.forma]){
      const parte=' '+norm(w)+' '
      if(!resto.includes(parte))return false
      resto=resto.replace(parte,' ')
     }
     resto=resto.trim().replace(/^(?:se|le|les) ?/u,'')
     return !resto||clave(resto)===clave(e.resto)
    })
    if(candidatos.length===1)return respuesta('Según lo que me contaste, porque '+candidatos[0].motivo+'.')
    return respuesta(candidatos.length?duda:falta)
   }
   if(/^que te conte$/.test(k)&&h.at(-1)?.reaccion)return respuesta('Dijiste «'+breve(h.at(-1))+'. '+h.at(-1).reaccion+'».')
   const efecto=q.trim().match(/^(?:([^?!.;]{3,220})[.!;] +)?(?:y )?(?:eso|esto|lo cual) me hizo sentir ([\p{L} ]{3,48})[.!]*$/iu)
   if(efecto){
    const previo=h.at(-1)
    if(efecto[1]){
     const a=analizarFrase56(efecto[1])
     if(!a||a.error||!real(a)||/\b(?:si|quizas|tal vez|no|parece|creo)\b/.test(norm(efecto[1])))return null
     const r=turno(efecto[1])
     if(!r||h.at(-1)===previo)return r
    }
    const ultimo=h.at(-1)
    if(ultimo&&real(ultimo)){
     ultimo.efecto=efecto[2].trim()
     return respuesta('Entiendo. Relacionas «'+breve(ultimo)+'» con sentirte '+ultimo.efecto+'.')
    }
   }
   const atributo=k.match(/^de que color (?:fue|era|es) (?:el|la) (\p{L}+) que (?:si )?(\p{L}+) (\p{L}+)$/u)
   if(atributo){
    const opciones=h.filter(e=>real(e)&&norm(e.nombre)===atributo[1]&&norm(e.forma)===atributo[2]&&norm(e.actor)===atributo[3])
    if(opciones.length===1&&/^(?:roj[oa]|azul|verd[ea]|morad[oa]|amarill[oa]|gris|blanc[oa]|negr[oa]|violeta|púrpura|café|naranja|rosa|beige|marrón)$/iu.test(opciones[0].atributo))return respuesta(opciones[0].atributo+'.')
   }
   const relacion=consecuencias57(k,h)
   if(relacion)return relacion
  }
  const orden=/^\/(?:verbo|n[uú]mero|analizar)(?: |$)/iu.test(q)
  const sinComillas=q.replace(/[«»“”"']/gu,'')
  if(admisible53(orden?sinComillas.slice(1):sinComillas)){
   const gr=/[.;!] +¿/.test(q)?null:consulta56(q,h.at(-1),pendiente)
   if(gr)return respuesta(gr)
  }
  // Dejar las mediciones técnicas a los módulos de proyectos y estimaciones.
  if(/\d(?:[.,]\d+)?\s*(?:[kmgt]?i?b(?:ps)?|ms|mhz|ghz|kwh|mbit|gbit|fps|hz)\b/iu.test(q))return null
  if(/^(?:perdon me equivoque|perdon corrijo|me equivoque|corrijo) (?:estan?|estaban?|quedaron|queda) /u.test(k))return base.turno(q)
  // El simulador comprueba admisible53 antes de leer la historia. En una
  // hipótesis permite «imagina que» y «supongamos que» en lugar de «si».
  if(!q.startsWith('/')){
   let hipotetica=q
   if(admisible53(q)&&/\bsi\b/iu.test(q)){
    hipotetica=q.replace(/\bsi esta (?:tarde|noche|mañana) /iu,'si ')
    // Solo se omite el lugar reiterado si consta en el inventario y no
    // existe otra ubicación que pueda corresponder a la misma pregunta.
    const lugar=hipotetica.match(/ (en (?:el|la|los|las) [\p{L} ]+)\?$/iu)
    const ubicaciones=h.filter(e=>real(e)&&e.obj&&e.lugar)
    if(lugar&&ubicaciones.length&&ubicaciones.every(e=>mismaZona(e.lugar,lugar[1])))hipotetica=hipotetica.slice(0,lugar.index)+'?'
   }
   const sim=posibles57(hipotetica,h,saldo)
   if(sim)return respuesta(sim)
  }
  if(/\b(?:estoy atascad[oa]|me ayudas|ayudame|primer paso|estoy intentando|me frena|tengo previsto|tengo que|depende(?:n)? de|esta operativo|estan operativos|funciona con|necesita de)\b/.test(k))return null
  // Un complemento de finalidad no prueba que esa segunda acción ocurriera.
  // Mantener el desplazamiento y distinguirlo de una pregunta sobre creencias.
  const desplazamiento=/\b(?:acompañe|fui|llegue|viaje|camine) .+ a buscar /.test(k)&&!/[¿?]/.test(q)
  if(q.startsWith('/')||!admisible53(q)||evita.test(k)||mental.test(desplazamiento?k.replace(' a buscar ',' para buscar '):k))return base.turno(q)
  const conQuien=k.match(/^(?:que dia|cuando) (?:fui|llegue|viaje|camine) (?:al|a la|a|hasta el|hasta la) (.+?) con ([\p{L}-]+)$/u)
  if(conQuien){
   const grupo=h.filter(e=>real(e)&&e.tiempo==='pasado'&&personas(e.actor,'yo')&&e.marca&&
    ['acompañar','ir','llegar','viajar','caminar'].includes(e.lema)&&
    (' '+norm(e.resto)+' ').includes(' '+conQuien[1]+' ')&&(' '+norm(e.resto)+' ').includes((e.lema==='acompañar'?' a ':' con ')+conQuien[2]+' '))
   return respuesta(grupo.length===1?grupo[0].marca+'.':grupo.length?duda:falta)
  }
  const prefijo=q.match(/^(En (?:el|la|las|los) [\p{L} ]{1,36}), (?=\p{Lu}[\p{L}-]* )/u)
  q=(prefijo?q.slice(prefijo[0].length):q)
   .replace(/ (?:antes|después) de \p{L}+(?:ar|er|ir)(?=[.!]*$)/iu,'')
  const trozos=coordinadas57(q).normalize('NFC').trim().replace(/,? y (?=(?:\p{Lu}[\p{L}-]*|[ée]l|ella|ellos|ellas|yo|nosotros|nosotras) (?:no |se |le )?\p{L}+)/gu,(m,i,s)=>{
   const izq=s.slice(0,i).split(/[.;!?]/u).at(-1)
   const d=analizarFrase56(izq)
   return d&&!d.error?'. ':m
  }).split(/(?:[.;!] +|,? +(?=¿)|,? +(?:pero|y) +(?=(?:hoy|ayer|mañana|ahora|luego|después|más tarde|antes|pasado mañana|se |lo |la |les? |los |las )))|, +(?=(?:hoy|ayer|mañana|ahora|luego|después|más tarde) )/iu)
  let pregunta=''
  if(/[¿?]/u.test(trozos.at(-1))||inicio.test(norm(trozos.at(-1))))pregunta=trozos.pop()
  if(trozos.length>12)return null
  const copia=h.slice(),nuevos=[]
  let correccion=false
  for(let x of trozos){
   x=x.trim().replace(/^(?:entre (?:l[oa]s (?:dos|tres|cuatro)|ambos|ambas|todos|todas)|juntos|juntas)[, ]+/iu,'')
   if(/^(?:corrijo|correcci[oó]n|rectifico|perd[oó]n|me equivoqu[eé])[,.: ]+/iu.test(x)){
    x=x.replace(/^(?:corrijo|correcci[oó]n|rectifico|perd[oó]n|me equivoqu[eé])[,.: ]+/iu,'')
    correccion=true
   }
   const testigo=x.match(/ (?:mientras|cuando) (\p{Lu}[\p{L}-]*) (dormía|dormia|estaba ausente|no miraba|estaba fuera|miraba|estaba mirando)[. ]*$/u)
   if(testigo)x=x.slice(0,testigo.index)
   if(/\b(?:que|mientras|porque|aunque|cuando|segun)\b/.test(norm(x)))return base.turno(q)
   const previo=copia.at(-1)
   const sujeto=previo&&/^A \p{Lu}/u.test(previo.actor)?{...previo,actor:previo.actor.slice(2)}:previo
   const analisis=existencial(x)||analizarFrase56(x,sujeto)
   if(analisis?.lema==='acabar'&&analisis.tiempo==='presente'){
    const fin=analisis.resto.match(/^de (\p{L}+(?:ar|er|ir)) (.+)$/iu)
    if(fin&&(entra.has(fin[1])||sale.has(fin[1])))Object.assign(analisis,{forma:analisis.forma+' de '+fin[1],lema:fin[1],tiempo:'pasado',resto:fin[2]})
   }
   if(analisis?.lema==='ser'&&analisis.cliticos.includes('se')&&/^(?:en|a|al|hacia|de) /iu.test(analisis.resto))analisis.lema='ir'
   if(analisis?.lema==='tocar'&&analisis.cliticos.includes('le')&&/^a \p{Lu}[\p{L}-]*$/u.test(analisis.resto)&&previo&&!previo.neg){
    Object.assign(analisis,{actor:analisis.resto.slice(2),forma:'tiene previsto '+previo.lema,lema:previo.lema,resto:previo.resto,cliticos:[]})
   }
   if(!analisis)return base.turno(q)
   for(const e of (analisis.error?[analisis]:repartirObjetos(analisis))){
   if(e.error){
    if(e.error==='ambiguo')pendiente=e
    return base.turno(q)||respuesta(diagnostico56(e))
   }
   if(/^(?:querer|pensar|deber|poder|saber|decir|creer|necesitar|aprender|entender|pedir|sugerir|opinar|parecer|ser)$/.test(e.lema)&&!e.marca)return base.turno(q)
   if(testigo)e.testigo={nombre:testigo[1],vio:/^(?:miraba|estaba mirando)$/iu.test(testigo[2])}
   if(prefijo)e.lugar=prefijo[1].toLowerCase()
   const reloj=e.resto.match(/(?:^| )(a (?:la|las) (?:\d{1,2}|una|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce)(?: y (?:cuarto|media))?(?: de la (?:mañana|tarde|noche))?)$/iu)
   if(reloj){
    e.hora=reloj[1]
    e.resto=e.resto.slice(0,reloj.index).trim()
    const inicio=nuevos.findLast(y=>y.hora&&real(y)&&['empezar','comenzar','iniciar'].includes(y.lema))
    if(inicio&&!e.resto&&['llegar','entrar','asistir'].includes(e.lema))e.lugar='a '+inicio.actor.toLowerCase()
   }
   const problema=completar(e,copia)
   if(problema)return respuesta(problema)
   if(e.neg&&e.tiempo==='futuro'){
    const i=copia.findLastIndex(y=>y.tiempo==='futuro'&&!y.neg&&personas(y.actor,e.actor)&&y.lema===e.lema&&compatible(y.obj,e.obj)
     &&(e.cantidad===null||e.cantidad===y.cantidad)&&(!e.lugar||mismaZona(y.lugar,e.lugar))
     &&(!e.destino||personas(y.destino,e.destino))&&(!e.marca||!y.marca||mismaFecha(y.marca,e.marca)))
    if(i>=0)copia.splice(i,1)
   }
   if(correccion){
    const i=copia.findLastIndex(y=>personas(y.actor,e.actor)&&y.tiempo===e.tiempo&&y.lema===e.lema&&(!e.obj||compatible(y.obj,e.obj))&&(!dia(e.marca)||!y.marca||mismaFecha(y.marca,e.marca)))
    if(i>=0){
     if(!e.marca)e.marca=copia[i].marca
     copia.splice(i,1)
    }
   }
   nuevos.push(e);copia.push(e)
   }
  }
  if(nuevos.length)pendiente=null
  let nativo=null
  if(nuevos.length&&nuevos.every(e=>e.tiempo!=='futuro'&&!e.comun&&!e.testigo&&!e.desconocido&&!e.marca.match(/^(?:ayer|hoy|anteayer|mañana|en el futuro)/iu)&&!(e.cantidad>1||e.cantidad===0))){
   nativo=base.turno(trozos.join('. '))
   if(nativo&&['duda','conflicto','faltan'].includes(nativo.evento))return nativo
   if(nativo)for(const e of nuevos)e.nativo=true
  }
  if(!nativo){
   for(const e of nuevos){
    if(real(e)&&e.sitio&&e.obj&&e.numero==='singular'&&!esObjeto(e)&&!e.desconocido&&(e.cantidad<=1||e.testigo)){
     const plural=e.obj.numero==='plural'
     const det=plural?(e.obj.genero==='f'?'las ':'los '):(e.obj.genero==='f'?'la ':'el ')
     const nombre=det+(plural?e.obj.basePlural:e.obj.baseSingular)
     const observacion=e.testigo?' mientras '+e.testigo.nombre+(e.testigo.vio?' miraba':' no miraba'):''
     const alta=base.turno(e.actor+' puso '+nombre+' '+e.sitio+observacion)
     if(alta?.evento==='verificada')e.nativo=true
    }
   }
  }
  h=copia.slice(-96)
  if(pregunta){
   if(nuevos.length&&/(?:tiempo verbal|en que tiempo|el verbo|el sujeto|el objeto directo)/.test(norm(pregunta))){
    const gr=consulta56(pregunta,h.at(-1),pendiente)
    if(gr)return respuesta(gr)
   }
   const r=consultaRelato(pregunta,h,base,valor=>{anterior=valor},regreso.actor)
   if(r)return respuesta(r)
   return base.turno(pregunta)
  }
  return nativo&&nuevos.every(e=>e.tiempo!=='pasado'||e.lema!=='estar')?nativo:respuesta(lista(nuevos))
 }
 function cantidadActual(s){
  if(typeof s!=='string'||!s.trim()||s.length>100||!admisible53(s))return null
  const obj=tema(s.trim())
  if(!obj||obj.cantidad!==null)return null
  const candidatos=h.filter(e=>real(e)&&compatible(e.obj,obj)&&(personas(e.actor,'yo')||personas(e.destino,'yo')))
  if(!candidatos.length||new Set(candidatos.map(e=>clave(e.obj.baseSingular))).size!==1)return null
  const n=saldo(h,'yo',obj,'presente','',true)
  return Number.isSafeInteger(n)&&n>=0?n:null
 }
 return {turno,borrar,cantidadActual,sucesos:()=>h.map(e=>({...e,cliticos:[...e.cliticos],obj:e.obj&&{...e.obj},nom:e.nom&&{...e.nom},testigo:e.testigo&&{...e.testigo}})),estado(){return {...base.estado(),acciones:h.length}}}
}
export function ensayo56(){
 const z=relato56()
 const frases=['Ayer Noa compró dos libretas.','Hoy compra una libreta.','Mañana comprará tres libretas.',
  '¿Cuántas compró ayer?','¿Cuántas libretas tiene ahora?','¿Qué hará mañana?','/verbo comprar','/numero una libreta']
 return ['FRANKY 70 · Historia de prueba independiente',...frases.map(q=>'X · '+q+'\nFRANKY · '+(z.turno(q)?.texto||falta))].join('\n\n')
}
