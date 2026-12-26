import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCalculo64} from '../codigo37/app/calculo64.mjs'
const preguntar=(...qs)=>qs.map(crearCalculo64().turno).at(-1)
function verificar(qs,patron){
 const r=preguntar(...qs)
 assert.equal(r?.estado,'comprobado',qs.join(' · '))
 assert.ok(r.prueba)
 assert.match(r.texto,patron)
}
test('Una fuente puede equivocarse o acertar. Comprueba con los dos operandos',()=>{
 for(let i=2;i<=24;i++){
  const a=11*i+2,b=i+4
  for(const [op,v] of [['+',a+b],['-',a-b],['×',a*b],['÷',a]]){
   const x=op==='÷'?a*b:a
   const correcto=i%2===0
   const texto='Según Gabriela, '+x+' '+op+' '+b+' = '+(v+(correcto?0:1))+'. ¿Es cierto?'
   verificar([texto],new RegExp('= '+v+'\\. .*es '+(correcto?'correcta':'incorrecta')))
  }
 }
 verificar(['Quien te orienta asegura que 13 veces 12 son 155.', '¿Puedes comprobarlo?'],/156.*No coincide con 155/)
 verificar(['Un tutor afirma que 17 menos 9 da 8.', 'Verifica el resultado.'],/8.*Coincide con 8/)
 assert.equal(preguntar('Según Marina, 25 + 6 = 31 kilogramos. ¿Es cierto?'),null)
 assert.equal(preguntar('Según Marina, 25 + 6 = 31 y 3 + 2 = 7. ¿Es cierto?'),null)
})
test('Cambiar de asunto separa una operación nueva de referencias al valor anterior',()=>{
 const c=crearCalculo64()
 const xs=['¿Quién dirige la expedición?', 'Cambiemos de tema, calcula 39 + 23.', 'Réstale 7 al número anterior.', 'Multiplica ese resultado por 4.', 'Divide el resultado entre 5.', 'Súmale 8 al total que acabas de calcular.']
 const respuestas=xs.map(c.turno)
 assert.equal(respuestas[0],null)
 for(const [j,v] of [62,55,220,44,52].entries())assert.match(respuestas[j+1]?.texto,new RegExp('= '+v+'\\.'))
 assert.equal(c.turno('Otra pregunta, ¿y el doble?'),null)
 verificar(['Otro tema, resuelve 16 × 31 por favor.'],/496/)
})
test('Diferencias de recuentos, porcentaje complementario y cobertura de un pedido',()=>{
 verificar(['Inicialmente conté 49 carpetas. Al volver a abrir había 33.', '¿Cuántas carpetas faltan?'],/16 carpetas/)
 verificar(['Revisamos 80 recibos y 12 tenían defectos.','¿Qué porcentaje de los recibos estaba bien?'],/85 %/)
 verificar(['Revisamos 80 recibos y 12 tenían defectos.','¿Qué porcentaje de los recibos tenía defectos?'],/15 %/)
 verificar(['Debo preparar 9 cajas de cinco libros cada una. Ya tengo 29 libros.', '¿Cuántos me faltan?'],/16 libros/)
 assert.equal(preguntar('Debo armar 9 cajas de cinco libros cada una. Ya tengo 35 hojas.', '¿Cuántos me faltan?'),null)
})
test('Precio unitario, segundo día e ingreso bruto sin asumir costos',()=>{
 verificar(['Una bolsa con 7 peras cuesta 56 pesos.', '¿Cuánto cuesta una pera?', '¿Y cuánto serían 13 peras?'],/104 pesos/)
 verificar(['Ayer preparé 24 pizzas y hoy preparé el triple que ayer.', '¿Cuántas pizzas hice en total?'],/96 pizzas/)
 const primer='Vendí 9 collares por 15 euros cada uno.'
 const r=preguntar(primer, '¿Cuál es la ganancia neta?')
 assert.equal(r?.estado,'pendiente');assert.match(r.texto,/135 euros.*[Ff]alta el costo/)
 verificar([primer,'Gasté 38 euros en total. ¿Cuánto gané?'],/97 euros/)
})
test('Duraciones en la misma franja horaria y revisión de la segunda duración',()=>{
 verificar(['El viaje comenzó a las 8 de la mañana y terminó a las 9 y cuarto de la mañana.', '¿Cuántos minutos tardó?'],/75 minutos/)
 verificar(['La copia tardaba 75 segundos y ahora tarda 52 segundos.', '¿Cuántos segundos ahorré?', 'Rectifico, ahora tarda 46 segundos. ¿Cuánto ahorro en segundos?'],/29 segundos/)
})
test('Cambiar la pregunta conserva las medidas cuando el objeto es el mismo',()=>{
 verificar(['El rectángulo tiene 15 cm de largo por 8 cm de ancho. ¿Cuál es el área?', 'Olvida el área. ¿Qué perímetro tiene el mismo rectángulo?'],/46 cm/)
 verificar(['Un carrito va a 12 metros por segundo durante 8 segundos.','¿Qué distancia recorrió en metros?'],/96 m/)
 verificar(['Un bloque de 200 gramos ocupa 50 centímetros cúbicos. Calcula la densidad.', 'Si lo divido en 4 partes iguales y es homogéneo, ¿cambia la densidad?'],/se mantiene en 4 g\/cm³/)
 verificar(['Un circuito tiene una resistencia de 7 ohms y 21 volts. ¿Qué corriente circula?', '¿Qué es la gravedad?', 'Regresemos al circuito. Conserva los 21 volts y sube la resistencia a 9 ohms. ¿Cuántos amperes pasan?'],/2\.333333333 A/)
})
