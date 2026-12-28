import test from 'node:test'
import assert from 'node:assert/strict'
import {indices72,evaluarIndice72,unirIndices72} from '../codigo37/app/indices72.mjs'
import {inducir72,predecir72,transferir72} from '../codigo37/app/induccion72.mjs'

const mod=(x,m)=>x-m*Math.floor(x/m)
const q=(x,d)=>Math.floor(x/d)
const T=[26,-71,-53,10,19,162,44,-6,612,15,36,-23,88],U=[-1,38,23,-1,7,13,114]
const xs=Array.from({length:91},(_,i)=>i-53).filter(x=>mod(x,5)!==3||mod(x,4)!==1)
const pares=(f,entradas=xs)=>entradas.map(x=>[x,f(x)])
const base=x=>T[mod(q(x,5)-3*mod(x,5),T.length)]
const inclinada=x=>base(x)-17*q(x,5)
const superpuesta=x=>T[mod(x-2*(-1)**q(x,4)*mod(x,5),T.length)]+U[mod(x,U.length)]

test('recupera tablas con direcciones compuestas, tendencia y efectos superpuestos',()=>{
  for(const f of [
    inclinada,superpuesta,
    x=>T[mod(q(x,7)+4*mod(x,5),T.length)],
    x=>T[mod(q(x,4)+2*(-1)**q(x,7),T.length)]+U[mod(x,U.length)]
  ]){
    const d=pares(f),reglas=indices72(d)
    assert.ok(reglas.length>0)
    for(const r of JSON.parse(JSON.stringify(reglas))){
      assert.equal(r.tipo,'indice')
      assert.deepEqual(r.controles,[d[0],d.at(-1)])
      const h=r.periodoAfin
      for(const x of [-93617,-315,-22,0,73,318,23152]){
        assert.equal(evaluarIndice72(r,x),f(x))
        assert.equal(evaluarIndice72(r,x+h)-f(x),f(h)-f(0))
      }
    }
  }
})

test('una alteración en un control o en una ecuación interior invalida la hipótesis',()=>{
  const d=pares(superpuesta)
  for(const i of [0,15,d.length-1]){
    const modificado=d.map(([x,y],j)=>[x,y+Number(i===j)])
    assert.deepEqual(indices72(modificado),[])
  }
  assert.deepEqual(indices72(d.slice(0,23)),[])
  // La segunda tabla carece de una fase completa en la muestra.
  assert.deepEqual(indices72(d.filter(([x])=>mod(x,U.length)!==4)),[])
})

test('comprueba la divisibilidad y los límites antes de emitir una predicción',()=>{
  const [fraccion]=indices72(pares(x=>base(x)+x/2,xs.map(x=>2*x)))
  assert.equal(evaluarIndice72(fraccion,130),base(130)+65)
  assert.equal(evaluarIndice72(fraccion,131),null)
  const [grande]=indices72(pares(x=>base(x)-8_000_000*q(x,5)))
  assert.equal(evaluarIndice72(grande,1_000_000),null)
  assert.equal(evaluarIndice72(grande,2.5),null)
})

test('la inducción pública conserva la cautela y reconstruye la tabla desde los pares',()=>{
  const modelo=inducir72(pares(superpuesta))
  assert.ok(Object.isFrozen(modelo.reglas[0].tabla))
  const copia=JSON.parse(JSON.stringify(modelo))
  copia.reglas[0].tabla.fill(0)
  const p=predecir72(copia,-235)
  assert.equal(p.valor,superpuesta(-235))
  assert.ok(p.confianza>0&&p.confianza<=0.35)
  assert.ok(p.pregunta)
})

const bloques=x=>T[mod(q(x,5),T.length)]-13*q(x,5)
const origen=pares(bloques,Array.from({length:60},(_,x)=>x))
const traslado=x=>bloques(x-9)
const destino=fases=>pares(traslado,[1,2,4,5,8,10,11,12].map((k,i)=>5*(91+k)+9+fases[i]))

test('una tabla incompleta requiere celdas observadas en destino y controles por bloques',()=>{
  const d=destino([0,4,3,2,4,1,3,0])
  const o=inducir72(origen)
  assert.equal(o.estado,'insuficiente')
  const t=transferir72(o,d)
  assert.equal(t.transferencia,'validada')
  assert.deepEqual(t.controles,[d[2],d[5]])
  for(const x of [-1219,72,177,830,9127])assert.equal(predecir72(t,x).valor,traslado(x))
  for(const i of [2,5]){
    const roto=d.map(([x,y],j)=>[x,y+Number(i===j)])
    assert.deepEqual(unirIndices72(origen,roto),[])
  }
  // La única observación de la clase ausente se encuentra en un control.
  const sinCelda=d.slice()
  sinCelda.splice(5,3,...pares(traslado,[5*103+9,5*104+9,5*105+9]))
  assert.deepEqual(unirIndices72(origen,sinCelda),[])
})

test('con una sola posición por bloque conserva desfases rivales ante una nueva fase',()=>{
  const d=destino(Array(8).fill(2))
  const reglas=unirIndices72(origen,d)
  assert.ok(reglas.length>1)
  assert.ok(reglas.every(r=>d.every(([x,y])=>evaluarIndice72(r,x)===y)))
  const t=transferir72(inducir72(origen),d)
  assert.equal(predecir72(t,503).estado,'ambiguo')
  assert.equal(predecir72(t,501).valor,traslado(501))
})
