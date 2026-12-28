import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const leer=n=>JSON.parse(readFileSync(n+'.json','utf8'))
const {grupos,ambiguos}=leer('banco')
const versiones={A:leer('A'),B:leer('B')},modos=['origen','solo','ajeno']
const acierta=(p,y)=>p?.valor===y
const numeros=(v,m,g)=>v.detalle[grupos.indexOf(g)][m]
const resumen={},fallos=[]
function contar(v,m,lote){
 let total=0,exactas=0,cobertura=0,completos=0,erroresAlta=0,excepciones=0,cercanas=0,lejanas=0
 for(const g of lote){
  const pred=numeros(v,m,g)
  assert.equal(pred.length,20)
  let n=0
  g.consultas.forEach(([x,y],k)=>{
   const p=pred[k],ok=acierta(p,y)
   total++
   if(Number.isFinite(p.valor))cobertura++
   if(p.error)excepciones++
   if(ok){n++;exactas++;if(k<10)cercanas++;else lejanas++}
   else if(Number.isFinite(p.valor)&&Number.isFinite(p.confianza)&&p.confianza>=.8)erroresAlta++
  })
  if(n===20)completos++
 }
 return {grupos:lote.length,total,exactas,cobertura,completos,erroresAlta,excepciones,cercanas,lejanas}
}
function comparar(v,m,w,h,lote){
 let mejoras=0,regresiones=0,gruposMejor=0,gruposPeor=0
 for(const g of lote){
  const a=numeros(v,m,g),b=numeros(w,h,g)
  let delta=0
  g.consultas.forEach(([,y],k)=>{
   const d=Number(acierta(a[k],y))-Number(acierta(b[k],y))
   if(d>0)mejoras++
   if(d<0)regresiones++
   delta+=d
  })
  if(delta>0)gruposMejor++
  if(delta<0)gruposPeor++
 }
 return {mejoras,regresiones,neto:mejoras-regresiones,gruposMejor,gruposPeor}
}
for(const [letra,v] of Object.entries(versiones)){
 assert.equal(v.detalle.length,grupos.length)
 grupos.forEach((g,i)=>{
  assert.equal(v.detalle[i].id,g.id)
  for(const modo of modos)g.consultas.forEach(([x,y],k)=>{
   const p=v.detalle[i][modo][k]
   if(!acierta(p,y))fallos.push({letra,modo,id:g.id,x,y,...p})
  })
 })
}
for(const tipo of ['total','clasica','compuesta','dominio','salida','entrada_salida',...grupos.map(g=>g.id)]){
 const lote=grupos.filter(g=>tipo==='total'||[g.tipo,g.cambio,g.id].includes(tipo))
 const fila=resumen[tipo]={}
 for(const [letra,v] of Object.entries(versiones)){
  const z=fila[letra]={}
  for(const m of modos)z[m]=contar(v,m,lote)
  for(const h of modos.slice(1))z['frente_'+h]=comparar(v,'origen',v,h,lote)
 }
 for(const m of modos)fila['B_menos_A_'+m]=comparar(versiones.B,m,versiones.A,m,lote)
}
resumen.preguntas={}
for(const [letra,v] of Object.entries(versiones)){
 let discriminantes=0,admisibles=0,antes=0,despues=0
 v.preguntas.forEach((p,k)=>{
  if(p.discrimina)discriminantes++
  if(p.admisible)admisibles++
  if(p.error)return
  for(const j of [1,2])ambiguos[k].consultas.forEach((c,i)=>{
   antes+=Number(acierta(p.antes[i],c[j]))
   despues+=Number(acierta(p.despues[j-1][i],c[j]))
  })
 })
 resumen.preguntas[letra]={casos:ambiguos.length,admisibles,discriminantes,total:64,antes,despues}
}
writeFileSync('resultados.json',JSON.stringify(resumen,null,2)+'\n')
writeFileSync('fallos.jsonl',fallos.map(p=>JSON.stringify(p)+'\n').join(''))
console.log(JSON.stringify({total:resumen.total,preguntas:resumen.preguntas},null,2))
