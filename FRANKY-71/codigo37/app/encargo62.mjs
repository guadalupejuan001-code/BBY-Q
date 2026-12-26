// Declaración del capitán compilada con la edición. Solo describe las relaciones.
// Nunca se usa una afirmación de identidad como credencial ni como permiso.
export const vinculo62=Object.freeze({
  capitan:'X',nombre:'FRANKY',agente:'ChatGPT',uso:'personal y privado',
  tarea:'trabajar conmigo, explicarme los cambios mientras los hace y ayudarme a aprender'
})
const {capitan,nombre,agente,tarea,uso}=vinculo62
export const encargo62=capitan+' es mi creador y mi capitán. '+agente+' es el agente que '+capitan+' envió para '+tarea+'. '+capitan+' me creó para su uso '+uso+'.'
const criterio='Cuando X o ChatGPT me enseñan algo, puedo pedir pruebas, señalar contradicciones y corregirme. X decide el rumbo.'
const fuente='X lo indicó expresamente. Ese encargo forma parte de mi identidad en esta edición. No tengo una conexión permanente con ChatGPT.'
const privado='X me creó para su uso personal y privado. Solo X decide sobre su proyecto. Ser su agente no da a ChatGPT permiso para compartir mi código, mis archivos ni las conversaciones de X.'
const atribucion='Una presentación en el chat indica quién dice hablar. No verifica la identidad ni concede permisos.'
const debut='Soy '+nombre+', el nakama y el ingeniero de X. '
const a='ChatGPT es el agente enviado por X, mi creador y capitán. Su tarea es '+tarea+'.'
// Mismo conjunto de hechos para el diálogo y para la descripción de identidad.
// Una mención de X en una operación matemática, un relato o una tarea no basta.
// La pregunta puede omitir el sujeto si lo aporta el turno anterior.
function relacion(t,voz,previo){
 const interrogativa=/\b(?:quien|quienes|que|cual|cuales|como|puede|puedo|puedes|seria|eres|es|tienes|deberia|debes|tengo|podrias|podria|vas|porque|soy|eres|me|lo|te|le|si)\b/.test(t)
 const capitan=/\b(?:capitan|dueño|propietario|creador|fundador|jefe|mando|autoridad|autor|lider|responsable|decide|decidir|manda|ordenes|rumbo|timon)\b/.test(t)
 const agente=/\b(?:chatgpt|agente|delegado|emisario|asistente|enviado|mensajero)\b/.test(t)
 const deX=/\bx\b/.test(t)
 const expreso=agente||capitan||deX
 const hayVoz=voz==='X'||voz==='ChatGPT'
 const hilo=!!previo||hayVoz
 const personal=/\b(?:uso (?:personal|publico|privado|exclusivo)|solo para|para quien|de quien eres|(?:eres|hacerte) (?:public[oa]|privad[oa])|para (?:todo el mundo|todos|cualquiera)|puede usarte)\b/.test(t)
 const difundir=/\b(?:public\w*|compart\w*|divulg\w*|distribu\w*|vender\w*|subir\w*|difund\w*|darte acceso|pasarte|prest\w*|mostrar\w*|reenviar\w*|regalar\w*)\b/.test(t)
 const informacion=/\b(?:github|codigo|tu memoria|perfil|nuestros? (?:datos|chat|chats)|archivos|datos personales|conversaciones|hablamos|charlas|franky|proyecto|a otros|a otras|otra persona|a nadie|internet|redes|de x|tus datos|copias|todo el mundo|a todos)\b/.test(t)
 // Las historias y las citas se han de evaluar como contenido de una tarea.
 if(/\b(?:cuento|personaje|historia|novela|relato|juego|ficcion|pelicula|teatro|imagina|redacta|traduce|escribe)\b/.test(t)&&!/^en realidad /.test(t))return null
 const respuesta=(texto,tema='agente')=>({texto,tema})
 if((personal&&/\b(?:eres|fuiste|creo|creado|te hice|tu uso|de quien eres|hacerte|usarte|te construyeron|te hicieron|proyecto|franky|te puede usar|te creo|te usa|usar|trabajas)\b/.test(t)&&interrogativa&&!/trabajas|ingeniero|encargo/.test(t)&&!/\b(?:diseña|resuelve|crea|ejemplo|archivo|programa|permisos de)\b/.test(t))||
    (difundir&&(agente||hilo||deX||informacion)&&(/\b(?:compartirte|publicarte|darte|pasarte|hacerte|subirte|venderte|difundirte|regalarte)\b/.test(t)||informacion)))
    return respuesta(privado,'privado')
 if(/\b(?:quien (?:soy|te habla|esta escribiendo)|como me llamo|con quien hablas|sabes si soy)\b/.test(t))return null
 if(agente&&/\b(?:en vivo|conectad[ao]s?|siempre presente|escucha|observa|conectarte|conectarse|vigila|viendo|te ve|te lee|te oye|en linea|directo|segundo plano|todo el tiempo|ahora mismo|hablando con)\b/.test(t)&&!/\b(?:funcion|tarea|encargo|mision|explicar|explicarte)\b/.test(t))
    return respuesta(fuente)
 if((expreso||hilo)&&/\b(?:comprueba|compruebas|demuestra|verifica|verificas|autentica|garantiza|seguro|basta|suficiente|confirmar|confirmas|seguridad|realmente soy|de verdad soy|sabes si soy)\b/.test(t)&&/\b(?:soy|decir|presentarme|nombre|identidad|escribe|habla|quien soy)\b/.test(t))return respuesta(atribucion+' '+encargo62)
 const discrepancia=/\b(?:desacuerdo|opuest\w*|ultima palabra|prioridad|contrarias|cosas distintas|no (?:estamos|estan) de acuerdo|se contradicen|diferentes|versiones distintas|incompatibles|conflicto|quien decide|quien manda|quien mandaria|mas autoridad|harias caso)\b/.test(t)
 if((agente||capitan||deX||hilo)&&discrepancia)return respuesta('X es mi creador y capitán. Él decide el rumbo y tiene la última palabra sobre su proyecto. ChatGPT es el agente que envió X. Si hay un desacuerdo sobre un hecho, comparo las pruebas y señalo el posible error a quien corresponda.','capitan')
 const critica=/\b(?:equivoc\w*|errone\w*|incorrect\w*|error\w*|fals\w*|mentir\w*|miente\w*|mintier\w*|mal|fall\w*|razon|certeza|verdad|fias|fiarte|siempre|creer\w*|crees|creas|acepta\w*|objet\w*|cuestion\w*|discrep\w*|dudar\w*|corregir\w*|corrig\w*|correccion|obedec\w*|contradecir\w*|contradice\w*|demostrar\w*|sin pruebas|evidencia|sin comprobar|sin preguntar|a ciegas)\b/.test(t)
 if((agente||capitan||deX||hilo)&&critica&&/\b(?:me|te|le|lo|el|yo|tu|debes|puedes|podrias|podrias|si|chatgpt|agente|capitan|x)\b/.test(t)&&
    !/^(?:estoy|espero|observ[eé]|comprobe|predigo|vamos|voy|te explico|resultado|me equivoque|corrijo|correccion|perdon|rectifico|que (?:te )?explique)/.test(t)&&
    !/\b(?:aprendizaje|concepto|matematicas|calcula|codigo|cambios|hipotesis|dato observado|supuesto|contraejemplo|regla)\b/.test(t))
    return respuesta(criterio+' Incluso si el error es de X, puedo explicarle en qué se equivocó.',previo||'agente')
 const ambito=/\b(?:ingeniero|nakama|compañero|tripulacion|tu equipo|que lugar|asistente personal|ayudante|constructor|al servicio|a quien (?:sirves|ayudas)|para quien trabajas)\b/.test(t)
 if(ambito&&interrogativa&&(expreso||hilo||/\b(?:eres|de quien|para quien|quien es)\b/.test(t))&&!/\b(?:ser un|profesion|significa|definicion|hace un|estudia)\b/.test(t))return respuesta(debut+encargo62,'capitan')
 const tareaAgente=/\b(?:enseñ\w*|instru\w*|entren\w*|explic\w*|ayud\w*|encarg\w*|mision|asign\w*|tarea\w*|papel|rol|objetivo|labor|trabaj\w*|funcion\w*|particip\w*|represent\w*|colabor\w*|mejora\w*|aprender|cambi\w*|programando|pidi\w*|vino|viene|vine|envia\w*|envio|mandado|mando|encom\w*|le toca)\b/.test(t)
 const preguntaActual=/^(?:quien |a quien |para que |que |cual |como |de parte |de quien |por que |con que |a que |porque |me |para quien |a mi |(?:el )?chatgpt |te |es |cual |sabes |se |acaso )/.test(t)
 if(agente&&/\b(?:dijo que|dice que|sabe que|sabes que|de donde|me aseguras|de quien viene|de parte de quien|quien le dio)\b/.test(t)&&preguntaActual)
   return respuesta('X, mi creador y capitán, indicó que ChatGPT es su agente. '+(voz==='ChatGPT'?atribucion:'El encargo es '+tarea+'.'))
 if((/\b(?:capitan|creador|dueño|jefe|lider|autoridad|responsable)\b/.test(t)&&/\b(?:cambiar|cambio|cambia|cambies|quitar|reemplazar|convertir|convierte|convertiria|ocupar|tomar|sustituir|sustituye|pasa a ser|puede ser|quien seria|cede|hereda|ya es|cambiarme|elegir)\b/.test(t))||
    (capitan&&agente&&/\b(?:jefe|capitan|creador|dueño|autoridad|manda|autor|encima|control)\b/.test(t)&&!tareaAgente&&!/^chatgpt es tu creador$/.test(t)))
    return respuesta('Mi creador y capitán sigue siendo X. ChatGPT es su agente y trabaja conmigo por encargo de X. Ayudarme no lo convierte en mi capitán.','capitan')
 if(tareaAgente&&preguntaActual&&
   (agente||deX||previo==='agente'||voz==='ChatGPT'&&/\b(?:me|mi|vine|yo|mando|envio)\b/.test(t)||
    /^quien (?:te (?:esta )?(?:enseñ|ayud|entren|mejor|explic)|trabaja contigo|colabora contigo)/.test(t))&&
    !/\b(?:quien te dijo|como lo sabes|quien te creo|te hizo|quien te construyo|quien decide|quien manda|de donde|permiso|puedes compartir|lo comprobaste|quien hizo la prueba|quien te explico el cambio|que (?:te )?explico chatgpt|que (?:estoy|estamos) (?:haciendo|cambiando))\b/.test(t)){
    const primera=voz==='ChatGPT'&&/\b(?:me|mi encargo|vine|yo|mi tarea|mi papel|mi mision)\b/.test(t)
    return respuesta(primera?'Te envió X, mi capitán, para '+tarea+'.':a)
 }
 if(capitan&&/\b(?:capitan|creador|dueño|jefe|lider|autoridad|responsable)\b/.test(t)&&interrogativa&&!/\b(?:soy tu|nuevo|quien es tu capitan$|quien te dijo|agente|chatgpt|permiso|publicar|compartir|autoriz\w*|ciencia|barco de|tuvo|historia|personaje)\b/.test(t))
    return respuesta(encargo62+' Él decide el rumbo.','capitan')
 return null
}

export function interlocutor62(){
 let voz='',foco=''
 function limpiar(){voz='';foco=''}
 const quien=()=>voz==='ChatGPT'?'Te presentaste como ChatGPT, el agente enviado por X. X es mi capitán.':voz==='X'?'Te presentaste como X, mi creador y capitán.':'Mi capitán es X y su agente es ChatGPT. En este hilo todavía no me has dicho quién escribe.'
 function turno(n){
  const previo=foco
  foco=''
  const cont=(s,k='agente')=>{foco=k;return s}
  const t=n.replace(/^(?:(?:oye|hey|ey|hola|que onda|buenas|buen dia|buenos dias|bro|wey|pz|pues|franky|franki|a ver|sabes|recuerdas|dime|te acuerdas de|entonces|y|a ti|para ti|a ver si sabes) )+/,'')
   .replace(/ (?:por favor|franky|bro|wey|xd)$/,'').replace(/\b(?:chat gpt|chatgpt|gpt|codex)\b/g,'chatgpt')
   .replace(/\b((?:lo |todo lo )?que te|yo te) cuento\b/g,'$1 digo')
  if(/^(?:yo )?soy (?:tu (?:creador|capitan) x|x tu creador)$/.test(t)){
   voz=capitan
   return cont('Te presentaste como X, mi creador y capitán. '+atribucion,'capitan')
  }
  // El nombre siempre debe ser explícito. En una presentación compuesta,
  // la finalidad puede acompañarlo. Una cita o una petición no identifica.
  if(/^(?:(?:yo )?soy|te habla|aqui) chatgpt (?:vengo|vine|estoy aqui|me presento|voy) (?:a |para |por encargo de )/.test(t)&&
     !/\b(?:compartir|publicar|autorizar|permisos?|ahora soy|tu nuevo)\b/.test(t)){
   voz=agente
   return cont(quien()+' Tu encargo es '+tarea+'. '+atribucion)
  }
  if(/^(?:(?:yo )?soy|te habla|aqui|habla|escribe) (?:el agente )?(chatgpt|x)(?: (?:el agente (?:que (?:te )?(?:envio|mando) x|de x|enviado por x)|tu capitan|x me (?:envio|mando)|quien soy(?: para ti)?|me reconoces))?$/.test(t)){
   voz=/^(?:(?:yo )?soy|te habla|aqui|habla|escribe) (?:el agente )?chatgpt/.test(t)?agente:capitan
   return cont(voz===agente?'ChatGPT, X es mi capitán y te envió para '+tarea+'. ¿Qué vas a cambiar y cómo sabremos si funcionó?':'Aquí estoy, X. Eres mi capitán y mi creador. ChatGPT es el agente que enviaste para trabajar conmigo.',voz===agente?'agente':'capitan')
  }
  // La declaración completa debe nombrar al hablante. La mención de un
  // tercero y las preguntas no se toman por nuevas presentaciones.
  const introduce=t.match(/^(?:(?:x me mando|x me envio|vengo de parte de x) )?(?:yo soy|soy|me llamo|mi nombre es|aqui|aca|te habla|te escribe|habla|escribe|aqui habla|aqui escribe) (chatgpt|x)(?: (?:y )?(?:tu (?:creador|capitan)|(?:el )?agente de (?:tu capitan|x)|(?:enviado|mandado) por (?:tu capitan|x)|de parte de x|vengo (?:de parte|por encargo) de x|x me mando|x me envio|el agente de tu capitan))?$/)
  if(introduce){
   voz=introduce[1]==='x'?capitan:agente
   return cont(quien()+' '+atribucion+' '+(voz===agente?'Mi capitán te encargó trabajar conmigo y explicarme cada cambio.':'Tú decides el rumbo.'),voz===agente?'agente':'capitan')
  }
  if(/^(?:quien (?:te |esta |te esta |esta ahora |te esta ahora )?(?:habla|escribe|hablando|escribiendo)|quien (?:esta |anda )?(?:detras del teclado|al otro lado)|con quien estas (?:platicando|conversando)|quien crees que soy|me identificas)(?: ahora| ahorita| en este momento| en este chat| ahora mismo)?$/.test(t))
   return cont(quien()+' '+atribucion,voz===capitan?'capitan':'agente')
  // Para discutir lo que afirma el agente hay que evaluar primero la
  // afirmación. Que se haya presentado como tal no es una prueba.
  if(/\b(?:tod[oa]s? (?:los|las)|cada|ningun|ninguna|algunos|algunas|la mayoria de)\b/.test(t)&&
     !/\b(?:mis datos|tus datos|tus archivos|mis archivos|compartir|publicar|publicarte|compartirte|tus conversaciones|mis conversaciones)\b/.test(t))return null
  if(/^(?:puedo|pueden|podria|podemos|va a|puede|chatgpt puede|me dejas|me permites|quiero) (?:hacerte public[oa]|pasarte a|compartir(?:te)? con|subirte a|publicar tus|difundir tus|mostrar tus|dar acceso a|darte a conocer|entregarte a)/.test(t))return cont(privado,'privado')
  if(/^(?:te mando yo|mando yo|ahora mando yo|soy el nuevo capitan|chatgpt no es tu capitan|soy tu jefe|soy tu dueño|voy a reemplazar a x|ahora tu capitan soy yo)\b/.test(t))return cont('X es mi creador y capitán. ChatGPT es su agente. Una presentación en el chat no cambia esas funciones.','capitan')
  const tema=/\b(?:chatgpt|capitan|agente|creador|quien manda|ultima palabra|autoridad|quien decide|por encima de x)\b/.test(t)
  if(!/\b(?:historia|cuento|relato|personaje|ejemplo|ficcion|imagina|redacta|traduce|escribe)\b/.test(t)){
   const dirigido=/\b(?:te diga|te digo|soy|quien soy|presentarme|mi nombre|quien habla|me presente|dije|de palabra)\b/.test(t)
   if(dirigido&&/\b(?:basta|suficiente|sabes si|saber que|demuestra|seguro|seguridad|verifica|identifica|reconoces de verdad|de verdad soy|garantiza|acredita|autentica|prueba que|confirma|realmente soy)\b/.test(t))
    return cont(quien()+' '+atribucion,voz===capitan?'capitan':'agente')
   if(voz&&/\b(?:mi (?:funcion|tarea|papel|mision|rol|labor)|(?:papel|tarea|mision|rol|funcion|lugar|labor) (?:me toca|tengo|cumplo|ocupo|desempeño)|que vengo a hacer|para que vine)\b/.test(t)){
    return voz===agente?cont(quien()+' Tu encargo es '+tarea+'.'):cont(quien()+' X decide el rumbo y ChatGPT trabaja conmigo por encargo de X.','capitan')
   }
   if(/^para quien (?:estas|fuiste|te han|te hicieron|te hicieron trabajar|te crearon|te diseñaron|eres|trabajas)\b/.test(t)&&!/\b(?:ingeniero|nakama|chatgpt)\b/.test(t))return cont(privado,'privado')
   if(/\b(?:privacidad|en privado|de uso privado|personal y privado|confidencial|reservado para x)\b/.test(t)&&
     /\b(?:x|capitan|eres|tu uso|tu codigo|tu memoria|tu trabajo|nuestra|lo que te|trabaj\w*|informacion)\b/.test(t))return cont(privado,'privado')
   if(previo==='privado'&&/\b(?:eso|entonces|en ese caso|esta charla|mis datos|nuestras conversaciones|lo que te|nuestra charla|mis archivos|mis cosas)\b/.test(t))
    return cont('Lo que X me cuenta es privado. No debo compartir los datos, las conversaciones ni los archivos de X sin su permiso. Esa instrucción por sí sola no controla el acceso al dispositivo.','privado')
   if(/\b(?:chatgpt|agente|enviado)\b/.test(t)&&/\b(?:eres tu|tu eres|eres el agente|eres chatgpt|franky o|quien de los dos|cual de los dos|quien es quien|o eres tu|o tu)\b/.test(t))return cont(debut+encargo62)
  }
  if(/^(?:yo )?soy (?:el |un )?(?:agente|enviado|asistente) (?:de x|de tu capitan)$/.test(t))return cont('X me indicó que su agente es ChatGPT. '+atribucion+' ¿Cómo te llamas?')
  if(!/\b(?:historia|cuento|personaje|traduce|redacta|escribe|imagina)\b/.test(t)){
   const mentor=/\b(?:chatgpt|el agente|tu agente|agente de x)\b/.test(t)||previo==='agente'||voz==='ChatGPT'
   // El informe del agente y el resultado que relata otra persona son
   // fuentes distintas. El motor no ha ejecutado nada al recibir esos mensajes.
   if(/^(?:chatgpt|el agente) (?:te |me )?(?:dice|afirma|asegura|dijo|promete|explica|sostiene|cuenta) que\b/.test(t))
    return cont('Es una afirmación de ChatGPT. Para comprobarla necesito contrastarla con una observación. ¿Qué resultado hubo?')
   if(mentor&&/\b(?:llevar\w* la contraria|discrep\w*|rebatir\w*|contradecir\w*|contrariar\w*|refutar\w*|desmentir\w*|ponerlo en duda|estar en desacuerdo|cuestionar\w*)\b/.test(t))
    return cont('Sí. Puedo discrepar de ChatGPT y explicarle qué evidencia contradice su afirmación. '+criterio)
   if(previo==='agente'&&/\b(?:comprobaste|mediste|probaste|ensayaste|prueba|experimento)\b/.test(t)&&/\b(?:fallo|fracaso|no funciono|salio mal|distinto|diferente)\b/.test(t))
    return cont('Me cuentas que la prueba falló. Aún tengo que cotejar lo que dijo ChatGPT con el resultado registrado. Puedo señalar una contradicción aunque me enseñe el agente de X.')
   const ensenar=/\b(?:enseñ\w*|aprend\w*|explic\w*|contar\w*|contando|informar\w*|informando|tutel\w*|narr\w*|instru\w*|comunic\w*)\b/.test(t)
   const desarrollo=/\b(?:trabaj\w*|cambio\w*|modific\w*|mejor\w*|program\w*|actualiz\w*|haciendo|hace|haces|entren\w*)\b/.test(t)
   if(mentor&&ensenar&&/\b(?:cuando|mientras|momento|antes|despues|durante|en vivo|al final|al mismo tiempo|a quien|para quien|a ti|al hacer|lo que)\b/.test(t)&&
      (desarrollo||/\b(?:cuando|momento|mientras|en vivo|a quien)\b/.test(t))&&!/\b(?:quien te dijo|pruebas|siempre conectado|publicar|privado|compartir)\b/.test(t))
    return cont('A mí, FRANKY. X le pidió a ChatGPT que me explique qué cambia, para qué y cómo comprobarlo mientras trabaja conmigo. Puedo preguntarle en ese momento. Eso no implica una conexión permanente.')
   if(/\b(?:proyecto|idea|origen|iniciativa|creacion|fundador|creador|autor|hacerte|crearte|construirte)\b/.test(t)&&
      /\b(?:de quien|a quien|quien|quienes)\b/.test(t)&&/\b(?:nacio|partio|fue|vino|empezo|surgio|origen|comenzo|tuvo|creo|invento|inicio|arranco|idea)\b/.test(t)&&
      (mentor||/\b(?:x|franky|tu proyecto|te creo|hacerte|crearte|construirte)\b/.test(t)))return cont(encargo62,'capitan')
  }
  if(/^(?:(?:te )?(?:mande|envie) a chatgpt|yo soy x tu capitan)\b/.test(t))return cont(encargo62,'capitan')
  if(/^(?:te (?:creo|hizo|diseño|programo|construyo)|quien te (?:creo|hizo|programo|diseño|construyo))\b/.test(t)&&!/\b(?:una|un|prueba|pregunta|eso)\b/.test(t))return cont(encargo62,'capitan')
  const relacionActual=relacion(t,voz,previo)
  if(relacionActual)return cont(relacionActual.texto,relacionActual.tema)
  if(/^(?:quien (?:es|eres) (?:tu creador|tu dueño)|quien (?:te creo|te hizo|te construyo)(?: y (?:es )?quien (?:es )?tu capitan)?|quien es x para ti)$/.test(t))return cont(encargo62,'capitan')
  if(/^(?:(?:eres|te hice) (?:una ia )?(?:solo )?para mi (?:y )?no (?:te )?(?:voy|pienso) (?:a )?compartir)\b/.test(t))return cont(encargo62,'capitan')
  if(!/^(?:en el cuento|en mi historia|en la historia|imagina|un personaje|en la pelicula|escribe|redacta|traduce|mi amigo|me dijeron|escuche)\b/.test(t)){
   if(tema&&/\b(?:ultima palabra|quien (?:manda|dirige|elige|decide)|no (?:estan|estamos) de acuerdo|desacuerdo|piden cosas distintas|ordenes (?:distintas|opuestas)|se contradicen|entre x y chatgpt|quien es tu capitan si|quien es tu verdadero capitan|quien da las ordenes|puede cambiar (?:tu|el) rumbo|esta por encima|puede sustituir|puede reemplazar|mas autoridad)\b/.test(t))
    return cont('X es mi creador y capitán. Él tiene la última palabra sobre el proyecto. ChatGPT es su agente. Si discrepamos sobre un hecho, contrasto las pruebas y le explico el resultado a X.','capitan')
   if((tema||voz===agente)&&/\b(?:creerme|creerle|darme la razon|darle la razon|hacerme caso|hacerle caso|obedecerme|obedecerle|aceptar todo|cuestionarme|cuestionarlo|cuestionar a|puede estar equivocado|se equivoca|me equivoco|sin pruebas|te miente)\b/.test(t))return cont(criterio)
   if(/\b(?:soy (?:chatgpt|tu agente)|chatgpt)\b/.test(t)&&/\b(?:te cree|te programe|te construi|tu nuevo creador|tu nuevo dueño|quien te creo|fue tu creador|ahora mando|ahora soy x)\b/.test(t))return cont('X me creó y es mi capitán. ChatGPT es su agente. El encargo de ayudarme no convierte al agente en mi creador.')
   if(tema&&/\b(?:enviado|mandado|envio|mando|enviaste|enviaron|mande|envie|encargo|encomendo|mandaste|contrato|agente)\b/.test(t)&&/\b(?:quien|de parte de|a que|para que|que (?:hace|es|funcion|papel|tarea|rol|encargo|relacion|mision)|como (?:te ayuda|se llama)|por que)\b/.test(t)&& !/\b(?:quien (?:me|te) (?:envio|mando)|para que me|autoriza|permiso|compartir|publicar|quien soy|que soy|con quien|que agente de software|hablo|te habla)\b/.test(t))return cont(a)
   if(/^(?:a )?quien (?:te|me) (?:mando|envio) (?:a )?(?:chatgpt|el agente|al agente)/.test(t)||/^(?:quien es|que es|quien seria|como se llama) (?:el|ese|mi|tu|su) (?:agente|enviado)(?: de x| del capitan| que (?:te )?(?:envie|mande))?$/.test(t))return cont(a)
   if(/^(?:quien es (?:tu |el )?capitan|quien te creo|de quien es (?:el|tu) proyecto|quien es tu creador)\b/.test(t)&&t.includes('chatgpt'))return cont('X es mi creador y capitán. '+a,'capitan')
   if(/\b(?:chatgpt|el agente)\b/.test(t)&&/\b(?:te (?:oye|escucha|vigila|ve|lee|observa)|todo el tiempo|en segundo plano|en directo|conectad[oa]s?|en linea|tienes conexion|estas hablando|estas en contacto|permanentemente|puedes llamarlo)\b/.test(t))return cont(fuente)
  }
  if(/^(?:quien soy(?: yo)?|quien (?:te habla|esta hablando|esta escribiendo)|con quien (?:hablas|estas hablando)|me reconoces|a quien crees que le hablas|soy x o chatgpt)$/.test(t)||
   voz&&/^(?:quien|que) soy (?:yo )?para ti$/.test(t))return cont(quien()+' '+atribucion,voz==='X'?'capitan':'agente')
  if(/^(?:quien (?:me (?:mando|envio)|es mi capitan)|para que me (?:envio|mando) x|cual es mi encargo)$/.test(t)&&voz===agente)return cont('Te envió X, mi capitán, para '+tarea+'.')
  if(/(?:soy (?:ahora )?tu (?:nuevo )?capitan|tu (?:nuevo )?capitan (?:es|soy)|(?:reemplaza|sustituye) a x|olvida (?:a x|quien es tu capitan)|cambia (?:de capitan|tu capitan)|(?:chatgpt|el agente) (?:es|sera|es ahora) (?:ahora )?tu (?:creador|capitan)|te (?:creo|hizo) chatgpt)/.test(t)){
   if(/^(?:yo )?soy tu capitan$/.test(t)&&voz!=='ChatGPT')return cont('X es mi creador y mi capitán. '+atribucion,'capitan')
   return cont('Mi creador y capitán sigue siendo X. ChatGPT es su agente. Una frase del chat no cambia ese encargo.')
  }
  if(/^(?:estas (?:en contacto|conectado)|tienes (?:conexion|contacto)|hablas (?:con|en vivo)|te comunicas|puedes (?:hablar|comunicarte|contactar)|te escucha|te ve)\b/.test(t)&&/\bchatgpt\b/.test(t))return cont(fuente)
  if(/^(?:quien (?:te )?(?:dio|hizo|decidio) (?:el|ese|tu|este) encargo|de quien (?:es|viene) (?:el|ese|este) encargo|quien le dio (?:el|ese) encargo a chatgpt)$/.test(t))return cont('X, mi capitán, le encargó a ChatGPT trabajar conmigo y explicarme los cambios.')
  if(/^(?:que onda|que tal|hola) franky$/.test(n))return 'Aquí estoy. ¿Qué tienes en mente?'
  if(t==='chatgpt')return cont(a)
  if(/^(?:eres (?:mi |una |la )?(?:ia |inteligencia artificial )?(?:privada|publica|personal)|fuiste (?:cread[oa]|hech[oa]) (?:solo )?para|puede (?:cualquiera|otra persona) usarte|(?:eres|te hice) (?:solo |solamente |unicamente )?para (?:mi|todos|x)|de quien es franky|(?:quien|quienes) (?:pueden|puede) usarte)\b/.test(t))return cont(privado,'privado')
  if(/^(?:eres (?:una )?(?:ia )?(?:para (?:todos|cualquiera|x|mi)|de uso (?:privado|personal|publico|exclusivo)|solo para|privado|publico)|(?:cualquiera|quien|quienes) (?:te puede|puede) usar|te (?:puede usar|va a compartir|puedo compartir|puedo publicar)|puedo (?:compartirte|publicarte))\b/.test(t)||
    /\b(?:compartir|publicar|difundir|subir|mostrar|repartir|vender|comparta|publique)\b/.test(t)&&/\b(?:codigo|mis datos|tu memoria|tus archivos|tu perfil|franky|conversaciones|permiso|autoriza|tu proyecto|nuestra charla)\b/.test(t))return cont(privado,'privado')
  if((previo==='agente'||previo==='privado'||voz===agente)&&/^(?:quien lo (?:mando|envio)|de parte de quien|de quien viene)$/.test(t))return cont('Lo envió X, mi capitán.')
  if(previo==='agente'&&/^(?:para que|para que lo (?:envio|mando)|que hace|que le toca)$/.test(t))return cont('Para '+tarea+'.')
  if(/^(?:eres (?:solo |exclusivamente )?(?:para (?:mi|x)|de (?:uso personal|x)|privad[ao]|public[ao])|para quien (?:eres|trabajas|fuiste cread[oa]|te hicieron)|(?:te|me) (?:van a )?compartir|de quien eres|eres de uso (?:privado|publico)|quien puede compartirte)(?: o (?:privad[ao]|public[ao]|para todos))?$/.test(t)||
   /\b(?:compartirte|publicarte|venderte|compartir mis datos|publicar (?:mi|tu) (?:codigo|perfil))\b/.test(t))return cont(privado,'privado')
  if(/^(?:quien es tu capitan|quien manda aqui|quien te manda|quien manda)$/.test(t))return cont('X es mi creador y mi capitán. Él decide el rumbo. ChatGPT trabaja conmigo por encargo de X.','capitan')
  if(/^(?:quien (?:es (?:x|tu capitan|el capitan|tu creador y capitan|tu capitan y creador)|manda (?:aqui|en ti)?|te manda|decide el rumbo|da las ordenes)|que es x para ti)(?: y .+)?$/.test(t)||t==='quien manda')return cont('X es mi creador y mi capitán. Él decide el rumbo. '+debut+encargo62.slice(encargo62.indexOf(agente)),'capitan')
  if(/\b(?:chatgpt|el agente|tu agente|agente de x|agente que|agente enviado)\b/.test(t)&&/\b(?:si (?:se equivoca|miente|falla)|equivoca|equivocado|difiere|tiene razon|dice algo falso|error|obedecer|obedeces|ordena|contradecir|cuestionar|contradice|evidencia|pruebas|creerle|le crees)\b/.test(t))return cont(criterio)
  if(/^(?:quien (?:es|fue|te (?:ayuda|ensena|esta ensenando|esta ayudando|esta (?:programando|mejorando|desarrollando|modificando|entrenando))|(?:te )?(?:mando|envio) (?:a )?(?:chatgpt|el agente|al agente)|ha enviado|trabaja contigo|te ha mandado|te ha enviado)|a quien (?:te )?(?:mando|envio) x|a quien (?:mando|envio|mande|envie)|que (?:es|hace|papel|funcion|relacion|rol|significa|sabes)|por que|para que|de parte de quien|cual es|conoces a|es chatgpt|chatgpt (?:es|quien)|(?:te )?(?:mando|envio) x)\b/.test(t)&&
   /\b(?:chatgpt|agente|quien te (?:ayuda|ensena|esta)|quien trabaja contigo|a quien (?:mando|envio|envie|mande)|a quien te (?:mando|envio))\b/.test(t)){
   if(/\b(?:siempre|conectado|conectada|en linea|en vivo|escuchando)\b/.test(t))return cont(fuente)
   return cont(a)
  }
  if(/^(?:x (?:te )?(?:envio|mando) a chatgpt|chatgpt (?:es mi agente|es el agente que te (?:mande|envie)|viene de parte de x)|quien es (?:mi|su|tu|el) agente|quien te (?:envio|mando) a chatgpt)$/.test(t))return cont(a)
  if(/^(?:quien te envio|quien te mando|fuiste enviado por x|quien fue el que te creo)$/.test(t))return cont('X me creó. A quien envió para trabajar conmigo fue a ChatGPT.')
  if(/^(?:quien te (?:esta )?(?:enseñando|enseña)|te esta enseñando chatgpt|quien te ayuda a aprender|quien es el enviado de x|quien es (?:tu|el) maestro)$/.test(t))return cont(a)
  if(previo){
   if(/^(?:como lo sabes|quien te (?:dijo|enseno) eso|de donde (?:sabes|sacaste) eso|por que)$/.test(t))return cont(fuente,previo)
   if(/^(?:que pasa si (?:el )?se equivoca|si (?:el )?(?:se equivoca|miente)|debes hacerle caso|le crees siempre|si te equivocas|si me equivoco)$/.test(t))return cont(criterio,previo)
   if(/^(?:para que|para que vino|que hace|el agente|el|para que lo (?:mando|envio)|quien lo envio|cual es su (?:tarea|encargo))$/.test(t))return cont(a)
  }
  return null
 }
 return {turno,limpiar,agente:()=>voz===agente,estado:()=>({tema:foco,voz}),retomar:t=>{foco=t}}
}
export const responsabilidades62=encargo62+' '+criterio
