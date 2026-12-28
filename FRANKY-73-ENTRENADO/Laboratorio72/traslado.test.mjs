// Desarrollo con pares sintéticos independientes de las reservas de evaluación.
import test from 'node:test'
import assert from 'node:assert/strict'
import {inducir72,transferir72,predecir72,actualizar72,sugerir72,componer72} from '../codigo37/app/induccion72.mjs'

const fase=(x,m)=>x-m*Math.floor(x/m)
const medir=(xs,f)=>xs.map(x=>[x,f(x)])
const valor=(m,x)=>predecir72(m,x).valor
const xs=[-73,-68,-55,-40,-38,-19,-11,-5,-1,1,4,7,9,12,13,25,29,34,58,69,78,94]
const f=x=>2*x**3+5*x+7*fase(x,6)
const origen=inducir72(medir(xs,f))
const entradas=[-27,-9,-6,4,18]
const destino=x=>12-5*f(-x-21)

test('invierte el eje, traslada la entrada y contrasta dos extremos sin usarlos para ajustar',()=>{
  const pares=medir(entradas,destino)
  const m=transferir72(origen,pares)
  assert.equal(valor(inducir72(pares),12),null)
  assert.equal(m.transferencia,'validada')
  assert.deepEqual(m.controles,[pares[0],pares.at(-1)])
  assert.deepEqual(m.reglas[0].entrada,[0,-1,-21,1])
  assert.equal(m.reglas[0].parametros,3)
  for(const x of [-47,12,33]){
    const p=predecir72(m,x)
    assert.equal(p.valor,destino(x))
    assert.equal(p.evidencia[0].entradaOrigen,-x-21)
    assert.ok(p.confianza>0&&p.confianza<=0.35&&p.pregunta)
  }
  for(const [x,y] of m.controles){
    const cambio=actualizar72(m,x,y+1,{corregir:true})
    assert.equal(cambio.transferencia,'refutada')
    assert.deepEqual(actualizar72(cambio,x,y,{corregir:true}),m)
  }
  assert.equal(transferir72(origen,pares.slice(0,4)).transferencia,'refutada')
  assert.deepEqual(transferir72(origen,pares.concat(pares).reverse()),m)
})

test('ignora las coordenadas manipuladas en una copia JSON y conserva el modelo al componer',()=>{
  const m=transferir72(origen,medir(entradas,destino))
  assert.ok(Object.isFrozen(m.reglas[0].entrada))
  const copia=JSON.parse(JSON.stringify(m))
  copia.reglas[0].entrada=[0,1,0,0]
  assert.deepEqual(predecir72(copia,12),predecir72(m,12))
  const a=inducir72(medir([-2,3,5],x=>x+1))
  assert.equal(valor(componer72(m,a),12),destino(12)+1)
  assert.equal(valor(m,-1_000_000),null)
})

test('calibra unidades racionales, exige entradas enteras y elige un control evaluable',()=>{
  const g=x=>12-5*f((3*x-7)/2)
  const datos=medir([-23,-11,1,3,7,19],g)
  const m=transferir72(origen,datos)
  assert.equal(m.transferencia,'validada')
  assert.ok(m.reglas.every(r=>r.parametros===4))
  assert.equal(valor(m,27),g(27))
  assert.equal(valor(m,28),null)
  assert.equal(sugerir72(m,[10,27,50]),27)
  assert.notEqual(transferir72(origen,datos.slice(1)).transferencia,'validada')
  const h=x=>12-5*f(39-2*x)
  const b=transferir72(origen,medir([...entradas,9],h))
  assert.equal(valor(b,-8),h(-8))
})

test('alinea tablas lejanas y rechaza una fuente con anomalías',()=>{
  const g=x=>12-5*f(x+5005)
  const datos=medir([-5020,-5009,-5003,-4990,-4981],g)
  const m=transferir72(origen,datos)
  assert.equal(valor(m,-5017),g(-5017))
  assert.equal(valor(m,999_999),null)
  const contaminado=inducir72(medir(xs,x=>x*x+(x===4?19:0)))
  const n=transferir72(contaminado,medir(entradas,x=>(x+21)**2))
  assert.deepEqual(contaminado.anomalias,[4])
  assert.notEqual(n.transferencia,'validada')
})

test('una orientación rival impide afirmar un valor hasta medir otra entrada',()=>{
  const g=x=>12-5*f(x+35)
  const m=transferir72(origen,medir(entradas,g))
  const p=predecir72(m,-11)
  assert.equal(p.estado,'ambiguo')
  assert.equal(p.valor,null)
  assert.equal(p.evidencia.length,2)
  const x=sugerir72(m,[0,2,-5])
  assert.equal(x,-5)
  assert.equal(valor(actualizar72(m,x,g(x)),-11),g(-11))
})

test('una fase ausente puede ocultar un desfase incluso tras siete coincidencias directas',()=>{
  const g=x=>10*x+3*fase(x,4)
  const o=inducir72(medir(Array.from({length:28},(_,i)=>i-14),g))
  const datos=medir([-10,-8,1,2,8,9,13],g)
  const m=transferir72(o,datos)
  assert.equal(m.transferencia,'validada')
  assert.equal(valor(m,6),g(6))
  assert.equal(predecir72(m,7).estado,'ambiguo')
  assert.equal(sugerir72(m,[4,5,6,7]),7)
  assert.equal(valor(actualizar72(m,7,g(7)),11),g(11))
  const h=x=>g(x+1)-3
  assert.equal(valor(actualizar72(m,7,h(7)),11),h(11))
})

test('dos combinaciones provisionales orientan una medición sin anunciar una predicción',()=>{
  const g=x=>7*x-4*fase(x,9)
  const h=x=>7*x-4*Math.min(fase(x,9),9-fase(x,9))
  const m=inducir72(medir([-35,-26,-14,3,18,29],g))
  assert.equal(m.estado,'insuficiente')
  assert.equal(m.reglas.length,2)
  assert.ok(m.reglas.every(r=>r.provisional&&!r.seleccionada))
  assert.equal(valor(m,2),null)
  assert.equal(valor(m,7),null)
  assert.equal(sugerir72(m,[1,4,7]),7)
  for(const ley of [g,h])assert.equal(valor(actualizar72(m,7,ley(7)),8),ley(8))
})
