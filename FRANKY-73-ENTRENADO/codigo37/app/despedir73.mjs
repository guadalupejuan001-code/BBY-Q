// Intención del hablante actual. La aplicación sólo carga coeficientes.
// El historial no aporta un tema ni un número de turno que anuncie el final.
import {readFileSync} from 'node:fs'
import {normal59} from './indice59.mjs'

const tiempo=/\b(?:luego|despues|pronto|mañana|al rato|en (?:un|otro) (?:rato|momento)|mas tarde|otro dia|otra vez|otra ocasion|la proxima|a la vuelta|cuando vuelva)\b/
const charla=/\b(?:hablar|conversar|charlar|platicar|conversacion|charla|platica|compañia|compartir|escuchar|escucharme|leerme|acompañarme|escucha|estar ahi|estar aqui|este rato|el rato|este ratito|la platica|el espacio|hacerme caso|tu tiempo|la paciencia|hacerme compañia|desahogarme|contartelo)\b/
const solicita=/\b(?:dime|dame|explica\w*|escribe\w*|redacta|traduce|calcula|inventa|analiza|repite|ayudame|recuerda\w*|puedes|podrias|enseñame|hazme|busca|corrige|resume|cuenta|cuentame|preguntame|ayudas|ayudarias|completa|responde|describe)\b/
const cuenta=/\b(?:dijo|dije|dices|dice|decir|decia|dijeron|dijiste|oi|grito|escribi|escribio|leyo|contest[oe]|respond[io]|puso|mando|repitio|insistio|solto|prometi|despidio|dio un|aviso|pregunto|preguntaron|menciono|diciendo|dijera|escuche|contaba|decian|respondieron|mensaje|carta|cancion|palabra|frase|titulo|significa|historia|escena|dialogo|novela)\b/

export function rasgosCierre73(q,historia=[]){
 // Separar el texto citado antes de medir la posición de los indicios.
 const voz=q.replace(/[«“"'‘`][^»”"'’`\n]*[»”"'’`]/gu,' cita ')
 // El destino de un desplazamiento se liga a su propia oración. Una
 // valoración posterior de la plática conserva el contexto del turno.
 const oracion=normal59(voz.split(/[.!;\n]+/u).filter(t=>t.trim()).at(-1))
 const n=normal59(voz).replace(/([aeiouys])\1+\b/gu,'$1').replace(/([a-z])\1{2,}/gu,'$1')
 const hay=r=>r.test(n)
 const h=historia.at(-1)
 const gracias=hay(/\b(?:gracias|agradezco|agradecid[oa]|grax)\b/)
 const valora=hay(/\b(?:gusto|agrado|placer|encanto|disfrute|disfrutado|bonito|bonita|bien|sirvio|ayudo|lindo|linda|genial|agradable|alivio|sento)\b/)
 const diferir=hay(tiempo)
 const futuro=hay(/\b(?:hablamos|platicamos|charlamos|conversamos|seguimos|retomamos|continuamos|volvemos|seguiremos|hablaremos|escribo|cuento|contacto|retomo|vuelvo)\b/)
 const saludo=hay(/\b(?:saludos|buenas noches)\b/)
 const marca=hay(/\b(?:adios|chao|chau|bye|ciao|cuidate|cuidese|descansa|abrazos?|besos?|despido|agur|nos (?:vemos|leemos|pillamos|topamos|vidrios)|te cuidas|que (?:te vaya|estes bien|descanses|duermas bien|tengas (?:un|una|buena?|lind[oa]))|dulces sueños)\b/)
 const hasta=hay(/\bhasta (?:pronto|luego|mañana|siempre|otra|la (?:vista|proxima)|el (?:rato|lunes|martes|miercoles|jueves|viernes|sabado|domingo))\b/)
 const sale=hay(/\b(?:(?:aqui|ahi) le (?:paro|corto)|me (?:retiro|desconecto|marcho|despido|piro|largo|abro|salgo)|me (?:tengo|debo) (?:que )?(?:ir|desconectar|retirar|marchar|salir)|(?:tengo que|debo|toca|hora de|necesito) (?:irme|salir|desconectarme|retirarme|marchar|colgar)|te dejo|le (?:caigo|llego)|ahi te ves)\b/)
 const ir=hay(/\b(?:me (?:voy|ando yendo)|voy a (?:dormir|descansar|acostarme|desconectar\w*|cerrar|colgar)|me tengo que ir|me toca irme)\b/)
 const basta=hay(/\b(?:dejamos|dejemos(?:lo)?|dejarlo|cortamos|paramos|paremos|terminemos|terminamos|cerramos|cerremos|cierro|corto|dejo|basta|estuvo|suficiente|seria todo|era todo|eso es todo|nada mas|es todo|hasta aqui|hasta aca)\b/)
 const limite=hay(/\b(?:por (?:hoy|ahora|esta vez|mi parte)|de momento|hasta (?:aqui|aca)|aqui|ahi|asi|mañana|despues|con (?:eso|esto)|ya|la (?:sesion|conversacion|charla)|el chat)\b/)
 const agota=hay(/\b(?:no (?:necesito|quiero añadir|tengo) nada mas|no (?:quiero|puedo) (?:seguir )?(?:hablar|charlar|platicar|conversar|seguir|hablando|platicando|charlando) mas)\b/)
 const fin=agota||hay(/\b(?:es todo|era todo|seria todo|hasta aqui|hasta aca)\b/)
 const habla=hay(charla)
 const corto=n.split(' ').length<=4
 const cita=voz!==q
 const relata=hay(cuenta)
 const pregunta=/[?¿]/u.test(voz)||hay(/^(?:como|cuando|por que|quien|donde|cual|que significa)\b|\b(?:de que|por que|o no)$/)
 const tarea=hay(solicita)
 const niega=!agota&&hay(/\b(?:no|nunca|tampoco|sin (?:decir|despedirme)|ni|evita)\b/)
 const sigue=hay(/\b(?:pero|aunque|antes de|todavia|aun|espera|sigamos|sigue|continua|continuemos|falta|sigo|otra cosa|una cosa|otra pregunta|una pregunta|algo mas|por cierto|te queria|te quiero|te iba|te voy a|a proposito|por otro lado|y luego|despues de eso|quiero contar|y entonces|otra duda|tengo otra|tengo una pregunta|falta algo)\b/)
 const pasado=hay(/\b(?:ayer|anoche|cuando|siempre|a veces|antes|cada|solia|iba|estaba|habia|fui|acorde|acuerdo|recuerdo|todos los|la mañana|todas las|luego de|despues de|hace|años|horas)\b/)
 const objeto=hay(/\b(?:de|sobre|con|para|a) (?:la|el|los|las|mi|mis|un|una|tu|su|otra|otro|esa|ese)\b/)
 // Alcance de un objeto o de un comentario sobre la despedida.
 const complemento=hay(/\b(?:dejo|terminamos|dejamos|estuvo|es todo|era todo|nos vemos|nos leemos|basta|salgo|nada mas) (?:de|que|del|la|el|una?|este|esta|eso|en|cada|bueno|para|mi|con|mentira|aqui|\w+ar|\w+er|\w+ir)\b/)
 const pausa=hay(/\b(?:un rato|en paz|descansar|la (?:conversacion|charla)|el chat)\b/)
 const circunstancia=hay(/\b(?:(?:trabaj\w*|estudi\w*|quedar\w*|tard\w*|esperar|plazo) hasta|mañana (?:me )?tengo|en (?:la|el) \w+$|a las)\b/)
 const mencion=hay(/\b(?:su|tu|ese|el|un|mi|del|al) (?:adios|hasta|chao|bye|chau|nos vemos)\b/)
 const retorno=futuro&&diferir
 const gratitud=(gracias||valora)&&habla
 const balance=basta&&limite
 const gesto=marca||hasta||sale||ir||retorno||balance||fin||gratitud
 const oposicion=pregunta||tarea||relata||niega||sigue||mencion||circunstancia||complemento&&!pausa
 const x={
  sesgo:true,circunstancia,marca,hasta,sale,ir,basta,limite,fin,retorno,gratitud,gracias,valora,habla,
  futuro,diferir,saludo,corto,complemento,mencion,cita,relata,pregunta,tarea,niega,sigue,pasado,objeto,
  balance,gesto,oposicion,contexto:!!h,
  reciproco:h?.tipo==='despedida'&&hay(/\b(?:igual|igualmente|tambien|gracias|lo mismo)\b/),
  saludoEnCharla:saludo&&!!h&&corto,
  gratitudEnCharla:gratitud&&!!h,agradeceTodo:gracias&&hay(/\bpor todo\b/),
  irDestino:ir&&/\bme voy (?:a|al|con|de|para|\w+ndo)\b/.test(oracion),
  descanso:ir&&hay(/\b(?:dormir|cama|acostar\w*|descansar|desconectar\w*|sobre)\b/),
  breve:gesto&&corto,conflicto:gesto&&oposicion,
  explicita:gesto&&hay(/\b(?:ya|bueno|ahora|pues|vale|va|listo|sale|entonces|venga|anda|dale)\b/),
  apertura:hay(/\b(?:hola|buenas tardes|buenos dias|saludos (?:a|desde)|oye|que tal)\b/),
  tercero:hay(/\b(?:ella|ellos|el|mi|sus|su|le|les|se|amigo|hermano|madre|papa)\b/),
  volicion:hay(/\b(?:pensando|pienso|duda|saber|podamos|quizas|quiero|queria|ojala|gustaria|podria|voy a decir)\b/),
  aplaza:balance&&diferir,
  formula:hay(/(?:^| )(?:te dejo|nos vemos|me voy|nos leemos|me retiro)$/),
  voz:hay(/\b(?:contigo|franky|compa|cuate|carnal|bro|crack|wey|amiga|hermano)\b/)
 }
 return Object.keys(x).filter(k=>x[k])
}

let pesos
export function cierre73(q,historia=[]){
 if(typeof q!=='string'||!q.trim()||q.length>2048)return {cerrar:false,puntuacion:0}
 pesos??=JSON.parse(readFileSync(new URL('./datos/despedir73.json',import.meta.url),'utf8'))
 const suma=rasgosCierre73(q,historia).reduce((z,k)=>z+(pesos[k]??0),0)
 const puntuacion=1/(1+Math.exp(-suma))
 return {cerrar:puntuacion>=.5,puntuacion}
}
