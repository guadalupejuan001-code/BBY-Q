// Descenso de gradiente por lotes sobre entropía cruzada con penalización L2.
import {rasgosCierre73} from '../../../codigo37/app/despedir73.mjs'

export const contexto=tipo=>tipo?[{tipo}]:[]
export function ajustar(datos){
 const indice=new Map()
 const muestras=datos.map(({q,tipo,cerrar})=>{
  const x=rasgosCierre73(q,contexto(tipo)).map(k=>{
   if(!indice.has(k))indice.set(k,indice.size)
   return indice.get(k)
  })
  return {x,y:+cerrar}
 })
 const w=new Float64Array(indice.size)
 const perdida=[]
 for(let paso=0;paso<=1800;paso++){
  const grad=new Float64Array(w.length)
  let error=0
  for(const {x,y} of muestras){
   let z=0
   for(const i of x)z+=w[i]
   const d=1/(1+Math.exp(-z))-y
   for(const i of x)grad[i]+=d
   if(paso%600===0)error+=Math.log1p(Math.exp(y?-z:z))
  }
  if(paso%600===0)perdida.push(+(error/muestras.length).toFixed(6))
  if(paso<1800)for(let i=0;i<w.length;i++)w[i]-=1.5*(grad[i]+.14*w[i])/muestras.length
 }
 const pesos=Object.fromEntries([...indice].map(([k,i])=>[k,+w[i].toFixed(5)]))
 return {perdida,pesos}
}
