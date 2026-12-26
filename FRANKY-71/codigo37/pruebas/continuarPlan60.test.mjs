import test from 'node:test'
import assert from 'node:assert/strict'
import {continuarPlan60 as seguir} from '../app/continuarPlan60.mjs'

test('retoma una secuencia después de una pregunta ajena',()=>{
 const h=Object.freeze(['Primero tengo que doblar la manta, después la ato y al final la meto a la maleta.', '¿Qué es una nube?'])
 assert.match(seguir('¿Qué va entre doblar y guardar la manta?',h),/la ato/)
 assert.equal(seguir('¿Qué va entre doblar y guardar la almohada?',h),null)
})
test('resuelve dependencias y descuenta únicamente posesiones confirmadas',()=>{
 const h=['Para entregar la maqueta necesito armar el soporte y firmar la ficha.', 'Para armar el soporte primero tengo que cortar el cartón.']
 const r=seguir('¿Qué tareas puedo comenzar en paralelo?',h)
 assert.match(r,/firmar la ficha/)
 assert.match(r,/cortar el cartón/)
 assert.doesNotMatch(r,/armar el soporte/)
 const u=['Para asistir a clase necesito una regla y mi libreta.', 'La regla ya la llevo conmigo.']
 assert.match(seguir('¿Qué material me falta?',u),/libreta/)
 assert.equal(seguir('¿Qué requisito me falta?',[u[0],'No sé si tengo mi regla.']),null)
})
test('distingue considerar alternativas de tomar una decisión',()=>{
 const h=['Pensé en comprar una bufanda o unos guantes.', 'Todavía no he elegido.']
 assert.match(seguir('¿Cuál elegí comprar?',h),/no decides/)
 assert.equal(seguir('¿Cuál elegí comprar?',[...h,'Al final elegí la bufanda.']),null)
 assert.equal(seguir('¿Cuál elegí estudiar?',h),null)
})
test('compara intervalos de un mismo día y distingue coincidencia y contigüidad',()=>{
 const a='Hoy tengo clase de 08:15 a 10:00.'
 assert.match(seguir('¿Hay conflicto?',[a,'Hoy tengo cita de 09:45 a 11:15.']),/15 minutos/)
 assert.match(seguir('¿Hay conflicto?',[a,'Hoy tengo cita de 10:00 a 11:15.']),/No se empalman/)
 assert.equal(seguir('¿Hay conflicto?',[a,'Mañana tengo cita de 09:30 a 11:15.']),null)
})
test('distingue límites estrictos e inclusivos',()=>{
 const q='¿Me alcanza el tiempo?',b='Lo más pronto que puedo llegar es a las 13:05.'
 assert.match(seguir(q,['Debo llegar antes de las 13:05.',b]),/No te alcanza/)
 assert.match(seguir(q,['Debo llegar a más tardar a las 13:05.',b]),/Sí se cumple/)
})
test('agrupa unidades y descuenta varias salidas, sin mezclar magnitudes',()=>{
 const a='Traje cinco cajas con nueve galletas en cada una.'
 const b='Vendí cuatro galletas y doné dos.'
 assert.match(seguir('¿Cuántas galletas me quedan?',[a,b]),/39/)
 assert.equal(seguir('¿Cuántas cajas me quedan?',[a,b]),null)
 assert.equal(seguir('¿Cuántas me quedan?',[a,'Vendí dos cajas.']),null)
})
test('aplica fracciones al saldo inmediatamente anterior',()=>{
 const a='Ahorré 600 euros y pagué 120 euros en el hotel.'
 assert.match(seguir('¿Cuánto me queda?',[a,'Después usé la mitad del resto.']),/quedan 240 euros/)
 assert.match(seguir('¿Cuánto me queda?',[a,'Después usé la tercera parte del resto.']),/quedan 320 euros/)
 assert.equal(seguir('¿Cuánto me queda?',[a,'Después usé la mitad del total inicial.']),null)
})
test('no responde fuera de dominio ni usa órdenes o contenido privado',()=>{
 const q='¿Cuál elegí?',u='Entre pan y café todavía no elijo.'
 for(const h of [[],['/reiniciar',u],['Esto es privado.',u],[null],null])assert.equal(seguir(q,h),null)
 assert.equal(seguir('¿Cómo se calcula el tiempo?',[u]),null)
})
test('la coincidencia de una palabra no basta para volver a una agenda',()=>{
 const agenda=['Hoy tengo clase de 08:15 a 10:00.', 'Hoy tengo cita de 09:45 a 11:15.']
 assert.equal(seguir('¿Por qué chocan las moléculas?',agenda),null)
 assert.equal(seguir('¿Qué es un conflicto?',agenda),null)
 const limite=['Debo llegar antes de las 16:30.', 'Lo más pronto que puedo llegar es a las 16:45.']
 assert.equal(seguir('¿Qué es el tiempo?',limite),null)
 assert.equal(seguir('¿Me alcanza para un helado?',limite),null)
})
