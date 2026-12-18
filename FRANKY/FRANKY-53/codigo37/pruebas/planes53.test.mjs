import test from 'node:test'
import assert from 'node:assert/strict'
import {planes53} from '../app/planes53.mjs'
test('Plan · dos llamadas y un turno para desambiguar',()=>{
 const a=planes53(),t=a.turno
 t('Quiero llamar a Eva y también a Luis')
 assert.equal(t('Ya hice una de las llamadas').evento,'duda')
 assert.equal(a.estado().hechos,0)
 t('La segunda')
 assert.equal(a.estado().hechos,1)
 assert.match(t('¿Qué me queda por hacer?').texto,/Eva/)
 assert.doesNotMatch(t('¿Qué me queda por hacer?').texto,/Luis/)
})
test('Plan · un ciclo impide recomendar un comienzo y conserva el último orden viable',()=>{
 const a=planes53(),t=a.turno
 t('Para colgar el dibujo necesito poner la cinta')
 t('Para poner la cinta necesito comprar el rollo')
 const antes=t('/plan53').texto
 assert.equal(t('Para comprar el rollo necesito colgar el dibujo').evento,'conflicto')
 assert.equal(t('¿Por dónde empiezo?').evento,'conflicto')
 assert.equal(t('/plan53').texto,antes)
 t('/plan53 borrar')
 assert.equal(a.estado().pasos,0)
})
test('Plan · la pregunta al final del turno usa el paso recién completado',()=>{
 const t=planes53().turno
 t('Primero preparar el desayuno, luego recoger la mesa y al final lavar')
 assert.match(t('Ya preparé el desayuno. ¿Qué sigue?').texto,/recoger/)
 assert.match(t('¿Qué va justo antes de lavar?').texto,/recoger/)
 assert.match(t('¿Qué hice?').texto,/desayuno/)
})
test('Plan · declarar una aspiración no debe suplantar la conversación de propósito',()=>{
 const a=planes53()
 for(const s of ['Mi meta es ser el Rey del Mundo','Pensemos juntos en el barco','Me frena el peso','Mi objetivo es ser Rey de los Piratas','Si ganamos, primero voy a cantar y después a bailar','Según X, primero cantar y luego bailar'])assert.equal(a.turno(s),null,s)
 assert.equal(a.estado().pasos,0)
})
test('Plan · volver al obstáculo sin mezclar el objetivo con la carencia',()=>{
 const t=planes53().turno
 t('Estoy intentando coser una bandera')
 t('Me falta un hilo rojo')
 assert.match(t('¿Qué estoy intentando hacer?').texto,/coser/)
 assert.match(t('¿Qué me falta?').texto,/hilo rojo/)
 assert.doesNotMatch(t('¿Qué me falta?').texto,/coser/)
 t('Ya resolví el problema')
 assert.doesNotMatch(t('/plan53').texto,/hilo rojo/)
})
test('Plan · separa el desplazamiento físico de los datos de contacto',()=>{
 const t=planes53().turno
 t('Primero ir al museo y luego caminar')
 t('En vez de ir al museo voy a ir al correo')
 assert.match(t('/plan53').texto,/ir al correo/)
 for(const v of ['Cambia caminar por ir al correo ana@ejemplo.test','Cambia caminar por mi secreto','Cambia caminar por el teléfono 123456789'])t(v)
 assert.doesNotMatch(t('/plan53').texto,/ejemplo|secreto|123456789/)
})
test('Plan · el límite nuevo permite cinco acciones y protege los ocho vínculos de identidad',()=>{
 const a=planes53(),t=a.turno
 for(const paso of ['remar','saltar','escribir','cocinar','pintar','nadar','caminar'])t('Para descansar necesito '+paso)
 assert.equal(a.estado().pasos,8)
 const antes=t('/plan53').texto
 t('Para descansar necesito comer')
 assert.equal(t('/plan53').texto,antes)
})
test('Plan · distingue un cambio de objetivo de un obstáculo nuevo',()=>{
 const t=planes53().turno
 t('Quiero tomar el bus, pero no tengo dinero')
 t('Mi meta es hacer pan')
 assert.doesNotMatch(t('/plan53').texto,/dinero/)
 t('No tengo levadura')
 assert.match(t('¿Qué me falta?').texto,/levadura/)
})
test('Plan · un día exclusivo contradice una cita sin alterar el compromiso aceptado',()=>{
 const t=planes53().turno
 t('Tengo que recoger las piezas el martes, sin falta')
 const plan=t('/plan53').texto
 assert.equal(t('Solo puedo recoger las piezas el jueves').evento,'conflicto')
 assert.match(t('¿Cuadra el horario?').texto,/martes.*jueves/)
 assert.equal(plan,t('/plan53').texto)
})
test('Plan · la única acción que queda puede identificarse aunque no hubiera orden',()=>{
 const t=planes53().turno
 t('Quiero escribir una nota y visitar a Luis')
 assert.match(t('Ya visité a Luis').texto,/escribir una nota/)
})
