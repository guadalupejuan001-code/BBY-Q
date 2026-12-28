import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearAprendiz73,validar73} from '../codigo37/app/aprendiz73.mjs'
import {inducir73,sondear73,inferir73} from '../codigo37/app/programas73.mjs'
import {resolver73} from '../codigo37/app/biblioteca73.mjs'
import {simular73} from '../codigo37/app/causas73.mjs'
import {plan72} from '../codigo37/app/planes72.mjs'
import {perfilFlujo35} from '../codigo37/app/flujo35.mjs'
const aprender=(p={})=>crearAprendiz73(p,()=>{})
const captura=[[1,4,7,11],[2,5,3,13],[3,4,5,17],[5,-2,3,-7],[-2,6,1,-11]]
const control=[[1,2,3,5],[10,2,5,25],[2,4,-8,0]]
const compuesta=[[2,5,1,4,44],[3,-5,2,6,-78],[8,4,3,9,315],[-2,-5,-3,7,49],[5,7,2,3,111]]
test('Un programa contrastado se puede transferir y revocar',()=>{
 const p={},a=aprender(p)
 a.turno('/ejemplos73 medio '+JSON.stringify(captura))
 a.turno('/control73 medio '+JSON.stringify(control))
 a.turno('/ejemplos73 total '+JSON.stringify(compuesta))
 const x=[50,8,11,5]
 assert.equal(resolver73(p,'total',x).valor,2055)
 assert.deepEqual(resolver73(p,'total',x).evidencia.origenes,['medio'])
 const frio=aprender()
 frio.turno('/ejemplos73 total '+JSON.stringify(compuesta))
 assert.equal(JSON.parse(frio.turno('/deduce73 total [50,8,11,5]')).valor,null)
 const plan={datos:{a:50,b:8,c:11,d:5},pasos:[{id:'@total',usa:['a','b','c','d'],da:'t'}],meta:'t'}
 assert.equal(plan72(p,null,plan).valor,2055)
 a.turno('/ejemplos73 medio [[2,5,3,15]]')
 assert.equal(resolver73(p,'total',x).valor,null)
 a.turno('/rectifica73 medio [[2,5,3,13]]')
 assert.equal(resolver73(p,'total',x).valor,2055)
 a.turno('/borrar73 medio confirmar')
 assert.equal(resolver73(p,'total',x).valor,null)
})
test('Un control incorrecto invalida la regla y el ajuste permanece sin etiquetas de control',()=>{
 const p={},a=aprender(p)
 a.turno('/ejemplos73 ley [[3,6,9],[2,8,10],[4,7,11]]')
 assert.throws(()=>a.turno('/control73 ley [[3,6,9]]'))
 a.turno('/control73 ley [[4,6,9]]')
 assert.equal(resolver73(p,'ley',[8,7]).estado,'refutada')
 assert.equal(p.memoria73.tareas[0].ajuste.length,3)
})
test('Se piden datos que separan hipótesis sin volver a preguntar por lo observado',()=>{
 const m=inducir73([[1,1,2],[2,2,4],[7,7,14]])
 assert.equal(inferir73(m,[2,3]).valor,null)
 assert.deepEqual(sondear73(m,[[1,1],[7,7],[1,2],[90,90]]).x,[1,2])
 assert.equal(inferir73(inducir73([[2,2,0],[3,3,0]]),[9,1]).valor,null)
 assert.equal(inducir73([[0,1],[0,4]]).estado,'contradiccion')
})
test('El laboratorio aplica una intervención sin borrar datos ni decidir a partir de ciclos',()=>{
 const x={n:5,reglas:[[4,1,-2],[4,3],[5,4]],hechos:[1,-2,-3],intervenciones:[2]}
 const r=simular73(x)
 assert.deepEqual(r.base,[1,0,0,1,1])
 assert.deepEqual(r.alterna,[1,1,0,0,0])
 assert.deepEqual(simular73({...x,hechos:[1,-3]}).base,[1,-1,0,-1,-1])
 assert.equal(simular73({...x,hechos:[1,-1]}).base[0],2)
 assert.throws(()=>simular73({...x,reglas:[[4,5],[5,4]]}))
})
test('Las reglas lingüísticas exigen anclas, variables y concordancia de referentes',()=>{
 const p={},a=aprender(p)
 a.turno('/esquema73 par [["¿A sigue a B y A?","B manda A"],["¿C sigue a D y C?","D manda C"]]')
 assert.equal(aprender(JSON.parse(JSON.stringify(p))).turno('¿Mar sigue a Sol y Mar?'),'Sol manda Mar')
 assert.equal(a.turno('¿Mar sigue a Sol y Eva?'),null)
 assert.equal(a.turno('¿Mar sigue a Sol y Mar?',true),null)
 assert.throws(()=>a.turno('/esquema73 repetido [["A","B"],["A","B"]]'))
 assert.throws(()=>a.turno('/esquema73 literal [["¿Qué es X?","Y"],["¿Qué es Q?","Y"]]'))
})
test('Una sesión abierta se interrumpe al pausar o al limpiar el hilo',()=>{
 for(const q of ['/nuevo','/pausa','/fin73','no guardes esto']){
  const p={},a=aprender(p)
  a.turno('/captura73 h VI-08')
  a.turno(q)
  a.observar('/usa VI-08 [2,3,4]','unit:VI-08 · lectura\nResultado · 10')
  assert.equal(p.memoria73,undefined)
 }
})
test('Se rechazan etiquetas falsas por forma, entradas fuera de límites y escrituras fallidas',()=>{
 const p={},a=crearAprendiz73(p,()=>{throw Error('falló')})
 assert.throws(()=>a.turno('/ejemplos73 x [[1,3],[2,4]]'),/falló/)
 assert.equal(p.memoria73,undefined)
 assert.throws(()=>validar73({version:8}))
 for(const s of ['[[2,3],[4,5,6]]','[[2,"3"]]','[[1000001,9]]','[]'])assert.throws(()=>a.turno('/ejemplos73 x '+s))
})
test('Los controles repetidos no producen nuevas recompensas',()=>{
 const p={flujo35:perfilFlujo35()},a=aprender(p)
 const f=[[1,4,5],[3,8,11],[-4,-9,-13],[11,-10,1],[1,0,1],[2,4,6],[3,11,14],[1,2,3],[7,9,16]]
 const s=JSON.stringify(f)
 a.turno('/practica73 tarea '+s)
 assert.equal(p.flujo35.logros,1)
 assert.throws(()=>a.turno('/practica73 otra '+s))
 ;[f[0],f[1]]=[f[1],f[0]]
 a.turno('/practica73 otra '+JSON.stringify(f))
 assert.equal(p.flujo35.logros,1)
})
test('La investigación conserva sólo los datos elegidos y no vuelve a preguntar por ellos',()=>{
 const p={},a=aprender(p)
 a.turno('/ejemplos73 valor [[4,4,8],[6,6,12]]')
 const r=JSON.parse(a.turno('/investiga73 valor [[1,5,6],[10,10,20],[8,5,13],[8,7,15],[4,8,12]]'))
 assert.equal(r.historial[0].resultado,'abstencion')
 assert.equal(r.historial[0].metodo,'separar')
 assert.equal(p.memoria73.tareas[0].ajuste.length,r.historial.length+2)
 assert.equal(resolver73(p,'valor',[8,90]).valor,98)
})
