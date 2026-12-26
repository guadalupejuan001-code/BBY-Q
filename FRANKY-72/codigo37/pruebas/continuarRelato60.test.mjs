import test from 'node:test'
import assert from 'node:assert/strict'
import {continuarRelato60 as leer} from '../app/continuarRelato60.mjs'

test('60 · la vista de la persona ausente requiere una colocación y un cambio oculto',()=>{
 const a='Amelia puso la moneda en la caja negra.'
 const b='Amelia salió y Juan trasladó la moneda al cajón sin avisarle.'
 const q='¿Dónde cree Amelia que está la moneda?'
 assert.match(leer(q,[a,b,'¿Cuál es el doble de cuatro?']),/Amelia.*caja negra/)
 assert.equal(leer(q,[a,b.replace(' sin avisarle','')]),null)
 assert.equal(leer(q,[b]),null)
 assert.equal(leer('¿Dónde cree Juan que está la moneda?',[a,b]),null)
})
test('60 · los roles se recuperan después de otra pregunta y con candidatos únicos',()=>{
 const xs=['En mi historia la violinista se llama Lía y la tenista se llama Rosa.','¿Cuánto es nueve menos uno?']
 const q='Volvamos al relato. ¿Quién toca el violín?'
 assert.equal(leer(q,xs),'Lía.')
 assert.equal(leer('¿Quién juega al tenis?',xs),'Rosa.')
 assert.equal(leer(q,[...xs,'La violinista se llama Sara.']),null)
 assert.equal(leer('¿Quién toca el arpa?',xs),null)
})
test('60 · la palabra elegida por la persona admite singular y el significado conserva el numeral',()=>{
 assert.match(leer('¿Cómo pido uno solo en singular?',['A los relojes de mi casa les digo tucos.']),/«tuco»/)
 const historia=['En nuestro cuento, un zeno es un reloj de arena.','Pedro compró cuatro zenos en la feria.']
 assert.equal(leer('¿Qué compró Pedro en palabras comunes?',historia),'Pedro compró cuatro relojes de arena.')
 assert.equal(leer('¿Qué compró Javier en palabras comunes?',historia),null)
 assert.equal(leer('¿Qué compró Pedro en palabras comunes?',historia.slice(1)),null)
})
test('60 · el orden parcial y el tiempo verbal funcionan con sucesos nuevos',()=>{
 const orden=['El autobús llegó antes del desfile y después de la lluvia.']
 assert.equal(leer('¿Qué ocurrió en segundo lugar?',orden),'El autobús llegó.')
 assert.equal(leer('¿Qué ocurrió en segundo lugar?',['Comí antes del cine y antes de la fiesta.']),null)
 const h=['Sonia compró libros ayer, compra frutas hoy y comprará lápices mañana.']
 assert.equal(leer('¿Qué comprará mañana?',h),'Sonia comprará lápices mañana.')
 assert.equal(leer('¿Qué compró ayer?',h),'Sonia compró libros ayer.')
 assert.equal(leer('¿Qué compra hoy?',h),'Sonia compra frutas hoy.')
 assert.equal(leer('¿Qué comprará ayer?',h),null)
})
test('60 · préstamo con dueño expreso y préstamo con origen indeterminado',()=>{
 const h=['Leo olvidó su libro. Ada le prestó el suyo.']
 assert.equal(leer('¿De quién es el libro que le prestaron a Leo?',h),'Era de Ada.')
 assert.equal(leer('¿De quién es el libro que le prestaron a Luis?',h),null)
 assert.equal(leer('¿De quién es el libro que le prestaron a Leo?',['Leo olvidó su libro. Ada le prestó la suya.']),null)
 const base='Ada puso una pera en la cocina y otra en el comedor.'
 const q='¿De dónde era la que vendió?'
 assert.match(leer(q,[base,'Después vendió una de las dos.']),/No se especifica/)
 assert.equal(leer(q,[base,'Después vendió la del comedor.']),null)
})
test('60 · mover un recipiente conserva el vínculo de su contenido',()=>{
 const h=['Marina metió una llave dentro de una mochila y puso la mochila en el coche.','Sara trasladó la mochila entera a la oficina.']
 assert.match(leer('¿Dónde quedó la llave tras mover la mochila?',h),/mochila.*oficina/)
 assert.equal(leer('¿Dónde quedó la carta tras mover la mochila?',h),null)
 assert.equal(leer('¿Dónde quedó la llave tras mover la mochila?',h.slice(0,1)),null)
})
test('60 · corregir el atributo de un propietario conserva el de los demás',()=>{
 const h=['En mi historia el gorro de Eva es azul y el de Leo es verde.','Corrijo el de Eva. Es rojo.']
 assert.equal(leer('¿De qué color es el de Leo?',h),'Verde.')
 assert.equal(leer('¿De qué color es el de Eva?',h),'Rojo.')
 assert.equal(leer('¿De qué color es el de Ada?',h),null)
})
test('60 · la transferencia actualiza ambos saldos y rechaza cantidades imposibles',()=>{
 const base='En el bote rojo había diez canicas. En el bote azul había tres.'
 const h=[base,'Moví dos del rojo al azul.']
 const q='¿Cuántas canicas tiene ahora el bote azul?'
 assert.equal(leer(q,h),'Ahora hay 5 canicas.')
 assert.equal(leer('¿Cuántas canicas tiene ahora el bote rojo?',h),'Ahora hay 8 canicas.')
 assert.equal(leer(q,[base,'Moví once del rojo al azul.']),null)
 assert.equal(leer(q,[base,'Moví tres del gris al azul.']),null)
 assert.equal(leer(q,[...h,'Saqué otra del azul.']),null)
 assert.equal(leer(q,[base,'Si moviera dos del rojo al azul.']),null)
 assert.equal(leer(q,[...h,'/nuevo']),null)
 assert.equal(leer(q,[]),null)
})
