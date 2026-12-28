// Revisión de todos los fallos de desarrollo mediante observaciones nuevas.
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {gunzipSync} from 'node:zlib'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {caso73,cuotas,azar73} from '../universos.mjs'
import {estudiar73} from '../../codigo37/app/estrategias73.mjs'
import {inferir73} from '../../codigo37/app/programas73.mjs'
import {investigar73} from '../../codigo37/app/investigar73.mjs'
const d=process.argv[2]
const base=JSON.parse(readFileSync(new URL('../../codigo37/app/datos/decisiones73.json',import.meta.url)))
const archivo=k=>JSON.parse(readFileSync(join(d,k+'.json')))
const {bloques,semilla}=archivo('resumen')
const funciones=[
 (a,b)=>a+b,(a,b)=>a-b,(a,b)=>a*b,Math.max,Math.min,(a,b)=>Math.abs(b-a),
 (a,b)=>Math.floor(a/b),(a,b)=>(a%Math.abs(b)+Math.abs(b))%Math.abs(b),x=>x*x,x=>x+x,x=>-x,Math.abs,
 (a,b)=>a*a+2*a*b+b*b,(a,b)=>a*a-b,(a,b)=>b*b-a*b,(a,b)=>a*(a>b?a:b),
 (a,b)=>b+Math.abs(b-a),(a,b)=>b<a*b?b:a*b,(a,b)=>a*b*2,(a,b)=>Math.floor(a/b)+b,
 (a,b,c)=>c>a+b?c:a+b,(a,b,c)=>a*b-c,(a,b,c)=>(a-b)*c,(a,b,c)=>Math.abs(b-a)+c
]
function plantear(f,i,r){
 if(f==='investigacion'){
  const [datos,xs,x,y,q]=r.entrada
  const candidatos=[[0,(a,b)=>2*a,(a,b)=>2*b],[1,5],[(a,b)=>a,3],[(a,b)=>b,4],[0,1]][r.tipo]
  const rand=azar73((Math.imul(i+1,2654435761)^Math.imul(Object.keys(cuotas).indexOf(f)+2,566779)^semilla)>>>0)
  rand(1000);rand(500);assert.equal(rand(5),r.tipo);assert.equal(4+rand(6),xs.length)
  for(let j=0;j<2*xs.length;j++)rand(401)
  const ley=candidatos[rand(candidatos.length)]
  return {ajuste:[...datos,[...x,y]],test:[q],fn:typeof ley==='number'?funciones[ley]:ley}
 }
 if(f==='metaaprendizaje'){
  const h=estudiar73(r.entrada,base)
  return {ajuste:[...r.entrada.slice(0,3),[...h.elegido.x,h.elegido.observado]],test:h.control.map(x=>x.slice(0,-1)),fn:funciones[r.tipo]}
 }
 return {ajuste:r.entrada[0],test:[r.entrada[1]],fn:funciones[r.tipo]}
}
// Si hay un registro de la primera pasada, rehacer su recorrido sobre
// los fallos restantes y comparar con otras 8 mediciones de escala distinta.
const repetir=process.argv[3]?JSON.parse(readFileSync(process.argv[3])):null
const registro={}
for(const {f,n,bien} of bloques){
 if(n===bien)continue
 const indices=readFileSync(join(d,f+'.indices.gz'))
 assert.equal(createHash('sha256').update(indices).digest('hex'),archivo(f).lista)
 const lista=JSON.parse(gunzipSync(indices))
 assert.equal(lista.length,n-bien)
 const ids=repetir?repetir[f].pendientes:lista
 const pertenece=new Set(lista)
 assert(ids.every(i=>pertenece.has(i)))
 const s=registro[f]={n:ids.length,corregidos:0,abstenciones:0,conError:0,mediciones:0,contraejemplos:0,pendientes:[],muestras:[]}
 for(const i of ids){
  const r=caso73(f,i,semilla,base)
  assert.equal(r.ok,false)
  const {ajuste,test,fn}=plantear(f,i,r)
  assert.ok(ajuste.every(v=>fn(...v.slice(0,-1))===v.at(-1)))
  const esperados=test.map(x=>fn(...x))
  assert.deepEqual(esperados.map(x=>x+0),[r.esperado].flat().map(x=>x+0))
  const rand=azar73(856721^i),xs=[]
  const excluidos=new Set((f==='metaaprendizaje'?r.entrada:ajuste).map(v=>v.slice(0,-1).join(',')))
  for(const x of test)excluidos.add(x.join(','))
  while(xs.length<8){
   const x=test[0].map(()=>rand(201)-100)
   if(x[1]===0||excluidos.has(x.join(',')))continue
   xs.push(x);excluidos.add(x.join(','))
  }
  let {modelo,historial}=investigar73(ajuste,xs,x=>fn(...x),{limite:4,base})
  if(repetir){
   assert(test.some((x,j)=>inferir73(modelo,x).valor!==esperados[j]))
   const nuevas=[]
   const agregar=x=>{
    if(!excluidos.has(x.join(','))&&Number.isSafeInteger(fn(...x))){
     excluidos.add(x.join(','));nuevas.push(x)
    }
   }
   for(const a of [-1,0,1])for(const b of [-1,1])
    agregar(test[0].map((_,j)=>j%2?b:a))
   for(let j=0;j<128&&nuevas.length<24;j++)
    agregar(test[0].map(()=>rand(4001)-2000))
   const siguiente=investigar73(modelo.filas,nuevas,x=>fn(...x),{limite:8,base})
   historial=siguiente.historial
   modelo=siguiente.modelo
  }
  const despues=test.map(x=>inferir73(modelo,x).valor)
  s.mediciones+=historial.length
  s.contraejemplos+=historial.filter(t=>t.resultado==='refutacion').length
  if(despues.every((x,i)=>x===esperados[i]))s.corregidos++
  else{
   if(despues.some((x,i)=>x!==null&&x!==esperados[i]))s.conError++
   else s.abstenciones++
   s.pendientes.push(i)
  }
  if(s.muestras.length<4)s.muestras.push({i,ajuste,historial,test,esperados,antes:r.real,despues})
 }
 console.error(f,s.n,s.corregidos,s.conError,s.abstenciones)
}
console.log(JSON.stringify(registro,null,1))
