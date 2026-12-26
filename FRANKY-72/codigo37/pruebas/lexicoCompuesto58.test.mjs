import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarLexicoCompuesto58 as leer} from '../app/lexicoCompuesto58.mjs'

function consultar(q,...turnos){
 const r=leer(q,{intercambios:Object.freeze(turnos)})
 for(const x of r){
  assert.equal(x.ensenar,undefined)
  if(!x.duda)assert.ok(x.verificado&&x.fuentes.length&&x.criterios.length)
 }
 return r[0]
}
const mapa='En el club llamamos «zula» al faro, «mife» al puerto y «yeba» a la playa.'
test('intercambiar dos nombres conserva el tercero y deja rastro',()=>{
 const cambio='Intercambiamos los nombres del faro y la playa.'
 const paso='Me dicen que vaya a «zula».'
 const r=consultar('¿A qué sitio tengo que ir?',mapa,cambio,paso)
 assert.match(r.respuesta,/playa/)
 assert.deepEqual(r.fuentes,[mapa,cambio,paso])
 assert.equal(consultar('¿Cómo llamamos al puerto?',mapa,cambio).respuesta,'mife.')
})
test('una rectificación de nombre cambia solo su referente',()=>{
 const cambio='Rectifico el nombre del puerto. Lo llamamos «guti».'
 assert.equal(consultar('¿Qué palabra usamos para el puerto?',mapa,cambio).respuesta,'guti.')
 assert.equal(consultar('¿Qué significa mife?',mapa,cambio),undefined)
})
test('distingue dos objetos por el modificador y reconoce empates',()=>{
 const dic='«Muso» significa instrumento y «nilu» significa azul.'
 const escena='Tiene en la mano un violín azul y un tambor verde. Dice que me va a regalar un muso nilu.'
 const q='¿Cuál de los dos me va a regalar?'
 assert.match(consultar(q,dic,escena).respuesta,/violín azul/)
 assert.ok(consultar(q,dic,escena.replace('verde','azul')).duda)
 assert.equal(consultar('Quiero un muso nilu. ¿De qué color es el instrumento?',dic).respuesta,'azul.')
})
test('genera un código en ambos órdenes con evidencia de estado',()=>{
 const dic='«Zuni» significa cuaderno y «bera» significa vendido.'
 const hecho='Hoy vendí un cuaderno.'
 const q='¿Cómo queda la etiqueta del cuaderno?'
 assert.equal(consultar(q,dic,'Primero el tipo y luego el estado.',hecho).respuesta,'zuni bera')
 assert.equal(consultar(q,dic,'Primero el estado y después el objeto.',hecho).respuesta,'bera zuni')
 assert.equal(consultar(q,dic,hecho),undefined)
})
test('no usa hipótesis, mensajes privados o definiciones incompatibles',()=>{
 const q='¿Qué significa zula?'
 assert.equal(consultar(q,'Si '+mapa),undefined)
 assert.equal(consultar(q,'No aprendas. '+mapa),undefined)
 assert.ok(consultar(q,mapa,'«Zula» significa montaña.').duda)
 assert.equal(consultar(q,mapa,...Array(12).fill('Es tarde.')),undefined)
 assert.equal(consultar('¿Qué significa tren?',mapa,'Me ha pedido un zula.'),undefined)
})
test('recupera un modo de realizar una acción aunque cambie el verbo',()=>{
 const dic='«Xali» significa pintar con acuarelas y «lefu» significa pintar con óleos.'
 const hecho='Quiero que pinten el paisaje con acuarelas.'
 assert.equal(consultar('¿Qué palabra debo usar?',dic,hecho).respuesta,'xali.')
 assert.equal(consultar('¿Qué palabra debo usar?',dic,'Cambiamos el significado de «xali». Ahora significa pintar con lápices.',hecho),undefined)
})

test('la petición más reciente sin vínculo no hereda un significado anterior',()=>{
 const p='Me ha pedido un zula.'
 const q='¿Qué objeto me ha pedido?'
 assert.match(consultar(q,mapa,p).respuesta,/faro/)
 assert.equal(consultar(q,mapa,p,'Ahora me ha pedido algo distinto.'),undefined)
 assert.equal(consultar(q,mapa,'No guardes esto.',p),undefined)
})
test('una disyuntiva exige que el mensaje aluda al mismo suceso',()=>{
 const d='Usamos «gibo» cuando una visita se confirma y «sede» cuando se retrasa.'
 const m='El aviso dice «Cena gibo».'
 assert.match(consultar('¿La cena se ha confirmado o se ha retrasado?',d,m).respuesta,/confirma/)
 assert.equal(consultar('¿La reunión se ha confirmado o se ha retrasado?',d,m),undefined)
})
