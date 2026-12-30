// Otro juego de pesos para el perceptrón de actos de FRANKY 24.
// Recibe sólo el turno en curso y, si se conoce, la etiqueta anterior.
import {readFileSync} from 'node:fs'
import {decidir24,vector24} from './modelo24.mjs'

let modelo
export function acto73(texto,previo=''){
 modelo??=JSON.parse(readFileSync(new URL('./pesosCharla73.json',import.meta.url),'utf8'))
 const q=typeof texto==='string'?texto.slice(0,2048):''
 const antes=modelo.clases.includes(previo)?previo:'inicio'
 const {acto,m,cobertura}=puntosActos73(q,antes,modelo)
 const p=probabilidades73(m,cobertura,modelo.calibracion)
 const orden=modelo.clases.map((tipo,i)=>({tipo,confianza:p[i]})).sort((a,b)=>b.confianza-a.confianza)
 return {tipo:cobertura?acto:'otro',confianza:orden[0].confianza,alternativas:orden.slice(1)}
}

// decidir24 devuelve sólo el primer acto. Para poder comunicar también las
// alternativas, se leen las demás puntuaciones de los mismos pesos dispersos.
export function puntosActos73(q,antes,b){
 const {acto,cobertura}=decidir24(q,antes,b)
 const {v}=vector24(q,antes,b.indice),m=new Float64Array(b.clases.length)
 // Un signo o el turno previo por sí solos no aportan evidencia léxica.
 let masa=0
 for(const [i,x] of v){
  if(i!==b.indice['?']&&i!==b.indice.cita&&i!==b.indice['a '+antes])masa+=x*x
  for(const [j,w] of b.pesos[i])m[j]+=x*w/10000
 }
 return {acto,m,cobertura:cobertura*masa}
}

// Escala común estimada fuera de muestra. El margen pierde fuerza cuando
// sólo una fracción pequeña de los rasgos estaba en el vocabulario de ajuste.
export function probabilidades73(m,cobertura,{escala,potencia}){
 const factor=escala*cobertura**potencia,max=Math.max(...m)
 const p=new Float64Array(m.length)
 let total=0
 for(let i=0;i<m.length;i++)total+=p[i]=Math.exp((m[i]-max)*factor)
 for(let i=0;i<p.length;i++)p[i]/=total
 return p
}
