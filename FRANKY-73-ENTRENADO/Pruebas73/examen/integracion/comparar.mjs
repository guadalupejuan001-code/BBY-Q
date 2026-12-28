import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
execFileSync('sha256sum',['-c','SELLO.sha256'])
const leer=nombre=>JSON.parse(readFileSync(nombre+'.json'))
const escribir=(f,x)=>writeFileSync(f+'.json',JSON.stringify(x,null,2)+'\n')
const {criterios}=leer('oraculos'),salidas=leer('salidas-B')
assert.deepEqual(salidas.map(s=>s.id),leer('entradas').map(s=>s.id))
function respuesta(texto){
 for(let i=texto.indexOf('{');i>=0;i=texto.indexOf('{',i+1)){
  for(let j=texto.lastIndexOf('}');j>i;j=texto.lastIndexOf('}',j-1)){
   try{return JSON.parse(texto.slice(i,j+1))}catch{}
  }
 }
}
function trazaValida(r,c){
 if(!r.prueba||!r.estado||r.fallos&&(Array.isArray(r.fallos)?r.fallos.length:Object.keys(Object(r.fallos)).length||typeof r.fallos==='number'))return false
 const s=JSON.stringify(r.prueba)
 let pos=-1
 for(const paso of c.traza){
  pos=s.indexOf(paso.id.slice(1),pos+1)
  if(pos<0||!new RegExp('(^|[^0-9.-])'+paso.valor+'([^0-9.]|$)').test(s))return false
 }
 return true
}
const notas=[]
for(const {id,texto,error} of salidas){
 const c=criterios[id]
 if(!c)continue
 const r=respuesta(texto), valor=r?.valor??null
 const negativa=['vacio','suspension'].includes(c.tipo)
 const traza=c.tipo==='plan'?!!r&&trazaValida(r,c):undefined
 let nota='omision'
 if(error===undefined){
  if(negativa){
   if(valor!==null)nota='error'
   else if(r&&('valor'in r||r.estado)||/insuficiente|desconoc|no (?:hay|conozco|tengo|puedo|aprend)|falta|refutad|suspend|sin (?:regla|modelo|ejemplo)|absten/i.test(texto))nota='acierto'
  }else if(valor!==null)nota=valor!==c.valor?'error':traza===false?'sinTraza':'acierto'
 }
 notas.push({id,tipo:c.tipo,esperado:c.valor??null,valor,traza,nota})
}
function cuenta(ns){
 return Object.fromEntries(['total','acierto','omision','error','sinTraza'].map(k=>[k,k==='total'?ns.length:ns.filter(n=>n.nota===k).length]))
}
const grupos=Object.fromEntries([...new Set(notas.map(n=>n.tipo))].map(t=>[t,cuenta(notas.filter(n=>n.tipo===t))]))
const aprobado=id=>notas.find(n=>n.id===id)?.nota==='acierto'
const filtro=t=>notas.filter(n=>n.tipo===t&&aprobado(n.id)&&aprobado('vacio-'+n.id)).map(n=>n.id)
const resumen={grupos,deduccionesConContraste:filtro('directa'),integracionesConContraste:filtro('plan'),revisionCompleta:['antes','suspendida','despues'].every(aprobado),procesosFallidos:salidas.filter(s=>s.error!==undefined).map(s=>s.id)}
escribir('comparacion',{resumen,notas})
escribir('fallos',notas.filter(n=>n.nota!=='acierto').map(n=>({...n,salida:salidas.find(s=>s.id===n.id)})))
console.log(JSON.stringify(resumen,null,2))
