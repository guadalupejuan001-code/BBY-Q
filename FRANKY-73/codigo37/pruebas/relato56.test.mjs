import test from 'node:test'
import assert from 'node:assert/strict'
import {relato56,ensayo56} from '../app/relato56.mjs'
import {puente52} from '../app/puente52.mjs'
import {vacio52} from '../app/espejo52.mjs'

function sesion(...frases){
 const r=relato56()
 const t=q=>{
  const x=r.turno(q)
  assert.ok(x?.texto,q)
  return x.texto
 }
 for(const f of frases)t(f)
 return t
}
test('El número del verbo no depende de la cantidad de objetos',()=>{
 const t=sesion('La alumna escribe tres cuentos.')
 assert.match(t('¿El sujeto es singular o plural?'),/alumna.*singular/)
 assert.match(t('¿El verbo es singular o plural?'),/escribe.*singular/)
 assert.match(t('¿El objeto directo es singular o plural?'),/cuentos.*plural/)
 assert.match(t('Pasa la alumna escribe tres cuentos al plural'),/Las alumnas escriben tres cuentos/)
 assert.match(t('Pasa las alumnas escriben un cuento al futuro'),/Las alumnas escribirán un cuento/)
 assert.match(t('Pasa las alumnas escriben un cuento al pasado'),/Las alumnas escribieron un cuento/)
 assert.match(t('¿Paleta y paletas son lo mismo?'),/singular.*plural/)
})
test('Distingue pasado y presente por contexto y no elige uno sin pista',()=>{
 const t=sesion('Guardamos el dinero.')
 assert.match(t('¿En qué tiempo está el verbo?'),/ambiguo.*presente.*pasado/)
 t('Ayer guardamos el dinero.')
 assert.match(t('¿En qué tiempo está el verbo?'),/pasado/)
 t('Ahora guardamos el dinero.')
 assert.doesNotMatch(t('¿En qué tiempo está «guardamos»?'),/pasado/)
 assert.match(t('/analizar Yo guardo un libro'),/presente.*primera/)
 assert.match(t('/analizar Ella guardo un libro'),/tilde omitida.*guardó.*pasado/)
 assert.match(t('/analizar Los alumnos corre'),/concuerda.*corren/)
})
test('Proyección, negación y corrección son operaciones distintas',()=>{
 const t=sesion('Ayer Leo tenía siete cuadernos. Hoy vendió dos cuadernos. Mañana comprará tres cuadernos.')
 assert.match(t('¿Cuántos cuadernos tenía Leo?'),/7 cuadernos/)
 assert.match(t('¿Cuántos cuadernos tiene Leo ahora?'),/5 cuadernos/)
 assert.match(t('¿Cuántos cuadernos tendrá Leo mañana?'),/previsto.*8 cuadernos/)
 t('Mañana Leo no comprará tres cuadernos.')
 assert.match(t('¿Cuántos cuadernos tendrá Leo mañana?'),/5 cuadernos/)
 t('Corrijo, Leo vendió un cuaderno.')
 assert.match(t('¿Cuántos cuadernos tiene Leo ahora?'),/6 cuadernos/)
})
test('La elipsis de la unidad no borra la información sobre quién observó el cambio',()=>{
 const t=sesion('Ana tenía tres paletas. Se comió una. Luis guardó las otras dos en la hielera mientras Ana dormía.')
 assert.match(t('¿Cuántas paletas tenía Ana al principio?'),/3 paletas/)
 assert.match(t('¿Cuántas paletas le quedan a Ana?'),/2 paletas/)
 assert.match(t('¿Dónde están las paletas?'),/hielera/)
 assert.doesNotMatch(t('¿Dónde buscará Ana las paletas?'),/hielera/)
})
test('La intención, la acción y la ubicación actual no se confunden',()=>{
 const t=sesion('Ayer Olivia dejó el reloj en el baño. Hoy Olivia puso el reloj en la mesa. Mañana lo va a guardar en el cajón.')
 assert.match(t('¿Dónde estaba el reloj ayer?'),/baño/)
 assert.match(t('¿Dónde está el reloj ahora?'),/mesa/)
 assert.match(t('¿Dónde estará el reloj mañana?'),/cajón/)
 assert.match(t('/analizar Ellas están leyendo un libro'),/leer.*presente.*plural/)
 assert.match(t('/analizar Nosotros hemos escrito'),/escribir.*pasado.*plural/)
})
test('Las existencias comunes tienen una cuenta por sustantivo',()=>{
 const t=sesion('En el estante había ocho cajas y seis libros. Los chicos vendieron dos libros y tres cajas.')
 assert.match(t('¿Cuántos libros quedan?'),/4 libros/)
 assert.match(t('¿Cuántas cajas quedan?'),/5 cajas/)
 const libreta=sesion('Teo tenía varios libros. Teo regaló dos libros.')
 assert.match(libreta('¿Cuántos libros le quedan?'),/Falta una cantidad/)
 const error=sesion('Teo tenía un libro. Teo regaló dos libros.')
 assert.match(error('¿Cuántos libros le quedan?'),/contradicen/)
})
test('Una transferencia afecta al emisor y al destinatario',()=>{
 const t=sesion('Rita tenía cuatro lápices. Rita regaló dos lápices a Ivo.')
 assert.match(t('¿Cuántos lápices tiene Rita?'),/2 lápices/)
 assert.match(t('¿Cuántos lápices tiene Ivo?'),/2 lápices/)
})
test('El cambio de hablante no hereda el sujeto de la frase anterior',()=>{
 const t=sesion('Ayer Omar preparó el arroz. Hoy lo prepara Juana. Mañana Teo lo preparará.')
 assert.match(t('¿Quién prepara el arroz hoy?'),/Juana/)
 assert.match(t('¿Quién lo preparó ayer?'),/Omar/)
 assert.match(t('¿Quién lo preparará mañana?'),/Teo/)
})
test('La demostración no modifica el hilo, los relatos no actualizan el perfil',()=>{
 const p={topics:{},contraste52:vacio52()},b=puente52({paso(){}}),loto={abierto:()=>false,pausado:()=>false}
 function t(q){return b.turno(q,p,{},loto,()=>{})}
 for(const fin of ['/nuevo','/pausa','/escena borrar','cambiemos de tema','solo escucha']){
  t('Ayer Zaira recogió seis caracoles.')
  assert.match(t('/tiempos'),/Zaira/)
  assert.match(t('/ensayo56'),/3 libretas/)
  assert.doesNotMatch(t('/tiempos'),/Noa|libretas/)
  t('No guardes esto. Ulises leyó un cuento.')
  assert.doesNotMatch(t('/tiempos'),/Ulises/)
  t(fin)
  assert.doesNotMatch(t('/tiempos'),/Zaira|caracoles/)
 }
 assert.doesNotMatch(JSON.stringify(p),/Zaira|Ulises|caracoles|libretas/)
 assert.doesNotMatch(ensayo56(),/Me faltan datos/)
})
test('Las acciones de la sesión tienen un límite',()=>{
 const r=relato56()
 for(let i=0;i<101;i++)r.turno('Hoy Vera escribe dos páginas.')
 assert.equal(r.estado().acciones,96)
 r.borrar()
 assert.equal(r.estado().acciones,0)
})
test('Una medición de un proyecto continúa su flujo habitual',()=>{
 const r=relato56()
 assert.equal(r.turno('Hoy medimos 18 GB'),null)
 assert.equal(r.turno('Corrijo, medimos 3 GB por persona al día'),null)
 assert.equal(r.estado().acciones,0)
})
