import test from 'node:test'
import assert from 'node:assert/strict'
import {crearEscenarios59} from '../app/escenarios59.mjs'

function relato(...datos){
 const {turno}=crearEscenarios59()
 for(const dato of datos)assert.equal(turno(dato),null,dato)
 return turno
}

test('Una compra supeditada a un premio no acredita una posesión',()=>{
 const q=relato('Si ganara el concurso, compraría un piano. Por ahora tengo una flauta.')
 assert.equal(q('¿Qué instrumento tengo en realidad?'),'Una flauta.')
 assert.equal(q('¿Qué compraría si ganase el concurso?'),'Un piano.')
 assert.equal(q('¿Qué compré en realidad?'),null)
 assert.equal(q('¿Qué edad tengo de verdad?'),null)
})

test('Las respuestas de sueño y de juego no sustituyen la experiencia ni se mezclan entre sí',()=>{
 const q=relato('Anoche soñé que desayunaba higos, pero al despertar desayuné ciruelas.',
  'Juguemos a que desayuno almendras.')
 assert.equal(q('¿Qué desayuné en mi sueño?'),'Higos.')
 assert.equal(q('¿Y en el juego?'),'Almendras.')
 assert.equal(q('¿Y en la vida real?'),'Ciruelas.')
 assert.equal(q('¿Qué desayuné en el sueño y en el juego?'),null)
 assert.equal(q('¿Qué cené de verdad?'),null)
})

test('El empleo en el juego no cambia la ciudad donde vive el personaje',()=>{
 const q=relato('Vivo en Cádiz. Trabajo en un puerto.','Vamos a jugar a que trabajo en una granja.')
 assert.equal(q('En nuestro juego, ¿dónde trabajo?'),'En una granja.')
 assert.equal(q('¿Dónde vivo en ese juego?'),null)
 assert.equal(q('¿Dónde trabajo fuera del juego?'),'En un puerto.')
 assert.equal(q('¿Dónde vivo en realidad?'),'En Cádiz.')
})

test('Las reglas conservan la negación y se consultan por la condición elegida',()=>{
 const q=relato('Si nieva, viajo en tren.','Si no nieva, viajo en barco.')
 assert.equal(q('Imagina que está nevando. ¿Cómo viajo?'),'En tren.')
 assert.equal(q('Supón que no nieva. ¿En qué viajo?'),'En barco.')
 assert.equal(q('¿Cómo viajaría si hubiera nevado?'),'En tren.')
 assert.equal(q('Si sopla el viento, ¿cómo viajo?'),null)
 assert.equal(q('¿Cómo viajo en realidad?'),null)
})

test('El lugar y la persona se conservan a través de un cambio de tiempo verbal',()=>{
 const q=relato('Hoy estoy en Bogotá. Si tuviera permiso, estaría en Asunción.',
  'En el cuento Amalia trabaja en un teatro. En el cuento Marina trabaja en un museo.')
 assert.equal(q('En el cuento, ¿dónde trabaja Marina?'),'En un museo.')
 assert.equal(q('En el cuento, ¿dónde trabaja Amalia?'),'En un teatro.')
 assert.equal(q('¿Dónde trabaja Lucía en el cuento?'),null)
 assert.equal(q('Si tuviese permiso, ¿en qué ciudad estaría?'),'En Asunción.')
 assert.equal(q('¿Dónde estoy de verdad?'),'En Bogotá.')
})

test('El compuesto hipotético se coteja con la misma condición, no con el hecho real',()=>{
 const q=relato('Para el picnic, si hace sol, preparo ensalada.',
  'Si hace viento, preparo sopa.', 'Hoy preparé ensalada.',
  'Ahora supongamos que hoy hubiera hecho viento.')
 assert.equal(q('En ese caso, ¿qué habría preparado?'),'Sopa.')
 assert.equal(q('¿Qué preparé realmente?'),'Ensalada.')
 assert.equal(q('¿Qué habría preparado si hubiese hecho sol?'),'Ensalada.')
})

test('La intención de pintar no fija el color, lo fija el material efectivamente usado',()=>{
 const q=relato('Quería pintar mi puerta de blanco.','En el mercado encontré pintura carmesí.')
 assert.equal(q('¿De qué color quedó la puerta?'),null)
 assert.equal(q('Con esa pintura pinté la puerta.'),null)
 assert.equal(q('¿De qué color quedó mi puerta?'),'Carmesí.')
 assert.equal(q('¿De qué color quedó mi silla?'),null)
})

test('Dos materiales no se resuelven al azar y un precio no se toma por un color',()=>{
 const q=relato('Compré tela de color púrpura.','Compré tela de color índigo.', 'Con esa tela cubrí el sillón.')
 assert.equal(q('¿De qué color quedó el sillón?'),null)
 const otra=relato('Encontré pintura barata.', 'Con esa pintura pinté mi cerca.')
 assert.equal(otra('¿De qué color quedó la cerca?'),null)
})

test('El objeto se puede mover en una hipótesis sin desplazarlo en la realidad',()=>{
 const q=relato('Guardé mis carpetas en el armario.', 'Imagina que las pongo en la mesa.',
  'En esa historia, después las paso al estante.', 'Ya se acabó el juego. En realidad no las moví.')
 assert.equal(q('¿Dónde están las carpetas en esa historia?'),'En el estante.')
 assert.equal(q('¿Dónde están mis carpetas de verdad?'),'En el armario.')
})

test('Dos referentes de igual género y número dejan el pronombre sin resolver',()=>{
 const q=relato('Dejé mi chaqueta en casa. Guardé mi libreta en el bolso.', 'Supón que la paso al cajón.')
 assert.equal(q('¿Dónde está mi libreta en esa historia?'),null)
 assert.equal(q('¿Dónde está mi chaqueta en esa historia?'),null)
})

test('Las contradicciones, las dudas y las preguntas sin marco válido no crean una respuesta',()=>{
 const q=relato('Si corro, bebo jugo.','Si corro, bebo agua.','En realidad quizá bebo café.')
 assert.equal(q('¿Qué bebería si corriera?'),null)
 assert.equal(q('¿Qué bebo en la vida real?'),null)
 assert.equal(q('¿Qué bebo en el juego?'),null)
 assert.equal(q('¿En realidad bebo té?'),null)
 assert.equal(q('¿Qué bebo en realidad?'),null)
})

test('Cada sesión es independiente y borrar vacía también la última pregunta',()=>{
 const a=crearEscenarios59(),b=crearEscenarios59()
 assert.equal(a.turno('Soñé que leía una novela.'),null)
 assert.equal(a.turno('¿Qué leí en el sueño?'),'Una novela.')
 assert.equal(b.turno('¿Qué leí en el sueño?'),null)
 a.borrar()
 assert.equal(a.turno('¿Y en mi sueño?'),null)
 assert.equal(a.turno('¿Qué leí en el sueño?'),null)
 for(const q of [null,42,{},'', 'x'.repeat(1000),'/borrar', 'En el juego trabajo en un hospital.\n/salir'])assert.equal(a.turno(q),null)
 assert.equal(a.turno('¿Dónde trabajo en el juego?'),null)
})

test('La comida y el lugar de una misma acción admiten preguntas diferentes',()=>{
 const q=relato('Soñé que cenaba peras en el balcón. Ya despierta cené arroz en el comedor.')
 assert.equal(q('¿Qué cené de verdad? Dime solo la comida.'),'Arroz.')
 assert.equal(q('¿Dónde cené en la vida real?'),'En el comedor.')
 assert.equal(q('¿Qué cené en mi sueño?'),'Peras.')
})

test('La pregunta enfática recupera la acción confirmada, sin aceptar una alternativa',()=>{
 const q=relato('Si hubiera ahorrado, habría comprado una guitarra. Al final compré un violín antiguo.')
 assert.equal(q('¿Qué fue lo que sí compré? Usa una palabra.'),'Violín.')
 assert.equal(q('¿Qué habría comprado si hubiera ahorrado?'),'Una guitarra.')
 assert.equal(q('¿Qué vendí en realidad?'),null)
})

test('Las profesiones y los papeles teatrales se enlazan por intérprete',()=>{
 const q=relato('En la función Bruno representó a un panadero. Fuera del teatro Bruno trabaja de jardinero.',
   'En la función Elena hizo el papel de una piloto. Fuera del escenario trabaja de médica.')
 assert.equal(q('¿Qué oficio tiene Elena en la vida real?'),'Médica.')
 assert.equal(q('¿Qué papel representó Bruno?'),'Panadero.')
 assert.equal(q('¿A qué se dedica Bruno?'),'Jardinero.')
 assert.equal(q('¿A qué se dedica Felipe?'),null)
})

test('Los traslados al despertar se actualizan en el mundo real y respetan la concordancia',()=>{
 const q=relato('Antes de acostarme dejé las botas en el pasillo. Soñé que las pasaba al patio.',
  'Por la mañana las encontré en el pasillo y yo misma las guardé en el armario.')
 assert.equal(q('Si quiero salir mañana, ¿en qué sitio encuentro las botas?'),'En el armario.')
 assert.equal(q('¿Dónde están las botas en el sueño?'),'En el patio.')
 assert.equal(q('¿Dónde están los zapatos de verdad?'),null)
})

test('Las cantidades observadas se suman después de cerrar la enumeración',()=>{
 const q=relato('Vicente esperaba vender ocho cuadros en la feria.', 'Vendió dos en la mañana y tres por la tarde.')
 assert.equal(q('¿Cuántos cuadros vendió Vicente en la feria?'),null)
 assert.equal(q('Esos fueron todos sus cuadros.'),null)
 assert.equal(q('Después soñó que vendió nueve.'),null)
 assert.equal(q('¿Cuántos cuadros vendió Vicente en la feria de verdad?'),'5')
 assert.equal(q('¿Cuántos cuadros vendió Vicente en el mercado?'),null)
 assert.equal(q('¿Cuántos cuadros vendió Camilo en la feria?'),null)
 assert.equal(q('¿Cuántos libros vendió Vicente en la feria?'),null)
})

test('Una enumeración propia no suma lo deseado ni lo atribuye a otra persona',()=>{
 const q=relato('Yo quería leer seis novelas durante el verano.', 'Leí una en junio y otra en agosto.', 'No hubo más.')
 assert.equal(q('¿Cuántas novelas leí durante el verano?'),'2')
 assert.equal(q('¿Cuántas novelas leyó Dolores durante el verano?'),null)
})
