// Opiniones dentro de la charla. Un rasgo puede servir para justificar
// distintas alternativas, para matizar la propia o para sostener la contraria.
// Las opciones y argumentos usados viven únicamente en el turno de la sesión.
import {normal59,raiz59} from './indice59.mjs'
import {cap23,fin23,limpio23} from './hilo23.mjs'
import {marco73} from './vozLibre73.mjs'

const rasgos=new Map()
function rasgo(palabras,peso,...ideas){
 const valor={peso,ideas}
 for(const k of normal59(palabras).split(' '))rasgos.set(raiz59(k),valor)
}
// El peso desempata según el gusto de esta voz por la curiosidad, los
// contrastes y los planes sin prisa. Las ideas se expresan en cláusulas.
rasgo('caminar paseo pasear bici bicicleta andar recorrer explorar salir',5,
 'me gusta poder cambiar de rumbo si algo me llama la atención',
 'a pie de calle hasta un letrero pintado a mano te puede contar algo del barrio',
 'dejaría un rato libre para volver por otro camino')
rasgo('montaña bosque campo sendero sierra parque naturaleza senderismo',6,
 'me gusta cómo cambia el paisaje en unos cuantos pasos',
 'imagina salir de un tramo de sombra y de golpe tener todo el valle a la vista',
 'lo mejor sería llevar algo de comer y alargar la parada')
rasgo('costa playa mar río lago nadar arena olas',5,
 'el agua en movimiento tiene algo que te deja mirando sin darte cuenta',
 'me gusta la idea de ir temprano, cuando todavía hay sitio de sobra',
 'hasta el camino de vuelta tiene su gracia si vas siguiendo la orilla')
rasgo('tren tranvía ventanilla ventana vista mirar paisaje',5,
 'prefiero ver cómo va cambiando el paisaje',
 'hasta en una ruta conocida puedes descubrir un lugar al que te gustaría volver',
 'un detalle en una calle basta para inventarse una historia')
rasgo('pasillo salida puerta esquina entrada',2,
 'me convence tener el paso libre',
 'poder levantarte sin hacer que se mueva medio mundo tiene su gracia')
rasgo('casa sofá quedarse quedarme descansar dormir cama siesta manta',4,
 'hay días en que el mejor plan es poder cancelar el resto de los planes',
 'me gusta la idea de tener una tarde entera sin mirar la hora')
rasgo('noche nocturno luna estrellas madrugada oscuridad',5,
 'me intriga cómo una calle de siempre parece otra con las luces encendidas',
 'a esa hora hasta una conversación en voz baja parece un secreto',
 'me gusta ese rato en que se van apagando las ventanas una por una')
rasgo('día temprano mañana amanecer madrugar alba',4,
 'me gusta ese rato en que parece que la ciudad es de quien se levantó primero',
 'imagina ver cómo abren los negocios uno a uno mientras se llena la calle')
rasgo('tarde atardecer ocaso crepúsculo',6,
 'en unos minutos el cielo cambia de color varias veces',
 'es de esas cosas que dan ganas de compartir en el momento, antes de que cambie la luz')
rasgo('llover lluvia llueve llovizna tormenta nublado nubes otoño',5,
 'me gusta la idea de tener una excusa para quedarse un rato más bajo techo',
 'hay algo acogedor en imaginar el ruido de las gotas mientras alguien pone agua a hervir',
 'al despejarse el cielo, las calles parecen recién estrenadas')
rasgo('olor oler aroma huele perfume olfato',6,
 'me fascina que un aroma pueda devolverte a un lugar en un segundo',
 'piensa en el pan recién hecho y en lo fácil que es imaginar hasta la calle de la panadería',
 'una foto te enseña el lugar, pero el olor te trae de vuelta el momento')
rasgo('invierno frío nieve fresco helado',5,
 'me gana la idea de entrar en calor con una taza entre las manos',
 'si refresca siempre queda el recurso de ponerse otra capa')
rasgo('verano calor sol primavera soleado',3,
 'me atrae que se pueda alargar la tarde al aire libre',
 'una mesa afuera y algo fresco de tomar ya hacen un buen plan')
rasgo('café espresso capuchino',5,
 'me gusta el contraste del amargor con un pedazo de pan dulce',
 'lo pediría en taza grande para que dure toda la plática',
 'me convence empezar con poco azúcar y ajustar después')
rasgo('té infusión manzanilla mate chocolate',4,
 'me gusta el ritual de prepararlo despacio',
 'hasta esperar a que se enfríe un poco te da pie a una buena charla',
 'mejor todavía si hay una segunda taza para compartir')
rasgo('dulce postre pastel galleta caramelo azúcar',3,
 'me atrae ese último bocado dulce después de algo salado',
 'con un toque ácido para que no empalague, mejor todavía')
rasgo('sal salado salada crujiente botana fritas',5,
 'me gusta que un toque de sal haga resaltar los demás sabores',
 'si además cruje, ya tengo excusa para repetir',
 'eso sí, dejaría algo dulce para el final')
rasgo('picante chile salsa limón ácido',6,
 'me gusta que un toque cambie todo el plato',
 'la gracia está en que se siga distinguiendo el sabor de cada ingrediente')
rasgo('pizza tacos taco empanada tapas pan bocadillo',5,
 'se presta a pedir de varios sabores y compartir',
 'me divierte que al final todos estén negociando por el último pedazo')
rasgo('perro perra cachorro canino',4,
 'me hace gracia que hasta salir a dar una vuelta a la esquina sea todo un acontecimiento',
 'me imagino la fiesta que se arma con solo agarrar la correa')
rasgo('gato gata gatito felino',5,
 'me hace gracia que una caja vacía pueda ganarle al juguete más caro',
 'me gusta que sea el animal quien decida acercarse a hacerte compañía')
rasgo('azul verde turquesa violeta morado',5,
 'me gustan los tonos que cambian mucho según la luz',
 'lo combinaría con un toque de naranja para que resalte más',
 'me divierte que con una pizca de blanco ya se vea completamente distinto')
rasgo('amarillo naranja rojo rosa',4,
 'con poner un poquito ya le das vida al conjunto',
 'me gusta más en detalles pequeños sobre un fondo neutro')
rasgo('jugar juego partida competir equipo deportes fútbol',4,
 'me encantan las remontadas cuando ya todos daban el resultado por hecho',
 'una partida reñida da más tema de conversación que una victoria fácil')
rasgo('improvisar aventura lanzarse',5,
 'me gustaría poder quedarme una hora más si encuentro algo interesante',
 'me intriga descubrir qué habría al doblar una esquina al azar')
rasgo('repetir probar intentar intentarlo arriesgar',5,
 'cuando algo sale bien, vale la pena averiguar si se puede repetir',
 'incluso si sale mal queda una buena anécdota')
rasgo('planificar planear organizar agenda reservar plan',3,
 'me gusta dejar resuelto lo indispensable para poder improvisar el resto',
 'reservaría la primera parada y dejaría libre la tarde')

// Criterios transversales para una actividad, una obra o un plan.
// El rasgo permite justificar un voto. No identifica la opción que eligió
// la otra persona: por ejemplo, dos estilos pueden compartir el ritmo.
rasgo('juntos compañía grupo público coro compartir cine teatro espectáculo concierto amistad acompañar mediocampo',6,
 'me gusta que cada quien se fije en algo distinto y poder comentarlo después',
 'parte de la gracia está en ver cómo reaccionan los demás')
rasgo('escenario cantar actuar saludar animar atreverse atrever participar micrófono karaoke',5,
 'a veces basta con que alguien se anime para que se rompa el hielo',
 'si sale regular, por lo menos queda una buena historia')
rasgo('música canción melodía instrumento guitarra piano jazz rock baile bailar ritmo batería',5,
 'me gustan los cambios de ritmo que te agarran por sorpresa',
 'un silencio en el momento justo le da más fuerza a lo que viene después')
rasgo('letra verso poema cuento historia serie película peli novela libro leer misterio intriga final desenlace',5,
 'me gusta ir atando cabos y hacerme mi propia idea de la historia',
 'al volver al principio, un detalle que parecía insignificante puede cambiarlo todo')
rasgo('tranquilo tranquila calma pausa silencio esperar observar quietud',4,
 'me gusta tener tiempo para fijarme en lo que suele pasar de largo',
 'hay algo muy agradable en poder ir a tu ritmo')
rasgo('detalle diseño decorar adorno cursi estilo ropa color contraste foto colección estampado',5,
 'me gusta que un solo detalle le dé personalidad al conjunto',
 'probaría con algo sencillo de fondo para que se note más el contraste')
rasgo('sorpresa imprevisto espontáneo inesperado curiosidad improvisación',6,
 'me gusta que de pronto se abra la posibilidad de improvisar',
 'cuando no tienes una idea fija de cómo va a salir, disfrutas más los detalles')

const favoritos=[
 ['música canción melodía concierto','algo de jazz con piano y batería'],['cine peli película serie','una comedia de misterio'],['lectura libro novela cuento librería','una novela de misterio'],
 ['panadería pan desayuno merienda','un pan dulce con canela'],['tarde descanso','un paseo tranquilo al atardecer'],
 ['color tono','el azul profundo'],['estación temporada','el otoño'],['clima tiempo','un día nublado'],
 ['bebida tomar','el café'],['comida plato cenar comer','los tacos'],['animal mascota','el gato'],
 ['sabor','algo picante'],['postre','un pastel de limón'],['viaje destino vacaciones viajar','la montaña'],['transporte','el tren'],
 ['momento hora horario','el atardecer'],['plan pasatiempo rato fin semana sábado domingo','un paseo sin rumbo']
].map(([k,v])=>[new Set(normal59(k).split(' ').map(raiz59)),v])

const palabras=s=>normal59(s).split(' ')
function rasgosDe(s){
 const lista=new Set()
 for(const w of String(s).match(/\p{L}+/gu)??[]){
  if(w.toLowerCase()==='te'&&s!==w)continue
  const base=normal59(w).replace(/(ar|ir|er)(?:lo|la|te|me|se)$/u,'$1')
  const raiz=raiz59(base)
  const valor=rasgos.get(raiz)??rasgos.get(raiz.replace(/it([oa])$/u,'$1'))
  if(valor)lista.add(valor)
 }
 return [...lista]
}
function alternativa(nombre){
 const lista=rasgosDe(nombre)
 const ideas=lista.flatMap(x=>x.ideas)
 const marco=marco73(nombre)
 if(marco&&(!ideas.length||lista.length===1&&!/^(?:el trabajo|la familia|la inteligencia|viajar)$/u.test(marco.tema)))ideas.push('me atrae '+primeraPersona(marco.a),'pienso en '+marco.escena)
 return {nombre,peso:lista[0]?.peso??0,ideas}
}
const reserva=/\b(?:pagar|paga|accidente|herida|enfermo|hospital|cuantos?|cuantas?|debe|deben|deberia|suicidio|suicidarme|matar|morir|salud|medicina|medicamento|tratamiento|medico|dolor|deuda|invertir|renunciar|divorcio|despido|mudarme|demanda|droga|adiccion|embarazo|peligro|arma|drogas|programacion|calcular|define|demuestra|capital|resultado|cantidad|recuerda|recuerdas|olvida|aprende|guarda|nombre|significa|llama|memoria|identidad|robot|humano|sentimientos|sientes|emociones|verdadero|falso|correcto|incorrecto|traduce|escribe|explicame|calcula|resuelve|corrige|analiza|conjuga|afirmacion|evidencia|verifica|diagnostico|diagnosticar|enfermedad|pastillas?|riesgo|desahogarme|escuchame|aconsejes|enseñame|inventa|resume|recomiendas|opciones vigentes|problema|resolverias|calcularias|explicarias|guardar|receta|procedimiento|metodo|creador)\b/u
const pide=/\b(?:prefieres|preferirias|eliges|elegirias|escoges|escogerias|elije|elige|escoge|decidete|decantarias|votas|te quedas|te quedarias|te gusta[n]?|te late|te atrae|te convence|te va mas|(?:eres|serias) (?:mas )?de|te inclinas|te interesa mas|te apetece|se te antoja|tu (?:\w+ )?(?:favorit|preferid)[oa]|tus favorit[oa]s|te llama (?:mas )?la atencion|te animarias|te atreverias|le entrarias|te apuntarias|te parece mas|disfruta[s]? mas|te engancha mas)\b/u
const reciproca=/\b(?:y (?:a |para )?(?:tu|ti|vos)|(?:tu|vos) (?:que|cual|con cual|de que|por cual)|de que lado|cual (?:es |seria )?(?:el tuyo|la tuya)|que opinas|que piensas|tu opinion|cual es tu postura)\b/u
const gusto=/\b(?:prefiero|elijo|elegiria|escojo|me (?:gustan?|encantan?|fascinan?|quedo con|inclino por)|soy (?:mas )?de|mi \w+ favorit[oa]|le[s]? gana[n]? a|es mejor que|antes que)\b/u
const rechaza=/\b(?:no|tampoco|nunca) (?:me )?(?:gusta[n]?|convencen?|quiero|elijo|prefiero|soporto|puedo con|haria|soy de)\b|\b(?:odio|detesto)\b/u
const aproximacion=/\b(?:te animarias|te atreverias|le entrarias|te apuntarias)\b/u
const razonDeOtro=/^(?:y |pero )?(?:es que |porque |por (?:el |la |los |las )|para mi |en (?:mi caso|(?:el mio|la mia)) |lo que (?:mas )?me |a mi |yo |me (?:divierte|importa|atrae|relaja|gusta|encanta|convence|interesa|fascina) |eso de )/u
const consulta=/\b(?:que|cual(?:es)?|como|donde)\b.*\b(?:preferirias|elegirias|escogerias|pedirias|pondrias|quedarias|echarias|buscarias|llevarias|probar[ií]as|tomarias|te imaginas|te apetece|se te antoja|te dan ganas|te gustaria|seria para ti|seria tu)\b/u
const criterio=/\b(?:se vale|te parece (?:bien|mal|raro|rara|normal)|se te hace (?:raro|rara|normal)|estas a favor|estas en contra)\b/u
const abrir=/\b(?:platicar|charlar|hablar|conversar|platiquemos|charlemos|hablemos|conversemos|charla|platica|habla|conversa|tema|temas)\b/u
const inicio=/\b(?:(?:empieza|comienza|arranca|elige|decide|escoge|propon|sorprende|inicia) (?:tu|vos)|tu (?:empieza[s]?|inicia[s]?|elige[s]?|escoge[s]?|decide[s]?|propon|propone[s]?)|(?:toma|lleva) la iniciativa|(?:de )?lo que (?:tu )?(?:quieras|prefieras|elijas)|sorprendeme)\b/u
const seguir=/\b(?:sigue|postura|cuentame|cuenta mas|continua|desarrolla|dale|adelante|profundiza|dime mas|a ver|por que|porque|como asi|explicate|explica|argumenta|cambiate|cambiemos|reconsidera|mantendrias|cambiar|de verdad|defend|motivo|razon|ejemplo|otra|otro|contrari[oa]|opuest[oa]|primera|segunda|primer[oa]|segundo|ultima|ambas|ambos|las dos|ninguna|convenceme|defiende|defiendes|cambia|cambias|cambiarias|convenci|convenciste|mantienes|segur[oa]|insistes|sigo|igual|de acuerdo|discrepo)\b/u
const cambio=/\b(?:otro tema|otra cosa|algo distinto|cambia de tema|cambiemos de tema|tema nuevo|algo diferente)\b/u
function iniciativa(n){
 if(/\b(?:escuch|desahog|contart|decirt|siento|consejo|ayuda|necesito|entiend|siempre que|no quiero|no tengo|no me|mejorar|enseña)/u.test(n))return false
 if(cambio.test(n)||inicio.test(n)&&!/(?: o | entre )/u.test(n))return true
 if(!abrir.test(n))return false
 if(/\b(?:antoja|gustaria hablar a ti|te gustaria|de que|sobre que|propon|saca|elige|propone|propones|sugiere|escoge|inventate|sugieres|cualquier cosa|algo|tema libre)\b/u.test(n))return true
 return !/\b(?:sobre|de (?!platicar|hablar|charlar|conversar)|acerca|para|cuando)\b/u.test(n)&&/\b(?:conmigo|contigo|rato|ratito|ganas|platiquemos|conversemos|hablemos|charlemos)\b/u.test(n)
}

// Alinear los dos miembros antes de elegir. El segundo puede traer su
// propio predicado («o prefieres ...») o compartir una preposición con el
// primero («... en un parque o en casa»). No convertir negativas, consultas
// de hechos o la indecisión de quien habla en un voto de FRANKY.
const verbo=/^(?:entre|elegir|escoger|decidir|decides|propones|prefieres|preferirias|eliges|elegirias|escoges|escogerias|elige|escoge|prefiero|quedo|gusta|gustan|atrae|late|convencen?|quedas|quedarias|eres|serias|votas|mas|mejor|franky|atencion|oye|vos|entrarias|animarias|atreverias|apuntarias)$/u
const infinitivo=/^(?:[\p{L}]+(?:ar|er|ir)(?:me|te|se|lo|la)?)$/u
function primeraPersona(s){
 return s.replace(/(^|\s)([\p{L}]+(?:ar|er|ir))te\b/giu,'$1$2me')
  .replace(/\btu(s?)\b/gu,'mi$1').replace(/\bte\b(?!$)/gu,'me')
}
function separar(q,n){
 if(!/\b(?:o|u|entre|versus|vs|ganan? a|mejor(?:es)? que|antes que)\b/u.test(n))return
 const comparar=/\b(?:les? ganan? a|es mejor que|son mejores que|antes que|vs|versus)\b/u.test(n)
 const solicitud=pide.test(n)||reciproca.test(n)
 if(!solicitud&&!comparar&&/\b(?:no se|no puedo|dudo|crees|sabes|sabe|necesito|quiero|debo|deberia|dime si|decidir si|donde|cuando fue|quien|segun|pregunto si)\b/u.test(n))return
 const trozos=q.split(/[¿?¡!.;,:]/u).reverse()
 for(const t of trozos){
  const entre=/\bentre\b/iu.test(t)
  const partes=t.trim().split(entre?/\s+(?:o|u|y)\s+/iu:/\s+(?:o|u|les? ganan? a|es mejor que|son mejores que|antes que|vs|versus)\s+/iu)
  if(partes.length!==2)continue
  const izq=partes[0].split(/\s+/u),p=izq.map(normal59)
  let i=p.findLastIndex(x=>verbo.test(x))
  let b=partes[1].split(/\s+(?:cuando|si |para (?:ti|viajar|ir|comer|salir|cenar|desayunar)|al viajar|al final|cu[aá]l|qué |tú |por qu[eé]|porque|aunque|en tu caso|y (?:t[uú]|por qu[eé]))/iu)[0]
  b=b.replace(/^(?:(?:t[uú] )?(?:eres|ser[ií]as|prefieres|preferir[ií]as|eliges|escoges|te (?:gustan?|quedas con|atrae|apetece|late)) (?:m[aá]s )?)?(?:de )?/iu,'')
  const resto=p.slice(i+1)
  const pre=normal59(b).split(' ')[0]
  if(/^(?:en|por|con|sin|a)$/u.test(pre)&&resto.includes(pre)&&!infinitivo.test(resto[0])){
   i+=resto.lastIndexOf(pre)
  }else if((resto.length>4||/^(?:para|cuando|durante|despues|si|hoy|en|al)$/u.test(resto[0]))&&
           !infinitivo.test(resto[0])&&!/^(?:de|con|por|un|una|el|la|los|las|esas?|esos?|algo)$/u.test(resto[0])){
   const det=resto.findLastIndex(x=>/^(?:la|el|los|las|un|una|unos|unas)$/u.test(x))
   const nucleo=resto.findLastIndex(x=>rasgos.has(raiz59(x))&&x!=='te')
   if(det>0&&resto.length-det<=4&&nucleo<=det+1)i+=det
   else if(nucleo>0)i+=nucleo
   else if(!comparar)continue
  }
  let a=izq.slice(i+1).join(' ').replace(/^(?:de|por|con|m[aá]s) /iu,'')
  a=limpio23(a);b=limpio23(b)
  if(!a||!b||normal59(a)===normal59(b)||[a,b].some(x=>x.length>60||/^(?:si|no|menos|mas|bien|mal|nada|yo|tu|algo mas|que|como|es|son|puede|puedo|debo|deberia|hay|tengo|sabes|lo|se|a quien|donde|cual|quien|cuanto|me|va|te da|te daria|te parece|todavia)(?: |$)/u.test(normal59(x))))continue
  if(/\b(?:es|son|era|eran|tienen?|tenga|esta|estan|fue|mide|queda|dice|dijo|sirve|vale|sabe|puede|quiero|necesito|preocupa|debo|pienso|crees|verdad|vive|paso|sera|ocurrio|habia|prefieres|eliges|deberias)\b/u.test(normal59(a+' '+b)))continue
  if((comparar||entre)&&!solicitud&&!rasgosDe(a+' '+b).length)continue
  if(!comparar&&!solicitud&&!entre){
   if(!/[¿?]/u.test(q)&&!rasgosDe(a+' '+b).length||palabras(a).length>4||palabras(b).length>4)continue
  }
  return [a,b].map(x=>primeraPersona(rasgosDe(x).length?x[0].toLowerCase()+x.slice(1):x))
 }
}

const conectores=new Set('los las del por con una unos unas que mas sin para algo dia eso esos esa estas este ella tambien muy cuando como pero hacer ser'.split(' '))
function indices(n,p){
 const piezas=palabras(n).filter(w=>!conectores.has(w)&&w.length>2||w==='te'&&/(?:^|el |un |por |yo |con |al )te(?: |$)/u.test(n)).map(raiz59)
 const pesos=p.opciones.map(o=>{
  const ws=palabras(o.nombre).map(raiz59)
  return piezas.filter(w=>ws.includes(w)).length
 })
 return !Math.max(...pesos)||pesos[0]===pesos[1]?-1:pesos.indexOf(Math.max(...pesos))
}
function detectar(q,a,ultimo){
 const {n,p,hay}=a
 if(!n||n.length>310||reserva.test(n.replace(/te llama (?:mas )?la atencion|me recuerda a(?:l)?\b/gu,''))||/\d|[=<>]/u.test(q)||/\b(?:mi|mis) (?:gustos|preferencia|favoritos)\b/u.test(n))return
 const anterior=ultimo?.postura,pregunta=/[?¿]/u.test(q)
 if(/\b(?:adios|chao|nos vemos|me voy|te dejo|me despido|gusto (?:hablar|platicar) contigo|hasta (?:luego|pronto|mañana))\b/u.test(n))return
 const opciones=separar(q,n)
 if(opciones)return opciones
 if(!hay('paso ocurrio dijo ayer antes hice pense vi')&&iniciativa(normal59(q.split('¿').at(-1))))return anterior?.tema&&!cambio.test(n)?'seguir':'abrir'
 if(pregunta&&criterio.test(n)&&!/^(?:que|por que|cuando|como) /u.test(n)&&!a.malo&&(marco73(q)||ultimo?.marco||rasgosDe(q.replace(/\bandar de\b/giu,'')).length))return 'criterio'
 if((pide.test(n)||pregunta&&consulta.test(n))&&esFavorito(n)&&favoritoDe(q,ultimo))return 'favorito'
 if(pregunta&&aproximacion.test(n)&&rasgosDe(q).length)return 'accion'
 if(anterior&&p.length<=24&&(!a.malo||/^(?:yo )?(?:prefiero|elijo|escojo|me quedo con) /u.test(n)&&a.marcas?.every(x=>x==='mal'))){
  // La causa puede mencionar la opción descartada. No suma votos.
  const eleccion=n.split(/\b(?:porque|aunque|ya que)\b/u)[0].trim()
  const elige=indices(eleccion,anterior)
  if(pregunta&&/\b(?:que|cual) (?:prefiero|elijo|elegi|escogi|dije yo|me gusta)\b/u.test(n))return 'recordar'
  const breve=/^(?:(?:y|pero|a mi|yo|pues|bueno|si|no) )*(?:va|si|ok|bueno|claro|dale|mas|sigue|adelante|cuenta|tambien|tampoco|igual|lo mismo|tu|a ti|yo|ninguno|ninguna|los dos|las dos|totalmente|exacto|de acuerdo)(?: pues| va)?$/u.test(n)
  const postura=gusto.test(n)||rechaza.test(n)||/^(?:yo|a mi|para mi|mejor|elijo|me quedo|voto|la mia|el mio|pues|diria|de las dos|yo voto)\b/u.test(n)
  const relato=hay('ayer anoche hoy paso antes acabo acaba luego entonces recuerdo acorde ahora era fui tenia estaba llevaba traia hice vi dijo habia compre salio ando andaba')&&!hay('cambia cambiaremos defiende')||/\b(?:por cierto|por aca|ultimamente|a ver si|otra vez|cuando era|desde que)\b/u.test(n)
  if(!pregunta&&!gusto.test(n)&&!rechaza.test(n)&&(relato||/\b(?:hasta que|desde cuando|de chico|de niña|en ese tiempo)\b/u.test(n)))return
  if(!pregunta&&/^(?:a mi |yo )?me (?:gusta|encanta|divierte|fascina|relaja)/u.test(n)&&!hay('elijo prefiero quedo')){
   const detalle=rasgosDe(q).flatMap(r=>r.ideas)
   if(palabras(eleccion).length>6||elige<0&&anterior.opciones.some(o=>o.ideas.some(s=>detalle.includes(s))))return 'aporte'
  }
  if(!pregunta&&!relato&&elige<0&&/^(?:(?:a mi|yo|para mi|prefiero|elijo|me quedo con) )/u.test(eleccion)&&p.length<=14&&hay('porque aunque')&&rasgosDe(eleccion).length)return 'alternativa'
  const opcionesCortas=p.length<=6&&(!relato||pregunta)
  if(elige>=0&&(opcionesCortas||postura||pide.test(n)||reciproca.test(n)||razonDeOtro.test(n)&&!relato))return 'seguir'
  if(breve||reciproca.test(n)&&p.length<=6&&!rasgosDe(q).length)return 'seguir'
  if(!relato&&seguir.test(n)&&!hay('vez veces semana dia paso ayer')&&
      (p.length<=6&&!/^(?:porque .+|y porque .+)$/u.test(n)||hay('defiende defiendo voto opcion postura mantienes eliges prefiero quedo')||razonDeOtro.test(n))&&
      !/\b(?:otra persona|otra vez|otro dia|primera vez|de verdad que|igual y|pero ahora)\b/u.test(n))return 'seguir'
  if(!pregunta&&!relato&&razonDeOtro.test(n)&&!rechaza.test(n)){
   if((postura||n.startsWith('y '))&&rasgosDe(q).length&&p.length<=7&&elige<0&&!hay('porque aunque'))return 'alternativa'
   if(/^(?:porque |es que |por (?:el |la |los |las )|en (?:el mio|la mia) |(?:a mi )?me (?:atrae|encanta|gusta|relaja|divierte) |lo que )/u.test(n))return 'aporte'
  }
  if(opcionesCortas&&/^(?:y |yo |a mi |para mi )/u.test(n)&&rasgosDe(q).length&&!pide.test(n)&&!rechaza.test(n))return 'alternativa'
  if(pide.test(n)&&p.length<7&&!rasgosDe(q).length&&!categoria(n))return 'seguir'
 }
 if(pide.test(n)&&!hay('opinar escuchar preguntas consejos platicar hablar conversar')&&(pregunta||!/\b(?:eres|serias) de\b/u.test(n)))return 'directa'
 if(reciproca.test(n)&&(gusto.test(n)||gusto.test(ultimo?.a?.n??'')||ultimo?.a&&separar(ultimo.q,ultimo.a.n)))return 'reciproca'
 if(pregunta&&reciproca.test(n)&&rasgosDe(q).length&&/\b(?:de que lado|que opinas de|que piensas de)\b/u.test(n))return 'directa'
 if((gusto.test(n)||rechaza.test(n))&&p.length<=12&&rasgosDe(objeto(q)).length&&!a.malo&&!pregunta&&!hay('pero aunque conmigo contigo escuchar escuches favorito favorita')&&!/\b(?:dijo|dice|contaba|contando|segun|solia|antes|ayer|cuando era|de adolescente|me di cuenta|lo que|por eso)\b/u.test(n))return 'gusto'
}
export function pideOpinion73(q,a,ultimo){
 return !!detectar(q,a,ultimo)
}

// Pequeños dilemas cotidianos. Se resuelven y continúan con el mismo
// mecanismo que si la pareja de opciones hubiese llegado desde fuera.
const temas=[
 ['un día libre','salir a explorar','descansar en casa'],
 ['un viaje','la playa','la montaña'],
 ['una pausa a media tarde','café','té'],
 ['ver una ciudad desde arriba','el amanecer','el atardecer'],
 ['una mesa para compartir','algo dulce','algo salado'],
 ['armar una escapada','improvisar','planear cada parada']
]
function nueva(nombres,tema=''){
 const opciones=nombres.map(alternativa)
 // El orden de mención no cambia el voto.
 const [a,b]=opciones
 const voto=b&&(b.peso>a.peso||b.peso===a.peso&&normal59(b.nombre)<normal59(a.nombre))?1:0
 return {opciones,voto,tema,usadas:[]}
}
function proponer(c){
 const vistos=new Set(c.historia.map(t=>t.postura?.tema))
 const [tema,a,b]=temas.find(([t])=>!vistos.has(t))??temas[(temas.findIndex(([t])=>t===c.ultimo?.postura?.tema)+1)%temas.length]
 const p=nueva([a,b],tema)
 c.postura=p
 const eleccion=p.opciones[p.voto].nombre
 const arranque='Hablemos de '+tema+'.'
 if(c.modo.preguntas!==false&&!c.modo.escucha)return arranque+' ¿Qué prefieres, '+a+' o '+b+'? Yo voto por '+eleccion+'.'
 return arranque+' Yo elegiría '+eleccion+' porque '+razon(p,p.voto)+'.'
}
function razon(p,i){
 const o=p.opciones[i]
 const libres=o.ideas.filter(s=>!p.usadas.includes(s))
 let s=libres[0]
 if(!s){
  const otras=p.opciones[1-i]
  const opciones=o.peso?[
   'es una cuestión de gusto y entiendo que te pueda atraer algo distinto',
   'esa fue mi primera impresión y me sigo quedando con ella'
  ]:[
   'es la opción que más curiosidad me da',
   'prefiero probar antes de quedarme con la duda'
  ]
  s=opciones.find(v=>!p.usadas.includes(v))??(otras?'también le daría una oportunidad a la otra opción':'hasta ahí llega mi argumento')
 }
 p.usadas.push(s)
 return s
}
const lado=/\b(?:contrari[oa]|opuest[oa]|otr[oa]|reves)\b/u
function conDetalle(c,p,i){
 // La explicación puede introducir un rasgo que no estaba en el dilema.
 // Se favorece ese matiz, sin adjudicárselo a la persona ni repetir su texto.
 const causa=c.q.split(/\b(?:aunque|pero|a pesar de)\b/iu)[0].split(/\b(?:porque|es que|por eso|por|ya que)\s+/iu).at(-1)
 const ideas=/\b(?:mal|odio|detesto|no|evito)\b/u.test(normal59(causa))?[]:rasgosDe(causa).flatMap(x=>x.ideas)
 const nueva=ideas.find(s=>!p.usadas.includes(s))
 if(!nueva&&!c.modo.sinEco&&/^(?:porque|por|es que)\b/iu.test(c.q)){
  // Un motivo nominal se puede reconocer sin convertirlo en un hecho
  // ni repetir toda la intervención o apropiarse de ella.
  const detalle=limpio23(causa)
  if(/^(?:el|la|las|los|un|una) [\p{L} ]{3,45}$/iu.test(detalle)&&!/\b(?:yo|mi|me|es|esta|son|tiene|se|hay|que)\b/u.test(normal59(detalle))){
   return 'claro, ahí '+(/^(las|los) /iu.test(detalle)?'entran':'entra')+' en juego '+detalle
  }
 }
 if(!nueva)return razon(p,i)
 p.usadas.push(nueva)
 return nueva
}
function continuar(c,aporte=false){
 const previo=c.ultimo.postura
 const p={...previo,usadas:[...previo.usadas]}
 const {n,hay}=c.a
 const actual=p.voto,otra=1-actual,par=p.opciones.length===2
 const yo=p.opciones[actual].nombre
 const otraRazon=hay('razon motivo ejemplo argumento idea')
 const pregunta=/[?¿]/u.test(c.q)
 const ordinal=hay('primero primera segundo segunda ultimo ultima')&&!otraRazon
 const contrario=par&&lado.test(n)&&!otraRazon
 const negado=rechaza.test(n)
 let elegido=indices(n.split(/\b(?:porque|aunque|ya que)\b/u)[0],p)
 if(elegido<0&&ordinal)elegido=par&&hay('segundo segunda ultimo ultima')?1:0
 if(elegido<0&&contrario)elegido=1-(previo.foco??actual)
 const cambia=par&&hay('cambia cambiate cambiemos invierte reconsidera')&&!hay('no')
 const ambos=par&&hay('ambos ambas dos mezclar mezcla mezclo combinar junto juntas juntos')&&!hay('cual no nunca tampoco ninguna ninguno')
 const respuesta=!pregunta||gusto.test(n)||/^(?:yo |a mi |para mi )/u.test(n)
 const defiende=par&&(hay('defiende defiendela defiendelo argumenta favor convencerme')||contrario&&!hay('yo prefiero elijo quiero quedo')||elegido===otra&&pregunta&&!respuesta&&!hay('cambias'))
 c.postura=p
 if(aporte)return fin23(cap23(conDetalle(c,p,p.foco??actual)))
 if(hay('tambien')&&elegido<0)p.usuario=p.foco??actual
 if(cambia){
  p.voto=p.foco=otra
  return 'Va, cambio mi voto. Ahora elijo '+p.opciones[otra].nombre+'. '+cap23(razon(p,otra))+'.'
 }
 if(hay('ninguno ninguna')||/\bni .+ ni\b/u.test(n)){
  p.usuario=null
  return 'Dejemos esas opciones fuera. No hay por qué elegir a la fuerza.'
 }
 if(negado&&elegido>=0){
  p.usuario=null
  if(!par)return 'Entiendo, eso no va contigo.'
  p.foco=1-elegido
  return 'Entonces queda '+p.opciones[p.foco].nombre+'. '+cap23(razon(p,p.foco))+'.'
 }
 if(defiende&&elegido!==actual){
  p.foco=elegido<0?otra:elegido
  return 'También hay razones para elegir '+p.opciones[p.foco].nombre+'. '+cap23(razon(p,p.foco))+'.'
 }
 if(ambos){
  p.usuario='ambos'
  return 'Yo empezaría por '+yo+' y dejaría '+p.opciones[otra].nombre+' para después.'
 }
 if(hay('cambiarias cambiaria cambiar')){
  return 'Cambiaría a '+(par?p.opciones[otra].nombre:'otro plan')+' si fuera la única forma de hacerlo en compañía.'
 }
 if(hay('mantienes seguro segura insistes convenceme cambias discrepo postura defiende')||n.includes('no estoy de acuerdo')){
  p.foco=actual
  return 'Sigo prefiriendo '+yo+'. '+cap23(razon(p,actual))+'.'
 }
 if(respuesta&&elegido>=0&&!otraRazon&&!/^(?:porque|por que|es que) /u.test(n)){
  p.foco=p.usuario=elegido
  if(elegido!==actual&&reciproca.test(n)){
   p.foco=actual
   return 'Yo sigo con '+yo+'. '+cap23(razon(p,actual))+'.'
  }
  const razonUsuario=conDetalle(c,p,elegido)
  if(elegido!==actual)return 'Entiendo tu elección. '+cap23(razonUsuario)+'.'
  return 'En eso coincidimos. '+cap23(razonUsuario)+'.'
 }
 if(reciproca.test(n)||pide.test(n)){
  p.foco=actual
  return 'Yo prefiero '+yo+'. '+cap23(razon(p,actual))+'.'
 }
 if(!pregunta&&/^(?:porque |es que |a mi |por |yo |en (?:el mio|la mia) )/u.test(n)){
  return fin23(cap23(conDetalle(c,p,p.foco??actual)))
 }
 if(iniciativa(n)&&p.tema)return 'Me interesa '+yo+'. '+cap23(razon(p,actual))+'.'
 return fin23(cap23(razon(p,p.foco??actual)))
}
function objeto(q){
 const t=q.split(/(?:\b(?:prefiero|elijo|escojo|odio|detesto|encanta[n]?|gusta[n]?|fascina[n]?|late|prefieres|eliges|escoges|atrae|convence|apetece|antoja|preferir[ií]as|elegir[ií]as|escoger[ií]as|gustar[ií]a)|(?:soy|eres|ser[ií]as) (?:m[aá]s )?de|(?:quedo|quedas) con|(?:atrever[ií]as|animar[ií]as|entrar[ií]as|apuntar[ií]as) a|(?:opinas|piensas|eso) de)\s+/iu).at(-1)
 return limpio23(t.replace(/^[¿¡]+/u,'').split(/[.,?!¿;]|\s+(?:y (?:a |para )?(?:t[uú]|ti|vos)|porque|aunque|pero|por qu[eé]|o te)\b/iu)[0]).replace(/^(?:m[aá]s |mucho |tanto )+/iu,'')
}
function favoritoDe(q,ultimo){
 const n=normal59(q),foco=normal59(q.split('¿').at(-1))
 const ambito=n+' '+normal59(ultimo?.q)
 if(/\bposicion\b/u.test(foco)&&/\b(?:partido|futbol|balon|cancha|equipo|portero|gol)\b/u.test(ambito))return 'el mediocampo'
 if(/\b(?:que|cual) (?:puesto|profesion|oficio|cargo|empleo)\b/u.test(foco))return
 return categoria(foco)||categoria(n)
}
function categoria(n){
 const ws=palabras(n)
 const candidatas=favoritos.map(([ks,v])=>[ws.findIndex(k=>ks.has(raiz59(k))),v]).filter(([i])=>i>=0)
 return candidatas.sort(([a],[b])=>a-b)[0]?.[1]
}
function esFavorito(n){
 return /\b(?:prefieres|eliges|elegirias) para\b|\b(?:favorit[oa]s?|preferid[oa]s?)\b|\b(?:que|cual) (?:tipo de |clase de )?\w+ (?:te|prefieres|eliges|escoges|elegirias|escogerias|elegir|se)\b/u.test(n)||consulta.test(n)
}
function elegir(c,p){
 const nombre=p.opciones[p.voto].nombre
 c.postura=p
 const frase=/^(?:en|al|a|con|sin|por) /iu.test(nombre)?'Para mí, ':infinitivo.test(normal59(nombre).split(' ')[0])?'Yo preferiría ':'Yo elijo '
 return frase+nombre+'. '+cap23(razon(p,p.voto))+'.'
}
export function opinar73(c){
 const {a,q,ultimo,modo}=c
 if(modo.escucha)return null
 const acto=detectar(q,a,ultimo)
 if(!acto)return null
 if(acto==='abrir')return proponer(c)
 if(acto==='recordar'){
  const p=ultimo.postura
  c.postura=p
  if(p.usuario==='ambos')return 'Te quedaste con las dos opciones.'
  return Number.isInteger(p.usuario)?'Elegiste '+p.opciones[p.usuario].nombre+'.':'No tengo clara tu elección.'
 }
 if(acto==='seguir'||acto==='aporte')return continuar(c,acto==='aporte')
 if(acto==='alternativa'){
  const p=ultimo.postura
  const nombre=objeto(q).replace(/^(?:(?:y si|y|pero|yo|a m[ií]|para m[ií]) )+/iu,'')
  const o=alternativa(nombre)
  if(!o.ideas.length)return null
  const base=p.opciones[p.voto]
  const revision={opciones:[base,o],voto:0,foco:1,usadas:[...p.usadas]}
  if(!/[¿?]/u.test(q))revision.usuario=1
  c.postura=revision
  return 'También le veo encanto a esa opción. '+cap23(razon(revision,1))+'.'
 }
 let origen=q,opciones=Array.isArray(acto)?acto:null
 if(acto==='reciproca'&&!gusto.test(a.n)&&ultimo){
  origen=ultimo.q
  opciones=separar(origen,ultimo.a.n)
 }
 if(opciones){
  const p=nueva(opciones)
  // Si vuelven a poner las mismas alternativas sobre la mesa, conservar
  // incluso un cambio de voto y evitar repetir el mismo argumento.
  if(ultimo?.postura){
   const anterior=ultimo.postura
   p.usadas=anterior.usadas.filter(s=>p.opciones.some(o=>o.ideas.includes(s)))
   if(anterior.opciones.length===2&&opciones.every(x=>anterior.opciones.some(o=>normal59(o.nombre)===normal59(x)))){
    const posicion=i=>opciones.findIndex(s=>normal59(s)===normal59(anterior.opciones[i].nombre))
    p.voto=posicion(anterior.voto)
    p.usuario=Number.isInteger(anterior.usuario)?posicion(anterior.usuario):anterior.usuario
    p.tema=anterior.tema
   }
  }
  return elegir(c,p)
 }
 const favorito=acto==='favorito'
 const nombre=favorito?favoritoDe(q,ultimo):acto==='criterio'?limpio23(q.split(/\b(?:vale|bien|mal|rar[oa]|normal|a favor de|en contra de) /iu).at(-1)):primeraPersona(objeto(origen))
 if(!nombre||nombre.length>100||!nombre.match(/\p{L}/u))return null
 const p=nueva([acto==='criterio'?nombre.replace(/\bandar de\b/giu,''):nombre])
 if(!p.opciones[0].ideas.length&&acto==='criterio'){
  const marco=marco73(q)||ultimo?.marco
  if(marco)p.opciones[0].ideas.push('para mí lo que cuenta es '+marco.a,'pienso en '+marco.escena)
 }
 if(!p.opciones[0].ideas.length)return null
 c.postura=p
 if(ultimo?.postura)p.usadas=ultimo.postura.usadas.filter(s=>p.opciones[0].ideas.includes(s))
 const argumento=razon(p,0)
 if(favorito)return 'Elegiría '+nombre+'. '+cap23(argumento)+'.'
 if(acto==='accion')return 'Sí, me animaría. '+cap23(argumento)+'.'
 if(acto==='criterio'){
  const inicio=a.hay('raro rara')?'No me parece raro. ':a.hay('contra mal')?'Yo lo veo bien. ':'Sí, me parece bien. '
  return inicio+cap23(argumento)+'.'
 }
 if(acto==='gusto'||acto==='reciproca'||gusto.test(a.n)){
  if(rechaza.test(normal59(origen))){
   p.usuario=null
   return 'Ahí tenemos gustos distintos. '+cap23(argumento)+'.'
  }
  p.usuario=0
  if(acto==='gusto')return fin23(cap23(argumento))
  return 'A mí también. '+cap23(argumento)+'.'
 }
 if(a.n.includes('de que lado'))return 'Yo estoy a favor. '+cap23(argumento)+'.'
 if(a.hay('opinas piensas'))return fin23(cap23(argumento))
 return 'Sí, '+argumento+'.'
}
