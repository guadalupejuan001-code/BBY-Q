import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarLineaTiempo58 as leer} from '../app/lineaTiempo58.mjs'

function respuesta(q,...pasos){
 const intercambios=Object.freeze([...pasos,q])
 const r=leer(q,{intercambios})
 if(!r.length)return null
 assert.equal(r.length,1)
 assert.equal(r[0].verificado,true)
 assert.ok(!r[0].fuentes.includes(q))
 assert.ok(r[0].criterios.length)
 return r[0].respuesta
}
test('el punto de corte determina quién custodiaba un objeto y resuelve la devolución',()=>{
 const pasos=['El jueves Teresa le pasó una lupa a Darío.','El viernes él se la entregó a su prima Alba. Ella se la devolvió esa tarde.','El sábado Darío le devolvió la lupa a Teresa.']
 assert.equal(respuesta('¿Quién tenía la lupa antes de que Alba la recibiera?',...pasos),'Darío.')
 assert.equal(respuesta('¿Quién tenía la lupa después de que Alba la recibiera?',...pasos),'Alba.')
 assert.equal(respuesta('¿Quién tenía la lupa al finalizar el viernes?',...pasos),'Darío.')
 assert.equal(respuesta('¿Quién tenía la lupa al terminar el sábado?',...pasos),'Teresa.')
 assert.equal(respuesta('¿Quién tenía la lupa al terminar el martes?',...pasos),null)
 assert.equal(respuesta('¿Quién tenía la lupa antes de que Alba la recibiera?',...pasos,'Teresa le pasó la lupa a Alba.'),null)
})
test('coordina destinos sin combinar objetos y sin adelantar una mudanza',()=>{
 const pasos=['El martes Félix guardó la bici en el sótano y el chaleco en el cajón.','El miércoles él encontró el chaleco y lo colgó en la entrada.','El jueves Félix lo dejó en la silla.']
 assert.equal(respuesta('¿Dónde estaba el chaleco al terminar el martes?',...pasos),'Cajón.')
 assert.equal(respuesta('¿Dónde estaba el chaleco al terminar el miércoles?',...pasos),'Entrada.')
 assert.equal(respuesta('¿Dónde estaba la bici al acabar el martes?',...pasos),'Sótano.')
 assert.equal(respuesta('¿Dónde estaba el libro al acabar el martes?',...pasos),null)
})
test('mantiene dos trayectos separados y exige un destino de referencia único',()=>{
 const pasos=['Laura se reunió con su hermano Mario.','Ella entró en la escuela y él fue al gimnasio.','Mario llegó al parque y Laura fue al hospital.']
 assert.equal(respuesta('¿Dónde estuvo Mario antes de ir al parque?',...pasos),'Gimnasio.')
 assert.equal(respuesta('¿Dónde estuvo Laura antes de ir al hospital?',...pasos),'Escuela.')
 assert.equal(respuesta('¿Dónde estuvo Laura antes de ir al hospital?',...pasos,'Laura fue al hospital.'),null)
})
test('un cambio de fecha atraviesa la semana y una petición pendiente se excluye',()=>{
 const q='¿Para qué día quedó la cita?'
 const pasos=['Nora agendó una cita para el lunes.','Pidió adelantar la cita dos días.']
 assert.equal(respuesta(q,...pasos),null)
 assert.equal(respuesta(q,...pasos,'La oficina aceptó el cambio.'),'Sábado.')
 assert.equal(respuesta(q,pasos[0],'Nora retrasó la cita tres días.'),'Jueves.')
})
test('deduce un orden solo cuando las relaciones lo fijan',()=>{
 const q='¿Quién entró en segundo lugar?'
 const pasos=['Tres atletas entraron en el estadio.','Cuando entró José, Eva ya estaba dentro.']
 assert.equal(respuesta(q,...pasos),null)
 assert.equal(respuesta(q,...pasos,'La última en entrar fue Ada.'),'José.')
 assert.equal(respuesta(q,...pasos,'La última en entrar fue Ada. José entró antes que Eva.'),null)
})
test('conecta propiedades con el recipiente que contiene la pieza',()=>{
 const q='¿De qué color era la caja que contenía el sello?'
 const pasos=['Elena y Raúl llevaron sus cajas. La de Elena era blanca y la de Raúl era azul.','Elena puso el sello en la caja de Raúl.']
 assert.equal(respuesta(q,...pasos),'Azul.')
 assert.equal(respuesta(q,...pasos,'Luego lo sacó.'),null)
})
test('registra permutas por ronda, sin adelantar el siguiente resultado',()=>{
 const pasos=['En la primera ronda del lunes, Óscar usó el arco y Eva la lanza.','En la segunda ronda intercambiaron las armas.','En la tercera ronda intercambiaron las armas.']
 assert.equal(respuesta('¿Qué arma usó Eva en la segunda ronda del lunes?',...pasos),'Arco.')
 assert.equal(respuesta('¿Qué arma usó Eva en la tercera ronda del lunes?',...pasos),'Lanza.')
 assert.equal(respuesta('¿Qué arma usó Eva en la tercera ronda del jueves?',...pasos),null)
})
test('una duda, un supuesto y un dato privado no constituyen evidencia',()=>{
 const q='¿Quién tenía el mapa al terminar el lunes?'
 for(const s of ['¿El lunes Rui le dio el mapa a Sol?','Si el lunes Rui le dio el mapa a Sol.','Esto es privado. El lunes Rui le dio el mapa a Sol.'])assert.equal(respuesta(q,s),null)
})
test('hace visible un enlace de pronombre inferido y excluye pares indistinguibles',()=>{
 const q='¿De qué color era la caja que contenía el sello?'
 const datos='La de ella era negra y la de él era blanca. Diego puso el sello en la caja de Lidia.'
 assert.match(respuesta(q,'Lidia y Diego llevaron sus cajas.',datos),/Negra, si «ella» se refiere a Lidia/)
 assert.equal(respuesta(q,'Lidia y Elia llevaron sus cajas.',datos),null)
})
test('una devolución sin destinatario usa el intercambio previo solo si es compatible',()=>{
 const q='¿Quién tenía la pulsera al terminar el martes?'
 const s='El martes Bea le prestó la pulsera a Hugo.'
 assert.equal(respuesta(q,s,'Él se la devolvió.'),'Bea.')
 assert.equal(respuesta(q,s,'Él se lo devolvió.'),null)
 assert.equal(respuesta(q,s,'Hugo se la devolvió a su vecino.'),null)
 assert.equal(respuesta(q,s,'Leo le entregó la pulsera a Juan.'),null)
})
