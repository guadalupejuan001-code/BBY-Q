import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarAplicacion58 as leer} from '../app/aplicarLexico58.mjs'

function probar(q,turnos,dic=[]){
 const ctx={definiciones:Object.freeze(dic.map(([tema,v])=>Object.freeze({tema,v}))),intercambios:Object.freeze(turnos)}
 const [r]=leer(q,ctx)
 if(r){
  assert.equal(r.ensenar,undefined)
  if(r.duda)assert.ok(r.bloquear)
  else assert.ok(r.verificado&&r.fuentes.length&&r.criterios.length)
 }
 return r
}

test('nombre local, sujeto y cadena con una entrada aprendida',()=>{
 const dic=[['fora','un teli']]
 const hechos=['Un teli es un pájaro.','Sonia encontró un fora.','Luis encontró una piedra.']
 const r=probar('¿Qué clase de animal encontró Sonia?',hechos,dic)
 assert.equal(r.respuesta,'pájaro.')
 assert.equal(r.fuentes.length,3)
 assert.equal(probar('¿Qué vio Sonia?',hechos,dic),undefined)
 assert.equal(probar('¿Qué encontró Luis?',hechos,dic),undefined)
 assert.equal(probar('¿Qué es un fora?',hechos,dic),undefined)
})
test('consulta un nombre local cuando se da el nombre antes del referente',()=>{
 assert.equal(probar('¿Qué es una bifa?',['Aquí le digo bifa a la lámpara.']).respuesta,'lámpara.')
})
test('recupera una entidad y el objeto de una acción en español',()=>{
 const t=['Para mí, un lufo es un caballo.','Mira es un lufo.','Rita compró alga en la plaza.']
 assert.equal(probar('¿Qué animal es Mira?',t).respuesta,'caballo.')
 assert.equal(probar('En español, ¿qué compró Rita?',t,[['alga','una sandía']]).respuesta,'sandía.')
})
test('usa una corrección explícita sin reescribir el dato histórico',()=>{
 const t=['En mi idioma, trica significa gris.','Pinté mi puerta de color trica.','Trica ahora significa azul.']
 assert.equal(probar('¿De qué color pinté mi puerta?',t,[['trica','gris']]).respuesta,'azul.')
 assert.equal(probar('¿De qué color pinté mi mesa?',t),undefined)
 assert.equal(probar('¿De qué color es mi lápiz?',['Tengo un lápiz trica.'],[['trica','blanco']]).respuesta,'blanco.')
})
test('se detiene ante ciclos, definiciones o complementos incompatibles',()=>{
 const q='¿Qué tiene Lola?', t=['Lola tiene un belo.']
 assert.ok(probar(q,t,[['belo','fele'],['fele','belo']]).duda)
 assert.ok(probar(q,t,[['belo','frasco'],['belo','libro']]).duda)
 assert.ok(probar(q,[...t,'Lola tiene un mapa.'],[['belo','libro']]).duda)
 assert.equal(probar(q,[...t,'Corrijo, Lola tiene un vele.'],[['belo','libro'],['vele','piano']]).respuesta,'piano.')
})
test('excluye datos privados, suposiciones, negaciones y cantidades',()=>{
 const q='¿Qué llevó Pedro?', hecho='Pedro llevó bura.'
 for(const t of ['En mi clave, bura significa mochila.','No guardes esto, bura significa mochila.','Quizás bura significa mochila.','Bura significa 7 bolsas.']){
  assert.equal(probar(q,[t,hecho]),undefined)
 }
 assert.equal(probar(q,['Pedro no llevó bura.'],[['bura','mochila']]),undefined)
})
test('respeta el poseedor y el reinicio del hilo',()=>{
 const dic=[['zire','verde']]
 const q='¿De qué color es mi bolso?'
 assert.equal(probar(q,['Su bolso es zire.'],dic),undefined)
 assert.equal(probar(q,['Mi bolso es zire.','Cambiemos de tema.'],dic),undefined)
 assert.equal(probar(q,['Mi bolso es zire.'],dic).respuesta,'verde.')
})
