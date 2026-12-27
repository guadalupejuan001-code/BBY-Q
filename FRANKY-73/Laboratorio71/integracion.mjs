import {hilo71} from '../codigo37/app/hilo71.mjs'
import {practicar65} from '../codigo37/app/iniciativa65.mjs'
import assert from 'node:assert/strict'
let p={},disk='{}',save=()=>disk=JSON.stringify(p)
let t=hilo71(p,save)
const test=(s,r)=>assert.match(t(s),r)
test('/campana71 1000',/1000 reglas/)
const antes=disk
assert.equal(t('/campana71 10',true),null)
assert.equal(antes,disk)
p=JSON.parse(disk);t=hilo71(p,save)
test('/retomar71',/Ronda/)
test('/guardar71 nube',/Guardé/)
const pred=t('/aplica71 53')
test('/usar71 nube',/Recuperé/)
assert.equal(pred,t('/aplica71 53'))
test('/olvida71 nube',/Retiré/)
test('/usar71 nube',/desconocido/)
assert.throws(()=>hilo71(p,()=>{throw Error('disco')})('/campana71 3'),/disco/)
assert.equal(p.bitacora71.siguiente,1000)
console.log('OK agenda, pausa, recuperación, transferencia, eliminación y reversión')
console.log(practicar65(p,save,1))
assert.equal(JSON.parse(disk).bitacora71.siguiente,1001)
console.log('OK iniciativa65')
