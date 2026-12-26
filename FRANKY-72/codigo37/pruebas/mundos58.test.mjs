import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarMundos58} from '../app/mundos58.mjs'

function leer(...turnos){
 const q=turnos.pop()
 const intercambios=Object.freeze(turnos)
 const [p]=interpretarMundos58(q,Object.freeze({intercambios}))
 if(p&&!p.duda){
  assert.ok(p.fuentes.length&&p.criterios.length&&p.verificado)
  assert.equal(p.tipo,'escenario')
 }
 return p
}
test('Una oración abre un supuesto y hereda el sujeto de la anterior',()=>{
 const inicio='Mi pelota es negra, pero supón que es roja.'
 const q='¿De qué color es mi pelota en ese juego?'
 assert.match(leer(inicio,q).respuesta,/roja/)
 assert.match(leer(inicio,q,'¿Y de verdad?').respuesta,/negra/)
 assert.equal(leer(inicio,'¿De qué color es mi chaqueta en realidad?'),undefined)
})
test('Mantiene las tildes de ocupaciones y lugares y el contexto de una pregunta breve',()=>{
 const s='Resido en Córdoba. En el cuento vivo en Bogotá.'
 const q='¿Dónde vivo en el cuento?'
 assert.match(leer(s,q).respuesta,/Bogotá/)
 assert.match(leer(s,q,'¿Fuera del cuento?').respuesta,/Córdoba/)
 const oficio='Trabajo como músico. Haz de cuenta que soy enfermero.'
 assert.match(leer(oficio,'¿A qué me dedico en el juego?').respuesta,/enfermero/)
 assert.match(leer(oficio,'¿Qué soy realmente?').respuesta,/músico/)
})
test('El conteo de un nuevo supuesto parte del saldo observado',()=>{
 const s='En mi finca tengo cuatro caballos.'
 const q='¿Cuántos caballos tendría en ese caso?'
 const adopcion='Imagina que adopto otro caballo.'
 assert.match(leer(s,adopcion,q).respuesta,/5 caballos/)
 assert.match(leer(s,adopcion,'En ese mismo juego vendo dos caballos.',q).respuesta,/3 caballos/)
 assert.match(leer(s,adopcion,'Supón que vendo tres caballos.',q).respuesta,/1 caballo\./)
 assert.match(leer(s,adopcion,q,'¿Y en realidad?').respuesta,/4 caballos/)
 assert.ok(leer(s,'Supón que vendo seis caballos.',q).duda)
 assert.equal(leer(s,'Supón que recibo dos vacas.',q),undefined)
})
test('El día anterior y el siguiente se calculan con vuelta de semana',()=>{
 const s='Hoy es miércoles. Imagínate que hoy es domingo.'
 const q='En ese juego, ¿qué día sería mañana?'
 assert.match(leer(s,q).respuesta,/lunes/)
 assert.match(leer(s,q,'¿Y en realidad?').respuesta,/jueves/)
 assert.match(leer('Hoy es miércoles. En el cuento hoy es lunes.','¿Qué día sería ayer en ese cuento?').respuesta,/domingo/)
})
test('Un plan condicional no se cumple por mencionarlo',()=>{
 const s='Mi maleta está en el andén.'
 const plan='Si nieva, la voy a llevar al refugio.'
 assert.match(leer(s,plan,'Todavía no la he llevado.','¿Dónde está mi maleta de verdad?').respuesta,/andén/)
 assert.match(leer(s,plan,'¿Dónde estaría mi maleta en ese caso?').respuesta,/refugio/)
})
test('El último traslado de un relato sigue disponible al volver a la realidad',()=>{
 const pasos=['Mi abrigo está en casa.','Imagina que lo llevo al mercado.','Después, en el juego, Pablo se lo lleva al estadio.','En esa historia lo deja en la grada.','En realidad no he salido.']
 assert.match(leer(...pasos,'En esa historia, ¿dónde quedó el abrigo?').respuesta,/grada/)
 assert.match(leer(...pasos,'¿Dónde está mi abrigo en realidad?').respuesta,/casa/)
 assert.ok(leer('Mi lupa está en la caja. Mi foto está en la mesa.','Imagina que la llevo al jardín.','¿Dónde estaría la foto en esa historia?').duda)
})
test('Una pregunta ordinaria no abre un supuesto',()=>{
 assert.equal(leer('Mi maleta está en casa.','¿Dónde está mi maleta?'),undefined)
 assert.equal(leer('Hoy es martes.','¿Qué día sería mañana en ese caso?'),undefined)
})
