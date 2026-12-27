import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarVocabulario58} from '../app/vocabulario58.mjs'
import {definiciones57,memoriaTurno28} from '../app/memoria28.mjs'

// La única escritura del ensayo la realiza memoriaTurno28, igual que en el
// chat. Cada interpretación se comprueba contra la fuente vigente.
function dialogo(){
 const p={topics:{paused:false},dialogo23:[],asociaciones24:[]},estado={},h={}
 const enunciados=[]
 let ultimo=null
 function consulta(q){
  const definiciones=definiciones57(estado,p),c={definiciones,ultimo,enunciados}
  const antes=structuredClone(c)
  const candidatas=interpretarVocabulario58(q,c)
  assert.deepEqual(c,antes,'La evaluación modificó su evidencia')
  assert.ok(candidatas.length<=1)
  return candidatas[0]
 }
 function decidir(q){
  const c=consulta(q)
  ultimo=c
  if(c?.ensenar){
   const {s,v,fija}=c.ensenar
   const r=memoriaTurno28((fija?'Recuerda que ':'')+'para mí, '+s+' significa '+v+'.',h,p,estado,{},()=>{})
   assert.equal(r[0],'definición local')
   enunciados.push(q)
  }
  return c
 }
 return {p,estado,consulta,decidir,deshacer(){memoriaTurno28('Deshaz la última corrección.',h,p,estado,{},()=>{});ultimo=null}}
}

test('58 · lectura directa e inversa por los dos números y sin tildes de consulta',()=>{
 const {decidir,consulta,p}=dialogo()
 assert.equal(decidir('En el taller, un traluz es un lápiz azul.').ensenar.fija,false)
 assert.equal(decidir('Un brapo es un lápiz rojo.').tema,'brapo')
 assert.equal(decidir('A la libreta de dibujo le llamamos solma.').tema,'solma')
 assert.equal(decidir('Antes de llegar tengo que preparar el desayuno.'),undefined)
 const a=consulta('Por cierto, ¿qué eran los traluces?')
 assert.match(a.respuesta,/lápiz azul/)
 assert.equal(a.tipo,'vocabulario')
 assert.equal(a.verificado,true)
 assert.match(consulta('¿Qué significa traluz ahora?').fuentes[0],/traluz.*lápiz azul/)
 assert.match(consulta('¿Cómo se llaman los lapices azules en el taller?').respuesta,/traluces/)
 assert.match(consulta('¿Qué nombre le di a la libreta de dibujo?').respuesta,/solma/)
 assert.equal(consulta('¿Cómo se llama el lápiz verde?'),undefined)
 assert.ok(consulta('¿Cómo se llama el lápiz?').duda)
 assert.deepEqual(p.asociaciones24,[])
})

test('58 · la palabra expresa vence a la última mención sin borrar otras palabras',()=>{
 const {decidir,consulta,p,deshacer}=dialogo()
 decidir('En mi cuento, las arbas son hojas verdes.')
 decidir('Las mentas son flores rojas.')
 decidir('Mejor cambio el color de las arbas. Ahora son hojas doradas.')
 assert.match(consulta('¿Cómo se llaman las hojas doradas en mi cuento?').respuesta,/arbas/)
 assert.match(consulta('¿Qué son las mentas?').respuesta,/flores rojas/)
 assert.equal(consulta('¿Cómo se llaman las hojas verdes?'),undefined)
 assert.equal(p.asociaciones24.length,0)
 deshacer()
 assert.match(consulta('¿Qué significan las arbas?').respuesta,/hojas verdes/)
 assert.equal(consulta('¿Cómo se llaman las hojas doradas?'),undefined)
})

test('58 · la corrección es temporal salvo instrucción de guardar',()=>{
 const {decidir,consulta,p,estado}=dialogo()
 decidir('Recuerda que una nalia es una rueda de papel.')
 assert.equal(p.asociaciones24[0].v,'una rueda de papel')
 decidir('Cambio de idea. Ahora una nalia es un círculo de plata.')
 assert.match(consulta('¿Qué significa nalia ahora?').respuesta,/círculo de plata/)
 assert.equal(p.asociaciones24[0].v,'una rueda de papel')
 assert.ok(consulta('Una nalia es una cinta roja.').duda)
 decidir('Recuerda que una nalia es una cinta roja.')
 assert.equal(p.asociaciones24[0].v,'una cinta roja')
 assert.equal(p.asociaciones24.length,1)
 estado.sesion24.datos=[]
 p.asociaciones24=[]
 assert.equal(consulta('¿Qué es una nalia?'),undefined)
 assert.ok(consulta('Corrijo, ahora es una piedra de cobre.').duda)
})

test('58 · los nombres con plural ambiguo y dos definiciones iguales exigen aclaración',()=>{
 const consulta=(q,definiciones)=>interpretarVocabulario58(q,{definiciones})[0]
 const ds=[{tema:'gor',v:'una aguja'},{tema:'gore',v:'una brújula'}]
 assert.ok(consulta('¿Qué son los gores?',ds).duda)
 assert.match(consulta('¿Qué es un gore?',ds).respuesta,/brújula/)
 assert.ok(consulta('¿Cómo se llama la aguja?',[...ds,{tema:'dapa',v:'una aguja'}]).duda)
 assert.ok(consulta('Ahora son agujas plateadas.',ds).duda)
})

test('58 · no emitir altas en consultas, hipótesis, peticiones privadas, negaciones o tasas',()=>{
 const {consulta,decidir}=dialogo()
 decidir('Una dresa es una caja amarilla.')
 for(const q of ['¿Una dresa es una caja azul?', 'Si una dresa es una caja azul, ¿cómo la distingo?',
  'No guardes que una dresa es una caja azul.', 'Esto es privado. Una dresa es una caja azul.',
  'Solo escucha. Una dresa es una caja azul.', 'Creo que una dresa es una caja roja.',
  'Dijo que una dresa es una caja azul.', 'Una dresa no es una caja azul.',
  'Recuerda que una dresa es una contraseña.', 'Una dresa es una caja con cuatro patas.',
  'Cada dresa contiene cuatro medias.', 'Dos dresas son tres cajas.', 'Un pufo vale un euro.',
  'Un liro es un tipo de fruta.', 'Una dresa es un cajón. Otro objeto es una lámpara.',
  '/nuevo','Deshaz la última corrección.','Olvida dresa.']){
  assert.equal(consulta(q)?.ensenar,undefined,q)
 }
 assert.match(consulta('¿Qué son las dresas?').respuesta,/caja amarilla/)
})

test('58 · la referencia implícita requiere foco vigente',()=>{
 const {decidir,consulta}=dialogo()
 decidir('Una ventra es una hoja seca.')
 decidir('Ahora es una hoja nueva.')
 assert.match(consulta('¿Qué es una ventra?').respuesta,/hoja nueva/)
 decidir('Cambiemos de tema.')
 assert.ok(consulta('Ahora es una estrella roja.').duda)
 assert.match(consulta('¿Qué era una ventra?').respuesta,/hoja nueva/)
})

test('58 · distingue una corrección pospuesta de una observación horaria',()=>{
 const {decidir,consulta}=dialogo()
 decidir('Una narpa es una taza amarilla.')
 decidir('La narpa ahora significa una jarra de loza.')
 assert.match(consulta('¿Qué te dije que era una narpa?').respuesta,/jarra de loza/)
 for(const q of ['Ahora es martes.','Ahora son las cuatro.','Ahora es tarde.'])assert.equal(consulta(q),undefined)
})

test('58 · buscar por finalidad y distinguir dos acciones con el mismo sustantivo',()=>{
 const {decidir,consulta}=dialogo()
 decidir('En nuestra comunidad, una tura es una mesa para cortar papel.')
 decidir('También decimos laca para una mesa para cortar tela.')
 assert.match(consulta('¿Qué palabra usamos para la mesa de cortar tela?').respuesta,/laca/)
 assert.match(consulta('¿Qué nombre usamos para la mesa de cortar papel?').respuesta,/tura/)
 assert.ok(consulta('¿Cómo se llama la mesa?').duda)
 assert.equal(consulta('¿Cómo se llama la mesa de piedra?'),undefined)
})

test('58 · definición de una acción, corrección y búsqueda inversa de la acción',()=>{
 const {decidir,consulta,deshacer}=dialogo()
 decidir('Estamos creando palabras. Vular significa correr despacio.')
 decidir('Cambio esa definición. Desde ahora vular es cantar en voz alta.')
 assert.match(consulta('¿Cómo diríamos con nuestro idioma eso de cantar en voz alta?').respuesta,/vular/)
 assert.equal(consulta('¿Cómo llamamos a correr despacio?'),undefined)
 deshacer()
 assert.match(consulta('¿Qué significa vular?').respuesta,/correr despacio/)
})

test('58 · composición de definiciones, actualización y límite circular',()=>{
 const {decidir,consulta}=dialogo()
 decidir('En el dialecto del valle, nahún significa posada.')
 decidir('Una posada aquí es una casa con techo de hojas.')
 const r=consulta('¿Qué tipo de edificio es un nahun según lo que te dije?')
 assert.match(r.respuesta,/casa con techo de hojas/)
 assert.equal(r.fuentes.length,2)
 decidir('Corrijo, una posada es una casa de madera.')
 assert.match(consulta('¿Qué es un nahún?').respuesta,/casa de madera/)
 assert.doesNotMatch(consulta('¿Qué es un nahún?').respuesta,/hojas/)
 const definiciones=[{tema:'hilo',v:'cuerda'},{tema:'cuerda',v:'hilo'}]
 assert.ok(interpretarVocabulario58('¿Qué es un hilo?',{definiciones})[0].duda)
})

test('58 · las definiciones en plural y los nombres en pasado tienen rutas independientes',()=>{
 const {decidir,consulta}=dialogo()
 decidir('En mi cuaderno, los trazos cortos se llaman nerpos.')
 decidir('A los trazos que pueden borrarse les digo tapos.')
 assert.match(consulta('¿Qué son los nerpos?').respuesta,/trazos cortos/)
 assert.match(consulta('¿Qué son los tapos?').respuesta,/trazos que pueden borrarse/)
 assert.equal(consulta('El símbolo secreto se llama palio.'),undefined)
})

test('58 · un cambio de nombre conserva las dos entradas hasta que se solicite su olvido',()=>{
 const {decidir,consulta,p,estado}=dialogo()
 decidir('Al sello de los viajes lo llamé trizo.')
 decidir('Al sello de las compras lo llamé giro.')
 const q='He decidido cambiar el nombre del sello de los viajes. Ahora se llama selpa.'
 assert.ok(consulta(q.replace('selpa','giro')).duda)
 decidir(q)
 assert.match(consulta('¿Cómo se llama ahora el sello de los viajes?').respuesta,/selpa/)
 assert.match(consulta('¿Cómo se llama el sello de las compras?').respuesta,/giro/)
 assert.equal(definiciones57(estado,p).length,3)
 assert.equal(p.asociaciones24.length,0)
 assert.ok(interpretarVocabulario58('¿Cómo se llama el sello de los viajes?',{definiciones:definiciones57(estado,p)})[0].duda)
})
