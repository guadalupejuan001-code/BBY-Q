import test from 'node:test'
import assert from 'node:assert/strict'
import {crearSucesos59} from '../app/sucesos59.mjs'

function historia(...datos){
 const {turno}=crearSucesos59()
 for(const s of datos)assert.equal(turno(s),null,s)
 return turno
}

test('La fecha corresponde a la persona y al objeto de la salida',()=>{
 const q=historia('El miércoles llevé a mi hermana al colegio.','El jueves llevé a mi hermano al estadio.')
 assert.equal(q('¿Qué día llevé a mi hermana?'),'Miércoles.')
 assert.equal(q('¿Qué día de la semana llevé al hermano?'),'Jueves.')
 assert.equal(q('¿Cuándo llevé a mi padre?'),null)
 assert.equal(q('¿Dónde llevé a mi hermana?'),'En el colegio.')
})

test('Dos personas y dos objetos en distintos días mantienen sus propias pistas',()=>{
 const q=historia('El sábado Irene compró un mapa en el mercado.','El martes Damián compró un mapa en el puerto.')
 assert.equal(q('¿Dónde compró Irene el mapa?'),'En el mercado.')
 assert.equal(q('¿Cuándo compró Damián su mapa?'),'Martes.')
 assert.equal(q('¿Dónde compró Irene la revista?'),null)
 assert.equal(q('¿Dónde compró Irene el mapa el martes?'),null)
})

test('La construcción involuntaria permite recuperar el objeto olvidado',()=>{
 const q=historia('Se me quedaron las gafas en el tranvía.', 'Se me olvidó mi cartera en la oficina.')
 assert.equal(q('¿Dónde dejé mis gafas?'),'En el tranvía.')
 assert.equal(q('¿En qué lugar dejé la cartera?'),'En la oficina.')
 assert.equal(q('¿Dónde dejé la bufanda?'),null)
})

test('La reprogramación y la ejecución son acontecimientos distintos',()=>{
 const q=historia('El viernes llamé a Julia.', 'Quedamos en ir al teatro el lunes.')
 assert.equal(q('¿Cuándo fuimos al teatro?'),null)
 assert.equal(q('Pasamos la salida al martes.'),null)
 assert.equal(q('¿Qué día fuimos al teatro?'),null)
 assert.equal(q('Ese día sí fuimos.'),null)
 assert.equal(q('¿Cuándo fuimos al teatro?'),'Martes.')
 assert.equal(q('¿Cuándo fuimos al parque?'),null)
})

test('Una ejecución comunicada en la misma intervención adopta la fecha revisada',()=>{
 const q=historia('Acordamos ir a la piscina el jueves.', 'Al final movimos el paseo al domingo y ese día sí fuimos.')
 assert.equal(q('¿Cuándo fuimos a la piscina?'),'Domingo.')
})

test('Una cancelación impide atribuir otra salida al compromiso anterior',()=>{
 for(const final of ['Se canceló la salida.', 'Suspendimos el paseo.', 'Al final no fuimos.']){
  const q=historia('Quedamos de ir al acuario el miércoles.',final,'Ese día sí fuimos.')
  assert.equal(q('¿Cuándo fuimos al acuario?'),null)
 }
})

test('Una posibilidad y una pregunta no constituyen evidencia de una visita',()=>{
 const q=historia('Tal vez fuimos al jardín el sábado.', 'Si fuimos el viernes, llovió.', 'No recuerdo si fui al jardín el lunes.')
 assert.equal(q('¿El miércoles fuimos al jardín?'),null)
 assert.equal(q('¿Cuándo fuimos al jardín?'),null)
 assert.equal(q('¿Cuándo fui al jardín?'),null)
})

test('La entrega usa el encuentro más reciente y el destinatario identificado',()=>{
 const q=historia('Fui con Inés al puerto.', 'Ahí compramos una postal para Mario.',
  'Luego pasamos por el restaurante.', 'Nos encontramos con Mario en la biblioteca.', 'Allí mismo Inés le dio la postal.')
 assert.equal(q('¿Dónde recibió Mario su postal?'),'En la biblioteca.')
 assert.equal(q('¿Dónde recibió Inés su postal?'),null)
 assert.equal(q('¿Dónde recibió Mario su libro?'),null)
})

test('Comprar algo para alguien no demuestra que lo haya recibido',()=>{
 const q=historia('El martes compré una taza para Lucía en la feria.', 'Ahí le di la taza.')
 assert.equal(q('¿Dónde recibió Lucía su taza?'),null)
})

test('La entrega expresa conserva el emplazamiento, el día y el destinatario',()=>{
 const q=historia('El viernes Alba le entregó un paquete a Saúl en la estación del tren.')
 assert.equal(q('¿Dónde recibió Saúl su paquete?'),'En la estación del tren.')
 assert.equal(q('¿En qué fecha recibió Saúl el paquete?'),'Viernes.')
 assert.equal(q('¿Dónde recibió Alba el paquete?'),null)
})

test('Una repetición sin pistas suficientes deja abierta la pregunta',()=>{
 const q=historia('El martes fui a la playa.', 'El viernes fui a la playa.')
 assert.equal(q('¿Cuándo fui a la playa?'),null)
})

test('La ubicación final sigue al último traslado explícito del mismo objeto',()=>{
 const q=historia('Dejé la mochila en el balcón.', 'Me la llevé al despacho.', 'Allí la dejé.')
 assert.equal(q('¿Dónde quedó la mochila?'),'En el despacho.')
 assert.equal(q('¿Dónde quedó el bolso?'),null)
})

test('El borrado, los perfiles independientes y los relatos imaginados no aportan hechos',()=>{
 const a=crearSucesos59(),b=crearSucesos59()
 a.turno('El jueves fui al parque.')
 assert.equal(a.turno('¿Cuándo fui al parque?'),'Jueves.')
 assert.equal(b.turno('¿Cuándo fui al parque?'),null)
 a.borrar()
 assert.equal(a.turno('¿Cuándo fui al parque?'),null)
 a.turno('Soñé que el lunes fui al parque.')
 assert.equal(a.turno('¿Cuándo fui al parque?'),null)
 for(const x of [5,[],null,'/salir','x'.repeat(720)])assert.equal(a.turno(x),null)
})

test('Un cambio dudoso no permite afirmar ni la fecha antigua ni la propuesta',()=>{
 const q=historia('Quedamos en ir al lago el martes.', 'Quizás cambiamos la salida al viernes.', 'Ese día sí fuimos.')
 assert.equal(q('¿Cuándo fuimos al lago?'),null)
})

test('Una fecha imaginada no desplaza a la que se pregunta expresamente como real',()=>{
 const q=historia('El viernes fui al mercado.', 'Soñé que el domingo fui al mercado.')
 assert.equal(q('¿Cuándo fui al mercado en realidad?'),'Viernes.')
 assert.equal(q('¿Cuándo fui al mercado en el sueño?'),null)
})

test('Una estancia confirmada no se confunde con el destino deseado',()=>{
 const q=historia('Planeábamos ir a París el martes.', 'Pasamos todo el martes en San Sebastián, donde estudiamos.',
  'Mi padre propuso viajar a París la próxima semana.')
 assert.equal(q('¿En qué ciudad pasamos ese martes? Solo la ciudad.'),'San Sebastián.')
 assert.equal(q('¿Dónde pasamos el miércoles?'),null)
})

test('La falta de noticias no confirma ni niega una visita y una confirmación posterior la sustituye',()=>{
 const q=historia('Quizá vendría nuestra amiga.', 'Desde entonces seguimos sin noticias.')
 assert.equal(q('¿Se sabe si vino de visita?'),'No se sabe.')
 assert.equal(q('¿Se sabe si abrieron?'),null)
 assert.equal(q('Al final vino.'),null)
 assert.equal(q('¿Se sabe si vino de visita?'),null)
})

test('Una entrega pendiente mantiene la duda hasta que consta una recepción',()=>{
 const q=historia('Es posible que mañana lleguen los recambios. Tal vez nos entreguen el pedido.',
  'No tengo confirmación.')
 assert.equal(q('¿Qué podemos concluir de la entrega?'),'No se sabe.')
 assert.equal(q('Llegaron los recambios.'),null)
 assert.equal(q('¿Qué podemos concluir de la entrega?'),null)
})

test('La posesión se atribuye a una entrega conocida y no a una transferencia propuesta',()=>{
 const q=historia('Presté mi cámara a Inés.','Quizá Inés se la preste a Lucas.')
 assert.equal(q('¿Quién tiene la cámara?'),'Inés.')
 assert.equal(q('¿Quién tiene el trípode?'),null)
 assert.match(q('Después del viaje, ¿quién tenía la cámara?'),/No puedo confirmar/)
 assert.equal(q('Inés me devolvió la cámara.'),null)
 assert.equal(q('¿Quién tiene la cámara?'),null)
})
