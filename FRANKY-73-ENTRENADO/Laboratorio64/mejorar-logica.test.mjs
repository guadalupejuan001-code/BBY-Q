import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearLogica64} from '../codigo37/app/logica64.mjs'
const consultar=(...qs)=>{
 const h=crearLogica64()
 return qs.map(q=>h.turno(q)).at(-1)
}
test('Ordena por una cadena y rechaza relaciones cíclicas o inconexas',()=>{
 const t='Rosa va detrás de Luis y Elsa va detrás de Rosa.'
 assert.match(consultar(t,'¿Quién va primero, Elsa o Luis?').texto,/^Luis /)
 assert.match(consultar(t,'¿Quién va más cerca del final, Luis o Elsa?').texto,/^Elsa /)
 assert.equal(consultar(t,'Elsa va delante de Luis.','¿Quién va primero, Elsa o Luis?').estado,'pendiente')
 assert.equal(consultar(t,'Paz va delante de Ana.','¿Quién va primero, Paz o Luis?').estado,'pendiente')
})
test('Deduce el único lugar restante sin inventar una respuesta si quedan varios',()=>{
 const r='Una de las cuatro cajas contiene una gema.'
 const p='¿En cuál está la gema?'
 assert.equal(consultar(r,'La primera no tiene gema.',p).estado,'pendiente')
 assert.match(consultar(r,'La primera no tiene gema.','La tercera y la cuarta, ninguna tiene gema.',p).texto,/segunda caja/)
})
test('Separa la coincidencia parcial del conjunto completo',()=>{
 const r='Solo hay dos bicicletas, la de Mara y la de Alba.'
 const p='¿Todas tienen timbre?'
 assert.equal(consultar(r,'La de Mara tiene timbre.',p).estado,'pendiente')
 assert.equal(consultar(r,'La de Mara tiene timbre. La de Alba también.',p).estado,'comprobado')
 assert.match(consultar(r,'La de Mara tiene timbre y la de Alba no tiene timbre.',p).texto,/^No.*Alba/)
})
test('Compara el material en el mismo lugar y distingue otro grupo',()=>{
 const r='En el barrio dicen que todos los bancos son de hierro.'
 assert.match(consultar(r,'Vi un banco de cartón que no es de hierro en ese mismo barrio.','¿Eso basta para refutar la regla?').texto,/Hay un contraejemplo/)
 const t='Todas las prendas del taller rojo llevan marca.'
 assert.match(consultar(t,'Vi una prenda sin marca del taller amarillo.','¿Es un contraejemplo?').texto,/fuera del grupo/)
})
test('Propaga el color por clases nuevas y reconoce una ambigüedad',()=>{
 const r='Todos los dutis son besos y todos los besos son verdes.'
 const q='¿De qué color es Milo?'
 assert.match(consultar(r,'Milo es un duti.',q).texto,/verde/)
 assert.equal(consultar(r,'Todos los besos son azules.','Milo es un duti.',q).estado,'pendiente')
})
test('Descarta invertir una regla de un juego',()=>{
 assert.match(consultar('Si sale una estrella en la ruleta, sumas un punto.','Ana sumó un punto.','¿Es seguro que salió la estrella?').texto,/otra causa/)
})
test('Compara paridad y pertenencia al grupo dentro de la pregunta',()=>{
 const r='Todos los múltiplos de cinco son pares.'
 assert.match(consultar(r,'¿El número quince sirve para refutar eso?').texto,/15 es múltiplo de 5.*impar/)
 assert.match(consultar(r,'¿El 9 es un contraejemplo?').texto,/^No hay/)
})
