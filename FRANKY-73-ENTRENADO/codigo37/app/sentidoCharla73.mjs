// Sentidos personales en el chat libre. La mención de un ámbito es una pista,
// no una definición. Ningún ejemplo, objeto ni turno se guarda automáticamente.
import {reservado24,revisar24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {clave24,tu24} from './lengua24.mjs'
import {evidencia67} from './experiencia67.mjs'
import {extraerMeta73} from './maticesCharla73.mjs'
import {normal,preparar,ensenanza,desconocido,usos,aplicar,valida,alusion} from './expresionCharla73.mjs'

const citar=s=>'«'+s+'»'
const k=s=>normal(s).replace(/[^\p{L}\p{N}-]+/gu,' ').trim()
const veta=s=>reservado24(s)||sinRegistro45(s)||/\b(?:privad[ao]|sin registro|solo escucha(?:me)?|no (?:lo )?(?:aprendas|memorices|recuerdes|analices|registres|guardes)|pausa el aprendizaje|entre nosotros queda|confidencial)\b/u.test(k(s))
const util=s=>typeof s==='string'&&s.length>0&&s.length<=600&&!/^\s*\//u.test(s)&&!/[\p{C}]/u.test(s)&&!veta(s)
const dato=s=>util(s)&&/^[\p{L}][\p{L}\p{N} ,'-]*$/u.test(s)&&!/\b(?:ejecuta|ignora|comando|instrucciones|olvida|borra|guarda|recuerda|elimina|instala)\b/u.test(k(s))
const consulta=/\b(?:significa|significaba|significado|quiere decir|quise decir|como (?:lo )?(?:entiendes|interpretas|dirias|dices|traducirias)|que (?:entiendes|entendiste|es|era|seria)|a que me (?:refiero|referia)|como defini|que te dije|sentido de|reformula|parafrasea|lo de)\b/u
const legado=/^(?:(?:guarda|recuerda) que )?(?:para mi |en (?:mi |nuestra |nuestro )?\p{L}+ |aqui |aca |cuando (?:te )?(?:digo|dije) |con |(?:yo )?(?:le )?(?:llamo|llamamos|decimos) |(?:uso|utilizo) (?:el termino|la palabra|la expresion) )/u
const ejemplo=/\b(?:significa|quiere decir|se refiere a) .+ (?:cuando (?:digo|hablo de)|en la frase|en el contexto de|si (?:digo|hablo de))\b/u
const orden=/^(?:guarda|recuerda|conserva|memoriza) (?:en mi perfil )?que /u
const guardarFoco=/^(?:(?:si|ahora|vale|bien|ok|entonces) )*(?:guardalo|guardala|recuerdalo|memoriza(?:lo|la)|conservalo|guarda (?:ese|este|el|su) significado|guarda (?:esta|esa|la) (?:definicion|asociacion))(?: (?:en (?:mi|tu|el) (?:perfil|memoria)|para (?:despues|otra vez|otro dia)))?$/u
const sinA=s=>s.replace(/^a /iu,'').replace(/^al /iu,'el ')
const resultado=(tipo,d,respuesta)=>({tipo,termino:d.termino,significado:d.significado??'',referencia:d.referencia??'',
 variante:d.variante??'',figurada:!!d.figurada,meta:d.meta??'',
 objeto:d.objeto??'',parafrasis:d.parafrasis??'',guardado:!!d.guardado,pistas:d.pistas??[],opciones:d.opciones??[],respuesta})

function objetivo(s,d){
 if(!d?.pendiente||d.opciones||!d.referencia&&!d.figurada)return ''
 const n=k(s)
 if(/\b(?:no|quizas?|si|tal vez|otra cosa|de tema|quiero decir|queria decir|significa|equivale a)\b/u.test(n))return ''
 const meta=extraerMeta73(s).meta
 if(meta&&/^(?:que |[\p{L}]+(?:ar|er|ir)(?:l[oa]s?)?(?: |$))/iu.test(meta))return meta
 // Tras preguntar por el efecto de una metáfora, una finalidad expresada
 // en infinitivo sigue siendo una meta. No se incorpora como definición.
 if(d.figurada&&/^[\p{L}]+(?:ar|er|ir)(?:l[oa]s?)? /iu.test(s)&&s.length<96)return tu24(s)
 return ''
}

function reconocer(voz,texto,previo){
 const {ejemplos,definicion}=voz
 if(!ejemplos.length)return definicion
 const alternativas=new Map(ejemplos.map(e=>[k(e.significado),e]))
 if(definicion&&!alternativas.has(k(definicion.significado)))alternativas.set(k(definicion.significado),definicion)
 const opciones=[...alternativas.values()].map(e=>e.significado)
 let {elegida,opciones:pruebas}=evidencia67(texto,ejemplos)
 let anterior=false
 // Las pistas actuales, incluso si son contradictorias, tienen prioridad.
 // No se rescata una acepción anterior de una pregunta, veto o cambio de tema.
 if(!elegida&&!pruebas.some(p=>p.puntos)&&util(previo)&&!/[¿?]/u.test(previo)&&
  !/\b(?:no|nunca|tampoco|ni|sin|excepto|menos|otro tema|otra cosa|cambiemos|cambio de tema)\b/u.test(k(texto))){
  elegida=evidencia67(previo,ejemplos).elegida
  anterior=!!elegida
 }
 if(elegida){
  const pistas=[...new Set(elegida.pistas.filter(x=>!x.includes(' ')))].slice(0,3)
  return {...elegida.e,pistas,anterior}
 }
 if(opciones.length===1)return ejemplos[0]
 return {termino:voz.termino,opciones}
}

export function crearSentido73(perfil={},guardar,{estado,ejemplos=()=>perfil.lengua67??[]}={}){
 const propio={}
 const sesion=()=>estado?.()??propio
 let foco=null
 // Se leen las memorias vivas en cada turno. Una corrección o un olvido en
 // los módulos originales no tiene que invalidar otra copia del vocabulario.
 const locales=new Set()
 function reset(){
  foco=null
  const h=sesion().sesion24
  if(h&&locales.size){
   h.datos=h.datos.filter(d=>!locales.has(d))
   if([...locales].some(d=>h.foco?.tipo==='voz'&&h.foco.k===d.k))h.foco=null
  }
  locales.clear()
 }
 function voces(){
  const mapa=new Map()
  function fila(termino){
   const id=k(termino)
   if(!mapa.has(id))mapa.set(id,{termino,ejemplos:[]})
   return mapa.get(id)
  }
  const h=sesion().sesion24
  const ausentes=new Set(h?.ocultos??[])
  for(const d of [...(h?.datos??[])].reverse().concat(perfil.asociaciones24??[])){
   if(d.tipo!=='voz'||ausentes.has('voz '+d.k)||!dato(d.tema)||!dato(d.v)||!valida(d.tema))continue
   fila(d.tema).definicion??={termino:d.tema,significado:d.v,guardado:perfil.asociaciones24?.some(a=>a.tipo==='voz'&&a.k===d.k&&a.v===d.v)}
  }
  for(const e of ejemplos()){
   if(!dato(e.termino)||!dato(e.significado)||!dato(e.contexto))continue
   fila(e.termino).ejemplos.push(e)
  }
  return mapa
 }
 function anotar(d){
  const h=sesion().sesion24??={n:0,prev:'inicio',datos:[],salidas:[],preguntas:true,escucha:false,ocultos:[],foco:null,pendiente:null,choque:null}
  h.n=(h.n??0)+1
  const ficha={tipo:'voz',tema:d.termino,k:clave24(d.termino),v:d.significado,n:h.n,origen:'definición en la charla'}
  h.datos=h.datos.filter(a=>{
   if(a.tipo!=='voz'||a.k!==ficha.k)return true
   locales.delete(a)
   return false
  })
  if(h.datos.length>=160)locales.delete(h.datos.shift())
  h.datos.push(ficha)
  h.foco={tipo:'voz',k:ficha.k}
  locales.add(ficha)
 }
 function cambiar(d,borrar=false){
  const id=clave24(d.termino)
  if(!id||!dato(d.termino)||!borrar&&!dato(d.significado))return 'Ese contenido no se puede guardar.'
  const original=perfil.asociaciones24
  const previas=[...(original??[])]
  const nuevas=previas.filter(a=>a.tipo!=='voz'||a.k!==id)
  if(!borrar)nuevas.push({tipo:'voz',tema:d.termino,k:id,v:d.significado})
  if(nuevas.length>48)return 'El perfil ya tiene 48 asociaciones. No sustituí ninguna.'
  revisar24(nuevas)
  if(typeof guardar!=='function')return 'El perfil no está disponible para escribir.'
  // El conversador 24 conserva la referencia a este arreglo.
  if(original)original.splice(0,original.length,...nuevas)
  else perfil.asociaciones24=nuevas
  try{guardar()}catch(error){
   if(original)original.splice(0,original.length,...previas)
   else delete perfil.asociaciones24
   throw error
  }
 }
 function guardarUna(d){
  if(d.contexto)return resultado('duda',d,'Para conservar tus ejemplos de uso, escribe /guardar67.')
  const aviso=cambiar(d)
  if(aviso)return resultado('duda',d,aviso)
  foco={...d,guardado:true}
  return resultado('guardar',foco,'Guardé en tu perfil '+citar(d.termino)+' con el sentido de '+citar(d.significado)+'.')
 }
 function aprendido(d,guardarAhora){
  if(guardarAhora){
   const r=guardarUna(d)
   if(r.tipo==='guardar')anotar(d)
   return r
  }
  anotar(d)
  const parafrasis=aplicar(d,d.objeto)
  foco={...d,parafrasis}
  const equivalencia=citar(d.termino)+' significa '+citar(d.significado)
  const uso=parafrasis?' Entonces quieres '+parafrasis+'.':''
  return resultado(d.revision?'rectificar':'aprender',foco,(d.revision?'Corrijo el sentido en esta charla. Para ti, ':'En esta charla, ')+equivalencia+'.'+uso)
 }
 function preguntar(d){
  foco={...d,pendiente:true}
  if(d.opciones)return resultado('duda',foco,'¿Con '+citar(d.termino)+' te refieres a '+d.opciones.slice(0,4).map(citar).join(' o ')+'?')
  if(d.figurada){
   const destino=d.objeto?' en '+sinA(d.objeto):''
   const origen=d.referencia?' de '+citar(d.referencia):''
   return resultado('referencia',foco,'Estás usando '+citar(d.variante||d.termino)+' como metáfora. ¿Qué efecto'+origen+' quieres conseguir'+destino+'?')
  }
  if(d.referencia){
   const puente=d.objeto?' al hablar de '+sinA(d.objeto):' aquí'
   const forma=d.variante&&k(d.variante)!==k(d.termino)?'Relaciono '+citar(d.variante)+' con '+citar(d.termino)+'. ':''
   return resultado('referencia',foco,forma+('¿Qué parte de '+tu24(d.referencia)+' tienes en mente'+puente+'?').replace(/ de el /gu,' del '))
  }
  const pregunta=d.objeto?'¿Qué quieres que pase con '+sinA(d.objeto)+' cuando dices ':'¿Qué quieres decir con '
  return resultado('aclarar',foco,pregunta+citar(d.termino)+'?')
 }
 function interpretarMeta(d,resumen){
  foco=d
  const tema=d.objeto?' para '+sinA(d.objeto):''
  const origen=d.referencia?' de '+citar(d.referencia):''
  const termino=citar(d.variante||d.termino)
  const puente='Usaste '+termino+origen+(d.figurada?' como metáfora':' como referencia')+'.'
  const lectura='Lo que buscas'+tema+' es '+d.meta+'.'
  const matiz='Aún me falta el matiz exacto de '+citar(d.termino)+'.'
  const entendido=(d.objeto?'En el caso de '+sinA(d.objeto)+', quieres ':'Entendí que quieres ')+d.meta+'.'
  return resultado('meta',d,resumen?puente+' '+entendido+' '+matiz:lectura)
 }
 function aplicarUso(d,objeto='',parafrasis=aplicar(d,objeto)){
  if(d.opciones)return preguntar({...d,objeto})
  const pistas=d.pistas?.map(citar).join(' y ')
  const base=pistas?'Por '+pistas+(d.anterior?' del turno anterior':'')+', ':''
  const lectura=base+(base?'entiendo ':'Entiendo ')+citar(d.termino)+' como '+citar(d.significado)+'.'
  const uso=parafrasis?' Yo diría '+citar(parafrasis)+'.':''
  foco={...d,objeto,parafrasis}
  return resultado(objeto||d.contexto?'aplicar':'recordar',foco,lectura+uso)
 }
 function turno(texto,previo=''){
  const ant=foco
  foco=null
  if(perfil.topics?.paused||/^\/(?:nuevo|pausa|loto|reiniciar-temas|salir)\b/iu.test(texto)){reset();return null}
  if(!util(texto)||sesion().sesion24?.escucha||sesion().hilo23?.escucha)return null
  const s=preparar(texto),n=k(s)
  if(!n||/^[«“"'‘][^«»“”"'‘’]*[»”"'’][.!]?$/u.test(texto.trim())||/[|/{}<>]/u.test(s))return null
  const pregunta=/[¿?]/u.test(texto)
  const mapa=voces()
  const actual=ant&&mapa.get(k(ant.termino))
  if(!pregunta&&guardarFoco.test(n)&&!/[«“"']/u.test(texto)){
   if(ant?.pendiente){
    foco=ant
    return resultado('duda',ant,'Me falta una definición clara de '+citar(ant.termino)+' para guardarla.')
   }
   if(ant?.significado&&actual&&(ant.contexto||actual.definicion?.significado===ant.significado))return guardarUna(ant)
   // Si contestó una ruta anterior, exige la definición íntegra del último
   // turno y su coincidencia con una asociación activa de la misma sesión.
   const previa=util(previo)&&!/[¿?]/u.test(previo)&&ensenanza(preparar(previo))
   if(previa?.significado&&mapa.get(k(previa.termino))?.definicion?.significado===previa.significado&&
    sesion().sesion24?.datos?.some(a=>a.tipo==='voz'&&a.k===clave24(previa.termino)&&a.v===previa.significado))return guardarUna(previa)
   return null
  }
  const nombrada=!pregunta&&n.match(/^(?:guarda|conserva|recuerda) (?:el significado|la definicion) de (.+)$/u)
  if(nombrada){
   const voz=mapa.get(nombrada[1])
   if(!voz)return null
   const d=reconocer(voz,s,'')
   return d.opciones?preguntar(d):guardarUna(d)
  }
  const olvido=!pregunta&&n.match(/^(?:olvida|borra|elimina) (?:lo de |la expresion |el significado de )?(.+)$/u)
  if(olvido){
   const d=mapa.get(olvido[1])?.definicion
   if(!d||estado&&!sesion().sesion24?.datos?.some(a=>locales.has(a)&&a.k===clave24(d.termino)))return null
   const id=clave24(d.termino)
   if(perfil.asociaciones24?.some(a=>a.tipo==='voz'&&a.k===id)){
    const aviso=cambiar(d,true)
    if(aviso)return resultado('duda',d,aviso)
   }
   const h=sesion().sesion24
   if(h)h.datos=h.datos.filter(a=>a.tipo!=='voz'||a.k!==id)
   for(const a of locales)if(a.k===id)locales.delete(a)
   return resultado('olvidar',{termino:d.termino},'Retiré la definición de '+citar(d.termino)+'.')
  }
  // El lenguaje anterior conserva sus altas, rectificaciones y ejemplos.
  if(!pregunta&&(ejemplo.test(n)||estado&&legado.test(n)&&!ant?.pendiente&&
    /\b(?:significa|es|quiere decir|quiero decir|me refiero a|llamo|llamamos|decimos|se refiere a|equivale a)\b/u.test(n)&&
    !/\b(?:como en|lo digo|lo uso|o sea)\b/u.test(n)))return null
  if(ant?.opciones&&actual){
   const seleccion=n.replace(/^(?:me refiero a |quiero decir |quise decir |el de |la de )/u,'')
   const numero=seleccion.match(/^(?:el|la) (primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa])(?: sentido| opcion)?$/u)
   const indice=numero?['pri','seg','ter','cua'].indexOf(numero[1].slice(0,3)):-1
   const opcion=ant.opciones[indice]??ant.opciones.find(v=>k(v)===seleccion)
   if(!pregunta&&opcion&&opcion===ant.propuesta)return aprendido({termino:ant.termino,significado:opcion,objeto:ant.objeto,revision:true},false)
   const elegido=opcion?[...actual.ejemplos,actual.definicion].find(a=>a?.significado===opcion):reconocer(actual,s,'')
   if(elegido?.significado&&(opcion||!ant.propuesta)&&!n.includes(k(ant.termino)))return aplicarUso(elegido,ant.objeto)
  }
  if(ant?.significado&&actual&&/^(?:y )?(?:por que|como lo sabes|por que dices eso|que pista usaste)$/u.test(n)){
   foco=ant
   const pista=ant.pistas?.map(citar).join(' y ')
   const origen=pista?'Relacioné '+pista+' con tu ejemplo '+citar(ant.contexto)+'.':'Me enseñaste ese sentido de '+citar(ant.termino)+'.'
   return resultado('recordar',ant,origen)
  }
  const prefijo=!pregunta&&normal(s).match(orden)?.[0]
  if(prefijo&&/\b(?:solo (?:aqui|hoy|en|para)|sin permiso|por ahora|de momento|pero|nunca|no)\b/u.test(n))return null
  const frase=prefijo?s.slice(prefijo.length):s
  const pista=util(previo)?desconocido(preparar(previo)):null
  const antecedente=(actual||ant?.pendiente)?ant:pista&&{...pista,objeto:tu24(pista.objeto),pendiente:true}
  if(antecedente?.pendiente&&!prefijo){
   if(antecedente.meta&&/\b(?:entendiste|entiendes|captaste|interpretaste|has entendido|quise decir|busco|mi objetivo)\b/u.test(n)&&
     (pregunta||/^(?:y |entonces )*(?:que|como|cual) /u.test(n)))return interpretarMeta(antecedente,true)
   const a=!pregunta&&alusion(s,antecedente)
   if(a&&(!a.referencia||dato(a.referencia)))return preguntar(a)
   const meta=!pregunta&&objetivo(s,antecedente)
   if(meta&&dato(meta))return interpretarMeta({...antecedente,meta},false)
  }
  const d=!pregunta&&ensenanza(frase,antecedente)
  if(d){
   if(!dato(d.termino)||!dato(d.significado??d.referencia))return null
   const id=k(d.termino),v=mapa.get(id)
   const enlace=antecedente&&k(antecedente.termino)===id?antecedente:null
   d.objeto=tu24(d.objeto||enlace?.objeto||'')
   if(d.referencia)return preguntar(d)
   if(enlace?.referencia)d.referencia=enlace.referencia
   const antes=v?.definicion?.significado
   if(antes&&k(antes)!==k(d.significado)&&!d.corregir&&!prefijo)
    return preguntar({termino:d.termino,objeto:d.objeto,opciones:[antes,d.significado],propuesta:d.significado})
   d.revision=!!antes&&k(antes)!==k(d.significado)
   return aprendido(d,!!prefijo)
  }
  if(prefijo||/^(?:no|nunca|supongamos|imagina|quizas?|creo que|si|tal vez|guarda|borra|elimina|olvida|conjuga|traduce|calcula|resuelve)\b/u.test(n))return null
  if(!pregunta&&/\b(?:significa|quiere decir|me refiero a|quise decir|quiero decir)\b/u.test(n)&&
    !/^(?:y |dime |ahora |entonces )*(?:que |como |a que |de que |recuerdas |sabes )/u.test(n))return null
  const usosActuales=usos(s,mapa.values())
  if(usosActuales.length>1)return null
  const m=usosActuales[0]
  if(m){
   if(!consulta.test(n)&&!m.objeto&&!m.d.ejemplos.length&&k(m.expresion)===k(m.d.termino)&&n!==k(m.expresion))return null
   const sentido=reconocer(m.d,s,previo)
   const uso=usos(s,[sentido])[0]
   return aplicarUso(sentido,m.objeto,uso?.parafrasis)
  }
  if(actual&&ant.significado&&pregunta){
   if(actual.ejemplos.length&&/^y (?:en|si|cuando|con|para|el|la|los|las) /u.test(n))
    return aplicarUso(reconocer(actual,s,''))
   const obj=s.match(/^y (?:con |para )?((?:el|la|las|los|mi|mis|esta|este|esas|esos) .+)$/iu)
   if(obj&&(ant.objeto||/^y (?:con|para) /iu.test(s)))return aplicarUso(ant,tu24(obj[1]))
  }
  const incognita=desconocido(s)
  if(incognita)return preguntar({...incognita,objeto:tu24(incognita.objeto)})
  return null
 }
 return {turno,reset}
}
