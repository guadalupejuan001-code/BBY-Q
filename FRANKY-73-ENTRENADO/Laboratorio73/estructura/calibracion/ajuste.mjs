import assert from 'node:assert/strict'
import {probabilidad73} from '../../../codigo37/app/rasgosConfianzaDialogo73.mjs'

// Eliminación para la Hessiana definida positiva de la logística L2.
function resolver(a,b){
 const n=b.length
 for(let j=0;j<n;j++){
  assert(a[j][j]>0)
  for(let i=j+1;i<n;i++){
   const f=a[i][j]/a[j][j]
   for(let k=j+1;k<n;k++)a[i][k]-=f*a[j][k]
   b[i]-=f*b[j]
  }
 }
 for(let i=n-1;i>=0;i--){
  for(let k=i+1;k<n;k++)b[i]-=a[i][k]*b[k]
  b[i]/=a[i][i]
 }
 return b
}

export function entrenar(datos,lambda){
 const claves=Object.keys(datos[0].x),n=claves.length+1
 const tabla=datos.map(({x,ok})=>({v:[1,...claves.map(k=>x[k])],y:+ok}))
 const w=new Float64Array(n)
 // Máxima verosimilitud penalizada. El intercepto no se regulariza.
 for(let paso=0;paso<50;paso++){
  const h=Array.from(w,()=>new Float64Array(n))
  const g=new Float64Array(n)
  for(let i=1;i<n;i++){h[i][i]=lambda;g[i]=lambda*w[i]}
  for(const {v,y} of tabla){
   let z=0
   for(let i=0;i<n;i++)z+=v[i]*w[i]
   const p=1/(1+Math.exp(-z))
   for(let i=0;i<n;i++){
    g[i]+=(p-y)*v[i]
    const d=v[i]*p*(1-p)
    for(let j=0;j<n;j++)h[i][j]+=d*v[j]
   }
  }
  const delta=resolver(h,g)
  for(let i=0;i<n;i++)w[i]-=delta[i]
  if(delta.every(d=>Math.abs(d)<1e-9)){
   const pesos=Object.fromEntries(claves.map((k,i)=>[k,w[i+1]]))
   return {lambda,sesgo:w[0],pesos}
  }
 }
 throw Error('El entrenamiento no convergió')
}

const media=a=>a.reduce((s,t)=>s+t,0)/a.length
export function seleccionar(datos){
 // Cada panel completo, incluidas sus familias y seguimientos, forma un
 // pliegue. La elección minimiza la pérdida logarítmica media por panel.
 const opciones=[]
 for(const lambda of [.125,.5,2,8,32]){
  const perdidas={},predicciones=[]
  for(const [panel,fuera] of Object.entries(Object.groupBy(datos,c=>c.panel))){
   const m=entrenar(datos.filter(c=>c.panel!==panel),lambda)
   const lote=fuera.map(c=>({...c,p:probabilidad73(c.x,m)}))
   perdidas[panel]=media(lote.map(c=>-Math.log(c.ok?c.p:1-c.p)))
   predicciones.push(...lote)
  }
  opciones.push({lambda,perdidas,media:media(Object.values(perdidas)),predicciones})
 }
 const mejor=opciones.reduce((a,b)=>a.media<b.media?a:b)
 return {modelo:entrenar(datos,mejor.lambda),fuera:mejor.predicciones,
  desarrollo:opciones.map(({lambda,media,perdidas})=>({lambda,media,perdidas}))}
}
