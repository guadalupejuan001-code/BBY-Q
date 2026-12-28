import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'

// Cada pregunta se lanza sobre una copia persistible de la historia.
// Las premisas de la respuesta deben seguir allí con el mismo identificador.
function historia(...frases){
 const g=crearSemantica72()
 for(const s of frases)g.turno(s)
 return q=>{
  const datos=JSON.parse(JSON.stringify(g.exportar()))
  const copia=crearSemantica72()
  copia.cargar(datos)
  assert.ok(copia.turno(q),q)
  const respuesta=copia.detalle()
  assert.deepEqual(copia.exportar(),datos)
  if(respuesta.valor!==null)assert.ok(respuesta.evidencia.length)
  for(const f of respuesta.evidencia)assert.deepEqual(f,datos.hechos[f.id-1])
  return respuesta
 }
}

test('Plazo, reloj y demora son tres hechos independientes',()=>{
 for(const [limite,duracion,ok,margen] of [['doce',34,true,11],['doce',49,false,4],['trece',49,true,56]]){
  const q=historia('El ferry parte a las '+limite+'. Son las once y cuarto. El taxi tarda '+duracion+' minutos.')
  const r=q('Si el taxi sale ya, ¿alcanzo el ferry?')
  assert.equal(r.valor,ok)
  assert.match(r.texto,new RegExp(margen+' minutos'))
  assert.deepEqual(r.evidencia.map(f=>f.sujeto),['ahora','ferry','taxi'])
 }
})
test('Llegada con cambio de día, unidad singular y duración omitida',()=>{
 const q=historia('El ferry sale a las once y cuarto de la noche.','El trayecto dura una hora y media.')
 const r=q('¿A qué hora llega el ferry?')
 assert.equal(r.texto,'0:45 (+1 d).')
 assert.equal(r.evidencia.length,2)
 assert.equal(q('¿A qué hora sale el ferry?').texto,'23:15.')
 const falta=historia('El vuelo sale a las 15:10.')
 assert.equal(falta('¿A qué hora llega el vuelo?').estado,'desconocido')
})
test('La duración sin sujeto no elige entre dos servicios',()=>{
 const q=historia('El avión parte a las ocho.','El tren parte a las diez.','El viaje dura una hora.')
 for(const s of ['avión','tren'])assert.equal(q('¿A qué hora llega el '+s+'?').valor,null)
 const r=historia('El avión parte a las ocho.','El tren parte a las diez.','El avión tarda cincuenta minutos.')
 assert.equal(r('¿A qué hora llega el avión?').texto,'8:50.')
 assert.equal(r('¿A qué hora llega el tren?').valor,null)
})
test('Citas abreviadas recuperan el complemento y conservan el día anterior',()=>{
 const q=historia('La cita con Irene era el jueves.','Ahora la cita es el sábado.')
 assert.equal(q('¿Qué día voy a ver a Irene?').valor,'sábado')
 assert.equal(q('¿Qué día era antes la cita?').valor,'jueves')
 assert.equal(q('¿Qué día es la cita con Juan?').valor,null)
})
test('La semana admite preguntas en ambos sentidos y cruce del domingo',()=>{
 const q=historia('Ayer era sábado.')
 assert.equal(q('¿Qué día es hoy?').valor,'domingo')
 assert.equal(q('¿Qué día será pasado mañana?').valor,'martes')
})
test('Las preferencias se ligan a una clase y una persona',()=>{
 const q=historia('Mi bebida favorita es la horchata.', 'La bebida favorita de Nora es el té.', 'Mi flor preferida es la rosa.')
 assert.equal(q('¿Qué bebida prefiero yo?').valor,'horchata')
 assert.equal(q('¿Cuál es la bebida favorita de Nora?').valor,'té')
 assert.equal(q('¿Cuál es mi flor preferida?').valor,'rosa')
 assert.equal(q('¿Cuál es la flor preferida de Nora?').valor,null)
})
test('El parentesco se compone con el vínculo de referencia',()=>{
 for(const [v,r] of [['hermano','tío'],['padre','abuelo'],['madre','abuela']]){
  const q=historia('Luz es mi madre.', 'Rene es '+v+' de Luz.')
  const d=q('¿Qué parentesco tiene Rene conmigo?')
  assert.equal(d.valor,r)
  assert.equal(d.evidencia.length,2)
 }
})
test('Un préstamo cambia las manos, una devolución revierte la posesión',()=>{
 const base=['Compré una revista.', 'Se la he prestado a Lia.']
 const q=historia(...base,'Todavía no me la ha devuelto.')
 assert.equal(q('¿A quién se la presté?').valor,'lia')
 assert.equal(q('¿Quién la tiene?').valor,'lia')
 assert.equal(q('¿De quién es la revista?').valor,'yo')
 const r=historia(...base,'Ella me la devolvió.')
 assert.equal(r('¿Quién la tiene?').texto,'Tú.')
 assert.equal(r('¿Quién la tenía antes?').valor,'lia')
})
test('Los objetos restantes dependen de sus recipientes y de la retirada',()=>{
 for(const [fuera,dentro] of [['mapa','sobre'],['sobre','mapa']]){
  const q=historia('En el cajón había un mapa y un sobre.', 'Retiré el '+fuera+'.')
  const r=q('¿Qué queda en el cajón?')
  assert.equal(r.valor,dentro)
  assert.equal(r.evidencia.length,3)
 }
 const q=historia('En el cajón había un mapa y un sobre.', 'No retiré el mapa.')
 assert.equal(q('¿Qué queda en el cajón?').estado,'ambiguo')
})
test('Extremos opuestos, bifurcación y ciclo en una medida',()=>{
 const a='Inés es más rápida que Nuria.'
 const q=historia(a,'Ada es más lenta que Nuria.')
 assert.equal(q('¿Quién es la más rápida?').valor,'inés')
 assert.equal(q('¿Quién es la más lenta?').valor,'ada')
 assert.equal(historia(a,'Lia es más rápida que Nuria.')('¿Quién es la más rápida?').estado,'ambiguo')
 assert.equal(historia(a,'Nuria es más rápida que Inés.')('¿Quién es la más rápida?').estado,'contradiccion')
})
test('Orientaciones relativas en pasos de 45 grados',()=>{
 const q=historia('Estoy mirando al sur.', 'Giro noventa grados a la derecha.', 'Giro media vuelta.')
 assert.equal(q('¿Hacia dónde miro?').valor,'este')
 assert.equal(q('¿Hacia dónde miro?').evidencia.length,3)
})
test('Una relación nominal explícita permite recuperar el argumento omitido',()=>{
 const q=historia('La capital de Nidia es Taro.', 'Jieve es la capital de Ulmo.', 'Voy a Nidia.')
 assert.equal(q('¿Cuál es la capital de ese país?').valor,'taro')
 assert.equal(q('¿Cuál es la capital de Ulmo?').valor,'jieve')
 assert.equal(q('¿Cuál es la capital de Quira?').valor,null)
})
test('Privacidad, pausas y reinicios no dejan referencias ni premisas',()=>{
 for(const [s,p] of [['No lo anotes. Me regalaron una vela.',false],['Mi revista es azul.',true],['/nuevo',false]]){
  const m=crearSemantica72()
  m.turno('Compré una revista.')
  m.turno('Se la presté a Lia.')
  assert.ok(m.exportar().hechos.length)
  m.turno(s,p)
  assert.deepEqual(m.exportar(),crearSemantica72().exportar())
 }
})
