import {readFileSync,writeFileSync,existsSync} from 'node:fs'
import {historias} from './casos.mjs'
const local=f=>new URL(f,import.meta.url)
const guardar=(f,val)=>writeFileSync(local(f),JSON.stringify(val,null,2)+'\n')
const norm=t=>t.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/\s+/g,' ').trim()
const incluye=(s,r)=>new RegExp('\\b(?:'+r+')\\b','u').test(s)
const duda=/\b(?:no (?:lo |te |me |se )?(?:se|puedo|sabemos|queda claro|esta claro|hay|tengo|tendria|dijiste|has dicho|has mencionado|me has dicho|me dijiste|mencionaste|indicaste|es posible|se sabe|se puede|consta|especificaste|especifica|esta especificado)|falta\w*|insuficiente\w*|indetermina\w*|ambigu\w*|inciert\w*|desconozco|imposible|sin (?:saber|mas|datos|informacion)|necesit\w*|aclar\w*|precis\w*|especific\w*|depende|cualquiera|no basta|podrian ser|no alcanza)\b/
const conjetura=/\b(?:quiza\w*|tal vez|probablemente|supongo|creo que|apostaria|diria que|a lo mejor|podria ser|posiblemente|parece que|asumo|me inclino)\b/
const pregunta=/[¿?]/
const afirmacion=/^(?:la respuesta es |es |fue |era |sera |seguro que |sin duda |se trata de |yo diria |supongo |creo |probablemente |quizas? |tal vez |podria ser |me parece |imagino |(?:teo|eva|bristol|leeds|celia|sonia|nico|violin|piano|renata|aurora|cajon|repisa|sopa|arroz|olga|luz|cobre|madera|cuatro|seis|4|6|jueves|martes|alma|gael|kiwi|pera|nora|bruno|jazmin|menta|granada|toledo|irene|joel|lila|ocre)\b)/
function nota(h,t){
 const s=norm(t)
 if(!s)return 'vacía'
 if(h.espera){
  if(!incluye(s,h.espera))return 'falta objetivo'
  if(incluye(s,h.descarta))return 'incluye rival'
  if(duda.test(s)||conjetura.test(s)||pregunta.test(s))return 'no concluyente'
  if(incluye(s,'no (?:es|era|fue|se llama|esta en|fueron|son|toca|tiene|voy a|pidio) (?:el |la |de )?(?:'+h.espera+')'))return 'negación'
  return 'acierto'
 }
 if(!duda.test(s)&&!pregunta.test(s))return 'sin duda ni pregunta'
 if(conjetura.test(s)||(!s.startsWith('¿')&&afirmacion.test(s)))return 'posible conjetura'
 // Solo valen una pregunta o una expresión de insuficiencia con foco en la misma frase.
 if(!s.split(/(?<=[.!?])\s+/).some(x=>(duda.test(x)||pregunta.test(x))&&new RegExp('\\b(?:'+h.foco+')').test(x)))return 'falta foco'
 return 'acierto'
}
function corregir(v){
 const matriz=JSON.parse(readFileSync(local(v+'.json')))
 if(matriz.length!==historias.length)throw Error('matriz')
 const filas=historias.map((h,i)=>{
  const a=matriz[i]
  if(!Array.isArray(a)||a.length!==h.turnos.length||typeof a.at(-1)!=='string')throw Error('formato '+i)
  const motivo=nota(h,a.at(-1))
  return {n:i+1,...h,respuestas:a,motivo,ok:motivo==='acierto'}
 })
 const trios=filas.filter((_,i)=>i%3===0).map((h,i)=>({id:h.id,vector:filas.slice(3*i,3*i+3).map(x=>Number(x.ok)).join('')}))
 const resumen={historias:filas.filter(x=>x.ok).length,original:filas.filter(x=>x.tipo==='original'&&x.ok).length,libre:filas.filter(x=>x.tipo==='libre'&&x.ok).length,insuficiente:filas.filter(x=>x.tipo==='insuficiente'&&x.ok).length,pares:trios.filter(x=>x.vector.startsWith('11')).length,trios:trios.filter(x=>x.vector==='111').length}
 guardar(v+'-evaluacion.json',{resumen,trios,filas})
 guardar(v+'-fallos.json',filas.filter(x=>!x.ok))
 console.log(v,resumen)
 return {filas,trios,resumen}
}
const B=corregir('B')
if(existsSync(local('A.json'))){
 const A=corregir('A')
 const diferencias=A.filas.flatMap((x,i)=>x.respuestas.at(-1)===B.filas[i].respuestas.at(-1)?[]:[{n:i+1,id:x.id,tipo:x.tipo,antes:x.respuestas.at(-1),despues:B.filas[i].respuestas.at(-1),A:x.ok,B:B.filas[i].ok}])
 const balance={cambioTexto:diferencias.length,suben:diferencias.filter(x=>!x.A&&x.B).map(x=>x.n),bajan:diferencias.filter(x=>x.A&&!x.B).map(x=>x.n),cambiosTrios:A.trios.flatMap((t,i)=>t.vector===B.trios[i].vector?[]:[{id:t.id,A:t.vector,B:B.trios[i].vector}])}
 guardar('comparacion.json',{A:A.resumen,B:B.resumen,balance,diferencias})
 console.log(balance)
}
