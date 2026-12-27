// Casos de desarrollo con mediciones nuevas, sin leer corpus de evaluación.
import test from 'node:test'
import assert from 'node:assert/strict'
import {inducir72,predecir72,actualizar72,transferir72,sugerir72} from '../codigo37/app/induccion72.mjs'
import {faseCurva72} from '../codigo37/app/curvas72.mjs'

const xs=[-97,-84,-79,-68,-63,-57,-47,-38,-34,-30,-27,-21,-18,-15,-12,-9,-7,-5,-2,-1,
  1,4,6,8,10,12,15,18,20,28,33,37,41,49,55,59,63,71,88,92]
const consultas=[-134,-65,-23,-17,-13,-10,-6,0,2,5,7,9,13,19,22,39,58,98,112]
const pares=(f,entradas=xs)=>entradas.map(x=>[x,f(x)])
const r=(x,m)=>x-m*Math.floor(x/m)
const plegada=x=>5*x*x+11*r(Math.floor(Math.abs(x+9)/6),4)-24
const producto=x=>r(x,8)*r(Math.floor(x/6),5)+x*7+3
const mezcla=x=>17*x-13+6*r(x-3*Math.floor(x/8),10)
const cubica=x=>23*x**3+8*r(Math.floor(x/8),9)+x*3

test('ajusta y extrapola composiciones, parejas y productos con entradas de ambos signos',()=>{
  for(const f of [
    plegada,producto,cubica,
    x=>7*x+3*r(x*x,13)-4*r(Math.abs(x-6),9)+111,
    x=>11*x-17+8*r(2*x*x-x,15),
    x=>x*x+5*Math.floor(Math.abs(x-5)/8)+x*3,
    x=>-2*r(x,9)*r(2*Math.abs(x)+x,11)+x,
    x=>1+2*x+3*(r(Math.abs(x+12),8)**2),
    x=>2*x+13*r(x,7)*r(x,9)-4
  ]){
    const m=inducir72(pares(f))
    assert.equal(m.reglas[0].tipo,'curva')
    for(const x of consultas){
      const p=predecir72(m,x)
      assert.equal(p.valor,f(x))
      assert.ok(p.confianza>0&&p.confianza<=0.45)
      assert.ok(p.pregunta)
    }
  }
})

test('reconstruye desde las mediciones y rechaza extremos alterados',()=>{
  const datos=pares(plegada),m=inducir72(datos)
  assert.deepEqual(m.reglas[0].controles,[datos[0],datos.at(-1)])
  assert.ok(Object.isFrozen(m.reglas[0].curva.terminos[0]))
  assert.deepEqual(inducir72([...datos,...datos].reverse()),m)
  const copia=JSON.parse(JSON.stringify(m))
  copia.reglas[0].curva.pesos=[]
  copia.reglas[0].formula='1'
  assert.equal(predecir72(copia,101).valor,plegada(101))
  for(const [x,y] of m.reglas[0].controles){
    const roto=actualizar72(m,x,y+1,{corregir:true})
    assert.equal(predecir72(roto,101).valor,null)
    assert.deepEqual(actualizar72(roto,x,y,{corregir:true}),m)
  }
  // Incluso un error invisible al filtro modular debe ser rechazado.
  const distintos=pares(plegada)
  distintos[12][1]+=6_700_417
  assert.equal(predecir72(inducir72(distintos),101).valor,null)
})

test('conserva el desacuerdo entre continuaciones y propone medir donde divergen',()=>{
  const m=inducir72(pares(mezcla))
  assert.equal(m.reglas.length,2)
  assert.ok(m.reglas.every(t=>faseCurva72(t,0)))
  assert.equal(predecir72(m,0).estado,'ambiguo')
  assert.equal(predecir72(m,102).valor,mezcla(102))
  assert.equal(sugerir72(m,[31,0,102]),0)
  const corregido=actualizar72(m,0,mezcla(0))
  assert.equal(predecir72(corregido,112).valor,mezcla(112))
})

test('una calibración conserva el periodo afín de la base y la prudencia',()=>{
  const o=inducir72(pares(producto)),g=x=>19-4*producto(x)
  const p=o.reglas[0].periodoAfin
  assert.ok(p>0)
  for(const x of consultas)assert.equal(producto(x+p)-producto(x),7*p)
  const t=transferir72(o,pares(g,[-85,-46,-19,-3,7,27,53,95]))
  assert.equal(t.transferencia,'validada')
  assert.equal(predecir72(t,-144).valor,g(-144))
  assert.ok(predecir72(t,-144).confianza<=0.45)
})

test('se abstiene ante fracciones, datos insuficientes y resultados fuera de rango',()=>{
  const f=x=>x/2+7*r(Math.floor(Math.abs(x-3)/7),11)+41
  const m=inducir72(pares(f,xs.map(x=>2*x)))
  assert.equal(predecir72(m,31).valor,null)
  assert.equal(predecir72(m,102).valor,f(102))
  assert.equal(predecir72(inducir72(pares(cubica)),1_000_000).valor,null)
  assert.equal(predecir72(inducir72(pares(plegada,xs.slice(0,8))),120).valor,null)
})
