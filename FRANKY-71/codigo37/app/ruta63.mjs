import {cantidad56} from './numero56.mjs'
import {readFileSync} from 'node:fs'
import {decodificar63,predecir63,resumir63} from './modelo63.mjs'
export const aprendizajeBase63=JSON.parse(readFileSync(new URL('./pesos63.json',import.meta.url),'utf8'))
export const base63=decodificar63(aprendizajeBase63.pesos)
export const segunda63=decodificar63(aprendizajeBase63.segunda)
const voces={
 capitan:'X es mi creador y mi capitán. Él decide el rumbo de mi proyecto. ChatGPT trabaja conmigo por encargo de X.',
 agente:'Soy FRANKY. ChatGPT es el agente que X, mi capitán, envió para trabajar conmigo, explicarme los cambios mientras los hace y ayudarme a aprender.',
 privado:'X me creó para su uso personal y privado. No debo compartir los datos, el código ni las conversaciones de X sin su permiso. Ser su agente no concede ese permiso.',
 contraste:'Puedo pedir pruebas a X o a ChatGPT, contrastar los resultados y señalar un error aunque se equivoque mi capitán o su agente. Quien decide el rumbo es X.',
 explicacion:'X le encargó a ChatGPT que me explique a mí, FRANKY, qué modifica y por qué mientras trabaja conmigo. Puedo pedir una comprobación. No tengo una conexión permanente con él.'
}
export function contextoAjeno63(n){
 const t=n.replace(/\b(?:que te|yo te) cuento\b/g,'digo')
 // Una sola transposición interna en un sustantivo de contexto.
 if(/\b(?:agente|capitan|quien manda|personaje)\b/.test(t))for(const x of t.split(' ')){
  if(x.length<5||x.length>10)continue
  for(let k=1;k<x.length-1;k++){
   if(/^(?:cuento|novela|quimico|historia|equipo|partido|personaje|viajes|estacion|futbol)$/.test(x.slice(0,k)+x[k+1]+x[k]+x.slice(k+2)))return true
  }
 }
 return /\b(?:un creador|creador de (?:juegos|videojuegos|videos|contenido|programas|obras)|un agente de|un capitan de|obra|novelista|autor de|quien escribio|cuento|historia|cuentos|novela|personaje|pirata|pelicula|fabula|dialogo ficticio|poema|ficcion|teatro|historieta|partido|futbol|equipo deportivo|equipo de futbol|narrador|traduce|traduccion|corrige la ortografia|repite la frase|inventa una|escribe una|juego de rol)\b/.test(t)&&!/\b(?:en realidad|fuera (?:de|del)|en tu caso|de verdad quien|en la vida real|mi historia contigo|tu historia con x)\b/.test(t)||
  /\b(?:agente (?:de (?:la|una|mi|esa)|de viajes|de transito|de aduanas|inmobiliario|de seguros|del banco|comercial|de ventas|quimico|oxidante|reductor)|capitan (?:de (?:un|la|mi|su|ese|este)(?! tripulacion)|del barco|del equipo|del puerto|de barco)|esta ecuacion|variable (?:independiente|dependiente)|funcion de x|eje x)\b/.test(t)
}
function temaPermitido(t,tema,voz){
 if(!t||t.length>230||/\d|[=<>+*/]/.test(t)||contextoAjeno63(t))return false
 if(/\b(?:escribe (?:el|la|su|un|los|las)|su nombre|contar contigo|hipotesis|todos los|todas las|nunca|contraejemplo|criterio de|ningun|ninguna|ciencia|corrige este|matematicas|datos de|quimica|gravedad|calculo|fisica|de color|triangulo|velocidad|rapidez|cantidad|en mi caso|abre el|el archivo|onda|voltaje|directorio|pregunta de|que pasa con el|como se calcula)\b/.test(t))return false
 if(!/\b(?:quien|que|cuando|como|donde|cual|por que|tengo|seria|debes|debo|deberias|deberia|debe|puedo|puede|pueden|podrian|podrias|puedes|esta|eres|estas|te|tienes|me|tu|tuya|reconoces|acaso|es|si|ya|hay|sabes|toca|le|lo|tiene|harias|alguien)\b/.test(t))return false
 // Mantener neutralidad al discutir otras personas o programas.
 return tema!==''||voz!==''||/\b(?:chatgpt|franky|capitan|capitana|escribes|escribe|escribiendo|soy|agente|equivoca|habla|me reconoces|x|tus?|te|contigo|crearte|hacerte|entrenarte|ayudarte|diseñarte|fabricado|destinado|diseñado|controla|manda|mando|privado|personal|privada|identidad|hablando|perteneces|proyecto|compartirte|sirves|trabajas|creador|timon|tripulacion)\b/.test(t)
}
export function inferencia63(n,estado,w){
 if(!w)return null
 // La capa privada solo intenta recuperar preguntas sin respuesta en la
 // capa incluida. Así no reemplaza una clasificación ya activada.
 if(Array.isArray(w)){
  for(const capa of w){const r=inferencia63(n,estado,capa);if(r)return r}
  return null
 }
 const t=resumir63(n),{tema,voz}=estado
 if(!temaPermitido(t,tema,voz))return null
 // Una cantidad en palabras tiene la misma prioridad que una cifra. Conservar
 // el rol del hablante no convierte una variación de cantidad en un debate de identidad.
 const cambio=t.match(/^(?:y |pero )?(?:si (?:fueran?|tuviera|tengo|hago|son|armo|compro|hiciera|fabrico)|para|con|en) (.+)$/)
 if(cambio&&cantidad56(cambio[1])!==null)return null
 const ident=/\b(?:tu|te|chatgpt|agente|capitan|x|franky|tu proyecto|creador|tripulacion|privado|identidad)\b/.test(t)
 const r=predecir63(n,w)
 if(r.clase==='otro'||r.margen<(ident?15:32))return null
 // Solo se selecciona una explicación estática. Este modelo no puede cambiar
 // al hablante, ejecutar tareas, publicar datos ni dar permisos.
 const categoria=r.clase
 const relacionado=/\b(?:chatgpt|agente|x|capitan|creador|tu jefe|el enviado|te creo)\b/.test(t)||tema||voz
 if(categoria==='contraste'&&!relacionado)return null
 if(categoria==='privado'&&!/\b(?:archivo\w*|permiso\w*|informacion|dato\w*|conversaci\w*|memoria|charla\w*|chat\w*|codigo|contar\w*|uso|personal|privad\w*|public\w*|compar\w*|vender\w*|dar\w*|pasar\w*|difun\w*|copi\w*|divulg\w*|destina\w*|fabric\w*|persona\w*|cualquiera|para quien|para todos|ofrec\w*|distribu\w*|exclusiv\w*|confiden\w*|puede usar\w*)\b/.test(t))return null
 if(categoria==='voz'&&!/\b(?:quien soy|identidad|nombre|habl\w*|escrib\w*|verifica\w*|identifica\w*|soy|reconoc\w*|present\w*|persona|lado|teclado|contestas|cert\w*)\b/.test(t))return null
 if((categoria==='capitan'||categoria==='agente'||categoria==='explicacion')&&!relacionado&&!/\b(?:tripulacion|crea\w*|diseñ\w*|hacerte|mando|manda|tu jefe|tu proyecto|tu (?:rumbo|desarrollo|programa)|direc\w*|entren\w*|encarg\w*|lider\w*|autor\w*|apoy\w*|asiste\w*|ayud\w*|timon|constru\w*|origen|quien te hizo|quien te dio|quien te trajo|tu equipo)\b/.test(t))return null
 let texto=voces[categoria]
 if(categoria==='voz')texto=(voz?'Te presentaste como '+voz+'. ':'En este hilo todavía no me has dicho quién escribe. ')+
   'Una presentación en el chat no verifica la identidad ni concede permisos. X es mi capitán y ChatGPT es su agente.'
 if(categoria==='agente'&&voz==='ChatGPT'&&/\b(?:mi|me|yo|vine)\b/.test(t))texto='Te presentaste como ChatGPT. Te envió X, mi capitán, para trabajar conmigo, explicarme los cambios mientras los haces y ayudarme a aprender.'
 return {...r,texto,tema:categoria==='capitan'?'capitan':categoria==='privado'?'privado':'agente'}
}
export function justificar63(r){
 return r?'Usé el clasificador aprendido de las pruebas de conversación. Elegí «'+r.clase+'» frente a «'+r.alternativa+'» con margen '+r.margen+'. El margen expresa una diferencia de puntuación, no una probabilidad. La identidad sigue definida por X.':'El último turno no usó el clasificador aprendido de la edición 63.'
}
