// Una ruta de recuperación de último recurso para los silencios del intérprete.
// Las respuestas directas requieren un ejercicio o una asociación explícita.
import {crearEjercicios59} from './ejercicios59.mjs'
import {crearSucesos59} from './sucesos59.mjs'
import {crearMedidas59} from './medidas59.mjs'
import {crearEscenarios59} from './escenarios59.mjs'
import {crearPalabras59} from './palabras59.mjs'
import {crearFrase60} from './frase60.mjs'
import {definiciones57} from './memoria28.mjs'
import {normal59} from './indice59.mjs'
export function crearRescate59(){
 const ejercicios=crearEjercicios59(),sucesos=crearSucesos59(),medidas=crearMedidas59(),escenas=crearEscenarios59(),palabras=crearPalabras59()
 const frases=crearFrase60()
 function borrar(){ejercicios.borrar();sucesos.borrar();medidas.borrar();escenas.borrar();palabras.borrar();frases.borrar()}
 function leer(q,estado,perfil){
  if(/^(?:olvida|borra|elimina|cambiemos de tema|otra cosa|nuevo tema)\b/u.test(normal59(q))){borrar();return null}
  const hueco=frases.turno(q)??ejercicios.turno(q)
  if(hueco)return {directa:hueco}
  const voz=palabras.turno(q,definiciones57(estado,perfil))
  if(voz?.directa||voz?.aceptada)return voz
  const cantidad=medidas.turno(q),escena=escenas.turno(q),suceso=sucesos.turno(q)
  if(cantidad&&medidas.prioridad?.())return {directa:cantidad}
  const candidatos=[...new Set([voz?.apoyo,cantidad,escena,suceso].filter(Boolean))]
  return candidatos.length===1?{apoyo:candidatos[0]}:null
 }
 function usar(respuesta,opcion){
  if(opcion?.aceptada&&/^No concuerdan las palabras|^No tengo una respuesta clara|^Milthon · aclarar/.test(respuesta))return opcion.aceptada
  if(!opcion?.apoyo||typeof respuesta!=='string')return respuesta
  const n=normal59(respuesta)
  if(/^(?:no (?:lo se|se |me (?:has dicho|dijiste|dices)|tengo (?:una respuesta clara|datos|informacion|ese dato|evidencia|una lectura clara)|puedo (?:saber|determinar|calcular|responder|deducir|inferir))|todavia no (?:se|tengo)|milthon (?:aclarar|aislar)|me (?:falta|faltan) |aun no (?:se|tengo)|falta (?:un|el|la|saber|informacion) )/.test(n))return opcion.apoyo
  return respuesta
 }
 return {borrar,leer,usar}
}
