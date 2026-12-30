// Señales de ruptura del hilo. La proyección no conserva palabras del usuario,
// nombres de temas ni identidad del módulo candidato.
import {readFileSync} from 'node:fs'
import {normal59} from './indice59.mjs'
import {huellaTurno73} from './enlazarTurnos73.mjs'
const cruce=(a,b)=>Array.from(a).reduce((n,w)=>n+Number(b.has(w)),0)
const primeras=t=>normal59(t).split(' ').slice(0,2).join(' ')
const limite=(n,d)=>Math.min(n/d,1)
export function indicios73(q,r,historia=[]){
 const a=huellaTurno73(q),b=huellaTurno73(r)
 const prev=historia.at(-1),re=historia.slice(-4)
 const previas=re.map(h=>h.v||huellaTurno73(h.r))
 const antes=re.map(h=>h.u||huellaTurno73(h.q))
 const coinc=cruce(a.w,b.w)
 const trae=Math.max(0,...antes.map(c=>cruce(c.w,b.w)))
 const eco=coinc/Math.max(1,b.w.size)
 const cita=/[«“”»]/u.test(r)
 const repetida=re.some(h=>h.r===r)
 const mismaEntrada=re.some(h=>primeras(r)===primeras(h.r))
 const nueva=b.pregunta&&!a.pregunta
 const preguntaDoble=previas.at(-1)?.pregunta&&b.pregunta
 const palabras=b.n
 return [1,+a.pregunta,+b.pregunta,+nueva,+!!preguntaDoble,+!!prev,+a.personal,+b.otro,+b.personal,+b.enlace,
  limite(a.n,25),limite(palabras,24),+(palabras<6),+(palabras>30),+cita,+/!/.test(r),+/\n| · | → |\(tú\)/.test(r),
  +(coinc>0),limite(coinc,4),eco,+!!trae,+(!coinc&&!!trae),+(coinc>2&&eco>.6),+(cita&&!!trae),
  +(a.pregunta&&b.pregunta),+mismaEntrada,+repetida,+(r===q),+(b.pregunta&&coinc>0),+(!b.pregunta&&!b.otro&&!coinc&&!trae),
  +/\b(?:datos?|informacion|historia|pregunta|decir|detalles|aclarar|explicas|precisar|dato|entender|saber|falta|sobre|contexto|tema|interpretacion|secuencia|relato|entendi)\b/.test(normal59(r)),
  +/\b(?:tienes|sigues|quedo|estas|puedes|paso|contaste|sientes|hizo|gustaria|diste|haces|harías|hiciste|senti|fue|dijiste|suena|entiendo|cuentame|veo|te)\b/.test(normal59(r)),
  +/^(?:no |me falta|necesito |puedes |podrias )/.test(normal59(r)),
  +(/(?:ja){2,}|😂|xd/iu.test(q)&&/[!¡]|(?:ja){2,}/iu.test(r)),
  +(/(?:ja){2,}|😂|xd/iu.test(q)&&b.pregunta)]
}
export const estimar73=(w,x)=>1/(1+Math.exp(-w.reduce((s,t,i)=>s+t*x[i],0)))
let modelo
export function continuidadVoz73(q,r,h){
 modelo??=JSON.parse(readFileSync(new URL('./datos/continuidadVoz73.json',import.meta.url)))
 return estimar73(modelo,indicios73(q,r,h))
}
