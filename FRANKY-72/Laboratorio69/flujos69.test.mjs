import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearFlujos69} from '../codigo37/app/flujos69.mjs'

// Pruebas de desarrollo. Las premisas y los destinos se cruzan antes
// de modificar las cantidades y cambiar de escala en otras series.
const previas=[
 'Si cada paquete pasa por todos los puestos, manda la menor capacidad.',
 'Primero llenamos y después tapamos. Las dos máquinas van en serie.',
 'En un lavadero hay dos pasos consecutivos. El más lento fija el ritmo.',
 'Cada libro debe pasar por ambos controles, uno después del otro.',
 'En un puerto las etapas van una tras otra. El cuello de botella marca el ritmo.',
 'En esta línea manda la más lenta de dos etapas obligatorias.',
 'En el taller la primera etapa puede hacer 8 objetos por hora y la segunda 5. Van en serie.',
 'Cuando dos operarios se reparten el trabajo, sumamos sus capacidades.',
 'En un taller hay equipos independientes que trabajan a la vez.',
 'En paralelo cada taller procesa sus propios pedidos.',
 'Dos puertas independientes permiten entrar al mismo tiempo, se suman las capacidades.',
 'Varios equipos trabajan a la vez y sus rendimientos se suman.',
 'Dos trabajadores independientes hacen la misma tarea a la vez, cada uno por su cuenta.',
 'En el taller la primera etapa puede hacer 8 objetos por hora y la segunda 5. Van en paralelo.'
]
const destinos=[
 'Traslada esa regla a dos máquinas de 24 y 15 etiquetas por minuto. ¿Cuántas etiquetas por minuto salen?',
 'Si un telar da 24 mantas por día y otro 15, ¿cuántas salen al día?',
 'Aplica el patrón. Mi taller tiene dos estaciones. La primera hace 24 piezas por hora y la otra 15. ¿Cuál es el máximo?',
 'Ahora hay dos hornos que dan 24 y 15 panes por hora. ¿Cuál es su capacidad en conjunto?',
 'Dos módulos nuevos logran 24 cortes por minuto y 15 por minuto. ¿Qué ritmo alcanzo?',
 'Una mesa revisa 24 papeles por turno. La otra puede revisar 15. ¿Cuántos papeles se terminan por turno?',
 'En mi taller son 24 y 15 cuadros al día. ¿Cuánto sale?',
 'Usa el mismo principio con dos tubos. Uno transporta 24 litros por segundo y el otro 15. ¿Cuánto pasa por segundo?',
 'Cambia de contexto. Tengo dos aparatos de veinticuatro y quince sobres por día. ¿Cuál es el rendimiento?',
 'En mi caso 24 fotos/h y 15 fotos/h, ¿cuál es la capacidad total?',
 'En otro entorno la máquina A produce veinticuatro cordones por minuto y B quince. ¿Qué ritmo conjunto tienen?'
]
const p='Había 24 libros, entraron 7 y salieron 3. Sumo las entradas y resto las salidas.'
const stock=[
'Tenía 17 estampas, recibí 6 y regalé 4. ¿Cuántas tengo ahora?',
'En un museo había 17 cuadros. Entraron 6 y salieron 4. ¿Cuántos cuadros quedan?',
'En la tienda había 17 refrescos, vendí 4 y compré 6. ¿Cuál es el saldo final?',
'Empecé con diecisiete fichas, gané seis y perdí cuatro. ¿Cuántas me quedan?',
'Contaba con 17 pilas. Me dieron 6, luego usé 4. ¿Cuántas pilas tengo?',
'Comencé con 17 boletos, conseguí seis y entregué cuatro. ¿Cuántos quedan?',
'Había 17 pasajeros, subieron 6 y bajaron 4. ¿Cuántos hay ahora?',
'Inicialmente tengo 17 imágenes, añadí otras 6 y eliminé 4. ¿Cuántas imágenes hay en total?',
'Hay 17 discos. Me regalan 6 y vendo 4. ¿Cuántos me quedan?',
'Al inicio había 17 entradas. Llegaron 6 y se fueron 4. ¿Cuántas quedan?',
'Tenía diecisiete lápices, mi tío me dio seis y le di cuatro a mi vecino. ¿Cuántos tengo ahora?'
]
const incompletas=['No se sabe cuántos despegan.','No sé cuántos despegan.','Falta conocer los despegues.','No conocemos las salidas.','Sin saber cuántos se van.','Ignoro la tasa de salida.','Pero no sabemos la salida por hora.']
const caso=(...turnos)=>{const x=crearFlujos69();let r;for(const q of turnos)r=x.turno(q);return r}
test('154 combinaciones de premisa y destino con cifras, palabras y abreviaturas',()=>{
 for(const [i,origen] of previas.entries())for(const q of destinos){
  const r=caso(origen,q)
  assert.ok(r?.texto.includes('sostenido es '+(i<7?15:39)+' '),origen+' → '+q+' → '+r?.texto)
  assert.equal(r.fuente,origen)
 }
})
test('Once inventarios con distintos nombres, verbos, posiciones y números escritos',()=>{
 for(const q of stock){
  const r=caso(p,'Aplica eso. '+q)
  assert.match(r.texto,/Quedan 19 /)
  assert.match(r.prueba,/19 \+ 4 − 6 = 17/)
  assert.equal(r.fuente,p)
 }
})
test('Siete formulaciones de una tasa desconocida. No supone cero y completa el cálculo al conocerla',()=>{
 for(const frase of incompletas){
  const x=crearFlujos69()
  assert.equal(x.turno('Aterrizan 23 aviones por hora. '+frase),null)
  const r=x.turno('¿Cuántos aviones más quedan cada hora?')
  assert.match(r.texto,/necesito la salida/)
  assert.doesNotMatch(r.texto,/\d/)
  assert.match(x.turno('Despegan 10 por hora.').texto,/13 aviones por hora/)
 }
})
test('Control con la misma pregunta, inversión de la premisa, ausencia y sustitución del recorrido',()=>{
 const x=crearFlujos69()
 assert.match(x.turno(destinos[0]).texto,/Me falta saber/)
 x.turno(previas[0])
 assert.match(x.turno(destinos[0]).texto,/15 etiquetas por minuto/)
 assert.match(x.turno('¿Y si funcionan en paralelo?').texto,/39 etiquetas por minuto/)
 assert.match(x.turno('¿Y si ahora comparten una tolva?').texto,/capacidad/)
 x.turno(previas[9])
 assert.match(x.turno('Ahora son dos etapas seguidas. Una maneja 12 tareas por hora y la otra 9. ¿Qué ritmo tienen?').texto,/9 tareas/)
 x.turno(previas[5])
 x.borrar()
 assert.doesNotMatch(x.turno(destinos[0]).texto,/\d/)
})
test('Límites del cálculo, negaciones, valores fuera de rango, unidades, tiempos y operaciones sin identificar',()=>{
 for(const q of [
  'La primera fase procesa 20 hojas por hora y la segunda 14 por día.',
  'Llegan 20 bolsas por hora y salen 14 cajas por hora.',
  'Las dos máquinas comparten el mismo operador. Procesan 20 y 14 piezas por hora.',
  'Preparan 20 y 14 cajas por hora, con pérdidas.',
  'Producen 20.4 y 14 sobres por hora.',
  'Son 20 y -14 casos por día.',
  'Son 2 y 1000001 casos por día.',
  'En serie o en paralelo se producen 20 y 14 cajas por hora.',
  'Existen tres fases, la segunda procesa 20 y la tercera 14 por hora.',
  'Una produce 10 por hora y no sé cuánto produce la otra.',
  'Los puestos envían 4 y 10 cajas por hora, pero hay pausas.',
  'Una genera 20 y la otra 14 piezas por hora en un turno intermitente.'
 ]){
  const r=caso(previas[0],q+' ¿Cuál es el máximo por hora?')
  assert.ok(r&&!/\d/.test(r.texto),q+' → '+r?.texto)
 }
 for(const q of ['Tenía 20 telas, compré 6 velas y regalé 4 telas.','Tenía 3 botellas, vendí 5 y recibí 8.','Tenía 6 fichas, no recibí 4 y regalé 3.','Tenía 13 láminas, agregué 4 y algo más.']){
  const r=caso(p,'Aplica eso. '+q+' ¿Cuántas tengo ahora?')
  assert.doesNotMatch(r?.texto||'',/Quedan \d/)
 }
})
test('Sin interferir con física, encargos, identidades, pausa ni aprendizaje previo',()=>{
 for(const q of [
  'Son 2 y 10000000000 casos por día. ¿Cuál es el máximo por hora?',
  'Aplica la misma regla a 5 equipos de 100, 100, 100, 100 y 100 tareas por minuto. ¿Cuál es el máximo?',
  '¿Quién es mi capitán?', '¿Qué hora es?', '¿Cómo se llama tu agente?',
  'Traduce «En serie, hay 3 y 12 por minuto». ¿Qué significa?',
  'No aprendas esto. En serie procesan 2 y 7 cajas por minuto. ¿Qué ritmo tienen?',
  'Solo escucha. En serie procesan 2 y 7 cajas por minuto. ¿Qué ritmo tienen?',
  '¿Cómo calculo la resistencia de dos resistores de 10 y 12 ohmios en serie?',
  '¿Qué puedo hacer en paralelo?', '¿Cuántos libros tengo en casa?', '/nuevo', '/pausa'
 ])assert.equal(caso(previas[0],q),null,q)
})
test('2.048 tramos generados por semilla. Se mantienen destino y datos al variar solo el recorrido',()=>{
 let semilla=690803
 const tomar=k=>{semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return (semilla>>>6)%k}
 const u=['piezas','sombreros','tareas','láminas','panes','cajas','trabajos','pliegos']
 const ps=['hora','minuto','turno','día']
 for(let i=0;i<2048;i++){
  const n=tomar(5)+2,cap=Array.from({length:n},()=>tomar(601))
  if(!(i%19))cap[1]=0
  if(!(i%23))cap.fill(100)
  const unidad=u[tomar(u.length)],periodo=ps[tomar(ps.length)]
  const q='Aplica la misma regla a '+n+' equipos de '+cap.slice(0,-1).map(c=>c+' '+unidad).join(', ')+' y '+cap.at(-1)+' '+unidad+' por '+periodo+'. ¿Cuál es el máximo?'
  for(const j of [0,7]){
   const r=caso(previas[j+tomar(7)],q)
   const esperado=j?cap.reduce((a,b)=>a+b,0):cap.slice().sort((a,b)=>a-b)[0]
   assert.ok(r?.texto.includes('sostenido es '+esperado+' '),q+' → '+r?.texto)
   assert.ok(r?.texto.includes('por '+periodo))
   assert.ok(r.prueba&&r.limite)
  }
  assert.doesNotMatch(caso(q)?.texto||'',/sostenido es \d/)
 }
})
test('1.024 balances de inventario generados y comprobados por inversión de las operaciones',()=>{
 for(let i=0;i<1024;i++){
  const a=i%71,b=17*i%59,c=i%(a+b+1)
  const r=caso(p,'Con esa misma idea tenía '+a+' plumas, me dieron '+b+' y usé '+c+'. ¿Cuántas me quedan?')
  const v=Number(r?.texto.match(/Quedan? (\d+)/)?.[1])
  assert.equal(v+c-b,a,r?.texto)
 }
})
test('512 incógnitas alternadas con cero, déficit y exceso de entradas',()=>{
 for(let i=0;i<512;i++){
  const x=crearFlujos69()
  const a=i%33,b=(17*i)%67
  const falta=i%2?'salida':'entrada'
  const declaracion=i%2?'Entran '+a+' trenes por día. No sé cuántos salen.':'Salen '+b+' trenes por día. No sabemos cuántos entran.'
  assert.equal(x.turno(declaracion),null)
  const r=x.turno('¿Cuántos trenes más quedan cada día?')
  assert.ok(r?.texto.includes('necesito la '+falta))
  const completado=x.turno(i%2?'Salen '+b+' por día.':'Entran '+a+' por día.')
  assert.ok(completado?.texto.includes(' = '+(a-b)+'.'),completado?.texto)
 }
})

test('Segunda ronda de contraste. Cambios de sujeto, recuento, producto y clase de magnitud',()=>{
 const origen='En una cadena cada unidad pasa por todas las máquinas. La etapa más lenta marca el ritmo.'
 const inv='En una piscina el saldo se obtiene sumando las entradas y restando las salidas.'
 const casos=[
  [origen,'Con ese método, dos bombas pueden llevar 13 y 26 litros de agua por minuto. ¿Cuál es el flujo máximo?',/13 litros por minuto/],
  [origen,'En otro sitio, una empaquetadora hace cuatro envíos por minuto y otra doce. ¿Cuál es la capacidad de las dos?',/4 envíos por minuto/],
  [origen,'Si la primera hace 3 bolsas por hora y la segunda 5, ¿cuántos libros salen?',/producto distinto/],
  [inv,'Repite la idea. Tenía 10 monedas, Luis recibió 8 y perdí 2. ¿Cuántas tengo ahora?',/Necesito/],
  [inv,'Inicialmente había 3 mesas. Añadí 1 y saqué 3. ¿Cuántas quedan?',/Queda 1 mesa/],
  [inv,'Cuento con 20 entradas. Vendí nueve y me dieron 2 más. ¿Cuántas entradas tengo?',/Quedan 13 entradas/],
  [inv,'Al principio había treinta y cuatro cartas. Compré dos y regalé seis. ¿Cuál es el total?',/Quedan 30 cartas/],
  [inv,'Lleva esa idea a una despensa. En una caja había veinte latas. Entraron cinco y salieron dos. ¿Qué cantidad queda?',/Quedan 23 latas/],
  ['Una charca gana 10 litros por hora y no sabemos cuántos se filtran.','¿Cuánto crece en una hora?',/necesito la salida/],
  ['En una fila entran 15 personas por minuto, ignoro cuántas se van.','¿Cuántas se acumulan en 5 minutos?',/necesito la salida/]
 ]
 for(const [a,b,r] of casos)assert.match(caso(a,b).texto,r,b)
 assert.equal(caso(origen,'Si entran 24 personas por hora y salen 18, ¿cuántas más se acumulan cada hora?'),null)
})


test('La ruta del objeto decide el máximo. La misma pregunta sin ruta pide una sola aclaración y conserva las cifras',()=>{
 const serie=[
  'En el puerto, cada envío pasa primero por control y luego por aduanas.',
  'Cada sobre tiene que pasar por quien lo escribe y después por quien lo revisa.',
  'Aquí se envasan y luego se etiquetan los frascos.',
  'En el taller, las piezas se prueban y a continuación se sellan.',
  'Primero se mide y después se pesa cada muestra.'
 ]
 const paralelas=[
  'Cada pedido va a uno de los dos almacenes. Trabajan a la vez.',
  'Las tareas se distribuyen entre talleres independientes.',
  'Cada carta pasa por una sola de las mesas, que funcionan por separado.',
  'Cada grupo trabaja por separado.',
  'Cada equipo trabaja de forma independiente.'
 ]
 const destinos=[
  'Con esa misma organización hay dos hornos. Uno hace 31 panes por hora y el otro 17. ¿Cuál es el límite por hora?',
  'Dos máquinas procesan 31 y 17 avisos por turno. ¿Cuántos pueden salir?',
  'Aplica ese modelo al jardín. Una bomba mueve 31 litros por minuto y otra mueve 17. ¿Qué caudal máximo se consigue?',
  'Con ese mismo recorrido, hay dos puestos. El primero admite treinta y un casos cada día y el segundo diecisiete. ¿Qué ritmo puedo alcanzar?',
  'La impresora A imprime 31 dibujos por hora y la impresora B imprime 17. ¿Cuántos dibujos pueden salir por hora?',
  'Lleva ese principio a una planta. Una máquina procesa 31 piezas por minuto y otra procesa 17. ¿Cuál será el tope?'
 ]
 for(const q of destinos){
  for(const [reglas,v] of [[serie,17],[paralelas,48]])for(const premisa of reglas){
   const r=caso(premisa,q)
   assert.ok(r?.texto.includes('sostenido es '+v+' '),premisa+' → '+q+' → '+r?.texto)
   assert.equal(r.fuente,premisa)
  }
  for(const [respuesta,v] of [['Van en serie.',17],['En paralelo.',48]]){
   const entorno=crearFlujos69()
   const r=entorno.turno(q)
   assert.match(r?.texto||'',/serie.*paralelo/,q)
   assert.doesNotMatch(r.texto,/\d/)
   assert.ok(entorno.turno(respuesta)?.texto.includes('sostenido es '+v+' '),q+' / '+respuesta)
  }
 }
})
test('Distingue el límite conceptual, un recurso común y una ruta sin declarar',()=>{
 const a='Dos tuberías vierten agua de forma independiente. Puedo sumar sus caudales.'
 const b='¿Puedo sumar los ritmos cuando cada prenda pasa primero por costura y luego por inspección?'
 const c='¿Puedo sumar también los ritmos?'
 const d='¿Puedo sumar las capacidades si trabajan en paralelo pero comparten una herramienta?'
 assert.match(caso(a,b).texto,/No.*serie.*lenta/)
 assert.match(caso(a,c).texto,/serie.*paralelo/)
 assert.match(caso('Cada rollo pasa primero por la prensa y luego por la guillotina.','¿Puedo sumar las capacidades?').texto,/No.*serie.*lenta/)
 assert.match(caso('¿Puedo sumar las capacidades de dos máquinas?').texto,/serie.*paralelo/)
 assert.match(caso('¿Puedo sumar las capacidades si cada pieza pasa primero por lavado y luego por secado?').texto,/No.*serie.*lenta/)
 assert.match(caso(a,d).texto,/recurso.*comparten/)
})
test('Al cambiar de asunto, las correcciones de memoria y las mediciones físicas vuelven a sus módulos',()=>{
 for(const q of [
  'Corrijo, ahora la unidad admite 18 por hora.',
  'Deshaz la última corrección.',
  'Me equivoqué, recibí seis. ¿Cuántas tengo?',
  'Restaura mis asociaciones.',
  'En realidad son 20 y 5 dibujos por hora en serie. ¿Qué ritmo es?',
  'Una atleta recorre 90 m en 10 s. ¿Cuál es su velocidad media en m/s?',
  'Cambiemos de tema. ¿Quién soy?',
  'Ahora entran 11 trabajos por hora y salen 6. ¿Cuántos se acumulan por hora?'
 ])assert.equal(caso(previas[6],q),null,q)
})
