import test from 'node:test'
import assert from 'node:assert/strict'
import {crearClases60} from '../app/clases60.mjs'

// Cada prueba posee un hilo nuevo. Solo interrogamos la interfaz pública y
// comprobamos también los eslabones de las respuestas cuando son relevantes.
const afirmativa=/^Sí[.!]/u
const negativa=/^No[.!]/u
const incierta=/no puedo deducir|falta (?:un |una )?(?:vínculo|relación)|no se deduce|no hay (?:información|datos)/iu
const choque=/contradic|premisas? (?:en conflicto|incompatible)|se contradicen/iu

function cotejar(m,q,patron,definiciones){
 const r=m.turno(q,definiciones)
 assert.equal(typeof r,'string',q+' → '+String(r))
 assert.match(r,patron,q+' → '+r)
 return r
}

// Cuando el enunciado no es interpretable, el módulo puede ceder el turno.
// Una conclusión sin respaldo o una negación categórica serían errores.
function sinPrueba(m,q){
 const r=m.turno(q)
 if(r!==null)assert.match(r,incierta,q+' → '+r)
}

test('Conecta cuantificadores, pertenencia y atributos a pesar del orden de presentación',()=>{
 const premisas=['Todos los lufos son zarpos','Todos los zarpos son glifos','Cada glifo tiene franjas','Sira es un lufo']
 for(const orden of [[0,1,2,3],[3,2,1,0],[2,0,3,1],[1,3,0,2]]){
  const m=crearClases60()
  const q=orden.map(i=>premisas[i]).join('. ')+'. ¿Sira tiene franjas?'
  const r=cotejar(m,q,afirmativa)
  assert.match(r,/Sira.*lufo.*zarpo.*glifo.*franjas/iu)
  cotejar(m,'¿Por qué?',/lufo.*zarpo.*glifo.*franjas/iu)
  cotejar(m,'¿A qué clase pertenece Sira?',/glifo/iu)
 }
})

test('Flexiona nombres de clase y distingue posesión, necesidad y capacidad',()=>{
 const m=crearClases60()
 cotejar(m,'Todas las canoas son naves. Todas las naves necesitan timón. Vega es una canoa. ¿Necesita Vega un timón?',afirmativa)
 cotejar(m,'¿Qué necesita Vega?',/canoa.*nave.*timón/iu)
 cotejar(m,'¿Vega tiene un timón?',incierta)
 cotejar(m,'Todos los ratones son roedores. Rita es un ratón. ¿Es Rita roedor?',afirmativa)
 cotejar(m,'Cada roedor puede correr. ¿Puede Rita correr?',afirmativa)
 cotejar(m,'¿Qué puede hacer Rita?',/ratón.*roedor.*correr/iu)
 cotejar(m,'¿Rita necesita correr?',incierta)
})

test('No invierte una inclusión ni deriva una clase a partir de una propiedad compartida',()=>{
 const m=crearClases60()
 cotejar(m,'Todos los nardos son flores. Todas las flores tienen pétalos. Nela es una flor. ¿Nela tiene pétalos?',afirmativa)
 cotejar(m,'¿Nela es un nardo?',incierta)
 cotejar(m,'¿Todas las flores son nardos?',incierta)
 cotejar(m,'Milo tiene pétalos. ¿Milo es una flor?',incierta)
 cotejar(m,'¿Milo es un nardo?',incierta)
})

test('Tener o necesitar un objeto no convierte al poseedor en ese objeto',()=>{
 const m=crearClases60()
 cotejar(m,'Todas las cajas tienen tapas. Todas las tapas son discos. Todos los discos tienen bordes. Luma es una caja. ¿Luma tiene tapas?',afirmativa)
 cotejar(m,'¿Luma es un disco?',incierta)
 cotejar(m,'¿Luma tiene bordes?',incierta)
})

test('Distingue negación explícita de la falta de datos y detiene una ruta negativa',()=>{
 const m=crearClases60()
 cotejar(m,'Cada pilo es un mexo. Ningún mexo es rofo. Cada rofo tiene alas. Ivo es pilo. ¿Ivo es un rofo?',negativa)
 cotejar(m,'¿Ivo tiene alas?',incierta)
 cotejar(m,'¿Ivo es un mexo?',afirmativa)
 cotejar(m,'Ninguna nube puede nadar. Ara es nube. ¿Ara puede nadar?',negativa)
 cotejar(m,'¿Ara necesita nadar?',incierta)
})

test('Identifica dos premisas en conflicto y distingue una rectificación explícita',()=>{
 const m=crearClases60()
 const r=cotejar(m,'Todos los mirlos pueden volar. Ningún mirlo puede volar. Lito es un mirlo. ¿Lito puede volar?',choque)
 assert.match(r,/mirlo.*puede volar/iu)
 assert.match(r,/no puede volar/iu)
 cotejar(m,'Rectifico, ningún mirlo puede volar. ¿Lito puede volar?',negativa)
 cotejar(m,'Corrijo, todos los mirlos pueden volar. ¿Lito puede volar?',afirmativa)
})

test('Cambiar la clase de un individuo deja vigentes las premisas del resto',()=>{
 const m=crearClases60()
 cotejar(m,'Todos los pilos tienen aletas. Todos los gromos necesitan agua. Tara es pilo. Lumi es pilo. ¿Tara tiene aletas?',afirmativa)
 cotejar(m,'Me equivoqué, Tara es un gromo. ¿Tara necesita agua?',afirmativa)
 cotejar(m,'¿Tara tiene aletas?',incierta)
 cotejar(m,'¿Lumi tiene aletas?',afirmativa)
 cotejar(m,'¿Lumi necesita agua?',incierta)
})

test('Un ciclo no fabrica atributos ni impide una deducción que sale del ciclo',()=>{
 const m=crearClases60()
 for(const regla of ['Todos los nulbos son terbos.','Todos los terbos son licos.','Todos los licos son nulbos.',
  'Cada lico es un tibro.','Cada tibro necesita luz.','Reno es nulbo.']){
   m.turno(regla)
   m.turno(regla)
 }
 const r=cotejar(m,'¿Reno necesita luz?',afirmativa)
 assert.match(r,/nulbo.*terbo.*lico.*tibro.*luz/iu)
 assert.ok(r.length<500,'La justificación no debe recorrer el ciclo varias veces.')
 cotejar(m,'¿Reno necesita tierra?',incierta)
})

test('La pregunta abreviada cambia el individuo y la justificación sigue el nuevo caso',()=>{
 const m=crearClases60()
 cotejar(m,'Todas las mesas tienen patas. Ninguna caja tiene patas. Mina es mesa. Zora es caja. ¿Mina tiene patas?',afirmativa)
 cotejar(m,'¿Y Zora?',negativa)
 const r=cotejar(m,'¿Cómo lo dedujiste?',/Zora.*caja.*no tiene patas/iu)
 assert.doesNotMatch(r,/Mina/u)
})

test('Una hipótesis se puede explorar sin alterar el relato',()=>{
 const m=crearClases60()
 m.turno('Todos los linos tienen rayas. Max es lino.')
 cotejar(m,'¿Si Lina es lino, Lina tiene rayas?',/supuesto.*Sí.*Lina.*rayas/iu)
 sinPrueba(m,'¿Lina tiene rayas?')
 cotejar(m,'¿Max tiene rayas?',afirmativa)
})

test('Una definición dada como pista se usa solamente en la llamada que la recibe',()=>{
 const m=crearClases60()
 m.turno('Todos los rimos tienen luz. Rolo es tripo.')
 const pista=[{tema:'tripo',v:'un rimo'}]
 const copia=JSON.stringify(pista)
 cotejar(m,'¿Rolo tiene luz?',afirmativa,pista)
 assert.equal(JSON.stringify(pista),copia)
 sinPrueba(m,'¿Rolo tiene luz?')
})

test('No trata excepciones, conjeturas ni ciertos plurales como una ley universal garantizada',()=>{
 for(const frase of ['Algunos tilos tienen frutos.', 'Casi todos los tilos tienen frutos.',
  'Todos los tilos tienen frutos salvo uno.', 'Todos los tilos tienen frutos excepto Lalo.',
  'Quizás todos los tilos tienen frutos.', 'Tal vez todos los tilos tienen frutos.',
  'Los tilos suelen tener frutos.', 'A veces los tilos tienen frutos.']){
   const m=crearClases60()
   assert.equal(m.turno(frase),null,frase)
   sinPrueba(m,'Lalo es tilo. ¿Lalo tiene frutos?')
 }
 const m=crearClases60()
 cotejar(m,'Los tilos son árboles.',/plural.*relato|supuesto/iu)
})

test('La privacidad protege las premisas y evita revelar datos reservados en una explicación',()=>{
 for(const entrada of ['No lo guardes. Sara es recolectora.', 'Sin registrar. Sara es recolectora.',
  'Solo escucha. Sara es recolectora.', 'Esto queda entre nosotros. Sara es recolectora.',
  'Sara es recolectora. Mi contraseña es ficticia.', 'Sara es recolectora. Mi correo es inventado.',
  'Sara es recolectora. Mi código de acceso es ficticio.', 'No aprendas esto. Sara es recolectora.']){
   const m=crearClases60()
   m.turno('Todas las recolectoras tienen cestas. Eva es recolectora.')
   assert.equal(m.turno(entrada),null,entrada)
   sinPrueba(m,'¿Sara tiene cestas?')
   cotejar(m,'¿Eva tiene cestas?',afirmativa)
   assert.doesNotMatch(m.turno('¿Por qué?')??'',/Sara|contraseña|correo|acceso|fictici/iu)
 }
})

test('El cambio de tema y el borrado explícito separan historias e instancias',()=>{
 const a=crearClases60(),b=crearClases60()
 cotejar(a,'Todos los botes tienen vela. Lio es bote. ¿Lio tiene vela?',afirmativa)
 sinPrueba(b,'¿Lio tiene vela?')
 cotejar(b,'Ningún bote tiene vela. Lio es bote. ¿Lio tiene vela?',negativa)
 a.borrar()
 assert.equal(a.turno('¿Por qué?'),null)
 sinPrueba(a,'¿Lio tiene vela?')
 cotejar(b,'¿Lio tiene vela?',negativa)
 b.turno('Cambiemos de tema.')
 sinPrueba(b,'¿Lio tiene vela?')
})

test('No confunde una consulta con enseñanza, código ni instrucciones para el chat',()=>{
 const m=crearClases60()
 for(const q of [null,undefined,false,7,{},'/salir','/guardar59','/fuente59','Escribe un cuento sobre gatos.',
  'Los loros tienen 2 alas.', 'Todos los trenes son largos.\u0000', 'Todos los '.repeat(100),
  '¿Qué es la fotosíntesis?', '¿Por qué?', '¿Me dices cómo se conjuga tener?', 'Milo es un tren.']){
  assert.equal(m.turno(q),null,String(q))
 }
 m.turno('Todos los rayos son luces.')
 sinPrueba(m,'¿Rosa es un rayo?')
 sinPrueba(m,'¿Rosa es una luz?')
})

test('No confunde «no» con la segunda parte del nombre ni usa una pertenencia negada',()=>{
 const m=crearClases60()
 cotejar(m,'Todos los brillos necesitan luz. Marino no es brillo. ¿Marino es brillo?',negativa)
 cotejar(m,'¿Marino necesita luz?',incierta)
 cotejar(m,'Corrijo, Marino es brillo. ¿Marino necesita luz?',afirmativa)
 cotejar(m,'Ningún lazo tiene rayas. Rita es lazo. Rita tiene rayas. ¿Rita tiene rayas?',choque)
 cotejar(m,'En realidad, Rita no tiene rayas. ¿Rita tiene rayas?',negativa)
})

test('Una pertenencia contradictoria invalida las conclusiones que dependen de ella',()=>{
 const m=crearClases60()
 const r=cotejar(m,'Todos los cerpos son roldos. Ningún cerpo es roldo. Cada roldo tiene botones. Mimi es cerpo. ¿Mimi tiene botones?',choque)
 assert.match(r,/no es roldo/iu)
 cotejar(m,'Corrijo, todos los cerpos son roldos. ¿Mimi tiene botones?',afirmativa)
})

test('Una observación singular nunca habilita una regla para una clase homónima',()=>{
 const m=crearClases60()
 cotejar(m,'Cada faro es una señal. Nora es faro. ¿Nora es señal?',afirmativa)
 sinPrueba(m,'¿Todas las noras son señales?')
 cotejar(m,'¿Todos los faros son señales?',afirmativa)
})

test('No recupera la respuesta de otra pregunta cuando el objetivo es desconocido o muy largo',()=>{
 const m=crearClases60()
 cotejar(m,'Todos los trenes necesitan energía. Tero es tren. ¿Tero necesita energía?',afirmativa)
 cotejar(m,'¿Tero necesita café?',incierta)
 assert.doesNotMatch(m.turno('¿Por qué?')??'',/tren necesita energía/u)
 sinPrueba(m,'¿Tero necesita una estación muy grande?')
 sinPrueba(m,'¿Necesita Tero una estación muy grande?')
 assert.doesNotMatch(m.turno('¿Por qué?')??'',/tren necesita energía/u)
})

test('Acepta preguntas hipotéticas con el signo de apertura tras la condición',()=>{
 const m=crearClases60()
 m.turno('Todos los lumos tienen marcas.')
 cotejar(m,'Si Yara es un lumo, ¿Yara tiene marcas?',/supuesto.*Sí.*Yara.*marcas/iu)
 sinPrueba(m,'¿Yara tiene marcas?')
})

test('Mantiene conceptos de dos palabras y reconoce pertenencia a una clase',()=>{
 const m=crearClases60()
 cotejar(m,'Cada luna azul es una luz tenue. Toda luz tenue necesita sombra. Estela es luna azul. ¿Estela necesita sombra?',afirmativa)
 cotejar(m,'¿Estela es luz tenue?',afirmativa)
 sinPrueba(m,'¿Estela es luna roja?')
 const n=crearClases60()
 cotejar(n,'Todos los cerdos son un tipo de mamífero. Cada mamífero necesita agua. Nilo pertenece a los cerdos. ¿Nilo pertenece a los mamíferos?',afirmativa)
 cotejar(n,'¿Puedo concluir que Nilo necesita agua?',afirmativa)
})

test('El desacuerdo de un supuesto no contamina las respuestas posteriores',()=>{
 const m=crearClases60()
 cotejar(m,'Todos los telos tienen escamas. Uma es telo. ¿Uma tiene escamas?',afirmativa)
 cotejar(m,'¿Si Uma no es un telo, Uma tiene escamas?',choque)
 cotejar(m,'¿Uma tiene escamas?',afirmativa)
})

test('La entrada inválida se descarta como una unidad y no crea vínculos entre historias',()=>{
 const m=crearClases60()
 m.turno('Todos los disparos son sonidos. Vera es sonido.')
 assert.equal(m.turno('Nico es sonido. No interpreto el resto de la frase.'),null)
 sinPrueba(m,'¿Nico es sonido?')
 cotejar(m,'¿Vera es sonido?',afirmativa)
})

test('Recorre jerarquías de distinta profundidad sin depender de los nombres ni del orden',()=>{
 // Plantillas de control, con símbolos que no proceden del catálogo.
 const nombres=['nibo','turo','bamo','lizmo','zarfo','premo','grumo','sulfo','viro','quelo']
 for(let i=0;i<6;i++){
  for(const largo of [2,4,7,10]){
   const m=crearClases60()
   const ruta=nombres.slice(i).concat(nombres.slice(0,i)).slice(0,largo)
   const reglas=ruta.slice(1).map((nombre,j)=>'Todos los '+ruta[j]+'s son '+nombre+'s.')
   for(const regla of i%2?reglas.reverse():reglas)m.turno(regla)
   const base=ruta[0],fin=ruta.at(-1)
   m.turno('Cada '+fin+' tiene ranuras.')
   m.turno('Noa es '+base+'.')
   const r=cotejar(m,'¿Noa tiene ranuras?',afirmativa)
   assert.match(r,new RegExp(ruta.join('.*')+'.*ranuras','iu'))
   sinPrueba(m,'¿Todos los '+fin+'s son '+base+'s?')
  }
 }
})

test('No mezcla partes con subclases',()=>{
 const m=crearClases60()
 m.turno('Todos los naranjos son árboles.')
 assert.equal(m.turno('Todas las ramas son parte de los naranjos.'),null)
 sinPrueba(m,'¿Todas las ramas son árboles?')
 cotejar(m,'¿Todos los naranjos son árboles?',afirmativa)
})

test('Evita asignar una negación simple cuando hay dos negaciones',()=>{
 const m=crearClases60()
 assert.equal(m.turno('Ningún perro no tiene cola.'),null)
 sinPrueba(m,'Lilo es un perro. ¿Lilo tiene cola?')
})

test('Los nombres propios conservan su letra final aunque parezca una marca de plural',()=>{
 const m=crearClases60()
 cotejar(m,'Todos los gatos tienen bigotes. Carlos es un gato. ¿Carlos tiene bigotes?',afirmativa)
 sinPrueba(m,'¿Carlo tiene bigotes?')
 cotejar(m,'Ningún lagarto tiene bigotes. Carlo es un lagarto. ¿Carlo tiene bigotes?',negativa)
 cotejar(m,'¿Y Carlos?',afirmativa)
})

// Los factores proceden de las definiciones del perfil. La pertenencia a una
// clase habilita una equivalencia pero no añade un factor de multiplicación.
const medidas=Object.freeze([
 Object.freeze({tema:'caja',v:'un recipiente con 3 bolsas'}),
 Object.freeze({tema:'bolsa',v:'un paquete con 5 fichas'})
])

test('Cruza clases con dos relaciones de contenido y explica el resultado de cada turno',()=>{
 const m=crearClases60()
 m.turno('Todos los cofres son cajas.')
 cotejar(m,'¿Cuántas fichas hay en 4 cofres?',/^60 fichas.*cofre.*caja.*bolsa.*4 × 3 × 5 = 60/u,medidas)
 cotejar(m,'¿Y en dos?',/^30 fichas.*2 × 3 × 5 = 30/u,medidas)
 cotejar(m,'¿Por qué?',/cofre.*caja.*bolsa.*2 × 3 × 5 = 30/u,medidas)
 cotejar(m,'¿Cuántas bolsas hay en 4 cofres?',/^12 bolsas.*4 × 3 = 12/u,medidas)
 assert.equal(m.turno('¿Cuántas fichas hay en 4 cofres?'),null)
 m.borrar()
 assert.equal(m.turno('¿Cuántas fichas hay en 4 cofres?',medidas),null)
})

test('Una exclusión no transmite medidas y una contradicción impide dar una cifra',()=>{
 const m=crearClases60()
 m.turno('Ningún cofre es una caja.')
 assert.equal(m.turno('¿Cuántas bolsas hay en 4 cofres?',medidas),null)
 m.turno('Todos los cofres son cajas.')
 cotejar(m,'¿Cuántas bolsas hay en 4 cofres?',choque,medidas)
})

test('Pide aclaración si hay dos caminos hacia una medida y evita reutilizar el cálculo previo',()=>{
 const m=crearClases60()
 m.turno('Todos los cofres son cajas.')
 cotejar(m,'¿Cuántas fichas hay en 4 cofres?',/^60 fichas/u,medidas)
 const conflicto=[...medidas,{tema:'caja',v:'contiene 8 fichas'}]
 cotejar(m,'¿Cuántas fichas hay en 4 cofres?',/ruta|equivalencia|aclarar/iu,conflicto)
 assert.equal(m.turno('¿Por qué?',conflicto),null)
})

test('El seguimiento acepta cero y no arrastra una unidad si la pregunta cambia de objeto',()=>{
 const m=crearClases60()
 m.turno('Todos los cofres son cajas.')
 cotejar(m,'¿Cuántas fichas hay en 4 cofres?',/^60 fichas/u,medidas)
 cotejar(m,'¿Y en 0?',/^0 fichas.*0 × 3 × 5 = 0/u,medidas)
 assert.equal(m.turno('¿Y en dos libros?',medidas),null)
})
