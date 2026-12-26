import test from 'node:test'
import assert from 'node:assert/strict'
import {inferir54} from '../app/inferir54.mjs'

const entradas=Array.from({length:70},(_,i)=>[i%13-4,(i*i+i)%19-10,i%11-5])
const ejemplos=f=>entradas.slice(0,14).map(x=>[x,f(...x)])
const sondas=entradas.slice(14,38)
const control=entradas.slice(38)

test('Milthon · ajusta con enteros y predice ternas reservadas de seis tipos',()=>{
 for(const f of [
  (a,b,c)=>a-b+c,
  (a,b,c)=>7*b+3*a*c,
  (a,b,c)=>Math.max(a,b,c)-Math.min(a,b,c),
  (a,b,c)=>Math.abs(a-c)+2*Math.abs(b),
  (a,b,c)=>a>0?b:c,
  (a,b,c)=>6+Math.floor((a+b+c)/5)
 ]){
  const pares=ejemplos(f)
  let r=inferir54(pares,sondas)
  const consultadas=new Set()
  while(r.sonda){
   assert.ok(sondas.some(x=>x.join()===r.sonda.join()))
   assert.ok(!consultadas.has(r.sonda.join()))
   consultadas.add(r.sonda.join())
   assert.equal(r.formula,null)
   assert.equal(r.predecir(control[0]),null)
   pares.push([r.sonda,f(...r.sonda)])
   r=inferir54(pares,sondas)
  }
  assert.ok(r.formula&&r.candidatas>0)
  for(const x of control)assert.equal(r.predecir(x),f(...x),r.formula)
 }
})

test('Milthon · al no haber datos negativos, contrasta x y |x| con una medición nueva',()=>{
 const pares=Array.from({length:8},(_,i)=>[[i,0,0],i])
 const alternativas=[[2,0,0],[-3,0,0],[-3,0,0]]
 const antes=JSON.stringify({pares,alternativas})
 const r=inferir54(pares,alternativas)
 assert.ok(r.candidatas>1)
 assert.equal(r.formula,null)
 assert.deepEqual(r.sonda,[-3,0,0])
 assert.notEqual(r.sonda,alternativas[1])
 assert.equal(antes,JSON.stringify({pares,alternativas}))
 const nuevo=inferir54([...pares,[r.sonda,3]],alternativas)
 assert.equal(nuevo.sonda,null)
 assert.equal(nuevo.predecir([-11,0,0]),11)
})

test('Milthon · se abstiene si faltan mediciones o no hay una fórmula compatible',()=>{
 const pobre=inferir54([[[0,0,0],1],[[1,2,3],2]])
 assert.equal(pobre.formula,null)
 assert.equal(pobre.predecir([9,8,7]),null)
 const fuera=inferir54(ejemplos((a,b,c)=>a**3+b**3+c**3),sondas)
 assert.equal(fuera.formula,null)
 assert.equal(fuera.candidatas,0)
 assert.equal(fuera.sonda,null)
})

test('Milthon · rechaza desbordamientos sin redondear la predicción',()=>{
 const f=(a,b)=>123456789012345*a+333333333333333*b
 const r=inferir54(ejemplos(f),sondas)
 for(const x of control)assert.equal(r.predecir(x),f(...x))
 assert.equal(r.predecir([1000000,1000000,1000000]),null)
 assert.throws(()=>r.predecir([0,1,1000001]),RangeError)
})

test('Milthon · valida las formas, la unicidad y el presupuesto antes del ajuste',()=>{
 const pares=ejemplos(a=>a)
 for(const p of [null,[],Array(129),[[[,2,3],5]],[[[0,0],1]],[[[1,2,3],NaN]],
  [[[1,2,3],Number.MAX_SAFE_INTEGER+1]],[[['1',2,3],0]],[[[0,0,0],0],[[0,0,0],1]],
  [[[1000001,0,0],1]],[[[2.5,1,1],4]]])assert.throws(()=>inferir54(p))
 for(const s of [null,Array(129),[[1,2,3,4]],[[1,Infinity,3]],[[0,-1000001,0]]])
  assert.throws(()=>inferir54(pares,s))
})

test('Milthon · combina distancias, dos límites, ramas y restos con cocientes',()=>{
 for(const f of [
  (a,b,c)=>Math.max(0,Math.min(4,b))+a-c,
  (a,b,c)=>a>=3?b:c,
  (a,b,c)=>Math.abs(Math.min(a,b)-c),
  (a,b,c)=>Math.floor((a+b)/3)+(c%4+4)%4,
  (a,b,c)=>Math.floor(a/3)-2*Math.floor(b/2)+c,
  (a,b,c)=>Math.max(a,b)+Math.abs(b-c)
 ]){
  const pares=ejemplos(f)
  let r=inferir54(pares,sondas)
  while(r.sonda){
   assert.ok(pares.length<14+sondas.length)
   pares.push([r.sonda,f(...r.sonda)])
   r=inferir54(pares,sondas)
  }
  assert.ok(r.formula)
  for(const x of control)assert.equal(r.predecir(x),f(...x),r.formula)
 }
})
