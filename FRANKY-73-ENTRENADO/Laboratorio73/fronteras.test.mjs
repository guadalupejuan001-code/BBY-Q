// Desarrollo con leyes sintéticas. Sólo se consulta la interfaz pública.
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  inducir72,actualizar72,predecir72,sugerir72,investigar72
} from '../codigo37/app/induccion72.mjs'

const medir=(xs,f)=>xs.map(x=>[x,f(x)])
const valor=(m,x)=>predecir72(m,x).valor

test('investiga ambos bordes y signos sin cambiar de ley hasta observar el resultado',()=>{
  for(const lado of [-1,1])for(const signo of [-1,1])for(const h of [0,13]){
    const t=lado*91, eje=u=>t+lado*u
    const recta=x=>0+signo*(h+5*lado*(x-t))
    const espejo=x=>0+signo*(h+5*Math.abs(x-t))
    const tope=x=>0+signo*(h+5*Math.max(0,lado*(x-t)))
    const datos=medir([0,3,6,12,15,18,30].map(eje),recta)
    const m=inducir72(datos)
    const opciones=[11,77,-6,12].map(eje)
    const x=sugerir72(m,opciones)
    assert.equal(x,eje(-6))
    assert.equal(sugerir72(inducir72([...datos].reverse()),opciones.reverse()),x)
    assert.equal(valor(m,x),recta(x))
    for(const f of [recta,espejo,tope]){
      const nuevo=actualizar72(m,x,f(x))
      for(const u of [-8,-2,2,8,39])assert.equal(valor(nuevo,eje(u)),f(eje(u)))
      assert.equal(valor(m,x),recta(x))
      assert.deepEqual(inducir72([...nuevo.datos].reverse()),nuevo)
      assert.equal(valor(JSON.parse(JSON.stringify(nuevo)),eje(-4)),f(eje(-4)))
    }
  }
})

test('una restricción de signo también se puede refutar en un hueco interior',()=>{
  const f=x=>x*x-4
  const datos=medir([-13,-8,-5,-3,3,6,9,15],f)
  const m=inducir72(datos)
  assert.equal(sugerir72(m,[800,-900,0,13]),0)
  assert.equal(valor(m,0),-4)
  const r=investigar72(x=>Math.max(0,f(x)),{datos,candidatos:[800,-900,0,13],presupuesto:1})
  assert.equal(r.traza[0].resultado,'refutacion')
  assert.equal(r.traza[0].prediccion.valor,-4)
  assert.equal(valor(r.modelo,0),0)
})

test('el reflejo de la entrada debe producir una respuesta distinta',()=>{
  for(const s of [1,-1]){
    const xs=[2,4,5,8,9,12].map(x=>s*x)
    const candidatos=[-8,194].map(x=>s*x)
    const lineal=inducir72(medir(xs,x=>500+s*x))
    assert.equal(sugerir72(lineal,candidatos),-8*s)
    const par=inducir72(medir(xs,x=>x*x+3))
    assert.equal(sugerir72(par,candidatos),194*s)
  }
})

test('el extremo aislado, un salto y una contradicción conservan la incertidumbre',()=>{
  const datos=medir([0,2,3,5,6,8,9],x=>2*x+10)
  const m=inducir72(datos)
  const raro=actualizar72(m,-7,8)
  assert.equal(valor(raro,-9),null)
  const salto=actualizar72(raro,-5,8)
  assert.equal(valor(salto,-3),null)
  const meseta=actualizar72(m,-7,10)
  const conflicto=actualizar72(meseta,-7,9)
  assert.equal(predecir72(conflicto,-9).estado,'contradiccion')
  assert.deepEqual(actualizar72(conflicto,-7,10,{corregir:true}),meseta)
})

test('se ignoran las alternativas fraccionarias o fuera de límites',()=>{
  const m=inducir72(medir([0,2,4,6,8,10],x=>x/2+4))
  assert.equal(sugerir72(m,[-101,-12,44]),-12)
  assert.equal(valor(m,-101),null)
  const n=inducir72(medir([0,1,2,3,4,5],x=>20_000_000*x+1))
  assert.equal(sugerir72(n,[-1000000,-1,1000000]),-1)
  assert.equal(valor(n,-1000000),null)
  assert.equal(sugerir72(n,[0,1,2]),null)
  assert.throws(()=>sugerir72(n,[1000001]),RangeError)
})
