// Clasificación supervisada. Los ejemplos se convierten en pesos de rasgos,
// nunca en una tabla de pregunta/respuesta. El modelo no ejecuta acciones.
import {normal59} from './indice59.mjs'
import {azar30} from './ejercicios30.mjs'
export const clases64=['otro','creador','agente','privado','contrastar','hablante','calculo','logica','ciencia','cotejo','texto']
function limpiar(t){
 return normal59(t.replace(/[«“"][^»”"]*[»”"]/gu,' literal ')).replace(/\b(?:chat gpt|gpt|codex)\b/g,'chatgpt')
 .replace(/\b(?:que onda|a ver|nom[aá]s|por favor|dime|pz|oye|carnal|hola|bro|wey|franky|franki|una duda|va|xd|porfa|entonces|recuerdas|tu sabes|me puedes contar)\b/g,' ')
 .replace(/\d+/g,'#').split(' ').filter(Boolean)
}
export function rasgos64(q,h=[]){
 const actual=limpiar(q),m=new Map()
 function agregar(k,w){m.set(k,w)}
 agregar('1',1)
 for(let j=0;j<actual.length;j++){
  const p=actual[j]
  agregar('w:'+p,3)
  if(j===0)agregar('v:'+p,2)
  if(j)agregar('p:'+actual[j-1]+' '+p,4)
  if(p.length>=5){agregar('r:'+p.slice(0,5),2);agregar('s:'+p.slice(-3),1)}
  if(p.length>=6)for(let k=0;k<=p.length-4;k++)agregar('f:'+p.slice(k,k+4),1)
 }
 // Estructura de la tarea. Distingue referencias previas, literales y
 // relaciones numéricas aun si los números, nombres o verbos cambian.
 const plano=actual.join(' ')
 if(/\d+\s*[+×*÷/−-]\s*\d+/.test(q))agregar('op:binaria',7)
 if(/[«“"]/.test(q))agregar('op:literal',4)
 if(/=/.test(q)&&/\d/.test(q))agregar('op:igualdad',6)
 if(/\b(?:valor|resultado|anterior|inicial|mismo|misma|obtener)\b/.test(plano)&&h.some(s=>/\d/.test(s)))agregar('op:valorPrevio',5)
 if(/\b(?:cuantas|cuantos|cuanto|cuanta)\b/.test(plano)&&/\d/.test(q))agregar('op:cuantia',4)
 if(/\b(?:letras|frase|palabra|caracteres|mayusculas|minusculas|vocales|consonantes|palabras)\b/.test(plano))agregar('op:lengua',4)
 if(/\b(?:algun|todos|ningun|cada|ninguna|todas|alguno)\b/.test(plano))agregar('op:cuantificador',4)
 if(/\b(?:siempre|contraejemplo|demostrad[oa]|desmiente|basta|afirmacion|regla)\b/.test(plano))agregar('op:criterio',4)
 if(h.length){
  for(const t of h.slice(-2))for(const p of limpiar(t))agregar('h:'+p,1)
  agregar('hist',1)
 }
 return m
}
function medir(x,modelo){
 let z=clases64.map((clase,i)=>({clase,i,puntos:0}))
 for(const [k,v] of x){
  const fila=modelo.get(k)
  if(fila)for(const [i,p] of fila)z[i].puntos+=p*v
 }
 z.sort((a,b)=>b.puntos-a.puntos)
 return {...z[0],margen:z[0].puntos-z[1].puntos,segunda:z[1].clase}
}
export function clasificar64(q,h,modelo){
 return modelo?medir(rasgos64(q,h),modelo):null
}
export function aprender64(casos,seed=64103){
 const azar=azar30(seed),m=new Map()
 const lista=casos.map(({turnos,clase,fallo})=>{
  const i=clases64.indexOf(clase)
  if(i<0)throw Error('Clase inválida')
  return {i,x:rasgos64(turnos.at(-1),turnos.slice(0,-1)),fallo}
 })
 const ajustes=[]
 for(let epoca=0;epoca<9;epoca++){
  let n=0
  for(let i=lista.length-1;i>0;i--){const j=azar(i+1);[lista[i],lista[j]]=[lista[j],lista[i]]}
  for(const {i,x,fallo} of lista){
   const r=medir(x,m)
   if(i===r.i&&r.margen>=(fallo?100:60))continue
   const rival=i===r.i?clases64.indexOf(r.segunda):r.i
   for(const [k,v] of x){
    let fila=m.get(k)
    if(!fila){fila=new Map();m.set(k,fila)}
    const paso=fallo&&epoca<2?2*v:v
    fila.set(i,(fila.get(i)||0)+paso)
    fila.set(rival,(fila.get(rival)||0)-paso)
   }
   n++
  }
  ajustes.push(n)
 }
 return {modelo:m,ajustes}
}
export const comprimir64=m=>[...m].map(([k,t])=>[k,[...t].filter(([,v])=>v!==0)]).filter(([,t])=>t.length)

