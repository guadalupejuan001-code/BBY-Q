import test from 'node:test'
import assert from 'node:assert/strict'
import { conceptosEcologia59 as fichas, resolverEcologia59 as resolver } from '../app/ecologia59.mjs'

function caso(q){
 const r=resolver(q)
 assert.ok(r?.respuesta,q+' → '+JSON.stringify(r))
 assert.ok(r.metodo&&r.datos?.length&&r.datos.every(x=>typeof x==='string'))
 assert.ok(fichas.some(f=>f.nombre===r.tema))
 assert.equal(new URL(r.fuente).protocol,'https:')
 assert.doesNotMatch(r.respuesta,/undefined|Infinity|NaN/)
 return r
}
function valor(q,n,unidad){
 const r=caso(q)
 assert.ok(Math.abs(r.valor-n)<1e-12,q+' → '+r.valor+' ≠ '+n)
 if(unidad)assert.equal(r.unidad,unidad,q)
 return r
}
function duda(q){
 const r=resolver(q)
 assert.ok(r?.duda&&!r.respuesta&&r.valor===undefined,q+' → '+JSON.stringify(r))
}

test('Fichas completas de ecología y conexiones con distintas ciencias',()=>{
 assert.ok(fichas.length>=25&&fichas.length<=35)
 assert.equal(new Set(fichas.map(f=>f.id)).size,fichas.length)
 assert.equal(new Set(fichas.map(f=>f.nombre)).size,fichas.length)
 for(const f of fichas){
  assert.equal(f.area,'biologia')
  assert.match(f.id,/^eco-[a-z]+$/)
  assert.ok(f.alias.length>=2&&f.conexiones.length>=2)
  assert.ok(!f.conexiones.includes(f.nombre))
  assert.ok([f.explicacion,f.ejemplo,f.limite].every(s=>s.length>25))
  assert.equal(new URL(f.fuente).protocol,'https:')
 }
 const temas=fichas.flatMap(f=>f.conexiones)
 for(const x of ['logaritmo','probabilidad','calor','Ion','pH','Solubilidad','fotosíntesis','eutrofización'])assert.ok(temas.includes(x),x)
})

test('La riqueza cuenta solo especies observadas',()=>{
 valor('¿Cuál es la riqueza de especies con recuentos [3, 0, 2]?',2,'especies')
 valor('Calcula la riqueza específica [0, 0, 0]',0)
 valor('Calcula la riqueza de especies [0, 0, 8]',1,'especie')
 valor('En una isla hay cuatro zorros, tres conejos y un venado. ¿Cuál es la riqueza de especies?',3)
 valor('Calcula la riqueza si tengo tres girasoles y dos margaritas.',2)
 valor('Calcula la riqueza de especies. Hay 7 individuos de la especie A, 5 individuos de la especie B y 1 individuo de la especie C.',3)
})

test('Shannon admite recuentos de animales y plantas, incluyendo ceros',()=>{
 valor('Calcula Shannon para 4 conejos, 5 zorros y 1 ciervo',0.9433483923290392,'nats')
 valor('Calcula el índice de Shannon con 10 robles, 5 álamos y 5 pinos.',1.0397207708399179)
 valor('Shannon [1, 0, 1, 0]',Math.log(2))
 valor('Calcula el índice de Shannon de [8]',0)
 valor('Shannon [2,2] en base 2',1,'bit')
 valor('Calcula Shannon en base 10 para [2, 2]',Math.log10(2))
 duda('Calcula Shannon en base 7 para [2, 1]')
})

test('La diversidad de Simpson explicita la convención y sus variantes',()=>{
 const r=valor('Calcula el índice de Simpson para [3, 1].',0.375,'adimensional')
 assert.match(r.respuesta,/con reposición/)
 valor('Calcula la dominancia de Simpson para [3, 1]',0.625)
 valor('Calcula el inverso de Simpson para [3, 1]',1.6,'especies efectivas')
 valor('¿Cuál es el valor del índice de Simpson si hay 6 individuos de una especie y 4 de otra?',0.48)
 valor('¿Cuál es el índice de Simpson con pinos: 10, robles: 20, abetos: 30?',22/36)
 duda('Calcula Simpson sin reposición para [20, 10]')
})

test('Equidad de Pielou y proporciones por etiqueta',()=>{
 valor('Calcula la equidad de Pielou de [10,10,10]',1)
 valor('Calcula el índice de Pielou para [3, 1]',0.8112781244591328)
 const r=caso('Pielou [10,0,0]')
 assert.equal(r.valor,undefined)
 assert.match(r.respuesta,/indefinido/)
 valor('¿Cuál es la abundancia relativa de robles si hay 4 pinos, 6 robles y 0 abetos?',60,'%')
 valor('Calcula la abundancia relativa de la especie A. A: 2, B: 3, C: 5.',20)
 assert.match(caso('¿Cuál es la especie más abundante en la parcela con 8 lobos y 12 ciervos?').respuesta,/Mayor abundancia en ciervo/)
 duda('¿Cuál es la abundancia relativa de las encinas si tengo [6,8,7]?')
})

test('Compara riqueza y reparto por separado aunque las conclusiones difieran',()=>{
 const r=caso('Compara la biodiversidad de A [5, 5] y B [9, 1]')
 assert.match(r.respuesta,/Empate en riqueza/)
 assert.match(r.respuesta,/A tiene mayor Shannon/)
 assert.match(r.respuesta,/A tiene mayor Gini-Simpson/)
 assert.match(r.respuesta,/esfuerzo de observación/)
 assert.equal(r.valor,undefined)
 const dos=caso('Compara la biodiversidad de [98, 1, 1] y [5, 5]').respuesta
 assert.match(dos,/A tiene mayor riqueza/)
 assert.match(dos,/B tiene mayor Shannon/)
 assert.match(dos,/B tiene mayor Gini-Simpson/)
})

test('Usa los nombres de los sitios aunque cambie el orden de aparición',()=>{
 assert.match(caso('¿En cuál hay mayor biodiversidad? B [7,3], A [5,5]').respuesta,/A tiene mayor Shannon/)
 assert.match(caso('¿Qué comunidad tiene más diversidad? Bosque A: 8 robles y 2 pinos. Bosque B: 5 robles y 5 pinos.').respuesta,/B tiene mayor Shannon/)
 assert.match(caso('¿Hay más especies en el bosque A con 2 pinos y 7 robles o en el bosque B con 5 pinos, 1 sauce y 1 roble?').respuesta,/B tiene mayor riqueza/)
 assert.match(caso('Compara Shannon de A: 10, 10 y B: 8, 2').respuesta,/A tiene mayor Shannon/)
 assert.match(caso('Compara la diversidad de dos comunidades, una con 5 gorriones y 5 palomas y otra con 9 gorriones y 1 paloma.').respuesta,/A tiene mayor Shannon/)
 assert.match(caso('Compara la riqueza de especies entre [0,0] y [2,0].').respuesta,/B tiene mayor riqueza/)
})

test('La diversidad de un reparto uniforme obedece sus límites teóricos',()=>{
 for(let s=2;s<=15;s++){
  const lista='['+Array(s).fill(4).join(', ')+']'
  valor('Calcula la riqueza de especies '+lista,s)
  valor('Calcula Shannon '+lista,Math.log(s))
  valor('Calcula Simpson '+lista,1-1/s)
  valor('Calcula Pielou '+lista,1)
  valor('Calcula Simpson inverso '+lista,s)
 }
})

test('Permutar etiquetas o escalar todos los recuentos no altera sus índices',()=>{
 for(let j=1;j<=12;j++){
  const cuentas=[j,3*j+1,0,15-j]
  const otra=cuentas.map(n=>n*7).reverse()
  for(const indice of ['Shannon','Simpson','Pielou','riqueza de especies']){
   const p='Calcula '+indice+' para '
   const n=caso(p+JSON.stringify(cuentas)).valor
   valor(p+JSON.stringify(otra),n)
  }
 }
})

test('Faltantes, especies repetidas, cantidades inválidas y categorías amplias requieren aclaración',()=>{
 for(const q of [
  'Calcula Shannon [0,0]', 'Calcular biodiversidad [0,0,0]', 'Calcula Simpson [2,-3]',
  'Calcula Simpson [1.2,3]', 'Calcula Simpson [1,,3]', 'Calcula Shannon [8,2,3',
  'Calcula Shannon [9007199254740991,1]', 'Calcula la riqueza de un sitio con 2 pinos, 1 pino y 3 abetos.',
  'Calcula el índice de Shannon para 5 aves y 10 árboles.', 'Calcula la riqueza de especies con 4 individuos por 3 especies.',
  'Compara la biodiversidad de [5, 0]', 'Compara la diversidad de [5,3] y [0,0]',
  'Calcula la diversidad de [5,3] y [3,7] y [4,1]','Calcula la diversidad de [1,3] excepto la primera especie.',
  'Calcula la diversidad de especies si hay 5 zorros y varios lobos.', 'Calcula la riqueza de especies. Hay 5 pinos y 2 plantas.'
 ])duda(q)
})

test('Deja a los demás módulos el diálogo, las definiciones y los índices ajenos a la ecología',()=>{
 for(const q of [null,{},123,'','x'.repeat(910),'¿Qué es el índice de Simpson?','¿Qué es la riqueza de especies?',
  'Calcula la integral por Simpson de 1, 2, 3.', 'Calcula la entropía de Shannon de un mensaje de 6 bits.',
  '¿Cuántos gatos son 4 gatos y 3 más?', '¿Quién tiene mayor riqueza económica? Tiene 2 perros y 3 palomas.',
  'Calcula la media de [3, 5, 6].', 'Traduce calcula Shannon [7,1]', '/dato Simpson [1,4]',
  '¿Qué hace una planta con la energía del Sol?', 'En una reserva hay 3 lobos. ¿Cuántos quedan?'
 ])assert.equal(resolver(q),null,String(q))
})

test('Una respuesta previa no altera el cálculo siguiente',()=>{
 const q='Calcula Shannon para [8,3,2]'
 const r=caso(q)
 r.datos.length=0
 caso('Calcula Shannon [1,2]')
 assert.notDeepEqual(caso(q).datos,r.datos)
})

test('Conserva las etiquetas en comparaciones expresadas sin tablas',()=>{
 const casos=[
  '¿Tiene más diversidad un parque con 7 ciervos y 3 zorros que otro con 4 ciervos y 6 zorros?',
  '¿En cuál hay mayor biodiversidad? Parcela 1 [7,3], parcela 2 [5,5]',
  'Compara la biodiversidad. En A hay 8 pinos y 2 robles y en B hay 5 pinos y 5 robles.',
  'Compara la diversidad entre A con 4 ciervos y 1 zorro y B con 3 ciervos y 2 zorros.'
 ]
 for(const q of casos){
  const r=caso(q)
  assert.match(r.respuesta,/B tiene mayor Shannon/,q)
  assert.match(r.respuesta,/en B es más uniforme según Shannon/,q)
 }
})

test('Distingue una fórmula solicitada de los datos de la muestra',()=>{
 valor('Calcula 1/D de Simpson para [4, 4, 4].',3)
 valor('Calcula 1-D de Simpson para [4, 4, 4].',2/3)
 valor('Calcula el índice de Shannon con una especie de 5 individuos',0)
 valor('Abundancia relativa de la especie B con especie A: 2, especie B: 4 y especie C: 4.',40)
 valor('Riqueza de la flora: 15 pinos, 0 robles, 2 sauces',2)
})

test('Pide aclaración cuando la lista queda abierta o mezcla tipos de separadores',()=>{
 for(const q of [
  'Calcula Simpson [4, 5,]', 'Calcula la riqueza de especies 1, 3, x',
  '¿Cuál es el índice de diversidad de Shannon de 1, 2 y tres?',
  'Calcula el índice de Shannon para [3, 1] y [4, 1], pero no uses la primera',
  'Calcula Shannon con 4,5 y 3,2 individuos', 'Calcula Shannon para [3,5; 4,5]'
 ])duda(q)
})
