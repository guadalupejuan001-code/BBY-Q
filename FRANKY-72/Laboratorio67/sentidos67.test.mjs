import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {crearSentidos67,acepciones67,resolver67,resumen67} from '../codigo37/app/sentidos67.mjs'
const datos=JSON.parse(readFileSync(new URL('../codigo37/app/datos/sentidos67.json',import.meta.url)))
test('El repertorio distingue acepciones, pistas y ejemplos. El repaso no mide generalización',()=>{
 const resumen=resumen67(),ids=new Set(),ejemplos=new Set()
 assert.ok(resumen.palabras>=50)
 for(const [p,ss] of Object.entries(datos)){
  assert.ok(ss.length>=2)
  for(const s of ss){
   assert.ok(!ids.has(s.id)&&s.definicion.length>12&&s.asociaciones.length>=4)
   ids.add(s.id)
   assert.ok(s.ejemplos.length>=2)
   for(const e of s.ejemplos){
    assert.ok(!ejemplos.has(e));ejemplos.add(e)
    assert.equal(resolver67(p,e).sentido?.id,s.id,e)
   }
  }
 }
 assert.equal(ids.size,resumen.sentidos);assert.equal(ejemplos.size,resumen.ejemplos)
 assert.deepEqual(acepciones67('nonexistente'),[])
 assert.throws(()=>acepciones67('banco')[0].asociaciones.push('cambio'))
})
test('Cambiar de ámbito sin perder la evidencia del turno anterior',()=>{
 const c=crearSentidos67()
 assert.match(c.turno('Puse mi dinero en el banco. ¿Qué significa banco aquí?'),/financiera/)
 assert.match(c.turno('¿Y si digo que me senté en el banco a esperar?'),/asiento/)
 assert.match(c.turno('¿Por qué cambió el significado?'),/dinero.*senté/)
 assert.match(c.turno('¿Qué significa paleta?'),/qué frase/)
 assert.match(c.turno('La que uso para mezclar colores'),/pintura/)
 assert.match(c.turno('¿Y en plural?'),/paletas/)
 assert.match(c.turno('Úsala en una frase nueva'),/pintora/)
 assert.match(c.turno('Otro ejemplo'),/colores/)
 assert.match(c.turno('¿Con qué la asocias?'),/color.*lienzo/)
 c.borrar()
 assert.equal(c.turno('¿Y en el parque?'),null)
 assert.equal(c.turno('Dame dos ejemplos de hoja').split('\n').length,2)
})
test('Control de flexiones, contraejemplos y evidencia insuficiente',()=>{
 for(const [p,contexto,id] of [
  ['bancos','Le aprobaron una hipoteca pequeña','finanzas'],
  ['paletas','Mi hermana dibujó con tonos violetas','pintura'],
  ['paleta','Era del sabor de una piña fresca','helado'],
  ['raíces','Entre dos macetas','botanica'],
  ['raices','Los polinomios que nos dejó Irene','matematica'],
  ['ratones','Pusimos dos trampas en casa','animal'],
  ['ratones','Había varios teclados','informatica'],
  ['redes','Las tejieron los pescadores','malla'],
  ['redes','Mi hermano reinició el router','informatica'],
  ['puentes','Mezclaba culturas lejanas','vinculo'],
  ['corriente','Por fin regresó la electricidad','electricidad'],
  ['corrientes','Nadó cerca de los peces','agua'],
  ['picos','Cayó nieve sobre los cerros','cima'],
  ['plantas','Salieron del ascensor','piso'],
  ['plantas','Lejos de las fábricas','fabrica'],
  ['corazones','En medio de la ciudad','centro'],
  ['memorias','La computadora se volvió lenta','informatica'],
  ['operaciones','Llegó el cirujano','medicina'],
  ['luces','Se encendieron las lámparas','fisica'],
  ['órdenes','Todos obedecieron al capitán','mandato'],
  ['baterías','Mientras afinaba los tambores en el concierto','musica']
 ]){
  const r=resolver67(p,contexto)
  assert.ok(r.sentido?.id.endsWith('.'+id),p+' '+contexto)
  assert.ok(r.pistas.length)
 }
 for(const t of ['El banco','Hablamos de esto','El banco del parque y el banco del dinero','No hablo del banco del parque']){
  assert.equal(resolver67('banco',t).sentido,null,t)
 }
 assert.equal(resolver67('banco','No hablo del banco del parque sino del que me dará un préstamo').sentido.id,'banco.finanzas')
})
test('No interceptar consultas de cálculo, acciones u otros encargos',()=>{
 const c=crearSentidos67()
 for(const q of ['¿Cuál es la raíz cuadrada de 144?','¿Qué es la corriente eléctrica?','¿Qué es una célula?','¿En qué se parecen una bomba y un corazón?','¿Cuál es la capital de Francia?','¡Qué onda, Franky!','Memoriza la frase banco','Cuenta los caracteres de la palabra planta','Invierte la palabra prueba','/nuevo','Calcula el peso','¿Cuántas paletas tengo?','Comprueba la conexión a internet','Explícame el campo eléctrico de una carga','¿Qué significa la palabra inexistente?'])assert.equal(c.turno(q),null,q)
 assert.match(c.turno('¿Qué significa ratón?'),/qué frase/i)
 assert.equal(c.turno('¿Cuál es la capital de México?'),null)
 assert.equal(c.turno('¿Y con un teclado?'),null)
})
import {crearHabla67} from '../codigo37/app/hablar67.mjs'
test('El contexto de dos proposiciones separa dos usos y conserva el orden',()=>{
 const c=crearSentidos67()
 assert.match(c.turno('¿El banco de dinero es lo mismo que el banco del parque?'),/financiera.*asiento/)
 assert.match(c.turno('«Regué la planta y bajé a la planta baja». ¿Significa lo mismo?'),/vegetal.*edificio/)
 assert.match(c.turno('Mi paleta se derrite con el calor. ¿Qué es la paleta aquí?'),/helado/)
 assert.match(c.turno('Mi gato maúlla y toma leche. ¿Qué es un gato en este contexto?'),/felino/)
})
test('Las hipótesis de la pregunta no cuentan como evidencia observada',()=>{
 const c=crearSentidos67()
 assert.match(c.turno('Se perdió el gato. ¿Es un animal o una herramienta?'),/no puedo decidir.*felino.*herramienta.*¿/)
 assert.match(c.turno('El gato levantó mi carro. ¿Es un animal o una herramienta?'),/inclino.*herramienta/)
 assert.match(c.turno('Se perdió un ratón. ¿Es un roedor o un dispositivo?'),/no puedo decidir.*animal.*dispositivo/)
 assert.match(c.turno('¿Y si usaba el cursor?'),/dispositivo/)
})
test('Modismos con verbos conjugados, negaciones, usos literales y límites de la inferencia',()=>{
 const c=crearHabla67()
 assert.match(c.turno('Dijo que Ana metió la pata. ¿Qué significa la frase?'),/error/)
 assert.match(c.turno('Mi amigo me echó una mano con los muebles. ¿Qué significa eso?'),/ayudar/)
 assert.match(c.turno('¿Qué significa romper el hielo en el lago con un martillo?'),/literal/)
 assert.match(c.turno('No tiró la toalla. ¿Qué significa eso?'),/niega/)
 assert.match(c.turno('Nos pusimos manos a la obra. ¿Significa que completamos la tarea?'),/^No.*inicio/)
 assert.equal(c.turno('Cuenta las letras de «romper el hielo»'),null)
 assert.equal(c.turno('Fui a echar una mano y luego regresé.'),null)
})
test('Corregir una palabra requiere un ejemplo y una prueba de reutilización',()=>{
 const c=crearHabla67()
 assert.match(c.turno('¿Cómo compruebas si aprendiste algo?'),/frase nueva/)
 assert.match(c.turno('¿Te puedo corregir?'),/corrige67/)
 assert.match(c.turno('¿Cómo te digo que entendiste mal una palabra? Dame un ejemplo.'),/Corrijo/)
 assert.equal(c.turno('Calcula el tiempo que tardé en aprender mi nombre'),null)
})
test('Usar el relato inmediato, comparar indicios y descartar contexto al cambiar de tema',()=>{
 const a=crearSentidos67()
 a.turno('Lola pescaba con su red.')
 assert.match(a.turno('¿A qué red se refiere?'),/pescaba.*malla/)
 a.borrar()
 a.turno('Pablo reparó su red. Pesca con una malla y usa computadoras.')
 const duda=a.turno('¿De cuál de las redes habla?')
 for(const k of [/no se puede decidir/i,/malla/,/computadoras/])assert.match(duda,k)
 a.borrar()
 a.turno('Pablo examinó el banco al depositar sus ahorros.')
 a.turno('Nos despedimos en la puerta.')
 assert.doesNotMatch(a.turno('¿A qué banco se refiere?')||'',/ahorros/)
})
test('Imperativos, pronombres y aclaraciones de giros en otro turno',()=>{
 const a=crearHabla67()
 a.turno('Me dijeron «echa una mano».')
 assert.match(a.turno('¿Qué quiso decir con eso?'),/ayudar/)
 assert.match(a.turno('¿Qué significa ponernos las pilas en clase?'),/energía/)
 assert.match(a.turno('Alguien comentó «metimos la pata». ¿Qué quiso decir con eso?'),/error/)
})
test('Cómo conservar ejemplos requiere una petición, no una narración',()=>{
 const a=crearHabla67()
 assert.match(a.turno('¿Cómo guardo el significado de una palabra antes de salir?'),/guardar67.*palabras67/)
 assert.equal(a.turno('Hoy cambiamos la forma de guardar ejemplos. Espero que queden aquí al cerrar.'),null)
})

test('Distinguir preguntas de explicación causal de una consulta del significado',()=>{
 for(const q of ['El banco concede créditos. ¿Por qué decimos que puede tener riesgo?', 'Una célula animal posee una barrera que controla el paso de sustancias. ¿Cómo se llama y por qué decimos que es selectiva?', 'Una red de pesca deja escapar ejemplares pequeños. ¿Por qué decimos que sirve de filtro?']){
  assert.equal(crearSentidos67().turno(q),null)
 }
})
