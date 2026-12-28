import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cantidades62} from '../codigo37/app/cantidades62.mjs'
const ejecutar=(...qs)=>qs.map(cantidades62().turno)
test('Cantidad exacta, referente al mismo cajón y justificación',()=>{
 const a=ejecutar('En el cajón, todos los botones tienen cuatro agujeros.','Encontré un botón con dos agujeros en ese cajón.','¿Qué contradicción ves?')
 for(const r of a.slice(1))assert.match(r,/4.*2.*contraejemplo/)
})
test('Una constatación compatible no verifica una generalización',()=>{
 const [r]=ejecutar('Todos los paneles tienen treinta y dos focos. Vi un panel con 32 focos. ¿Lo confirma?')
 assert.match(r,/compatible.*no demuestra/)
})
test('Comprueba el lugar y el tipo de objeto que se cuenta',()=>{
 const r='Todas las sillas del taller tienen 4 patas.'
 assert.match(ejecutar(r,'Vi una silla de tres patas en la tienda.').at(-1),/lugares son distintos/)
 assert.match(ejecutar(r,'Vi una silla con tres patas.').at(-1),/Falta confirmar/)
 assert.equal(ejecutar(r,'Vi una silla con tres tornillos en el taller.').at(-1),null)
})
test('No toma cuentas, condiciones dudosas o recuerdos de un hilo cerrado',()=>{
 for(const final of ['¿Cuántas fichas hay en cinco cajas?', 'Tal vez vi una caja con 2 fichas.', 'No vi una caja con 6 fichas.', 'Una caja tiene 7,5 fichas.']){
  assert.deepEqual(ejecutar('Cada caja tiene 3 fichas.',final),[null,null])
 }
 const c=cantidades62()
 c.turno('Todos los aviones tienen dos alas.')
 c.borrar()
 assert.equal(c.turno('Observé un avión con tres alas.'),null)
})
test('Compara precios unitarios exactos con cifras y palabras',()=>{
 const [r]=ejecutar('Todas las entradas cuestan diez pesos. Una entrada cuesta ocho pesos. ¿Hay contradicción?')
 assert.match(r,/10 pesos.*8 pesos.*contradice/)
 const a=ejecutar('Cada pase vale un dólar.', 'Un pase cuesta 1 dólar.', '¿Se cumple?')
 assert.match(a.at(-1),/1 dólar.*compatible.*no demuestra/)
 assert.match(ejecutar('Todos los libros cuestan 2 euros.', 'Vi un libro que vale un euro.').at(-1),/2 euros.*1 euro.*contraejemplo/)
})
test('Distingue moneda, posesión y ámbito sin cambiar unidades',()=>{
 const r='Todas las cajas cuestan 12 pesos.'
 assert.match(ejecutar(r,'Una caja cuesta 8 euros.','¿Hay contradicción?').at(-1),/monedas son distintas/)
 assert.match(ejecutar(r,'Una caja contiene 8 pesos.','¿Qué concluyes?').at(-1),/Solo una/)
 assert.match(ejecutar('En la feria, '+r,'Una caja cuesta 8 pesos en la tienda.').at(-1),/lugares son distintos/)
})
test('No toma operaciones, precios sin moneda ni formas discordantes',()=>{
 for(const x of ['¿Cuánto cuestan tres boletos?', 'Un boleto cuesta 2,50 euros.', 'Un boleto cuesta 5.', 'Un boleto cuesta 1 euros.', 'Un boleto cuestan cuatro euros.']){
  assert.deepEqual(ejecutar('Cada boleto cuesta 2 euros.',x),[null,null])
 }
 assert.deepEqual(ejecutar('Todos los boletos cuesta 3 euros.', 'Un boleto cuesta 2 euros.'),[null,null])
})
