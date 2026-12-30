import {readFileSync,writeFileSync} from 'node:fs'
import {casos,familias} from './guiones.mjs'
const leer=v=>JSON.parse(readFileSync(v+'.json','utf8'))
const A=leer('A'),B=leer('B')
for(const x of [A,B]) if(x.length!==casos.length||x.some((r,i)=>r.id!==casos[i].id||typeof r.acierto!=='boolean'||JSON.stringify(r.turnos)!==JSON.stringify(casos[i].turnos))) throw Error('Alineación')
const media=a=>a.length?+(a.reduce((s,x)=>s+x,0)/a.length).toFixed(6):null
const tasa=a=>({aciertos:a.filter(Boolean).length,total:a.length,fraccion:media(a.map(Number))})
const escala=k=>[...A,...B].some(r=>Number.isFinite(r[k])&&r[k]>1)?100:1
function medir(x,k){
 const divisor=escala(k)
 const valores=x.filter(r=>Number.isFinite(r[k])&&r[k]>=0&&r[k]<=divisor)
 const p=r=>r[k]/divisor
 const bins=[0,.5,.7,.85,.95,1.000001].slice(1).map((hasta,i)=>{
 const desde=[0,.5,.7,.85,.95][i], b=valores.filter(r=>p(r)>=desde&&p(r)<hasta)
 return {desde,hastaExclusivo:hasta,media:media(b.map(p)),...tasa(b.map(r=>r.acierto))}
 })
 return {divisor,conPuntaje:valores.length,sinPuntaje:x.length-valores.length,brier:media(valores.map(r=>(p(r)-Number(r.acierto))**2)),ece:valores.length?+bins.reduce((s,b)=>s+Math.abs(b.media-b.fraccion)*b.total/valores.length,0).toFixed(6):null,alta:tasa(valores.filter(r=>p(r)>=.8).map(r=>r.acierto)),bins}
}
const grupos=x=>Object.fromEntries(familias.map(([n])=>[n,x.filter(r=>r.nombre===n).map(r=>r.acierto)]))
function resumen(x){
 const g=grupos(x), resultados=Object.values(g), por=pred=>tasa(x.filter(pred).map(r=>r.acierto))
 return {global:por(()=>true),resolubles:por(r=>r.tipo==='resoluble'),controles:por(r=>r.tipo!=='resoluble'),conflictos:por(r=>r.tipo==='conflicto'),faltantes:por(r=>r.tipo==='falta'),ambiguos:por(r=>r.tipo==='ambiguo'),pares:tasa(resultados.map(([a,b])=>a&&b)),trios:tasa(resultados.map(t=>t.every(Boolean))),confianza:medir(x,'confianza'),confianzaOriginal:medir(x,'confianzaOriginal'),familias:g}
}
const ids=(a,b)=>A.filter((r,i)=>r.acierto===a&&B[i].acierto===b).map(r=>r.id)
const comunes=Object.fromEntries(['confianza','confianzaOriginal'].map(k=>[k,Object.fromEntries([A,B].map((x,j)=>[j?'B':'A',medir(x.filter((_,i)=>[A,B].every(y=>Number.isFinite(y[i][k]))),k)]))]))
const comparacion={A:resumen(A),B:resumen(B),mejoran:ids(false,true),empeoran:ids(true,false),ambos:ids(true,true),ninguno:ids(false,false),comunes}
writeFileSync('comparacion.json',JSON.stringify(comparacion,null,2)+'\n')
for(const v of ['A','B']){const {familias,confianza,confianzaOriginal,...rest}=comparacion[v]; console.log(v,rest,confianza,confianzaOriginal)}
console.log('Cambios',comparacion.mejoran,comparacion.empeoran)
