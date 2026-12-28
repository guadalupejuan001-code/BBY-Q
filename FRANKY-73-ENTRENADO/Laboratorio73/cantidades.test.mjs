import test from 'node:test'
import assert from 'node:assert/strict'
import {crearRelato72,recursosRelato72 as api} from '../codigo37/app/relato72.mjs'
import {cantidades73} from '../codigo37/app/cantidades73.mjs'

function leer(...datos){
 const filas=Object.freeze(datos.map((s,i)=>Object.freeze({s,i:i+1,j:1})))
 return pregunta=>{
  const q=Object.freeze(api.leer(pregunta).map(Object.freeze))
  const r=cantidades73(filas,q,api)
  assert.deepEqual(cantidades73(filas,q,api),r)
  if(!r)return null
  assert.ok(Object.isFrozen(r)&&Object.isFrozen(r.evidencia))
  assert.ok(r.evidencia.length)
  for(const e of r.evidencia){
   assert.equal(e.contenido,datos[e.turno-1])
   assert.equal(e.clausula,1)
   assert.ok(e.metodo)
  }
  if(r.valor===null){
   assert.equal(r.confianza,0)
   assert.ok(r.pregunta.endsWith('?'))
  }
  return r
 }
}

test('Cruza las unidades de capacidad solo en un contexto de ocupación',()=>{
 const a='El albergue tiene veintidós plazas.'
 const q='¿Cuántas plazas hay disponibles?'
 for(const n of [0,12,22])assert.equal(leer(a,'Reservaron '+n+' plazas.')(q)?.valor,22-n)
 assert.match(leer(a,'Reservaron varias plazas.')(q).pregunta,/reservado/u)
 assert.equal(leer(a,'Vendieron 8 refrescos.')(q),null)
 assert.equal(leer(a,'Reservaron 28 plazas.')(q),null)
})
test('Precio unitario, cantidad y producto deben ser compatibles',()=>{
 const a='Necesito dos docenas de pulseras.'
 const b='Cada pulsera vale cinco pesos.'
 const q='¿Cuánto debo abonar?'
 for(const datos of [[a,b],[b,a]])assert.equal(leer(...datos)(q)?.valor,120)
 assert.match(leer(a)(q).pregunta,/precio.*pulsera/u)
 assert.equal(leer(a,b)('¿Cuántos euros pago?'),null)
 assert.equal(leer(a,'Cada collar vale tres pesos.')(q),null)
 assert.equal(leer(a,b)('¿Cuánto pagué por el hotel?'),null)
 assert.equal(leer(a,b,'Hay un recargo.')(q),null)
})
test('Distingue los lados de una figura de dos medidas del mismo eje',()=>{
 const a='El cartel rectangular mide 15 centímetros de ancho.'
 const q='¿Cuál es el área del cartel?'
 assert.equal(leer(a,'Mide dos centímetros de largo.')(q)?.valor,30)
 assert.equal(leer(a,'Tiene 9 metros de largo.')(q),null)
 assert.equal(leer(a,'Tiene 10 centímetros de ancho.')(q),null)
 assert.match(leer(a)(q).pregunta,/largo/u)
 assert.equal(leer('El panel rectangular mide 8 por 11 metros.')(q),null)
 assert.equal(leer('El cartel rectangular mide 8 por 11 metros.')(q)?.valor,88)
})
test('Escala una cantidad con su base y conserva el producto solicitado',()=>{
 const a='Para tres personas uso 48 gramos de harina.'
 const q='¿Cuántos gramos de harina necesito?'
 assert.equal(leer(a,'Somos nueve.')(q)?.valor,144)
 assert.equal(leer(a,'Quiero el doble de porciones.')(q)?.valor,96)
 assert.match(leer(a,'Ahora somos más.')(q).pregunta,/personas/u)
 assert.equal(leer(a,'Somos nueve.')('¿Cuántos gramos de azúcar necesito?'),null)
 assert.equal(leer(a,'Somos nueve.')('¿Cuántos litros necesito?'),null)
})
test('Según la consulta, las existencias se suman al inventario o reducen la compra',()=>{
 const p=leer('Tengo cuatro paquetes.','Cada paquete contiene once postales.','Ya tengo dos postales.')
 assert.equal(p('¿Cuántas postales tengo en total?')?.valor,46)
 const q=leer('Somos doce personas.','Cada una necesita cuatro postales.','Ya tengo siete postales.')
 assert.equal(q('¿Cuántas postales faltan?')?.valor,41)
})
test('Resuelve cadenas de canje en orden de unidades, con división exacta',()=>{
 const a='Se cambian dos anillas por una perla.'
 const b='Se cambian cinco perlas por un diamante.'
 const q='¿Cuántos diamantes recibo?'
 for(const orden of [[a,b],[b,a]]){
  const r=leer(...orden,'Tengo cuarenta anillas.')(q)
  assert.equal(r?.valor,4)
  assert.deepEqual(r.evidencia.map(x=>x.turno),[1,2,3])
  assert.equal(leer(...orden,'Tengo 31 anillas.')(q),null)
 }
})
test('Aplica la dirección de una diferencia y evita elegir entre dos antecedentes',()=>{
 const a='Inés tiene 28 años.'
 const q='¿Cuántos años tiene Abel?'
 for(const [palabra,n] of [['mayor',32],['menor',24]]){
  const b='Abel es cuatro años '+palabra+' que ella.'
  assert.equal(leer(a,b)(q)?.valor,n)
  assert.equal(leer(a,'Mara tiene 34 años.',b)(q),null)
 }
})
test('Un trayecto y un margen se componen con signo, incluso al cruzar medianoche',()=>{
 const a='El concierto comienza a las 00:20.'
 const b='El viaje dura media hora.'
 const q='¿Cuándo debo salir?'
 const r=leer(b,'Hace frío.',a,'Llegaré diez minutos antes.')(q)
 assert.equal(r?.valor,'23:40')
 assert.deepEqual(r.evidencia.map(x=>x.turno),[1,3,4])
 assert.match(leer(a)('¿Cuándo acaba?').pregunta,/dura/u)
 assert.equal(leer(a,'El concurso dura dos horas.')('¿Cuándo acaba?'),null)
 assert.equal(leer('El concierto empieza a las 20:82.',b)(q),null)
})
test('No calcula a partir de premisas dudosas, negativas o de precisión insuficiente',()=>{
 for(const s of ['Tengo casi cuatro rollos.','No tengo cuatro rollos.','Tengo 2,4 rollos.','Tengo 9007199254740991 rollos.']){
  assert.equal(leer(s,'Cada rollo equivale a diez metros.')('¿Cuántos metros tengo?'),null)
 }
 assert.equal(leer(...Array(25).fill('Tenemos dos botones.'))('¿Cuántos hay?'),null)
})

test('El hilo permite completar una medida y al reiniciar descarta la anterior',()=>{
 const m=crearRelato72()
 const q='¿Qué superficie ocupa?'
 m.turno('La lona rectangular mide 14 metros de ancho.')
 assert.match(m.turno(q).pregunta,/largo/u)
 m.turno('La longitud es de 23 metros.')
 assert.equal(m.turno(q)?.valor,322)
 m.borrar()
 assert.equal(m.turno(q),null)
})
