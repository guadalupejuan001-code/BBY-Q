import {test} from 'node:test'
import assert from 'node:assert/strict'
import {razonarVida59 as resolver,ampliacionVida59} from '../app/razonarVida59.mjs'

function caso(q,re,anterior=null){
 const r=resolver(q,anterior)
 assert.ok(r?.respuesta,q)
 assert.match(r.respuesta,re,q+' → '+r.respuesta)
 assert.ok(r.datos.length&&r.metodo&&r.tema&&new URL(r.fuente).protocol==='https:')
 assert.doesNotMatch(r.respuesta,/undefined|NaN|Infinity/)
 return r
}
function valor(q,n){
 const r=caso(q,/./)
 assert.ok(Math.abs(r.valor-n)<=1e-10*Math.max(1,Math.abs(n)),q+' → '+r.respuesta)
}

test('Explicaciones por rasgos y límites de los conceptos añadidos',()=>{
 for(const f of ampliacionVida59){
  assert.ok(f.id&&f.nombre&&f.alias.length&&f.conexiones.length>=2&&f.ejemplo&&f.limite)
 }
 caso('¿Qué animal vertebrado amamanta a sus crías y produce leche?',/mamíferos/)
 caso('Veo cloroplastos y una pared de celulosa. ¿Qué tipo de célula tengo?',/célula vegetal/)
 caso('¿Qué barrera celular controla el intercambio de sustancias?',/membrana plasmática/)
 caso('¿Qué tejido transporta agua y minerales a las hojas?',/xilema/)
 caso('¿Qué tejido lleva azúcares al tallo?',/floema/)
})

test('Conserva el contexto celular y diferencia respiración y fotosíntesis',()=>{
 const q='¿En qué orgánulo de las hojas ocurre la fotosíntesis?'
 caso(q,/cloroplasto/)
 caso('¿Y durante la respiración con oxígeno dónde se produce ATP en esa misma célula?',/mitocondria/,{q})
 assert.equal(resolver('¿Y si el martes llueve?',{q}),null)
})

test('Infiere la relación entre especies por el efecto observado',()=>{
 caso('En esta relación, una especie obtiene refugio sin afectar a la segunda. ¿Qué interacción es?',/comensalismo/)
 caso('Cuando ambas especies se benefician, ¿qué relación existe?',/mutualismo/)
 caso('¿Qué proceso favorece un rasgo heredable si confiere mayor éxito reproductivo?',/selección natural/)
 caso('En esta población, pocos individuos sobrevivieron por azar. ¿Qué mecanismo evolutivo es?',/deriva genética.*cuello de botella/)
 caso('Dos órganos de origen diferente cumplen la misma función. ¿Cómo se clasifican?',/estructuras análogas/)
 caso('¿Qué son dos estructuras de origen común aunque tengan funciones diferentes?',/estructuras homólogas/)
})
test('El nivel de organización se ajusta al conjunto descrito',()=>{
 const q='En un humedal estudio individuos de una sola especie. ¿Qué nivel ecológico es?'
 caso(q,/población biológica/)
 const q2=q+' ¿Y si agrego las poblaciones de distintas especies?'
 caso(q2,/comunidad biológica/)
 caso(q2+' ¿Y al sumar los factores abióticos y sus interacciones?',/ecosistema/)
})

test('Ordena consumidores y respeta la dirección de alimentación',()=>{
 const q='La hierba alimenta al grillo y el grillo al sapo. ¿Qué tipo de consumidor es el sapo?'
 caso(q,/consumidor secundario/)
 caso('Si una garza se come a ese sapo, ¿qué tipo de consumidora es la garza?',/consumidora terciaria/,{q})
 caso('En la cadena trigo → ratón → búho, ¿qué nivel trófico tiene el búho?',/nivel trófico 3/)
})

test('Compone porcentajes por enlace con cifras nuevas',()=>{
 for(const tasa of [5,12,25,40]){
  for(const n of [1,2,3,5]){
   valor('Una cadena recibe 7300 J y se transfiere el '+tasa+' % por nivel. ¿Cuánta energía queda después de '+n+' transferencias?',7300*(tasa/100)**n)
  }
 }
 valor('Las plantas tienen 5000 kJ. Se transfiere un 20 % por nivel. ¿Cuántos kJ recibe el búho si come ratones que comen plantas?',200)
 valor('En una cadena de 850 kcal se pierde el 80 % por nivel. ¿Cuántas kcal recibe el consumidor secundario?',34)
 assert.equal(resolver('La cadena comienza con 560 J. ¿Cuántos recibe el consumidor secundario?'),null)
})
test('Explica la formación de rocas y el depósito de sedimentos',()=>{
 caso('La lava se enfría al salir a la superficie. ¿Qué roca se forma?',/ígnea/)
 caso('Una roca cambia por calor en estado sólido. ¿Qué clase de roca queda?',/metamórfica/)
 caso('¿Qué proceso compacta sedimentos y forma una roca?',/sedimentaria/)
 caso('¿Cómo se llama la acumulación de arena en el fondo de un lago?',/sedimentación/)
 caso('¿Cómo se denomina el hundimiento de una placa bajo otra placa?',/subducción/)
})
test('Distingue ciclos lunares y estaciones astronómicas',()=>{
 caso('¿Cómo vemos las fases de la Luna?',/refleja luz solar.*mitad iluminada/)
 const q='¿Qué estación inicia con el solsticio de junio en Melbourne?'
 caso(q,/invierno austral/)
 caso('¿Y qué estación comienza en esa misma ciudad con el solsticio de diciembre?',/verano austral.*inclinación/,{q})
 caso('En Madrid, ¿qué estación inicia en el equinoccio de marzo?',/primavera boreal/)
})
test('Suma el tiempo de viaje al reloj y contempla medianoche',()=>{
 caso('Un tren a 70 km/h recorre 175 km. Si salió a las 22:45, ¿a qué hora llega?',/01:15 del día siguiente/)
 caso('Si una moto parte a las 2 de la tarde y recorre 90 km a 30 km/h, ¿a qué hora llega?',/17:00/)
 caso('Un corredor sale a las 08:12 y recorre 800 m a 4 m/s. ¿A qué hora llega?',/08:15:20/)
})
test('Tiempo de propagación y conversión de distancias según el modelo local',()=>{
 valor('La luz viaja a 299 000 km/s. ¿Cuántos segundos tarda en ir y volver a un espejo a 897 000 km?',6)
 valor('A 250000 km/s, ¿cuántos segundos tarda la luz en recorrer 750000 km?',3)
 valor('Si un año luz equivale a 9 461 000 000 000 km, ¿cuántos km son 3 años luz?',28383000000000)
 valor('A 28 383 000 000 000 km, usando 9 461 000 000 000 km por año luz, ¿a cuántos años luz está?',3)
})
test('Balance directo, inverso y conversión de unidades de superficie',()=>{
 valor('Una colonia con 56 nutrias. Llegaron 14 y emigraron 9. ¿Cuántas quedan?',61)
 valor('En el parque al final había 53 ciervos. Murieron 9 y nacieron 5. ¿Cuántos había al inicio?',57)
 valor('Había 79 garzas en una reserva y llegaron 2. No hubo nacimientos ni muertes. ¿Cuántas quedan?',81)
 valor('Con 14 liebres por km² en una zona de 200 hectáreas, ¿cuántas liebres hay?',28)
 valor('Una zona tiene 80 venados a 5 venados por km². ¿Qué área ocupa en hectáreas?',1600)
 valor('Hay 48 conejos en 400 hectáreas. Si 1 km² equivale a 100 hectáreas, ¿cuál es la densidad por km²?',12)
})
test('No responde por coincidencias débiles ni suplanta el diálogo',()=>{
 for(const q of [null,12,'','¿Cómo se define evolución?','¿Qué hora es?', '¿Cuál es la temperatura de la ciudad?', '¿Cómo se estudian los animales?', '¿Cuántos son 5 más 7?', 'Traduce qué es el tejido de las hojas que conduce agua y sales.', 'La nave sale a las 15:00. ¿A qué hora llega?', '¿Qué estación empieza en el solsticio de diciembre?'])assert.equal(resolver(q),null,String(q))
})
