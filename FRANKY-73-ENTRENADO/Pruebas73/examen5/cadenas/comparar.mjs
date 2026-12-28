import {leer,guardar,evaluar} from './evaluar.mjs'
import assert from 'node:assert/strict'
const a=leer('A'),b=leer('B'),os=leer('oraculos')
const filas=os.map((o,i)=>{
 for(const d of [a,b]){
 const {id,respuestas,...nota}=d[i]
 assert.equal(id,o.id)
 assert.deepEqual(nota,evaluar(respuestas.at(-1),o))
 }
 return {...o,A:a[i].ok,B:b[i].ok,ca:a[i].clase,cb:b[i].clase}
})
function resumir(f){
 const ids=g=>f.filter(g).map(x=>x.id)
 return {total:f.length,A:ids(x=>x.A).length,B:ids(x=>x.B).length,mejoran:ids(x=>!x.A&&x.B),empeoran:ids(x=>x.A&&!x.B),ambos:ids(x=>x.A&&x.B).length,ninguno:ids(x=>!x.A&&!x.B).length,preguntasUtiles:['ca','cb'].map(k=>ids(x=>x[k]==='pregunta_util').length),abstenciones:['ca','cb'].map(k=>ids(x=>x[k]==='abstencion').length)}
}
const r={global:resumir(filas),profundidad:{},tipo:{},trios:{}}
for(const n of [2,3,4])r.profundidad[n]=resumir(filas.filter(x=>x.n===n))
for(const t of ['decidible','falta','conflicto'])r.tipo[t]=resumir(filas.filter(x=>x.tipo===t))
for(const m of ['A','B']){
 const grupos=filas.filter((x,i)=>i%3===0).map((x,i)=>filas.slice(i*3,i*3+3))
 r.trios[m]={dosCambios:grupos.filter(g=>g[0][m]&&g[1][m]).length,completos:grupos.filter(g=>g.every(x=>x[m])).length}
}
guardar('comparacion',r)
console.log(JSON.stringify(r))
