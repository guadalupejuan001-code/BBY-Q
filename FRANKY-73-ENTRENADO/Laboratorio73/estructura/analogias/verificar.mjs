// Auditoría de lo que recibió el motor. La firma elimina el orden de
// las ternas y conserva todos los nombres, sentidos y el vértice foco.
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {bloque,tamano} from './generar.mjs'

const dir=process.argv[2]??'Pruebas73/estructura/analogias'
const leer=x=>JSON.parse(readFileSync(join(dir,x+'.json')))
const serial=x=>JSON.stringify(x)+'\n'
const sumar=(a,k,v)=>{a[k]=(a[k]??0)+v}
const digest=x=>createHash('sha256').update(serial(x)).digest('hex')
const {sello,...resumen}=leer('resumen')
assert.equal(digest(resumen),sello)
assert.equal(resumen.tamano,tamano)
const cuenta={},fallos=[]
const huellasEntradas=createHash('sha256')
const orden=xs=>xs.map(h=>JSON.stringify(h)).sort()
let distintos=0
for(let k=0;k<resumen.bloques;k++){
 const {sello,...b}=leer('bloque-'+String(k).padStart(2,'0'))
 assert.equal(digest(b),sello)
 assert.equal(sello,resumen.sellos[k])
 assert.equal(b.version,resumen.version)
 assert.equal(b.semilla,resumen.semilla)
 assert.equal(b.b,k)
 assert.equal(b.cuenta.pares,tamano)
 assert.equal(b.fallos.length,b.cuenta.fallos)
 fallos.push(...b.fallos)
 for(const [nombre,v] of Object.entries(b.cuenta))sumar(cuenta,nombre,v)
 const entradas=createHash('sha256'),vistos=new Set()
 for(const {caso,i} of bloque(resumen.semilla,k)){
  entradas.update(serial(caso))
  const {origen,destino,foco}=caso
  assert.ok(origen.some(([a,,b])=>a===foco||b===foco))
  const a=orden(origen),d=orden(destino)
  assert.equal(a.length,new Set(a).size)
  assert.equal(d.length,new Set(d).size)
  const firma=JSON.stringify([a,d,foco])
  assert.ok(!vistos.has(firma),'Estado repetido en '+i)
  vistos.add(firma)
 }
 assert.equal(vistos.size,tamano)
 assert.equal(entradas.digest('hex'),b.entradas)
 huellasEntradas.update(b.entradas+'\n')
 distintos+=vistos.size
}
assert.deepEqual(cuenta,resumen.cuenta)
assert.deepEqual(fallos,resumen.fallos)
assert.equal(distintos,cuenta.pares)
console.log(JSON.stringify({semilla:resumen.semilla,bloques:resumen.bloques,distintosPorBloque:tamano,pares:distintos,fallos:fallos.length,entradas:huellasEntradas.digest('hex'),sello},null,2))
