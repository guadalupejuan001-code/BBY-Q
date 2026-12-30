// Conversación personal de la sesión manual. El aprendizaje explícito del
// perfil permanece en voz24, memoria28 y experiencia67.
import {clasificarRelato73,anecdota73} from './anecdota73.mjs'
import {cierre73} from './despedir73.mjs'
import {compartir73,narrable73,despedidaPersonal73,consultaApodo73} from './compartir73.mjs'
import {continuidadVoz73} from './continuidadVoz73.mjs'
import {acompanar73,matiz73} from './acompanar73.mjs'
import {opinar73,pideOpinion73} from './opinar73.mjs'
import {aparte73,sucesos73} from './vivencia73.mjs'
import {imaginarCharla73,pideJuego73,pideNombre73} from './imaginarCharla73.mjs'
import {acto73} from './actosCharla73.mjs'
import {crearSentido73} from './sentidoCharla73.mjs'
import {crearHiloCharla73} from './hiloCharla73.mjs'
import {huellaTurno73,referente73} from './enlazarTurnos73.mjs'
import {intervencion73,marco73} from './vozLibre73.mjs'
import {literal73,extraerMeta73,acento73,leerAfecto73} from './maticesCharla73.mjs'
import {sinRegistro45} from './habla45.mjs'
import {reservado24} from './aprender24.mjs'
import {normal59} from './indice59.mjs'
import {normal23} from './intencion23.mjs'
import {cap23,fin23} from './hilo23.mjs'
import {grupo} from './semlexico72.mjs'
const cita=s=>'«'+literal73(s,94)+'»'
const sociales=grupo('saludo despedida agradece relato animo alegria escucha broma opinion acuerdo seguimiento retoma rechazo rectifica')
const sigue=grupo('y o ya pero ademas asi pues entonces tambien por encima otra mas con porque igual aun hasta ahora despues tampoco como eso justo')
const pronombres=grupo('yo me mi mis conmigo estoy ando siento soy tengo ayer mañana hoy anoche quiero quisiera necesito fui voy tuve estaba andaba acabo')
const tareas=grupo('calcula resuelve demuestra simula ejecuta traduce cuenta invierte enumera convierte compara define conjuga corrige multiplica divide suma resta ordena mide verifica repite recita busca desarrolla implementa comprueba investiga prueba clasifica genera escribe imprime programa enseña enseñame explica explicame analiza')
const confidencial=/(?:^| )(?:esto es privado|sin registro|fuera del registro|solo escucha(?:me)?|no (?:me )?(?:registres|analices|aprendas|memorices|recuerdes|almacenes)|pausa el aprendizaje|reanuda el aprendizaje)(?: |$)/u
const olvidar=/^(?:olvida|borra|descarta|elimina|quita) (?:todo|la (?:conversacion|historia)|el (?:tema|hilo|relato|contexto)|lo que te (?:dije|conte)|mis (?:datos|asociaciones)|mi (?:nombre|historia))/u
const control=/^(?:guarda|guardar|memoriza|aprende|asocia|anota|recuerda que|registr[ao]|cuando (?:te )?diga|si te digo|ensena|conserva|mi nombre es|llamame|dime mi|ver conexiones|que (?:aprendiste|has aprendido|sabes de mi)|deshaz|hablaba del principio|que (?:eres|es franky)|quien (?:eres|te (?:creo|programo|hizo)|es tu (?:capitan|creador))|como (?:te llamas|me llamo)|que puedes hacer|como funcionas|en (?:mi |nuestro |nuestra )?\w+ .{1,52} (?:significa|quiere decir|es ))(?: |$)/u
const protegido=/(?:^| )(?:agente|capitan|creador|autor|milthon|opencode|aprendizaje|perfil|privacidad|memoria persistente|laboratorio|habilidades|terminal|programacion|algoritmo|vocabulario personal|flow|loto|hipotesis|traduccion|proposito|mision|protocolo|contradice|contradiccion|contraejemplo|proposicion|kilometros|metros|cantidad|numeros|ecuacion|formula|porcentaje|kilogramos|cifras|sustantivo|ortografia)(?: |$)/u

function permisoPreguntas(a){
 const {hay,p}=a
 if(!hay('pregunta preguntas preguntame preguntar preguntarme preguntes cuestion interrogar'))return false
 if(hay('no sin nada deja tampoco basta dejes pares parar evita cero'))return false
 // Sólo la persona que solicita la pregunta modifica el permiso. Una
 // referencia a las preguntas de alguien más no reabre la conversación.
 return hay('hazme preguntame puedes vuelve adelante hazmelas quieras dispara retomemos retoma')||
   p[0]==='pregunta'||hay('ya ahora')&&hay('si vale venga')
}
function preferencias(a,m){
 const {hay}=a
 const niega=hay('no nada menos sin basta tampoco dejes evita pares deja prohibido ahorrate paremos cero abruman abrumas abruma agobian agobia cansan sobran agota')
 const permiso=permisoPreguntas(a)||hay('puedes si adelante vuelve hazme preguntame vale quiero prefiero')&&!hay('gusta gustan divierten tipo clase')
 const salida=[]
 if(hay('pregunta preguntas preguntes preguntarme preguntar preguntaras preguntando interrogatorio preguntame cuestiones cuestionario interrogar interrogues')&&(niega||permiso)){
  m.preguntas=!niega
  salida.push(niega?'dejo las preguntas de lado':'ya puedo volver a preguntar')
 }
 if(hay('consejo consejos aconsejes soluciones instrucciones escuchar escuchame desahogar desahogarme acompaña acompañame escuches lee escucha opinar leeme opina opinas ayudame sugieres recomiendas haria harias')){
  const activa=niega&&hay('consejo consejos soluciones instrucciones aconsejes arreglo arregles resolver opines')||
    hay('desahogarme acompañame leeme escuches escuchame')&&!hay('dejes')
  if(activa||m.escucha&&(permiso||hay('opina opinas ayudame sugieres recomiendas harias consejos'))){
   m.escucha=activa
   if(activa)salida.push('te escucho sin darte consejos')
  }
 }
 if(hay('repitas repitiendo repetir parafrasees resumas eco repites')&&niega){
  m.sinEco=true
  salida.push('voy a evitar repetir tus palabras')
 }
 if(hay('breve corto corta conciso resumido cortito resumelo cortas breves largos largas extiendas alargues rollo parrafos')){
  if(hay('responde habla contestame se hazlo mas dame menos escribe hablame respuestas extiendas alargues rollo')){
   m.corto=!(hay('largo largas largos')&&!niega)
   salida.push(m.corto?'seré breve':'me explayo un poco más')
  }
 }
 if(hay('natural formal informal casual compa amigo colega robot robotico normal tecnico')&&hay('habla hablame suenas pareces tratame responde contestame seas sonar')){
  m.informal=hay('formal')?niega:true
  salida.push(m.informal?'le bajo a la formalidad':'usaré un tono más formal')
 }
 return salida.length?cap23(salida.join(' y '))+'.':''
}

function determinar(q,n,a,d,s){
 const {p,hay}=a,ult=s.at(-1),corta=p.length<=9
 const pregunta=/[?¿]/u.test(q)
 // Turnos dirigidos al interlocutor. La reciprocidad puede coexistir con
 // una noticia o una emoción que también requiere respuesta.
 if(corta&&hay('te')&&hay('llamas')&&pregunta)return 'nombre'
 if(p.length<=6&&hay('cuentas novedades nuevo')&&hay('que tu')&&(!hay('nuevo')||hay('de hay'))&&
  !hay('cuantas cuanto como quien por donde sabes significa cuenta'))return 'bienestar'
 if((hay('como tal')&&hay('estas vas andas encuentras fue va')||hay('que')&&hay('haces hiciste')&&p.length<=4)&&
   !hay('mi me nosotros lo eso antes dijiste')&&(corta||hay('hola saludos'))||
    corta&&hay('bien')&&hay('todo todos')&&p.length<4&&pregunta)return 'bienestar'
 if(corta&&hay('saludar saludarte saludando')&&!hay('quiero puedo como'))return 'saludo'
 if(hay('tu ti vos')&&pregunta&&p.at(-2)==='y'&&corta)return 'reciproco'
 if(hay('sientes sueñas solo emociones temes miedo tristeza sentimientos alegrarte entristece pena verguenza')&&hay('te tu ti tienes eres has puedes')&&pregunta&&!hay('significa crees mi mis me'))return 'vida'
 if(hay('platica habla conversa charla platicar conversar charlar')&&hay('conmigo rato ganas')&&!hay('de sobre porque siempre gusta nunca'))return 'iniciativa'
 if(hay('tema')&&hay('algun propon propones recomiendas sugieres sacar')||hay('tu vos')&&hay('quieras elijas decidas prefieras')&&corta)return 'iniciativa'
 if(ult?.eleccion&&corta&&hay('sigue continua arranca empieza cuentame desarrolla amplia mas')&&!hay('otra otro uno pregunta'))return 'razon'
 if(!pregunta&&!a.malo&&hay('no')&&hay('se seguro segura decidido queda')&&hay('si deberia decidir elegir ir')&&!hay('bien nadie'))return 'duda'
 if(!pregunta&&hay('problema dilema obstaculo frena complica complicado dificil cosa malo peor')&&hay('es que pero solo')&&ult)return 'limite'
 if(ult&&hay('entiendes escuchas entendiendo escuchando sigues')&&hay('no nunca tampoco')&&hay('me'))return 'desacuerdo'
 if(ult&&hay('opinaste opinas sugerencias sugerencia consejos')&&hay('sin no nada'))return 'preferencia'
 if(ult&&hay('y')&&hay('ti tu vos')&&corta&&p.length<=3)return 'reciproco'
 if(hay('chiste broma sarcasmo ironia sarcastico sarcastica bromeaba bromeando')&&!hay('cuentame cuenta dime haz escribe'))return 'broma'
 if(hay('perdon equivoco corrijo quise corrigo enmienda rectifico')&&ult&&!pregunta)return 'rectifica'
 if(ult&&hay('pedi pedido solicite pedir')&&hay('te')&&hay('antes acabo que')&&pregunta)return 'peticion'
 if(ult&&hay('da duele dolio pesa preocupa asusta deseo quiero inquieta miedo cuesta siento')&&hay('me mia mi yo')&&pregunta&&hay('que recuerdas crees cual'))return 'lectura'
 if(hay('aconsejas harias sugieres opina aconsejarias recomendarias recomiendas'))return hay('opina')?'opinion':'idea'
 if(ult&&hay('crees piensas')&&hay('conviene deberia buena mala idea opinas'))return 'opinion'
 if(hay('cuente contar contarte cuento escucha escuchas platicarte')&&corta&&!hay('que ayer hoy mañana estaba llama llamaba tengo')&&hay('te puedo quieres escuchas')&&!hay('chiste historia escribe'))return 'abre'
 if(hay('hablar platicar conversar charlar')&&hay('ganas rato contigo poco')&&!hay('sobre'))return 'iniciativa'
 if(hay('tema cosa')&&hay('cambiar cambiemos cambio cambiando otra otro pasemos'))return 'cambio'
 if(hay('hablemos platiquemos conversemos')&&hay('algo')&&corta)return 'iniciativa'
 if(hay('preguntas preguntar preguntes preguntando interrogatorio repitas soluciones extiendas consejos escuches desahogarme')&&hay('no sin menos solo nada'))return 'preferencia'
 if(hay('entendiste captaste entendiendo captando malinterpretaste entendio refiero refieria quise')&&
    hay('me decir que no bien lo entonces era')&&ult&&!hay('significa palabra numero'))return 'lectura'
 if(hay('dijiste dijeras preguntaste sugeriste acabas acababas proponias propusiste recomendaste')&&ult&&
  hay('que cual eso antes tu me dijiste proponias recomendaste'))return 'propia'
 if(hay('recuerdas acuerdas recuerdame hablamos platicamos mencione contamos conte retomemos volvamos respondi resumi resumen retomando volviendo retomamos ubicas')&&(ult||hay('mi mis yo')))return 'memoria'
 if(hay('tema platicar conversar charla charlar hablar empieces empieza empiezas pregunta preguntame hablame sorprende sorpréndeme sacame platiquemos conversemos hablemos')&&
   (hay('inicia empieza empiezas elige saca sacar escoge empezar proponga propone platicar conversar charlar platiquemos conversemos cuentame ganas contigo tema preguntas hablemos aburrido aburro sorprendeme')||
    (pregunta&&hay('tu que gustaria quieres')))&&!hay('sobre de acerca'))return 'iniciativa'
 if(hay('hablar conversar platicar charlar tema')&&hay('tu quieras quieres gusta elegir empezarias proponer eliges')&&!hay('conmigo contigo siempre nunca'))return 'iniciativa'
 if(ult&&corta&&hay('empieza comienza arranca sorprendeme sigue continua otra otro elige propon escoge')&&
    !hay('se vez mal con me hago'))return hay('sigue continua empieza comienza')&&ult.marco?'razon':'iniciativa'
 if(ult&&corta&&hay('primera segunda primero segundo ultima ambas dos ninguno ninguna ultimo')&&!hay('vez paso semana dias'))return 'opcion'
 if(ult&&corta&&hay('tu ti vos contigo')&&(p.length<=4||hay('gusta piensas eliges opinas elegirias quedas prefieres'))&&!hay('nombre creador autor'))return 'reciproco'
 if(ult&&corta&&hay('por porque explicas')&&hay('que eso dices piensas crees')&&!hay('fin suerte ahora')&&(pregunta||p[0]==='por'||p[0]==='porque'))return 'razon'
 if(hay('conmigo mejorar cambiarias mejorarias parezco')&&hay('crees notas sientes gusta mejorar cambiarias opinas parezco')&&pregunta&&!hay('deberia como'))return 'interaccion'
 if(pregunta&&hay('piensas sientes emociones amigos real favorito favorita gustaria prefieres gustas gusta')&&hay('tu te realmente tienes eres cual'))return 'personal'
 if(hay('ayudame ideas sugerencias sugieres recomiendas consejo aconsejas hago harias aconsejarias')&&!hay('no sin'))return 'idea'
 if(hay('opinas opinion pensas ves parece opinarias piensas opina punto')&&(ult||p.length>3)&&(pregunta||hay('opina opinas piensas tu dime')))return 'opinion'
 if(hay('cambiando cambiemos pasemos otro hablemos cambiamos')&&hay('tema cosa hablemos cambiemos'))return 'cambio'
 if(hay('broma sarcasmo ironia bromeando bromeaba chiste')&&!hay('cuentame cuenta dime haz escribe'))return 'broma'
 if(a.ironia)return 'broma'
 if(a.risa&&hay('gusta prefiero encanta disfruto divierte'))return 'broma'
 if(a.malo)return 'animo'
 if(a.bueno)return 'alegria'
 if(d.tipo==='animo'&&d.confianza>.58)return 'animo'
 if(!pregunta&&hay('quiero quisiera planeo espero pienso necesito prefiero gustaria encantaria'))return 'relato'
 if(d.tipo==='agradece'&&d.confianza>.6)return 'agradece'
 if(a.personal&&p.length>3&&!pregunta&&!hay('gracias adios luego bye chao'))return 'relato'
 if(d.tipo==='acuerdo')return 'acepta'
 if(d.tipo==='despedida'&&hay('mañana ayer despues playa otra ciudad vacaciones viaje'))return 'relato'
 return d.tipo
}

const respuestaSegura=grupo('esquema registro enlace concepto anterior rechazo11 red11 dato23 dato24 afirmacion24 fuente24 recordar24 habito24 olvido24 guardar24 cantidad24 asociaciones privacidad24 definicion24')
const consultaEspecial=grupo('cuanto cuanta cuantos cuantas vale resultado total cuesta queda quedan falta faltan euros pesos tengoque equivale multiplicar contiene tienen equivalen entran guardan pesa mide inventario primero ultimo cantidad motivos motivo razon evidencia aprendi guardar guardaste acuerdo costumbre ayuda sirve suelo')
export function crearConversacion73(perfil,guardar,{estado,ejemplos}={}){
 const temporal={}
 estado??=()=>temporal
 const hilo=crearHiloCharla73()
 const lengua=crearSentido73(perfil,guardar,{estado,ejemplos})
 const historia=[]
 let via='auto',modo,proposito,diagnostico,acciones
 function reset(){
  historia.length=0
  modo={preguntas:true,escucha:false,corto:false,informal:false,sinEco:false,nombre:''}
  proposito={meta:'',costo:'',evita:''}
  diagnostico=null
  acciones=null
  hilo.reset()
  lengua.reset()
 }
 reset()
 function turno(q,pausa=false,{ruta='',original='',escucha=false}={}){
  const n=normal23(q)
  if(pausa||!q||q.length>1200||/[\p{Cc}\p{Cf}]/u.test(q)||sinRegistro45(q)||reservado24(q)||confidencial.test(n)||olvidar.test(n)||
    /^\/(?:salir|nuevo|reiniciar-temas|pausa|reanuda|loto|olvida\w*|borrar\w*|contexto45 borrar|escena borrar)\b/u.test(q)){
   reset()
   // La escucha puede acompañar un único turno, sin historial, sin citas,
   // sugerencias, preguntas ni escrituras. Una pausa explícita tiene prioridad.
   if(escucha&&via!=='clasico'&&q&&q.length<=600&&!q.startsWith('/')&&
      !/[?¿\p{Cc}\p{Cf}]/u.test(q)&&!reservado24(q)&&!sinRegistro45(q)&&!confidencial.test(n)&&
      !olvidar.test(n)&&!control.test(n)&&!protegido.test(n)&&['escucha23','escucha24','animo23','relato23','superior','especialidad'].includes(ruta)){
    const a=leerAfecto73(q)
    if(a.hay('gracias agradezco')&&!a.ironia&&!a.hay('dijo dio das dicen dieron pone puso como genio sarcasmo'))return 'Gracias a ti por contármelo.'
    if((a.malo||a.bueno||matiz73(q))&&!a.ironia){
     const modo={preguntas:false,escucha:true,corto:true,sinEco:true}
     const turno={q,a,modo,persona:false,historia:[],h:{},tipo:a.malo?'animo':'alegria'}
     return acompanar73(turno)??intervencion73(turno)
    }
   }
   return null
  }
  if(q==='/charla estado')return JSON.stringify({modo:via,turnos:historia.length,ultimo:diagnostico})
  if(q.startsWith('/charla')&&/^\/charla(?: |$)/u.test(q)){
   const v=q.split(/\s+/)[1]
   if(!['auto','libre','clasico'].includes(v))return 'Usa /charla auto, /charla libre, /charla clasico o /charla estado.'
   reset();via=v
   return 'Conversación en modo '+v+'.'
  }
  if(via==='clasico')return null
  if(q.startsWith('/')){lengua.reset();return null}
  if(respuestaSegura.has(ruta)||ruta.endsWith('24')&&!['escucha24','gusto24'].includes(ruta)||ruta.endsWith('11'))return null
  const ultimo=historia.at(-1)
  const c=acento73(q,historia)
  const {hay,p}=c
  const renueva=permisoPreguntas(c)
  const postura=!renueva&&pideOpinion73(q,c,ultimo)
  const juego=pideJuego73(q,c,ultimo,historia)
  const rasgo=clasificarRelato73(q,c,ultimo)
  const pideEscucha=hay('escuches escuchara oyera oiga escuche leas escuchen oigan')&&hay('necesito quiero gustaria queria pido basta')&&hay('solo solamente nomas alguien me')&&!hay('nunca no tampoco nadie')
  if(pideEscucha){rasgo.prefiere=true;rasgo.consejo=true}
  const fin=cierre73(q,historia)
  rasgo.cierra=fin.cerrar
  const eventoPropio=!ultimo&&p.length>=5&&!/[¿?]/u.test(q)&&!tareas.has(p[0])&&
   !hay('dime explica imagina ejemplo resuelve traduce trabajo ejercicios oracion conjuga comprueba prueba condicion supongamos escenario')&&
   sucesos73(q).length>0
  const vivido=!/[¿?]/u.test(q)&&(narrable73(c,ultimo)||eventoPropio)
  const emocional=matiz73(q)
  const coloquial=(rasgo.social||vivido||emocional)&&!hay('plural singular sujeto objeto imperativo participio infinitivo adjetivo pronombre pronombres conjuga conjugar verbo oracion sintaxis articulo traducir ordena calcula formula condicion premisa supongamos debo ejemplos experimento afirmacion evidencia estrategia informacion inventario capacidad tarea opciones diferencias certeza problema inventa')
  if(!ruta&&/^me llamo [\p{L}'-]+$/iu.test(n))modo.nombre=cap23(n.split(' ').at(-1))
  const directo=n.startsWith('me llamo ')&&p.length>4&&hay('y pero aunque')
  const nombre=directo?q.match(/\bme llamo +([\p{L}'-]+)/iu)?.[1]:''
  if(nombre)modo.nombre=nombre
  modo.nombre||=estado()?.nick||perfil.dialogo23?.find(t=>t.tipo==='nombre')?.v||''
  if(hay('wey we bro neta compa chale guey jaja onda xD xd'))modo.informal=true
  // Separar el marcador discursivo del concepto protegido «propósito».
  const contenido=/^a prop[oó]sito\s*[,;:]/iu.test(q)?n.replace(/^a proposito /u,''):n
  if(protegido.test(contenido)||control.test(n)&&!hay('significa significaba')||!directo&&!postura&&!juego&&/^(?:hola )?(?:soy |me llamo |me dicen |dime |mi nombre |me puedes llamar )/u.test(n)&&p.length<6||
     /(?:^| )(?:es un|es una|significa|se refiere a|quiere decir|definicion de|define|ejemplos de|cuando digo|llamo a)(?: |$)/u.test(n)&&!hay('cuando metafora metaforico metaforicamente')&&!(coloquial&&p.length>=9&&hay('nombre llamo llama mi me'))||
     /^(?:borra|deshaz|olvida) /u.test(n))return null
  if(/(?:\d\s*[-+×=÷*/]|\d\s*%|->|=>|→|[{}[\]]|^\/)/u.test(q)||/^(?:si |supongamos |segun |cuantos |cuantas |hay |ejemplos |asocia |estudia |en el cuento |en la historia |en el relato |en la escena )/u.test(n)&&!hay('yo mi me siento')&&!postura&&!juego&&!(vivido&&(p[0]==='hay'||/^sí\b|^sí[, ]/iu.test(q))))return null
  const d=acto73(q,ultimo?.acto)
  let tipo=determinar(q,n,c,d,historia)
  if(emocional&&tipo==='vida'&&!hay('tu ti usted'))tipo='animo'
  if(ultimo&&p[0]==='y'&&p.length<=3&&hay('yo tu'))tipo='reciproco'
  if(ruta==='bienestar23')tipo='bienestar'
  if(coloquial&&!/[¿?]/u.test(q)&&p.length>=6&&!hay('corrijo mal perdon no sino decir referia equivocaste equivocado malentendido error opinas opina harias recomiendas sugieres haria aconsejas piensas cuentame eliges crees')&&['tarea','otro','rectifica','opinion','acuerdo','rechazo','identidad','idea','memoria'].includes(tipo))tipo='relato'
  if(rasgo.cierra)tipo='despedida'
  else if(tipo==='despedida'||tipo==='agradece'&&p.length>3&&!hay('gracias agradezco agradecido agradecida agradezco'))tipo='relato'
  if(vivido&&rasgo.retoma&&p.length>=7&&!hay('recuerdas recuerdame resumen acuerdas dime'))tipo='relato'
  if(tipo==='retoma'&&coloquial&&!rasgo.retoma&&!hay('hablamos acuerdas recuerdas sigamos antes anterior volver volvamos'))tipo='relato'
  if(ruta==='opinar23'&&hay('digo escribo respondo contesto')&&hay('le les'))return null
  if(ruta==='escucha23'&&!postura&&!juego&&hay('hablar platicar contar contarte escucha escuchar')&&!hay('consejo consejos'))return null
  if(ultimo&&hay('mi mis')&&hay('nombre llama llamaba apodo donde quien')&&/[?¿]/u.test(q)&&!hay('crees parece opinas gusta tal'))tipo='memoria'
  const presentaNombre=vivido&&hay('le les')&&hay('decimos apodamos dice bautizamos llamamos dicen llaman')&&!hay('que como por decir no si nunca')
  if(presentaNombre)tipo='relato'
  const memoria=tipo==='memoria'||tipo==='retoma'||ultimo&&p[0]==='y'&&hay('mi mis')&&p.length<6||hay('mi mis')&&/[?¿]/u.test(q)&&!hay('opinas tal gusto crees')&&hay('llama llamaba donde quien tengo nombre color gusta soy')
  const pide=/[?¿]/u.test(q)
  const apodo=pide&&!modo.sinEco&&!juego&&(!postura||hay('decimos nombre llamamos apodo como'))?consultaApodo73(q,historia):null
  const aparte=pide&&!memoria&&!juego&&!postura&&!p.some(k=>consultaEspecial.has(k))?aparte73(q,c,historia,modo):null
  const interpelacion=!!aparte||!!apodo||emocional||renueva||postura||juego||rasgo.prefiere||rasgo.cierra||['nombre','bienestar','personal','preferencia','interaccion','reciproco','lectura','vida','peticion','abre','iniciativa','propia'].includes(tipo)
  const especializada=p.some(k=>consultaEspecial.has(k))&&pide
  if(via==='auto'){
   // Preservar una respuesta concreta de la escena, el plan o un vínculo.
   if(ruta==='escena'&&(!interpelacion&&pide&&
     !/^(?:No (?:lo |tengo)|Me falta|Falta |Necesito )/u.test(original)||original.includes('\n')&&/^\d+\. /mu.test(original)&&!c.malo&&!c.bueno||
     !pide&&/^(?:Según me dices, |Entiendo\. Relacionas )/u.test(original)))return null
   if(!interpelacion&&!coloquial&&(ruta==='superior'||ruta==='especialidad'||ruta==='criterio'&&!(ultimo&&hay('quiero deseo gustaria')&&hay('no nunca ya tampoco')))&&
      !['razon','opinion','personal'].includes(tipo)&&!memoria&&!hay('desahogarme escuches consejos'))return null
   if(!interpelacion&&['relato','escena'].includes(ruta)&&pide&&
      !(memoria&&ultimo||['opinion','idea','personal'].includes(tipo)||/^(?:No (?:lo |tengo)|Me falta|Falta |Necesito )/u.test(original)))return null
   if(pide&&especializada&&!interpelacion&&!['opinion','idea','memoria'].includes(tipo))return null
   if(hay('cuando siempre')&&hay('suelo ayuda sirve acostumbro funciona')||hay('hipotesis habitual asociaciones motivos habito costumbre regla contiene equivalencia')||
     hay('porque ayuda sirve solia')&&hay('ayudo sirvio')&&!ultimo&&!c.risa)return null
   if(!postura&&!juego&&/^(?:cada |tengo (?:un[ao]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|[0-9]+) |por cada )/u.test(n)&&!c.malo&&!ultimo&&d.tipo!=='alegria'&&!(vivido&&p.length>7&&!hay('llama llamo nombre tengoque')))return null
  }
  const tecnico=tareas.has(n.split(' ')[0])&&!['propia','memoria','razon'].includes(tipo)
  if(tecnico&&!juego&&!postura||!interpelacion&&!coloquial&&!memoria&&!hay('mi mis')&&tipo!=='limite'&&d.tipo==='tarea'&&d.confianza>.72&&!['preferencia','interaccion','reciproco','lectura','vida','peticion','abre'].includes(tipo)&&!c.malo&&!c.bueno)return null
  let guardar=preferencias(c,modo)
  if(rasgo.pregunta)modo.preguntas=false
  // Una petición de estilo no inicia por sí sola el modo privado de escucha.
  // turno() ya ha cedido si existían una pausa o una escucha previas.
  if(rasgo.pregunta||renueva){
   const sesion=estado()
   const soloEstilo=ruta==='escucha23'&&rasgo.pregunta&&!rasgo.consejo&&p.length<7&&
    !hay('escucha escuches escuchame privado hablar desahogarme aprender aprendas guardar guardes recuerdes acordar anotes anotar')
   for(const previo of [sesion?.hilo23,sesion?.sesion24])if(previo){
    previo.preguntas=renueva
    if(soloEstilo)previo.escucha=false
   }
  }
  if(rasgo.consejo)modo.escucha=true
  if(!guardar&&rasgo.prefiere&&(rasgo.pregunta||rasgo.consejo))guardar=rasgo.pregunta?'Claro, te leo sin hacerte preguntas.':'Te escucho. Puedes contármelo como te salga.'
  const aviso=guardar&&!rasgo.cierra&&(renueva||!c.malo&&!c.bueno||p.length<10||rasgo.prefiere)&&(!postura||rasgo.prefiere)
  const intencion=aviso?'preferencia':tipo
  const uso=!aviso&&!apodo&&!rasgo.cierra&&!['propia','memoria'].includes(tipo)?lengua.turno(q,ultimo?.q||''):null
  const seRefiere=referente73(q,historia)
  let trama=null
  function responder(t,origen,x={}){
   if(!t||typeof t!=='string')return null
   let r=t.trim()
   if(!modo.preguntas&&r.includes('?'))r=r.replace(/¿[^?]*\?/gu,'').trim()||'Me queda una duda. La dejo pendiente.'
   if(!r)return null
   if(modo.corto&&r.length>148)r=fin23(literal73(r.split(/(?<=[.!?])\s+/u)[0],140))
   const item={q,r,acto:d.tipo,tipo:intencion,origen,u:huellaTurno73(q),v:huellaTurno73(r),a:c,marco:x.marco,h:{tema:x.h?.tema},eleccion:x.eleccion,
    persona:!!x.persona,relato:trama?.escena,escena:x.escena,postura:x.postura,juego:x.juego,afecto:x.afecto}
   historia.push(item)
   if(historia.length>16)historia.shift()
   diagnostico={acto:d.tipo,confianzaActo:+d.confianza.toFixed(3),decision:intencion,origen,
    antecedente:seRefiere?.pista?{hace:seRefiere.edad+1,voz:seRefiere.origen==='q'?'persona':'FRANKY'}:null}
   return r
  }
  if(aviso){
   if(renueva){modo.preguntas=true;modo.escucha=false}
   if(p.length>9&&!hay('preguntas preguntes consejos asesorar breve contestame repitas respondas')){
    const contexto={q,a:c,tipo,ultimo,historia,modo,persona:true,marco:ultimo?.marco}
    const voz=acompanar73(contexto)
    if(voz){contexto.h=hilo.turno(q,'relato');return responder(voz,'afecto',contexto)}
   }
   return responder(guardar,'preferencias',{afecto:ultimo?.afecto,marco:ultimo?.marco})
  }
  if(uso){
   if(uso.significado&&['aplicar','aprender','rectificar'].includes(uso.tipo)){
    acciones={significado:uso.significado,termino:uso.termino,uso:uso.parafrasis||uso.significado}
    if(uso.tipo==='aplicar'&&uso.parafrasis&&!/[?¿]/u.test(q)){
     const alcance=q.match(/\bpara (?!que\b)([^!?.]{3,88})/iu)?.[1]
     const fin=alcance&&!uso.parafrasis.includes(alcance)?' para '+literal73(alcance):''
     return responder('Quieres '+uso.parafrasis+fin+'.'+(uso.pistas?.length?' Lo entendí por '+uso.pistas.map(cita).join(' y ')+'.':''),'significado')
    }
   }
   if(uso.tipo==='olvidar')acciones=null
   return responder(uso.respuesta,'significado')
  }
  // Las intervenciones comparten la misma memoria y respetan los límites
  // ya expresados. Una invitación a jugar o a elegir precede a la ruta de tarea.
  const interactua={q,a:c,tipo,eventoPropio,ultimo,historia,modo,ancla:seRefiere,marco:marco73(q,ultimo?.marco)||ultimo?.marco,h:{},
   persona:!pide&&p.length>3,solicitaConsejo:tipo==='idea'&&pide}
  const actuar=r=>{
   if(!r)return null
   if(!pide)interactua.h=hilo.turno(q,tipo==='rectifica'?'relato':tipo)
   return responder(r,interactua.juego?'imaginación':interactua.postura?'postura':'afecto',interactua)
  }
  if(rasgo.cierra)return responder(despedidaPersonal73(interactua,intervencion73({...interactua,tipo:'despedida'})),'despedida')
  if(apodo)return responder(apodo,'apodo')
  if(aparte)return responder(aparte,'reflexión',interactua)
  if(juego&&!modo.escucha&&!modo.sinEco&&pideNombre73(c,ultimo)){
   const juegoDeNombre=imaginarCharla73(interactua)
   if(juegoDeNombre)return actuar(juegoDeNombre)
  }
  if(ultimo&&p.length<=5&&hay('como que decir explicas')&&hay('asi quieres refieres eso')&&pide&&modo.escucha){
   return responder('Quería decir que puedes hablar de lo que te pasa sin que yo intente darte una solución.','aclaración')
  }
  if(pide&&postura&&!modo.escucha&&!['nombre','memoria','propia','peticion'].includes(tipo)){
   const posicion=opinar73(interactua)
   if(posicion)return actuar(posicion)
  }
  const reserva=memoria&&!postura&&!juego||['propia','peticion','lectura','interaccion','desacuerdo','nombre','vida','bienestar','abre'].includes(tipo)
  // La memoria del relato también se actualiza cuando gana otra voz.
  const narracion=vivido&&!memoria&&!reserva&&!postura&&!juego&&!rasgo.prefiere&&
   !hay('llamo llama llamaba nombre adopte bautice puse deseo quiero necesito preocupa preferiria planeo cuesta temo limite entiendes entiendas corrijo prefiero intento equivocaste deseo intento')&&
   !['cambio','lectura','saludo','intencion','iniciativa','desacuerdo','opcion'].includes(tipo)
  if(narracion||presentaNombre&&!rasgo.prefiere)trama=compartir73(interactua)
  const nueva=trama?.elegida
  const contestarRelato=()=>{
   interactua.h=hilo.turno(q,'relato')
   return responder(nueva.texto,'relato personal',interactua)
  }
  if(!reserva){
   if(nueva&&!emocional&&nueva.valor>=1.38&&!modo.escucha)return contestarRelato()
   const finalidad=!pide?extraerMeta73(q):{}
   const acompana=(modo.escucha||!finalidad.costo&&!finalidad.evita)&&(emocional||c.risa&&!pide&&!ultimo?.juego&&p.length>=5||modo.escucha||ultimo?.afecto&&pide)&&acompanar73(interactua)
   if(acompana)return actuar(acompana)
   const juegoLibre=juego&&imaginarCharla73(interactua)
   if(juegoLibre)return actuar(juegoLibre)
   if(postura&&!modo.escucha){
    const posicion=opinar73(interactua)
    if(posicion)return actuar(posicion)
   }
   const afecto=!finalidad.costo&&!finalidad.evita&&!hay('bautice llamo llama llamaba')&&acompanar73(interactua)
   if(afecto)return actuar(afecto)
   if(nueva&&nueva.valor>=1.1&&!emocional)return contestarRelato()
  }
  const social=sociales.has(d.tipo)&&d.confianza>=.38
  const personal=(coloquial||tipo==='relato'||p.some(x=>pronombres.has(x)))&&!hay('cuanto cuantos cuanta cuantas calcula tengoque')
  const continuacion=ultimo&&(sigue.has(p[0])||p.length<=4||seRefiere?.pista||modo.escucha)
  const especial=['nombre','bienestar','duda','limite','interaccion','reciproco','propia','lectura','opcion','cambio','iniciativa','personal','vida','peticion','abre'].includes(tipo)
  const esPregunta=/[?¿]/u.test(q)||['como','donde','quien','cual','cuando','cuanto'].includes(p[0])
  if(!ultimo&&tipo==='memoria'&&!coloquial)return null
  if((tipo==='saludo'||tipo==='agradece'||tipo==='despedida')&&!ultimo&&p.length>9)return null
  if(esPregunta&&!memoria&&!especial&&!['opinion','idea','razon','saludo','escucha','retoma'].includes(tipo)&&!continuacion&&via!=='libre')return null
  if(!ultimo&&!personal&&!c.malo&&!c.bueno&&!especial&&!social&&!c.risa&&via!=='libre')return null
  if(!ultimo&&['tarea','otro','rectifica','seguimiento','acuerdo','retoma','rechazo'].includes(d.tipo)&&!especial&&!c.malo&&!c.bueno&&!personal&&via!=='libre')return null
  if(tipo==='tarea'&&!memoria&&!especial&&!personal&&!continuacion||!ultimo&&esPregunta&&tipo==='idea'&&!personal&&!hay('consejo consejos'))return null
  if(d.tipo==='identidad'&&!especial&&!continuacion&&!coloquial)return null
  const anterior=historia.filter(x=>x.persona).at(-1)
  const nombreActual=modo.nombre
  if(nombreActual&&esPregunta&&hay('yo mi me')&&(hay('llamo llamaba')&&hay('me')||p.at(-1)==='nombre'&&p.at(-2)==='mi'))return responder('Te llamas '+nombreActual+'.','nombre')
  if(tipo==='nombre')return responder('Soy FRANKY.','nombre')
  if(tipo==='bienestar'){
   if(hay('cuentas novedades nuevo')&&p.length<7){
    const t=anterior?.relato?.temas?.find(t=>t.persona)??anterior?.relato?.temas?.[0]
    const detalle=t&&!modo.sinEco?' Me quedé con curiosidad por lo '+(t.texto.startsWith('el ')?'del '+t.texto.slice(3):'de '+t.texto)+'.':''
    return responder((modo.informal?'Aquí ando, con ganas de echar plática.':'Aquí estoy, disfrutando de la charla.')+(detalle||(!modo.preguntas?'':' ¿Qué tal va tu día?')),'bienestar')
   }
   const vivencia=hay('hiciste haces fue')
   const detalle=anterior&&!modo.sinEco?' Me quedé pensando en '+cita(anterior.a.frase)+'.':ultimo?.r.includes('?')?'':' ¿Y tú cómo vas?'
   return responder((vivencia?'Mi día aquí empieza cuando me escribes.':modo.informal?'Aquí ando, con ganas de platicar.':'Aquí estoy, a gusto charlando contigo.')+detalle,'bienestar')
  }
  if(tipo==='vida'){
   const algo=hay('solo sola')?'la soledad':hay('miedo asusta')?'el miedo':hay('sueñas')?'los sueños':hay('pena verguenza')?'la vergüenza':'las emociones'
   return responder('No vivo '+algo+' como tú. Puedo hablar de lo que se siente por lo que me cuentas.'+(modo.preguntas?' ¿Lo preguntas por algo que te está pasando?':''),'experiencia')
  }
  if(ultimo?.tipo==='vida'&&hay('yo mi me si')){
   return responder('Ah, estabas hablando de ti. Te escucho.'+(modo.preguntas?' ¿Desde cuándo te sientes así?':''),'reciprocidad',{persona:true})
  }
  if(tipo==='abre')return responder(modo.informal?'Va, te leo.':'Claro, cuéntame.','invitación')
  if(tipo==='peticion'){
   const f=historia.filter(f=>f.origen==='preferencias'||f.origen==='significado').at(-1)??ultimo
   return responder('Me pediste '+cita(f.q)+'.','preferencias')
  }
  if(tipo==='propia'){
   const dato=historia.filter(v=>v.r.includes('?')||!hay('preguntaste')).at(-1)
   if(dato)return responder('Te '+(hay('preguntaste')?'pregunté ':'dije ')+cita(dato.r)+'.','voz propia')
  }
  if(tipo==='lectura'&&ultimo){
   if(acciones&&!anterior)return responder('Entendí que quieres '+acciones.uso+'. Usaste '+cita(acciones.termino)+' en el sentido de '+cita(acciones.significado)+'.','interpretación')
   const base=seRefiere?.pista&&seRefiere.h.persona?seRefiere.h:anterior
   if(proposito.meta||proposito.costo||proposito.evita)return responder('Entendí que '+[proposito.meta&&'quieres '+proposito.meta,proposito.costo&&'te preocupa '+proposito.costo,proposito.evita&&'no quieres '+proposito.evita].filter(Boolean).join(' y ')+'.','intención')
   if(base)return responder('Lo que entendí de '+cita(base.a.frase)+' es que '+(base.a.malo?'eso te pesa':base.a.bueno?'te ilusiona':'querías contarme lo que pasó')+'.','interpretación')
  }
  if(tipo==='razon'&&ultimo&&['intención','interpretación','interacción','significado'].includes(ultimo.origen)){
   const fuente=historia.filter(v=>v.persona||v.origen==='significado').at(-1)
   return responder(fuente?'Me basé en lo que dijiste antes, '+cita(fuente.q)+'.':'Es una impresión mía. Aún sé muy poco de ti.','justificación')
  }
  if(tipo==='desacuerdo'){
   const anterior=historia.filter(x=>x.persona).at(-1)
   const reparo=anterior&&!modo.sinEco?' Me quedé con '+cita(anterior.a.frase)+' y puede que lo importante fuera otra cosa.':' Me adelanté a interpretar lo que querías contarme.'
   return responder('Me perdí en lo que querías decir.'+reparo+(modo.preguntas&&!modo.escucha?' ¿Qué pasé por alto?':''),'revisión')
  }
  if(tipo==='interaccion'){
   const aspecto=ultimo?.r.includes('?')?'dar espacio para que acabes la idea antes de preguntar':'retomar algo que me dijiste sin pedirte que lo cuentes de nuevo'
   const gesto=hay('mejorar cambiarias mejorarias cambiar')?'Me vendría bien '+aspecto:'Me interesa cómo le das tu propio sentido a las palabras'
   const dato=ultimo?.origen==='interacción'?'Por ejemplo, ahora mismo puedo aportar mi punto de vista sin devolverte otra pregunta':acciones?'Lo veo con '+cita(acciones.termino):anterior?'Me quedé con '+cita(anterior.a.frase):'Todavía estamos empezando a hablar'
   return responder(fin23(gesto)+(modo.corto?'':' '+fin23(dato)),'interacción')
  }
  if(ultimo&&hay('yo')&&p.length<=3&&/\?/u.test(q)&&nombreActual)return responder('Tú eres '+nombreActual+'.','nombre')
  if(tipo==='reciproco'&&(c.malo||c.bueno))return responder((c.malo?'Suena a que te vendría bien un respiro.':'Me da gusto leerte así.')+' Yo estoy aquí, disfrutando de este rato contigo.','reciprocidad',{persona:true})
  const lectura=hilo.turno(q,tipo)
  if(lectura.respuesta&&(memoria||esPregunta&&d.tipo==='tarea'||tipo==='rectifica'||lectura.retoma||tipo==='retoma'||esPregunta&&personal)&&
    !['opinion','idea','reciproco','razon','iniciativa','personal'].includes(tipo)){
   if(!lectura.respuesta.startsWith('No tengo')||memoria&&(!original||/^(?:No |Me falta|Falta |Necesito |En este hilo )/.test(original)))return responder(lectura.respuesta,'hilo')
  }
  if(memoria&&esPregunta||esPregunta&&d.tipo==='tarea'&&hay('quien donde cuando cual')&&!interpelacion)return null
  if(!especial&&esPregunta&&!['saludo','animo','opinion','idea','escucha','razon','alegria','broma'].includes(tipo)&&!continuacion)return null
  const inciso=vivido&&!pide&&(/^(?:por cierto|a proposito|cambiando de tema)\b/.test(n))
  const temaNuevo=inciso?extraerMeta73(q):null
  if(inciso)tipo='cambio'
  if(tipo==='cambio'){
   modo.escucha=false;proposito={meta:'',costo:'',evita:''};acciones=null
   if(!marco73(q)&&p.length<6&&!inciso)tipo='iniciativa'
   if(inciso&&!lectura.tema&&p.length>=4&&!temaNuevo.meta&&!temaNuevo.costo&&!temaNuevo.evita)return responder(modo.preguntas?'Ah, cuéntame. ¿Cómo te va con eso?':'Ah, te sigo. Cuéntame más si quieres.','cambio',{persona:true})
  }
  if(tipo==='rechazo'&&(hay('mal entendiste entiendes decir queria eso nada hablo')||d.confianza>.71)&&ultimo){
   if(hay('tema otro cosa'))tipo='iniciativa'
   else return responder('Descarto esa lectura.'+(modo.preguntas?' ¿Qué parte entendí al revés?':''),'revisión')
  }
  if(tipo==='identidad'&&esPregunta&&!especial)return null
  const aparece=tipo==='iniciativa'?null:marco73(q,ultimo?.marco)
  const hereda=tipo!=='cambio'&&tipo!=='iniciativa'&&!hay('cambiando cambiemos pasemos')
  const marco=ultimo?.marco&&['razon','reciproco','opcion'].includes(tipo)&&!hay('de sobre acerca')?ultimo.marco:aparece||(hereda&&(seRefiere?.pista?seRefiere.h.marco:null))||(hereda&&ultimo?.marco)||null
  if(!hereda||!continuacion&&lectura.cambio&&!c.contraste&&!esPregunta&&!['opinion','idea','razon','duda','limite'].includes(tipo)&&!hay('todavia deberia podria'))proposito={meta:'',costo:'',evita:''}
  const datos=temaNuevo??(esPregunta||['opinion','iniciativa','personal','idea','propia','cambio'].includes(tipo)?{}:extraerMeta73(q))
  if(datos.meta===proposito.evita)proposito.evita=''
  if(datos.evita===proposito.meta)proposito.meta=''
  for(const k of ['meta','costo','evita'])if(datos[k])proposito[k]=datos[k]
  const orden=hay('segunda segundo ultimo ultima')?1:hay('primera primero')?0:null
  if(tipo==='opcion')tipo='acepta'
  if(tipo==='personal'&&!marco)return responder('No tengo un gusto fijo. Si me das un par de opciones, puedo elegir una y decirte qué me atrae de ella.','preferencia propia')
  if(tipo==='personal')tipo='opinion'
  if(tipo==='tarea'||tipo==='otro')tipo='relato'
  if(tipo==='preferencia')tipo='escucha'
  if(tipo==='rectifica'&&anterior){
   const cambio=literal73(q.split(/(?:quise decir|me refer[ií]a a|m[aá]s bien|en realidad|sino)/iu).at(-1))
   if(cambio)return responder('Corrijo lo que había entendido. Te referías a '+cita(cambio)+'.','rectificación',{persona:true,marco})
  }
  const op=q.split(/\s+o\s+/iu)
  const opciones=op.length===2&&tipo==='opinion'&&!hay('crees piensas parece opinas dices sera habia hacer hice')&&op.every(x=>x.length<72)?[literal73(op[0].split(/\b(?:entre|prefieres|mejor|elijo|elij[oa]|eliges)\s+/iu).at(-1)),literal73(op[1])]:null
  const x={q,a:c,tipo,h:lectura,ancla:seRefiere,historia,ultimo,modo,marco,orden,opciones,
   otra:hay('otro otra contrario opuesto'),iniciativa:tipo==='iniciativa',solicitaConsejo:tipo==='idea'&&
    (esPregunta||hay('ideas consejo consejos ayuda ayudame dame recomiendame harias recomendarias opinas sugieres')),nuevaMeta:datos.meta,nuevoLimite:datos.evita,
   ...proposito,persona:!esPregunta&&(p.length>3||['animo','relato','alegria','escucha','broma'].includes(tipo))}
  const relato=anecdota73(x)
  const r=relato??intervencion73(x)
  if(nueva&&!emocional&&(!c.malo&&!c.bueno||c.risa)&&
    (!r||nueva.valor>.52+continuidadVoz73(q,r,historia)||historia.some(t=>t.r===r)&&nueva.valor>.3))
   return responder(nueva.texto,'relato personal',x)
  return responder(r,relato?'anécdota':'conversación',x)
 }
 return {turno,reset}
}
