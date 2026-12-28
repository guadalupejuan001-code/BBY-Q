import test from 'node:test'
import assert from 'node:assert/strict'
import {eventoContextual73} from '../../../codigo37/app/seguirEventoContextual73.mjs'

function leer(datos,pregunta){
 const fs=Object.freeze(datos.split('. ').map((s,i)=>Object.freeze({s,i:i+1,j:1})))
 const r=eventoContextual73(pregunta,fs)
 assert.deepEqual(eventoContextual73(pregunta,fs),r)
 if(!r)return undefined
 assert.ok(r.evidencia.length)
 for(const p of r.evidencia){
  assert.equal(p.contenido,fs[p.turno-1].s)
  assert.equal(p.clausula,1)
  assert.ok(p.metodo)
 }
 if(r.valor===null){
  assert.equal(r.confianza,0)
  assert.match(r.texto,/¿.+\?$/)
  return r.estado
 }
 assert.equal(r.estado,'hipotesis')
 return r.valor
}

test('Conserva ambas cuentas y aplica el movimiento posterior al titular correcto',()=>{
 const datos='Tana tenía diez novelas. María tenía cuatro novelas. Tana le dio dos a María'
 assert.equal(leer(datos,'¿Cuántas novelas le quedan a María?'),'6')
 assert.equal(leer(datos,'¿Cuántas novelas le quedan a Tana?'),'8')
 assert.equal(leer(datos+'. Tana recibió tres más','¿Cuántas novelas le quedan a Tana?'),'11')
})
test('No trata un saldo imposible como una cantidad negativa',()=>{
 const p='¿Cuántas fichas me quedan?'
 for(let n=0;n<=12;n++){
  const datos='Tengo diez fichas. Regalé '+n
  assert.equal(leer(datos,p),n<=10?String(10-n):'contradiccion')
 }
 assert.equal(leer('Tengo trece fichas. Vendí dos fichas. Regalé varias',p),'desconocido')
 assert.equal(leer('Tengo trece fichas. Quim perdió tres fichas. Yo regalé dos',p),'11')
 assert.equal(leer('Tengo trece fichas. Compré dos gomas. Regalé cinco',p),undefined)
})
test('Una entrega cambia el portador, una entrega negada lo conserva',()=>{
 const p='¿Quién tiene el cuaderno?'
 const s='Eva tiene el cuaderno. Se lo presta a Luis'
 assert.equal(leer(s,p),'Luis')
 assert.equal(leer(s+'. Luis se lo devuelve a Eva',p),'Eva')
 assert.equal(leer(s+'. Luis no se lo devuelve a Eva',p),'Luis')
 assert.equal(leer(s+'. Luis se lo entrega a una persona',p),'desconocido')
 assert.equal(leer(s+'. Luis se lo entrega a Darío','¿Quién cree Eva que tiene el cuaderno?'),undefined)
 assert.equal(leer('Lea tiene el cuaderno. Lea tiene el libro. Se lo pasa a Nora',p),'desconocido')
})
test('Distingue conflicto de corrección',()=>{
 const p='¿Quién tiene el mapa?'
 const s='Ciro tiene el mapa. Pablo tiene el mapa'
 assert.equal(leer(s,p),'contradiccion')
 assert.equal(leer(s+'. Corrijo, Ciro tiene el mapa',p),'Ciro')
})
test('Propaga mudanzas de un contenedor y evita conservar destinos perdidos',()=>{
 const p='¿Dónde está la muñeca?'
 const s='La muñeca está en la bolsa. La bolsa está en el patio'
 assert.equal(leer(s+'. Lía movió la bolsa al garaje',p),'garaje')
 assert.equal(leer(s+'. Lía sacó la bolsa del patio',p),'desconocido')
 assert.equal(leer(s+'. Lía llevó la bolsa a otro sitio',p),'desconocido')
 assert.equal(leer('El armario está en el salón. La caja está en el dormitorio. Los intercambié','¿Dónde está la caja?'),'salón')
})
test('Una alternativa solo se descarta si hay evidencia de la eliminación',()=>{
 const p='¿Qué color tiene el lazo que me queda?'
 const s='Tengo dos lazos, uno azul y otro rojo'
 assert.equal(leer(s+'. Regalé el rojo',p),'azul')
 assert.equal(leer(s+'. Tiré el azul',p),'rojo')
 assert.equal(leer(s+'. Miré el azul',p),'desconocido')
 assert.equal(leer(s+'. No tiré el azul',p),'desconocido')
 const t='Esconden el aro en una de las dos bolsas. Una bolsa es roja y la otra es negra'
 const u='¿En qué bolsa está el aro?'
 assert.equal(leer(t+'. La negra está vacía',u),'roja')
 assert.equal(leer(t+'. La negra no está vacía',u),'desconocido')
 assert.equal(leer(t+'. La negra está vacía. La roja está vacía',u),'contradiccion')
})
test('Las ramas divergentes admiten un destino común tras un paso adicional',()=>{
 const a='Desde Tupi se viaja a Ayo o a Ara. De Ayo a Bir. De Ara a Bir'
 assert.equal(leer(a+'. Salgo de Tupi y viajo dos pasos','¿Adónde llego?'),'Bir')
 assert.equal(leer(a+'. Salgo de Tupi y viajo un paso','¿Adónde llego?'),'desconocido')
 assert.equal(leer(a+'. Salgo de Tupi y viajo tres pasos','¿Adónde llego?'),'desconocido')
 assert.equal(leer('De Rila a Gabo. De Gabo a Seti','Si salgo de Rila y avanzo dos tramos, ¿dónde termino?'),'Seti')
})
test('Cada paso consume una sola arista incluso en un ciclo',()=>{
 const datos='De Rael a Quin. De Quin a Cor. De Cor a Rael'
 for(let n=1;n<=18;n++){
  assert.equal(leer(datos+'. Parto de Rael y avanzo '+n+' pasos','¿Adónde llego?'),['Rael','Quin','Cor'][n%3])
 }
})
test('Comparación transitiva, subconjuntos, relaciones inconexas y ciclos',()=>{
 const p='¿Quién es más rápido?'
 const s='Zia es más rápida que Tom. Tom es más rápido que Mia'
 assert.equal(leer(s,p),'Zia')
 assert.equal(leer(s,'¿Quién es más rápido entre Tom y Mia?'),'Tom')
 assert.equal(leer(s+'. Leo es más rápido que Mia',p),'desconocido')
 assert.equal(leer(s+'. Mia es más rápida que Zia',p),'contradiccion')
 assert.equal(leer(s,'¿Cuál es el vehículo más rápido?'),undefined)
 assert.equal(leer('Dalia es más joven que Cira. Nina es menor que Dalia','¿Quién es la mayor?'),'Cira')
})
test('Identifica posiciones por exclusión sin convertir la enumeración en orden',()=>{
 const p='¿Quién lee en último lugar?'
 const s='Son tres: Jo, Luz y Mar. Jo lee primero'
 assert.equal(leer(s,p),'desconocido')
 assert.equal(leer(s+'. Luz lee segundo',p),'Mar')
 assert.equal(leer(s+'. Mar lee segundo',p),'Luz')
 assert.equal(leer(s+'. Mar lee primero',p),'contradiccion')
 assert.equal(leer(s+'. Mar lee segundo','¿Quién llega en último lugar en la carrera?'),undefined)
})
