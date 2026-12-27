import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverAdicionalQui59 as resolver} from '../app/ampliacionQui59.mjs'

function dato(q,a){
 const r=resolver(q,a)
 assert.ok(r?.respuesta,q+' → '+JSON.stringify(r))
 for(const k of ['tema','metodo','fuente','respuesta'])assert.ok(typeof r[k]==='string'&&r[k].length)
 assert.match(r.fuente,/^https:\/\/(?:openstax\.org|www\.usgs\.gov)\//)
 assert.ok(r.datos.length)
 return r
}

test('59 · carga de distinta magnitud y signos en un solo átomo',()=>{
 for(let z=5;z<25;z+=3){
  for(let diferencia=-3;diferencia<=3;diferencia++){
   const r=dato('Si cuento '+(z-diferencia)+' electrones y '+z+' protones, ¿cuál es su carga?')
   assert.equal(r.valor,diferencia)
   assert.equal(r.unidad,'e')
  }
  const r=dato('Por cada átomo neutro con '+z+' protones y '+(z+3)+' neutrones, ¿cuántos electrones hay?')
  assert.equal(r.valor,z)
 }
 assert.equal(dato('Hay nueve protones y diez electrones. ¿Qué carga resulta?').valor,-1)
 assert.equal(dato('Un átomo neutro tiene veinte electrones. ¿Cuántos protones posee?').valor,20)
})

test('59 · las preguntas consecutivas actualizan solo las cantidades conocidas',()=>{
 const q='Un núcleo incluye cinco protones y cinco neutrones. Calcula su número másico.'
 const r=dato(q)
 assert.equal(r.valor,10)
 const otra='Con los mismos protones y siete neutrones, ¿cuántos nucleones hay?'
 assert.equal(dato(otra,{q,r}).valor,12)
 assert.equal(dato(otra,{q}).valor,12)
 assert.equal(resolver(otra,null)?.valor,undefined)
 assert.equal(dato('El átomo de oxígeno cuenta con nueve neutrones. ¿Cuál es el número de masa?').valor,17)
})

test('59 · reconocer explicaciones de fenómenos a partir de indicios',()=>{
 assert.match(dato('¿A qué se debe la corrosión de una pieza de acero en ambiente húmedo?').respuesta,/oxígeno.*humedad.*hierro/)
 assert.match(dato('¿Qué pasa con la salmuera cuando se seca?').respuesta,/evapora.*cristaliza/)
 assert.match(dato('¿Por qué conviene ajustar los coeficientes de las ecuaciones químicas?').respuesta,/cada elemento.*masa/)
 assert.match(dato('¿Cómo se parecen el litio y el rubidio en su capa externa?').respuesta,/grupo 1 .*un electrón.*\+1/)
 assert.match(dato('Compara la valencia del magnesio y el calcio.').respuesta,/grupo 2 .*dos electrones.*\+2/)
 assert.match(dato('¿En qué se diferencian el flúor y el sodio en su capa exterior?').respuesta,/grupo 1 .*grupo 17 .*diferencias/)
})

test('59 · no suponer carga, ignorar datos contradictorios ni interferir en otros métodos',()=>{
 for(const q of ['¿Cuántos electrones tiene un ion de nueve protones?', 'Un átomo neutro contiene cinco protones y cuatro electrones. ¿Qué carga tiene?', 'Con 2.5 protones y 3 electrones, ¿qué carga hay?', 'Un átomo de litio tiene nueve protones y cuatro neutrones. ¿Cuál es su número de masa?'])
  assert.ok(resolver(q)?.duda,q)
 for(const q of ['¿Qué es un isótopo?', '¿Cuántos átomos hay en cinco moléculas de O2?', '¿Qué es un enlace covalente?', '¿Por qué la lluvia moja?', 'Aprende que el litio y el sodio tienen valencia imaginaria.',null,99])
  assert.equal(resolver(q),null)
})

