// Comparación pareada de la ablación, la búsqueda sin calibrar y el motor.
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {createHash} from 'node:crypto'
import {tablas} from './tablas.mjs'
import {ampliar} from './entrenar.mjs'
const {inducir73,inferir73}=await import('../../../codigo37/app/programas73.mjs')
const ref=process.argv[2]?await import(pathToFileURL(process.argv[2])):null
const conteo={},firmas=createHash('sha256')
for(const {familia,n,ajuste,pruebas} of tablas(false)){
 for(const [protocolo,datos] of [['normal',ajuste],['prefijo',ajuste.slice(0,n+2)]]){
  process.env.FRANKY_SIN_DESCUBRIMIENTO='1'
  const base=inducir73(datos)
  const previo=ref?.inducir73(datos)
  if(ref)assert.deepEqual(base,previo)
  const bruto=ampliar(base)
  delete process.env.FRANKY_SIN_DESCUBRIMIENTO
  const entrenado=inducir73(datos)
  for(const [modo,m] of Object.entries({base,bruto,entrenado})){
   const r=conteo[protocolo]??={}
   const t=r[modo]??={}
   const valores=pruebas.map(f=>inferir73(m,f.slice(0,n)))
   if(modo==='base'){
    if(ref)assert.deepEqual(valores,pruebas.map(f=>ref.inferir73(previo,f.slice(0,n))))
    firmas.update(JSON.stringify([m,valores]))
   }
   assert.ok(m.revisadas<=24000)
   const aciertos=valores.filter((p,i)=>p.valor===pruebas[i][n]).length
   const abstenciones=valores.filter(p=>p.valor===null).length
   for(const clave of ['total','entradas'+n,familia,'filas'+datos.length]){
    const s=t[clave]??={tablas:0,completas:0,aciertos:0,errores:0,abstenciones:0,limite:0,maxRevisadas:0}
    s.tablas++
    s.completas+=Number(aciertos===valores.length)
    s.aciertos+=aciertos
    s.errores+=valores.length-aciertos-abstenciones
    s.abstenciones+=abstenciones
    s.limite+=Number(m.estado==='presupuesto')
    s.maxRevisadas=Math.max(s.maxRevisadas,m.revisadas)
   }
  }
 }
}
console.log(JSON.stringify({huellaBase:firmas.digest('hex'),...conteo},null,1))
