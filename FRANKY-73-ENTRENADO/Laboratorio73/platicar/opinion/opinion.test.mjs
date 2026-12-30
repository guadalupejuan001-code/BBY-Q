// Pruebas abiertas de mecanismos de charla, sin perfil ni escrituras.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {opinar73,pideOpinion73} from '../../../codigo37/app/opinar73.mjs'
import {leerAfecto73} from '../../../codigo37/app/maticesCharla73.mjs'

function sesion(modo={preguntas:true}){
 const historia=[]
 return q=>{
  const a=leerAfecto73(q),ultimo=historia.at(-1)
  const c={q,a,historia,ultimo,modo}
  const r=opinar73(c)
  if(r){
   assert.ok(pideOpinion73(q,a,ultimo))
   assert.doesNotMatch(r,/undefined|null/)
   Object.freeze(c.postura.usadas)
   Object.freeze(c.postura)
  }
  const t={q,a,r,postura:c.postura}
  historia.push(t)
  return t
 }
}
const opciones=t=>t.postura.opciones.map(o=>o.nombre)
test('predicados paralelos, preposiciones y cambio de persona',()=>{
 for(const [q,par] of [
  ['¿Te gustan las novelas o prefieres las películas?',['las novelas','las películas']],
  ['¿Tú serías de quedarte en casa o de salir al parque?',['quedarme en casa','salir al parque']],
  ['¿Se disfruta más el concierto en el teatro o en tu casa?',['en el teatro','en mi casa']],
  ['¿Qué eliges, el tren o el tranvía y por qué?',['el tren','el tranvía']]
 ])assert.deepEqual(opciones(sesion()(q)),par)
})
test('distingue votos, explicación y cambio de orden',()=>{
 const decir=sesion()
 const inicial=decir('¿La costa o el bosque?')
 const persona=decir('La costa.')
 assert.equal(persona.postura.usuario,0)
 assert.equal(persona.postura.voto,1)
 const razon=decir('Porque me gusta nadar')
 assert.doesNotMatch(razon.r,/[¿?]/)
 assert.match(decir('¿Y tú?').r,/bosque/)
 const otra=decir('¿Otra razón?')
 assert.doesNotMatch(otra.r,/costa/)
 assert.equal(otra.postura.foco,1)
 const inversa=decir('Entre el bosque y la costa, ¿qué eliges?')
 assert.equal(inversa.postura.usuario,1)
 assert.equal(inversa.postura.voto,0)
 assert.equal(inicial.postura.usuario,undefined)
})
test('una negativa no cuenta como coincidencia',()=>{
 const decir=sesion()
 decir('¿Un té o un café?')
 assert.match(decir('No me gusta el café').r,/té/)
 assert.doesNotMatch(decir('Ninguna').r,/[¿?]/)
 assert.doesNotMatch(sesion()('No me gusta la lluvia, ¿y a ti?').r,/también|coincidimos/i)
})
test('el tema de la pregunta prevalece sobre el preámbulo',()=>{
 const decir=sesion()
 assert.match(decir('En el tren terminé mi libro. ¿Qué música elegirías tú?').r,/jazz|música|piano/)
 assert.match(decir('¿Qué tipo de peli prefieres?').r,/comedia|película/)
 const sigue=decir('A mí me gusta escuchar las risas del público en la sala')
 assert.doesNotMatch(sigue.r,/[¿?]/)
})
test('un relato, una instrucción o un dato no es otra elección',()=>{
 for(const q of ['Ayer por primera vez vi un gato.','Por cierto, me pasó otra cosa ayer.','¿Quién ganó el partido?','¿Qué tal te cae alguien que canta en el tren?','Traduce al inglés café o té','¿Cuánto cuesta un café o un té?','No sé si caminar o quedarme en casa']){
  const decir=sesion()
  decir('¿Amanecer o atardecer?')
  assert.equal(decir(q).r,null,q)
 }
 assert.equal(sesion({escucha:true})('¿Té o café?').r,null)
})
test('dos gustos con una misma cualidad no implican que se esté de acuerdo',()=>{
 const decir=sesion()
 decir('¿Cuál es tu color favorito?')
 const otro=decir('A mí el verde porque me recuerda al campo.')
 assert.doesNotMatch(otro.r,/coincidimos|también me gusta/i)
 assert.equal(otro.postura.usuario,1)
 assert.equal(otro.postura.voto,0)
 assert.match(decir('¿Qué prefiero yo?').r,/verde/)
 assert.match(decir('¿Y tú?').r,/azul/)
})
test('una razón puede mencionar la opción descartada o un detalle de la elegida',()=>{
 const decir=sesion()
 decir('¿Montaña o costa?')
 const t=decir('Elijo la costa porque me queda más cerca que la montaña')
 assert.equal(t.postura.usuario,1)
 const u=decir('Me gusta el sonido de las olas')
 assert.deepEqual(opciones(u),opciones(t))
 assert.equal(u.postura.usuario,1)
 assert.equal(u.postura.voto,0)
 assert.doesNotMatch(u.r,/¿|\?/)
})
