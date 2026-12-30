// Para cinco vértices, cada arco dirigido sin lazo tiene su propio bit.
// Una ordenación total es compatible si contiene todos los arcos del caso.
// El oráculo enumera las 5! ordenaciones, sin calcular un cierre transitivo.
import {cerrarOrden73,compararOrden73} from '../../../codigo37/app/ordenParcial73.mjs'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const vertices=[0,1,2,3,4]
const arcos=vertices.flatMap(i=>vertices.filter(j=>i!==j).map(j=>[i,j]))
const pares=arcos.filter(([i,j])=>i<j)
function* permutar(v){
 if(!v.length){yield [];return}
 for(const i of v)for(const p of permutar(v.filter(j=>i!==j)))yield [i,...p]
}
const posibles=[...permutar(vertices)].map(p=>arcos.reduce((m,[i,j],b)=>p.indexOf(i)<p.indexOf(j)?m|1<<b:m,0))
const adj=new Uint32Array(5),mem=new Uint32Array(5)
const casos=1<<arcos.length,fallos=[]
let ciclos=0,ordenables=0,ordenUnico=0,comparables=0,incomparables=0
for(let k=0;k<casos;k++){
 let union=0,cuenta=0
 for(const total of posibles)if((k&total)===k){union|=total;cuenta++}
 adj.fill(0)
 for(let l=k;l;l&=l-1){
  const a=arcos[31-Math.clz32(l&-l)]
  adj[a[0]]|=1<<a[1]
 }
 const r=cerrarOrden73(adj,mem)
 if(!cuenta)ciclos++
 else{ordenables++;if(cuenta===1)ordenUnico++}
 if((r===null)!==(cuenta===0)){fallos.push({k,cuenta});continue}
 if(!r)continue
 for(const [a,b] of pares){
  const ia=a*4+b-1,ib=b*4+a
  const esperado=+!!(union&1<<ib)-Number(!!(union&1<<ia))
  if(esperado)comparables++
  else incomparables++
  const observado=compararOrden73(r,a,b)
  if(observado!==esperado)fallos.push({k,a,b,esperado,observado})
 }
}
const version=createHash('sha256').update(readFileSync(new URL(import.meta.url))).update(readFileSync(new URL('../../../codigo37/app/ordenParcial73.mjs',import.meta.url))).digest('hex')
console.log(JSON.stringify({version,casos,ciclos,ordenables,ordenUnico,comparables,incomparables,fallos},null,1))
if(fallos.length)process.exitCode=1
