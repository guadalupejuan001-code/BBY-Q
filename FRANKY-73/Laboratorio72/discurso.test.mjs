import test from 'node:test'
import assert from 'node:assert/strict'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'

function relato(...turnos){
 const m=crearSemantica72()
 for(const t of turnos)m.turno(t)
 const datos=m.exportar()
 const copia=crearSemantica72()
 copia.cargar(JSON.parse(JSON.stringify(datos)))
 return q=>{
  assert.ok(copia.turno(q),q)
  assert.deepEqual(copia.exportar(),datos)
  const r=copia.detalle()
  for(const f of r.evidencia)assert.deepEqual(f,datos.hechos[f.id-1])
  return r
 }
}
test('Los apellidos se conservan en la coordinación y al pedir aclaración',()=>{
 const q=relato('Yara Robles trabaja en Mérida y Yara Prado en Cuenca.')
 assert.equal(q('¿Dónde trabaja Yara Prado?').valor,'cuenca')
 assert.equal(q('¿Dónde trabaja Yara Robles?').valor,'mérida')
 const r=q('¿Dónde trabaja Yara?')
 assert.equal(r.estado,'ambiguo')
 assert.equal(r.evidencia.length,2)
 assert.match(r.pregunta,/Robles.*Prado/)
 assert.equal(q('¿Dónde trabaja Yara Villar?').estado,'desconocido')
})
test('Los complementos separan referentes con igual núcleo en dos turnos',()=>{
 const q=relato('El convoy de carga viaja a Oslo.','El convoy de pasajeros viaja a Viena.')
 assert.equal(q('¿Cuál es el destino del convoy de pasajeros?').valor,'viena')
 assert.equal(q('¿Adónde viaja el convoy de carga?').valor,'oslo')
 assert.equal(q('¿Adónde viaja el convoy?').estado,'ambiguo')
})
test('Se distinguen el artículo encargado, su destinatario y el lugar',()=>{
 const q=relato('El violín de mi tía se lo dejé a Yunes en el vestíbulo.')
 assert.equal(q('¿A quién le dejé el violín?').valor,'yunes')
 assert.equal(q('¿Dónde está el violín de mi tía?').valor,'vestíbulo')
 assert.equal(q('¿A quién le dejé el violín de mi abuelo?').estado,'desconocido')
})
test('Dos beneficiarios en una sola predicación, consulta en ambos sentidos',()=>{
 const q=relato('A Ori le preparé una tarta y a Elun unas croquetas.')
 assert.equal(q('¿Qué le preparé a Ori?').valor,'tarta')
 assert.equal(q('¿A quién le preparé las croquetas?').valor,'elun')
})
test('El grupo anunciado aporta el núcleo que omite un artículo',()=>{
 const q=relato('Conozco a dos músicos.', 'La del coro se llama Zahir.', 'El del puerto toca jazz.')
 const d=q('¿Cómo se llama la música del coro?')
 assert.equal(d.valor,'zahir')
 assert.equal(d.evidencia.length,2)
 assert.equal(q('¿Cómo se llama el músico del puerto?').estado,'desconocido')
 assert.equal(q('¿Cómo se llama la periodista del coro?').estado,'desconocido')
})
test('Se puede invertir un eje sin cambiar el referente',()=>{
 const q=relato('El timbre está delante del espejo y detrás de la puerta.')
 assert.equal(q('¿Qué hay delante del timbre?').valor,'puerta')
 assert.equal(q('¿Qué hay detrás del timbre?').valor,'espejo')
 assert.equal(q('¿Qué hay detrás de la puerta?').valor,'timbre')
})
test('El único tema permite recuperar una parte, con evidencia del supuesto',()=>{
 const q=relato('Me regalaron una guitarra.', 'La funda es amarilla.')
 const d=q('¿De qué color es la funda de la guitarra?')
 assert.equal(d.valor,'amarillo')
 assert.equal(d.evidencia.length,2)
 assert.equal(q('¿De qué color es la funda de la flauta?').estado,'desconocido')
})
test('Una medición solo se atribuye al referente pedido',()=>{
 const q=relato('La viga lateral mide cinco metros.', 'La viga central está mojada.')
 assert.equal(q('¿Cuánto mide la viga lateral?').valor,'cinco metros')
 assert.equal(q('¿Cuánto mide la viga central?').estado,'desconocido')
})
test('Privacidad, pausa, negación y atribución restringen la lectura',()=>{
 const m=crearSemantica72()
 m.turno('Arti no vive en Bilbao.')
 m.turno('Bel afirma que Arti vive en Riga.')
 assert.equal(m.consulta('Arti','residencia').estado,'desconocido')
 for(const [t,p] of [['Bina vive en Quito.',true],['No guardes esto. Bina vive en Quito.',false]]){
  m.turno('Arti vive en Praga.')
  assert.equal(m.consulta('Arti','residencia').valor,'praga')
  m.turno(t,p)
  assert.deepEqual(m.exportar().hechos,[])
 }
})
