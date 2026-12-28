import { readFileSync,writeFileSync } from 'node:fs'
import panel from './panel.mjs'
import { evaluar } from './evaluar.mjs'
const leer=v=>JSON.parse(readFileSync(new URL(v+'.json',import.meta.url),'utf8'))
const [a,b]=['A','B'].map(leer)
const check=(h,r)=>{if(h.id!==r.id||JSON.stringify(h.turnos)!==JSON.stringify(r.turnos)||evaluar(h,r.respuestas.at(-1))!==r.nota) throw Error('Inconsistencia '+h.id);return r.nota==='acierto'}
function clasificar(A,B){return A?(B?'ambas':'soloA'):(B?'soloB':'ninguna')}
const historias=panel.map((h,i)=>{
 const A=check(h,a[i]),B=check(h,b[i])
 return {id:h.id,bloque:h.bloque,A,B,comparacion:clasificar(A,B),objetivo:h.aciertos[0],respuestaA:a[i].respuestas.at(-1),respuestaB:b[i].respuestas.at(-1)}
})
const pares=historias.filter((_,i)=>i%2===0).map((h,i)=>{
 const otro=historias[2*i+1], A=h.A&&otro.A, B=h.B&&otro.B
 return {id:h.id.slice(0,-1),bloque:h.bloque,A,B,comparacion:clasificar(A,B),igualesA:h.respuestaA===otro.respuestaA,igualesB:h.respuestaB===otro.respuestaB}
})
function resumen(rows) {
 return Object.fromEntries(['total','cotidiano','inventado'].map(clave=>{
 const datos=rows.filter(h=>clave==='total'||clave===h.bloque)
 const stats={n:datos.length}
 for(const f of ['A','B','ambas','soloA','soloB','ninguna','igualesA','igualesB']) if(f in datos[0]||['ambas','soloA','soloB','ninguna'].includes(f)) stats[f]=datos.filter(h=>h[f]||h.comparacion===f).length
 return [clave,stats]
 }))
}
const totales={historias:resumen(historias),pares:resumen(pares)}
console.log(JSON.stringify(totales,null,2))
writeFileSync(new URL('comparacion.json',import.meta.url),JSON.stringify({totales,historias,pares},null,2)+'\n')
