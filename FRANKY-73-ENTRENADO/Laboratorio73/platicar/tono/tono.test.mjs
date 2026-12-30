import test from 'node:test'
import assert from 'node:assert/strict'
import {acompanar73,matiz73} from '../../../codigo37/app/acompanar73.mjs'

function dialogo(modo={}){
 const historia=[]
 return q=>{
  const c={q,historia,modo}
  const r=acompanar73(c)
  const turno={q,r,afecto:c.afecto}
  historia.push(turno)
  return turno
 }
}
test('invertir el comparativo cambia la lectura de los mismos sentimientos',()=>{
 for(const [q,eje] of [
  ['Sentí más alivio que miedo','calma'],
  ['Sentí menos alivio que miedo','temor'],
  ['Más que alivio, sentí miedo','temor'],
  ['Más que cansancio era tristeza','pena'],
  ['Me dio más vergüenza que rabia','culpa'],
  ['No tanto rabia como tristeza','pena'],
  ['Estaba más enojada que triste','ira']
 ]){
  assert.equal(matiz73(q),true,q)
  assert.equal(dialogo()(q).afecto?.eje,eje,q)
 }
})
test('una negación no anula el siguiente sentimiento afirmado',()=>{
 for(const [q,eje] of [
  ['No sentí ninguna rabia sino miedo','temor'],
  ['No era alivio, era tristeza','pena'],
  ['Ni siquiera me dio miedo. Me sentí feliz','alegria'],
  ['No solo sentí alegría sino también miedo','mezcla'],
  ['No estoy sola, estoy agotada','fatiga']
 ]){
  assert.equal(dialogo()(q).afecto?.eje,eje,q)
 }
})
test('distintas personas y palabras citadas no producen una emoción compuesta',()=>{
 for(const q of [
  'Mi vecino estaba furioso, yo sentía tristeza',
  'Ella se siente feliz, pero yo estoy triste',
  'Me escribió «estoy agotada» y me dio tristeza',
  'Me dijo que tenía miedo y yo sentí tristeza'
 ])assert.equal(dialogo()(q).afecto?.eje,'pena',q)
})
test('cambios, expectativas y emociones simultáneas',()=>{
 for(const [q,eje] of [
  ['Al principio tenía miedo, ahora estoy contenta','alegria'],
  ['Pensé que me iba a dar miedo, pero siento alivio','calma'],
  ['Ayer estaba feliz y hoy estoy triste','pena'],
  ['Siento alegría y miedo al mismo tiempo','mezcla'],
  ['Me da gusto por ellos pero también siento envidia','mezcla'],
  ['Sí me alegro por ella','alegria'],
  ['Anoche dormí bien y aun así estoy triste','pena'],
  ['Me siento mejor, pero sigo triste','mezcla']
 ])assert.equal(dialogo()(q).afecto?.eje,eje,q)
})
test('una escucha sin preguntas acompaña el cambio de tono y evita repetir la respuesta',()=>{
 const decir=dialogo({escucha:true,preguntas:false})
 const respuestas=['Estoy furiosa','Me da mucha rabia','Tengo un coraje tremendo','Ya me siento mejor','Al fin me desahogué'].map(decir)
 assert.deepEqual(respuestas.map(x=>x.afecto?.eje),['ira','ira','ira','calma','calma'])
 assert.equal(new Set(respuestas.map(x=>x.r)).size,respuestas.length)
 for(const {r} of respuestas)assert.doesNotMatch(r,/[¿?]|deberías/)
})
test('el duelo puede seguir presente al recordar algo con alegría',()=>{
 const decir=dialogo()
 decir('Mi prima falleció')
 assert.equal(decir('Estoy contento y llorando a la vez').afecto.fondo,'duelo')
 assert.equal(decir('Era la campeona de los chistes malos jaja').afecto.eje,'recuerdo')
})
test('no prioriza temas, órdenes, citas, síntomas ni situaciones hipotéticas',()=>{
 for(const q of ['Mi pareja está triste','Mi hija sintió más miedo que enojo','Me dijo «estoy triste»','Me duele la cabeza','Traduce estoy feliz','Ojalá estuviera feliz','Si estoy triste te llamo','No estoy triste','No tengo miedo ni alegría','¿Por qué tengo miedo?','Me gusta el helado','Necesito un descanso']){
  assert.equal(matiz73(q),false,q)
 }
})
test('identifica emociones afirmadas sin depender del historial',()=>{
 for(const q of ['Qué alivio','No puedo más','Me dio mucho gusto verla','Me arrancó una sonrisa','Estoy de mal humor','Me siento mucho mejor','Ando con un nudo en el estómago','Me molesta que decidan por mí']){
  assert.equal(matiz73(q),true,q)
  assert.ok(dialogo({corto:true,escucha:true})(q).r,q)
 }
})
