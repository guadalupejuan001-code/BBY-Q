// Un operador de secuencias persiste únicamente como tabla declarativa.
// El estado inicial carece de salida observable. La primera lectura consume
// un símbolo. El historial completo nunca forma parte del programa.
import {createHash} from 'node:crypto'
const entero=Number.isSafeInteger
const exactos=(l,n)=>Array.isArray(l)&&l.length===n&&Array.from(l).every(entero)
export function simbolos42(x,max=4096){
 if(!Array.isArray(x)||x.length<1||x.length>max||!exactos(x,x.length)||x.some(v=>Math.abs(v)>1e6))throw TypeError('Se espera una lista no vacía de hasta '+max+' enteros entre −1000000 y 1000000.')
 return Array.from(x)
}
export function tabla42(t){
 const msg='Tabla de operación inconsistente.'
 if(!t||typeof t!=='object'||Array.isArray(t))throw Error(msg)
 const {salidas,transiciones,inicial}=t,alfabeto=simbolos42(t.alfabeto,12),m=alfabeto.length,n=salidas?.length
 if(new Set(alfabeto).size!==m||!entero(n)||n<1||n>32||!exactos(salidas,n)||!entero(inicial)||inicial<0||inicial>=n||!Array.isArray(transiciones)||transiciones.length!==n)throw Error(msg)
 const filas=Array.from(transiciones,f=>{
  if(!exactos(f,m)||f.some(s=>s<0||s>=n))throw Error(msg)
  return Array.from(f)
 })
 const vistos=new Set([inicial])
 for(const s of vistos)for(const u of filas[s])vistos.add(u)
 if(vistos.size!==n)throw Error('Hay estados inalcanzables.')
 return {alfabeto,transiciones:filas,salidas:salidas.slice(),inicial}
}
export const clave42=t=>createHash('sha256').update(JSON.stringify(t)).digest('hex')
export function recorrer42(t,x,traza=false){
 let s=t.inicial
 const v=[]
 for(const c of x){
  const k=t.alfabeto.indexOf(c)
  if(k<0)throw RangeError('Símbolo fuera del dominio de esta operación.')
  s=t.transiciones[s][k]
  if(traza)v.push(t.salidas[s])
 }
 return traza?v:t.salidas[s]
}
export function evaluar42(t,x,traza=false){return recorrer42(tabla42(t),simbolos42(x),traza===true)}
export function emitir42(t){
 const a=tabla42(t)
 return 'function operacion42(x,traza){\n"use strict";\n'+
 'const entero=Number.isSafeInteger,exactos='+exactos.toString()+';\n'+simbolos42.toString()+'\n'+recorrer42.toString()+'\nreturn recorrer42('+JSON.stringify(a)+',simbolos42(x),traza===true)\n}'
}
// Búsqueda en el producto de los dos grafos. Una diferencia produce una
// palabra testigo de longitud mínima. No se compara la salida vacía.
export function distinguir42(u,v){
 const a=tabla42(u),b=tabla42(v)
 if(a.alfabeto.length!==b.alfabeto.length||a.alfabeto.some(s=>!b.alfabeto.includes(s)))return {dominio:true}
 const visitados=new Set(),cola=[[a.inicial,b.inicial,[]]]
 for(const [i,j,x] of cola){
  const k=i*32+j
  if(visitados.has(k))continue
  visitados.add(k)
  for(const c of a.alfabeto){
   const p=a.transiciones[i][a.alfabeto.indexOf(c)],q=b.transiciones[j][b.alfabeto.indexOf(c)]
   if(a.salidas[p]!==b.salidas[q])return {x:[...x,c],a:a.salidas[p],b:b.salidas[q]}
   if(!visitados.has(p*32+q))cola.push([p,q,[...x,c]])
  }
 }
 return null
}
