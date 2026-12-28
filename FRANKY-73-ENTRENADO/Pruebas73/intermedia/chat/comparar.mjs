import {casos,pares} from './reserva.mjs'
import {evaluar} from './evaluar.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const ruta=f=>new URL(f+'.json',import.meta.url)
const guardar=(f,x)=>writeFileSync(ruta(f),JSON.stringify(x,null,2)+'\n')
function notas(v){
 const datos=JSON.parse(readFileSync(ruta('salidas-'+v)))
 if(datos.length!==casos.length)throw Error(v)
 const filas=casos.map((c,k)=>{
  const {id,historia,respuestas}=datos[k]
  if(c.id!==id||JSON.stringify(c.historia)!==JSON.stringify(historia)||respuestas.length!==historia.length)throw Error(c.id)
  const final=respuestas.at(-1)
  return {id,objetivo:c.p.objetivos[c.i],final,nota:evaluar(c,final)}
 })
 guardar('fallos-'+v,filas.filter(f=>f.nota!=='acierto'))
 return filas
}
const A=notas('A'),B=notas('B')
const detalle=pares.map(({numero,grupo,tema},k)=>{
 const marca=filas=>filas.slice(k*2,k*2+2).map(f=>Number(f.nota==='acierto')).join('')
 return {numero,grupo,tema,A:marca(A),B:marca(B),cambios:['a','b'].filter((_,i)=>A[k*2+i].final!==B[k*2+i].final)}
})
function resumen(lista){
 const chats=lista.flatMap(p=>[0,1].map(i=>[p.A[i]==='1',p.B[i]==='1']))
 const pares=lista.map(p=>[p.A==='11',p.B==='11'])
 function tabla(x){
  const contar=f=>x.filter(([a,b])=>f(a,b)).length
  return {n:x.length,A:contar(a=>a),B:contar((a,b)=>b),ganados:contar((a,b)=>!a&&b),perdidos:contar((a,b)=>a&&!b),ambos:contar((a,b)=>a&&b),ninguno:contar((a,b)=>!a&&!b)}
 }
 return {chats:tabla(chats),pares:tabla(pares),respuestasDistintas:lista.reduce((n,p)=>n+p.cambios.length,0)}
}
const totales=Object.fromEntries(['total','cotidiano','inventado'].map(g=>[g,resumen(detalle.filter(d=>g==='total'||d.grupo===g))]))
guardar('comparacion',{totales,detalle})
console.log(totales)
