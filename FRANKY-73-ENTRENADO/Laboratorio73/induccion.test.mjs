// Desarrollo con datos propios. Los oráculos de los paneles retirados no
// intervienen en el ajuste ni en estas pruebas.
import test from 'node:test'
import assert from 'node:assert/strict'
import {inducir72,transferir72,actualizar72,predecir72,sugerir72} from '../codigo37/app/induccion72.mjs'

const mod=(x,p)=>x-p*Math.floor(x/p)
const xs=Array.from({length:81},(_,i)=>3*i-111+i%3)
const consultas=[-343,-220,-219,-217,-211,-184,-151,167,209,275,337,541,736]
const medir=(f,entradas=xs)=>entradas.map(x=>[x,f(x)])
const anclas=[-71,-54,-31,-27,-15,-9,-1,8,14,19,30,42,61]
const suma=x=>4*x+13*mod(x-3,11)-7*mod(x+6,13)
const leyes=[
  x=>22-4*mod(11*x-4,23),
  suma,
  x=>12+5*Math.abs(mod(8*x-1,19)-9)-3*x,
  x=>4*(x|Math.floor(x/7))+7*mod(x-2,6)-18,
  x=>2*(x^Math.floor(x/5))-5*mod(x+2,8)+1,
  x=>6*x-4*mod((Math.floor(x/3)-1)*mod(x,3),13),
  x=>3*x+2*mod((Math.floor(x/5)+2)*mod(x,5),7),
  x=>x*4-7*Math.abs(x-7).toString(3).split('').reduce((s,c)=>s+Number(c),0)
]
test('infiere tendencias y columnas enteras, las traslada y conserva la incertidumbre',()=>{
  for(const f of leyes){
    const d=medir(f),o=inducir72(d)
    assert.ok(o.reglas[0]?.abstraccion)
    assert.deepEqual(o.reglas[0].controles,[d[0],d.at(-1)])
    const g=x=>79-2*f(7-x)
    const destino=transferir72(o,medir(g,anclas))
    assert.equal(destino.transferencia,'validada')
    let aciertos=0
    for(const x of consultas){
      assert.equal(predecir72(o,x).valor,f(x))
      const p=predecir72(destino,x)
      assert.ok(p.confianza<=0.35)
      if(p.valor===null){
        assert.equal(p.estado,'ambiguo')
        assert.ok(p.pregunta)
        continue
      }
      assert.equal(p.valor,g(x))
      aciertos++
    }
    assert.ok(aciertos>=consultas.length-2)
  }
})

test('una contradicción o un control incompatible invalidan la hipótesis',()=>{
  const d=medir(suma),o=inducir72(d)
  assert.equal(predecir72(actualizar72(o,xs[37],suma(xs[37])+1),310).estado,'contradiccion')
  for(const [x,y] of o.reglas[0].controles){
    const roto=actualizar72(o,x,y+1,{corregir:true})
    assert.equal(predecir72(roto,310).valor,null)
    assert.deepEqual(actualizar72(roto,x,y,{corregir:true}),o)
  }
  const copia=JSON.parse(JSON.stringify(o))
  copia.reglas[0].abstraccion.pesos=['0']
  assert.equal(predecir72(copia,310).valor,suma(310))
  assert.ok(Object.isFrozen(o.reglas[0].abstraccion.pesos))
  assert.deepEqual(inducir72([...d,...d].reverse()),o)
})

const mediciones=[35,9,-1,57,-16,203,7,52,-64,105,22,81,-27,44,12,3,96]
const origen=inducir72(mediciones.map((v,i)=>[i,v]))
const ley=x=>73-2*mediciones[12-x]
const destino=medir(ley,[-4,-1,1,3,5,7,11])

test('traslada observaciones comprobadas sin rellenar ausencias del origen',()=>{
  assert.equal(origen.estado,'insuficiente')
  const modelo=transferir72(origen,destino)
  assert.equal(modelo.transferencia,'validada')
  assert.deepEqual(modelo.controles,[destino[0],destino.at(-1)])
  const p=predecir72(modelo,4)
  assert.equal(p.valor,ley(4))
  assert.equal(p.evidencia[0].entradaOrigen,8)
  assert.equal(p.evidencia[0].observadaOrigen,mediciones[8])
  assert.ok(p.confianza<=0.25)
  assert.equal(predecir72(modelo,13).valor,null)
  assert.equal(sugerir72(modelo,[13,14,4]),4)
  assert.equal(predecir72(JSON.parse(JSON.stringify(modelo)),4).valor,ley(4))
  for(const [x,y] of modelo.controles)
    assert.notEqual(actualizar72(modelo,x,y+1,{corregir:true}).transferencia,'validada')
  assert.notEqual(transferir72(origen,destino.slice(0,4)).transferencia,'validada')
  assert.notEqual(transferir72(actualizar72(origen,3,0),destino).transferencia,'validada')
})

test('ninguna continuación para ruido, extremos sin control y un origen ajeno',()=>{
  let semilla=39037
  const ruido=()=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return semilla-2**31}
  for(const n of [14,24,64,256]){
    const d=Array.from({length:n},(_,i)=>[i*7000-900000,ruido()])
    const o=inducir72(d)
    assert.equal(predecir72(o,311).valor,null)
    assert.equal(predecir72(transferir72(o,destino),4).valor,null)
    assert.notEqual(transferir72(o,destino).transferencia,'validada')
  }
})

test('dos alineaciones de observaciones exigen una pregunta que las separe',()=>{
  const ys=[11,74,-14,13,53,90,81,90,11,74,-14,13,53,55,81,16,231]
  const o=inducir72(ys.map((y,i)=>[i,y]))
  const m=transferir72(o,ys.slice(0,5).map((y,i)=>[i,2*y+7]))
  const p=predecir72(m,5)
  assert.equal(p.estado,'ambiguo')
  assert.equal(p.valor,null)
  assert.deepEqual(p.evidencia.map(e=>e.entradaOrigen),[5,13])
  assert.equal(sugerir72(m,[6,5]),5)
  for(const h of [0,8]){
    const resuelto=actualizar72(m,5,2*ys[5+h]+7)
    assert.equal(predecir72(resuelto,7).valor,2*ys[7+h]+7)
  }
})
