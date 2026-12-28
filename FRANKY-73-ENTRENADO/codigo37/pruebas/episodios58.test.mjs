import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarEpisodios58,normalizarEpisodio58} from '../app/episodios58.mjs'
import {relato56} from '../app/relato56.mjs'

function narrar(...turnos){
 const r=relato56()
 const decir=q=>r.turno(normalizarEpisodio58(q,r.sucesos()))
 for(const t of turnos)decir(t)
 function leer(q,ultimo){
  const hechos=r.sucesos(),antes=structuredClone(hechos)
  const cs=interpretarEpisodios58(q,{hechos,ultimo})
  assert.deepEqual(hechos,antes)
  for(const c of cs)if(!c.duda){
   assert.equal(c.tipo,'relato')
   assert.equal(c.verificado,true)
   assert(c.respuesta&&c.clave&&c.fuentes.length&&c.criterios.length)
  }
  return cs
 }
 return {decir,leer,estado:r.sucesos}
}

test('58 · resolver la posesión por artículo y lugar con participantes intercambiables',()=>{
 for(const [a,b] of [['Lía','Sergio'],['Sergio','Lía']]){
  const {leer}=narrar(a+' guardó su bufanda en el cajón y '+b+' guardó la suya en la maleta.')
  const [c]=leer('¿De quién era la bufanda de la maleta?')
  assert.equal(c.respuesta,b+'.')
  assert.equal(c.fuentes.length,1)
  assert(c.fuentes[0].includes(b))
  assert.equal(leer('¿A quién le pertenece la bufanda que está en el cajón?')[0]?.respuesta,a+'.')
  assert.ok(leer('¿De quién era la bufanda?')[0]?.duda)
  assert.deepEqual(leer('¿De quién era la bufanda del patio?'),[])
 }
})
test('58 · posesivo entre turnos con plural, género y evidencia de propiedad',()=>{
 const {leer}=narrar('Sara dejó sus gafas en la sala.','Ramón dejó las suyas en el armario.')
 assert.equal(leer('¿De quién eran las gafas del armario?')[0]?.respuesta,'Ramón.')
 const simple=narrar('Luisa dejó una botella en el banco.')
 assert.ok(simple.leer('¿De quién era la botella del banco?')[0]?.duda)
 assert.equal(normalizarEpisodio58('Julia dejó el suyo en casa.',simple.estado()),'Julia dejó el suyo en casa.')
})
test('58 · un día y una ubicación compartidos no permiten cruzar acciones diferentes',()=>{
 for(const [a,b] of [['Tania','Víctor'],['Víctor','Tania']]){
  const {leer}=narrar('El miércoles, '+a+' recogió cinco botellas en el patio.',
   'Ese mismo día, '+b+' recogió ocho botellas en el mismo sitio.',
   'El viernes, '+a+' recogió ocho botellas en la sala.')
  assert.equal(leer('¿Quién recogió ocho botellas en el patio el miércoles?')[0]?.respuesta,b+'.')
  assert.equal(leer('¿Qué día recogió '+a+' cinco botellas?')[0]?.respuesta,'el miércoles.')
  assert.deepEqual(leer('¿Quién recogió ocho botellas en la sala el miércoles?'),[])
  assert.deepEqual(leer('¿Quién recogió ocho botellas el miércoles por la tarde?'),[])
 }
})
test('58 · una cantidad sin lugar o fecha no resuelve una coincidencia múltiple',()=>{
 const {leer}=narrar('El sábado Dana compró dos libretas en el mercado.','El lunes Tomás compró dos libretas en el teatro.')
 assert.equal(leer('¿Quién compró dos libretas el sábado?')[0]?.respuesta,'Dana.')
 assert.ok(leer('¿Quién compró dos libretas?')[0]?.duda)
 assert.deepEqual(leer('¿Quién compró dos libretas el jueves?'),[])
 assert.deepEqual(leer('¿Quién comprará dos libretas el sábado?'),[])
})
test('58 · preservar el saldo al imaginar, negar y planear',()=>{
 const {leer,decir,estado}=narrar('Me quedan dieciséis lápices en casa.','Acabo de gastar cuatro lápices.')
 const antes=estado()
 assert.match(decir('Si comprara otros cinco, ¿cuántos tendría?')?.texto,/17 lápices/)
 assert.deepEqual(estado(),antes)
 decir('Mañana compraré nueve lápices.')
 decir('No gasté dos lápices.')
 for(const q of ['Volviendo a lo de ahora, ¿cuántos lápices tengo?','¿Y cuántos lápices me quedan de verdad ahora?']){
  const [c]=leer(q)
  assert.match(c.respuesta,/12 lápices/)
  assert.equal(c.fuentes.length,2)
  assert(c.fuentes.every(x=>!/mañana|cinco|nueve/.test(x)))
 }
 assert.deepEqual(leer('¿Cuántos lápices tendré mañana?'),[])
 assert.deepEqual(leer('¿Cuántos lápices tengo si compro siete?'),[])
})
test('58 · no confundir el saldo actual con una regla por unidad',()=>{
 const {leer}=narrar('Tengo diez botones.','Tengo tres listones.','Marta tiene cinco botones.')
 assert.ok(leer('¿Cuántos tengo?')[0]?.duda)
 const [c]=leer('¿Cuántos botones tengo?')
 assert.match(c.respuesta,/10 botones/)
 assert.match(leer('¿Cuántos me quedan?',c)[0]?.respuesta,/10 botones/)
 assert.match(leer('¿Cuántos botones tiene Marta?')[0]?.respuesta,/5 botones/)
 for(const q of ['¿Cuántos botones tiene cada abrigo?','¿Cuántos botones necesito para tres abrigos?',
  '¿Cuántos botones tengo en la sala?','¿Cuántos botones tiene Andrea?','¿Cuántos botones tendría si vendiera dos?'])
  assert.deepEqual(leer(q),[])
})
test('58 · no deducir saldos de datos ausentes, contradictorios o de tipos distintos',()=>{
 assert.deepEqual(narrar('Gasté cuatro monedas.').leer('¿Cuántas monedas tengo?'),[])
 assert.deepEqual(narrar('Tenía dos monedas.','Gasté cuatro monedas.').leer('¿Cuántas monedas tengo?'),[])
 assert.ok(narrar('Tenía cuatro fichas rojas.','Gasté dos fichas.').leer('¿Cuántas fichas rojas me quedan?')[0]?.duda)
 const {leer}=narrar('El martes guardé mis cuadernos en el cajón.')
 assert.deepEqual(leer('¿Cuántos cuadernos tengo?'),[])
})
test('58 · no reescribir órdenes, plazos, preguntas, suposiciones ni datos privados',()=>{
 const {estado,leer}=narrar('Ayer Emma vendió cinco entradas en el puesto.')
 const h=estado()
 for(const q of ['Me quedan tres días.','Me quedan dos tareas por revisar.','¿Me quedan tres bolsas?',
  'No guardes esto. Ese mismo día Andrés vino en el mismo sitio.','/nuevo','/tiempos','Si me quedan siete bolsas, compraré tres más.',
  '¿Quién vendió cinco entradas ese mismo día?','En mi contraseña me quedan dos letras.']){
  assert.equal(normalizarEpisodio58(q,h),q)
 }
 assert.deepEqual(leer('No guardes esto. ¿Quién vendió cinco entradas ayer?'),[])
 assert.deepEqual(estado(),h)
})


function relacion(...enunciados){
 const textos=Object.freeze(enunciados)
 return q=>interpretarEpisodios58(q,{hechos:[],enunciados:textos})[0]
}
test('58 · dos destinos coordinados conservan sus propias fechas',()=>{
 const {leer}=narrar('Violeta fue al mercado el viernes y Jorge a la piscina el domingo.')
 assert.equal(leer('¿Quién fue a la piscina el domingo?')[0]?.respuesta,'Jorge.')
 assert.deepEqual(leer('¿Quién fue a la piscina el viernes?'),[])
 assert.equal(leer('¿Quién fue al mercado el viernes?')[0]?.respuesta,'Violeta.')
})
test('58 · aforo de agenda limitado a una fecha afirmada, mes y sede',()=>{
 const fechas=relacion('La primera charla será el 9 de abril en el museo.',
  'La segunda charla será el 11 de agosto en el museo.',
  'La tercera charla será el 31 de abril en el parque.')
 assert.equal(fechas('¿Qué día de abril es la charla del museo?')?.respuesta,'el 9 de abril.')
 assert.ok(fechas('¿Qué día toca la charla del museo?')?.duda)
 assert.equal(fechas('¿Qué día de enero es la charla del museo?'),undefined)
 assert.equal(fechas('¿Qué día de abril es la charla del parque?'),undefined)
 assert.equal(fechas('¿Qué día de agosto fue la charla del museo?'),undefined)
})
test('58 · atribuir una medida solo si coinciden tipo, función y participante',()=>{
 const leer=relacion('Claudia atendió la mesa de cerámica y Mateo la de ropa.',
  'La mesa de cerámica vendió 15 piezas.', 'La mesa de ropa vendió 29 piezas.')
 assert.match(leer('¿Cuántas piezas vendió la mesa que atendió Mateo?')?.respuesta,/29 piezas/)
 assert.match(leer('¿Cuántas piezas vendió la mesa que atendió Claudia?')?.respuesta,/15 piezas/)
 assert.equal(leer('¿Cuántas entradas vendió la mesa que atendió Claudia?'),undefined)
 assert.equal(leer('¿Cuántas piezas vendió la mesa que atendió Isabel?'),undefined)
})
test('58 · dos o tres eslabones entre propietario, grupo, lugar y atributo',()=>{
 const leer=relacion('El grupo de Marco se reunió en la playa.',
  'El de Luis quedó en la torre.',
  'El equipo que se reunió en la playa llevó los banderines verdes y el de la torre los rojos.')
 assert.equal(leer('¿De qué color fueron los banderines del grupo de Luis?')?.respuesta,'rojos.')
 assert.equal(leer('¿De qué color eran los banderines del equipo de Marco?')?.respuesta,'verdes.')
 assert.equal(leer('¿De qué color eran los zapatos del grupo de Marco?'),undefined)
 assert.equal(leer('¿De qué color eran los banderines del grupo de Alba?'),undefined)
})
test('58 · permutar una asignación dos veces restaura ambas, tres personas sin identificar obligan a preguntar',()=>{
 const a='Leo eligió el curso para el lunes.', b='Inés eligió el curso para el miércoles.', c='Después intercambiaron sus turnos.'
 const consulta='¿Qué día le tocó al final a Leo?'
 assert.equal(relacion(a,b,c)(consulta)?.respuesta,'el miércoles.')
 assert.equal(relacion(a,b,c,c)(consulta)?.respuesta,'el lunes.')
 assert.equal(relacion(a,b,'No intercambiaron sus turnos.')(consulta)?.respuesta,'el lunes.')
 assert.ok(relacion(a,b,'Lalo eligió el curso para el sábado.',c)(consulta)?.duda)
})
test('58 · el obsequio sale de un saldo y entra en el otro',()=>{
 const {leer}=narrar('Rita llegó con 21 estampas y Paco con 5.','Rita le regaló 8 de sus estampas a Paco.')
 assert.match(leer('¿Con cuántas estampas se quedó Rita?')[0]?.respuesta,/13 estampas/)
 assert.match(leer('¿Cuántas estampas tiene Paco?')[0]?.respuesta,/13 estampas/)
})
