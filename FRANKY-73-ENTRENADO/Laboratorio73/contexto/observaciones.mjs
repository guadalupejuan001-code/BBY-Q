// Estudio de seguimiento, con los mismos tipos de ambigüedad que universos.
// Ni la ley escondida ni la consulta se entregan al selector de observaciones.
import {investigar73} from '../../codigo37/app/investigar73.mjs'
import {inferir73,inducir73} from '../../codigo37/app/programas73.mjs'
import {createHash} from 'node:crypto'
const leyes=[
 [(a,b)=>a+b,(a,b)=>a*2,(a,b)=>b*2],
 [(a,b)=>a-b,(a,b)=>Math.abs(a-b)],
 [(a,b)=>a,(a,b)=>Math.max(a,b)],
 [(a,b)=>b,(a,b)=>Math.min(a,b)],
 [(a,b)=>a+b,(a,b)=>a-b]
]
const semilla=256451
let n=semilla
const azar=k=>{n=(Math.imul(n,1664525)+1013904223)>>>0;return Math.floor(n*2**-32*k)}
const par=()=>[azar(401)-200,azar(401)-200]
const registro=()=>({n:0,aciertos:0,abstenciones:0,errores:0})
const total=[0,1,2,3,4].map(registro)
const traza=createHash('sha256'),muestras=[],vistos=new Set()
const partes=leyes.map((fs,i)=>{
 const fases=total.map(registro)
 // Las posibles mediciones están acotadas. No siempre distinguen todas las leyes.
 for(let j=0;j<2400;j++){
  const a=azar(1000)+2,b=a+azar(500)+1
  const inicial=[[a,i===4?0:a],[b,i===4?0:b]]
  const bolsa=Array.from({length:6},par)
  const p=par()
  if([...inicial,...bolsa].some(x=>String(x)===String(p))) {j--;continue}
  const clave=JSON.stringify([inicial,bolsa,p])
  if(vistos.has(clave)){j--;continue}
  vistos.add(clave)
  const ley=fs[j%fs.length],filas=inicial.map(x=>[...x,ley(...x)])
  const {historial}=investigar73(filas,bolsa,x=>ley(...x),{limite:4})
  const esperado=ley(...p)
  const salidas=total.map((t,k)=>{
   const datos=[...filas,...historial.slice(0,k).map(({x,y})=>[...x,y])]
   const r=inferir73(inducir73(datos),p)
   const clave=r.valor==null?'abstenciones':r.valor===esperado?'aciertos':'errores'
   for(const u of [t,fases[k]]){u.n++;u[clave]++}
   return r.valor
  })
  const caso={i,j,filas,bolsa,p,esperado,historial,salidas}
  traza.update(JSON.stringify(caso)+'\n')
  if(j<2||salidas[1]===null&&salidas.at(-1)===esperado&&!muestras.some(m=>m.i===i&&m.j>=2))muestras.push(caso)
 }
 return fases
})
console.log(JSON.stringify({semilla,total,partes,huella:traza.digest('hex'),muestras},null,2))
