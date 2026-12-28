import test from 'node:test'
import assert from 'node:assert/strict'
import {autoexamen44,mostrarAutoexamen44} from '../app/autoexamen44.mjs'
import {perfilFlujo35,verificarLote35} from '../app/flujo35.mjs'
import {evaluar44} from '../app/ruido44.mjs'

test('Autoobservación · reproducible y sin alterar una racha personal activa',()=>{
 const d=perfilFlujo35()
 const pares=Array.from({length:9},(_,i)=>[[i,3],i+3])
 assert.ok(verificarLote35(d,'vigente',['f',5],pares.slice(0,3),pares.slice(3),123000).ok)
 const p={flujo35:d,nota:'solo en el perfil'}
 const copia=structuredClone(p)
 const primero=autoexamen44(p)
 assert.deepEqual(primero,autoexamen44({flujo35:{minutos:d.minutos}}))
 const texto=mostrarAutoexamen44(p)
 assert.match(texto,/Reloj simulado/)
 assert.match(texto,/128 de 128 casos/)
 assert.match(texto,/refuerzo global como señal habría acertado 80/)
 assert.match(texto,/Combinación disponible en 128 de 128 casos de reserva/)
 assert.doesNotMatch(texto,/combinación global como señal|Faltó la combinación/)
 assert.match(texto,/la tarea concreta/)
 assert(!texto.includes(p.nota))
 assert(!texto.includes('vigente'))
 assert.deepEqual(p,copia)
})

test('Autoobservación · la reserva recibe la predicción congelada y otros tiempos',()=>{
 const r=autoexamen44()
 assert.equal(r.rondas,12)
 assert.deepEqual(r.intensidad.factores,[0,2])
 assert.deepEqual(r.atencion.factores,[0,1,2])
 assert.equal(r.contraste.atencion.lecturas,96)
 assert.equal(r.contraste.atencion.conflictos43.length,7)
 assert.equal(r.contraste.intensidad.conflictos43.length,6)
 assert.equal(r.contraste.atencion.estado44,'resuelto')
 assert.equal(r.contraste.intensidad.estado44,'resuelto')
 for (const k of ['intensidad','atencion']){
  assert.deepEqual(r[k],evaluar44(3,r.muestras.map(x=>x[k]),r.margen))
 }
 const a=r.reserva
 assert.equal(a.total,128)
 assert.equal(a.sinDecision,0)
 assert.equal(a.aciertos,128)
 assert.equal(a.aciertosPorFlow,80)
 assert.deepEqual(a.disponibilidad,{conRefuerzo:96,sinRefuerzo:32,ausente:0})
 assert.equal(a.aciertosPorFlow,a.medidas.reduce((n,m)=>n+m.foco.filter((y,i)=>m.refuerzo[i]===y).length,0))
 for(const m of [...r.muestras,...a.medidas]){
  assert.deepEqual(m.combinar,Array(8).fill(true))
  assert.deepEqual(m.refuerzo,[true,false,true,false,true,true,true,true])
 }
 assert.deepEqual(a.prediccion,[false,false,true,false,false,false,true,true])
 const tiempos=new Set(r.muestras.flatMap(x=>x.demorasMs))
 for (const m of a.medidas){
  assert(m.demorasMs.every(t=>!tiempos.has(t)))
  assert.deepEqual(m.foco,a.prediccion)
 }
 assert.equal(a.ejemplo.intensidad,a.ejemplo.otraIntensidad)
 assert(a.ejemplo.atencion<70&&a.ejemplo.otraAtencion>=70)
})

test('Autoobservación · usa el plazo configurado incluso en los extremos admitidos',()=>{
 for(const minutos of [1,1440]){
  const r=autoexamen44({flujo35:{minutos}})
  assert.equal(r.minutos,minutos)
  for(const m of [...r.muestras,...r.reserva.medidas]){
   const [a,b]=m.demorasMs.map(x=>x/(minutos*60000))
   assert(a>=.02&&a<.08&&b>=.58&&b<.65)
   assert(m.combinar.every(x=>x===true))
   assert(m.refuerzo.includes(true)&&m.refuerzo.includes(false))
  }
  assert.equal(r.reserva.aciertos,128)
 }
 for(const minutos of [0,1.5,-1,1441,NaN,'180']){
  assert.throws(()=>autoexamen44({flujo35:{minutos}}),/fuera de rango/)
 }
})
