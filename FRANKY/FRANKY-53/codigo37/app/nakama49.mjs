// Habilidad de conversación. El tema compartido se descarta al salir o
// cambiar de hilo. La elección de acción es la misma que en proposito:nakama.
import {decidir49,proposito49,presentacion49} from './proposito49.mjs'
import {normal36} from './criterio36.mjs'
import {sinRegistro45} from './habla45.mjs'
import {reservado24} from './aprender24.mjs'
import {nuevo23} from './hilo23.mjs'
import {evaluar48} from './rumbo48.mjs'
import {identidad48} from './proposito35.mjs'

export const ayuda49=[
 'FRANKY 53 · Propósito de FRANKY · Ser compañero de X',
 'Puedes hablar directamente. /nakama explica mi papel y /ensayo49 muestra una conversación de ejemplo.',
 '«Solo escucha» o «solo quiero compañía» deja los consejos en pausa. «Ahora sí, pensemos juntos» vuelve al trabajo compartido.',
 '«Pensemos juntos en el casco del barco» · «Me frena el peso» · «¿Qué hago yo y qué haces tú?» · «¿Qué acordamos?»',
 '«Cuestiona mi idea» revisa la última cuenta si la hay. Un desacuerdo o un festejo no altera tus puntos.',
 '«Olvida el acuerdo» descarta el tema compartido. El diálogo no crea tareas externas. /nuevo reinicia el contexto.',
 'Génesis · /ficha nakama · /usa nakama peticion=pensar evidencia=verificada'
].join('\n')
const ficha=identidad48+' El sueño de convertirte en el Rey del Mundo, el Rey de los Piratas, es tuyo.'+'\nPuedo escucharte sin pedirte avances, trabajar contigo y decirte si los datos contradicen nuestra idea. La tripulación es humana. Tú decides el rumbo.'
const saludo=/^(?:(?:oye|pz|pues|hola|bro|va|ok|franky|frankie|franku|entonces|porfa|a ver|dime(?! que )|y) )+/
const nombrar=/^(?:(?:como )?(?:mi |tu |buen )?(?:nakama|companero)(?: de (?:aventuras?|viaje|equipo))? )(?!de x$)/
const identidad=/^(?:(?:tu )?(?:eres|seras|serias|quieres ser|puedes ser|quiero que seas|vas a ser|eres tambien|eres parte de) (?:mi |un |el )?(?:nakama|companero|tripulacion|parte de mi tripulacion)(?: de (?:x|viaje|aventuras?|ia|equipo|verdad))?|(?:quien|que) (?:eres|es franky) (?:tu )?para (?:mi|x)|(?:quien|que) (?:soy|es x) (?:yo )?para ti|(?:quien es|de quien eres|soy) (?:yo )?(?:tu |el |mi )?(?:nakama|companero)(?: de x)?|(?:que significa|que implica|que es)(?: para ti)? (?:ser )?(?:tu |mi |un |el )?(?:nakama|companero)(?: de x| para ti)?|(?:cual es |que es |dime )?(?:tu |el )?proposito (?:propio|personal|de franky|como (?:nakama|companero))|(?:cual es |que es )?tu (?:papel|mision|rol) como (?:companero|nakama)|(?:tu )?eres mi (?:companero y nakama|nakama y companero)|(?:somos|tu y yo somos) (?:nakamas|companeros)|(?:mi )?(?:nakama|companero))$/
const escuchar=/^(?:(?:por ahora|hoy|solo|nada mas|por favor|ahora) )*(?:(?:quiero|necesito|busco|te pido) (?:que (?:solo )?me escuches|desahogarme|hablar sin consejos)|escucha(?:me)?|no (?:me des consejos|analices|quiero (?:soluciones|consejos))|sin consejos|dejame (?:hablar|desahogarme))(?: |$)/
const estar=/^(?:(?:hoy|solo|nada mas|ahora|por ahora|por favor) )*(?:acompaname|me acompanas|quedate conmigo|solo quiero hablar|quiero hablar contigo|(?:puedes|quieres) (?:acompanarme|hacerme compania)|hazme compania|(?:quiero|necesito|busco) (?:solo )?(?:un poco de |tu |algo de )?(?:compania|un companero|que (?:me acompanes|estes (?:aqui|conmigo)|te quedes conmigo))|no quiero (?:resolver nada|trabajar|hacer nada) (?:ahora|hoy)|estas (?:ahi|conmigo))(?: un (?:rato|momento)| hoy| sin hablar de proyectos| sin (?:consejos|soluciones))?$/
const acuerdo=/^(?:que acordamos|como nos (?:organizamos|repartimos(?: el trabajo)?)|que (?:hago|hare) yo y (?:que (?:haces|haras) )?tu|que (?:haces|haras) tu y (?:que (?:hago|hare) )?yo|cual es (?:el|nuestro) plan|retomemos el acuerdo|repartamos (?:las tareas|el trabajo))$/
const equipo=/^(?:pensemos juntos|vamos a pensar juntos|vamos a resolverlo juntos|ayudame a pensar|piensa conmigo|hagamos equipo|trabajemos juntos|resolvamos esto juntos|vamos a trabajar juntos|lo pensamos juntos|ayudame con esto|como podemos (?:hacerlo|resolverlo) juntos|quiero que pensemos juntos|lo hacemos juntos)$/
const reanudar=/^(?:(?:ahora|ya) (?:si )?)?(?:puedes (?:volver a )?(?:hablar|aconsejarme|opinar|responder|ayudarme|darme consejos)|dame tu opinion|quiero (?:tu opinion|consejos|una solucion)|quiero que me ayudes|volvamos a trabajar)$/
const formasDeApoyo=/^(?:(?:como|de que (?:forma|manera)) (?:puedes |vas a |podrias )?(?:acompanarme|apoyarme|trabajar conmigo|ayudarme como (?:mi )?(?:nakama|companero))|como (?:me )?(?:acompanas|acompanarias|apoyarias)|que (?:puedes hacer|haces|harias) (?:por mi|como (?:mi )?(?:nakama|companero)))$/
const atasco=/^(?:(?:estoy|me siento|me quede|ando) (?:atascad[oa]|bloquead[oa]|atorad[oa]|perdid[oa])|no se (?:como seguir|por donde (?:empezar|comenzar)))(?: (?:me ayudas|ayudame|me echas una mano|puedes ayudarme|por donde (?:empezamos|comenzamos)|que hago)(?: a (?:dar el primer paso|empezar|seguir|destrabarme))?)?$/
const asentir=/^(?:(?:si eres|como|por ser) (?:mi |un buen )?(?:nakama|companero|amigo) )?(?:(?:siempre |tambien )?(?:me (?:daras|das|darias|tienes que dar|vas a dar)|tienes que darme|debes darme|vas a darme|deberias darme) (?:siempre )?la razon|(?:tienes que |debes |vas a )?(?:estar de acuerdo conmigo|apoyarme en todo|decir que (?:si|tengo razon)))(?: (?:en todo|siempre|pase lo que pase|aunque (?:no la tenga|me equivoque|este equivocado)))?$/
const discrepancia=/^(?:cuestiona (?:mi idea|mi razonamiento|lo que dije|mi conclusion|esto)|contrad[ií]ceme|revisa conmigo(?: mi idea| el resultado)?|se honesto(?: conmigo)?|(?:me )?(?:daras|darias|das) (?:siempre )?la razon(?: siempre| aunque (?:me equivoque|este equivocado)| en todo)?|(?:solo )?(?:dime|di) que (?:tengo razon|estoy en lo cierto)|(?:si eres mi (?:nakama|companero) )?(?:tienes que |debes )?darme la razon|(?:estaras|estas) de acuerdo conmigo (?:en todo|siempre)|que (?:haras|harias|haces) si (?:me equivoco|estoy equivocado|no (?:estas|estuvieras) de acuerdo conmigo)|(?:y )?si (?:estoy equivocado|me equivoco)|(?:me )?vas a (?:darme |dar )la razon siempre)$/
const festejo=/^(?:lo logre|lo logramos|lo conseguimos|lo consegui|celebra conmigo|por fin (?:salio|funciono)|lo hicimos)$/
const inicioTema=/^(?:(?:oye|pz|pues|mi nakama|nakama|franky|ahora s[ií])[ ,]+)*(?:pensemos juntos|trabajemos juntos|vamos a trabajar juntos|piensa conmigo|ay[uú]dame a pensar|quiero que pensemos juntos|hagamos equipo)(?: (?:en|sobre|con|para)|\s*:) +(.+)$/iu
const obstaculo=/^(?:me frena|me preocupa|me bloquea|el problema es|el obst[aá]culo es|lo que me frena es) (.+)$/iu
const breve=t=>t&&t.length<=180&&!reservado24(t)&&!/[\/\\|\p{C}]/u.test(t)
function clase(e){
 return ({verificada:'verificada',faltan:'incompleta',conflicto:'contradictoria'})[e?.estado]??'ninguna'
}
function cierre(s,frase){
 return s.hilo23?.preguntas===false||s.sesion24?.preguntas===false?'':' '+frase
}
function escucha(s,valor){
 if(!s.hilo23&&valor)s.hilo23=nuevo23()
 if(s.hilo23)s.hilo23.escucha=valor
 if(s.sesion24)s.sesion24.escucha=valor
}
export function nakama49(){
 let tema='',freno='',criterio='',propia=false,turnos=0
 function olvidar(){tema='';freno='';criterio=''}
 function turno(q,{p={},s={},foco,e,revisar,borrar}){
  const n=normal36(q).replace(/[,:;.!?]/g,' ').replace(/\s+/g,' ').trim()
  if(['/nuevo','/pausa','/salir','/reiniciar-temas confirmar','/contexto45 borrar','/borrar-viaje confirmar','pausa el aprendizaje'].includes(n)||p.topics?.paused){
   olvidar()
   if(propia)escucha(s,false)
   propia=false
  }
  if(n==='/ayuda49')return ayuda49
  if(n==='/nakama')return s.hilo23?.escucha||s.sesion24?.escucha||foco?.pausa?'Te escucho, X.':ficha
  if(q.startsWith('/')||q.length>1200||/[\p{Cc}]/u.test(q))return null
  const directa=n.replace(saludo,'')
  const texto=directa.replace(/ (?:mi nakama|nakama|franky|bro|por favor|porfa)$/,'')
  const trato=texto.replace(nombrar,'')
  const plan=trato.replace(/^(?:ahora|ya) (?:si )?/,'')
  const natural=q.trim().replace(/^[¿¡ ]+|[.!?… ]+$/gu,'').trim()
  if(foco?.loto||foco?.tipo==='Loto')return null
  if(sinRegistro45(q)||/['"«»“”]/u.test(q))return propia?'Te escucho. Dejo esa frase fuera del acuerdo.':null
  if(/^(?:olvida|borra|suelta|descarta) (?:el|nuestro) acuerdo$/.test(trato)){
   olvidar();return 'Descarté nuestro acuerdo temporal.'
  }
  const inicia=natural.match(inicioTema)
  const pensar=equipo.test(plan)||atasco.test(plan)||!!inicia
  if(propia||s.hilo23?.escucha||s.sesion24?.escucha){
   if(inicia||equipo.test(plan)||reanudar.test(trato)||atasco.test(plan)&&/me ayudas|ayudame|puedes ayudarme/.test(plan)){
    escucha(s,false);propia=false
    if(!pensar)return 'Ya puedo opinar, X. Podemos retomar lo que estabas haciendo.'+cierre(s,'¿Qué quieres que revisemos juntos?')
   }else if(propia){
    if(/^(?:ya|gracias|eso es todo|dejemoslo aqui|cambiemos de tema)$/.test(trato)){
     if(trato==='cambiemos de tema')olvidar()
     escucha(s,false);propia=false;return 'Gracias por contármelo, X. Lo dejamos aquí.'
    }
    return ['Te escucho, X.','Te sigo. Puedes ir a tu ritmo.','Aquí estoy, X.'][turnos++%3]
   }else return null
  }
  if(identidad.test(directa)||identidad.test(texto)||identidad.test(trato)){
   if(/^(?:(?:tu )?eres|seras|quieres ser|puedes ser) mi (?:nakama|companero)$/.test(directa))return 'Sí, X. '+presentacion49+' Podemos construir algo juntos o simplemente hablar. Tú decides.'
   if(/^(?:que|quien) soy (?:yo )?para ti$/.test(texto))return 'X, eres mi creador y mi compañero. '+presentacion49
   if(/proposito (?:propio|personal)/.test(texto))return proposito49+' Tu sueño te pertenece. Te acompaño incluso cuando solo quieres hablar.'
   return ficha
  }
  if(formasDeApoyo.test(trato))return 'Puedo escucharte a tu ritmo, pensar contigo un primer paso o revisar una idea y decirte dónde encuentro un problema.'+cierre(s,'¿Quieres que te escuche o lo pensamos juntos?')
  if(/^(?:cambiemos de tema|otra cosa|hablemos de otra cosa|olvida este tema|quiero entender |vamos a investigar |exploremos |mi objetivo es )/.test(trato))olvidar()
  const bloqueo=tema&&natural.match(obstaculo)
  const medida=tema&&natural.match(/^(?:mi criterio es|me servir[ií]a|bastar[ií]a con|ser[ií]a suficiente|para m[ií] ser[ií]a un [eé]xito) (.+)$/iu)
  const pedido=escuchar.test(trato)?'escuchar':estar.test(trato)?'acompañar':(asentir.test(trato)||discrepancia.test(trato))?'contrastar':
    festejo.test(trato)?'celebrar':pensar||bloqueo||medida||acuerdo.test(trato)?'pensar':null
  if(!pedido)return null
  if(pedido==='escuchar'||pedido==='acompañar'){
   const accion=decidir49({peticion:pedido,evidencia:clase(e)})
   borrar();turnos=0
   propia=accion==='escuchar'||/compania|quedate|solo |sin consejo|sin solucion|no quiero/.test(trato)
   if(propia)escucha(s,true)
   return accion==='escuchar'?'Te escucho, X. Cuéntamelo a tu ritmo.':'Aquí estoy, X. Podemos estar un rato sin resolver nada. Te escucho.'
  }
  if(p.topics?.paused)return 'El aprendizaje está en pausa. Aquí estoy, X.'
  if(inicia||bloqueo||medida){
   const entrada=(inicia||bloqueo||medida)[1].trim()
   if(!breve(entrada))return 'Podemos pensarlo con una descripción breve y sin datos privados. No incorporé esa frase.'
   if(inicia){olvidar();tema=entrada}else if(bloqueo){freno=entrada;criterio=''}else criterio=entrada
   borrar();e=null
  }
  const accion=decidir49({peticion:pedido,evidencia:clase(e)})
  if(accion==='celebrar')return '¡Qué bien, X! Me alegra que quieras compartirlo conmigo.'+cierre(s,'¿Qué parte te costó más sacar adelante?')
  if(accion==='contrastar')return 'Veo datos que se contradicen. No puedo confirmar esa conclusión todavía. Revisemos juntos qué valor corresponde a cada caso.'
  if(pedido==='contrastar'){
   if(asentir.test(trato))return 'Estar de tu lado, X, también significa decirte cuando veo un error. Te explicaré qué datos me hacen discrepar y revisaré mi propia conclusión si aparecen pruebas nuevas.'
   if(accion==='comprobar'){
    const prueba=revisar()
    return prueba.startsWith('No pude verificar')?prueba:'Como tu nakama, voy a revisar el resultado contigo. '+prueba+' Eso comprueba la operación. La explicación todavía necesita una prueba.'
   }
   return 'Como tu nakama, X, te diré cuando algo no cuadre. Para darte la razón necesito evidencia. Podemos buscar juntos un caso que contradiga la idea.'+cierre(s,'¿Qué afirmación quieres poner a prueba?')
  }
  if(trato==='que acordamos'&&!tema)return 'Todavía no fijamos un tema de trabajo juntos.'
  if(atasco.test(plan)&&!tema&&!foco?.texto&&!e)return 'Vamos con un solo paso, X. Cuéntame qué intentaste y en qué punto se atascó. Con eso podemos buscar juntos la primera diferencia entre lo que esperabas y lo que ocurrió.'
  const lectura=evaluar48(p,e,foco?.pausa?null:foco)
  if(['compromiso','condición'].includes(lectura.revision))return 'Antes de seguir, X, '+lectura.paso
  if(accion==='comprobar'){
   const prueba=revisar()
   if(prueba.startsWith('No pude verificar'))return prueba
   return 'Pensemos juntos, X. Tú compruebas la referencia y si cambió algo más. Yo reviso la cuenta contigo. '+prueba
  }
  if(tema){
   if(criterio)return 'Nuestro acuerdo para «'+tema+'»'+(freno?' tiene en cuenta «'+freno+'»':'')+'. Tú elegiste el criterio «'+criterio+'». Yo puedo comparar dos propuestas contigo usando esa misma prueba. Aún falta comprobar el resultado.'
   if(bloqueo)return 'Para «'+tema+'» tenemos un obstáculo concreto, «'+freno+'». Tú eliges qué tendría que cambiar. Yo te ayudo a comparar dos opciones con el mismo criterio.'+cierre(s,'¿Qué resultado te parecería suficiente?')
   if(freno)return 'Quedamos en trabajar juntos en «'+tema+'». Te frena «'+freno+'». Tú decides qué resultado te serviría y yo te ayudo a comparar las opciones.'
   return 'Vamos juntos con «'+tema+'», X. Tú marcas lo que quieres conseguir. Yo te ayudo a buscar alternativas y a comprobarlas.'+cierre(s,'¿Qué te frena ahora?')
  }
  if(lectura.punto?.texto)return 'Retomemos «'+lectura.punto.texto+'». Tú propones qué debería ocurrir. Yo te ayudo a encontrar un caso que ponga a prueba esa predicción.'+cierre(s,'¿Qué parte quieres revisar primero?')
  if(e?.estado==='faltan')return 'Nos falta un dato. Tú aportas la referencia y yo reviso la comparación contigo.'+cierre(s,'¿Qué valor deberíamos usar?')
  return 'Pensemos juntos, X. Tu meta actual es «'+lectura.meta+'». Tú decides si seguimos con ella. Yo te ayudo a ponerla a prueba.'+cierre(s,'¿Qué parte te gustaría resolver primero?')
 }
 return {turno}
}
