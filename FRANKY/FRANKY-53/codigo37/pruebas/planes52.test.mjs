import test from 'node:test'
import assert from 'node:assert/strict'
import {planes52} from '../app/planes52.mjs'

const consulta=p=>p.turno('/plan52').texto
const orden=p=>consulta(p).split('\n').filter(x=>/^\d\./.test(x)).map(x=>x.slice(3))

test('Plan 52 · reconoce el propósito, conserva requisitos al sustituir y recupera el referente',()=>{
 const {turno:t,estado:e}=planes52()
 assert.equal(t('Para cruzar el río necesito reparar el puente').evento,'verificada')
 assert.match(t('¿Qué va primero?').texto,/reparar el puente/)
 assert.match(t('¿Para qué sirve eso?').texto,/reparar el puente.*cruzar el río/)
 assert.equal(t('Cambia lo primero por alquilar una barca').evento,'correccion')
 assert.match(t('¿Qué necesito para cruzar el río?').texto,/alquilar una barca/)
 assert.equal(t('Ya hice eso, ¿qué sigue?').evento,'verificada')
 assert.equal(e().hechos,1)
 assert.match(t('¿Y ahora qué?').texto,/cruzar el río/)
 assert.equal(e().foco,2)
 assert.equal(t('Ya lo hice').evento,'verificada')
 assert.equal(e().pendientes,0)
 assert.match(t('¿Qué sigue?').texto,/terminaste todos/)
})

test('Plan 52 · una corrección o una prioridad no rompe las referencias ni el orden',()=>{
 const p=planes52(),t=p.turno
 t('Quiero viajar en diciembre. Primero reparar la vela, luego pintar el casco, después comprar comida y al final zarpar.')
 assert.equal(p.estado().pasos,4)
 t('Me frena la lluvia')
 assert.match(t('¿Cuál era mi obstáculo?').texto,/la lluvia/)
 assert.match(t('¿Qué quiero lograr?').texto,/viajar en diciembre/)
 assert.equal(t('Mejor secar el casco en vez de pintar el casco').evento,'correccion')
 assert.equal(t('Pon el tercer paso antes de lo primero').evento,'correccion')
 assert.deepEqual(orden(p),['comprar comida','reparar la vela','secar el casco','zarpar'])
 assert.equal(t('Invierte el orden').evento,'correccion')
 assert.deepEqual(orden(p),['zarpar','secar el casco','reparar la vela','comprar comida'])
 assert.match(t('¿Qué hago después de lo segundo?').texto,/reparar la vela/)
 assert.match(t('¿Qué va antes de eso?').texto,/secar el casco/)
 assert.equal(t('Ya superé el obstáculo').evento,'correccion')
 assert.equal(p.estado().obstaculo,false)
 assert.equal(t('Qué me frena').evento,'faltan')
})

test('Plan 52 · las precedencias se componen y los ciclos se rechazan sin cambios parciales',()=>{
 const p=planes52(),t=p.turno
 t('Antes de salir tengo que guardar el mapa')
 t('Después de doblar el papel, tengo que guardar el mapa')
 t('Necesito trazar la ruta antes de doblar el papel')
 assert.deepEqual(orden(p),['trazar la ruta','doblar el papel','guardar el mapa','salir'])
 assert.equal(p.estado().restricciones,3)
 const antes=consulta(p)
 for(const frase of ['Invierte el orden','Antes de trazar la ruta, tengo que salir','Antes de salir tengo que salir','Ya hice lo último','Pon lo último antes de lo primero']){
  assert.equal(t(frase).evento,'conflicto',frase)
  assert.equal(consulta(p),antes)
 }
 assert.equal(t('Para salir necesito buscar la mochila').evento,'faltan')
 assert.equal(consulta(p),antes)
 p.borrar()
 assert.equal(t('Antes de bajar tengo que pagar y antes de pagar tengo que bajar').evento,'conflicto')
 assert.equal(p.estado().pasos,0)
})

test('Plan 52 · preguntas incompletas y objetos compartidos no autorizan cambios',()=>{
 const p=planes52(),t=p.turno
 t('Primero medir el casco. Después pintar el casco.')
 for(const q of ['Ya hice eso','Ya hice el casco','Ya hice lo cuarto','Cambia lo primero por pintar el casco','Primero limpiar o revisar, después guardar']){
  assert.equal(t(q)?.evento,'duda',q)
  assert.deepEqual(orden(p),['medir el casco','pintar el casco'])
  assert.equal(p.estado().hechos,0)
 }
 t('Ya hice lo primero')
 assert.equal(t('Ya hice lo primero').evento,null)
 assert.equal(p.estado().hechos,1)
 assert.equal(t('Cambia lo primero por medir el agua').evento,'conflicto')
 assert.match(t('qué me queda por hacer').texto,/pintar el casco/)
 assert.equal(t('Primero a luego b después c al final d por último e').evento,'faltan')
 assert.equal(p.estado().hechos,1)
})

test('Plan 52 · conserva varias necesidades de un mismo objetivo, sin atribuirles orden causal',()=>{
 const p=planes52(),t=p.turno
 t('Para practicar necesito un reloj')
 t('Necesito una mesa para practicar')
 assert.deepEqual(orden(p),['un reloj','una mesa','practicar'])
 assert.match(t('¿De qué depende practicar?').texto,/reloj.*mesa/)
 assert.equal(t('Ya hice eso').evento,'duda')
 assert.equal(t('Ya hice lo último').evento,'conflicto')
 assert.equal(t('Pon lo segundo antes de lo primero').evento,'correccion')
 assert.equal(t('Qué va primero').texto,'Paso 1 · una mesa.')
 assert.equal(t('Ya hice lo primero').evento,'verificada')
 assert.equal(t('Ya hice lo último').evento,'conflicto')
})

test('Plan 52 · en un turno privado y en un reinicio no quedan copias ni menciones en el resumen',()=>{
 const p=planes52(),t=p.turno
 t('Quiero preparar el taller pero me frena la nieve')
 assert.match(t('¿Cuál es mi objetivo?').texto,/preparar el taller/)
 t('Primero revisar el techo y luego comprar pintura')
 const antes=consulta(p)
 for(const q of ['Primero calcular, luego dividir sin guardar','Primero decir mi contraseña y luego cerrar sesión','Primero medir y luego pesar, solo escucha','Primero 1234567890 después cobrar','Primero anotar mi teléfono, luego llamar','Primero «leer» y luego copiar','Primero dormir y luego viajar\u0000']){
  assert.equal(t(q),null,q)
  assert.equal(consulta(p),antes)
 }
 assert.ok(Object.values(p.estado()).every(x=>x===null||['boolean','number'].includes(typeof x)))
 assert.doesNotMatch(JSON.stringify(p.estado()),/techo|taller|nieve/)
 assert.equal(t('/nuevo'),null)
 assert.equal(t('¿Qué sigue?'),null)
 assert.equal(p.estado().pasos,0)
})

test('Plan 52 · no se apropia del acuerdo de nakama, cálculo, herramientas ni del sueño de X',()=>{
 const p=planes52(),t=p.turno
 for(const q of ['Pensemos juntos en el casco del barco','Me frena el peso','¿Qué acordamos?','¿Qué sigue?','Mi meta es ser el Rey del Mundo','Mi objetivo es ser Rey de los Piratas','Cómo te llamas','¿Qué fue primero, el huevo o la gallina?','¿Qué es la conciencia?','Si llueve, entonces abro el paraguas','Antes tardaba 100 s y ahora 50 s. ¿Cuánto mejoró?','Quiero que me escuches','/rumbo','/meta','/flujo','/nakama','/vida','/loto','/proposito','/diario borrar','/ayuda52',null,{},'x'.repeat(24000)])assert.equal(t(q),null,String(q).slice(0,60))
 t('Primero lavar y luego secar')
 for(const q of ['7 + 5','¿Quién es X?','/aplicar40 B1 [9,4,7,8]','¿Qué necesito para programar?','¿Para qué sirve el mundo?','/diario ver','¿Cómo te llamas?'])assert.equal(t(q),null,q)
 assert.equal(t('Pensemos juntos en el barco'),null)
 assert.equal(t('Me frena el peso'),null)
})

test('Plan 52 · distintas formas de expresar una precedencia preservan su dirección en temas nuevos',()=>{
 const temas=[['fundir el metal','verter el acero'],['revisar el motor','zarpar'],['caminar','alcanzar el mirador'],['aprender griego','leer la novela'],['abrir la válvula','vaciar el tanque'],['afinar la guitarra','grabar en vivo'],['comprar piezas','montar la antena']]
 for(const [a,b] of temas){
  for(const frase of ['Antes de '+b+' necesito '+a,'Después de '+a+', debo '+b,'Tengo que '+b+' después de '+a,'Necesito '+a+' para '+b,'Para '+b+', primero tengo que '+a,'Tengo que '+a+' antes de '+b]){
   const p=planes52()
   assert.equal(p.turno(frase)?.evento,'verificada',frase)
   assert.deepEqual(orden(p),[a,b],frase)
   assert.match(p.turno('¿Qué sigue?').texto,new RegExp(a))
   assert.equal(p.turno('Ya lo hice').evento,'verificada')
   assert.match(p.turno('¿Qué sigue?').texto,new RegExp(b))
  }
 }
})

test('Plan 52 · distingue dos requisitos sin orden de dos pasos con orden explícito',()=>{
 const p=planes52()
 p.turno('Para instalar necesito compilar y firmar')
 assert.equal(p.estado().restricciones,2)
 assert.equal(p.turno('Pon lo segundo antes de lo primero').evento,'correccion')
 p.borrar()
 p.turno('Para instalar necesito compilar y después firmar')
 assert.deepEqual(orden(p),['compilar','firmar','instalar'])
 assert.equal(p.estado().restricciones,3)
 assert.equal(p.turno('Pon lo segundo antes de lo primero').evento,'conflicto')
 p.turno('¿Qué va primero?')
 assert.match(p.turno('¿Y después?').texto,/va «firmar»/)
 assert.match(p.turno('¿Y luego?').texto,/va «instalar»/)
 assert.equal(p.estado().hechos,0)
 assert.equal(p.turno('¿Olvida mi plan?'),null)
 assert.equal(p.estado().pasos,3)
})

test('Plan 52 · un infinitivo con pronombre retoma la acción si es única',()=>{
 const t=planes52().turno
 t('Para enfriar la bebida necesito disponer los hielos')
 assert.match(t('¿Qué me hace falta para enfriarla?').texto,/disponer/)
 assert.match(t('¿Para qué quiero disponerlos?').texto,/enfriar la bebida/)
 assert.match(t('¿Qué va justo después de disponerlos?').texto,/enfriar la bebida/)
 assert.doesNotMatch(t('¿Qué viene tras disponerlos?').texto,/hielos/)
 assert.match(t('¿Qué hago inmediatamente antes de enfriarla?').texto,/hielos/)
})

test('Plan 52 · las carencias y la meta son campos distintos y permiten preguntas compuestas',()=>{
 for(const forma of ['me falta','no tengo','no dispongo de','no cuento con','carezco de','me hace falta']){
  const t=planes52().turno
  t('Quiero entrenar para la carrera, pero '+forma+' tiempo libre.')
  assert.match(t('¿Qué quiero conseguir?').texto,/entrenar para la carrera/)
  assert.doesNotMatch(t('¿Qué me hace falta?').texto,/carrera/)
  assert.match(t('¿Cuál es mi meta y qué me falta?').texto,/carrera.*tiempo libre/)
  assert.match(t('¿Qué me impide avanzar y qué quiero conseguir?').texto,/tiempo libre.*entrenar/)
  t('Ya resolví el problema')
  assert.doesNotMatch(t('¿Qué me falta?').texto,/tiempo libre/)
 }
})

test('Plan 52 · los modificadores del orden, los ordinales y las sustituciones sin referente',()=>{
 const p=planes52(),t=p.turno
 assert.equal(t('Reemplaza eso por revisar los bordes').evento,'duda')
 assert.equal(p.estado().pasos,0)
 t('Primero voy a cortar cartón, enseguida pintar los lados, para terminar le voy a poner etiquetas')
 assert.match(t('¿Con qué comienzo?').texto,/cortar/)
 assert.match(t('¿Cuál va en segundo lugar?').texto,/pintar/)
 assert.match(t('¿Qué paso viene al final?').texto,/ponerle etiquetas/)
 t('Invierte los pasos')
 for(const q of ['Dame la secuencia actual','¿En qué orden van las acciones?','¿Cómo quedó la nueva lista?','Repite los pasos']){
  assert.match(t(q).texto,/etiquetas[\s\S]*pintar[\s\S]*cartón/)
 }
})

test('Plan 52 · compone interrogativo, persona, ordinal y nombre de acción sin descartar el tema',()=>{
 const p=planes52(),t=p.turno
 t('Primero modelar, luego pulir y finalmente secar')
 for(const q of ['Cuál era mi primer paso','Qué acción va al inicio','Qué paso tengo que hacer antes','Dime la primera fase','Qué tarea hago en primer lugar']){
  assert.match(t('¿'+q+'?').texto,/modelar/,q)
 }
 assert.match(t('¿Qué viene después de mi primer paso?').texto,/pulir/)
 assert.match(t('Y antes de lo segundo, ¿qué tarea viene?').texto,/modelar/)
 assert.match(t('Recuérdame mi tercera actividad').texto,/secar/)
 assert.equal(t('¿Cómo están ordenadas las páginas de un libro?'),null)
 assert.equal(t('¿Cuál es el primer domingo del año?'),null)
 assert.equal(t('¿Cuánto cuesta el segundo piso?'),null)
 for(const q of ['El primer paso quedó listo','Ya está completada la segunda tarea','Hecha la tercera actividad'])assert.equal(t(q).evento,'verificada',q)
 assert.equal(p.estado().hechos,3)
})

test('Plan 52 · una finalidad desconocida se consulta como posibilidad, sin inventar una equivalencia',()=>{
 const p=planes52(),t=p.turno
 t('Para trasladar la carga necesito confirmar el horario')
 const antes=p.estado()
 const duda=t('¿Qué necesito para avanzar?')
 assert.equal(duda.evento,'duda')
 assert.match(duda.texto,/Si te refieres .*trasladar la carga.*confirmar el horario.*¿/)
 assert.deepEqual(p.estado(),antes)
 assert.equal(t('¿Qué necesito para probar un motor?'),null)
 p.borrar()
 t('Mi meta es pilotar una nave, pero no cuento con experiencia')
 assert.match(t('¿Cuál es el objetivo y qué lo impide?').texto,/pilotar.*experiencia/)
})

test('Plan 52 · el futuro y la enumeración verbal permiten consultar pasos intermedios y sustituirlos',()=>{
 const p=planes52(),t=p.turno
 t('Primero recogeré el cable, después pondré los cojines y por último cerraré la puerta')
 assert.deepEqual(orden(p),['recoger el cable','poner los cojines','cerrar la puerta'])
 assert.equal(t('¿Qué haré entre recoger cable y cerrar la puerta?').texto,'En medio va «poner los cojines».')
 assert.equal(t('En lugar de poner los cojines voy a revisar el salón').evento,'correccion')
 assert.match(t('Me recuerdas las tres tareas en orden').texto,/cable[\s\S]*salón[\s\S]*puerta/)
 assert.match(t('¿Cuál es ahora la segunda etapa?').texto,/salón/)
 t('Invierte el orden de los tres pasos')
 assert.equal(orden(p)[2],'recoger el cable')
})

test('Plan 52 · reconoce tareas realizadas y no contabiliza el futuro ni una negación como hechos',()=>{
 const p=planes52(),t=p.turno
 t('Mi plan es cortar los tallos, colocarlos en el agua y vaciar el cubo')
 t('No corté los tallos')
 t('Mañana cortaré los tallos')
 assert.equal(p.estado().hechos,0)
 assert.match(t('Ya corté los tallos. ¿Qué toca ahora?').texto,/colocarlos/)
 t('Ya los coloqué en el agua')
 assert.equal(p.estado().hechos,2)
 assert.equal(t('¿Cuáles son las tareas pendientes, en orden?').texto,'Te queda «vaciar el cubo».')
})

test('Plan 52 · recupera la finalidad del turno contiguo y evita enlazar temas distantes',()=>{
 const p=planes52(),t=p.turno
 t('Quiero restaurar el cuadro')
 t('Para eso necesito una espátula y un lienzo')
 assert.match(t('¿Qué dos cosas necesito?').texto,/espátula.*lienzo/)
 assert.match(t('¿Para qué necesitaba un lienzo?').texto,/restaurar el cuadro/)
 p.borrar()
 t('Voy a encuadernar un libro')
 t('¿Cuánto es 5 por 8?')
 assert.equal(t('Para eso necesito una prensa').evento,'duda')
 assert.doesNotMatch(consulta(p),/libro/)
 t('Mi objetivo es montar una obra')
 t('No puedo empezar porque se acabaron los fondos')
 assert.match(t('¿Qué me está bloqueando?').texto,/fondos/)
 t('Me falta el teléfono de Luis')
 assert.doesNotMatch(consulta(p),/Luis/)
 assert.equal(t('Me falta el teléfono 1234567890'),null)
})

test('Plan 52 · evita atribuir una prioridad o una sustitución sin referentes',()=>{
 const p=planes52(),t=p.turno
 assert.equal(t('Quiero estudiar y nadar. No he decidido el orden.').evento,'duda')
 assert.equal(t('¿Qué iba primero?').evento,'duda')
 assert.equal(p.estado().pasos,0)
 t('Primero estudiar, luego a nadar')
 assert.equal(t('Voy a cambiar uno de esos pasos por descansar').evento,'duda')
 assert.equal(t('¿Qué tarea he cambiado?').evento,'duda')
 assert.deepEqual(orden(p),['estudiar','nadar'])
})
