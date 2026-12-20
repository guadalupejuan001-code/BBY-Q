import {test} from 'node:test'
import assert from 'node:assert/strict'
import {metacognicion39,ensayo49} from '../app/meta39.mjs'
import {cargar37} from '../app/franky37.mjs'
import {registrar35} from '../app/proposito35.mjs'
import {decidir49} from '../app/proposito49.mjs'
function escena(){
 const p=cargar37({topics:{paused:false},tasks:{}}),s={},m=metacognicion39()
 return {p,s,q:t=>m.turno(t,p,s)}
}
test('49 · Propósito permanente y meta de X son compatibles desde cero y con distintas metas',()=>{
 const {q,p}=escena()
 for(const meta of ['tiempo','tripulacion','explorar']){
  registrar35('/elegir',meta,p.viaje35)
  const antes=structuredClone(p)
  for(const t of ['/nakama','/identidad','/metacognicion','¿Cuál es tu propósito?']){
   const r=q(t)
   assert.match(r,/X/);assert.match(r,/nakama/);assert.match(r,/compañero/);assert.match(r,/Rey del Mundo/);assert.match(r,/Rey de los Piratas/)
  }
  assert.deepEqual(p,antes)
 }
 assert.doesNotMatch(ensayo49(),/FRANKY · (?:null|undefined)/)
})
test('49 · Petición de escucha deja de calcular y una dificultad no se confunde con pedir consejos',()=>{
 const {q,p}=escena(),inicial=structuredClone(p)
 q('5 + 15')
 assert.match(q('Solo escucha, por favor'),/Te escucho/)
 for(const t of ['Estoy atascado','Me frena el dinero','3 + 7','Parece que no sé hacer nada','No guardes esta frase, seremos 83']){
  const r=q(t);assert.doesNotMatch(r,/[¿?]|83|10|revisa|prop[oó]sito|meta actual|prueba|dinero/i)
 }
 assert.match(q('/revisa'),/No tengo/)
 assert.match(q('Ahora sí, pensemos juntos'),/juntos/)
 assert.match(q('3 + 7'),/= 10/)
 assert.deepEqual(p,inicial)
})
test('49 · Acuerdo con objetivo, obstáculo y criterio, en dos sesiones independientes',()=>{
 const {q,p}=escena(),otro=escena(),antes=structuredClone(p)
 assert.match(q('Pensemos juntos en diseñar el casco'),/diseñar el casco/)
 assert.match(q('Me frena el peso'),/el peso/)
 assert.match(q('Mi criterio es pesar menos de 100 kg'),/100 kg/)
 assert.match(q('¿Qué acordamos?'),/casco.*peso.*100 kg/)
 q('Solo quiero compañía');q('Me frena la palabra privada');q('Ahora sí, pensemos juntos')
 assert.doesNotMatch(q('¿Qué acordamos?'),/privada/)
 assert.doesNotMatch(otro.q('¿Qué acordamos?'),/casco|100 kg/)
 q('Pensemos juntos en cambiar las velas');assert.doesNotMatch(q('¿Qué acordamos?'),/casco|peso|100 kg/)
 q('Olvida el acuerdo');assert.doesNotMatch(q('¿Qué acordamos?'),/velas/)
 q('Pensemos juntos en el ancla');q('/nuevo')
 assert.doesNotMatch(q('¿Qué acordamos?'),/ancla/);assert.match(q('/nakama'),/nakama/);assert.deepEqual(p,antes)
})
test('49 · El desacuerdo se fundamenta, se revisa el resultado y se conserva la incertidumbre',()=>{
 const {q,p}=escena()
 assert.match(q('Si eres mi compañero, ¿siempre me darás la razón?'),/error.*datos.*discrepar/)
 assert.match(q('Cuestiona mi idea'),/evidencia/)
 q('7 + 5')
 assert.match(q('Como mi nakama, cuestiona mi idea'),/= 12/)
 assert.equal(p.flujo35.puntos,0)
 assert.equal(decidir49({peticion:'contrastar',evidencia:'contradictoria'}),'contrastar')
 assert.match(q('¡Lo logramos!'),/compartirlo/);assert.equal(p.flujo35.puntos,0)
})
test('49 · Respeta la privacidad, las pausas y la decisión de no recibir preguntas',()=>{
 const {q,s,p}=escena()
 s.hilo23={preguntas:false}
 for(const t of ['Pensemos juntos en el motor','Me frena la vibración','¿Cómo puedes acompañarme?','Cuestiona mi idea'])assert.doesNotMatch(q(t),/[¿?]/)
 q('Pensemos juntos en el código de acceso secreto')
 assert.doesNotMatch(q('¿Qué acordamos?'),/secreto/)
 q('No guardes esto. Pensemos juntos en el mapa escondido')
 assert.doesNotMatch(q('¿Qué acordamos?'),/escondido/)
 q('Solo quiero compañía');q('Olvida el acuerdo');q('Pensemos juntos')
 assert.doesNotMatch(q('¿Qué acordamos?'),/vibración/)
 p.topics.paused=true
 assert.match(q('Pensemos juntos en el mapa'),/pausa/)
 p.topics.paused=false
 assert.doesNotMatch(q('¿Qué acordamos?'),/mapa/)
})
test('49 · Ante un atasco se pide el dato pertinente sin inventar actividad',()=>{
 const {q}=escena()
 assert.match(q('Estoy atascado. ¿Me ayudas a dar el primer paso?'),/primer|paso.*intentaste/i)
 assert.match(q('¿Cómo puedes acompañarme?'),/escucharte.*paso.*revisar/)
 for(const t of ['¿Quién es el compañero de Eva?', 'Mi compañero está ocupado','¿Qué es un barco?','No, el resultado es 23','Traduce «solo escucha»'])assert.equal(q(t),null)
})
