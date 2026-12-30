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

const favoritos=[
 ['color tono','el azul profundo'],['estación temporada','el otoño'],['clima tiempo','un día nublado'],
 ['bebida tomar','el café'],['comida plato cenar comer','los tacos'],['animal mascota','el gato'],
 ['sabor','algo picante'],['postre','un pastel de limón'],['viaje destino vacaciones viajar','la montaña'],['transporte','el tren'],
 ['momento hora horario','el atardecer'],['plan pasatiempo rato fin semana sábado domingo','un paseo sin rumbo']
].map(([k,v])=>[new Set(normal59(k).split(' ')),v])

const palabras=s=>normal59(s).split(' ')
function rasgosDe(s){
 const lista=new Set()
 for(const w of String(s).match(/\p{L}+/gu)??[]){
  if(w.toLowerCase()==='te'&&s!==w)continue
  const base=normal59(w).replace(/(ar|ir|er)(?:lo|la|te|me|se)$/u,'$1')
  const valor=rasgos.get(raiz59(base))
  if(valor)lista.add(valor)
 }
 return [...lista]
}
function alternativa(nombre){
 const lista=rasgosDe(nombre)
 const ideas=lista.flatMap(x=>x.ideas)
 if(!ideas.length){
  const marco=marco73(nombre)
  if(marco)ideas.push('me atrae '+marco.a,'pienso en '+marco.escena)
 }
 return {nombre,peso:lista[0]?.peso??0,ideas}
}
const arte=/\b(?:musica|cancion|cine|pelis?|peliculas?|libros?|libreria|novela|leer|pintura|poema|arte|chiste|broma|cuento|serie|cantar|ritmo|melodia|letra|dibujar)\b/u
const reserva=/\b(?:pagar|paga|accidente|herida|enfermo|hospital|cuantos?|cuantas?|debe|deben|deberia|suicidio|suicidarme|matar|morir|salud|medicina|medicamento|tratamiento|medico|dolor|deuda|invertir|renunciar|divorcio|despido|mudarme|demanda|droga|adiccion|embarazo|peligro|arma|drogas|programacion|calcular|define|demuestra|capital|resultado|cantidad|recuerda|recuerdas|olvida|aprende|guarda|nombre|significa|llama|memoria|identidad|robot|humano|sentimientos|sientes|emociones|verdadero|falso|correcto|incorrecto)\b/u
const pide=/\b(?:prefieres|preferirias|eliges|elegirias|escoges|escogerias|elije|elige|escoge|decidete|decantarias|votas|te quedas|te quedarias|te gusta[n]?|te late|te atrae|te convence|te va mas|eres (?:mas )?de|te inclinas|te interesa mas|te apetece|se te antoja|tu (?:\w+ )?(?:favorit|preferid)[oa]|tus favorit[oa]s)\b/u
const reciproca=/\b(?:y (?:a |para )?(?:tu|ti|vos)|(?:tu|vos) (?:que|cual|con cual|de que|por cual)|de que lado|cual (?:es |seria )?el tuyo|que opinas|que piensas|tu opinion|cual es tu postura)\b/u
const gusto=/\b(?:prefiero|me (?:gustan?|encantan?|fascinan?|quedo con)|soy (?:mas )?de|mi \w+ favorit[oa]|le[s]? gana[n]? a|es mejor que|antes que)\b/u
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

// Cortar por límites de cláusula y operadores de elección. Se mantiene la
// ortografía de los dos sintagmas, incluso con términos desconocidos.
function separar(q,n){
 if(!/\b(?:o|u|entre|versus|vs|gana[n]? a|mejor que|antes que)\b/u.test(n))return
 const comparar=/\b(?:les? ganan? a|es mejor que|son mejores que|antes que|vs|versus)\b/u.test(n)
 // La pregunta final puede contener su propia disyunción o remitir a la
 // frase anterior. Buscar desde el final evita arrastrar los preámbulos.
 const trozos=q.split(/[¿?¡!.;,:]/u).reverse()
 for(const t of trozos){
  const entre=/\bentre\b/iu.test(t)
  const partes=t.trim().split(entre?/\s+(?:o|u|y)\s+/iu:/\s+(?:o|u|les? ganan? a|es mejor que|son mejores que|antes que|vs|versus)\s+/iu)
  if(partes.length!==2)continue
  const izq=partes[0].split(/\s+/u),p=izq.map(normal59)
  let i=p.findLastIndex(x=>/^(?:entre|elegir|escoger|decidir|decides|propones|prefieres|preferirias|eliges|elegirias|escoges|escogerias|elige|escoge|prefiero|quedo|gusta|gustan|atrae|late|convencen?|quedas|quedarias|eres|votas|mas|mejor|franky|oye|tu|vos)$/u.test(x))
  // «Qué prefieres para ... el A o el B». Si hay un encuadre dentro
  // de la propia pregunta, usar el último determinante o el núcleo
  // reconocible. No recortar la acción de una opción en infinitivo.
  const resto=p.slice(i+1)
  const encuadre=resto.length>4||/^(?:para|cuando|durante|despues|si|hoy|en|al)$/u.test(resto[0])
  if(encuadre&&!/(?:ar|er|ir)(?:me|te|se)?$/u.test(resto[0])){
   const det=resto.findLastIndex(x=>/^(?:la|el|los|las|un|una|unos|unas)$/u.test(x))
   const nucleo=resto.findLastIndex(x=>rasgos.has(raiz59(x))&&x!=='te')
   if(det>0&&resto.length-det<=4&&nucleo<=det+1)i+=det
   else if(nucleo>0)i+=nucleo
   else if(!comparar)continue
  }
  let a=izq.slice(i+1).join(' ').replace(/^(?:de|por|con|m[aá]s) /iu,'')
  let b=partes[1].split(/\s+(?:cuando|si |para (?:ti|viajar|ir|comer|salir|cenar|desayunar)|al viajar|en (?:el|la) |para ti|al final|cu[aá]l|qu[eé] |t[uú] |por qu[eé]|porque|aunque|en tu caso|y t[uú])/iu)[0]
  if(/^de /iu.test(b))b=b.slice(3)
  a=limpio23(a);b=limpio23(b)
  if(!a||!b||normal59(a)===normal59(b)||[a,b].some(x=>x.length>55||/^(?:si|no|menos|mas|bien|mal|nada|yo|tu|algo|que|como|es|son|puede|puedo|debo|deberia|hay|tengo|sabes|lo|se|a quien|donde|cual|quien|cuanto|me|va)(?: |$)/u.test(normal59(x))))continue
  if(/\b(?:es|son|era|eran|tienen?|tenga|esta|estan|fue|mide|queda|dice|dijo|sirve|vale|sabe|puede|quiero|necesito|preocupa|debo|pienso|crees|verdad|vive)\b/u.test(normal59(a+' '+b)))continue
  if((comparar||entre)&&!pide.test(n)&&!reciproca.test(n)&&!rasgosDe(a+' '+b).length)continue
  if(!comparar&&!pide.test(n)&&!entre&&!reciproca.test(n)){
   if(!/[¿?]/u.test(q)&&!rasgosDe(a+' '+b).length||palabras(a).length>4||palabras(b).length>4)continue
  }
  const minuscula=x=>rasgosDe(x).length?x[0].toLowerCase()+x.slice(1):x
  return [minuscula(a),minuscula(b)]
 }
}

function detectar(q,a,ultimo){
 const n=a.n
 if(!n||n.length>310||reserva.test(n.replace(/te llama (?:mas )?la atencion/gu,''))||/\d|[=<>]/u.test(q)||/\b(?:mi|mis) (?:gustos|preferencia|favoritos)\b/u.test(n))return
 const anterior=ultimo?.postura
 const opciones=separar(q,n)
 if(opciones&&!arte.test(normal59(opciones.join(' '))))return opciones
 if(iniciativa(n))return anterior?.tema&&!cambio.test(n)?'seguir':'abrir'
 if(arte.test(n))return
 if(anterior&&a.p.length<=16&&!a.malo){
  const menciona=anterior.opciones.some(o=>coincide(n,o.nombre))
  const sigueTema=/^(?:y |pero |a mi |yo )/u.test(n)&&a.p.length<=7
  const breve=/^(?:va|si|ok|bueno|claro|dale|mas|sigue|adelante|cuenta)(?: pues| va)?$/u.test(n)
  if(menciona&&a.hay('prefiero elijo gusta yo quedo soy')||breve||seguir.test(n)&&!a.hay('hoy ayer paso')||reciproca.test(n)&&a.p.length<7&&!rasgosDe(q).length)return 'seguir'
  if(sigueTema&&menciona)return 'seguir'
  if(sigueTema&&!pide.test(n)&&rasgosDe(q).length)return 'alternativa'
  if(pide.test(n)&&a.p.length<7&&!rasgosDe(q).length&&!categoria(n))return 'seguir'
 }
 if(pide.test(n)&&!a.hay('opinar escuchar preguntas consejos platicar hablar conversar'))return 'directa'
 if(reciproca.test(n)&&(gusto.test(n)||gusto.test(ultimo?.a?.n??'')||ultimo?.a&&separar(ultimo.q,ultimo.a.n)))return 'reciproca'
 if(gusto.test(n)&&rasgosDe(q).length&&!a.malo&&!/[¿?]/u.test(q)&&!a.hay('pero porque aunque conmigo contigo escuchar escuches favorito favorita'))return 'gusto'
}
export function pideOpinion73(q,a,ultimo){
 return !!detectar(q,a,ultimo)
}
function coincide(n,s){
 return palabras(s).some(w=>w.length>2&&!/^(?:las|los|del|por|con|una|que|mas|sin|para|algo|dia)$/u.test(w)&&(' '+n+' ').includes(' '+w+' '))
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
   'si tuviera que escoger algo para compartir, dejaría que la otra persona escogiera primero',
   'mi voto cambiaría si con eso alguien se quedara fuera del plan'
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
function continuar(c){
 // Clonar el historial de argumentos. Una revisión de postura no puede
 // cambiar lo que FRANKY había defendido hace dos turnos.
 const previo=c.ultimo.postura
 const p={...previo,foco:previo.voto,usadas:[...previo.usadas]}
 const {n,hay}=c.a
 const actual=p.voto,otra=1-actual,par=p.opciones.length===2
 let elegido=p.opciones.findIndex(o=>coincide(n,o.nombre))
 if(hay('primero primera'))elegido=0
 else if(par&&hay('segundo segunda ultimo ultima'))elegido=1
 else if(par&&lado.test(n)&&!hay('razon motivo ejemplo argumento'))elegido=otra
 const niega=hay('no nunca tampoco')&&hay('quiero gusta gustan convence haria elijo prefiero')
 if(par&&niega&&elegido>=0){
  const libre=1-elegido
  p.foco=libre
  c.postura=p
  return 'Entonces queda '+p.opciones[libre].nombre+'. '+cap23(razon(p,libre))+'.'
 }
 const cambia=par&&hay('cambia cambiate cambiemos invierte reconsidera')&&!hay('no')
 const defiende=hay('defiende defiendela defiendelo argumenta favor convencerme')&&elegido===otra
 const debate=par&&(defiende||lado.test(n)&&!hay('yo prefiero razon motivo ejemplo argumento')||elegido===otra&&/[¿?]/u.test(c.q)&&!hay('cambias'))
 const respuesta=hay('yo mi prefiero gusta gustaria ambas dos quedo elijo primera segunda')||gusto.test(n)
 c.postura=p
 if(cambia){
  p.voto=p.foco=otra
  return 'Va, cambio mi voto. Ahora elijo '+p.opciones[otra].nombre+'. '+cap23(razon(p,otra))+'.'
 }
 if(debate){
  const i=elegido<0?otra:elegido
  p.foco=i
  return 'También hay razones para elegir '+p.opciones[i].nombre+'. '+cap23(razon(p,i))+'.'
 }
 if(par&&hay('ambos ambas dos mezclar mezcla mezclo combinar junto juntas juntos')&&!hay('cual no nunca tampoco')){
  return 'Podemos probar las dos. Yo empezaría por '+p.opciones[actual].nombre+' y dejaría '+p.opciones[otra].nombre+' para después.'
 }
 const yo=p.opciones[actual].nombre
 if(hay('cambiarias cambiaria cambiar')){
  return 'Cambiaría a '+(par?p.opciones[otra].nombre:'otro plan')+' si fuera la única forma de hacerlo en compañía.'
 }
 if(previo.foco!=null&&previo.foco!==actual&&!reciproca.test(n)&&!pide.test(n)&&hay('por porque sigue continua mas')){
  p.foco=previo.foco
  return fin23(cap23(razon(p,p.foco)))
 }
 const motivo=razon(p,actual)
 if(hay('mantienes seguro segura insistes convenceme cambias discrepo postura defiende')||n.includes('no estoy de acuerdo')){
  return 'Sigo prefiriendo '+yo+'. '+cap23(motivo)+'.'
 }
 if(respuesta&&elegido>=0){
  if(elegido!==actual)return 'Ahí nos dividimos. Yo sigo con '+yo+'. '+cap23(motivo)+'.'
  return 'En eso coincidimos. '+cap23(motivo)+'.'
 }
 if(hay('porque')||n.includes('por que'))return fin23(cap23(motivo))
 if(iniciativa(n)&&p.tema)return 'Me interesa '+yo+'. '+cap23(motivo)+'.'
 if(reciproca.test(n)||pide.test(n))return 'Yo prefiero '+yo+'. '+cap23(motivo)+'.'
 return fin23(cap23(motivo))
}
function objeto(q){
 const t=q.split(/(?:\b(?:prefiero|encanta[n]?|gusta[n]?|fascina[n]?|late|prefieres|eliges|escoges|atrae|convence|apetece|antoja|preferir[ií]as|elegir[ií]as|escoger[ií]as|gustar[ií]a)|(?:soy|eres) (?:m[aá]s )?de|(?:quedo|quedas) con)\s+/iu).at(-1)
 return limpio23(t.replace(/^[¿¡]+/u,'').split(/[.,?!¿;]|\s+(?:y (?:a |para )?(?:t[uú]|ti|vos)|porque|aunque|pero|por qu[eé])\b/iu)[0]).replace(/^(?:m[aá]s |mucho |tanto )+/iu,'')
}
function categoria(n){
 const ws=palabras(n)
 return favoritos.find(([ks])=>ws.some(k=>ks.has(k)))?.[1]
}
export function opinar73(c){
 const {a,q,ultimo,modo}=c
 if(modo.escucha)return null
 const acto=detectar(q,a,ultimo)
 if(!acto)return null
 if(acto==='abrir')return proponer(c)
 if(acto==='seguir')return continuar(c)
 if(acto==='alternativa'){
  const p=ultimo.postura
  const nombre=objeto(q).replace(/^(?:y si |y |pero |yo )/iu,'')
  const o=alternativa(nombre)
  if(!o.ideas.length)return null
  const base=p.opciones[p.voto]
  const revision={opciones:[base,o],voto:0,foco:1,usadas:[...p.usadas]}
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
   p.usadas=anterior.usadas
    .filter(s=>p.opciones.some(o=>o.ideas.includes(s)))
   if(anterior.opciones.length===2&&opciones.every(x=>anterior.opciones.some(o=>normal59(o.nombre)===normal59(x)))){
    p.voto=opciones.findIndex(s=>normal59(s)===normal59(anterior.opciones[anterior.voto].nombre))
    p.tema=anterior.tema
   }
  }
  const nombre=p.opciones[p.voto].nombre
  c.postura=p
  const eleccion=/^\w*(?:ar|er|ir)(?:me|se|te|lo|la)?\b/u.test(normal59(nombre))?'Yo preferiría ':'Yo elijo '
  return eleccion+nombre+'. '+cap23(razon(p,p.voto))+'.'
 }
 if(arte.test(normal59(origen)))return null
 const favorito=/\b(?:prefieres|eliges|elegirias) para\b/u.test(a.n)||a.hay('favorito favorita favoritos favoritas preferido preferida')||/\b(?:que|cual) (?:tipo de |clase de )?\w+ (?:te|prefieres|eliges|escoges|elegirias|escogerias)/u.test(a.n)
 const nombre=favorito?categoria(a.n):objeto(origen)
 if(!nombre||nombre.length>74||!nombre.match(/\p{L}/u))return null
 const p=nueva([nombre])
 if(!p.opciones[0].ideas.length)return null
 c.postura=p
 const argumento=razon(p,0)
 if(favorito)return 'Elegiría '+nombre+'. '+cap23(argumento)+'.'
 if(acto==='gusto')return fin23(cap23(argumento))
 if(acto==='reciproca'||gusto.test(a.n))return 'A mí '+(/\bno me gusta/u.test(normal59(origen))?'sí':'también')+'. '+cap23(argumento)+'.'
 return 'Sí, '+argumento+'.'
}
