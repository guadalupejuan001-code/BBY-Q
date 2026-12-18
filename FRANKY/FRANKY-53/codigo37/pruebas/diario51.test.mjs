import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {archivo51,LOTE51} from '../app/archivo51.mjs'
import {continuidad51} from '../app/continuidad51.mjs'
import {validarMemoria28,anota28} from '../app/memoria28.mjs'

function entorno(t){
 const dir=fs.mkdtempSync(join(tmpdir(),'franky51-'))
 t.after(()=>fs.rmSync(dir,{recursive:true,force:true}))
 const a=archivo51(dir),c=continuidad51(a)
 const p={topics:{},memoria28:validarMemoria28()}
 c.cargar(p,true)
 const guardar=()=>a.confirmar(p,()=>{})
 const turno=(q,save=guardar,s={})=>c.turno(q,p,s,{pausado:()=>false},save,()=>{
  c.pulso.paso('cuenta','conflicto')
  return 'control'
 })
 return {dir,a,c,p,guardar,turno}
}
const serie=n=>Array.from({length:n},(_,i)=>({tipo:i%2?'control correcto':'método cambiado',fecha:1700000000000+i}))

test('51 · migración de un diario legado, incluido su antiguo tope y la elección de X',t=>{
 const {p,c,turno}=entorno(t)
 const d=p.memoria28
 d.activo=false;c.cargar(p,true)
 assert.equal(d.activo,true)
 d.diario=serie(128);d.activo=false;c.cargar(p,true)
 assert.equal(d.activo,false)
 turno('8 / 0')
 assert.deepEqual(d.diario,serie(128))
 assert.equal(c.pulso.predecir('cuenta'),0.3624625)
 turno('/diario activar')
 turno('8 / 0')
 assert.equal(d.diario.length,129)
 assert.deepEqual(d.diario.slice(0,128),serie(128))
 turno('/diario desactivar');turno('/diario borrar')
 c.cargar(p,false)
 assert.equal(d.activo,false)
 assert.equal(d.diario.length,0)
})

test('51 · 12 345 eventos sintéticos, misma secuencia a través de 48 páginas y la cola',t=>{
 const {a,p,guardar,c}=entorno(t),datos=serie(12345)
 for(let i=0;i<datos.length;i+=777){
  p.memoria28.diario.push(...datos.slice(i,i+777))
  p.memoria28=validarMemoria28(p.memoria28)
  guardar()
 }
 assert.equal(a.verificar(p.archivo51),48*LOTE51)
 assert.equal(p.memoria28.diario.length,57)
 const copia=JSON.parse(JSON.stringify(p))
 c.cargar(copia,false)
 assert.deepEqual(a.tramo(copia,0,datos.length),datos)
 for(const k of [0,127,128,255,256,510,12280,12325]){
  assert.deepEqual(a.tramo(copia,k,k+20),datos.slice(k,k+20))
 }
 assert.throws(()=>a.tramo(copia,0,12346))
})

test('51 · el fallo de confirmación revierte la página, la observación y el modelo',t=>{
 const {dir,a,p,c,turno}=entorno(t)
 for(let i=0;i<255;i++)anota28(p.memoria28,'control correcto')
 const antes=JSON.stringify(p)
 assert.throws(()=>turno('8 / 0',()=>a.confirmar(p,()=>{throw Error('fallo simulado')})),/fallo simulado/)
 assert.equal(JSON.stringify(p),antes)
 assert.deepEqual(c.pulso.exportar(),p.pulso51)
 assert.deepEqual(fs.readdirSync(join(dir,'diario51')),[])
 turno('8 / 0')
 assert.equal(a.verificar(p.archivo51),256)
 assert.equal(p.memoria28.diario.length,0)
})

test('51 · integridad de la página más antigua y rechazo de enlaces simbólicos',t=>{
 const {dir,a,p,guardar}=entorno(t)
 p.memoria28.diario=serie(512);guardar()
 const ruta=k=>join(dir,'diario51',k+'.json')
 const prev=ruta(JSON.parse(fs.readFileSync(ruta(p.archivo51.cabeza))).anterior)
 const bytes=fs.readFileSync(prev)
 fs.appendFileSync(prev,' ')
 assert.throws(()=>a.verificar(p.archivo51))
 fs.writeFileSync(prev,bytes)
 fs.renameSync(prev,prev+'.original')
 fs.symlinkSync(prev+'.original',prev)
 assert.throws(()=>a.verificar(p.archivo51))
 assert.throws(()=>a.tramo(p,0,1))
})

test('51 · ni escucha ni pausa guardan observaciones o cambios del modelo',t=>{
 const {p,c,turno}=entorno(t)
 turno('8 / 0')
 const antes=JSON.stringify(p)
 for(const s of [{hilo23:{escucha:true}},{sesion24:{escucha:true}}])
  turno('8 / 0',assert.fail,s)
 p.topics.paused=true
 turno('8 / 0',assert.fail)
 delete p.topics.paused
 assert.equal(JSON.stringify(p),antes)
 assert.deepEqual(c.pulso.exportar(),p.pulso51)
})

test('51 · las órdenes del diario anterior respetan la escucha y la pausa del Loto',t=>{
 const {p,c}=entorno(t)
 function ejercicio(escucha,pausa){
  return c.turno('/causa',p,{hilo23:{escucha}},{pausado:()=>pausa},assert.fail,()=>{
   anota28(p.memoria28,'experimento causal')
   assert.equal(p.memoria28.activo,true)
   return 'calculado'
  })
 }
 for(const flags of [[true,false],[false,true]])assert.equal(ejercicio(...flags),'calculado')
 assert.deepEqual(p.memoria28.diario,[])
 ejercicio(false,false)
 assert.equal(p.memoria28.diario.length,1)
})
