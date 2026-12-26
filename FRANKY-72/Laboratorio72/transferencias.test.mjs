// Controles públicos de desarrollo. No leen los corpus de evaluación.
import test from 'node:test'
import assert from 'node:assert/strict'
import {inducir72,predecir72,sugerir72,actualizar72,transferir72,componer72} from '../codigo37/app/induccion72.mjs'

const serie=(f,a=-7,b=10)=>Array.from({length:b-a+1},(_,i)=>[i+a,f(i+a)])
const pares=(xs,f)=>xs.map(x=>[x,f(x)])
const f=x=>x*x+5*x-5
const origen=inducir72(serie(f))
const valor=(m,x)=>predecir72(m,x).valor

function provisional(m,x,y,tope){
  assert.equal(m.estado,'insuficiente')
  assert.equal(m.transferencia,'insuficiente')
  assert.deepEqual(m.controles,[])
  assert.ok(m.reglas.every(r=>r.provisional&&!r.seleccionada))
  const p=predecir72(m,x)
  assert.equal(p.estado,'hipotesis')
  assert.equal(p.valor,y)
  assert.ok(p.confianza>0&&p.confianza<=tope)
  assert.ok(p.pregunta&&!p.pregunta.endsWith('= '+x+'?'))
  assert.match(p.motivo,/provisional/)
  return p
}

test('una coincidencia da una identidad condicional sin promoverla a origen',()=>{
  const m=transferir72(origen,[[1,f(1)],[1,f(1)]])
  const p=provisional(m,4,f(4),0.12)
  assert.equal(p.evidencia[0].supuesto,'identidad')
  assert.equal(valor(transferir72(m,[[2,f(2)]]),4),null)
  assert.equal(predecir72(m,1).estado,'conocido')
  assert.equal(sugerir72(m,[-6,1,2]),2) // f(-6)=f(1)
  assert.ok(predecir72(m,40).confianza<p.confianza)
  const cadena=componer72(m,inducir72(serie(x=>2*x+1)))
  assert.equal(valor(cadena,4),2*f(4)+1)
  assert.ok(predecir72(cadena,4).confianza<=p.confianza)
})

test('un desplazamiento sin réplica y un ajuste afín sin control sólo se muestran',()=>{
  const uno=transferir72(origen,[[1,12]])
  const p=predecir72(uno,4)
  assert.equal(p.valor,null)
  assert.equal(p.evidencia[0].supuesto,'traslación')
  const dos=actualizar72(uno,2,28)
  const q=predecir72(dos,4)
  assert.equal(q.valor,null)
  assert.ok(q.pregunta)
  assert.equal(q.evidencia[0].supuesto,'cambio afín')
  assert.equal(q.evidencia[0].pronostico,2*f(4)+10)
  assert.equal(dos.transferencia,'insuficiente')
  assert.deepEqual(dos.controles,[])
  const tres=actualizar72(dos,3,2*f(3)+10)
  assert.equal(tres.transferencia,'validada')
  assert.equal(valor(tres,4),2*f(4)+10)
})

test('dos diferencias iguales permiten trasladar y contrastar la recta local',()=>{
  for(const k of [0,-17,21]){
    const g=x=>f(x)+k
    const m=transferir72(origen,pares([2,1],g))
    const p=provisional(m,4,g(4),0.24)
    assert.deepEqual(p.evidencia.map(e=>e.pronostico),[g(4),25+k])
    const x=sugerir72(m,[3,1,2])
    assert.equal(x,3)
    const refutado=actualizar72(m,x,17+k)
    assert.equal(refutado.transferencia,'refutada')
    assert.equal(valor(refutado,4),25+k)
    const conflicto=actualizar72(refutado,x,g(x))
    assert.equal(predecir72(conflicto,4).estado,'contradiccion')
    const corregido=actualizar72(conflicto,x,g(x),{corregir:true})
    assert.equal(corregido.transferencia,'validada')
    assert.equal(valor(corregido,4),g(4))
    const copia=JSON.parse(JSON.stringify(m))
    copia.reglas[0].p=[0,0,42,1]
    assert.deepEqual(predecir72(copia,4),p)
  }
})

test('evita transferir ante un origen débil, constantes, ceros, fases ausentes o anomalías',()=>{
  for(const [datos,anclas,x] of [
    [serie(x=>2*x+5,0,2),[[1,7]],5],
    [serie(()=>7),[[1,7]],5],
    [serie(x=>3*x),[[0,0]],5],
    [serie(f),pares([-6,1],f),5],
    [pares([0,2,4,6,8],f),pares([2,4],f),5],
    [serie(x=>f(x)+(x===0?1:0)),pares([1,2],f),5],
    [serie(f),[],5]
  ]){
    const m=transferir72(inducir72(datos),anclas)
    assert.equal(m.transferencia,'insuficiente')
    assert.equal(valor(m,x),null)
    assert.ok(predecir72(m,x).pregunta)
  }
})

test('si una regla local exacta discrepa, pide un control aunque se haya calibrado la escala',()=>{
  const g=x=>[11,13,15,42][(x%4+4)%4]
  const m=transferir72(inducir72(serie(g)),pares([0,1,2],g))
  const p=predecir72(m,3)
  assert.equal(p.estado,'ambiguo')
  assert.equal(p.valor,null)
  assert.deepEqual(p.evidencia.map(e=>e.pronostico),[42,17])
  assert.ok(p.pregunta)
  assert.equal(valor(actualizar72(m,3,g(3)),7),g(7))
})

test('los controles de diferencias por fase y por tramo quedan fuera del ajuste',()=>{
  const cubica=x=>x**3+5*x-5
  const o=inducir72(serie(cubica))
  for(const [tipo,delta] of [['ciclo',x=>[9,7,3][(x%3+3)%3]],['tramos',x=>x<0?2*x+4:10-3*x]]){
    const g=x=>cubica(x)+delta(x)
    const datos=serie(g),m=transferir72(o,datos)
    assert.equal(m.transferencia,'validada')
    assert.equal(m.reglas[0].diferencia.tipo,tipo)
    assert.equal(m.reglas[0].diferencia.soporte,datos.length-2)
    assert.deepEqual(m.controles,[datos[0],datos.at(-1)])
    for(const x of [-15,20])assert.equal(valor(m,x),g(x))
    for(const [x,y] of m.controles){
      const roto=actualizar72(m,x,y+9,{corregir:true})
      assert.equal(roto.transferencia,'refutada')
    }
    assert.deepEqual(transferir72(o,datos.reverse()),m)
  }
})
