// Un índice de escenas personales para la charla. Separa el objeto de una
// anécdota de quién la cuenta, la cita de lo que pasó y el tiempo del relato.
import {grupo} from './semlexico72.mjs'
import {recursosRelato72 as relato} from './relato72.mjs'
import {normal59} from './indice59.mjs'
import {literal73} from './maticesCharla73.mjs'
import {analizarVerbo56} from './verbos56.mjs'

const articulo={mi:'tu',mis:'tus',nuestra:'su',nuestro:'su',un:'el',una:'la',el:'el',la:'la',los:'los',las:'las',al:'el',del:'el',esa:'esa',ese:'ese',sus:'sus',su:'su',unas:'las',unos:'los'}
const tiempo=grupo('hoy ayer ahora anoche mañana antes luego cuando semana dia mes año momento meses rato tiempo minutos horas años sabado domingo lunes martes miercoles jueves viernes')
const vacio=grupo('asi algo eso nada todo mucho muy tan poco vez veces rato parte cosa cosas otro otra lado dias dia cual como ninguno misma mismo nombre gusto vida verdad problema que fin yo tu él sabia bien mal cuenta realidad paso tipo primero segundo tercera ultima ultimo')
const separa=grupo('a de del al en por para durante con sin hasta antes entre despues un una que la los las lo y si donde tambien pero no aunque cuando ya se mas porque o como me te le ha este esta eso')
const gente=grupo('hermano hermana papa mama amiga amigo hijo hija abuelo abuela niño niña sobrino sobrina novia novio vecina vecino esposo esposa tio tia familia primo prima jefe jefa profesor profesora compañero compañera gente compañeros amigos amigas pareja')
const nexos=grupo('me yo mi mis nosotros nos ando traigo llegue vengo estoy tengo hoy ayer mañana anoche andamos acabo estabamos venia estabais quede sali tenia fui hacer fuimos aca osea apenas ya ahorita era despues pues jaja y entonces bueno ademas incluso pero de')
const cierre=grupo('termine acabe final resulta resulto quedo resultaron termino resolvio logre soluciono porfin fin')
const citas=grupo('dijo dije dice contestaron pregunto preguntaron respondi respondio puso escribio conto contaron pidio salio grito')
const giros=grupo('aunque pero pese embargo total alfinal resulta volvio acabo ironia termino')
const accion=grupo('dejar decir estudiar practicar bailar guardar encontrar comprar poner hacer probar escuchar conocer perder traer mudar viajar vender salir empezar tocar comer leer escribir regalar dar intentar volver adoptar')
const retorno=grupo('retomando volviendo hablando regresando retomemos volvamos regresemos')
const trato=grupo('preguntes preguntas preguntando interrogatorio preguntarme preguntaras preguntones interrogues interrogando cuestionario entrevista')
const soporte=grupo('consejo consejos soluciones sugieras opines aconsejar ayudes aconsejes recomendaciones sugerencias recomendarme arreglar resolver solucion solucionarlo arreglarlo opinion opiniones')
const niego=grupo('no sin nada menos basta tampoco cero evita evitemos pares harta harto cansan abruman abruma agobian agobia sobran agota abrume dejes')
const cuenta=grupo('platicando contar contarlo contarte contartelo hablar desahogarme contarle contarselo platicar desahogo decirlo soltarlo contarme')
const contiene=(p,g)=>p.some(k=>g.has(k))
function verbo(x){
 if(!x)return false
 return x.v!==x.k&&analizarVerbo56(x.t).some(t=>!!t.persona&&!t.sinTilde)
}
const nombre=x=>x&&!vacio.has(x.k)&&!separa.has(x.k)&&!tiempo.has(x.k)&&!verbo(x)&&!/^([0-9]+|[yu]a|[msl]e)$/u.test(x.k)
function escena(q,a){
 const xs=relato.leer(q),p=xs.map(x=>x.k)
 const temas=[]
 for(let i=0;i<p.length-1;i++){
  const det=articulo[p[i]]
  if(!det||typeof det!=='string'||!nombre(xs[i+1]))continue
  if(xs[i+1].k==='mejor'&&gente.has(p[i+2]))i++
  let j=i+1
  if(p[j+1]==='de'&&nombre(xs[j+2])&&xs[j+2].k!=='mi')j+=2
  const texto=det+' '+xs.slice(i+1,j+1).map(x=>x.t).join(' ')
  if(texto.length>45)continue
  const quien=gente.has(p[i+1])
  const sitio=['en','hasta','desde','sobre','a'].includes(p[i-1])||p[i]==='al'
  const accionable=accion.has(xs[i-1]?.v)
  temas.push({texto,nucleo:p[i+1],quien,sitio,valor:+accionable*4+Number(det==='tu')+Number(!sitio)+Number(j>i+1)*2})
 }
 temas.sort((x,y)=>y.valor-x.valor)
 const cita=q.match(/[«“"]([^»”"\n]{3,72})[»”"]/u)?.[1]||''
 return {objeto:temas.find(t=>!t.quien)?.texto,persona:temas.find(t=>t.quien)?.texto,lugar:temas.find(t=>t.sitio)?.texto,
  centra:temas[0]?.texto,cita,pasado:p.some(k=>['ayer','anoche','antes'].includes(k))||xs.some(x=>/^(?:.+(?:aba|abamos|iamos|aron|ieron|aste|iste)|era|fue|fui|tenia)$/u.test(x.k)),
  dice:contiene(p,citas),giro:contiene(p,giros),final:contiene(p,cierre),
  propio:xs.some(x=>x.v!==x.k&&analizarVerbo56(x.t).some(t=>t.persona===1&&!t.sinTilde))}
}
export function clasificarRelato73(q,a,ultimo){
 const {p,hay}=a
 const larga=p.length>=6,personal=hay('yo mi mis me ahora aca nos nosotros conmigo estoy ando tengo estaba traigo hoy ayer mañana acabo voy vengo osea nomas andaba ahorita termine fui sali vamos acabamos')
 const platican=!!ultimo&&(ultimo.persona||ultimo.escena||ultimo.postura||ultimo.juego||ultimo.afecto)
 const pide=/[?¿]/u.test(q)
 const escucha=contiene(p,cuenta)&&hay('solo nomas desahogarme nada queria necesitaba escuchar alguien decirlo')&&!hay('tema quieras elige opinas elijas')
 const prefiere=contiene(p,niego)&&(contiene(p,soporte)||contiene(p,trato))||escucha||hay('escuchame escuches acompañame leeme')
 const pregunta=contiene(p,trato)&&contiene(p,niego)
 const consejo=contiene(p,soporte)&&contiene(p,niego)||escucha
 const cierra=hay('adios bye chao despedida saludos cuides cuidate')||hay('vemos leemos hablamos platicamos')&&hay('nos luego mañana pronto despues rato')&&!pide
 const retoma=contiene(p,retorno)&&!!ultimo
 const ficha=hay('guardar guarda plan regla asocia ejemplo concepto recordar olvida aprende significa pregunta ejercicios teorias calcular programa define empieza usa escribe ejecuta hay cuantos cuantas suma resta prueba ordena resolver simulacion')
 const social=!pide&&!ficha&&(prefiere||cierra||larga&&(personal||platican||nexos.has(p[0]))||a.malo||a.bueno||retoma)
 return {social,pregunta,consejo,prefiere,retoma,cierra,personal}
}
const de=t=>t?.startsWith('el ')?'del '+t.slice(3):'de '+t
export function anecdota73(c){
 const {a,q,historia,ultimo,modo,tipo}=c
 const {hay,p}=a
 if(!c.persona||p.length<4||/[?¿]/u.test(q)||a.malo||a.bueno||a.ironia||['saludo','despedida','agradece','idea','opinion','reciproco','lectura','memoria','personal','iniciativa','abre','propia','rectifica','cambio','preferencia','opcion'].includes(tipo))return null
 if(c.nuevaMeta||c.nuevoLimite||hay('llamo llama llamaba nombre puse bautice adopte aprendi aprendiendo primera primer ofrecieron ofrecio propusieron propuso gusta fascina disfruto prefiero necesita significa entiendes'))return null
 const anterior=historia.filter(h=>h.persona&&h.escena).at(-1)
 const e=c.escena=escena(q,a)
 const prev=c.ancla?.pista&&c.ancla.h.escena?c.ancla.h.escena:anterior?.escena
 const objeto=e.objeto||e.persona,contexto=prev?.objeto||prev?.persona
 const exp=modo.sinEco?'':objeto
 const retoma=contiene(p,retorno)
 const h=historia.slice(-5)
 const preguntar=modo.preguntas&&!modo.escucha&&!ultimo?.r.includes('?')
 const salida=(t,b)=>t+(b&&preguntar?' ¿'+b+'?':'')
 const ya=s=>h.some(t=>t.r.startsWith(s))
 if(retoma){
  const fecha=p.find(t=>tiempo.has(t))
  const base=(fecha&&historia.filter(k=>k.persona&&k.a.p.includes(fecha)).at(-1))||(c.ancla?.pista&&c.ancla.h.persona?c.ancla.h:anterior)
  if(base&&!modo.sinEco)return salida('Ah, volvemos a lo '+(base.escena?.centra?de(base.escena.centra):'de «'+literal73(base.a.frase,55)+'»')+'.','Qué cambió desde entonces')
 }
 if(e.cita&&e.dice&&!modo.sinEco)return salida('Me llamó la atención ese «'+e.cita+'».',hay('dije le respondi')?'Cómo se lo tomó':'Qué contestaste')
 if(modo.escucha)return null
 if(hay('verte vernos verla verlo verlos encontre encontrarme reencontre encontrar topado tope')&&hay('años tiempo meses rato mucho')&&preguntar)return '¡Después de tanto tiempo! ¿Cómo fue ese reencuentro?'
 if(e.pasado&&anterior&&prev?.persona&&hay('no nunca')&&hay('era eran fue')&&prev.persona===e.persona)return salida('¡Uy! Y tú pensando que era '+e.persona+'.','En qué momento te diste cuenta')
 if(hay('antes entonces infancia chiquita chiquito niño niña años solia soliamos siempre')&&e.pasado&&p.length>=6){
  const detalle=exp&&e.objeto?' lo '+de(e.objeto):' ese momento'
  return salida('Con qué detalle recuerdas'+detalle+'.','Qué te lo trajo a la cabeza hoy')
 }
 if(hay('sigo seguimos siempre costumbre suelo')&&anterior&&p.length>=6&&!ya('Se te quedó')){
  return salida('Se te quedó la costumbre'+(exp&&e.objeto?' con '+e.objeto:'')+'.','Desde hace cuánto te pasa')
 }
 if(e.dice&&e.persona&&exp&&!ya('¿Y tú qué')){
  if(preguntar)return '¿Y tú qué le dijiste a '+e.persona+'?'
  return 'Me imagino tu cara al escuchar a '+e.persona+'.'
 }
 if(hay('porque pensaba creia segun pense imaginaba')&&hay('nadie nunca ni no tampoco')&&anterior?.a.bueno){
  return '¡Y tú pensando que no iba a pasar! Con razón te hizo tanta ilusión.'
 }
 if(e.giro&&anterior&&e.final){
  const motivo=exp&&e.objeto?' con '+e.objeto:''
  return salida('Vaya vuelta que dio la historia'+motivo+'.','Te lo esperabas')
 }
 if(hay('fue paso estaba vi veo sali fuimos fui encontro encontre volvi')&&!hay('mañana proximo pronto')&&e.lugar&&exp&&!ya('¿Y qué')){
  if(preguntar)return '¿Y qué fue lo que más te llamó la atención allí?'
  return 'Ya me estoy imaginando la escena.'
 }
 if((p.length>=7||e.propio)&&e.pasado&&exp){
  if(e.persona&&e.objeto&&!e.lugar&&preguntar)return '¿Y a ti cómo te cayó lo '+de(e.objeto)+'?'
  if(preguntar&&!ya('¿Y qué pasó'))return '¿Y qué pasó después con '+exp+'?'
  if(preguntar)return '¿Cómo acabó lo '+de(exp)+'?'
  if(anterior?.a.bueno&&!ya('Ahora entiendo'))return 'Ahora entiendo por qué te hizo tanta ilusión.'
 }
 if(!(p.includes('mañana')&&p[p.indexOf('mañana')-1]==='la')&&hay('mañana semanas pronto estreno planeo esperamos vamos quiero iremos veremos')&&e.objeto&&exp&&!e.pasado&&!ya('¡Ya')){
  return salida('¡Ya hay plan'+(hay('mañana')?' para mañana':'')+'!','Cómo se te ocurrió lo '+de(exp))
 }
 if(hay('primero principio empece empiezo empezamos he empezo hace estrene')&&p.length>6&&preguntar&&exp)return '¿Cómo empezó lo '+de(exp)+'?'
 if(hay('entonces ademas encima aparte ahora incluso resulta luego pero aunque por fin')&&anterior&&e.centra&&p.length>6&&exp){
  if(contexto&&contexto!==exp&&a.contraste&&preguntar)return '¿Y eso cambia lo que tenías en mente?'
  if(hay('encima ademas aparte incluso')&&anterior.a.malo)return 'Y con lo que ya traías, eso también se te juntó.'
 }
 if(!anterior&&hay('opinion teoria secreto chisme historia noticia cuento anecdota')&&p.length>=4&&preguntar)return 'A ver, me dio curiosidad. ¿Qué pasó?'
 if(!anterior&&e.persona&&preguntar&&exp)return '¿Y cómo fue eso con '+e.persona+'?'
 if(!anterior&&p.length>=6&&e.objeto&&preguntar&&exp)return e.lugar?'¿Cómo te fue?':'Cuéntame más de eso. ¿Cómo estuvo lo '+de(e.objeto)+'?'
 if(anterior&&!preguntar&&p.length>=5&&!ya('Te sigo.')){
  if(e.giro)return 'Ah, eso no lo vi venir.'
  if(anterior.a.malo)return 'Con lo que ya me contaste, se entiende que te afecte.'
  return 'Te sigo. '+(e.dice?'Me intriga qué pasó después.':'Ya me voy haciendo una idea.')
 }
 if(anterior&&p.length>=6&&preguntar&&!ya('¿Y luego'))return '¿Y luego qué pasó?'
 return null
}
