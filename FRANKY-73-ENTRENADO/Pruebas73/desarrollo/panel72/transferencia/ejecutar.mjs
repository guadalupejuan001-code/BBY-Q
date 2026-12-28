import {readFileSync,writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const [version,ruta]=process.argv.slice(2)
if(!((version==='A'&&ruta)||(version==='B'&&!ruta)))throw Error('Uso: node ejecutar.mjs B | A <ruta>')
const {inducir72,predecir72,transferir72,sugerir72,actualizar72}=await import(ruta?pathToFileURL(resolve(ruta)):new URL('../../../codigo37/app/induccion72.mjs',import.meta.url))
const {grupos,ambiguos}=JSON.parse(readFileSync('banco.json','utf8'))
function intentar(fn){
 try{return fn()}catch(e){return {error:e.name}}
}
const aprender=p=>inducir72(structuredClone(p))
function probar(m,x){
 return intentar(()=>{
  const {estado,valor,confianza,pregunta,motivo}=predecir72(m,x)
  return {estado,valor,confianza,pregunta,motivo}
 })
}
const detalle=[]
for(const g of grupos){
 const fila={id:g.id}
 for(const modo of ['origen','solo','ajeno']){
  const m=intentar(()=>modo==='solo'?aprender(g.destino):transferir72(aprender(g[modo]),structuredClone(g.destino)))
  fila[modo]=g.consultas.map(([x])=>m?.error?m:probar(m,x))
 }
 detalle.push(fila)
}
const preguntas=ambiguos.map(g=>intentar(()=>{
 const m=aprender(g.destino)
 const x=sugerir72(m,g.candidatas.map(([u])=>u))
 const c=g.candidatas.find(([u])=>u===x)
 const antes=g.consultas.map(([u])=>probar(m,u))
 const despues=c?[1,2].map(i=>{
  const nuevo=actualizar72(aprender(g.destino),x,c[i])
  return g.consultas.map(([u])=>probar(nuevo,u))
 }):[antes,antes]
 return {id:g.id,x,admisible:!!c,discrimina:!!c&&c[1]!==c[2],antes,despues}
}))
writeFileSync(version+'.json',JSON.stringify({detalle,preguntas},null,1)+'\n')
