import assert from 'node:assert/strict'
import {test} from 'node:test'
import {crearAprendiz73} from '../../../codigo37/app/aprendiz73.mjs'
import {experimento73,calcular73,curso73} from '../../../codigo37/app/cursoEntrenado73.mjs'
import {verificar73} from '../../../codigo37/app/contratos73.mjs'
import {plan72} from '../../../codigo37/app/planes72.mjs'
import {inducir72,predecir72} from '../../../codigo37/app/induccion72.mjs'

test('No aprende dos respuestas opuestas para un mismo experimento',()=>{
 const r=experimento73({datos:[[0,0],[1,1],[0,1]],consulta:[1]})
 assert.equal(r.valor,null);assert.equal(r.estado,'contradiccion');assert.deepEqual(r.repetir,[0])
})
test('Una réplica indicada separa dos hipótesis, seguida de una intervención',()=>{
 const datos=[[0,0,0],[1,1,1]],q=experimento73({datos,consulta:[0,1]})
 assert.equal(q.estado,'ambiguo');assert.equal(q.valor,null);assert.notEqual(q.repetir[0],q.repetir[1])
 const r=experimento73({datos:[...datos,[...q.repetir,q.repetir[1]]],consulta:[0,1],hacer:[-2]})
 assert.equal(r.valor,1);assert.equal(r.alterno,0)
 assert.throws(()=>experimento73({datos,consulta:[0,1],hacer:[2,-2]}))
})
test('El orden de los campos no altera una trayectoria de 64 dimensiones',()=>{
 const origen=Array.from({length:64},(_,i)=>i-20),velocidad=origen.map(x=>10-x)
 const salida=calcular73('trayectoria',{velocidad,tiempo:7,origen})
 assert.deepEqual(salida.valor,origen.map(x=>70-6*x))
 assert.throws(()=>calcular73('trayectoria',[origen,[1],1]))
 assert.throws(()=>calcular73('trayectoria',[origen,velocidad,-1]))
 assert.throws(()=>calcular73('indice',[3,2,3]))
 assert.throws(()=>calcular73('tension',{corriente:4,tiempo:2}))
 assert.throws(()=>calcular73('constructor',[]))
 assert.equal(calcular73('prisma',[1000000,1000000,1000000]).valor,null)
})
test('Usar una regla aprendida entre dos objetivos, rechazar desacuerdos y conservar procedencia',()=>{
 const pasos=[{id:'%recorrido',usa:['v','t'],da:'d'},{id:'%trabajo',usa:['f','d'],da:'e'}]
 const p={datos:{t:7,v:4,f:2},pasos,meta:'e'}
 const q=plan72({},null,p)
 assert.equal(q.valor,56);assert.equal(q.prueba.length,2);assert.equal(q.prueba[1].evidencia.unidad,'J')
 p.pasos.push({id:'%energia',usa:['v','t'],da:'e'})
 assert.equal(plan72({},null,p).estado,'pendiente')
})
test('Comprobar una propuesta ajena o el resultado histórico de una habilidad',()=>{
 assert.equal(verificar73('VI-08',{entrada:[13,3,2]}).valor,41)
 assert.equal(verificar73('VI-08',{entrada:[13,3,2],salida:42}).estado,'salida atípica')
 assert.equal(verificar73('VI-08',{entrada:[13,3]}).estado,'entrada atípica')
 assert.throws(()=>verificar73('xxx',{entrada:[]}))
})
test('Los comandos de inferencia funcionan en un perfil limpio sin escribir',()=>{
 const p={},motor=crearAprendiz73(p,()=>assert.fail('escritura inesperada'))
 const q=s=>JSON.parse(motor.turno(s))
 assert.equal(q('/calcula73 poblacion [41,15,9]').valor,47)
 assert.equal(q('/calcula73 indice [4,9,1]').valor,37)
 assert.equal(q('/calcula73 atomos [28,6]').valor,168)
 assert.equal(q('/recomienda73 derivada del polinomio').id,'V-07')
 const t=q('/problema73 Un motor de 125 W funciona durante 8 segundos. ¿Cuánta energía usa?')
 assert.equal(t.valor,1000);assert.equal(t.unidad,'J')
 assert.equal(q('/verifica73 VI-08 {"entrada":[10,5,2]}').valor,52)
 assert.match(motor.turno('/calcula73 trabajo [1,2]',true),/pausa/)
 assert.equal(q('/evidencia73'),null)
 assert.deepEqual(p,{})
})
test('El curso no incluye mecanismos rechazados, ni observaciones de ajuste guardadas',()=>{
 const temas=curso73()
 assert.equal(temas.length,43)
 for(const {tema} of temas){
  const t=curso73(tema)
  assert(!Object.hasOwn(t,'filas'))
  if(t.tipo!=='vector')assert(t.reglas.length&&t.control>0)
 }
 assert.throws(()=>curso73('alarma'))
})
test('El modelo de series reconstruido desde JSON conserva evidencia, sin ejecutar atributos añadidos',()=>{
 const f=x=>3*Math.abs(x)*((x%7+7)%7)-5*x+4
 const pares=Array.from({length:52},(_,i)=>{const x=(i*47)%1411-600;return [x,f(x)]})
 const m=inducir72(pares)
 const copia=JSON.parse(JSON.stringify(m))
 copia.reglas=[{formula:'se ignora'}]
 assert.equal(predecir72(copia,1283).valor,f(1283))
})
