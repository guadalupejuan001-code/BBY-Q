import test from 'node:test'
import assert from 'node:assert/strict'
import {recursosRelato72 as api} from '../codigo37/app/relato72.mjs'
import {medidas72} from '../codigo37/app/medidas72.mjs'

function consulta(...ss){
 const filas=ss.map((s,i)=>Object.freeze({i:i+1,j:1,s}))
 return q=>medidas72(filas,api.leer(q),api)
}
function duda(r,campo){
 assert.equal(r?.estado,'ambiguo')
 assert.equal(r.valor,null)
 assert.equal(r.confianza,0)
 assert.match(r.pregunta,campo)
 assert.ok(r.evidencia.length)
}

test('Los precios unitarios se aplican solo al producto y la divisa observados',()=>{
 for(const n of [0,1,2,17,130]){
  const a='Cada sobre cuesta 13 pesos.',b='Compré '+n+' sobres sin recargos.'
  for(const [s,t] of [[a,b],[b,a]]){
   const p=consulta(s,'El cielo está gris.',t)
   const r=p('¿Cuánto pagué?')
   assert.equal(r?.valor,n*13)
   assert.equal(r.texto,n*13+' pesos.')
   assert.deepEqual(r.evidencia.map(e=>e.turno),[1,3])
   assert.deepEqual(p('¿Cuánto pagué?'),r)
   assert.equal(p('¿Cuántos euros pagué?'),null)
  }
 }
 const p=consulta('Voy a adquirir varias copas.','Valen tres euros cada una.')
 duda(p('¿Cuánto gastaré?'),/Cuántas copas/)
 assert.equal(consulta('Pedí nueve bandejas.','Cuestan seis euros cada una.')('¿Cuánto costarán las nueve?')?.valor,54)
})
test('El saldo exige la misma unidad y respeta las cantidades indefinidas',()=>{
 const s='Al principio tenía cuarenta y dos figuritas.'
 const p=consulta(s,'Le he entregado doce de esas figuritas.','Recibí tres.')
 assert.equal(p('¿Cuántas me quedan?')?.valor,33)
 assert.equal(p('¿Cuántas figuritas conservo?')?.valor,33)
 assert.equal(consulta('Vendí siete.',s)('¿Cuántas figuritas tengo?')?.valor,35)
 duda(consulta(s,'He vendido algunas.')('¿Cuántas tengo?'),/figuritas vendiste/)
})
test('Las partes iguales distinguen el total y los participantes',()=>{
 for(const orden of [true,false]){
  const a='Éramos ocho.',b='Distribuimos cuatro docenas de tazas en partes iguales entre todos.'
  const p=orden?consulta(a,b):consulta(b,a)
  assert.equal(p('¿Cuántas me correspondieron?')?.valor,6)
 }
 const s='Preparamos 63 bocadillos.'
 assert.equal(consulta(s,'Los dividimos por igual entre nueve personas.')('¿Cuántos bocadillos recibe cada uno?')?.valor,7)
 duda(consulta(s,'Los dividimos por igual.')('¿Cuántos me tocan?'),/cuántas personas/)
 duda(consulta('Repartimos por igual entre 12 personas.')('¿Cuántas piezas recibe cada una?'),/piezas/)
})
test('La referencia de calendario puede llegar después del desplazamiento',()=>{
 const a='La marcha comienza el martes.'
 const b='La cena es tres días antes del inicio.'
 for(const [s,t] of [[a,b],[b,a]]){
  const p=consulta(s,t)
  assert.equal(p('¿Qué día es la cena?')?.valor,'sábado')
  assert.equal(p('¿Qué día es el almuerzo?'),null)
 }
 duda(consulta(b)('¿Qué día es la cena?'),/empieza/)
})
test('Convierte ambos sentidos de un intervalo y conserva las fuentes originales',()=>{
 const a='Son cuarenta y cinco minutos de viaje.'
 const b='Salimos a las once y media de la noche y no hay descansos.'
 const r=consulta(a,b)('¿A qué hora llegamos?')
 assert.equal(r?.valor,'0:15')
 assert.deepEqual(r.evidencia.map(e=>e.contenido),[a,b])
 const c='Llegamos a las 0:15.'
 assert.equal(consulta(a,c)('¿A qué hora salimos?')?.valor,'23:30')
 duda(consulta(c)('¿A qué hora salimos?'),/dura/)
 duda(consulta(a)('¿A qué hora llegamos?'),/empieza/)
})
test('El número anterior no se convierte en actual por una mención retrospectiva',()=>{
 const a='Uso el casillero número ciento tres desde ayer.'
 const b='Antes usaba el setenta y ocho.'
 for(const [s,t] of [[a,b],[b,a]]){
  const p=consulta(s,t)
  assert.equal(p('¿Qué casillero uso ahora?')?.valor,103)
  assert.equal(p('¿Qué casillero usaba antes?')?.valor,78)
 }
 duda(consulta('Mi asiento era el número 92.','Hoy me dieron otro asiento.')('¿Qué número tengo ahora?'),/número/)
})
test('Se abstiene ante operaciones ajenas, sujetos incompatibles, dudas o medidas inválidas',()=>{
 for(const [s,t,q] of [
  ['Tengo 8 lápices.','Regalé 3 botellas.','¿Cuántos lápices tengo?'],
  ['Tengo 8 lápices.','Marcos entregó cuatro.','¿Cuántos me quedan?'],
  ['Ana tenía 8 lápices.','Regalé cuatro.','¿Cuántos me quedan?'],
  ['Tengo 8 lápices.','No perdí tres.','¿Cuántos me quedan?'],
  ['Tengo 8 lápices.','Regalé nueve.','¿Cuántos me quedan?'],
  ['Tengo 8 lápices.','Regalé tres.','¿Cuántos lápices me quedan por comprar?'],
  ['Tengo 8 lápices.','Regalé tres.','¿Cuántas cajas me quedan?'],
  ['Tengo 8 lápices.','Regalé tres.','¿Cuántos tiene Paula?'],
  ['Tengo 8 lápices.','Regalé tres.','¿Cuántos tenía antes?'],
  ['Las rosas valen cinco euros cada una.','Compré tres lirios.','¿Cuánto pagué?'],
  ['Cada rosa cuesta 8 euros.','Compré tres lirios.','¿Cuánto pagué?'],
  ['Cada rosa cuesta 8 euros.','Compré tres rosas.','¿Cuánto pagué por el taxi?'],
  ['Cada rosa cuesta 8 euros.','Compré tres rosas con descuento.','¿Cuánto pagué?'],
  ['Cada rosa cuesta 8 euros.','Compré 9007199254740991 rosas.','¿Cuánto pagué?'],
  ['Cada rosa vale cinco fichas.','Compré seis rosas.','¿Cuánto pagué?'],
  ['Cada sobre contiene seis piezas.','Tengo cinco sobres.','¿Cuántas piezas tengo?'],
  ['Tengo diez mapas.','Repartí entre cinco personas.','¿Cuántos recibe cada una?'],
  ['Tengo diez mapas.','Dividí por igual entre tres personas.','¿Cuántos recibe cada una?'],
  ['Tengo diez mapas.','Dividí por igual entre cero personas.','¿Cuántos recibe cada una?'],
  ['La cena empieza a las 20:00.','La película dura media hora.','¿A qué hora acaba la cena?'],
  ['Raúl empieza a las 13:00.','Tarda veinte minutos.','¿A qué hora acaba Rosa?'],
  ['Empezó a las 10:11.','Quizá dure tres horas.','¿A qué hora acaba?'],
  ['Empezó a las 10:90.','Dura tres horas.','¿A qué hora acaba?'],
  ['El paseo comienza el martes.','La cena es dos días antes del inicio.','¿Qué día empieza el paseo?'],
  ['Mi asiento era el número 10.','Ahora uso la mesa número 42.','¿Qué asiento uso ahora?']
 ])assert.equal(consulta(s,t)(q),null,s+t+q)
})
