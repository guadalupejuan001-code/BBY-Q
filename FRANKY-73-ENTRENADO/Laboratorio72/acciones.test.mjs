import {test} from 'node:test'
import assert from 'node:assert/strict'
import {acciones72} from '../codigo37/app/acciones72.mjs'
import {recursosRelato72 as api,crearRelato72} from '../codigo37/app/relato72.mjs'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'

const regla='Un destello suma dos puntos y una ráfaga duplica el total.'
const base='Inicio con tres puntos.'
const q='¿Cuántos puntos hay?'
function serie(fin,r=regla,b=base){
 const filas=[r,b,fin].map((s,i)=>({s,i:i+1,j:1}))
 return acciones72(filas,api.leer(q),api)
}
test('La composición de acciones respeta el orden y registra pasos',()=>{
 for(const [texto,n] of [['Ocurre una ráfaga y luego un destello.',8],['Un destello y una ráfaga.',10],['Dos destellos, tres ráfagas.',56]]){
  const lector=crearRelato72()
  for(const s of [regla,base,texto])lector.turno(s)
  const r=lector.turno(q)
  assert.equal(r.valor,n)
  assert.deepEqual(r.evidencia.map(e=>e.turno).sort(),[1,2,3])
  assert.match(r.evidencia[0].metodo,/→/)
 }
})
test('Las acciones no fabrican un valor ante evidencia insuficiente',()=>{
 for(const x of ['No hubo destello.','Un relámpago.','Hay 890 ráfagas.','Una ráfaga y luego un evento desconocido.']){
  assert.equal(serie(x),null,x)
 }
 assert.equal(serie('Una ráfaga.',regla,'Empecé con cuatro objetos.'),null)
 assert.equal(serie('Un destello.',regla.replace('dos puntos','dos litros')),null)
 assert.equal(serie('Un destello.',regla+' Un destello resta tres puntos.'),null)
 const mitad=regla.replace('duplica el total','divide por dos')
 assert.equal(serie('Una ráfaga.',mitad),null)
 assert.equal(serie('Una ráfaga.',mitad,'Empecé con seis puntos.').valor,3)
})
test('Una pregunta elíptica conserva un solo turno y no aporta premisas',()=>{
 const lector=crearRelato72()
 lector.turno('Ari pidió pan y Tino pidió sopa.')
 lector.turno('¿Qué pidió Ari?')
 assert.equal(lector.turno('¿Y Tino?')?.valor,'sopa')
 assert.equal(lector.turno('¿Y Tino?'),null)
 lector.turno('¿Qué pidió Ari?')
 lector.borrar()
 assert.equal(lector.turno('¿Y Tino?'),null)
})
test('Un interrogativo átono en posición de sujeto deja pendiente el traslado',()=>{
 const m=crearSemantica72()
 m.turno('El libro está en el cajón.')
 const h=m.exportar()
 m.turno('¿Cómo dejó el libro en el banco?')
 assert.deepEqual(m.exportar(),h)
 m.turno('¿Dónde está el libro?')
 assert.equal(m.detalle().valor,'cajón')
 m.turno('como dejó el libro en el banco.')
 m.turno('¿Dónde está el libro?')
 assert.equal(m.detalle().estado,'ambiguo')
 assert.equal(m.detalle().confianza,0)
 m.turno('Ana puso el libro en la cama.')
 m.turno('¿Dónde está el libro?')
 assert.equal(m.detalle().valor,'cama')
})
