import test from 'node:test'
import assert from 'node:assert/strict'
import {referenciaGramatical73} from '../../../codigo37/app/referenciaGramatical73.mjs'
function resolver(pregunta,...frases){
 return referenciaGramatical73(pregunta,frases.map((s,i)=>({s,i:i+1,j:1})))
}

test('el número discrimina aun con género idéntico y con auxiliar',()=>{
 const contexto='Había una moneda y unas joyas sobre la mesa'
 for(const [pronombre,valor] of [['La','moneda'],['Las','joyas']]){
  const r=resolver('¿Qué he vendido?',contexto,pronombre+' he vendido esta mañana')
  assert.equal(r.valor,valor)
  assert.deepEqual(r.evidencia.map(e=>e.turno),[1,2])
 }
})
test('concordancia ambigua, acción negada o sujeto distinto',()=>{
 const contexto='Vi el cojín y el jarrón'
 const r=resolver('¿Qué compró Omar?',contexto,'Omar lo compró')
 assert.equal(r.estado,'desconocido')
 assert.match(r.pregunta,/cojín.*jarrón/)
 assert.equal(resolver('¿Qué compró Omar?',contexto,'Omar no lo compró'),null)
 assert.equal(resolver('¿Qué compró Omar?',contexto,'Eva lo compró'),null)
 assert.equal(resolver('¿Qué vendió Eva?',contexto,'Eva lo compró'),null)
})
test('elipsis con cambio de orden y referente ausente',()=>{
 const base='Zoe eligió una bicicleta y Saúl un patinete'
 assert.equal(resolver('¿Qué eligió Saúl?',base).valor,'patinete')
 assert.equal(resolver('¿Qué elegí?',base,'Yo elegí lo mismo que Zoe').valor,'bicicleta')
 assert.equal(resolver('¿Qué elegí?',base,'Yo elegí lo mismo que tú').estado,'desconocido')
})
test('inversión de participantes exige reparto explícito',()=>{
 const q='¿Quién me escribió?',base='Hablé con Marco y con Eva',hecho='A Marco le escribí yo'
 assert.equal(resolver(q,base,hecho),null)
 assert.equal(resolver(q,base,'Una persona me escribió y a la otra le escribí yo',hecho).valor,'Eva')
})
test('selección por una característica y por un vínculo familiar',()=>{
 assert.equal(resolver('¿De quién es la carpeta que compré?','La grande es de Jon y la pequeña es de Mía','Compré la grande').valor,'Jon')
 assert.equal(resolver('¿Cómo se llama quien vino al desfile?','Mi abuelo se llama Pau y mi tío se llama Marc','Mi tío vino al desfile').valor,'Marc')
})
test('la selección negativa necesita exclusividad y dos opciones',()=>{
 const q='¿Qué quiere Irene?',oferta='Tenemos una libreta y un cuaderno'
 const hecho='La única que tiene anillas es la libreta',pedido='Irene pidió el que no lleva anillas'
 assert.equal(resolver(q,oferta,hecho,pedido).valor,'cuaderno')
 assert.equal(resolver(q,oferta,'La libreta tiene anillas',pedido),null)
 assert.equal(resolver(q,'Tenemos una libreta, un bloc y un cuaderno',hecho,pedido),null)
})
test('el artículo ante un sustantivo no es pronombre de objeto',()=>{
 assert.equal(resolver('¿Qué tela usa Lía?','Hay un abrigo y una mochila','A Lía le gusta la tela azul'),null)
 assert.equal(resolver('¿Cuál de las dos prefiere Marc?','Vimos el tren y la moto','Marc dudaba entre las dos'),null)
})
