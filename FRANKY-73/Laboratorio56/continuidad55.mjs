// Requiere la edición 55 en una carpeta hermana con sus resultados originales.
// node Laboratorio56/continuidad55.mjs > Pruebas56/continuidad55.json
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'

const sha=b=>createHash('sha256').update(b).digest('hex')
const motor=fileURLToPath(new URL('../codigo37/app/reverse.mjs',import.meta.url))
const motor56=sha(await readFile(motor))
const referencias={
 perspectivas:'f54d4791bae23ce96bf3129f58d7bde75b76e31c83830e941d920d830661b122',
 reserva:'64de29b217c305bce4c4a18620afbb180ffe598e112a7f43adc6068a0f33e302',
 final:'3b12d2bb69110fb23660fb5a605f90a27a3578d8292688a2d5fa31772971c214',
 control:'3f1e47e8f7a5a0cbf5f5cacb91f0a058c2098e2921eefb1f5dc861aff2025b1e'
}
const series={}
for(const [nombre,huella] of Object.entries(referencias)){
 const referencia=await readFile(new URL('../../FRANKY-55/Pruebas55/'+nombre+'55.json',import.meta.url))
 assert.equal(sha(referencia),huella,'Cambió la referencia de '+nombre)
 const base=JSON.parse(referencia),control=nombre==='control'
 const guion=fileURLToPath(new URL('../Laboratorio55/'+(control?'final':nombre)+'.mjs',import.meta.url))
 const rubrica=sha(await readFile(guion))
 assert.equal(rubrica,base.sha256Prueba??'987e5672cc95006bc199be833d960583907197c34c3f1374a8f28d4f16ee6997')
 const {stdout}=await promisify(execFile)(process.execPath,[guion,motor,...(control?['control']:[])],
  {timeout:600000,maxBuffer:4*1024*1024})
 const nuevo=JSON.parse(stdout)
 assert.equal(nuevo.sha256Entrada,motor56)
 assert.equal(nuevo.sha256Casos,base.sha256Casos)
 assert.equal(nuevo.casos.length,base.casos.length)
 const casos=nuevo.casos.map((c,i)=>{
  const previo=base.casos[i]
  for(const k of ['id','turnos','esperado','tipo','escena','vio'])assert.deepEqual(c[k],previo[k])
  const id=c.id??'B'+String(i+1).padStart(2,'0')
  const v55=previo.pasa??previo.coincide,v56=c.pasa??c.coincide
  assert.equal(typeof v55,'boolean')
  assert.equal(typeof v56,'boolean')
  assert.equal(c.respuestas.length,c.turnos.length)
  return {...c,id,v55,v56,turnosDistintosDe55:c.respuestas.flatMap((s,j)=>s!==previo.respuestas[j]?[j+1]:[])}
 })
 const ids=fn=>casos.filter(fn).map(c=>c.id)
 assert.equal(new Set(ids(()=>true)).size,casos.length)
 series[nombre]={referencia55:huella,rubrica,total:casos.length,v55:ids(c=>c.v55).length,v56:ids(c=>c.v56).length,
  mejoras:ids(c=>!c.v55&&c.v56),regresiones:ids(c=>c.v55&&!c.v56),resumen:nuevo.resumen,casos}
}
const suma=k=>Object.values(series).reduce((n,s)=>n+s[k],0)
const lista=k=>Object.entries(series).flatMap(([n,s])=>s[k].map(id=>n+'/'+id))
const total=suma('total'),v55=suma('v55'),v56=suma('v56')
const mejoras=lista('mejoras'),regresiones=lista('regresiones')
assert.equal(total,120)
assert.equal(v56,v55+mejoras.length-regresiones.length)
assert.equal(sha(await readFile(motor)),motor56,'La entrada del chat cambió durante la ejecución')
console.log(JSON.stringify({
 metodo:'Cuatro series conocidas de la edición 55 con sus rúbricas originales. Un proceso y un perfil temporal por diálogo. B01 a B48 corresponden al orden de perspectivas. Se compara el acierto final y se indican los turnos con texto distinto desde uno.',
 motor56,total,v55,v56,mejoras,regresiones,series
},null,2))
if(regresiones.length){
 console.error('Regresiones frente a FRANKY 55 · '+regresiones.join(', '))
 process.exitCode=1
}
