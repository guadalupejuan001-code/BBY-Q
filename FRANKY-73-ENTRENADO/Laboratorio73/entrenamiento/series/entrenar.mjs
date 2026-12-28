// Diccionario disperso aprendido por reducción del error de sensores
// simulados. La selección no tiene acceso al código de la ley generadora.
import {columna73} from '../../../codigo37/app/rasgosSeries73.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const semilla=888033
let estado=semilla
const r=n=>{estado=(Math.imul(estado,1664525)+1013904223)>>>0;return Math.floor(estado*n/2**32)}
const muestra=a=>a[r(a.length)]
const candidatos=[]
for(let i=1;i<=16;i++)for(let m=2;m<=(i<3?2:23);m++)candidatos.push([0,i,m,0,2])
for(const i of [0,1,2,3,4,5,7,8,11,16])for(const j of [2,3,4,5,7,8,9,11,16]){
 if(i>j)continue
 for(let n=2;n<=14;n++){
  const ms=i<=2?[2]:[...new Set([n,2,3,4,5,6,7,8,9,10,11,12])]
  for(const m of ms){
   candidatos.push([1,i,m,j,n])
   if(i!==0&&i!==j)candidatos.push([2,i,m,j,n],[3,i,m,j,n])
  }
 }
}
for(const i of [2,3,4,5,6,7,12,16])for(let m=2;m<=13;m++)for(let n=2;n<=13;n++)candidatos.push([4,i,m,0,n])
const etiquetas=new Set(),dic=[]
// Retirar constantes, funciones lineales y duplicados equivalentes salvo escala
// y tendencia en una malla de control distinta de la de entrenamiento.
for(const c of candidatos){
 const zs=Array.from({length:103},(_,i)=>columna73(c,(i*59)%211-101))
 const ds=zs.map((z,i)=>(z-zs[0])*59-(zs[1]-zs[0])*(i*59%211))
 const v=ds.find(z=>z!==0)
 if(!v)continue
 const id=ds.map(z=>Math.round(10000*z/v)).join()
 if(!etiquetas.has(id)){etiquetas.add(id);dic.push(c)}
}
const datos=new Float64Array(dic.length),ganadas=new Uint32Array(dic.length)
const mod=(x,m)=>((x%m)+m)%m
const suma=(x,m)=>{let n=Math.abs(x),v=0;for(;n;n=Math.trunc(n/m))v+=mod(n,m);return v}
const parametros=()=>2+r(12)
function senal(){
 const m=parametros(),n=parametros()
 const a=muestra([x=>x,x=>Math.abs(x),x=>Math.floor(Math.sqrt(Math.abs(x))),x=>mod(x,m),
  x=>Math.min(mod(x,m),m-mod(x,m)),x=>Math.floor(x/m),x=>suma(x,m)])
 const b=muestra([x=>mod(x,n),x=>mod(Math.abs(x),n),x=>Math.min(mod(x,n),n-mod(x,n)),
   x=>Number(x%n===0),x=>mod(Math.floor(x/n),2),x=>Math.floor(x/n),x=>suma(x,n)])
 return muestra([x=>a(x)*b(x),x=>a(x)*b(x),x=>Math.max(a(x),b(x)),x=>Math.abs(a(x)-b(x)),x=>mod(a(x),n),
 x=>mod(x*x,m),x=>Math.abs(x-m),x=>Math.abs(x+m),x=>b(x),x=>Math.sign(x)*mod(x,m)])
}
function internos(u,v){let s=0;for(let k=0;k<u.length;k++)s+=u[k]*v[k];return s}
const cantidad=32,porLote=360,lotes=36
let entrenadas=0,invalidas=0
for(let h=0;h<lotes;h++){
 const xs=[...new Set(Array.from({length:128},()=>r(3001)-1500))].slice(0,cantidad)
 assert.equal(xs.length,cantidad)
 const media=xs.reduce((s,x)=>s+x,0)/cantidad,xc=xs.map(x=>x-media),norma=internos(xc,xc)
 function residual(ys){
  const centro=ys.reduce((s,y)=>s+y,0)/cantidad,p=internos(xc,ys)/norma
  const u=Float64Array.from(ys,(y,k)=>y-centro-p*xc[k]),v=Math.sqrt(internos(u,u))
  if(v<1e-6)return null
  for(let i=0;i<cantidad;i++)u[i]/=v
  return u
 }
 const banco=dic.map(c=>residual(xs.map(x=>columna73(c,x))))
 for(let t=0;t<porLote;t++){
  const f=senal(),g=senal(),a=1+r(10),b=r(5)-2,c=r(9)-4,d=r(999)
  let objetivo=residual(xs.map(x=>a*f(x)+b*g(x)+c*x+d))
  if(!objetivo){invalidas++;continue}
  entrenadas++
  for(let paso=0;paso<2;paso++){
   let mejor=-1,coef=0
   for(let j=0;j<banco.length;j++)if(banco[j]){
    const p=internos(banco[j],objetivo)
    if(Math.abs(p)>Math.abs(coef)){mejor=j;coef=p}
   }
   if(mejor<0||Math.abs(coef)<0.60)break
   datos[mejor]+=coef*coef*(paso?.35:1)
   ganadas[mejor]++
   if(Math.abs(coef)>.99999999)break
   for(let k=0;k<cantidad;k++)objetivo[k]-=coef*banco[mejor][k]
   objetivo=residual(objetivo)
   if(!objetivo)break
  }
 }
}
const elegidas=dic.map((_,j)=>j).filter(j=>ganadas[j]>=2).sort((a,b)=>datos[b]-datos[a]||a-b).slice(0,1200)
const base=elegidas.map(j=>dic[j])
const modelo={version:1,semilla,entrenadas,base}
writeFileSync(process.argv[2],JSON.stringify(modelo)+'\n')
console.log(JSON.stringify({semilla,candidatos:candidatos.length,distintos:dic.length,entrenadas,invalidas,
 activas:base.length,observaciones:entrenadas*cantidad,ajustes:elegidas.map(j=>[j,ganadas[j],Math.round(datos[j]*1e5)/1e5])},null,1))
