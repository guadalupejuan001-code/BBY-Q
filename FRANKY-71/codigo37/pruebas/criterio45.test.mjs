import test from 'node:test'
import assert from 'node:assert/strict'
import {aprender45,elegir45,referencia45,registro45,simular45,politicas45} from '../app/criterio45.mjs'
import {loto43} from '../app/loto43.mjs'
const serie=(inicio,n,b=80)=>JSON.stringify(Array.from({length:n},(_,i)=>['r'+(inicio+i),100,b,100,b]))
test('Segundo orden · aprende, aplica, no cambia después de ver los datos y olvida al cerrar',()=>{
 const l=loto43(),p={topics:{}},antes=structuredClone(p)
 assert.match(l.turno('/criterio45 activar',p),/Cambio de criterio. Esperar al menos 48/)
 l.turno('/loto rondas ms 2 flow caché',p)
 assert.match(l.turno('/loto serie '+serie(1,12),p),/Aún no doy/)
 assert.match(l.turno('/criterio45 volver',p),/antes de medir/)
 assert.match(l.turno('/loto detalle',p),/preliminar/)
 assert.match(l.turno('/loto serie '+serie(13,36),p),/Puedo parar/)
 l.turno('/loto cerrar',p)
 l.turno('/loto rondas ms 2 flow caché',p)
 assert.match(l.turno('/loto serie '+serie(1,12),p),/Aún no doy/)
 l.turno('/loto cerrar',p)
 l.turno('/criterio45 volver',p)
 l.turno('/loto rondas ms 2 flow caché',p)
 assert.match(l.turno('/loto serie '+serie(1,12),p),/Puedo parar/)
 assert.deepEqual(p,antes)
})
test('Segundo orden · el corte no lee el futuro y conserva la alerta de cambio',()=>{
 const a=Array(96).fill([100,80,100,80])
 const b=[...a.slice(0,12),...Array(84).fill([100,120,100,120])]
 const x=registro45(2,a,2),y=registro45(2,b,2)
 assert.deepEqual(x.inmediato,y.inmediato)
 assert.equal(y.diferir.decision,null)
 assert.notEqual(y.inmediato.decision,referencia45(2,b.slice(-32),2))
 assert.equal(x.diferir.decision,referencia45(2,a.slice(-32),2))
 assert.equal(x.completo.rondas,96)
})
test('Segundo orden · los decimales sobre el margen se clasifican igual',()=>{
 const a=Array(96).fill([.6,.8,.6,.8])
 assert.equal(registro45(2,a,.2).inmediato.decision,referencia45(2,a,.2))
 assert.equal(referencia45(2,a,.2),'0,0,0,0')
 assert.throws(()=>referencia45(2,a.slice(0,10),.2))
 assert.throws(()=>registro45(2,a.slice(0,48),.2))
 assert.equal(referencia45(2,[...a.slice(0,24),...Array(24).fill([2,0,2,0])],.2),null)
})
test('Segundo orden · un método elegido se descarta si pierde cobertura o si falla al validar',()=>{
 const a=aprender45()
 const b=structuredClone(a.validacion)
 b[a.elegido].aciertos=0
 assert.equal(elegir45(a.seleccion,b).acepta,false)
 b[a.elegido].aciertos=90
 b[a.elegido].errores=44
 assert.equal(elegir45(a.seleccion,b).acepta,false)
 assert.equal(aprender45('estable',a.elegido).elegido,'inmediato')
 assert.equal(aprender45('tardio',a.elegido).elegido,'completo')
})
test('Segundo orden · cada serie se contabiliza una vez y el ensayo se puede repetir',()=>{
 const datos=simular45(9991,24)
 assert.deepEqual(datos,simular45(9991,24))
 for(const k in politicas45){
  const r=datos[k]
  assert.equal(r.aciertos+r.abstenciones+r.errores,24)
  assert(r.rondas>=24*12&&r.rondas<=24*96)
 }
})
