import test from 'node:test'
import assert from 'node:assert/strict'
import {taller52,validarTaller52} from '../app/taller52.mjs'
import {entrada37,registro37} from '../app/registro37.mjs'

const ejemplos=[[],[0],[1],[-2],[2,3],[3,-1],[-1,0,2],[1,2,3],[0,0]]
const reserva=[[4],[-3],[5,0],[-7,4],[-1,2,0],[2,-2,1,0]]
const pares=xs=>xs.map(x=>[x,x.reduce((h,t)=>2*h+3*t+1,2)])
const inventar=(xs=ejemplos)=>'/inventar52 '+JSON.stringify({ajuste:pares(xs)})
const validar=(xs=reserva)=>'/validar52 '+JSON.stringify(pares(xs))
const nuevo=()=>({topics:{paused:false},flujo35:{puntos:21}})
function sesion(p=nuevo()){
 const t=taller52(),q=s=>t.turno(s,p)
 return {t,p,q}
}

test('52 · separa dos recurrencias, congela la elegida y guarda solo la herramienta comprobada',()=>{
 const {p,t,q}=sesion()
 assert.equal(q('/inventar '+JSON.stringify(pares(ejemplos))),null)
 const primera=q('/inventar52 '+JSON.stringify(pares(ejemplos.slice(0,8))))
 assert.equal(primera.accion,'duda')
 assert.match(primera.texto,/\[0,0\].*11 o 12/)
 assert.equal(t.estado().pares,8)
 assert.equal(t.estado().sonda,1)
 assert.equal(p.inventos52,undefined)
 assert.equal(p.reserva37.usadas.length,9)
 assert.ok(registro37(p.reserva37).vista(entrada37([0,0])))
 assert.match(q(validar()).texto,/hipótesis fija/)
 const propuesta=q('/medir52 [[0,0],11]')
 assert.equal(propuesta.accion,'propuesta')
 assert.equal(propuesta.cambio,false)
 assert.match(propuesta.texto,/2 · h \+ 3 · x \+ 1/)
 assert.match(q(validar([[0,0],...reserva])).texto,/inéditos/)
 const resultado=q(validar())
 assert.equal(resultado.accion,'aprobada')
 assert.equal(resultado.cambio,true)
 assert.match(resultado.texto,/6\/6 controles inéditos\. Guardé R1/)
 assert.equal(t.estado().estado,'vacío')
 assert.deepEqual(p.flujo35,{puntos:21})
 assert.deepEqual(p.inventos52[0].ajuste,ejemplos.map(entrada37))
 assert.deepEqual(p.inventos52[0].control,reserva.map(entrada37))
 assert.deepEqual(Object.keys(p.inventos52[0]).sort(),['ajuste','control','programa','sello'])
 const restaurado=JSON.parse(JSON.stringify(p))
 validarTaller52(restaurado)
 const s=sesion(restaurado)
 assert.match(s.q('/formulas52').texto,/R1 .*6 controles/)
 assert.equal(s.q(validar()).accion,undefined)
 assert.match(s.q('/aplicar52 R1 [4,1,-2]').texto,/Resultado = 71$/)
 assert.equal(s.q('/aplicar52 R1 [4,1,-2]').cambio,false)
 assert.ok(registro37(restaurado.reserva37).vista(entrada37([4,1,-2])))
 assert.match(s.q(inventar()).texto,/guardada como R1/)
 assert.match(s.q(inventar(reserva)).texto,/reservados/)
 assert.equal(restaurado.inventos52.length,1)
})

test('52 · un control fallido no alimenta otra hipótesis ni vuelve a ser inédito al reiniciar',()=>{
 const {p,q}=sesion()
 q(inventar())
 const fallidos=pares(reserva)
 fallidos[3][1]++
 const r=q('/validar52 '+JSON.stringify(fallidos))
 assert.equal(r.accion,'refutada')
 assert.match(r.texto,/5\/6/)
 assert.equal(p.inventos52,undefined)
 const siguiente=sesion(structuredClone(p))
 const reg=registro37(siguiente.p.reserva37)
 assert.ok(reserva.every(x=>reg.refutada(entrada37(x))))
 assert.match(siguiente.q(inventar(reserva)).texto,/reservados/)
 assert.equal(siguiente.q(inventar()).accion,'propuesta')
 assert.match(siguiente.q(validar()).texto,/inéditos/)
 assert.equal(siguiente.p.inventos52,undefined)
})

test('52 · una sonda presentada conserva su huella incluso si se descarta el ensayo',()=>{
 const {p,q}=sesion()
 q(inventar(ejemplos.slice(0,-1)))
 assert.equal(q('/inventar52 borrar').accion,'descartar')
 const sig=sesion(structuredClone(p))
 const nuevos=[...ejemplos.slice(0,-1),[4,4]]
 assert.equal(sig.q(inventar(nuevos)).accion,'propuesta')
 assert.match(sig.q(validar([[0,0],...reserva])).texto,/inéditos/)
 assert.equal(sig.q(validar()).accion,'aprobada')
})

test('52 · controles de la edición 40 y del cuaderno no se filtran como ejemplos o consultas',()=>{
 const {p,q}=sesion()
 p.inventos40=[{control:[entrada37([1,2,3])]}]
 assert.match(q(inventar()).texto,/reservados/)
 delete p.inventos40
 p.cuaderno36={ideas:[{estudios:[{estado:'pendiente',control:[[123,0,0],[345,4]]}]}]}
 const d=q(inventar(ejemplos.slice(0,-1)))
 assert.equal(d.accion,'duda')
 assert.doesNotMatch(d.texto,/\[0,0\]/)
 assert.ok(!registro37(p.reserva37).vista(entrada37([0,0])))
 assert.match(q('/medir52 [[0,0],11]').texto,/reservados/)
 assert.equal(q('/medir52 [[4,4],47]').accion,'propuesta')
 assert.match(q(validar()).texto,/reservada/)
 p.cuaderno36.ideas=[]
 assert.equal(q(validar()).accion,'aprobada')
 p.cuaderno36.ideas=[{estudios:[{estado:'pendiente',control:[[55,999]]}]}]
 assert.match(q('/aplicar52 R1 [999]').texto,/reservada/)
 assert.equal(registro37(p.reserva37).vista(entrada37([999])),false)
})

test('52 · rechaza controles repetidos, datos contradictorios, desbordamiento e inyección de etiquetas',()=>{
 const {p,q,t}=sesion()
 assert.match(q('/inventar52 {"ajuste":[],"control":[]}').texto,/solo el ajuste/)
 assert.match(q('/inventar52 [{').texto,/JSON/)
 assert.match(q(inventar(ejemplos.slice(0,5))).texto,/6 a 48/)
 assert.match(q(inventar([...ejemplos,[0]])).texto,/repetida/)
 assert.match(q('/inventar52 '+JSON.stringify([...pares(ejemplos),[[0],999]])).texto,/contradictorios/)
 assert.match(q(inventar([...ejemplos,[1_000_001]])).texto,/1 000 000/)
 assert.match(q('/inventar52 '+JSON.stringify([...pares(ejemplos),[Array(65).fill(0),1]])).texto,/64/)
 assert.deepEqual(p,nuevo())
 q(inventar())
 const antes=structuredClone(p)
 assert.match(q(validar(reserva.slice(0,5))).texto,/6 a 32/)
 assert.match(q(validar([...reserva,[4]])).texto,/repetida/)
 assert.match(q('/validar52 '+JSON.stringify([...pares(reserva),[[88],'0']])).texto,/entero/)
 assert.match(q(validar([...reserva,[1]])).texto,/inéditos/)
 assert.deepEqual(p,antes)
 assert.equal(t.estado().estado,'propuesta')
 assert.equal(q(validar()).accion,'aprobada')
 assert.match(q('/aplicar52 R1 '+JSON.stringify(Array(64).fill(1))).texto,/seguros/)
 assert.match(q('/aplicar52 R2 [0]').texto,/formulas52/)
})

test('52 · rechaza perfiles manipulados y no registra datos al pausar o llenar las huellas',()=>{
 const {p,q}=sesion()
 p.topics.paused=true
 assert.match(q(inventar()).texto,/pausa/)
 assert.equal(p.reserva37,undefined)
 p.topics.paused=false
 q(inventar());q(validar())
 for(const editar of [
  s=>s.inventos52[0].programa.inicio++,
  s=>s.inventos52[0].programa.etiqueta='reservado',
  s=>s.inventos52[0].control.reverse(),
  s=>s.inventos52.push(s.inventos52[0]),
  s=>s.reserva37.usadas.shift(),
  s=>s.inventos52[0].extra='texto'
 ]){
  const mal=structuredClone(p);editar(mal)
  assert.throws(()=>validarTaller52(mal))
 }
 const lleno=nuevo()
 lleno.reserva37={usadas:Array.from({length:16384},(_,i)=>entrada37([i+987])),refutadas:[]}
 const antes=structuredClone(lleno)
 assert.match(sesion(lleno).q(inventar()).texto,/Historial completo/)
 assert.deepEqual(lleno,antes)
})
