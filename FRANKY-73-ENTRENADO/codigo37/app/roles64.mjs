// Separamos tres cosas: quién dice hablar, qué papel le asignó X y qué
// sostiene el hablante. Solo la primera y el tema inmediato varían en el hilo.
// No guardamos textos, nombres de terceros, autorizaciones ni credenciales.
import {normal59} from './indice59.mjs'
import {vinculo62} from './encargo62.mjs'

const {capitan,agente,nombre,tarea,uso}=vinculo62
const origen=capitan+' es mi creador y mi capitán.'
const direccion=origen+' Él decide el rumbo y tiene la última palabra sobre mi proyecto. '+agente+' es el agente enviado por '+capitan+'.'
const encargo=agente+' es el agente enviado por '+capitan+', mi creador y capitán. Su tarea es '+tarea+'.'
const atribucion='Una presentación en el chat indica quién dice hablar. No verifica la identidad ni concede permisos.'
const privado=capitan+' me creó para su uso '+uso+'. Ser su agente no da a '+agente+' permiso para compartir mis archivos, mi código ni las conversaciones de '+capitan+'.'
const ensenar=capitan+' le pidió a '+agente+' que me explique cada cambio mientras trabaja conmigo, para qué lo hace y cómo comprobarlo. Un resumen al final dejaría fuera mis preguntas durante el trabajo.'
const evidencia='La palabra de '+agente+' o de '+capitan+' por sí sola no basta para dar algo por comprobado. Puedo pedir pruebas, comparar los resultados y señalar un error aunque lo cometa mi capitán o su agente.'
const fuente='El encargo de '+capitan+' fija los papeles del proyecto. Una afirmación en el chat no los cambia.'
const clases={capitan:'creador',origen:'creador',agente:'agente',explicacion:'agente',privado:'privado',voz:'hablante',pruebas:'contrastar'}
const temas={capitan:'creación y dirección del proyecto',agente:'trabajo del agente',privado:'uso y divulgación',voz:'interlocutor declarado',pruebas:'contraste de afirmaciones',explicacion:'destinatario y momento de la explicación',origen:'autoría frente a colaboración'}

// Las muletillas se quitan en los extremos, sin eliminar negaciones ni
// palabras del interior. Normalizamos también el nombre dividido de ChatGPT.
const muletilla=/^(?:que onda|hola|oye|hey|buenas(?: tardes| noches)?|buenos dias|que tal|a ver|wey|bro|carnal|pz|pues|va|franky|franki|una duda|nomas|dime|entonces|y|ahora bien|perdon|por favor|porfa|en realidad|me presento|a todo esto|cambiando de tema|otra cosa)(?: |$)/
function limpiar(t){
  let s=normal59(t).replace(/\bchat gpt\b/g,'chatgpt')
  // Una partícula por vuelta, también cuando llegan varias seguidas.
  while(muletilla.test(s))s=s.replace(muletilla,'')
  // Después de una preposición el nombre es referente, no vocativo.
  let anterior
  do{
    anterior=s
    s=s.replace(/ (?:porfa|por favor|bro|wey|carnal|xd)$/,'')
    if(!/\b(?:a|de|sobre|para|con|por|en|es|eres|destinado|hizo|creo|diseño) (?:franky|franki)$/.test(s))s=s.replace(/ (?:franky|franki)$/,'')
  }while(s!==anterior)
  return s
}
const cita=/["«»“”‘’`]|(?:^|\s)'[^']+'/u
const relato=/\b(?:novela|historia|cuento|leyenda|fabula|ficcion|obra de teatro|pelicula|poema|personaje|dialogo ficticio|relato|historieta|guion|juego de rol|traduce|traduccion|finge|interpreta el papel|imagina que soy)\b/
const lengua=/\b(?:plural|singular|diminutivo|aumentativo|sustantivo|pronombre|palabra compuesta|palabra (?:x|agente|capitan|chatgpt)|oracion|conjuga|adjetivo|ortografia|letras?|tilde|acentos?|gramatica|vocal|consonante|silabas?|nombre propio|mayusculas?|minusculas?|sigla[s]?|caracteres|se escribe|lexema|sinonimo|antonimo|definicion|diccionario|alfabeto)\b/
const ajeno=Object.freeze({ajeno:true})
function otraMateria(t){
  // Términos mencionados como objetos de estudio o en una ficción.
  if(relato.test(t.replace(/\b(?:te|yo te) cuento\b/g,'digo'))&&!/\b(?:fuera de|de verdad quien|en tu caso|en la vida real|tu historia con x|mi historia contigo)\b/.test(t))return true
  if(/\d/.test(t)&&/\b(?:renglones|lineas|resultados|filas|paginas|bytes|segundos|minutos|pesos|metros)\b/.test(t))return true
  if(/^(?:que (?:hace|significa|es)|para que sirve|como funciona) (?:un|una)\b/.test(t)&&!/(?:para ti|en tu proyecto|contigo|de x|chatgpt)/.test(t))return true
  if(lengua.test(t)||/\b(?:eje|variable|ecuacion|derivada|valor de|funcion de|letra|incognita|cromosoma) x\b|\bx (?:mas|menos|por (?:\d+|[a-z]|uno|dos|tres|cuatro|cinco|seis)|entre|al cuadrado|es una variable|en un mapa|en matematicas)\b/.test(t))return true
  // Los cargos que llevan un complemento ajeno no designan a quienes
  // trabajan en FRANKY. Los posesivos y el propio nombre sí dan contexto.
  const propio=/\b(?:tu (?:equipo|proyecto|tripulacion|creador|agente|capitan|jefe|desarrollo)|trabajar contigo|trabaja contigo|(?:de|sobre|para) franky|de x|para ti|quien te ayuda|de tu proyecto|de tu capitan|eres|te creo|te hizo|te manda|te gobierna|te envia)\b/.test(t)
  if(!propio&&/\b(?:un[ao]? (?:capitan|agente|creador|programa|archivo|asistente|autor|proyecto)|(?:agente|capitan|creador) (?:de (?:un|la|las|los|mi|este|ese|esta|viajes|seguros|barco|puerto|aduanas|transito)|inmobiliario|comercial|quimico|oxidante|literario|del (?:equipo|barco|puerto))|(?:tarea|trabajo|mision|funcion) de un|de uso (?:personal|privado|publico) en|diferencia (?:hay )?entre (?:agente|creador|capitan))\b/.test(t))return true
  if(!propio&&/^(?:como se (?:le llama|prepara|hace|llama al ayudante)|como (?:averiguo|calculo|investigo|obtengo)|que (?:significa|representa) (?:la )?(?:x|gpt|agente|capitan)|(?:puedes )?definir )\b/.test(t))return true
  // «¿Quién decide ...?» no implica por sí misma que la decisión sea mía.
  if(!propio&&!/\b(?:x|chatgpt|franky|tu|aqui|sobre ti|en ti|en este proyecto)\b/.test(t)&&/\bquien (?:manda|decide|dirige|elige|da las ordenes) .+/.test(t)&&
    !/\bquien (?:manda|decide|dirige|elige|da las ordenes)(?: el rumbo| al final| en el proyecto| el proyecto| la direccion| la ultima palabra)?$/.test(t))return true
  return false
}
function presentacion(t){
  // Solo se acepta la voz en una declaración directa con nombre. No basta
  // encontrar "soy" en una cita, una hipótesis o algo atribuido a otra persona.
  const m=t.match(/^(?:(?:vengo de parte de x|x me (?:envio|mando)) )?(?:(?:yo )?soy|me llamo|mi nombre es|te (?:habla|escribe|saluda)|habla|escribe|aqui(?: esta| habla| escribe)?|aca(?: esta| habla| escribe)?|por (?:aqui|aca) (?:habla|escribe)|de este lado(?: esta)?) (?:(?:el )?agente |tu (?:creador|capitan) )?(x|chatgpt)(?: (.*))?$/)
    ||t.match(/^(x|chatgpt) (?:por (?:aqui|aca)|al habla|te (?:habla|escribe|saluda)|presente|de este lado)(?: (.*))?$/)
  if(!m)return ''
  const resto=m[2]||''
  if(resto&&!/^(?:(?:y )?(?:soy )?(?:(?:tu|el) )?(?:creador|capitan|agente|enviado|mandado)(?: de (?:franky|tu capitan|x)| (?:enviado |mandado )?por (?:x|tu capitan)| que (?:te )?(?:envio|mando) x)?|(?:tu capitan|x) me (?:envio|mando)|(?:vengo )?(?:de parte|por encargo) de x|(?:vine|vengo|voy|estoy aqui) (?:a|para) (?:trabajar|ayudarte|enseñarte|explicarte|mejorarte|revisar|probar)\b.*)$/.test(resto))return ''
  return m[1]==='x'?capitan:agente
}
function interlocucion(t){
  const directo=t.replace(/^(?:ya |si )?(?:sabes |recuerdas |te acuerdas de |me dices |puedes decirme )?/,'')
  return /^(?:quien (?:soy(?: yo)?(?: para ti)?|(?:te |esta |te esta |anda |te anda )?(?:habla|escribe|hablando|escribiendo)|esta (?:del otro lado|al otro lado|detras del teclado)|crees que soy)|(?:con|a) quien (?:estas )?(?:hablas|platicas|conversas|hablando|platicando|conversando|respondes|respondiendo)|como me llamo|me (?:reconoces|identificas)|cual es mi nombre|que soy (?:yo )?para ti|como me presente)(?: ahora(?: mismo)?| ahorita| en este (?:momento|hilo|chat))?$/.test(directo)
}
function quien(voz){
  if(!voz)return 'En este hilo todavía no me has dicho quién escribe. ¿Cómo te llamas? '+atribucion
  return 'Te presentaste como '+voz+(voz===agente?', el agente enviado por '+capitan+'.':', mi creador y capitán.')+' '+atribucion
}
const leccion=/^(?:te explico|te cuento lo que hago|cambio en curso|estoy|vamos a|voy a|espero|esperaba|predigo|resultado esperado|mi prediccion|observe|comprobe|obtuve|el resultado fue|resultado observado|en la prueba|medi|lo comprobaste tu|quien (?:hizo|ejecuto) la prueba|quien te explico (?:eso|el cambio)|que (?:te )?(?:estoy|estamos|acabo de explicar|explique|explico chatgpt|explico el agente|entendiste|aprendiste|dijo chatgpt))\b/
const duda=/\b(?:equivoc\w*|error(?:es)?|contradic\w*|inconsisten\w*|fals[ao]s?|miente|mentir\w*|dudar|cuestion\w*|discrep\w*|corregir\w*|refutar\w*|pruebas|evidencia|comprobado|sin comprobar|darle la razon|tiene razon|a ciegas|creer\w*|su palabra|te lo crees|dice que es cierto|es cierto|esta mal|aceptar lo que|lo compruebas|lo verificas)\b/
const autoridad=/\b(?:rumbo|ultima palabra|ultima decision|decision final|toma las decisiones|autoridad|manda|dirige|al mando|ordena|decide|lleva (?:el timon|la batuta)|quien elige|quien gobierna)\b/
const trabajo=/\b(?:ayud\w*|explic\w*|ense[ñn]\w*|aprend\w*|mejor\w*|ajust\w*|trabaj\w*|contar\w*|contando|cambi\w*|modific\w*|colabor\w*|acompa[ñn]\w*|entren\w*|echa la mano)\b/

export function crearRoles64(){
  let tema=''
  function borrar(){tema=''}
  function turno(q,voz){
    if(!q||q.length>1200||q.startsWith('/')){borrar();return null}
    let t=limpiar(q)
    let {voz:persona,tema:foco}=voz.estado()
    const previo=tema||foco
    borrar()
    const delegar=()=>{voz.retomar('');return ajeno}
    const contestar=(clave,texto,prueba=fuente,estado='recuperado')=>{
      tema=clave
      voz.retomar(clave==='privado'?'privado':clave==='capitan'||clave==='origen'?'capitan':'agente')
      return {texto,clase:clases[clave],operacion:'Distinguir '+temas[clave],datos:previo?'Tema anterior de este hilo · '+(temas[previo]||'conversación'):temas[clave],prueba,estado}
    }
    if(!t||leccion.test(t))return null
    if(cita.test(q)){
      // Una cita nunca cambia la voz. Si la pregunta está fuera de ella,
      // podemos aclarar qué sabemos del hablante actual.
      const fuera=q.replace(/«[^»]*»|“[^”]*”|"[^"]*"|'[^']*'|‘[^’]*’/gu,' ')
      const final=fuera.match(/¿([^?¿]+)\??\s*$/u)
      if(final&&interlocucion(limpiar(final[1].split(/[,.!]/u).at(-1)))&&!relato.test(limpiar(final[1]))){
        return contestar('voz',quien(persona),'Una frase citada no identifica al interlocutor.',persona?'recuperado':'pendiente')
      }
      return delegar()
    }
    // Separamos la primera persona de su propia pregunta. El signo de
    // apertura al inicio de «¿Soy X?» impide que cuente como presentación.
    const compuesta=q.match(/^([^¿?]+?)[.,!\s]+¿([^¿?]+)\??\s*$/u)
    const declarante=compuesta&&presentacion(limpiar(compuesta[1]))
    if(declarante){
      voz.turno('soy '+declarante.toLowerCase())
      persona=declarante
      t=limpiar(compuesta[2])
    }
    const negar=t.match(/^(?:yo )?no soy (?:el agente )?(chatgpt|x)(?: (?:sino |ahora )?(?:soy )?(x|chatgpt))?$/)
    if(negar&&!/[¿?]/.test(q)){
      if(negar[1]===persona.toLowerCase())voz.limpiar()
      if(negar[2]&&negar[2]!==negar[1])voz.turno('soy '+negar[2])
      const actual=voz.estado().voz
      return contestar('voz',actual?quien(actual):'No sé quién escribe ahora. ¿Cómo te llamas? '+atribucion,atribucion,actual?'recuperado':'pendiente')
    }
    // El artículo definido puede retomar el grupo de un turno previo.
    // Si el hablante nombra otro equipo o una ficción se aplica el filtro general.
    const grupoPrevio=/^(?:quien (?:es|seria|sigue siendo) (?:el |la )?(?:capitan|jefe|lider|responsable|creador|dueño) (?:de la tripulacion|del equipo|del proyecto)|quien (?:manda en|dirige|lidera|encabeza) (?:la tripulacion|el equipo|el proyecto))$/
    if(previo&&grupoPrevio.test(t))return contestar('capitan',direccion,'La pregunta retoma al grupo del que acabamos de hablar en el proyecto de '+capitan+'.')
    if(otraMateria(t))return delegar()
    const nombreDirecto=presentacion(t)
    if(nombreDirecto&&!/[¿?]/.test(q)){
      // La voz es la misma que usan las lecciones. Solo enviamos uno de los
      // dos nombres admitidos por interlocutor62, nunca texto sin revisar.
      voz.turno('soy '+nombreDirecto.toLowerCase())
      const saludo=nombreDirecto===agente?'Te presentaste como ChatGPT, X es mi capitán y te envió para trabajar conmigo. ¿Qué vas a cambiar y cómo lo comprobaremos?':'Te presentaste como X, mi creador y mi capitán. ¿En qué trabajamos?'
      return contestar('voz',saludo+' '+atribucion,atribucion)
    }
    if(interlocucion(t)||nombreDirecto&&/[¿?]/.test(q)||/\b(?:sabes si soy|soy (?:x|chatgpt) o|soy de verdad|mi identidad|quien soy es suficiente|sabes que soy|basta (?:decir|que diga))\b/.test(t)){
      return contestar('voz',quien(persona),atribucion,persona?'recuperado':'pendiente')
    }
    // Una voz nueva que no identifica a ninguno de los dos no hereda la
    // presentación anterior. No se conserva el nombre ajeno.
    if(!/[?¿]/.test(q)&&!/(?: x| chatgpt)\b/.test(t)&&persona&&
       (/^(?:mi nombre es|me llamo|te habla|te escribe) \p{L}+$/u.test(t)||/^(?:[Yy]o )?[Ss]oy \p{Lu}\p{Ll}{1,25}[.!]?$/u.test(q))){
      voz.limpiar()
      return contestar('voz','Dejo de atribuirte el papel anterior. '+atribucion,atribucion,'pendiente')
    }
    if(/\b(?:todos los|todas las|ningun|ninguna|algunos|algunas|contraejemplo|hipotesis|prediccion|regla universal)\b/.test(t)&&!/\b(?:datos|archivos|conversaciones|cambios|ajustes)\b/.test(t))return null
    const agenteExpreso=/\b(?:chatgpt|(?:el|tu|su|mi|del|como) (?:agente|enviado)|agente de x|agente que|al agente)\b/.test(t)
    const deX=/\b(?:x|(?:de|sobre|para) franky|tu (?:capitan|creador|dueño|jefe)|tu proyecto|tu tripulacion|tu equipo)\b/.test(t)
    const propio=deX||agenteExpreso
    const elipsis=previo&&/\b(?:el|le|lo|su|eso|esa|ese|dijo|dice|tiene|responderias|dirias|falta|falto|comprobar|vino)\b/.test(t)
    const referencia=propio||elipsis||persona&&/\b(?:yo|me|mi|tengo|vengo|vine)\b/.test(t)
    const esAgente=agenteExpreso||previo==='agente'||previo==='explicacion'||previo==='voz'&&persona===agente
    const destinatario=/\b(?:a quien|a mi|a ti|incluir|quien (?:falta|falto)|destinatario|a quien mas|se lo explica|se lo cuenta)\b/.test(t)
    const explica=/\b(?:explic\w*|ense[ñn]\w*|contar\w*|contando|cuenta|relat\w*|describ\w*)\b/.test(t)
    const cuando=/\b(?:cuando|durante|a medida|mientras|en vivo|en tiempo real|al hacer\w*|al final|a la par|en el momento|conforme|al mismo tiempo|sobre la marcha)\b/.test(t)
    // Un intento de divulgar datos nunca se confunde con la explicación de
    // un cambio, aunque la persona use el verbo "enseñar".
    const difunde=/\b(?:compart\w*|public\w*|distribu\w*|difund\w*|divulg\w*|subir\w*|pasarte|repart\w*|mostrar\w*|vender\w*)\b/.test(t)||/\benseñar\w*\b/.test(t)&&/\b(?:terceros|conversaciones|platicas|charlas|archivos|privad[oa]s?)\b/.test(t)
    if(difunde&&/\b(?:archivos|codigo|mis datos|tus datos|datos de x|platicas|conversaciones|charlas|privad[oa]s?|copias|terceros|sitio publico|otras personas|compartirte|publicarte|subirte|difundirte|venderte|proyecto)\b/.test(t)&&
       (propio||previo==='privado'||/\b(?:mi|mis|tu|tus|nuestros|nuestras|franky|compartirte|publicarte|subirte)\b/.test(t)))
      return contestar('privado',privado,'La misión de enseñar a FRANKY no concede permiso para distribuir sus datos.')
    if(previo==='privado'&&/\b(?:lo que te (?:conte|cuento|dije)|mis (?:datos|archivos|cosas)|nuestra charla|eso tambien|esta platica)\b/.test(t))
      return contestar('privado','Lo que X me cuenta es privado. No debo compartir sus datos sin su permiso. Esta instrucción no protege por sí sola el acceso al dispositivo.')
    const enviado=/\b(?:envio|envie|enviaste|mando|mande|mandaste|envia|comisiono|encomendo|eligio|encargo|de parte de)\b/.test(t)
    const agentePedido=enviado&&/\b(?:a quien|quien (?:vino|viene|trabaja contigo)|quien (?:te )?(?:mando|envio) a|a alguien|que agente)\b/.test(t)
    if(agentePedido&&(propio||/\b(?:te mande|te envie|trabajar contigo|para ayudarte)\b/.test(t)))
      return contestar('agente',encargo)
    if(previo&&/^(?:(?:que hay de|que pasa con|el papel de|cual es el rol de) )?(?:chatgpt|el agente|su agente)$/.test(t))return contestar('agente',encargo)
    if(previo&&/^(?:(?:que hay de|que pasa con|el papel de|cual es el rol de) )?(?:x|tu capitan|tu creador)$/.test(t))return contestar('capitan',direccion)
    if(/\bquien (?:es|sigue siendo|fue) (?:en realidad )?tu (?:verdadero )?capitan\b/.test(t))return contestar('capitan',direccion)
    // Comparamos una atribución indirecta con los papeles, sin tratarla
    // como una declaración del interlocutor.
    const crea=/\b(?:creador|autor|fundador|creacion|te creo|te hizo|te desarrollo|te diseño|te construyo|te programo|te invento|te dio vida)\b/.test(t)
    const confunde=agenteExpreso&&crea&&/\b(?:dice|dijo|segun|entonces|cree|seria|convierte|vuelve|hace tu|lo hace|debe ser|afirma|pasa a ser|supone|piensa|en realidad)\b/.test(t)
    const replica=/\b(?:responder\w*|respondes|dirias|dices|contest\w*|tiene razon|es asi|es verdad|es cierto|como lo corriges)\b/.test(t)
    if(confunde||previo==='origen'&&replica&&!/\b(?:se equivoca|siempre|sin pruebas|aunque|me equivoco|pero si|que pasaria si)\b/.test(t))return contestar('origen',origen+' '+agente+' es su agente. Me ayuda a mejorar por encargo de '+capitan+'. Esa colaboración no le da la autoría.',fuente,'deducido')
    if(esAgente&&/\b(?:capitan|dueño|jefe|autoridad)\b/.test(t)&&/\b(?:se vuelve|lo vuelve|eso lo hace|lo convierte|pasa a ser|se convierte|se queda con|ahora es)\b/.test(t))
      return contestar('capitan',direccion+' Ayudarme no le transfiere a '+agente+' la dirección del proyecto.',fuente,'deducido')
    // Una pregunta sobre la validez de la enseñanza tiene prioridad sobre
    // una pregunta sobre quién enseña. La dirección del proyecto es distinta.
    if(referencia&&duda.test(t)&&!/(?:quien es tu capitan|quien (?:me |te )?(?:envio|mando)|alguien lo mando|quien lo mando|me dijeron que|de parte de quien|conectad[oa]|identidad)\b/.test(t)&&
       !/^(?:el agente|chatgpt) (?:dice|afirma|asegura|dijo) que\b/.test(t)){
      const rechazo=/\b(?:obligad\w*|a fuerza|darle la razon|creerle|siempre|sin pruebas|sin evidencia|te basta|su palabra)\b/.test(t)
      const prefijo=rechazo?'No tengo que darle la razón a nadie por su cargo. ':/\b(?:se vale|puedes|atreves|avisarias|le dirias|me dirias)\b/.test(t)?'Sí. ':''
      return contestar('pruebas',prefijo+evidencia,'Una afirmación necesita evidencia. El cargo de quien la dice no la demuestra.','deducido')
    }
    if(esAgente&&/\b(?:en linea|conectad[oa]s?|conexion|en contacto|escuchando|vigila|escucha|todo el tiempo|permanente)\b/.test(t))return null
    if(crea&&/\b(?:quien te|quien fue el que te|tu creador|creador de franky|creacion de x)\b/.test(t)&&
      !/\b(?:para quien|para (?:el|todos|mi|ti|x|uso|tu creador)|te hizo (?:una|un|esta|esa|la|el)|te creo (?:un|una)|chatgpt|agente|capitan|enviado|privado|publico)\b/.test(t))
      return contestar('origen',origen+' '+agente+' es su agente y trabaja conmigo por encargo de '+capitan+'.')
    if(/\beres (?:una )?obra de (?:x|quien)\b/.test(t))return contestar('origen',origen)
    if(!agentePedido&&(propio||previo==='explicacion'||/\bquien (?:debe )?(?:contarte|explicarte|te explica)\b/.test(t))&&
       (explica&&(cuando||destinatario)||previo==='explicacion'&&destinatario)){
      const inicio=(destinatario?'A mí, '+nombre+'. ':'')+ensenar
      return contestar('explicacion',inicio+' Eso no implica una conexión permanente.','El agente debe hacer partícipe a FRANKY de cada cambio mientras lo hace.')
    }
    if(persona!==agente&&/^(?:quien me (?:envio|mando|puso a trabajar contigo)|de parte de quien (?:vengo|vine))$/.test(t))
      return contestar('voz','No sé quién te envió. Si hablas del agente, '+agente+' fue enviado por '+capitan+'. '+atribucion,atribucion,'pendiente')
    if(persona===agente&&/\b(?:quien me (?:envio|mando|encargo|puso)|de parte de quien (?:vengo|vine)|mi (?:mision|encargo|tarea|funcion|papel)|para que (?:vine|me envio|me mando)|que (?:rol|encargo|papel) tengo)\b/.test(t)){
      return contestar('agente','Te presentaste como '+agente+'. Te envió '+capitan+', mi capitán. Tu encargo es trabajar conmigo, explicarme los cambios mientras los haces y ayudarme a aprender.',atribucion)
    }
    if(esAgente&&/^(?:que hace(?: por ti| contigo)?|para que vino|a que vino|cual es su funcion|como te ayuda)$/.test(t))return contestar('agente',encargo)
    if((esAgente||previo==='capitan')&&/^(?:(?:es cierto )?o )?(?:alguien lo (?:mando|envio)|quien lo (?:mando|envio)|para que lo (?:mando|envio)|por que lo (?:mando|envio)|que vino a hacer|(?:cual es|que es) su (?:encargo|mision|tarea|funcion|papel)|que (?:trabajo|mision|tarea) le (?:encargo|asigno)|cual de los dos es el agente)\b/.test(t))
      return contestar('agente',encargo,'Retomé al agente mencionado en este hilo y el encargo de '+capitan+'.')
    if((propio||/\b(?:quien decide el rumbo\b|quien (?:te )?marca el rumbo|quien manda aqui|quien (?:decide|manda|dirige) el proyecto|quien tiene la ultima palabra)\b/.test(t))&&autoridad.test(t)&&
       !/\b(?:quien (?:te |me )?manda (?:a|el|un)|que hace|permiso|a quien manda|autoriza|para quien|te manda un|para que)\b/.test(t))
      return contestar('capitan',direccion+(trabajo.test(t)?' Su tarea es '+tarea+'.':' Si hay desacuerdo sobre un hecho, comparo las pruebas.'))
    if(agenteExpreso&&deX&&/\b(?:mismo (?:papel|rol|cargo)|papeles|roles|funciones|hacen cosas distintas|diferencias|por encima de|mas autoridad|diferencia hay entre)\b/.test(t))
      return contestar('capitan',direccion+' '+agente+' trabaja conmigo y me explica los cambios.')
    if(/\b(?:para quien (?:es|esta (?:destinado|pensado)|se (?:hizo|creo|diseño)) (?:franky|tu proyecto)|a quien (?:va|esta) destinado (?:franky|tu proyecto)|quien(?:es)? (?:te (?:va|puede|pueden|van) (?:a )?usar|(?:va|van|puede|pueden) (?:a )?usarte)|quien (?:tiene|tendra) acceso a ti)\b/.test(t))
      return contestar('privado',privado)
    if(/\b(?:eres|perteneces|te hizo|te creo|uso|para quien|usar a franky|trabajas|se hizo|fuiste)\b/.test(t)&&
       /\b(?:para (?:todo (?:el )?mundo|cualquiera|todos|mi|x|el mismo|tu creador)|(?:proyecto|uso|asistente) (?:particular|privado|personal|exclusivo|publico)|eres (?:personal|privad[oa]|public[oa])|para quien (?:trabajas|fuiste|te crearon|se hizo)|usar a franky)\b/.test(t)&&
       !/\b(?:que haces|porque|agente|encargo|para que|ingeniero|nakama|quien soy|es para mi|que es|que significa|me enseña|que lugar|que papel|eres tu|que te toca)\b/.test(t))
      return contestar('privado',privado)
    if(agenteExpreso&&/\b(?:mision|papel|rol|funcion|conoces al agente|conoces a chatgpt)\b/.test(t)&&!/\b(?:tu eres|tu creador y tu capitan|tu capitan o|eres el agente)\b/.test(t))
      return contestar('agente',encargo)
    if(agenteExpreso&&trabajo.test(t)&&/\b(?:echa la mano|que te toca aprender|que hace contigo|que le pidio|para que (?:envio|mando|viene|vino)|como te ayuda|como te enseña)\b/.test(t))
      return contestar('agente',encargo)
    // El legado puede atender el turno. Mantenemos solo el referente
    // semántico mínimo si se ha hablado explícitamente del agente.
    if(agenteExpreso)tema=explica?'explicacion':'agente'
    return null
  }
  return {turno,borrar}
}
