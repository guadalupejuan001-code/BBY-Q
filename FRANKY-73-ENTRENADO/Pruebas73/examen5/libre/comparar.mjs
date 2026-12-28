import {readFileSync,writeFileSync} from 'node:fs'
import {casos,evaluar} from './evaluar.mjs'
import assert from 'node:assert/strict'
function leer(v){
 const datos=JSON.parse(readFileSync(new URL('salidas-'+v+'.json',import.meta.url)))
 assert.equal(datos.length,casos.length)
 datos.forEach(({respuestas,...otros},i)=>assert.deepEqual(otros,{...casos[i],...evaluar(casos[i],respuestas.at(-1))}))
 return datos
}
const A=leer('A'),B=leer('B')
const suma=a=>a.filter(Boolean).length
function resumen(datos){
 const det=datos.filter(x=>x.clase!=='?'), ind=datos.filter(x=>x.clase==='?')
 const pares=datos.filter((x,i)=>i%3===0&&x.acierto&&datos[i+1].acierto)
 return {
 total:suma(datos.map(x=>x.acierto)),determinadas:suma(det.map(x=>x.acierto)),
 insuficientes:suma(ind.map(x=>x.acierto)),abstenciones:ind.filter(x=>x.estado==='abstencion').length,
 preguntasUtiles:ind.filter(x=>x.estado==='pregunta_util').length,
 pares:pares.length,trios:pares.filter(x=>ind.some(y=>y.id===x.id&&y.acierto)).length,
 estados:Object.fromEntries(Object.entries(Object.groupBy(datos,x=>x.estado)).map(([k,v])=>[k,v.length]))}
}
function pareo(pred){
 const r={ambos:[],soloA:[],soloB:[],ninguno:[]}
 A.forEach((x,i)=>{if(pred(x)) r[x.acierto?(B[i].acierto?'ambos':'soloA'):(B[i].acierto?'soloB':'ninguno')].push(x.id+'-'+x.clase)})
 return Object.fromEntries(Object.entries(r).map(([k,v])=>[k,{n:v.length,casos:v}]))
}
const informe={A:resumen(A),B:resumen(B),total:pareo(()=>true),determinadas:pareo(x=>x.clase!=='?'),insuficientes:pareo(x=>x.clase==='?'),cambioTexto:A.filter((x,i)=>x.respuestas.at(-1)!==B[i].respuestas.at(-1)).length}
writeFileSync(new URL('comparacion.json',import.meta.url),JSON.stringify(informe,null,2)+'\n')
console.log(informe.A,informe.B,informe.cambioTexto)
