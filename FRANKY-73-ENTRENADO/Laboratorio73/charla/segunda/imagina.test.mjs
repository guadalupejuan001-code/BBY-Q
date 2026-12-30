import assert from 'node:assert/strict'
import {leerAfecto73} from '../../../codigo37/app/maticesCharla73.mjs'
import {pideJuego73,imaginarCharla73} from '../../../codigo37/app/imaginarCharla73.mjs'

function charla(){
 const historia=[]
 return (q,modo={})=>{
  const a=leerAfecto73(q),ultimo=historia.at(-1)
  const c={q,a,historia,ultimo,modo:Object.freeze(modo)}
  const r=imaginarCharla73(c)
  if(!modo.escucha&&!modo.sinEco)assert.equal(pideJuego73(q,a,ultimo),!!r,q)
  if(!r)assert.equal(c.juego,undefined)
  else {
   assert.doesNotMatch(r,/undefined|null/)
   historia.push(Object.freeze({q,a,r,juego:Object.freeze(c.juego)}))
  }
  return r
 }
}
const fabula=charla()
assert.match(fabula('Si las ardillas pudieran hablar, ¿qué dirían?'),/Las ardillas dirían/)
assert.match(fabula('¿Y las tuyas?'),/Las mías dirían/)
const voces=charla()
assert.match(voces('¿Qué pasaría si las medusas pudieran puntuar sus piscinas?'),/medusas/)
assert.match(voces('Las mías evaluarían sus piscinas'),/de sus piscinas/)
assert.match(charla()('Si fueras un sauce, ¿qué harías?'),/sauce/)
assert.match(charla()('Me puse la camiseta al revés jajaja'),/camiseta/)
assert.match(charla()('Salí al parque sin mis llaves jajaja'),/tus llaves/)
const juegos=charla()
const a=juegos('Juguemos con las palabras guitarra y tornado')
const b=juegos('Otro')
assert.match(a,/guitarra.*tornado/)
assert.match(b,/tornado.*guitarra/)
for(const q of [
 'JAJAJA estoy muy triste','No quiero bromas','Me río para no llorar',
 '¿Te imaginas si me quedo sin trabajo?', '¿Qué pasaría si tomara dos pastillas?',
 '¿Cómo te imaginas el dolor de perder a tu familia?', 'La lámpara de la sala jajaja',
 '¿Qué pasaría si aumentara la presión?', '¿Qué película prefieres?'
])assert.equal(charla()(q),null,q)
for(const modo of [{sinEco:true},{escucha:true}])assert.equal(charla()('¿Qué harías si pudieras volar?',modo),null)
