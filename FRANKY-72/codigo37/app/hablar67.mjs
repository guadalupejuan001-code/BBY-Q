import {readFileSync} from 'node:fs'
import {normal59 as n} from './indice59.mjs'
import {analizarVerbo56,conjugar56,lemas56} from './verbos56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {analizarFrase56,flexionarFrase56} from './lengua56.mjs'
const giros=new Map()
for(const linea of readFileSync(new URL('./datos/giros67.txt',import.meta.url),'utf8').trim().split('\n')){
 const [nombre,idea,ejemplo,pista]=linea.split('|')
 giros.set(n(nombre),{nombre,idea,ejemplo,pista})
}
export const girosTotales67=giros.size
const lemas=new Set(lemas56())
function giro(frase){
 const k=n(frase).replace(/^(?:la expresion |el dicho |la frase |el modismo |eso de |que alguien )/,'').replace(/ (?:en mexico|en sentido figurado|en este contexto|coloquialmente)$/,'')
 if(giros.has(k))return giros.get(k)
 const palabras=k.split(' '),principio=/^(?:yo|tu|el|ella|ellos|me|se|te|nos|le|les|ya|alguien)$/
 while(palabras.length>1&&principio.test(palabras[0]))palabras.shift()
 const a=palabras.shift(),resto=palabras.join(' ')
 for(const {lema} of analizarVerbo56(a)){
  for(const l of [lema,lema+'se',lema+'le']){
   const id=l+' '+resto
   if(giros.has(id))return giros.get(id)
  }
 }
 return null
}
// Busca una expresión completa, incluso en una frase con el verbo conjugado.
// Los finales nominales permiten descartar la mayoría sin conjugar toda la frase.
const finales=[...giros.entries()].map(([k,g])=>{
 const [primera,...otras]=k.split(' '),raiz=primera.replace(/([aei]r)(?:se|le)$/,'$1')
 return {k,g,raiz,otras:otras.join(' ')}
}).sort((a,b)=>b.k.length-a.k.length)
const mandatos=new Map(Object.entries({pon:'poner',di:'decir',sal:'salir',ve:'ir',haz:'hacer',ten:'tener',ven:'venir',se:'ser',da:'dar'}))
function coincideVerbo(v,raiz){
 const base=v.replace(/(?:me|te|se|nos|le|les|la|lo)$/,'')
 return [v,base].some(x=>x&&(x===raiz||mandatos.get(x)===raiz||analizarVerbo56(x).some(y=>n(y.lema)===raiz)||
  x===raiz.slice(0,-2)+(raiz.endsWith('ar')?'ando':'iendo')||x===raiz.slice(0,-2)+(raiz.endsWith('ar')?'a':'e')))
}
function localizarGiro(t){
 const rodeado=' '+t+' '
 const hallados=[]
 for(const {k,g,raiz,otras} of finales){
  const exacto=rodeado.indexOf(' '+k+' ')
  if(exacto>=0){
   hallados.push({g,inicio:exacto})
   continue
  }
  if(!otras||!/(?:ar|er|ir)$/.test(raiz))continue
  const pos=rodeado.indexOf(' '+otras+' ')
  if(pos<0)continue
  const previo=rodeado.slice(0,pos).trim().split(' ').at(-1)
  if(!previo)continue
  if(coincideVerbo(previo,raiz)){
   hallados.push({g,inicio:pos-previo.length-1})
  }
 }
 if(!hallados.length)return null
 const {g,inicio}=hallados[0]
 if(hallados.some(x=>x.g!==g&&x.g.idea!==g.idea&&!n(g.nombre).includes(n(x.g.nombre))&&!n(x.g.nombre).includes(n(g.nombre))))return null
 return {g,negado:!g.nombre.startsWith('no ')&&/\b(?:no|nunca|jamas|sin)(?: (?:lo|la|se|le|te|me|nos|quiso|queria|llego a|iba a))? $/.test(t.slice(0,inicio))}
}
const literales=new Map([
 ['romper el hielo',[/\b(?:cubitos|congelador|estanque|picahielo|laguna|martillo|congelado|hacha|lagos?|hielo de verdad)\b/,'quebrar hielo de verdad']],
 ['tirar la toalla',[/\b(?:secadora|colgar|baño|ducha|lavar|lavadora|mojada|cesto|tendedero)\b/,'lanzar o dejar caer una toalla']],
 ['hacer clic',[/\b(?:raton|mouse|cursor|puntero|boton|enlace|icono|pantalla)\b/,'pulsar un botón o seleccionar algo en la pantalla']],
 ['estar en blanco',[/\b(?:cuaderno|pagina|papel|hoja|folio|documento|libreta)\b/,'no tener nada escrito']],
 ['dar en el clavo',[/\b(?:martillo|tabla|carpintero|madera)\b/,'golpear el clavo']],
 ['dar frutos',[/\b(?:arbol|huerto|limonero|naranjo|higuera|manzano|cosecha)\b/,'producir frutos de una planta']],
 ['echar raices',[/\b(?:tierra|maceta|jardin|semilla|esqueje|regar)\b/,'desarrollar raíces de verdad']],
 ['hacer agua',[/\b(?:barco|canoa|velero|bote|lancha|inundacion)\b/,'dejar que el agua entre en una embarcación']],
 ['cuello de botella',[/\b(?:vidrio|corcho|cristal|tapon)\b/,'la parte angosta del recipiente']]
])
function interpretarGiro(t){
 const explicar=/\b(?:que (?:significa|es eso de|quiere decir|quiso decir|quiere decir con|se entiende por|significado tiene|sentido tiene|entiendes por|entiendo por)|significado de|como (?:interpretas|entiendo|entiendes|se usa|usas)|a que (?:se refieren?|se referia|me refiero)|en (?:este|ese) contexto|es (?:esto |eso )?(?:literal|figurado)|es una metafora|estoy diciendo que|estoy dando a entender que|equivale a|explica(?:me)? (?:el dicho|la frase|la expresion))\b/.test(t)
 const cumplimiento=/\b(?:significa|implica|diciendo|se deduce|se entiende|equivale a|quiere decir|puedo asegurar|asegura)\b.*\b(?:acabe|acabo|acabaron|terminar\w*|termine|termino|finaliz\w*|conclu\w*|complet\w*|list[oa]|hech[oa]|logr\w*)\b/.test(t)
 const propuesta=/\b(?:me |nos |te )?(?:esta pidiendo|pide que|pide comprar|quiere que|tengo que|debo|hay que|se refiere a|significa que)\b/.test(t)
 if(!explicar&&!cumplimiento&&!propuesta)return
 if(/\b(?:cuenta|contar|escribe al reves|invierte|traduce|letras|silabas|caracteres|resuelve|conjuga|no me expliques|no me digas|repite)\b/.test(t))return
 const x=localizarGiro(t)
 if(!x)return
 const {g,negado}=x,k=n(g.nombre)
 const pedido=t.match(/\b(?:que significa|que quiere decir|que es|significado de|que opinas de) (.+)$/)?.[1]
 if(pedido&&!/^(?:la frase|la expresion|el dicho|con (?:eso|esto|lo que|esa frase)|esto|eso|aqui|lo que|esta frase|lo de|es[ea]|es[ao] de|que |si |cuando |en |al |un[ao]? )/.test(pedido)&&!localizarGiro(pedido)&&!n(g.nombre).includes(pedido))return
 if(cumplimiento&&k==='manos a la obra')return {g,texto:'No. «'+g.nombre+'» anuncia el inicio del trabajo. Empezar una tarea no demuestra que esté terminada. Habría que comprobar el resultado.'}
 if(propuesta&&k==='ponerse las pilas'&&/\b(?:baterias?|comprar pilas|adquirir pilas)\b/.test(t)&&!negado){
  const actividad=/\b(?:tareas?|clases?|trabajo|estudiar|estudios?|equipo|escuela|profe\w*|examen|proyecto|entrenador|entrenar)\b/.test(t)
  return {g,texto:(actividad?'No. En ese contexto te pide que te actives y prestes atención a lo que debes hacer. ':'Si habla de una actividad, te pide que te actives. Para entenderlo literalmente faltaría saber si se refiere a un aparato. ')+'«'+g.nombre+'» por sí solo no implica comprar baterías.'}
 }
 if(!explicar)return
 const literal=literales.get(k)
 if(literal?.[0].test(t))return {g,literal:true,texto:'Por el contexto, «'+g.nombre+'» parece literal y se refiere a '+literal[1]+'. En sentido figurado se usa para decir «'+g.idea+'».'}
 if(negado)return {g,texto:'En sentido figurado, «'+g.nombre+'» significa «'+g.idea+'». La frase niega esa idea. No puedo afirmar que haya ocurrido.'}
 const inicio='«'+g.nombre+'» se usa para decir «'+g.idea+'». '
 return {g,texto:inicio+(/como (?:se usa|usas)/.test(t)?g.ejemplo:g.pista)}
}
const pronombres=['yo','tú','él o ella','nosotros','vosotros','ellos o ellas']
function flexion(t){
 const m=t.match(/^(?:dime |pon |conjuga |como se dice |como se conjuga |dame (?:los|las) (?:formas|tiempos) de |muestrame )(?:el verbo )?([a-zñ]+(?:ar|er|ir)) (?:en |con |para )?(.+)$/)
 if(!m||!lemas.has(m[1]))return null
 const ts=['pasado','presente','futuro'].filter(x=>m[2].includes(x))
 if(ts.length<2&&!/singular.*plural/.test(m[2]))return null
 const persona=/\b(?:primera|yo|nosotros)\b/.test(m[2])?1:/\b(?:segunda|tu|vosotros)\b/.test(m[2])?2:3
 const tiempos=ts.length?ts:['pasado','presente','futuro'],r=[]
 for(const k of tiempos){
  const ejemplos=['singular','plural'].map((num,i)=>pronombres[persona-1+i*3]+' '+conjugar56(m[1],k,persona,num))
  r.push(k[0].toUpperCase()+k.slice(1)+' · '+ejemplos.join(' / ')+'.')
 }
 return r.join('\n')
}
function cambiar(frase,t){
 const tiempos=['pasado','presente','futuro'].filter(x=>t.includes(x))
 const numeros=['singular','plural'].filter(x=>t.includes(x))
 if(tiempos.length!==1||numeros.length!==1)return null
 const e=analizarFrase56(frase,null,true)
 if(!e||e.error||e.neg||e.largo!==1)return null
 const tiempo=tiempos[0],numero=numeros[0],objetos=/objetos?|complemento/.test(t)
 const opciones={tiempo,numero:objetos?e.numero:numero,objeto:objetos?numero:undefined}
 let salida=flexionarFrase56(e,opciones),extra=''
 if(!salida&&!objetos&&e.actor&&e.persona===3&&numero==='plural'&&e.numero==='singular'&&/^\p{Lu}\p{Ll}+$/u.test(e.actor)){
  salida=flexionarFrase56({...e,actor:e.actor+' y otra persona',numero:'plural'},opciones)
  extra=' Supuse que '+e.actor+' actúa con otra persona. Si querías varios objetos, diría «'+(flexionarFrase56(e,{tiempo,objeto:numero})||'necesito saber el objeto').replace(/\.$/,'')+'».'
 }
 if(!salida)return null
 const marca={pasado:'Ayer',presente:'Hoy',futuro:'Mañana'}[tiempo]
 const puesta=salida[0].toLowerCase()+salida.slice(1)
 return marca+' '+(/^[A-ZÁÉÍÓÚÑ]/.test(e.actor||'')&&!e.nom&&!e.pronombre?salida:puesta)+extra
}
function serie(s){
 const m=s.toLowerCase().match(/^ayer ([\p{L}]+) (un|una) ([\p{L}]+)[,. ]+hoy ([\p{L}]+) ([\p{L}\d]+)[,. ]+¿?(?:y )?mañana[?!.]*$/u)
 if(!m)return null
 const ant=analizarVerbo56(m[1]).filter(x=>x.tiempo==='pasado'),act=analizarVerbo56(m[4]).filter(x=>x.tiempo==='presente')
 const pares=act.filter(x=>ant.some(y=>y.persona===x.persona&&y.lema===x.lema&&x.numero===y.numero))
 const count=cantidad56(m[5]),obj=sustantivo56(m[2]+' '+m[3])
 if(pares.length!==1||count===null||!obj)return null
 const v=pares[0],f=conjugar56(v.lema,'futuro',v.persona,v.numero)
 const z=count+(count-1)
 const resultado=z>=0?' Si cada día cambia en '+(count-1)+', una continuación posible es «Mañana '+f+' '+(z===3?'tres':z)+' '+(z===1?obj.baseSingular:obj.basePlural)+'».':''
 return 'El futuro de «'+v.lema+'» aquí es «'+f+'».'+resultado+' Con dos cantidades no sé cuántas habrá mañana.'
}
export function crearHabla67(){
 let foco=null
 const borrar=()=>{foco=null}
 function turno(q,agente=false){
  let p=foco
  borrar()
  if(q.startsWith('/')||q.length>700)return null
  if(n(q)==='que onda franky')return null
  const raw=q.trim().replace(/^[¿¡!, ]*(?:(?:oye|franky|pz|bro|pues|porfa|wey)[,!: ]+)+/i,'')
  const t=n(raw).replace(/^(?:(?:oye|franky|bro|wey|pz|pues|porfa|entonces|ahora) )+/,'').replace(/ (?:franky|porfa|bro|wey|xd)$/,'')
  const decir=(s,x)=>{foco=x;return s}
  if(/\b(?:palabras?|ejemplos?|asociacion\w*|enseñ\w*|vocabulario|significados?|aprendido)\b/.test(t)&&
    /\b(?:recuerd\w*|record\w*|guard\w*|conserv\w*|memori\w*|olvid\w*|persist\w*)\b/.test(t)&&
    /\b(?:cierr\w*|cerr\w*|salir|reinici\w*|proxima vez|otra sesion|al volver|cuando vuelva)\b/.test(t)&&
    (/[¿?]/.test(raw)||/\b(?:como (?:hago|puedo|guardo|logro|te|se|consigo)|que (?:hago|tengo|necesito|debo|digo|comando)|puedo|puedes)\b/.test(t))){
   return decir('Después de enseñarme la palabra y su ejemplo, escribe /guardar67 antes de cerrar el chat. El ejemplo se conserva en tu perfil local. Cuando vuelvas con ese perfil, usa /palabras67 para comprobarlo.',{tema:'aprendizaje'})
  }
  // Solo preguntas dirigidas a Franky sobre aprendizaje y corrección lingüística.
  const contraste=/\b(?:ejemplos? nuevos?|memor\w*|recita\w*|repit\w*|repet\w*|generaliz\w*|entend\w*|comprend\w*|aprend\w* de verdad)\b/.test(t)
  if(/\b(?:como|de que forma|con que prueba)\b.{0,48}\b(?:sabes|sabrias|compruebas|demuestras|compruebo|puedo saber|puedes (?:probar|demostrar|saber)|verificas|te das cuenta|distingues|puedo comprobar)\b/.test(t)&&/\b(?:aprendiste|has aprendido|aprendes|aprendiendo|lo entendiste)\b/.test(t)&&
    (contraste||/\b(?:algo|eso|la leccion|una palabra|lo que te enseño)\b/.test(t))&&!/\b(?:calcula|archivo|programa|el codigo|mi nombre|capitan|creador)\b/.test(t)){
   return decir('Repetir tu ejemplo solo demuestra que puedo reproducirlo. Para comprobar si aprendí, dame una frase nueva sin decirme la respuesta. Intento identificar el sentido y explicar la pista. Luego cambiamos solo esa pista y comprobamos si mi interpretación cambia cuando debe. Si fallo, revisamos la diferencia.',{tema:'aprendizaje'})
  }
  const corregir=/\b(?:te puedo corregir|puedo corregirte|puedo decirte si te (?:equivocas|equivocaste)|como (?:te corrijo|puedo corregirte|te explico|te (?:diria|digo|indico|aviso|enseño))\b.*\b(?:mal|incorrect\w*|error|corregir|significado|equivoc\w*)|como (?:corrijo|cambio) (?:una |el |esa |la |un )?(?:significado|acepcion|palabra|interpretacion|ejemplo|definicion))\b/.test(t)
  if(corregir&&p?.tema==='corregir'&&/\b(?:ejemplo|como|diria)\b/.test(t)){
   return decir('Puedes decirme «Corrijo, brisa significa boceto cuando digo dibujé la brisa del barco». Si el ejemplo era otro, repite la frase que quieres corregir. Luego probamos con un dibujo diferente.',p)
  }
  if(corregir&&!/\b(?:codigo|archivos?|funcion|suma|equipo|formula|aplicacion)\b/.test(t)){
   return decir('Sí, puedes corregirme. Dime qué entendí mal y qué querías decir. Para cambiar un ejemplo personal usa la misma frase y el sentido correcto. Por ejemplo, «/corrige67 brisa | borrador | escribí la brisa del cuento». Después comprobamos otra frase. Solo lo conservo al salir si usas /guardar67.',{tema:'corregir'})
  }
  if(p?.tema==='corregir'&&/^(?:y )?(?:como|dame un ejemplo|por ejemplo|otro ejemplo|otro|si|va|claro|a ver|como seria)$/.test(t)){
   return decir('Si en tu taller «brisa» significa boceto, puedes indicarlo con «/corrige67 brisa | boceto | dibujé la brisa del faro». Repite exactamente el ejemplo anterior si quieres sustituir su significado. Después pregúntame qué entiendo por «dibujé una brisa del barco».',p)
  }
  const extra=/^(?:y |a ver |ok )?(?:otro|dame|me das|me das otro|puedes darme|me puedes dar|pon|ponme|cuentame|me lo cuentas con|explicamelo con|a ver|un) (?:un |otro |algun )?ejemplo(?: mas| nuevo)?$|^(?:otro ejemplo|otro|como lo (?:uso|usarias)|usalo en una frase|usala en una frase|en una oracion|por ejemplo)$/.test(t)
  if(p?.g){
   const g=p.g
   if(p.literal&&/^(?:por que|como lo sabes|es literal|que significa)$/.test(t))return decir(p.texto,p)
   if(extra)return decir(g.ejemplo+' '+g.pista,p)
   if(/^(?:por que|es literal|es (?:una )?metafora|como lo sabes|que (?:quiere|quiso) decir(?: con eso)?|que significa(?: eso)?|cual es (?:la diferencia|el sentido literal)|y (?:si es )?literalmente)$/.test(t))return decir('En sentido figurado quiere decir «'+g.idea+'». '+g.pista,p)
  }
  const u=t.match(/^(?:dime |explicame |sabes )?(?:que significa|como interpretas|que quiere decir|que es|como (?:se usa|usas)|cual es el significado de|que entiendes por|a que (?:se refiere|me refiero) (?:cuando digo|con)|en que sentido se usa|que significa eso de) (.+)$/)
  const giroEnContexto=interpretarGiro(t)
  if(giroEnContexto)return decir(giroEnContexto.texto,giroEnContexto)
  const g=u&&giro(u[1])
  if(g)return decir('«'+g.nombre+'» se usa para decir «'+g.idea+'». '+(/como (?:se usa|usas)/.test(t)?g.ejemplo:g.pista),{g})
  if(/^(?:(?:hola |hey |que onda )?(?:franky |hermano |bro )?(?:como (?:vas|andas|te va|te ha ido|va todo|va tu aprendizaje)|que tal (?:andas|vas|va todo)|que (?:me )?cuentas|todo bien)|que onda(?: hermano| contigo)?)$/.test(t)){
   return decir('¡Qué onda! Estoy listo para practicar. Si me dices una palabra que tenga dos sentidos, intento distinguirlos con las pistas de tu frase.',{tema:'aprendizaje'})
  }
  if(/^(?:(?:y |entonces )?(?:(?:en que|como) (?:me )?(?:puedes ayudar|ayudas|puedes apoyar)|que puedes hacer por mi|que has aprendido a hacer|que sabes hacer ya))$/.test(t))return decir('Puedo ayudarte a entender una frase, comparar dos situaciones o comprobar un cálculo. En el taller también puedo revisar la estructura de un proyecto y explicar una prueba. Dime un caso que quieras resolver.',{tema:'aprendizaje'})
  if(/^(?:y )?(?:si (?:algo |una palabra )?no (?:lo |la )?(?:sabes|entiendes|conoces) que haces|que (?:haces|harias) si no (?:sabes|entiendes|conoces)(?: algo| una palabra| la respuesta)?|como sabes si te (?:equivocas|equivocaste))$/.test(t))return decir('Primero te digo qué dato me falta. Si hay dos interpretaciones, busco un ejemplo que las distinga. Una respuesta que encaja con una sola frase todavía puede fallar en la siguiente.',{tema:'aprendizaje'})
  if(/^(?:y )?(?:como (?:puedo aprender de ti|(?:puedes |vas a )?aprender de mi)|como aprendes de mi|como te (?:enseño|puedo enseñar) (?:una palabra|palabras|algo nuevo)|quiero enseñarte una palabra)$/.test(t))return decir('Dame la palabra, el significado y una frase en la que la usas. Por ejemplo, «Brisa significa borrador cuando digo escribí la brisa del cuento». Después probamos con otro texto. Si quieres conservar el ejemplo, escribe /guardar67.',{tema:'aprendizaje'})
  if(/^(?:y )?(?:(?:que|cuanto) (?:has aprendido|aprendiste|aprendiste de nuevo|sabes hacer|puedes hacer|aprendes|mejoraste|has mejorado|has estado aprendiendo|sabes ahora)(?: (?:ultimamente|hoy|de nuevo|hasta ahora|ahora|recientemente|en esta version|desde la ultima vez|de las palabras|de lenguaje|en esta edicion|sobre palabras))?|que tal (?:hablas|conversas|anda tu vocabulario)(?: ya| ahora)?|que sabes|como (?:hablas|aprendes|conversas|vas aprendiendo|va tu lenguaje)(?: ya| ahora)?|que sabes hacer con las palabras)$/.test(t)){
   return decir('Puedo distinguir varios usos de una palabra, relacionar objetos por su función y probar si un patrón sirve en otra situación. Todavía me cuesta cuando falta contexto. ¿Quieres un ejemplo?',{tema:'aprendizaje'})
  }
  if(/^(?:y )?(?:para que|por que) (?:te (?:estoy |estamos )?(?:enseñando|enseño|enseñamos|enseñan)|quiero que aprendas) a (?:hablar|conversar|asociar|razonar|pensar)$/.test(t)){
   return decir('Por lo que me has pedido, quieres que entienda lo que necesitas, conecte lo que ya sé y pueda explicarte cómo lo comprobé. Si una frase admite dos lecturas, tengo que preguntarte cuál querías.',{tema:'aprendizaje'})
  }
  if(/^(?:y )?que (?:haces|debes hacer|tienes que hacer|harias) (?:si|cuando) (?:te )?falt(?:a|e|an|en) (?:datos|informacion|un dato|la regla|algun dato)$/.test(t))return decir('Debo distinguir qué sé y qué falta. Si tengo una entrada pero desconozco la regla, te pediré la operación o dos ejemplos. Con eso puedo volver a la pregunta.',{tema:'aprendizaje'})
  if(agente&&/^(?:estoy|voy a|te estoy|quiero) /.test(t)&&/\b(?:palabras|lenguaje|significados|vocabulario|patrones|abstraccion)\b/.test(t)&&/\b(?:para que|porque|para aprender|para ver|para poder)\b/.test(t)){
   return decir('Entiendo que vamos a practicar cómo conectar palabras e ideas. Dame dos frases con la misma palabra y después una distinta para comprobar si puedo reconocer el sentido sin que me lo digas.',{tema:'aprendizaje'})
  }
  if(/(?:como (?:sabes|distingues|te das cuenta|te darias cuenta|entiendes|decides|identificas|saber|distinguir|reconoces|puedes saber).{0,50}(?:palabra|acepcion|significados|sentidos)|que es (?:la )?polisemia|que es una palabra polisemica|por que (?:cambia|puede cambiar) (?:el sentido|el significado) de una palabra)/.test(t)){
   return decir('Comparo el verbo y las otras palabras de la frase con ejemplos que conozco. Si dos sentidos encajan igual de bien, necesito otra pista. A eso de tener varios sentidos se le llama polisemia.',{tema:'aprendizaje'})
  }
  if(p?.tema==='aprendizaje'&&(extra||/^(?:si|claro|va|dale|a ver|muestrame|demuestralo|como|si por favor|dime uno|cual|por que)$/.test(t))){
   return decir('Si dices «abrí una cuenta en el banco», pienso en dinero. Si dices «nos sentamos en el banco», pienso en un asiento. La palabra es la misma. Lo que haces con ella cambia la interpretación.',{tema:'banco'})
  }
  if(p?.tema==='banco'&&extra)return decir('Otra comparación. Una batería guarda energía y una memoria guarda información. Puedo comparar cuánto cabe en cada una, pero no medir información en unidades de energía.',null)
  const cambio=raw.match(/^(.{3,166}?)[.!,:]\s*¿?(?:y |ahora |como |cómo |pon|dilo|pasa|cambia|haz|convi|puedes |me lo )(.{0,92})$/iu)
  if(cambio&&/\b(?:plural|singular)\b/.test(t)&&/\b(?:pasado|presente|futuro)\b/.test(t)){
   const x=cambiar(cambio[1].replace(/[«»"“”]/g,''),n(cambio[2]))
   if(x)return decir(x,{frase:cambio[1]})
  }
  if(p?.frase&&/^(?:y |ahora )?(?:en |al )?(?:plural|singular|futuro|presente|pasado)/.test(t))return decir(cambiar(p.frase,t),p)
  const s=serie(raw)||flexion(t)
  if(s)return s
  if(!/[¿?]/.test(raw)&&/\b(?:dij\w*|dice\w*|escuche|oi|contaron|escribio)\b/.test(t)){
   const m=localizarGiro(t)
   if(m&&!m.negado&&!literales.get(n(m.g.nombre))?.[0].test(t))foco={g:m.g}
  }
  return null
 }
 return {turno,borrar}
}
