import test from 'node:test'
import assert from 'node:assert/strict'
import {relato56} from '../app/relato56.mjs'

function contarHistoria(frase) {
 const r=relato56()
 const preguntar=q=>r.turno(q)?.texto
 assert.ok(preguntar(frase),frase)
 return {r,preguntar}
}

function sinEvidencia(preguntar,...consultas) {
 for(const q of consultas)assert.match(preguntar(q),/^No lo sé\./u,q)
}

test('Recombinar historias cambia las respuestas y mantiene juntas todas las pistas',()=>{
 const variantes=[
  ['pintó','cuadros','Rosa','Javier','en el taller','en la terraza'],
  ['guardó','canicas','Alba','Diana','en el cofre','en el cajón'],
  ['escribió','cuentos','Álvaro','Bea','en la biblioteca','en casa']
 ]
 for(const [v,obj,a,b,l,m] of variantes){
  for(const [x,y] of [[a,b],[b,a]]){
   const {preguntar:p}=contarHistoria('El miércoles '+x+' '+v+' cuatro '+obj+' '+l+'. El viernes '+y+' '+v+' seis '+obj+' '+m+'.')
   const uno=v+' cuatro '+obj+' '+l+' el miércoles'
   const dos=v+' seis '+obj+' '+m+' el viernes'
   assert.equal(p('¿Quién '+uno+'?'),x+'.')
   assert.equal(p('¿Quién '+dos+'?'),y+'.')
   assert.match(p('¿'+x+' '+uno+'?'),/^Sí\./u)
   assert.ok(p('¿Qué '+v+' '+x+' '+l+' el miércoles?').includes('cuatro '+obj))
   assert.equal(p('¿Dónde '+v+' '+y+' seis '+obj+' el viernes?'),m+'.')
   assert.equal(p('¿Qué día '+v+' '+x+' cuatro '+obj+' '+l+'?'),'el miércoles.')
   sinEvidencia(p,'¿'+x+' '+dos+'?', '¿Quién '+v+' seis '+obj+' '+l+'?',
    '¿Quién '+v+' cuatro '+obj+' el viernes?', '¿Qué '+v+' '+x+' '+m+'?',
    '¿Dónde '+v+' '+x+' seis '+obj+'?', '¿Quién '+v+' cuatro mapas '+l+'?')
  }
 }
})

test('Una pregunta corta sustituye la persona sin borrar la fecha, objeto o lugar',()=>{
 const {r,preguntar:p}=contarHistoria('El lunes Ana compró una paleta en la tienda. El martes Luis compró tres paletas en el parque.')
 assert.equal(p('¿Cuántas paletas compró Ana?'),'1 paleta.')
 assert.equal(p('¿Y Luis?'),'3 paletas.')
 assert.equal(p('¿Y Ana?'),'1 paleta.')
 assert.equal(p('¿Cuántas paletas compró Ana el lunes?'),'1 paleta.')
 sinEvidencia(p,'¿Y Luis?')
 assert.equal(p('¿Dónde compró Luis las paletas?'),'en el parque.')
 assert.equal(p('¿Y Ana?'),'en la tienda.')
 sinEvidencia(p,'¿Y Iris?','¿Cuántas paletas compró el vecino?')
 assert.equal(r.estado().acciones,2)
 r.borrar()
 assert.equal(p('¿Y Ana?'),undefined)
})

test('Una corrección reemplaza el evento indicado, sin arrastrar una hipótesis',()=>{
 const {r,preguntar:p}=contarHistoria('Dani esperó en la entrada norte. Sofía esperó en la entrada sur.')
 assert.equal(p('¿Dónde esperó Dani?'),'en la entrada norte.')
 assert.equal(p('¿Y Sofía?'),'en la entrada sur.')
 p('Perdón, me equivoqué. Sofía esperó en la entrada oeste.')
 p('Imagina que Sofía esperó en la entrada este.')
 assert.equal(r.estado().acciones,2)
 assert.equal(p('Entonces, ¿dónde esperó Sofía al final?'),'en la entrada oeste.')
 assert.equal(p('¿Quién esperó en la entrada oeste?'),'Sofía.')
 sinEvidencia(p,'¿Quién esperó en la entrada sur?', '¿Sofía esperó en la entrada este?')
 assert.equal(p('¿Dónde esperó Dani?'),'en la entrada norte.')
})

test('Corregir una cantidad en cierto día conserva la del resto de días',()=>{
 const {preguntar:p}=contarHistoria('El martes Gina compró cinco peras en el bazar. El lunes Gina compró dos peras en la plaza.')
 p('Corrijo, el martes Gina compró tres peras en el bazar.')
 assert.equal(p('¿Cuántas peras compró Gina el lunes?'),'2 peras.')
 assert.equal(p('¿Cuántas peras compró Gina el martes?'),'3 peras.')
 sinEvidencia(p,'¿Quién compró cinco peras?', '¿Gina compró tres peras el lunes?')
})

test('Solo una negación explícita del mismo hecho permite decir que no ocurrió',()=>{
 const {preguntar:p}=contarHistoria('Ana no compró pan en la plaza. Elena compró pan en la tienda.')
 assert.match(p('¿Ana compró pan en la plaza?'),/^No\. Ana no compró pan en la plaza\./u)
 assert.match(p('¿Compró Elena pan en la tienda?'),/^Sí\./u)
 assert.equal(p('¿Quién no compró en la plaza?'),'Ana.')
 assert.equal(p('¿Quién compró pan?'),'Elena.')
 sinEvidencia(p,'¿Ana compró pan en la tienda?', '¿Elena compró pan en la plaza?',
  '¿Ana compró leche en la plaza?', '¿Quién compró pan ayer?', '¿Quién comprará pan?')
})

test('Cancelar un plan respeta los planes de otras cantidades y lugares',()=>{
 const {preguntar:p}=contarHistoria('Mañana Zoe comprará tres libros en la librería. Mañana Zoe comprará dos libros en el bazar.')
 p('Mañana Zoe no comprará tres libros en la librería.')
 assert.equal(p('¿Quién comprará dos libros en el bazar?'),'Zoe.')
 assert.equal(p('¿Quién no comprará tres libros en la librería?'),'Zoe.')
 sinEvidencia(p,'¿Quién comprará tres libros en la librería?', '¿Quién compró dos libros en el bazar?',
  '¿Quién comprará dos libros en el bazar ayer?')
})

test('Las pistas del destinatario no sustituyen al sujeto',()=>{
 const {preguntar:p}=contarHistoria('Pablo regaló dos libros a Emma. Paula regaló tres libros a Héctor.')
 assert.equal(p('¿Quién regaló dos libros a Emma?'),'Pablo.')
 assert.equal(p('¿Cuántos libros regaló Paula a Héctor?'),'3 libros.')
 assert.match(p('¿Regaló Paula tres libros a Héctor?'),/^Sí\./u)
 sinEvidencia(p,'¿Quién regaló dos libros a Héctor?', '¿Qué regaló Paula a Emma?')
})

test('Conserva la persona gramatical y distingue nombres que también son verbos',()=>{
 const {preguntar:p}=contarHistoria('Yo compré leche en la tienda. Mi hermana compró pan en la feria.')
 assert.equal(p('¿Quién compró leche?'),'Tú.')
 assert.equal(p('¿Quién compró pan?'),'Tu hermana.')
 assert.equal(p('¿Dónde compré la leche?'),'en la tienda.')
 sinEvidencia(p,'¿Dónde compré el pan?')
 p('Leo compró tres revistas. Mario leyó un poema.')
 assert.match(p('¿Leo compró tres revistas?'),/^Sí\./u)
})

test('Una posesión conocida no oculta las de otras personas ni demuestra una fecha',()=>{
 const {preguntar:p}=contarHistoria('Alma tiene una libreta.')
 p('Clara tiene tres libretas.')
 assert.equal(p('¿Quién tiene una libreta?'),'Alma.')
 assert.equal(p('¿Quién tiene tres libretas?'),'Clara.')
 sinEvidencia(p,'¿Quién tiene dos libretas?', '¿Qué día tiene Clara tres libretas?', '¿Cuántas libretas tengo?')
 const {preguntar:q}=contarHistoria('El lunes Alma tenía dos libretas. El martes Alma tenía cinco libretas.')
 assert.match(q('¿Cuántas libretas tenía Alma el lunes?'),/2 libretas/u)
 assert.match(q('¿Cuántas libretas tenía Alma el martes?'),/5 libretas/u)
 sinEvidencia(q,'¿Cuántas libretas tenía Alma el jueves?')
})

test('Una coordinación hereda el verbo y día, nunca el lugar de otra persona',()=>{
 const {preguntar:p}=contarHistoria('Mañana Lola va a cantar en el teatro y Félix en el coro.')
 p('Hoy Lola canta en la sala y Félix en el jardín.')
 assert.equal(p('¿Dónde canta Félix hoy?'),'en el jardín.')
 assert.match(p('¿Dónde cantará Félix mañana?'),/en el coro/u)
 sinEvidencia(p,'¿Félix canta hoy en la sala?')
})

test('Un motivo explícito sigue ligado a su conducta tras otra acción',()=>{
 const {preguntar:p}=contarHistoria('A Mario le dio pena llegar tarde. Dejó el libro en el banco.')
 p('Se fue en tren porque llovía.')
 p('Elsa compró café porque tenía sueño.')
 assert.equal(p('¿Dónde dejó Mario el libro?'),'en el banco.')
 assert.match(p('¿Por qué se fue Mario en tren?'),/llovía/u)
 sinEvidencia(p,'¿Por qué se fue Mario en barco?')
})

test('La decisión final se distingue del deseo y del lugar omitido',()=>{
 const {preguntar:p}=contarHistoria('Isabel buscaba la mochila roja.')
 p('Terminó comprando la azul.')
 assert.equal(p('¿De qué color era la mochila que compró Isabel?'),'azul.')
 p('Para mañana acordaron en que Lara llevará la fruta, Abel las flores y Eva las cartas.')
 const r=p('¿Qué llevará Abel mañana al teatro?')
 assert.match(r,/No consta el lugar/u)
 assert.match(r,/las flores/u)
 assert.doesNotMatch(r,/fruta|cartas/u)
})

test('El saldo público distingue al hablante y devuelve una copia de los sucesos',()=>{
 const {r,preguntar:p}=contarHistoria('Sara ganó siete estrellas.')
 assert.equal(r.cantidadActual('estrellas'),null)
 p('Acabo de ganar tres estrellas.')
 p('Mañana ganaré cinco estrellas.')
 assert.equal(r.cantidadActual('estrellas'),3)
 const movimientos=r.sucesos()
 movimientos[1].cantidad=8
 movimientos[1].obj.baseSingular='mesa'
 assert.equal(r.cantidadActual('estrellas'),3)
 r.borrar()
 assert.equal(r.cantidadActual('estrellas'),null)
})

test('Una venta anterior y una entrega posible permanecen separadas',()=>{
 const {preguntar:p}=contarHistoria('Esta mañana tenía ocho revistas en la plaza.')
 p('Vendí tres antes de salir.')
 assert.match(p('Si esta tarde recibiera cuatro más, ¿cuántas revistas tendría en la plaza?'),/9 revistas/u)
 assert.match(p('¿Cuántas revistas me quedan de verdad?'),/5 revistas/u)
})

test('Conserva los sujetos al coordinar la primera persona con la tercera',()=>{
 const {preguntar:p}=contarHistoria('En la plaza, Tania vendió cuatro cuadros y yo vendí dos.')
 assert.equal(p('¿Cuántos cuadros vendió Tania?'),'4 cuadros.')
 assert.equal(p('¿Cuántos cuadros vendí?'),'2 cuadros.')
 const {preguntar:q}=contarHistoria('El concierto empezó a las tres. Luisa llegó a las cuatro y yo llegué a las cinco.')
 assert.equal(q('¿A qué hora llegó Luisa al concierto?'),'a las cuatro.')
})
