import {leer,O,puntuar,controles} from './evaluar.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
controles()
const [A,B]=['A','B'].map(v=>{const y=leer('salidas'+v);const n=O.map((o,i)=>puntuar(y,i));assert.deepEqual(n,leer('notas'+v));return n})
const comparacion={}
for(const m of ['resolubles','par','abstencion','conflicto','pregunta','recuperacion','trio']){
 const items=A.flatMap((a,i)=>(m==='resolubles'?['primera','segunda']:[m]).filter(k=>a[k]!==null).map(k=>({id:m==='resolubles'?a.id+'-'+k:a.id,a:a[k],b:B[i][k]})))
 const cambios=(a,b)=>items.filter(t=>t.a===a&&t.b===b).map(t=>t.id)
 const gana=cambios(false,true),pierde=cambios(true,false)
 comparacion[m]={n:items.length,A:items.filter(t=>t.a).length,B:items.filter(t=>t.b).length,gana,pierde,delta:gana.length-pierde.length,ambas:cambios(true,true).length,ninguna:cambios(false,false).length}
}
writeFileSync('comparacion.json',JSON.stringify(comparacion,null,2)+'\n')
console.log(comparacion)
