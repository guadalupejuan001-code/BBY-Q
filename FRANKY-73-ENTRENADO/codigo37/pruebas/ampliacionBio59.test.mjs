import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverAdicionalBio59 as resolver} from '../app/ampliacionBio59.mjs'

function caso(q,re,anterior){
 const r=resolver(q,anterior?{q:anterior}:null)
 assert.ok(r?.respuesta,q)
 assert.match(r.respuesta,re)
 assert.ok(r.tema&&r.metodo&&r.datos.length&&new URL(r.fuente).protocol==='https:')
 return r
}

test('Infiere por varias pistas del mundo vivo',()=>{
 caso('¿A qué grupo pertenece un artrópodo con tres pares de patas y antenas?',/insecto/)
 caso('¿Qué organismos descomponen los restos vegetales que caen al suelo?',/descomponedores.*nutrientes/)
 caso('¿Qué relación tienen el polen y la producción de semillas en las flores?',/estigma.*fecundación.*semilla/)
 caso('¿Por qué una planta crece curvada hacia la luz?',/fototropismo positivo/)
 caso('¿Cuál es la relación entre fotosíntesis, oxígeno y respiración de las plantas?',/consumen oxígeno/)
})
test('En una cadena cambia el signo de la respuesta al variar la presión de depredación',()=>{
 const q='¿Quién come a quién en la cadena hojas, orugas y pájaros?'
 caso(q,/orugas.*hojas/)
 caso('Si desaparecen los pájaros, ¿qué pasaría con las orugas?',/aumentar.*disminuye/,q)
 caso('Si aumentan los pájaros, ¿qué pasaría con las orugas?',/disminuir.*aumenta/,q)
})
test('Probabilidades teóricas con dominancia completa, sin imponer un símbolo fijo',()=>{
 const q='En un modelo mendeliano, al comparar Tt con tt, ¿qué probabilidad tiene el rasgo recesivo?'
 assert.equal(caso(q,/50 %/).valor,50)
 assert.equal(caso('Si ambos progenitores son Tt, ¿qué probabilidad tiene el rasgo recesivo?',/25 %/,q).valor,25)
 assert.equal(caso('Modelo mendeliano de Aa y Aa. ¿Qué porcentaje corresponde al rasgo dominante?',/75 %/).valor,75)
})
test('Convierte unidades de mapas con escalas nuevas',()=>{
 for(const x of [1,2,8,9,12]){
  const r=caso('En un mapa a escala 1:50000 dos puntos distan '+x+' cm. ¿Cuántos km representan?',/km/)
  assert.equal(r.valor,x/2)
 }
 assert.equal(caso('La escala de un plano es 1 a 250. ¿Cuántos metros representa un tramo de 16 milímetros?',/metros| m\./).valor,4)
})
test('Retoma la distancia de un turno previo solo si hay una relación multiplicativa',()=>{
 const q='Una estrella está a 46 años luz. ¿Cuánto tarda su luz?'
 assert.equal(caso(q,/46 años/).valor,46)
 for(const [factor,v] of [['doble',92],['mitad',23],['cuádruple',184]]){
  const r=caso('A una distancia igual '+(factor==='mitad'?'a la ':'al ')+factor+', ¿cuántos años tarda la luz?',/años/,q)
  assert.equal(r.valor,v)
 }
})
test('Identifica qué se mide después de una modificación del estudio',()=>{
 caso('Se observa cuántos peces entran por minuto. ¿Cuál es la variable dependiente?',/cantidad de peces/)
 caso('Se registra cuántos segundos permanecen visibles. ¿Qué variable de respuesta es?',/tiempo de permanencia.*segundos/)
})
test('Relaciona una observación con su mecanismo físico',()=>{
 caso('¿Por qué se desplaza la sombra de un poste a lo largo del día?',/rotación de la Tierra/)
 caso('¿Cómo se puede ver la Luna por la mañana?',/horizonte.*refleja/)
 caso('Si la sombra de la Tierra cubre completamente la Luna, ¿qué eclipse observamos?',/eclipse lunar total/)
 caso('¿Por qué hay verano e invierno opuestos en diciembre en los dos hemisferios?',/hemisferio sur recibe luz solar más directa/)
 caso('¿Qué relación existe entre los terremotos y las placas que convergen en la costa?',/subducción.*esfuerzo.*ondas/)
})
test('Evita asignar números o causas sin datos suficientes',()=>{
 for(const q of [null,'','¿Qué es una célula?', '¿Cuánto mide la escala de un mapa?', '¿Qué es un vertebrado?',
  '¿Cuál es la probabilidad de un rasgo recesivo?', 'Traduce por qué se mueve la sombra durante el día',
  '¿Cuántos años tardaría la luz al doble de distancia?', '¿Cómo se observa el cielo?'])assert.equal(resolver(q),null)
})
