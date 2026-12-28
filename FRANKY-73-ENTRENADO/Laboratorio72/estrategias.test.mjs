import test from 'node:test'
import assert from 'node:assert/strict'
import {crearGenesis72,validarPerfil72} from '../codigo37/app/genesis72.mjs'
import {crearSelector72} from '../codigo37/app/estrategias72.mjs'
const lote=(k,n=16)=>Array.from({length:n},(_,x)=>[x,x<k?2*x:4-x])
const enseñar=async(m,k)=>m.turno('/aprende72 ensayo'+k+' '+JSON.stringify(lote(k)))
test('No votan duplicados, el propio destino ni las contradicciones',()=>{
 const seleccionar=crearSelector72()
 const d={conceptos:[8,8,9].map((k,i)=>({nombre:'a'+i,datos:lote(k)}))}
 assert.equal(seleccionar(d).ensayos.length,2)
 assert.equal(seleccionar(d,'a2').metodo,'separar')
 d.conceptos.at(-1).datos.push([3,-1])
 assert.equal(seleccionar(d).ensayos.length,1)
})
test('Cambia el muestreo, conserva los controles disjuntos y se revierte al retirar el respaldo',async()=>{
 const p={},m=crearGenesis72(p,()=>{})
 await enseñar(m,8);await enseñar(m,9)
 const r=JSON.parse(await m.turno('/estrategia72'))
 assert.equal(r.metodo,'vecindad')
 for(const e of r.ensayos)for(const {entradas} of Object.values(e.resultados)){
  assert.equal(new Set(entradas).size,8)
  assert.ok(!entradas.some(x=>e.controles.includes(x)))
 }
 const q=structuredClone(p)
 validarPerfil72(q)
 const otro=crearGenesis72(q,()=>{})
 await otro.turno('/aprende72 costa '+JSON.stringify([0,15,7,11].map(x=>[x,3*lote(10)[x][1]+11])))
 await otro.turno('/tabla72 costa '+JSON.stringify(lote(10).map(([x,y])=>[x,3*y+11])))
 const primera=JSON.parse(await otro.turno('/pregunta72'))
 assert.equal(primera.x,8)
 await otro.turno('/olvida72 ensayo8 confirmar')
 const segunda=JSON.parse(await otro.turno('/pregunta72'))
 assert.notEqual(segunda.x,primera.x)
 assert.equal(segunda.estrategia,'separar hipótesis')
})
