import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crear} from '../../Curso23/practicar.mjs'
import {metacognicion39} from '../app/meta39.mjs'
import {cargar37} from '../app/franky37.mjs'
import {ruta35} from '../app/proposito35.mjs'

const presentacion=r=>{
 assert.match(r,/FRANKY/)
 assert.match(r,/nakama/)
 assert.match(r,/ingeniero/)
 assert.doesNotMatch(r,/\bIA\b|inteligencia artificial/i)
}

test('50 · FRANKY se presenta como nakama e ingeniero y reserva el nombre anterior para su historia',()=>{
 const m=metacognicion39(),p=cargar37({topics:{paused:false},tasks:{}})
 const q=t=>m.turno(t,p)
 for(const t of ['¿Eres mi compañero?','Oye Franky, ¿eres mi nakama?','¿Quién eres?', '¿Qué soy yo para ti?', '¿Cómo te llamas?', '/nakama', '/identidad','¿Cuál es tu propósito?','/metacognicion'])presentacion(q(t))
 assert.match(q('¿Eres mi nakama?'),/Soy FRANKY, tu nakama y tu ingeniero\./)
 presentacion(ruta35('/proposito',p.viaje35))
 assert.match(q('¿Eres REVERSE IA?'),/Antes me llamaba REVERSE IA/)
})

test('50 · Las rutas de conversación anteriores también distinguen una presentación de una pregunta técnica',()=>{
 for(const v of [22,23]){
  const modelo=crear(v)
  for(const t of ['¿Quién eres?', '¿Cómo te llamas?'])presentacion(modelo.answer({q:t,state:{}}).result.text)
 }
 const modelo=crear(23)
 assert.match(modelo.answer({q:'¿Eres una IA?',state:{}}).result.text,/inteligencia artificial/)
 assert.match(modelo.answer({q:'¿Eres REVERSE?',state:{}}).result.text,/antes REVERSE IA/)
})
