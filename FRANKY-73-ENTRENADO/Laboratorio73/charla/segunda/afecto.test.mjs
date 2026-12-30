// Regresión de mecanismos, independiente del enrutamiento y de la consola.
import test from 'node:test'
import assert from 'node:assert/strict'
import {acompanar73} from '../../../codigo37/app/acompanar73.mjs'
import {leerAfecto73} from '../../../codigo37/app/maticesCharla73.mjs'

function charla(opciones={}){
 const historia=[]
 const modo=Object.freeze({preguntas:true,...opciones})
 return q=>{
  const c={q,a:leerAfecto73(q),modo,historia,ultimo:historia.at(-1)}
  const r=acompanar73(c)
  const turno=Object.freeze({q,r,afecto:c.afecto})
  historia.push(turno)
  return turno
 }
}
test('la negación y el cambio de cláusula delimitan las emociones',()=>{
 const decir=charla()
 assert.equal(decir('No estoy triste, estoy furiosa.').afecto.eje,'ira')
 assert.equal(decir('Ni siquiera estoy enojada. Me siento agotada.').afecto.eje,'fatiga')
 assert.equal(decir('Ya no me siento sola.').r,null)
})
test('dos sentimientos en el mismo turno o en intervenciones consecutivas',()=>{
 const decir=charla()
 const mezcla=decir('¿Es normal sentir orgullo y miedo al mismo tiempo?')
 assert.equal(mezcla.afecto.eje,'mezcla')
 assert.match(mezcla.r,/orgullo y miedo/)
 decir('Siento alivio.')
 assert.match(decir('Pero también tengo tristeza.').r,/alivio y tristeza/)
})
test('facilita contar recuerdos sin asumir el género ni proponer reemplazos',()=>{
 const decir=charla({escucha:true})
 assert.equal(decir('Mi abuelo falleció el invierno pasado.').afecto.eje,'duelo')
 const memoria=decir('A veces vuelvo a buscar su número en mis contactos.')
 assert.equal(memoria.afecto.eje,'recuerdo')
 assert.doesNotMatch(memoria.r,/[?¿]|deberías|tienes que/)
 assert.equal(decir('Por cierto, prefiero el jazz.').r,null)
 assert.equal(decir('Escucho música los martes.').r,null)
})
test('una pausa conserva el fondo y el alivio termina el enojo',()=>{
 const decir=charla({preguntas:false,escucha:true})
 for(const q of ['Tengo una rabia tremenda','Sin soluciones, por favor','Encima tuve que pagar yo, ¿te imaginas?']){
  const t=decir(q)
  assert.equal(t.afecto.fondo,'ira')
  assert.doesNotMatch(t.r,/[?¿]|deberías/)
 }
 assert.equal(decir('Ya se me pasó un poco el enojo.').afecto.eje,'calma')
})
test('limita la repetición de detalles y la longitud',()=>{
 const decir=charla({sinEco:true,corto:true})
 const t=decir('¡Publiqué mi primer libro!')
 assert.equal(t.afecto.eje,'logro')
 assert.doesNotMatch(t.r,/libro|[?¿]/)
 assert.equal(decir('Prefiero no entrar en detalles.').afecto.fondo,null)
})
test('cede en datos, opiniones, hipótesis y temas sin base emocional',()=>{
 for(const q of ['¿Qué te parece mi idea?','Traduce tristeza al inglés','Tengo un reloj apagado','Mi compañera está triste','Si estoy cansado, descanso','Necesito un descanso','Me gusta el cine de terror','Quisiera estar feliz','Tengo un libro de misterio']){
  assert.equal(charla()(q).r,null,q)
 }
})
