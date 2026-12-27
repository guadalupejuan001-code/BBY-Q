import {readFile,writeFile} from 'node:fs/promises'
import reserva from './reserva.mjs'
import {evaluar} from './criterios.mjs'
import assert from 'node:assert/strict'
const leer=async v=>JSON.parse(await readFile(new URL(v+'.json',import.meta.url),'utf8'))
const [a,b]=await Promise.all(['A','B'].map(leer))
const cuenta=(arr,p)=>arr.filter(p).length
const comparar=(x,y)=>x===y?(x?'ambas':'ninguna'):(x?'retroceso':'mejora')
assert.equal(a.length,reserva.length*3)
assert.equal(a.length,b.length)
const filas=a.map((x,i)=>{
 const y=b[i],t=reserva[Math.floor(i/3)]
 for(const z of [x,y]){
  assert.equal(z.id,t.id)
  assert.deepEqual(z.usuario,t.historias[i%3])
  assert.deepEqual([z.acierto,z.motivo],evaluar(t,i%3,z.respuestas.at(-1)))
 }
 return {id:x.id,forma:x.forma,A:x.acierto,B:y.acierto,cambio:comparar(x.acierto,y.acierto),respuestaA:x.respuestas.at(-1),respuestaB:y.respuestas.at(-1)}
})
const trios=reserva.map(t=>{
 const f=filas.filter(x=>x.id===t.id),A=f.every(x=>x.A),B=f.every(x=>x.B)
 return {id:t.id,A,B,cambio:comparar(A,B),parA:f[0].A&&f[1].A,parB:f[0].B&&f[1].B}
})
const resumen=f=>({n:f.length,A:cuenta(f,x=>x.A),B:cuenta(f,x=>x.B),...Object.fromEntries(['ambas','ninguna','mejora','retroceso'].map(k=>[k,cuenta(f,x=>x.cambio===k)]))})
const totales={historias:resumen(filas),trios:resumen(trios),pares:resumen(trios.map(t=>({A:t.parA,B:t.parB,cambio:comparar(t.parA,t.parB)}))),...Object.fromEntries(['directa','reformulada','incompleta'].map(k=>[k,resumen(filas.filter(x=>x.forma===k))]))}
await writeFile(new URL('comparacion.json',import.meta.url),JSON.stringify({totales,trios,filas},null,2)+'\n')
console.log(totales)
