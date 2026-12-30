// Juego verbal efímero. La misma escena puede contarse, representarse con
// voces o ampliarse en otro turno. Los personajes se leen del interlocutor.
// Ninguna de estas conjeturas es un dato que deba aprender el perfil.
import {leer} from './escenaCotidiano73.mjs'
import {grupo,articulo} from './semlexico72.mjs'
import {normal59} from './indice59.mjs'
import {cap23} from './hilo23.mjs'

const condicional=w=>/(?:ar|er|ir|dr|br|rr|har|ser)ia(?:s|n|mos)?$/u.test(w)
const irreal=w=>/(?:iera|iese|uese|uera|ara|ase)(?:s|n|mos)?$/u.test(w)&&w.length>4&&!['para','cara','casa','clase','primavera','primera'].includes(w)
const habla='dirias diria dirian responderia responderian escribiria escribirian contestaria contestarian gritarias gritaria gritarian'
const juegoVerbal=({hay})=>hay('juego juegos juega juguemos jugar chiste chistes broma bromas mezcla fusiona junta combina combinar inventa inventame')&&
 hay('palabras palabra calambur retruecano retruecanos nombres')
function intencion(q,a,ultimo){
 const {p,n,hay}=a
 const copula=a.eje==='aislamiento'&&a.marcas?.length===1&&a.marcas[0]==='fueras'&&hay('si')
 if(!q||p.length>65||hay('triste tristeza suicida llanto suicidas')||a.malo&&!copula||a.ironia||hay('accidente enfermedad suicidio acoso abuso hospital salud medico dolor crisis emergencia fallece morir muriera muero lastimar violencia droga drogas peligro cancer daño perder luto enfermo enferma fiebre medicamentos pastillas pastilla medicina sobredosis hospitalizada sangrar daños muerte muerto muerta adiccion agredio denuncia suicidarme acosa maltrato maltrata perdiera falleciera morirme burlaron burlarse llorando confundido angustia ansiedad panico depresion deuda deudas divorcio despedido despedida despido')||
  hay('olvida recuerda recuerdas recordame recuerdame aprende memoriza registra significa explicame explica calcula resuelve demuestra traduce define analiza resume corrige enunciado problema ecuacion velocidad gravedad fuerza energia temperatura presion experimento')||
  hay('adios chau chao bye gracias')||n.includes('nos vemos')||n.includes('nos leemos')||
  hay('consejos consejo ayuda ayudame debo deberia deberias conviene preocupa necesito escuchame desahogarme soluciones')||
  hay('cambio cambiemos otro')&&hay('tema asunto')||
  hay('nada sin no deja basta')&&hay('imagines inventes risa broma bromas chiste chistes gracia juegues')||
  n.includes('sin trabajo')||n.includes('perder el')||n.includes('no es broma')||n.includes('en serio')||n.includes('de verdad')&&hay('pregunto digo')||
  hay('prefieres prefiero gusta gustan elegirias escogerias favorita favorito opinas recomiendas')&&!hay('si imaginemos imagina imaginate'))return ''
 if(juegoVerbal(a)&&!hay('entiendo entender explicas sabes'))return 'palabras'
 if(hay('chiste chistes broma bromas')&&hay('cuentame dime inventa hazme haz otro cuenta inventate'))return 'chiste'
 if(hay('dice dijo diria dirian')&&hay('que')&&hay('otro otra')&&hay('un una')&&hay('le a')&&/[?¿]/u.test(q))return 'dialogo'
 const ant=ultimo?.juego
 const pregunta=/[¿?]/u.test(q)
 const imagina=hay('imaginate imagina imaginemos fantaseemos')||hay('imaginas imaginarias')&&hay('te')
 const personaje=hay('personificar personifica personificamos humaniza')||
  hay('personalidad caracter voz oficio vida')&&hay('cada tendria tendrian tuvieran tuviera propia propio propias propios darles darle ponerle ponerles')||
  hay('persona personas humanos humano humana humanas personajes personaje')&&(hay('fueran fuese fuera fuesen')||hay('como')&&hay('imagina imaginemos imaginate imaginas imaginarias seria serian'))
 if(personaje&&!hay('yo mi me nosotros'))return 'personaje'
 const si=p.indexOf('si')
 const condicion=si>=0&&p.slice(si+1).some(irreal)
 const inventar=hay('inventemos inventate inventa inventarias inventando invento')&&hay('historia historias cuento final escena vidas vida explicacion personaje teoria')
 const voz=hay(habla)
 if(condicion&&(p.some(condicional)||pregunta&&p[0]==='y'||imagina||voz)){
  if(hay('trabajo dinero mudara mudaras mudarme pareja casara casarme novio novia examen empresa renunciar renunciara inversion gente pais tierra sol planeta aire agua')&&!voz&&!imagina&&
    !hay('hablar hablaran hablaria cantaran cantasen volaran volar bailaran magia magico magica'))return ''
  return 'fantasia'
 }
 if(imagina&&!hay('no nunca ni cuanto tanto cantidad situacion problema sentiria sentirias sientes siento deber debo dificil real')&&
  (pregunta||hay('imagina imaginate imaginemos'))&&p.length>=3)return 'imagina'
 if(inventar||hay('teoria version hipotesis')&&hay('tu tuya inventa inventarias')&&
  (ant||ultimo?.a?.hay?.('vi observe encontre paso aparecio descubri note mire tope vimos')))return 'inventa'
 if(ant&&ant.tipo!=='anecdota'){
  if(voz||hay('harias haria harian seria serian tendria tendrian pasaria podria ocurriria')&&pregunta||
    p.some(condicional)&&hay('mio mia tuyo tuya mios mias yo el ella ese esa')||
    p.length<=8&&hay('sigue continua despues luego mas otro otra tu tuyo tuya tuyos tuyas tambien')&&
    (p.length<=3||hay('paso pasaria pasa sigue final inventa opcion version cuenta cuentame')))return 'sigue'
  if(ant.tipo==='personaje'&&(hay('es son seria serian parece parecen')&&hay('como ese esa aquel aquella un una unos unas')||
    p.length<=6&&p[0]==='y'&&pregunta))return 'personaje'
 }
 if((a.risa&&!q.includes(':)')||hay('graciosisimo graciosisima hilarante')||hay('risa')&&hay('morimos mori ataque dio daba'))&&
  !pregunta&&p.length>=3&&!ultimo?.a?.malo&&!hay('bromeaba bromeando sarcasmo ironia burla burlan'))return 'anecdota'
 return ''
}

export function pideJuego73(q,a,ultimo){
 return !!imaginarCharla73({q,a,ultimo})
}

// Convertir determinantes y posesivos al punto de vista de quien contesta.
// Evitar tratar como nombre el verbo que sigue a un clítico.
const omitir=grupo('que en como si por con para de sin y o pero despues nunca casi algo todo toda tan mas menos muy mismo misma otro otra quien cual cuando no ya bien nada mio mia tuyo tuya suya suyo nosotros ustedes ellos ellas yo te le les lo se me nos ahora siempre tambien solo gran personaje persona personajes personas historia historias chiste broma palabra palabras juego version teoria idea opinion nombre nombres vez cosa mundo reves lado fin frente final principio cantidad mitad primer primera nuevo nueva')
const inicio=grupo('mi mis tu tus su sus el la las los un una unos unas al del otro otra estos estas esos esas')
const cliticos=grupo('la las los')
const posesivo=grupo('mi mis tu tus')
function actores(xs){
 const roles=[]
 for(let i=1;i<xs.length;i++){
  const x=xs[i],d=xs[i-1].k
  if(!inicio.has(d)||omitir.has(x.k)||articulo.has(x.k)||x.n!==null||x.k===','||x.k.length>25)continue
  if(cliticos.has(d)&&x.persona&&(i===1||['ya','me','se','te','no','que','y'].includes(xs[i-2]?.k)))continue
  if(x.persona&&['ser','haber','ir','tener','estar','hacer','decir'].includes(x.v))continue
  const a=d==='su'||d==='sus'?d:posesivo.has(d)?(d.startsWith('m')?'tu':'mi')+(d.endsWith('s')?'s':''):
   ['la','una','otra'].includes(d)?'la':['estas','esas','unas','las'].includes(d)?'las':['estos','esos','unos','los'].includes(d)?'los':'el'
  roles.push({texto:a+' '+x.t,plural:a.endsWith('s'),k:x.k,i})
 }
 return roles
}

// Campos de acción. De una misma interacción salen una medida extrema y la objeción de quien se vería afectado.
const campos=[
 ['sonido','sonido ruido sonar oir escuchar resonar resonarian estruendo alboroto gritar bulla escandalo bullicio trueno retumbar','repartir tapones en la entrada','Hasta los vecinos de enfrente llevan el compás','Ya van tres vecinos pidiendo otra canción'],
 ['escena','actuar escenario concierto musica bailar cantar cancion baile tocar ensayar guitarra coro opera orquesta recital','vender boletos para el ensayo','Era la prueba de sonido y ya piden otra','La próxima va con letra y todo'],
 ['viaje','volar volaran volasen volara flotar caminar viajar correr volador voladores alas vuelo pasear conducir manejar aterrizar saltar','poner semáforos hasta en las nubes','Otra vez hay que pagar estacionamiento','A la vuelta me voy por el atajo'],
 ['sueño','descansar dormir soñar almohada sueño siesta roncar cama despertador despertar madrugada','declarar la siesta deporte olímpico','Me despertaron para preguntarme si dormía bien','Cinco minutos más y rompo el récord'],
 ['comida','comer pan cena desayunar cocinar servir alimento comida cenar beber almorzar apetito cocina merendar menu sabor postre desayuno','ponerle candado al refrigerador','La degustación salió bien, falta la comida','Exijo una segunda prueba de calidad'],
 ['trabajo','trabajar jefe trabajo cobrar empleo empresa negocio oficina reunion horario empleado empleados contratar sueldo descanso','cobrar por cada minuto de reunión','Esto pudo ser un mensaje','Nos vemos el lunes de la próxima vida'],
 ['juicio','calificar nota puntos puntuar opinar criticar critica opinion evaluar puntuacion recomendar recomendacion reseña valorar','abrir una ventanilla de quejas para las quejas','Excelente atención, sobre todo cuando hago ruido','El servicio es lento si no insisto cada cinco minutos'],
 ['tiempo','tiempo detener parar congelar pausa segundo minuto reloj hora horario dia semana retroceder adelantar','cobrar las horas extra por adelantado','Llegué temprano y ahora tengo que esperar el doble','Mi reloj va bien, el mundo lleva prisa'],
 ['secreto','pensamientos mente pensar adivinar secreto invisible invisibles esconder desaparecer espiar silencio','vender candados para los pensamientos','Esto se queda entre nosotros y los tres de atrás','Estoy haciendo como que no me entero'],
 ['voz','hablar hablaran hablara hablasen hablase charlar conversar contestar decir contar voz hablarian hablaria mensaje carta escribir llamar platicar','pedir turno hasta para decir buenos días','Por fin puedo contar mi versión','Tengo una lista de quejas desde hace años'],
 ['autoridad','mandar dominar gobernar presidente alcalde rey reina jefe jefa dueño dueña director directora lider decidir','ponerle horario a las órdenes','El primer decreto es que me traigan un sillón','Que conste en actas que yo ya lo había dicho']
].map(([tipo,pistas,medida,...voces])=>({tipo,pistas:grupo(pistas),medida,voces}))
function campo(xs){
 let mejor=null,peso=0
 for(const f of campos){
  let valor=0
  for(const x of xs)if(f.pistas.has(x.raiz)||f.pistas.has(x.k)||x.v&&x.k!=='como'&&f.pistas.has(x.v)||
    irreal(x.k)&&f.pistas.has(x.k.replace(/(?:ara|ase)(?:s|n|mos)?$/u,'ar')))valor++
  if(valor>peso){mejor=f;peso=valor}
 }
 return mejor
}

// Acrónimos por solapamiento. A falta de sílabas comunes se intercambian
// los ataques de la primera sílaba. La grafía del usuario se conserva.
const material=grupo('con entre mezcla mezclar junta juntar fusiona combina combinar de sobre y mas o para la las el los un una palabras palabra nombre nombres favor por favor gracias algo haz hazme inventa inventame juego juegos chiste chistes un otro otra usa usando puedes')
function fusion(a,b){
 const x=a.toLowerCase(),y=b.toLowerCase()
 for(let i=Math.min(x.length-1,y.length-1);i>=2;i--){
  if(normal59(x.slice(-i))===normal59(y.slice(0,i)))return x.slice(0,-i)+y
 }
 const corte=s=>s.match(/^[^aeiouáéíóúü]*[aeiouáéíóúü]+/u)?.[0]?.length
 const i=corte(x),j=corte(y)
 if(!i||!j||j===y.length||i===x.length)return x+'-'+y
 const mezcla=x.slice(0,i)+y.slice(j)
 return mezcla===x||mezcla===y?x+'-'+y:mezcla
}
function palabras(xs,ant){
 const j=xs.findLastIndex(x=>material.has(x.k)&&!['el','la','y','o','mas','los','las','un','una','de','favor','para','por','gracias'].includes(x.k))
 const palabras=xs.slice(j+1).filter(x=>!material.has(x.k)&&x.k.length>=3&&x.k.length<22).map(x=>x.t)
 const par=palabras.length>=2?palabras.slice(-2):palabras.length?[palabras[0],'siesta']:ant?.par||['cafetera','terapia']
 return ant?.par&&palabras.length<2?[...par].reverse():par
}
const caracteres=[
 ['llega antes de que abran','finge que acaba de llegar para no parecer impaciente'],
 ['dice que solo se queda cinco minutos','ayuda a recoger las sillas al final de la noche'],
 ['organiza la salida del grupo','pregunta a última hora dónde quedamos'],
 ['suelta un «yo de eso no sé nada»','ya tiene una presentación con fotos'],
 ['pide un minuto de silencio','lo aprovecha para abrir una bolsa de papas']
]
const aSujeto=s=>s?.startsWith('el ')?'al '+s.slice(3):'a '+s
const deSujeto=s=>s?.startsWith('el ')?'del '+s.slice(3):'de '+s
function representar(actor,rasgo,paso){
 const {texto:rol,plural}=actor
 const [proposito,giro]=caracteres[paso%caracteres.length]
 if(rasgo)return 'Yo voto por '+rol+'. '+(plural?'En ese grupo siempre hay alguien que ':'Me juego algo a que ')+proposito+' y luego '+giro+'.'
 return 'Me imagino '+aSujeto(rol)+(plural?' como un grupo que ':' como esa persona que ')+proposito+' y luego '+giro+'.'
}
function verboDe(xs){
 return xs.find(x=>x.v&&['ar','er','ir'].some(r=>x.k.endsWith(r))&&
  !['imaginar','hacer','poder','querer','ser','haber','tener','estar','ir'].includes(x.v))
}
function dato(roles,ant){
 const nuevo=roles.filter(r=>r.k!==ant?.actor?.k)
 return nuevo.at(-1)||roles.at(-1)
}

export function imaginarCharla73(c){
 const {q,a,ultimo,modo={},historia=[]}=c
 if(modo.escucha||modo.sinEco)return null
 const tipo=intencion(q,a,ultimo)
 if(!tipo)return null
 const {hay,p}=a
 const ant=ultimo?.juego
 const si=p.indexOf('si')
 const xs=leer(q)
 const parte=si>=0&&tipo==='fantasia'?xs.slice(xs.findIndex(x=>x.k==='si')+1):xs
 const roles=actores(parte)
 // 'Cada X', 'a Lola' y 'si X pudiera' introducen sujetos sin artículo.
 const i=parte.findIndex((x,i)=>x.k==='cada'||x.k==='a'&&parte[i-1]?.v==='imaginar')
 if(i>=0&&parte[i+1]&&!inicio.has(parte[i+1].k)&&!omitir.has(parte[i+1].k)){
  const x=parte[i+1]
  roles.unshift({texto:x.t,k:x.k,plural:false,i:i+1})
 }
 if(tipo==='fantasia'&&!roles.length&&irreal(parte[1]?.k||'')&&/^\p{Lu}/u.test(parte[0]?.t)){
  const x=parte[0]
  roles.push({texto:x.t,k:x.k,plural:false,i:0})
 }
 const previos=ultimo?.q?leer(ultimo.q):[]
 const pasado=actores(previos)
 const personal=hay('tuyo tuya tuyos tuyas')
 const propio=hay('mio mia mios mias')
 const sigue=tipo==='sigue'||tipo==='fantasia'&&(personal||propio)
 const actor=sigue&&ant?.actor||roles[0]||(sigue?ant?.actor:null)
 const foco=dato(roles,ant)
 const previo=campos.find(x=>x.tipo===ant?.campo)
 const actual=campo(parte)
 const f=sigue&&previo||actual||((tipo==='anecdota'||tipo==='imagina')?campo(previos):null)
 const paso=(ant?.paso??-1)+1
 const escena={tipo,actor,campo:f?.tipo,paso,reparto:ant?.tipo==='personaje'?ant.reparto:undefined}
 const salir=(s,extras={})=>{
  if(!s||historia.slice(-3).some(t=>t.r===s))return null
  c.juego={...escena,...extras}
  return s
 }
 if(tipo==='palabras'||tipo==='chiste'||tipo==='sigue'&&ant?.par){
  const par=tipo==='sigue'?[...ant.par].reverse():palabras(xs,ant)
  const [a,b]=par
  const mezcla=fusion(a,b)
  return salir('«'+cap23(mezcla)+'». Así suena cuando «'+a+'» y «'+b+'» se pelean por el mismo espacio en el diccionario.',{par})
 }
 if(tipo==='dialogo'){
  if(roles.length<2)return null
  const [uno,dos]=roles
  return salir(cap23(uno.texto)+' le susurra '+aSujeto(dos.texto)+' «'+(f&&f.tipo!=='voz'?f.voces[paso%2]:'Haz como que somos normales, que nos están usando para un chiste')+'».')
 }
 if(tipo==='inventa'){
  const pista=dato(roles)||pasado.at(-1)
  if(!pista)return null
  const detalle=pista.texto
  const extra=pasado.length>1&&pasado[0].k!==pista.k?' Y '+pasado[0].texto+(pasado[0].plural?' iban':' iba')+' de incógnito.':''
  return salir('Mi teoría es que '+detalle+(pista.plural?' eran':' era')+' la contraseña para entrar a una fiesta secreta.'+extra,{actor:pista})
 }
 if(tipo==='personaje'||tipo==='imagina'&&p.indexOf('como')<p.indexOf('imaginas')&&hay('como')&&!hay('que si')||ant?.tipo==='personaje'&&tipo==='sigue'){
  const candidatos=[...roles,...(ant?.reparto||[])]
  const reparto=[...new Map(candidatos.map(x=>[x.k,x])).values()].slice(0,5)
  const rasgo=hay('cual quien')&&hay('mas menos seria serian')
  const elegido=rasgo?reparto.find(r=>r.k!==ant?.actor?.k)||reparto[0]:reparto[0]
  if(elegido){
   if(tipo==='personaje'&&!/[¿?]/u.test(q)&&!ant&&hay('cada')){
    return salir('Ya me imagino la reunión. Por cada '+elegido.texto.split(' ').at(-1)+' habría una versión distinta de lo que pasó.',{tipo:'personaje',reparto:[],actor:null})
   }
   return salir(representar(elegido,rasgo,paso),{tipo:'personaje',actor:elegido,reparto})
  }
 }
 const verbo=verboDe(parte)
 const locutor=personal?(hay('tuyas')?'Las mías':hay('tuyos')?'Los míos':hay('tuya')?'La mía':'El mío'):actor&&cap23(actor.texto)
 const voz=hay(habla)
 if(tipo==='anecdota'||propio&&sigue){
  const extra=foco?.texto
  if(propio&&sigue&&f){
   const causa=extra?'Por lo '+deSujeto(extra):'Por ese detalle'
   if(f.tipo==='juicio')return salir(causa+' seguro que pide hablar con la gerencia. Y la gerencia eres tú.')
   return salir((extra?'Y luego viene lo '+deSujeto(extra)+'. ':'')+'Hasta me imagino la réplica. «'+f.voces[paso%2]+'».')
  }
  if(hay('reves')&&extra)return salir('Jajaja, '+extra+' acaba'+(foco.plural?'n':'')+' de inaugurar una tendencia. Mañana todo el mundo igual.')
  if(hay('deje olvide quedaron olvidado olvidada')&&extra){
   const objeto=roles.find(r=>r.i>parte.findIndex(x=>x.k==='deje'||x.k==='olvide'))||foco
   return salir('Jajaja, '+objeto.texto+' ya '+(objeto.plural?'estaban':'estaba')+' por salir en un anuncio de «Se busca».')
  }
  // Reírse con la persona exige una acción en el turno y un detalle
  // que permita exagerarla. Un sustantivo suelto no basta.
  if(extra&&hay('poner pongo puse llevar lleva vestir usar estrenar ponerse pondre ponerle')&&hay('aun todavia falta siquiera sin no')&&hay('le se')){
   return salir('Jajaja, con '+extra+' ya sería para pedirle un autógrafo.')
  }
  if(extra&&hay('sin')&&hay('sali fui viaje llegue corri'))return salir('Jajaja, '+extra+' se '+(foco.plural?'tomaron':'tomó')+' el día libre justo hoy.')
  if(f?.tipo==='escena'&&hay('sabia sabe saben recuerda acuerda nota reconoce descubre')&&ultimo?.a?.hay?.('invento inventar inventarme cambio olvido improvisar improviso improvisando')){
   return salir('Jajaja, ahí toca decir que era la versión en vivo.')
  }
  if(f?.tipo==='escena'&&hay('cante canto bailo baile ensaye'))return salir('Jajaja, '+f.voces[paso%2]+'.')
  if(f?.tipo==='sueño'&&hay('dormi dormido dormida ronque desperte'))return salir('Jajaja, eso ya cuenta como entrenamiento para '+f.medida+'.')
  return null
 }
 if((voz||personal)&&locutor){
  const dicho=f?.voces.find(v=>!ultimo?.r?.includes(v)&&!historia.slice(-2).some(x=>x.r?.includes(v)))||f?.voces[paso%2]||'Tengo pruebas de lo que pasa cuando nadie mira'
  return salir(locutor+' '+((personal?hay('tuyos tuyas'):actor?.plural)?'dirían':'diría')+' «'+dicho+'».')
 }
 const iVerbo=parte.indexOf(verbo)
 const complemento=parte.slice(iVerbo+1,iVerbo+5)
 const corte=complemento.findIndex(x=>x.k===','||x.k==='y'||x.k==='que'||x.k==='como'||x.k==='si'||condicional(x.k))
 const accion=verbo&&[verbo,...(corte<0?complemento:complemento.slice(0,corte))].map(x=>x.t).join(' ')
 if(hay('harias fueras fueses pudieras pudieses')){
  if(f&&verbo)return salir('Probaría a '+accion+' a escondidas. En cuanto se corra la voz, van a '+f.medida+'.')
  if(foco&&hay('fueras fueses'))return salir('De ser '+foco.texto+', pediría un doble para los días en que no me apetezca hacer de '+foco.texto.split(' ').at(-1)+'.')
 }
 if(f&&actor){
  if(sigue)return salir('Y '+actor.texto+' ya '+(actor.plural?'tendrían':'tendría')+' lista la réplica. «'+f.voces[paso%2]+'».')
  if(tipo==='imagina'&&f.tipo==='sonido')return salir('¡Con semejante orquesta habría que '+f.medida+'! '+f.voces[paso%2]+'.')
  if(tipo==='imagina'&&hay('trabajar vivir estudiar mudarme trabajo escuela'))return null
  return salir('Con '+actor.texto+' habría que '+f.medida+'. Ya me imagino la primera protesta. «'+f.voces[paso%2]+'».')
 }
 if(f&&verbo)return salir('Para empezar, habría que '+f.medida+'. Y eso solo para poder '+accion+' en paz.')
 if(verbo&&tipo==='fantasia'&&hay('pudieran pudieramos pudiese pudiesen pudiesemos')&&actor&&actor.i<iVerbo){
  const quien=actor.texto+' '+(actor.plural?'podrían':'podría')
  return salir('Al principio '+quien+' '+accion+' por diversión. Al mes ya habría un campeonato mundial.')
 }
 if(actor&&tipo==='imagina'&&hay('al como'))return salir(representar(actor,false,paso),{tipo:'personaje'})
 return null
}
