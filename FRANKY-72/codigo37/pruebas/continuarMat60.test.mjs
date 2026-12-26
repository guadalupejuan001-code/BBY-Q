import test from 'node:test'
import assert from 'node:assert/strict'
import {continuarMat60 as responder} from '../app/continuarMat60.mjs'

test('cambiar el lado elegido y respetar unidades aunque esté primero el menor',()=>{
 const h=['Un cartón rectangular de 8 cm por 23 cm. ¿Cuánto mide el perímetro?']
 assert.match(responder('¿Cuál sería el área si quito 20 mm del lado mayor?',h),/168 cm²/)
 assert.match(responder('¿Cuál sería el perímetro si alargo 1 cm el lado corto?',h),/64 cm/)
 assert.match(responder('¿Qué área tiene si reduzco 9 cm del lado corto?',h),/positiva/)
 assert.equal(responder('¿Qué área tiene si le quito 3 cm?',h),null)
 assert.equal(responder('¿Cuál es su área si quito 2 cm de cada lado largo?',h),null)
})
test('cambio de objetivo y conversión de radio tras otra materia',()=>{
 const h=['Un jardín circular tiene radio de 3 m, ¿qué área cubre?', '¿Qué son los alvéolos?']
 assert.match(responder('Volvamos al jardín. ¿Cuánto mide el borde en centímetros?',h),/600π cm/)
 assert.equal(responder('¿Cuánto mide el borde en centímetros?',h),null)
 assert.equal(responder('Regresemos al reloj. ¿Cuánto mide su orilla?',h),null)
})
test('progresión con origen narrado y posición en letras',()=>{
 const h=['Los códigos avanzan de nueve en nueve. El primero vale 13. ¿Cuál ocupa el quinto lugar?']
 assert.match(responder(h[0]),/posición 5 es 49/)
 assert.match(responder('¿Y en la posición doce?',h),/posición 12 es 112/)
 assert.equal(responder('¿Y en el puesto doce?', ['Las marcas aumentan de tres en cinco. La primera es 7.']),null)
})
test('cotejar razón y sumar tras una digresión',()=>{
 const h=['Guardo una progresión geométrica, 2, 8, 32 y 128. ¿Qué razón tiene?', '¿Qué es un átomo?']
 assert.match(responder('Retomemos la progresión. ¿Cuánto suman los primeros seis términos?',h),/2730/)
 assert.equal(responder('¿Qué relación hay entre átomos y moléculas?',h),null)
})
test('corrección por sustitución sin aumentar el denominador',()=>{
 const h=['Las ventas de la semana fueron 4, 6, 10 y 12. ¿Qué promedio dieron?']
 assert.match(responder('El primer dato era 8 en lugar de 4. ¿Nueva media?',h),/9 ventas/)
 assert.match(responder('Cambio 10 por 14. ¿Nueva media?',h),/9 ventas/)
 assert.match(responder('El último fue 1 en vez de 6. ¿Cuál es la media?',h),/no coincide/)
 assert.equal(responder('Añade 5 a la lista, ¿cuál es el promedio?',h),null)
})
test('polinomio, evaluación y valor de la derivada en un punto distinto',()=>{
 const h=['Sea g(x) = 2x³ − 4x + 7. ¿Cuánto vale en x = -3?']
 assert.match(responder(h[0]),/−35|-35/)
 assert.match(responder('¿Su derivada ahí?',h),/vale 50/)
 assert.match(responder('¿Y la derivada en x = 1?',h),/vale 2/)
 assert.equal(responder('¿Qué es una derivada?',h),null)
 assert.equal(responder('¿La derivada en ese punto?',[]),null)
})
test('diferencia de tasas y referencia para el cambio relativo',()=>{
 const h=['En julio fueron 12 de cada 40 y en agosto 9 de cada 60. ¿Cuál es el cambio en puntos porcentuales?']
 assert.match(responder(h[0]),/-15 puntos porcentuales/)
 assert.match(responder('¿El cambio relativo respecto a julio?',h),/-50 %/)
 assert.equal(responder('¿El cambio relativo respecto a agosto?',h),null)
 assert.match(responder('¿Cuánto creció en porcentaje?', ['El uso pasó de 0 % a 20 %.']),/dividir entre cero/)
})
test('dejar al motor principal sus problemas y conservar sus datos para otras áreas',()=>{
 assert.equal(responder('En un lote rectangular de 8 km por 6 km, ¿cuál es el área?'),null)
 assert.equal(responder('La sucesión aritmética comienza con 5, 9, 13. ¿Qué término sigue?'),null)
 assert.equal(responder('¿Cuánto suman los primeros nueve términos?',[]),null)
 assert.equal(responder('¿Cuánto mide el borde?',['Una taza de café está en la mesa.']),null)
})

test('no transferir los operandos a otra entidad ni confundir concepto con cálculo',()=>{
 const h=['La mesa circular tiene un radio de 6 cm. ¿Cuál es su área?']
 assert.equal(responder('¿Cuánto mide el borde de mi alfombra?',h),null)
 assert.equal(responder('¿Qué es una circunferencia?',h),null)
 assert.equal(responder('¿La derivada de g(x) en ese punto?', ['Sea f(x)=2x². ¿Cuánto vale en x = 5?']),null)
 assert.equal(responder('¿Cuál es el aumento en porcentaje?',['El precio aumenta 8% y luego 21%.']),null)
 assert.equal(responder('¿Qué término describe una célula?',['Los boletos avanzan de tres en tres. El primero es 4.']),null)
 assert.equal(responder('En varias rondas anoté 25, 29, 30 y 34 puntos. ¿Cuál es mi media de puntos por ronda?'),null)
})

test('el historial solo se consulta y los cálculos no se comparten entre hilos',()=>{
 const h=Object.freeze(['Los saltos de los atletas fueron 5, 7, 6 y 10. ¿Cuál es la media?'])
 assert.match(responder('El segundo fue 3 en vez de 7. ¿Cuál es la media?',h),/6 saltos/)
 assert.match(responder('El tercero fue 8 en vez de 7. ¿Cuál es la media?',h),/no coincide/)
 assert.equal(responder('El segundo fue 3 en vez de 7. ¿Cuál es la media?',[]),null)
})
