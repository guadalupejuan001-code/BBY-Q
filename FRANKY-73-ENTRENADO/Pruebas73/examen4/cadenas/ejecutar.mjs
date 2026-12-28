import {correr} from '../../../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import assert from 'node:assert/strict'
const [motor,ruta]=process.argv.slice(2)
assert((motor==='B' && !ruta)||(motor==='A'&&ruta&&isAbsolute(ruta)),'Uso: node ejecutar.mjs B | node ejecutar.mjs A /ruta/de/reverse.mjs')
const app=motor==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):ruta
const entradas=JSON.parse(readFileSync(new URL('entradas.json',import.meta.url),'utf8'))
const respuestas=await correr(app,entradas.map(h=>h.turnos),{lote:40,paralelo:1})
assert.equal(respuestas.length,entradas.length)
const salida=entradas.map(({caso,turnos},i)=>{
  const fila=respuestas[i]
  assert(Array.isArray(fila))
  assert.equal(fila.length,turnos.length)
  assert(fila.every(x=>typeof x==='string'))
  return {caso,respuestas:fila}
})
writeFileSync(new URL('salida-'+motor+'.json',import.meta.url),JSON.stringify(salida,null,2)+'\n')
console.log(motor,salida.length,'historias')
