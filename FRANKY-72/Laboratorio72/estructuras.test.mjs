// Casos de desarrollo. Ninguna prueba lee resultados ni datos de evaluación.
import test from 'node:test'
import assert from 'node:assert/strict'
import {inducir72,predecir72,actualizar72,transferir72,sugerir72} from '../codigo37/app/induccion72.mjs'

const xs=[-30,-28,-21,-14,-11,-9,-5,-2,1,6,7,12,16,23,27,32,34,37,42,44]
const pares=(f,entradas=xs)=>entradas.map(x=>[x,f(x)])
const valor=(m,x)=>predecir72(m,x).valor
const residuo=(x,m)=>x-m*Math.floor(x/m)
const suma=x=>5*x+2*residuo(x,7)+6*residuo(x,4)-8
const cuartica=x=>32*x**4+3*x*x+7*x+23

test('induce combinaciones de dos transformaciones y distingue el signo',()=>{
  for(const f of [
    suma,cuartica,
    x=>-2*x*residuo(x,5)+3*residuo(x,5)**2+27,
    x=>x*Math.abs(x)+2*Math.floor(Math.sqrt(Math.abs(x)))+7,
    x=>x*x+2*Math.abs(x)+7,
    x=>13*x+64*Math.abs(x).toString(2).replaceAll('0','').length+22
  ]){
    const m=inducir72(pares(f))
    assert.equal(m.reglas[0].tipo,'combinación')
    for(const x of [-56,-3,0,24,43,73]){
      const p=predecir72(m,x)
      assert.equal(p.estado,'hipotesis')
      assert.equal(p.valor,f(x))
      assert.ok(p.confianza>0&&p.confianza<=0.55)
      assert.ok(p.pregunta)
    }
  }
})

test('los extremos refutan la combinación y la corrección la recupera',()=>{
  const datos=pares(suma)
  const m=inducir72(datos)
  assert.deepEqual(m.reglas[0].controles,[datos[0],datos.at(-1)])
  for(const [x,y] of m.reglas[0].controles){
    const roto=actualizar72(m,x,y+1,{corregir:true})
    assert.equal(valor(roto,82),null)
    assert.deepEqual(actualizar72(roto,x,y,{corregir:true}),m)
  }
  const copia=JSON.parse(JSON.stringify(m))
  copia.reglas[0].coeficientes=[]
  copia.reglas[0].terminos[0].op='desconocida'
  assert.equal(valor(copia,-49),suma(-49))
  assert.deepEqual(inducir72([...datos,...datos.reverse()]),m)
  assert.ok(Object.isFrozen(m.reglas[0].terminos[0]))
})

test('respeta los cocientes exactos, el límite de salida y la falta de datos',()=>{
  const f=x=>x**4/2-11*x+1
  const medidas=pares(f,xs.map(x=>2*x))
  const m=inducir72(medidas)
  assert.equal(valor(m,810),f(810))
  assert.equal(valor(m,49),null)
  assert.equal(valor(m,999_998),null)
  assert.equal(valor(inducir72(pares(suma,xs.slice(0,6))),21),null)
})

test('una pregunta separa la parábola del término orientado',()=>{
  const m=inducir72(pares(cuartica,xs.slice(0,8)))
  assert.equal(predecir72(m,8).estado,'ambiguo')
  assert.equal(valor(m,-37),cuartica(-37))
  const x=sugerir72(m,[-100,2,-3])
  assert.equal(x,2)
  const a=actualizar72(m,x,cuartica(x))
  assert.equal(valor(a,8),cuartica(8))
  const otra=u=>32*u**4-3*u*Math.abs(u)+7*u+23
  assert.equal(valor(actualizar72(m,x,otra(x)),8),otra(8))
})

test('transfiere una combinación por calibración sin incrementar su confianza máxima',()=>{
  const origen=inducir72(pares(suma)),g=x=>4-3*suma(x)
  const m=transferir72(origen,pares(g,[-29,-17,-1,4,5,30]))
  assert.equal(m.transferencia,'validada')
  assert.equal(valor(m,20),g(20))
  assert.ok(predecir72(m,20).confianza<=0.55)
})

test('reúne evidencia insuficiente por separado bajo identidad con dos controles nuevos',()=>{
  const a=pares(suma,[-28,-14,-9,-2,6,12]),b=pares(suma,[-30,-21,-11,-5,1,7])
  const o=inducir72(a)
  assert.equal(o.estado,'insuficiente')
  assert.equal(inducir72(b).estado,'insuficiente')
  const m=transferir72(o,b)
  assert.equal(m.transferencia,'validada')
  assert.equal(m.reglas[0].supuesto,'identidad conjunta')
  assert.deepEqual(m.controles,[b[0],b.at(-1)])
  assert.equal(m.reglas[0].base.soporte,10)
  assert.equal(valor(m,43),suma(43))
  assert.ok(predecir72(m,43).confianza<=0.3)
  assert.deepEqual(transferir72(o,b.slice().reverse()),m)
  for(const [x,y] of m.controles){
    assert.notEqual(actualizar72(m,x,y+1,{corregir:true}).transferencia,'validada')
  }
  assert.notEqual(transferir72(o,a).transferencia,'validada')
  const incompatible=actualizar72(o,b[1][0],b[1][1]+1)
  assert.notEqual(transferir72(incompatible,b).transferencia,'validada')
})

test('corrige un origen con una combinación, reservando controles en los dos niveles',()=>{
  const f=x=>x**3+5*x*x+1
  const g=x=>f(x)+suma(x)-5*x
  const origen=inducir72(pares(f)),datos=pares(g)
  const m=transferir72(origen,datos)
  assert.equal(m.transferencia,'validada')
  assert.equal(valor(m,43),g(43))
  assert.deepEqual(m.controles,[datos[0],datos.at(-1)])
  const r=m.reglas[0].diferencia
  assert.equal(r.tipo,'combinación')
  assert.deepEqual(r.controles.map(([x])=>x),[xs[1],xs.at(-2)])
  const siguiente=transferir72(m,pares(x=>-2*g(x)+9))
  assert.equal(valor(siguiente,43),-2*g(43)+9)
  assert.ok(predecir72(siguiente,43).confianza<=0.55)
})
