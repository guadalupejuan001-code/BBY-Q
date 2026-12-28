// Las expresiones aprendidas pueden preguntar por evidencia. No son macros
// ejecutables y no pueden elegir herramientas, rutas, consultas ni destinos.
import {normal59 as norm} from './indice59.mjs'
import {reservado24} from './aprender24.mjs'
export const intenciones61=Object.freeze({
 accion:'Qué hiciste',prueba:'Cómo lo comprobaste',limite:'Qué te falta',fallo:'Qué falló',
 motivo:'Por qué',aprendizaje:'Qué aprendiste',siguiente:'Qué sigue',destino:'Dónde lo guardaste',
 imagen:'Qué ves',lectura:'Qué dice',lista:'Qué enlaces hay',fuente:'Cuál es la fuente'
})
export function validarPreguntas61(a=[]){
 if(!Array.isArray(a)||a.length>48)throw Error('No puedo cargar ese conjunto de preguntas.')
 const vistas=new Set()
 for(const z of a){
   if(!z||Object.keys(z).sort().join()!=='clave,intencion'||typeof z.clave!=='string'||z.clave!==norm(z.clave)||z.clave.length<3||z.clave.length>72||
     vistas.has(z.clave)||reservado24(z.clave)||typeof z.intencion!=='string'||!Object.hasOwn(intenciones61,z.intencion)||
     /^(?:abre|ejecuta|guarda|descarga|cambia|modifica|edita|importa|borra|busca|aprende|deja de|mira|nuevo|pausa|salir)\b/.test(z.clave))throw Error('Usa una pregunta breve y única sin datos privados ni comandos.')
   vistas.add(z.clave)
 }
}
export function leccion61(s,memoria){
 const x=s.match(/^(?:cuando (?:te )?(?:pregunte|diga)|si (?:te )?(?:pregunto|digo)) ["«“]([^"»”]+)["»”][, ]+(?:me refiero a|quiero decir|significa|responde como si (?:te )?preguntara) ["«“]([^"»”]+)["»”]$/iu)
 if(!x)return null
 const intencion=Object.keys(intenciones61).find(k=>norm(intenciones61[k])===norm(x[2]))
 if(!intencion)return 'Puedo aprender otras maneras de preguntar por un trabajo. Elige como significado una de estas preguntas · '+Object.values(intenciones61).join(', ')+'.'
 const clave=norm(x[1])
 const anterior=memoria.preguntas||[]
 const preguntas=[...anterior.filter(z=>z.clave!==clave),{clave,intencion}]
 validarPreguntas61(preguntas)
 return {preguntas,resumen:'Asocié «'+clave+'» con «¿'+intenciones61[intencion]+'?». La respuesta dependerá del trabajo actual. Usa /guardar61 para conservar la asociación.'}
}
