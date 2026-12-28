import {readFileSync,writeFileSync} from 'node:fs'
import {evaluar} from './criterios.mjs'
const local=f=>new URL(f+'.json',import.meta.url)
const leer=f=>JSON.parse(readFileSync(local(f),'utf8'))
const guardar=(f,d)=>writeFileSync(local(f),JSON.stringify(d,null,2)+'\n')
const oraculos=leer('oraculos'),historias=leer('historias')
const tabla=Object.fromEntries(['A','B'].map(m=>[m,leer(m)]))
const compara=historias.map(({id,turnos},i)=>{
 const o=oraculos.find(t=>t.id===id.slice(0,2)),tipo=id.at(-1)
 const registro={id,tema:o.tema,esperado:o[tipo]?.[0]??'insuficiente'}
 for(const m of ['A','B']){
   if(tabla[m][i]?.id!==id||tabla[m][i].respuestas.length!==turnos.length)throw Error(id)
   const final=tabla[m][i].respuestas.at(-1)
   registro[m]={final,...evaluar(final,o,tipo)}
 }
 return registro
})
for(const m of ['A','B'])guardar('fallos'+m,compara.filter(r=>!r[m].acierto).map(({id,esperado,[m]:salida})=>({id,esperado,...salida})))
function cuenta(grupos){
 const n=grupos.length
 const A=grupos.filter(g=>g.every(r=>r.A.acierto)).length,B=grupos.filter(g=>g.every(r=>r.B.acierto)).length
 const ambos=grupos.filter(g=>g.every(r=>r.A.acierto&&r.B.acierto)).length
 return {n,A,B,ambos,soloA:A-ambos,soloB:B-ambos,ninguno:n-A-B+ambos}
}
const trios=oraculos.map(o=>compara.filter(r=>r.id.startsWith(o.id)))
const filas=f=>compara.filter(f).map(r=>[r])
const resumen={total:cuenta(filas(()=>true)),conDato:cuenta(filas(r=>!r.id.endsWith('u'))),sinDato:cuenta(filas(r=>r.id.endsWith('u'))),dosVariantes:cuenta(trios.map(t=>t.slice(0,2))),trios:cuenta(trios)}
guardar('comparacion',{resumen,compara})
console.log(resumen)
