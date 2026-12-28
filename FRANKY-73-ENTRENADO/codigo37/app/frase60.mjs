// Una frase citada en un ejercicio no es un hecho del relato. Solo se
// conserva la última versión que se pudo analizar y transformar completa.
import {analizarFrase56,flexionarFrase56,norm} from './lengua56.mjs'
import {sustantivo56} from './numero56.mjs'
import {admisible53} from './planes53.mjs'

const cambio=/\b(?:pasa|pasala|pon|ponla|cambia|cambiala|transforma|transformala|convierte|conviertela|conjuga|reescribe|escribe|como (?:seria|quedaria|se dice))\b/u
const referencia=/\b(?:(?:esa|esta|la) (?:misma )?(?:frase|oracion)|la anterior|la misma|ponla|pasala|cambiala|transformala|conviertela)\b/u
const breve=/^(?:y |ahora |entonces )+(?:(?:al?|en) )?(?:pasado|presente|futuro|plural|singular)$/u
const unico=xs=>[...new Set(xs)]
function cambios(orden,frase){
 const tiempos=unico(orden.match(/\b(?:pasado|presente|futuro)\b/gu)??[])
 const sujetos=[],objetos=[]
 // Resolver primero el rol nombrado. Un número sin rol explícito afecta
 // al sujeto y por concordancia al verbo, nunca al objeto.
 const resto=orden.replace(/\b(?:(singular|plural) (?:el |del )?(sujeto|objeto|complemento)|(sujeto|objeto|complemento)(?: directo)? (?:al? |en )?(singular|plural))\b/gu,
  (_,antes,a,b,despues)=>{((a||b)==='sujeto'?sujetos:objetos).push(antes||despues);return ' '})
 sujetos.push(...(resto.match(/\b(?:singular|plural)\b/gu)??[]))
 const uno=resto.match(/\b(?:un solo|una sola) ([\p{L}-]+)/u)
 if(uno){
  const o=sustantivo56(frase.resto)
  if(!o||norm(o.lema)!==uno[1])return {duda:'¿Qué objeto de la frase debe quedar en singular?'}
  objetos.push('singular')
 }
 if(tiempos.length>1||unico(sujetos).length>1||unico(objetos).length>1)
  return {duda:'Veo dos cambios incompatibles. ¿Qué tiempo y número quieres para cada parte?'}
 return {tiempo:tiempos[0],numero:sujetos[0],objeto:objetos[0]}
}
export function crearFrase60(){
 let previa=null,inmediata=false
 function borrar(){previa=null;inmediata=false}
 function turno(q){
  const seguida=inmediata
  inmediata=false
  if(typeof q!=='string'||q.length>480||!admisible53(q.replace(/[«»“”"']/gu,'')))return null
  const citas=[...q.matchAll(/[«“"']([^»”"']+)[»”"']/gu)]
  if(citas.length>1)return null
  const cita=citas[0],orden=norm(cita?q.replace(cita[0],' '):q)
  if(!/\b(?:pasado|presente|futuro|singular|plural)\b/u.test(orden)||
     /\b(?:no|nunca|si|imagina|significa|olvida|guarda|recuerda|pregunto|esta en|que tiempo)\b/u.test(orden))return null
  if(cita){
   if(!cambio.test(orden)||!cita[1].trim().includes(' '))return null
   borrar()
  }else if(!previa||!(referencia.test(orden)||seguida&&breve.test(orden)))return null
  const e=cita?analizarFrase56(cita[1],null,true):previa
  if(!e||e.error||e.omitido||e.marca||e.largo!==1)return null
  const objetivos=cambios(orden,e)
  if(objetivos.duda)return objetivos.duda
  if(objetivos.numero&&objetivos.numero!==e.numero&&
     (['ser','estar','parecer'].includes(e.lema)||e.cliticos.some(x=>['me','te','nos','os'].includes(x))))return null
  const resultado=flexionarFrase56(e,objetivos)
  if(!resultado)return 'Necesito un sujeto y un objeto que pueda cambiar sin inventar una cantidad ni una persona.'
  const nueva=analizarFrase56(resultado,null,true)
  if(!nueva||nueva.error||nueva.lema!==e.lema)return null
  previa=nueva
  inmediata=true
  return resultado
 }
 return {turno,borrar}
}
