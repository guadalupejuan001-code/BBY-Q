// Inferencia limitada a nombres de dos sílabas simples CV-CV.
// Las dos posiciones son hipótesis distintas, incluso si una muestra
// con dos sílabas idénticas no permite distinguirlas.
import {normal59 as n} from './indice59.mjs'
const cv=/^(?:[bcdfgjklmnñpstvz][aeiou]){2}$/u
const duplicar=(s,i)=>s.slice(2*i,2*i+2).repeat(2)
const titulo=s=>s[0].toUpperCase()+s.slice(1)
const limite='Solo compruebo esta pauta en nombres de dos sílabas simples de consonante y vocal. Un nombre diferente puede requerir otra regla.'
const duda=texto=>({texto,patron:'Pendiente',prueba:texto,limite,duda:true})
const marca=/\b(?:motes?|apodos?|sobrenombres?|alias)\b/
const silabas=/\b(?:silabas?|bisilab[ao]s?)\b/
const mostrar=x=>x.map(([a,b])=>titulo(a)+' → '+titulo(b)).join(', ')
function deducir(ejemplos){
 const indices=[0,1].filter(i=>ejemplos.every(([a,b])=>duplicar(a,i)===b))
 if(!indices.length)return duda('No hay una sola posición que explique todos los motes. ¿Qué ejemplo o regla debo corregir?')
 if(indices.length>1||new Set(ejemplos.map(p=>p[0])).size<2)return duda('Necesito otro nombre con dos sílabas distintas y su mote para comparar las posiciones.')
 const i=indices[0],fuente=mostrar(ejemplos),patron='Repito dos veces la '+(i?'segunda':'primera')+' sílaba.'
 const prueba='Comparé las dos posiciones en '+fuente+'. '+patron
 return {i,patron,prueba,fuente,limite,texto:'Una pauta que encaja es esta. '+patron+' '+fuente+'.'}
}
export function crearSilabas70(){
 let estado
 function borrar(){estado=null}
 function turno(q){
  const t=n(q),prev=estado
  borrar()
  if(!t||q.length>550||/\d/.test(q)||/\b(?:no|salvo|excepto|aleatorio|azar|nunca|olvida|cambio de tema|traduce|traduccion|ignora)\b/.test(t))return null
  const plantea=marca.test(t)&&silabas.test(t)&&/\b(?:repet\w*|repit\w*|duplic\w*|dos veces)\b/.test(t)
  const activo=prev||plantea||marca.test(t)&&/\b(?:ejemplos|registro|regla)\b/.test(t)
  if(!activo)return null
  const objet=t.match(/\b(?:se llama|llamad[oa]|nombre de|nombre es|para|corresponde a|mote de|apodo de) ([a-zñ]{2,20})\b/u)
  if((/[¿?]/.test(q)||/\b(?:que mote|que apodo|dime el mote|cual seria)\b/.test(t))&&marca.test(t)){
   if(!prev?.datos?.length)return duda('Me falta la convención de los motes. ¿Puedes darme dos ejemplos del registro con el nombre y su mote?')
   const h=deducir(prev.datos)
   estado=prev
   if(h.duda)return h
   if(!objet||!cv.test(objet[1]))return duda(limite+' Necesito un nombre compatible o que indiques la división silábica.')
   const valor=titulo(duplicar(objet[1],h.i))
   return {...h,texto:'Con esa pauta, el mote de '+titulo(objet[1])+' sería '+valor+'. '+h.patron}
  }
  if(!prev&&!plantea)return null
  const datos=[...t.matchAll(/\b([a-zñ]{4}) (?:figura como|se llama|se convierte en|pasa a ser|aparece como|da|queda como|es|como) ([a-zñ]{4})\b/gu)].map(m=>m.slice(1,3))
  if(!datos.length&&plantea){estado={datos:[]};return duda('¿Qué dos nombres y motes puedo comparar para elegir la sílaba?')}
  if(!datos.length||datos.some(p=>!p.every(s=>cv.test(s))))return null
  const reemplazar=plantea||/\b(?:corrijo|correccion|rectifico|me equivoque|en realidad|registro (?:real|autentico|correcto))\b/.test(t)
  const nuevos=[...(reemplazar?[]:prev.datos),...datos]
  if(nuevos.length>12)return duda('Necesito una selección de hasta doce ejemplos.')
  estado={datos:nuevos}
  return deducir(nuevos)
 }
 return {turno,borrar}
}
