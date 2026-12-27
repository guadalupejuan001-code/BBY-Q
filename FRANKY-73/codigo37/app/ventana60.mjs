// Contexto transitorio, nunca escrito en perfil ni integrado en la evidencia.
// Cada método verifica sus propias variables y el nexo de la pregunta con ellas.
import {continuarFis60} from './continuarFis60.mjs'
import {continuarMat60} from './continuarMat60.mjs'
import {continuarCiencia60} from './continuarCiencia60.mjs'
import {continuarPlan60} from './continuarPlan60.mjs'
import {continuarRelato60} from './continuarRelato60.mjs'
import {normalPublica60} from './patrones60.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {normal59} from './indice59.mjs'
const metodos=[continuarFis60,continuarMat60,continuarCiencia60,continuarPlan60,continuarRelato60]
const corta=/^(?:olvida|olvidalo|retira|reinicia|borra|terminamos|empieza de nuevo|olvida lo anterior|fin del relato|nueva historia|nuevo relato|otro relato|otro ejemplo|otro ejercicio)\b/
const privado=/\b(?:esto es privado|no (?:aprendas|registres|analices|guardes|anotes|memorices|recuerdes)|sin (?:guardar|registrar)|solo escucha|no le cuentes|es secreto)\b/
export function ventana60(){
 let ventana=[]
 function borrar(){ventana=[]}
 function registrar(q){
  if(q.startsWith('/')){if(/^\/(?:nuevo|olvidar|pausa|reiniciar|loto)/.test(q))borrar();return null}
  const n=normal59(q)
  if(q.length>540||/[\p{C}]/u.test(q)||corta.test(n)||privado.test(n)||sinRegistro45(q)||reservado24(normalPublica60(q))){
   borrar()
   return null
  }
  if(!n||/^(?:guarda|recuerda que|registra|aprende|repite|traduce|cuando diga|en mi idioma|ejecuta)\b/.test(n)||/[→\[\]{}]/u.test(q))return null
  const anteriores=ventana
  ventana=[...ventana,q].slice(-8)
  return anteriores
 }
 function resolver(q,anteriores){
  if(!anteriores||q.length>540)return null
  for(const responder of metodos){
   const x=responder(q,anteriores.slice())
   if(typeof x==='string'&&x.trim()&&!/NaN|undefined|Infinity|\[object Object\]/.test(x))return x.trim()
  }
  return null
 }
 return {registrar,resolver,borrar}
}
