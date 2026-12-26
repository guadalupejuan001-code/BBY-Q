import test from 'node:test'
import assert from 'node:assert/strict'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'
import {crearInduccion69} from '../codigo37/app/inducir69.mjs'
import {consulta70} from '../codigo37/app/enlace70.mjs'
const caso='Si se conserva esa relación, con 7 ruedas, ¿cuántos destellos obtengo?'
const ejemplos='Dos ruedas dan cinco destellos y tres ruedas dan siete destellos.'
const respuestas=(...turnos)=>{
 const h=crearLenguaje67()
 return turnos.map(q=>h.turno(q))
}
test('Pregunta pendiente, unidades, rectificación y prueba de la operación',()=>{
 const [a,b,c,d,e,f]=respuestas(caso,'¿Y con 8 ruedas?','Por cada rueda salen 4 destellos.','Corrijo, multiplica por cinco.','¿Cómo lo comprobaste?','¿Y para 9?')
 assert.match(a,/falta la regla.*ruedas.*destellos/)
 assert.match(b,/Tengo 8 ruedas/)
 assert.match(c,/32 destellos/)
 assert.match(d,/40 destellos/)
 assert.match(e,/5 × 8 = 40/)
 assert.match(f,/45 destellos/)
})
test('La petición conserva la entrada aunque lleguen uno a uno los ejemplos',()=>{
 const r=respuestas(caso,'1 → 4.','3 → 8.','¿Y para 6?','¿Cómo lo sabes?')
 assert.match(r[1],/otra entrada/)
 assert.match(r[2],/16 destellos/)
 assert.match(r[3],/obtengo 14/)
 assert.match(r[4],/pendiente entre 1 y 3/)
 assert.match(respuestas(caso,ejemplos).at(-1),/15 destellos/)
 assert.match(respuestas(caso,'2 → 3, 4 → 5, 6 → 7.').at(-1),/8 destellos/)
 assert.match(respuestas(caso,'Dos luces por rueda.','Dos destellos por rueda.').at(-1),/14 destellos/)
})
test('Separación de contextos, privacidad y rechazo de premisas falsas',()=>{
 const mensaje='Cada rueda da 3 destellos.'
 for(const salir of ['/nuevo','/pausa','Olvida la regla.','Otro tema.','Esto es privado.','No registres mis datos.','¿Qué significa paleta?']){
  const r=respuestas(caso,salir,mensaje)
  assert.doesNotMatch(r.at(-1)||'',/21 destellos/,salir)
 }
 for(const peligro of ['Con esa regla, si tengo 9 destellos, ¿cuántas ruedas obtengo?', 'Con esa regla, si no tengo 9 ruedas, ¿cuántos destellos obtengo?', 'Con esa regla, si tengo 9 ruedas pero algunas están rotas, ¿cuántos destellos obtengo?'])
  assert.doesNotMatch(respuestas(caso,mensaje,peligro).at(-1)||'',/obtengo 27/)
 for(const origen of ['Es falso que 1 rueda da 3 destellos y 2 ruedas dan 6 destellos.', '1 rueda da 3 destellos y 2 ruedas dan 6 destellos. Ambos datos son falsos.'])
  assert.doesNotMatch(respuestas(origen,caso).at(-1)||'',/obtengo 21/)
 for(const m of ['Con esa regla, ¿cuántos destellos dan 3,5 ruedas?', 'No uses esa regla con 3 ruedas. ¿Cuántos destellos da?', 'Con esa regla, si tengo 4 o 5 ruedas, ¿cuántos destellos obtengo?'])assert.equal(consulta70(m),null)
})
test('Las dos cotas acompañan la inferencia, las notas de sesión y los casos nuevos',()=>{
 const s=crearLenguaje67()
 const datos='Aplica esta regla de 3 a 14 piezas. 4 piezas requieren 9 tornillos y 7 piezas requieren 15 tornillos.'
 assert.match(s.turno(datos),/3 a 14/)
 s.turno('/ancla69 piezas')
 for(const x of [2,3,8,14,15]){
  const y=s.turno('Aplica el mismo patrón a '+x+' maquetas.')
  if(x<3||x>14){assert.match(y,/fuera del intervalo/);assert.doesNotMatch(y,/obtengo \d+/)}
  else assert.ok(y.includes('obtengo '+(x*2+1)))
 }
 s.turno('Otro tema.')
 s.turno('/retoma69 piezas')
 assert.match(s.turno('¿Y para 15?'),/fuera del intervalo/)
 assert.match(s.turno('Otro ejemplo. 9 → 19.'),/3 a 14/)
 assert.match(s.turno('¿Y si tengo 2?'),/fuera del intervalo/)
 const h=crearInduccion69()
 assert.match(h.turno('Regla de 5 a 8 cajas. 4 cajas dan 12 luces y 6 cajas dan 18 luces.').texto,/fuera/)
})
test('Una restricción de validez no equivale a dejar de puntuar al pasar un umbral',()=>{
 const dentro='Cada ronda produce 7 puntos. Solo cuentan las primeras 6 rondas.'
 const limite='Cada ronda produce 7 puntos hasta 6 rondas inclusive.'
 const meta='Con esa regla y su mismo límite, para 9 viajes, ¿cuántos sellos sumo?'
 assert.match(respuestas(dentro,meta).at(-1),/cuentan 6.*42 sellos/)
 const r=respuestas(limite,meta,'¿Y con 6?','¿Y con 5?')
 assert.match(r[1],/fuera del intervalo/)
 assert.doesNotMatch(r[1],/42|63/)
 assert.match(r[2],/42 sellos/)
 assert.match(r[3],/35 sellos/)
 assert.match(respuestas(meta,limite).at(-1),/fuera del intervalo/)
 assert.match(respuestas('Cada viaje da 3 sellos con menos de 6 viajes.',meta,'¿Y con 6?').at(-1),/fuera del intervalo/)
})
test('Conservar la base fija solo como hipótesis explícita y en la misma unidad',()=>{
 const origen='El consumo tiene una parte fija de 4 litros y el resto es directamente proporcional al número de tandas.'
 const meta='Con el mismo modelo, 3 hornos consumen 10 litros. ¿Cuántos litros consumen 8 hornos?'
 const r=respuestas(origen,meta,'¿Cómo lo sabes?')
 assert.match(r[1],/Si .*4 litros.*20 litros/)
 assert.match(r[2],/Supuse/)
 assert.match(respuestas(origen,meta.replaceAll('litros','kilos')).at(-1),/Necesito/)
})
test('La asignación se resuelve por atributo, se rechazan nombres repetidos',()=>{
 const m='Admitimos solamente pases con una marca de espiral.'
 const q='Usa el mismo filtro. Lara tiene una marca de cruz, Abel una de espiral y Luna una de rombo. ¿Quién pasa?'
 assert.match(respuestas(m,q).at(-1),/^Pasa Abel\./)
 assert.match(respuestas(q,'Una marca de rombo.').at(-1),/^Pasa Luna\./)
 assert.doesNotMatch(respuestas(m,q.replace('Lara','Abel')).at(-1)||'',/^Pasa/)
})
test('Analogía funcional de selección sin conservar datos de comunicaciones',()=>{
 const h=crearLenguaje67()
 const q='¿Qué hace de tamiz si el celular silencia mensajes de desconocidos y permite los demás?'
 assert.match(h.turno(q),/filtro de mensajes.*Silencia.*desconocidos/)
 assert.doesNotMatch(h.turno('/prueba69'),/desconocidos|celular/)
 assert.doesNotMatch(h.turno(q+' Esto es privado.')||'',/filtro de mensajes/)
})
test('Llegadas con lugar, verbo de atención, modificador de orden y lista',()=>{
 const m='Los primeros en llegar salen primero.'
 const q='Llegaron a la oficina los sobres Turquesa, Mora y Nuez, en ese orden. ¿Quién sale primero?'
 assert.match(respuestas('Se atiende por orden de llegada.',q).at(-1),/Turquesa → Mora → Nuez/)
 assert.match(respuestas('El último en llegar sale primero.',q).at(-1),/Nuez → Mora → Turquesa/)
 assert.doesNotMatch(respuestas(m,q.replace('Nuez','Nuez con prioridad')).at(-1)||'',/Turquesa → Mora → Nuez/)
})
test('El control interno y las nuevas predicciones se mantienen separados',()=>{
 const h=crearLenguaje67()
 h.turno('1 → 5, 3 → 11, 5 → 17.')
 for(const q of ['/contrasta70','¿Qué ejemplo te haría cambiar de opinión?','¿Cómo comprobarías la regla sin repetir los datos?']){
  const r=h.turno(q)
  assert.match(r,/sin el último.*5 predije 17.*interna.*usaría 6.*Predigo 20/)
  assert.doesNotMatch(h.turno('/regla69'),/6 → 20/)
 }
 assert.match(h.turno('Otro ejemplo. 6 → 22.'),/contradice/)
 assert.match(h.turno('/contrasta70'),/contradice/)
 h.turno('Corrijo, 6 → 20.')
 assert.match(h.turno('/contrasta70'),/Predigo 23/)
 h.turno('/nuevo')
 assert.match(h.turno('/contrasta70'),/Necesito pares/)
 h.turno('Solo rige esta regla de 3 a 4 casillas. 3 casillas dan 2 soles y 4 casillas dan 3 soles.')
 assert.match(h.turno('/contrasta70'),/cada entrada entera/)
})
test('Dudar, observar otro resultado y rectificar tienen consecuencias distintas',()=>{
 for(const comenta of ['No me convence, ¿y si te estás equivocando?','Oye Franky, ¿cómo la pondrías a prueba sin mirar todo?','¿Estás seguro?']){
  const h=crearLenguaje67()
  h.turno('2 → 7, 4 → 13, 5 → 16.')
  assert.match(h.turno(comenta),/Predigo 19/)
  assert.match(h.turno('¿Y qué daría con 10?'),/31/)
  assert.match(h.turno('Pero acabo de ver que 5 da 23.'),/5 tengo 16 y 23/)
  assert.match(h.turno('/contrasta70'),/dos resultados/)
  assert.doesNotMatch(h.turno('¿Y para 10?'),/obtengo 31/)
  h.turno('Rectifico, 5 → 16.')
  assert.match(h.turno('/contrasta70'),/Predigo 19/)
 }
})
test('Aplicar una operación declarada dentro de su dominio y conservar sus dos extremos',()=>{
 for(const [op,a] of [['se duplica',2],['se triplica',3],['se cuadruplica',4]]){
  const regla='Para convertir el nivel en puntos '+op+' el nivel y se resta dos. La regla vale de 3 a 41 inclusive.'
  const h=crearLenguaje67()
  assert.match(h.turno(regla),/3 a 41/)
  for(const x of [0,1,2,3,9,12,39,40,41,42,50]){
   const q='El nivel marca '+x+'. ¿Cuántos puntos da la regla?'
   const r=h.turno(q)
   if(x>=3&&x<=41)assert.ok(r.includes('obtengo '+(x*a-2)+' puntos.'),r)
   else assert.match(r,/fuera del intervalo/)
  }
 }
})
test('Un límite en la recompensa se compara con el producto de la tasa por la cantidad',()=>{
 for(const tasa of [1,2,4,7,9])for(const tope of [0,2,11,17,80]){
  const h=crearLenguaje67()
  const regla='Cada acierto produce '+tasa+' monedas. Por jugador se otorgan como máximo '+tope+' monedas.'
  const consulta='Sol comienza sin monedas y logra siete aciertos. ¿Con cuántas monedas termina?'
  assert.match(h.turno(consulta),/Falta la regla/)
  assert.ok(h.turno(regla).includes('Obtiene '+Math.min(7*tasa,tope)+' monedas.'))
  assert.ok(h.turno('¿Y con 5 aciertos?').includes('Obtiene '+Math.min(5*tasa,tope)+' monedas.'))
  h.turno('/nuevo')
  assert.doesNotMatch(h.turno(regla.replace('Cada','Nunca cada'))||'',/Entendido/)
  assert.doesNotMatch(h.turno(consulta)||'',/Obtiene \d+/)
 }
})
test('Se contrastan dos posiciones del nombre después de rectificar el registro',()=>{
 for(const [libro,espera] of [['Mila figura como Lala y Suto como Toto.','Pepe'],['Mila figura como Mimi y Suto como Susu.','Lulu']]){
  const s=crearLenguaje67()
  s.turno('Para formar un apodo repetimos una de dos sílabas. Mila se llama Mimi.')
  s.turno('Rectifico. '+libro)
  assert.ok(s.turno('El nuevo nombre es Lupe. ¿Qué apodo le toca?').includes(espera))
  assert.match(s.turno('El nuevo nombre es Bruno. ¿Qué apodo le toca?'),/sílabas simples/)
  s.turno('/nuevo')
  assert.match(s.turno('Se llama Lupe. ¿Qué mote le toca según el registro?'),/falta la convención/)
 }
 const h=crearLenguaje67()
 h.turno('Para los motes repetimos una sílaba. Lala se llama Lala.')
 h.turno('Toto se llama Toto.')
 assert.match(h.turno('Se llama Lupe. ¿Qué apodo le dan?'),/otro nombre/)
})
test('Nombre de la clase fuera de la lista y conservación de cada nombre propio',()=>{
 for(const clase of ['archivos','mensajes','proyectos','materiales','documentos','pedidos']){
  const r=respuestas('Entran Lima, Hoja y Roca y salen Roca, Lima y Hoja.','Haz lo mismo. Si entran los '+clase+' Eva, Ana y Zoe, ¿en qué orden salen?')
  assert.match(r[1],/Zoe → Eva → Ana/,clase)
 }
 const m='A la prestamista se le dice lila y al prestatario se le dice velo.'
 assert.match(respuestas(m,'El alumno toma prestado un violín de la profesora. ¿Quién hace de lila y quién de velo?').at(-1),/lila.*profesora.*velo.*alumno/)
})
test('Una condición expresada con palabras reaparece al cambiar de dominio',()=>{
 const q='Con el procedimiento de antes, si tengo 3 botellas, ¿cuántas etiquetas fabrico?'
 const v='Si uso 12 palos, ¿cuántos arcos salen con esa misma operación?'
 const r=respuestas(q,'Multiplica la entrada por cinco.',v)
 assert.match(r[1],/15 etiquetas/)
 assert.match(r[2],/60 arcos/)
 for(const k of [3,4,8]){
  const x=respuestas('Cada cesta da 4 puntos. Solo cuentan las primeras '+k+' cestas.','Aplica esa idea a otro campo. Con 6 libros, ¿cuántos bonos se obtienen?')
  assert.ok(x[1]?.includes('= '+(4*Math.min(6,k))+' bonos.'))
 }
})
