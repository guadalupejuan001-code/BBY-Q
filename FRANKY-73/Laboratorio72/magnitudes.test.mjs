import test from 'node:test'
import assert from 'node:assert/strict'
import {recursosRelato72 as api} from '../codigo37/app/relato72.mjs'
import {magnitudes72} from '../codigo37/app/magnitudes72.mjs'

function consulta(...ss){
 const filas=ss.map((s,i)=>Object.freeze({s,i:i+1,j:1}))
 return q=>magnitudes72(filas,api.leer(q),api)
}
test('Compone duraciones, cruza medianoche y conserva solo las fuentes pertinentes',()=>{
 const p=consulta('Empecé a las 23:55.','Llueve.','Dura treinta y seis minutos.')
 const r=p('¿A qué hora termino?')
 assert.equal(r.valor,'0:31')
 assert.deepEqual(r.evidencia.map(x=>x.turno),[1,3])
 assert.deepEqual(p('¿A qué hora termino?'),r)
 assert.equal(consulta('Llegamos a las 10:10.','El viaje dura una hora y media.')('¿A qué hora salimos?').valor,'8:40')
 assert.equal(consulta('Empezó a las 12:57 y terminó a las 14:03.')('¿Cuántos minutos transcurrieron?').valor,66)
})
test('Compara horarios vinculando el desplazamiento a un solo sujeto',()=>{
 const a='El tren sale a las 7:55 y el barco a las 8:10.'
 for(const [s,t] of [['tren','barco'],['barco','tren']]){
  assert.equal(consulta(a,'El '+s+' lleva veinte minutos de retraso.')('¿Cuál sale primero?').valor,t)
 }
 for(const s of ['El tren lleva quince minutos de retraso.','Hay veinte minutos de retraso.'])
  assert.equal(consulta(a,s)('¿Cuál sale primero?'),null)
})
test('Los cambios de fecha y el día de referencia son relaciones independientes',()=>{
 const a='El examen era el domingo.'
 assert.equal(consulta(a,'Lo han adelantado tres días.')('¿Qué día será?').valor,'jueves')
 assert.equal(consulta(a,'Lo pasan al día siguiente.')('¿Qué día será?').valor,'lunes')
 assert.equal(consulta('Ayer fue sábado.','Mañana viajo.')('¿Qué día será?').valor,'lunes')
 assert.equal(consulta('Hoy es viernes.')('¿Qué día será pasado mañana?').valor,'domingo')
})
test('Gastos con unidad omitida y medios de pago diferentes',()=>{
 for(const [medio,n] of [['en efectivo',24],['con tarjeta',31]]){
  const p=consulta('Llevo cuarenta euros.','Gasté nueve.','Pagué siete '+medio+'.')
  assert.equal(p('¿Cuánto efectivo me queda?').valor,n)
 }
 assert.equal(consulta('Llevo dos billetes de veinte euros.','Pagué seis.')('¿Cuánto efectivo me queda?').valor,34)
 assert.equal(consulta('Compré 13 libros.','He regalado 5 y he guardado el resto.')('¿Cuántos libros guardé?').valor,8)
 assert.equal(consulta('Me llevé 27 cuadernos.','Mandé 12 a casa.','Sin contar los enviados,')('¿Cuántos me quedan?').valor,15)
})
test('Divide con participantes e igualdad explícitos, o calcula el residuo de un lote',()=>{
 const p=consulta('La entrada colectiva costó 84 euros.','Éramos siete y pagamos por igual.')
 assert.equal(p('¿Cuánto aporté?').valor,12)
 assert.equal(consulta('Por cada cinco tabas dan una ficha.','Llegué con 23 tabas y las cambié.')('¿Cuántas tabas sobran?').valor,3)
})
test('Rechaza datos insuficientes, unidades distintas, negaciones, dudas y desbordes',()=>{
 for(const [s,t,q] of [
  ['Tengo 8 lápices.','Regalé 3 botellas.','¿Cuántos lápices tengo?'],
  ['Compré 9 sellos.','Mario entregó cuatro.','¿Cuántos sellos tengo?'],
  ['Tengo 20 euros con tarjeta.','Pagué cinco.','¿Cuánto efectivo me queda?'],
  ['Tengo nueve sellos.','Regalé cuatro.','¿Cuánto dinero me queda?'],
  ['Leo empezó a las 10:15.','Tardó 42 minutos.','¿A qué hora acabó Paula?'],
  ['Tengo nueve euros.','No gasté cuatro.','¿Cuánto efectivo me queda?'],
  ['Tengo nueve euros.','Gasté diez.','¿Cuánto efectivo me queda?'],
  ['Tengo nueve euros.','Gasté dos dólares.','¿Cuánto efectivo me queda?'],
  ['Compré nueve cuencos.','Regalé varios.','¿Cuántos cuencos tengo?'],
  ['La ronda costó 30 euros.','Somos cinco.','¿Cuánto puse?'],
  ['Costó 10 euros.','Éramos tres y pagamos por igual.','¿Cuánto pagué?'],
  ['Empezó a las 25:31.','Dura media hora.','¿A qué hora acaba?'],
  ['Empezó a las 9:99.','Dura 20 minutos.','¿A qué hora acaba?'],
  ['El ensayo es el lunes.','Quizá lo adelanten un día.','¿Qué día será?']
 ])assert.equal(consulta(s,t)(q),null,s+t)
})
