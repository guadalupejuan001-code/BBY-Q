// Comprensión afectiva local. Se conserva la trayectoria de la conversación
// (qué estaba pasando y qué cambió), sin guardar citas ni rasgos personales.
import {leerAfecto73} from './maticesCharla73.mjs'
import {emociones73,etiquetas,matiz73,coletilla73} from './afectoDiscurso73.mjs'
export {matiz73}

const nombresDia='lunes martes miercoles jueves viernes sabado domingo sabados domingos'.split(' ')
const dias={miercoles:'miércoles',sabado:'sábado',sabados:'sábados'}
function referenciaTiempo(p){
 const i=p.findIndex((w,i)=>nombresDia.includes(w)&&['los','cada'].includes(p[i-1]))
 return i<0?'':p[i-1]+' '+(dias[p[i]]??p[i])
}

// El alcance del contexto caduca si no hay señales de continuidad. Una
// pregunta con una tarea o una petición de opinión se deja al diálogo general.
export function acompanar73(c){
 const {q,modo={},historia=[],tipo}=c
 const a=c.a??leerAfecto73(q),{n,p,hay}=a
 const ultimo=c.ultimo??historia.at(-1)
 const pregunta=/[¿?]/u.test(q)
 const valida=/\b(?:se entiende|me entiendes|tiene sentido|es normal|esta mal|es raro|estoy exagerando|es posible sentir|se puede sentir)\b/.test(n)
 const retorica=coletilla73(q)||/(?:tu crees|te imaginas|puedes creerlo|que tal|te parece justo|como ves|verdad|a poco)$/.test(n)&&p.length>4
 const cambio=/\b(?:cambia\w* de tema|otra cosa|por cierto|habl\w* de algo|dejemos eso|pasemos a|a proposito de)\b/.test(n)
 if(/^si\s/i.test(q.trim())||cambio||pregunta&&!valida&&!retorica||c.solicitaConsejo||
  ['vida','reciproco','memoria','propia','peticion','interaccion','iniciativa','cambio','lectura','razon','nombre','despedida'].includes(tipo)&&!valida&&!retorica||
  /^(?:dime|haz|escribe|define|explicame|traduce|dame|calcula|resuelve|que significa|cuanto|como puedo|en (?:la|el) (?:historia|libro|cuento|pelicula) )\b/.test(n))return null
 // Una breve indicación sobre cómo responder no interrumpe el relato.
 const previo=ultimo?.afecto??(ultimo?.origen==='preferencias'?historia.at(-2)?.afecto:null)
 const fondo=previo?.fondo
 const lectura=emociones73(q)
 const {tiene,relacion,principal,otra,negado,tercero}=lectura
 const con=k=>tiene.has(k)
 const personal=hay('yo me mi mis siento tuve tengo ando estoy nos estamos pongo senti traigo hoy acabo soy estaba ayer quisiera quiero necesito')
 const relato=personal||relacion||negado||/\b(?:que|vaya) (?:paz|alegria|emocion|ilusion|alivio|rabia|coraje|tristeza|disgusto|gusto)\b/.test(n)||fondo||valida||/[!¡]/u.test(q)||p.length<4||con('logro')||con('valor')||hay('vengo llevo llevaba llore lloro llorar he fui sali volvi')
 const ultimas=historia.slice(-5).map(x=>x.r)
 const abre=modo.preguntas!==false&&!modo.escucha&&!modo.corto&&!ultimo?.r?.includes('?')&&!valida&&
  !hay('desahogarme desahogar escucharme leeme escuchame escuches preguntes preguntas')
 function responder(eje,texto,detalle='',base=eje){
  // Un eco del contexto por sí solo no renueva su vigencia.
  const pasos=base===fondo&&!con(base)?(previo?.pasos??0)+1:0
  c.afecto={eje,fondo:pasos>=4?null:base,pasos}
  return texto+(detalle&&!modo.corto?' '+detalle:'')
 }
 const alternar=(...xs)=>xs.find(t=>!ultimas.some(x=>x?.includes(t)))||xs[0]
 // Los nombres en la réplica también respetan el alcance. Nombrar
 // «miedo» por unos nervios o «alivio» por paz cambia la intensidad.
 function nombre({k,w}){
  if(/^decepcion/.test(w))return 'decepción'
  if(/^nervios/.test(w))return 'nervios'
  if(/^orgull/.test(w))return 'orgullo'
  if(/^celos/.test(w))return 'celos'
  return ({ansiedad:'ansiedad',angustia:'angustia',enojo:'enojo',coraje:'coraje',ilusion:'ilusión',
   verguenza:'vergüenza',frustracion:'frustración',paz:'paz',calma:'calma',disgusto:'disgusto'})[w]||etiquetas[k]
 }
 const matiz=e=>nombre(lectura.lista.findLast(t=>t.k===e)||{k:e})
 const conector=hay('y tambien pero igual aun ademas encima hasta luego todavia siempre antes entonces ahora apenas ya desde justo cuando nada menos mas tampoco aquel aquella alli ahi eso asi nomas')
 const rutina=referenciaTiempo(p)
 const costumbre=rutina||hay('siempre diario costumbre rutina años noches mañanas tardes juntos juntas solia todos todas cada')
 const compartir=hay('compartir compartirlo contar contarlo contarle contartelo contarselo decirlo hablar hablarlo platicar desahogarme soltarlo')
 const espera=hay('ahorita ahora hoy todavia aun despues luego mañana pensar decidir futuro')
 const limite=/\b(?:(?:no|tampoco|ni) (?:me )?(?:quiero|quisiera|apetece|interesa|tengo ganas|estoy para)|(?:estoy )?sin ganas|prefiero no)\b/.test(n)
 const elige=hay('pedir pide pidio quiere decidio eligio empieza empezo prefiere')
 const distancia=hay('mudarse muda mudara mudanza lejos distancia irse despedida despedirnos adios')||
  /\b(?:se (?:me )?(?:va|van|ira)|me voy|nos vamos) (?:lejos|a vivir|a otra|a otro|del pais|de casa|para siempre)\b/.test(n)
 const cariño=/\b(?:(?:lo|la|los|las) (?:amo|quiero|adoro|queremos)|quiero mucho a|amo a)\b/.test(n)
 const cuidado=hay('cuidar cuiden cuido cuidaba cuidando cuidarla cuidarlo cuidarles cuidarlos pendiente atendiendo atender turnamos turnarnos relevo')
 const intensidad=hay('poco poquito tantito algo menos mas bastante medio mejor')
 const descanso=hay('dormi dormir dormimos descansar descanse descansa descanso descansamos')&&hay('fin logre pude consegui seguidas corrido tranquilo tranquila bien')&&!hay('no nunca sin')
 const compartirPena=hay('pena verguenza culpa')&&hay('contar decirlo admitirlo reconocerlo admitir reconocer')
 const doble=hay('tambien pero aunque aun vez raro rara mismo misma mezcla mientras tiempo dos igual')
 const crece=hay('hijo hija hijos hijas niño niña nieto nieta adolescente mayor creciendo crecen crecio')
 const sorpresa=hay('sorpresa giro inesperado inesperada resulta resulto sorpreson twist')||/\b(?:no era|era otro|era otra|me equivoque|me confundi)\b/.test(n)
 const logroInicial=hay('primera primer primero debut estrene debute')&&!hay('no nunca mal fatal ultimo ultima')&&
  (con('logro')||hay('consegui logre gane termine publique vendi estrene debute alcance celebro celebre')||
   /[¡!]/.test(q)&&/\bmi primer(?:a)?\b/.test(n)&&con('alegria'))
 const hizo=hay('hice cree cosi pinte dibuje escribi teji arme cocine prepare construi fabrique diseñe invente inventando improvise')&&hay('yo mismo misma manos propia propio')
 const mejora=/\b(?:aflojo|cedio|solte|disminuyo|relaje|tranquilice)\b/.test(n)&&hay('me ya poco menos mas algo')&&!hay('no nunca sin ni pero aunque')
 const humor=a.risa&&!a.ironia
 if(hay('duele dolor dolio')&&hay('cabeza brazo pierna costado garganta espalda estomago rodilla cuello pecho muela'))return null
 if(con('llanto')&&hay('risa carcajadas risas'))return null
 if(/\b(?:salio|salieron|fue) (?:muy |tan |bien )?(?:mal|fatal|pesimo|horrible)\b/.test(n)&&!hay('no nada'))tiene.add('golpe')
 if(descanso&&!tiene.size&&hay('fin logre pude consegui seguidas corrido'))tiene.add('calma')
 if(hay('humo hervir explotar exploto reviento reventar hierve')&&hay('echo echa sangre estoy punto siento ganas')&&!hay('no nunca'))tiene.add('ira')
 if(hay('temblaba temblaban tiembla tiemblan temblando sudaban paralice paralizado paralizada')&&hay('me manos piernas cuerpo voz pulso rodillas')&&!hay('frio fiebre enfermedad'))tiene.add('temor')
 const emocional=con('envidia')||con('pena')||con('llanto')||con('fatiga')||con('ira')||con('temor')||con('golpe')||con('duelo')||con('soledad')
 if(!relato&&!humor&&!logroInicial)return null
 if(!tiene.size&&!valida&&!hay('estoy siento tengo ando')&&/\b(?:ella|el|ellos|ellas|alguien|personaje|mi \p{L}+) (?:tiene|esta|siente|llora|se siente)\b/u.test(n))return null
 // Pausas y límites se aplican antes de interpretar un malestar.
 if(hay('guardar guardarme reservo reservarme mio mia privado privada detalles entrar hablar contar contarte compartir')&&
   (limite||hay('reservarme guardarme reservo')||/\bme (?:la |lo )?(?:quiero|prefiero|voy a) guardar\b/.test(n))&&!hay('futuro decidir pensar')){
  return responder('espacio','Claro. Eso te lo puedes quedar para ti.','Podemos hablar de otra cosa cuando quieras.',null)
 }
 if(hay('preguntas preguntes preguntando preguntar')&&hay('abruman abruma cansan molestan agobian saturan sobran demasiadas'))
  return responder('pausa','Aquí estoy. Te leo sin preguntarte nada.','',fondo||'pausa')
 if(hay('consejos soluciones consejo sugerencias instrucciones')&&hay('no sin cero nada basta')){
  return responder('pausa','Te escucho. Dejamos las soluciones para otro momento.','',fondo||'pausa')
 }
 if(fondo&&limite&&espera&&hay('pensar decidir decidirlo planear futuro mas adelante despues'))return responder('pausa','Claro, ahora no hace falta decidir nada.',fondo==='duelo'?'Podemos quedarnos un rato con los recuerdos.':'Te escucho.',fondo)
 if(fondo&&!tiene.size&&compartir&&hay('sentir sentirlo sentirme permitirme soltarlo desahogarme ordenar explicarme medir cuidar palabras')){
  return responder('pausa','Aquí puedes decirlo como te salga.','Tómate tu tiempo.',fondo)
 }
 if(con('duelo')&&relato)return responder('duelo','Lo siento mucho.',modo.escucha?'Aquí estoy contigo.':'Si te nace contarme cómo era, te leo.')
 if(relacion){
  const actual=nombre(principal),antes=nombre(otra)
  if(relacion==='grado')return responder(principal.k,alternar(
   'Suena a que sentiste sobre todo '+actual+'.',
   'Entiendo, lo que más sentiste fue '+actual+'.'))
  if(principal.k==='calma')return responder('calma','Qué bueno que ahora sientas '+actual+'.')
  return responder(principal.k,'Al principio sentías '+antes+' y ahora sientes '+actual+'.',
   principal.k==='alegria'?'Me alegra leerte así.':'Vaya cambio.')
 }
 if(fondo==='duelo'&&!con('logro')&&!con('ira')){
  if(humor&&!emocional)return responder('recuerdo','Jajaja, qué bonito poder recordarlo con una sonrisa.','',fondo)
  if(hay('todavia aun sigue sigo costumbre pasa vuelvo acuerdo olvido veces')&&!compartir&&!emocional)
   return responder('recuerdo','Qué difícil cuando la costumbre sigue ahí.', 'Por un instante es como si nada hubiera cambiado.',fondo)
  if(!emocional&&(compartir||costumbre||hay('era hacia tenia decia encantaba gustaba daba siempre')||p.some(w=>/aba$/.test(w))))
   return responder('recuerdo',alternar('Qué bonito que me cuentes esos detalles.','Se nota el cariño con que lo recuerdas.'),humor?'Hasta dan ganas de reírse contigo.':'',fondo)
 }
 // «Mejor» puede calificar una amistad o un resultado. Buscamos la
 // señal de alivio cerca del verbo y descartamos el malestar que persiste.
 const cambia=/\b(?:me (?:siento|encuentro|quede) (?:un poco |mucho )?mejor|estoy (?:algo |un poco |mucho )?mejor|se me (?:quito|paso|bajo)|ya (?:puedo respirar|me calme|me tranquilice)|(?:ya|ahora) (?:siento|tengo|me da) menos)\b/.test(n)
 if(cambia&&(fondo||emocional)&&!hay('no tampoco nunca pero aunque')&&!con('duelo'))
  return responder('calma',alternar('Me alegra que haya aflojado un poco.','Qué bueno que ya sientes algo de alivio.'))
 if((con('ira')||con('temor')||con('pena')||fondo)&&mejora&&(intensidad||hay('tranquilice relaje')||compartir))
  return responder('calma',compartir?'Qué bueno que soltarlo te haya dado un poco de aire.':'Me alegra que haya aflojado un poco.')
 if(con('calma')&&hay('solte desahogue contarlo decirlo hablarlo')&&!emocional)
  return responder('calma',alternar('Qué alivio poder soltarlo.','Se siente el cambio al leerte.'),modo.escucha?'Gracias por confiarme eso.':'')
 if(con('calma')&&intensidad&&fondo&&!emocional&&!compartirPena&&!con('culpa')&&!con('temor'))return responder('calma','Qué bueno que estés un poco más en calma.',modo.escucha?'Aquí sigo.':'')
 if(con('calma')&&(con('culpa')||compartirPena)||fondo==='calma'&&compartirPena)
  return responder('calma','Entiendo que cueste decirlo.',cuidado?'Qué alivio poder dejar el cuidado en otras manos un rato.':'También se vale disfrutar de ese respiro.')
 if(cuidado&&(con('alegria')||con('calma'))&&con('pena')&&hay('no sin lejos fuera')&&hay('estar ahi alli cerca presente'))
  return responder('mezcla',valida?'Sí, se entiende.':'Claro que pueden ir juntas.','Puede darte gusto que haya ayuda y a la vez dolerte no estar ahí.','calma')
 if(cariño&&hay('espacio tiempo descanso silencio soledad ratito casa descansar')&&(con('ausencia')||con('fatiga')||doble))
  return responder('mezcla','Puedes querer muchísimo a alguien y también echar de menos tu propio espacio.','','calma')
 if((con('ausencia')||distancia)&&hay('todavia aun antes siquiera anticipado anticipada')&&hay('ni no irse va vaya van vaya ido'))
  return responder('ausencia','A veces empiezas a extrañar a alguien en cuanto imaginas cómo será su ausencia.')
 if(distancia&&(con('alegria')||fondo==='alegria'||fondo==='llanto'||con('llanto'))&&(con('llanto')||previo?.eje==='llanto'||con('pena')||doble))
  return responder('ausencia','Ah, también viene una despedida.', 'Ahora entiendo mejor por qué te conmovió tanto.')
 if(con('llanto')&&fondo==='duelo'&&con('alegria'))
  return responder('llanto','Qué bonito que en medio de las lágrimas también haya alegría.','','duelo')
 if(con('llanto')&&(con('alegria')||hay('hermosa hermoso preciosa precioso bello bella increible emotivo emotiva bonito bonita')))
  return responder('llanto','Qué momento tan intenso.',abre?'¿Qué sentiste cuando te salieron las lágrimas?':'A veces se junta tanto que salen las lágrimas.','alegria')
 const par=[...tiene].filter(e=>etiquetas[e])
 if(par.length===1&&!negado&&!tercero&&etiquetas[fondo]&&fondo!==par[0]&&hay('pero tambien aunque ademas')&&!hay('ahora antes ya cambio sino realidad'))par.unshift(fondo)
 if(par.length>=2&&(doble||valida||con('alegria')||con('calma'))&&!a.ironia){
  const [uno,dos]=par.slice(-2)
  if(par.includes('envidia')&&par.includes('alegria'))return responder('mezcla','Puedes alegrarte por alguien y desear algo así para ti también.','','envidia')
  return responder('mezcla',(valida?'Sí, se entiende. ':'')+'Puedes sentir '+matiz(uno)+' y '+matiz(dos)+' a la vez.','',dos)
 }
 if(fondo==='envidia'&&con('alegria')&&!emocional)
  return responder('mezcla','Se puede sentir envidia y alegrarse de corazón por alguien.','Una cosa no borra la otra.','envidia')
 if(con('envidia'))return responder('envidia','Cuesta admitir que sientes '+matiz('envidia')+'.','Gracias por decirlo con tanta franqueza.')
 if(con('ausencia')&&relato){
  if(hay('enojo enojado enojada enfado enfadado enfadada rabia coraje')&&!con('ira'))
   return responder('ausencia','Ah, es la nostalgia.', 'A veces uno extraña cómo eran las cosas antes.')
  return responder('ausencia',alternar('Se siente esa nostalgia al leerte.','Hay recuerdos que dan gusto y duelen un poquito a la vez.'))
 }
 if(fondo==='ausencia'&&costumbre&&!emocional&&!con('logro')){
  const tiempo=rutina&&!modo.sinEco?rutina:'tantas veces'
  return responder('recuerdo','Claro, después de compartir algo '+tiempo+', cuesta imaginar que cambie.','','ausencia')
 }
 if(fondo==='ausencia'&&humor&&!emocional)return responder('recuerdo','Jajaja, cómo cambian las cosas.', 'Y qué cariño hay en cómo lo cuentas.',fondo)
 if(fondo==='ausencia'&&hay('antes cuando niño niña chiquito chiquita pequeño pequeña infancia')&&!emocional)
  return responder('recuerdo','Qué bonito recuerdo.', 'Ahora entiendo mejor lo que extrañas.',fondo)
 // Importa el sentido del cambio. Un nuevo revés no equivale a repetir
 // la primera queja, y la risa no convierte un daño en un chiste.
 const autoria=hay('credito merito idea trabajo propuesta esfuerzo proyecto plan diseño informe obra invento investigacion')&&
  hay('suyo suya suyos suyas robo quitaron apropio adueño copio plagio robaron')
 const esfuerzo=hay('dias semanas meses horas años llevaba llevabamos desvele trabaje trabajando preparando')
 if(autoria&&(fondo==='ira'||esfuerzo||personal))
  return responder('ira','Qué coraje que alguien más se lleve el crédito.',esfuerzo?'Con todo el tiempo que le dedicaste…':'')
 if((fondo||modo.escucha)&&hay('minimizar minimizo exagero exageraba exagerando dramatico dramatica exagerada exagerado exageras exageracion')&&hay('dijo dicen decir dijeron trataron segun'))
  return responder('ira','Y encima tener que defender cómo te sientes. Eso desgasta.')
 if(fondo==='ira'&&(retorica||hay('encima todavia colmo ademas faltaba remate'))&&!con('alegria')&&!con('calma'))
  return responder('ira',alternar('Uf, por si fuera poco.','Vaya manera de rematar el día.'),retorica?'Entiendo tu coraje.':'')
 if(con('ira')&&/\b(?:ni (?:siquiera )?(?:un |una )?(?:perdon|disculpa)|no (?:me pidio perdon|se disculpo)|sin (?:pedir )?disculpas)\b/.test(n))
  return responder('ira','Qué frustrante que ni siquiera haya habido una disculpa.')
 if(con('ira')&&/\b(?:lo que|es que|porque|cuando)\b/.test(n))
  return responder('ira',alternar('Ah, ahí está lo que de verdad te molestó.','Entiendo por qué eso te da tanta rabia.'))
 if(con('ira')&&relato)return responder('ira',alternar('Uf, se nota el coraje.','Sí que da rabia.','Qué frustrante.'),abre&&p.length<7?'¿Qué pasó?':'')
 if(fondo==='calma'&&!emocional&&costumbre&&(cuidado||hay('turnos relevo pendiente')))
  return responder('fatiga','Con razón te vino tan bien ese respiro.', 'Estar pendiente tanto tiempo cansa.','calma')
 if(con('calma')&&relato)return responder('calma',descanso?'Qué alivio poder dormir así por fin.':
  alternar(hay('paz tranquilidad')?'Qué gusto disfrutar de esa tranquilidad.':'Qué bueno que hayas tenido ese respiro.','Se siente esa calma al leerte.','Me alegra que tengas ese ratito de paz.'))
 const valor=fondo==='valor'||con('valor')
 const nervios=con('temor')
 const pese=hay('aunque pese igual hasta incluso aun tampoco pero')||hay('no sin')&&hay('fui sali deje pare abandone rendi renuncie huir correr corriendo rendirme')
 if(valor&&nervios&&!con('alegria'))return responder('valor','Y aun con los nervios, te animaste.','Eso ya tiene mérito.')
 if(valor&&hay('gusto disfrute alegro orgullosa orgulloso')&&pese)
  return responder('valor','Ah, lo que te gustó fue que seguiste adelante incluso cuando algo salió distinto.')
 if(valor&&hay('invente inventando improvisando improvise improvisamos improvisar'))
  return responder('valor','¡Y hasta te salió improvisar!',hay('nos conmigo juntos juntas ayudo hizo sumo acompañaron acompaño')?'Qué gusto que alguien más se sumara.':'')
 if(con('logro')&&hay('cuenta considero merece veo significa vale'))
  return responder('logro','¡Claro que cuenta!',valor?'Te atreviste a hacerlo a pesar de los nervios.':'Qué gusto que estés reconociendo lo que hiciste.')
 if(con('valor'))return responder('valor','¡Qué gusto que te animaras!',abre?'¿Cómo fue dar ese paso?':'')
 if(con('temor')&&con('logro'))return responder('logro','¡Lo conseguiste! Y tiene sentido que también te dé nervios.')
 if(con('temor')&&hay('mas peor')&&hay('dicen dijeron insiste asegura aseguran repiten tranquilizar')&&!negado)
  return responder('temor','Uf, escuchar eso parece aumentar tus nervios.')
 if(a.ironia&&!con('duelo'))return null
 if((con('logro')||logroInicial)&&!emocional&&!con('culpa')&&!con('ausencia')&&!con('calma')){
  if(hay('desde tras despues')&&hay('ruptura terminamos rompi divorcio separacion termine deje perdi')){
   return responder('cambio','Hacías algo por primera vez desde entonces.',abre?'¿Cómo se sintió para ti?':'Eso puede remover muchas cosas.')
  }
  if(doble&&hay('duro dura dificil dificilisimo complicado complicada exigente cuesta reto'))
   return responder('logro','¡Felicidades por dar ese paso!','Y sí, lo que viene suena exigente.')
  const estreno=!modo.sinEco&&logroInicial&&q.match(/\bmi\s+(primer(?:a)?\s+\p{L}{3,22})\b/iu)?.[1]
  const inicio=alternar(estreno?'¡Tu '+estreno+'!':logroInicial?'¡Qué emoción esa primera vez!':'¡Felicidades!',
   esfuerzo?'¡Valió la pena tanto esfuerzo!':'¡Eso merece celebrarse!','¡Qué gusto que lo hayas conseguido!')
  if(esfuerzo||hay('intentos costo costado'))return responder('logro',inicio,'Con todo lo que te costó, qué gusto verlo hecho realidad.')
  return responder('logro',inicio,abre?'¿Cómo fue ese momento?':'')
 }
 if((con('alegria')||fondo==='logro'||fondo==='alegria')&&compartir&&!emocional)
  return responder('alegria','¡Qué gusto que me lo cuentes!', 'Hay alegrías que dan ganas de compartir en cuanto pasan.')
 if(fondo==='logro'&&!emocional){
  const duda=hay('creia pense pensaba dudaba esperaba imaginaba segun juraba')&&hay('no ni nadie nunca jamas imposible')
  if(duda)return responder('logro','¡Y mira qué sorpresa!', 'Con lo poco que te lo esperabas, debió de sentirse increíble.')
  if(hizo)return responder('logro','¡Y encima lo hiciste tú!', 'Eso le da un gusto especial.')
  if(humor)return responder('logro','Jajaja, ¡se me contagia la emoción!')
  if(hay('costar costo intentos tiempo esfuerzos meses años fin tardaba tarde tardo'))
   return responder('logro','Con todo lo que te costó, qué gusto que haya llegado el momento.')
 }
 if((fondo==='alegria'||fondo==='logro')&&!emocional&&hay('quedamos acordamos celebramos festejamos juntos juntas')&&hay('mañana hoy luego vamos tarde noche celebrar festejar'))
  return responder('alegria','¡Y ya hay plan para disfrutarlo en compañía!')
 if(con('alegria')&&hay('sonrisa sonrisita sonreir')&&!emocional)
  return responder('alegria',alternar(humor?'Jajaja, qué gusto que te sacara una sonrisa.':'Qué gusto leerte con esa sonrisa.','¡Hasta se contagia la alegría!'))
 if(con('alegria')&&hay('orgullo orgullosa orgulloso')&&!emocional)
  return responder('alegria',alternar('Se nota ese orgullo al leerte.','Qué bonito que puedas disfrutarlo así.'))
 if(con('alegria')&&/\bpor (?:ella|ellas|ellos|el)$/.test(n)&&!emocional)
  return responder('alegria','Se nota cuánto te alegra que le vaya bien.')
 if(con('alegria')&&relato&&!emocional)return responder('alegria',alternar('¡Me da gusto por ti!','¡Qué bonito leerte así!','Se te nota la ilusión.'),abre&&!compartir&&!hay('no nada porque cuando por al tanto hasta')&&p.length<8?'¿Qué fue lo que más ilusión te hizo?':'')
 if(con('temor')&&relato){
  if(c.meta&&c.costo||c.nuevaMeta||c.nuevoLimite)return null
  return responder('temor',alternar(hay('nervios nervioso nerviosa temblaban temble nudo')?'Uf, esos nervios se sienten en todo el cuerpo.':'Entiendo que te inquiete.',
   'Cuesta estar con esa preocupación.','Aquí estoy contigo.'),abre&&!hay('que porque cuando')?'¿Qué es lo que más vueltas te da en la cabeza?':'')
 }
 if(fondo==='anecdota'&&!emocional){
  if(humor)return responder('anecdota',alternar('Jajaja, ¡qué buena respuesta!','Jajaja, eso sí que no me lo esperaba.'))
  if(sorpresa)return responder('anecdota','¡Ay, no! Ahora entiendo la risa.',abre?'¿Y luego?':'')
  if(conector||hay('vi hizo dije iba era pense mande crei envie'))
   return responder('anecdota','Ya me imagino la escena…',abre?'¿Y qué pasó?':'')
 }
 if(humor&&!emocional&&personal&&(hay('paso cuento contar ocurrio hice imaginas adivina verguenza pena')||sorpresa))
  return responder('anecdota','Jajaja, ahora sí me dio curiosidad.',abre?'¿Qué pasó?':'')
 if(con('fatiga')&&relato){
  const trabajo=hay('trabajo curro chamba oficina empleo turno')
  return responder('fatiga',alternar(trabajo?'Suena a que el trabajo te está dejando sin energía.':'Suena agotador.','Se te ha juntado mucho.'),abre?'¿Qué te está pesando más?':'')
 }
 if(fondo==='fatiga'&&a.eco&&!hay('no ni'))return responder('fatiga','Y otra vez lo mismo. Con razón estás sin energía.')
 if(con('pena')&&relato){
  if(hay('bien orden perfecto genial')&&(hay('aunque pese')||/\b(?:aun asi|de todos modos|sin embargo)\b/.test(n)))
   return responder('pena','A veces el ánimo sigue bajo aunque en apariencia todo vaya bien.')
  const incierto=/\b(?:no (?:se|entiendo) (?:bien )?por que|sin (?:una? )?(?:razon|motivo|causa)|nada en particular)\b/.test(n)
  return responder('pena',incierto?'Hay días en que se apaga el ánimo sin que sepas bien por qué.':alternar('Siento que estés pasando por eso.','Sí que pesa ese bajón.','Hay días en que el ánimo cuesta mucho levantarlo.'),
   incierto||!abre?alternar('Te leo, sin prisa.','Aquí estoy contigo.',''):'¿Te dan ganas de hablar de lo que pasó?')
 }
 if(con('soledad')&&relato)return responder('soledad','Qué duro sentirse así de lejos de los demás.','Aquí te leo.')
 if(con('llanto')&&relato)return responder('llanto',humor?'Se te salió la emoción entre risas y lágrimas.':'Se ve que te removió mucho.',abre&&!humor?'¿Qué te pasó por dentro?':'')
 if(con('golpe')&&relato)return responder('golpe',hay('plantado plantada')?'Uf, qué coraje que te dejaran esperando.':alternar('Uf, qué mal trago.','Qué decepción.','Vaya golpe.'),esfuerzo?'Y más con el tiempo que le dedicaste.':'')
 if(con('culpa')&&relato)return responder('culpa','Cuesta hablar de algo que te pesa así.','Gracias por contármelo.')
 if(fondo&&(fondo==='pena'||fondo==='fatiga'||fondo==='pausa')){
  if(hay('cuesta imposible dificil ganas fuerzas esfuerzo energia agotador')&&hay('me sin ni hasta apenas poco nada'))
   return responder('fatiga','A veces hasta lo de todos los días cuesta un mundo.','',fondo)
  if((modo.escucha||modo.preguntas===false||previo.eje==='pausa')&&(personal||conector))
   return responder('pausa',alternar('Aquí estoy contigo.','Te leo, sin prisa.','Aquí sigo.'),'',fondo)
 }
 // Transiciones en la familia. La noticia puede dar gusto, nostalgia o
 // ambas cosas. Antes de que lo cuente la persona no se elige por ella.
 if(crece&&elige&&hay('solo sola solos solas amigos amigas independiente irse mudarse aparte fuera')&&personal)
  return responder('cambio','Vaya, va haciendo sus propios planes.',abre?'¿Cómo te cayó escucharlo?':'')
 if(fondo==='cambio'&&hay('normal natural comun logico esperable ley vida mayor crecer edad'))
  return responder('cambio','Sí, es parte de crecer. Y aun sabiendo eso, puede moverte un montón.')
 return null
}
