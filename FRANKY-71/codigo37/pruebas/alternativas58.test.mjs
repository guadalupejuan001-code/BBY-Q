import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarAlternativas58} from '../app/alternativas58.mjs'

function caso(...intercambios){
 const ctx=Object.freeze({intercambios:Object.freeze(intercambios)})
 return q=>{
  const xs=interpretarAlternativas58(q,ctx)
  assert.ok(xs.length<=1)
  const r=xs[0]
  if(r&&!r.duda){
   assert.equal(r.tipo,'escenario')
   assert.ok(r.criterios.length&&r.fuentes.length&&r.verificado)
   assert.ok(r.fuentes.every(f=>intercambios.some(x=>x.includes(f))))
  }
  return r
 }
}
test('Color realizado, negado e imaginado',()=>{
 const inicio='Mi guitarra es blanca.'
 const idea='Pensé que si la pintara de verde quedaría mejor.'
 const q='¿De qué color es mi guitarra ahora?'
 const preguntar=caso(inicio,idea,'Aún no la he pintado.')
 assert.match(preguntar(q).respuesta,/blanca/)
 assert.match(preguntar('¿De qué color sería mi guitarra en ese supuesto?').respuesta,/verde/)
 assert.match(caso(inicio,idea,'Finalmente la he pintado de negro.')(q).respuesta,/negro/)
 assert.equal(preguntar('¿De qué color es mi bufanda?'),undefined)
})
test('Verbo de la condición y verbo del acuerdo',()=>{
 const preguntar=caso('Comimos en casa.','Acordamos que, si llovía, comeríamos en el refugio.')
 assert.match(preguntar('¿Dónde habríamos comido si hubiera llovido?').respuesta,/refugio/)
 assert.equal(preguntar('¿Dónde habríamos dormido si hubiera llovido?'),undefined)
 assert.equal(preguntar('¿Dónde habríamos comido si hubiera nevado?'),undefined)
})
test('La confirmación de la rutina debe coincidir en día y participante',()=>{
 const plan='Cada martes llevo a mi primo a clase de dibujo. Si cancelan, vamos al cine.'
 const q='¿A qué actividad he llevado hoy a mi primo?'
 const preguntar=caso(plan,'Hoy es martes y hemos seguido la rutina habitual.')
 assert.match(preguntar(q).respuesta,/dibujo/)
 assert.equal(preguntar('¿A qué actividad he llevado hoy a mi hermana?'),undefined)
 assert.equal(caso(plan,'Hoy es lunes y hemos seguido la rutina habitual.')(q),undefined)
 assert.equal(caso(plan)(q),undefined)
})
test('Se evalúa la continuidad de todas las etapas y se conserva el origen',()=>{
 const inicio='La carta está dentro de la pequeña.'
 const preguntar=caso(inicio,'Imagina que muevo la carta de la caja pequeña a la mediana y luego de la mediana a la grande y después de la grande a la negra.')
 const q='En ese supuesto, ¿dentro de qué caja terminaría la carta?'
 assert.match(preguntar(q).respuesta,/negra/)
 assert.match(preguntar('¿Dentro de qué caja está la carta realmente?').respuesta,/pequeña/)
 assert.ok(caso(inicio,'Imagina que paso la carta de la pequeña a la roja y luego de la verde a la negra.')(q).duda)
})
test('Se recupera el lugar de la acción cumplida por fecha, verbo y objeto',()=>{
 const preguntar=caso('Ayer he preparado las bebidas en el patio.','Esta tarde ha nevado y he preparado las bebidas en la cocina.','Han sugerido cambiar de sitio.')
 assert.match(preguntar('¿Dónde he preparado las bebidas esta tarde?').respuesta,/cocina/)
 assert.equal(preguntar('¿Dónde he preparado los platos esta tarde?'),undefined)
 assert.equal(preguntar('¿Dónde he preparado las bebidas esta mañana?'),undefined)
})
test('Adelantar y retrasar un horario en horas y minutos',()=>{
 const h='El autobús sale a las siete de la mañana.'
 const q='Si se aceptara la propuesta, ¿a qué hora saldría el autobús?'
 assert.match(caso(h,'Han propuesto adelantar la salida media hora.')(q).respuesta,/6:30/)
 assert.ok(caso(h,'Han propuesto adelantar la llegada una hora.')(q).duda)
 assert.match(caso(h,'Han propuesto adelantar la salida treinta minutos.')(q).respuesta,/6:30/)
 assert.match(caso(h,'Han propuesto retrasar la salida dos horas.')(q).respuesta,/9:00/)
 assert.ok(caso(h,'Han propuesto retrasar la salida siete horas.','Han propuesto adelantar la salida dos horas.')(q).duda)
})
test('El intercambio hipotético es reversible y el reparto real no se toca',()=>{
 const preguntar=caso('A mí me toca regar y a ella le toca ordenar.','Propuse intercambiar las tareas, pero decidimos dejar todo como estaba.')
 assert.match(preguntar('Si hubiéramos aceptado, ¿qué tarea me habría tocado?').respuesta,/ordenar/)
 assert.match(preguntar('¿Qué tarea me toca en realidad?').respuesta,/regar/)
})
test('Los intercambios sucesivos se resuelven en orden sobre la misma copia',()=>{
 const preguntar=caso('Lola hace de maestra, Jorge de fotógrafo y Pilar de astronauta.','Imaginamos que Lola y Jorge intercambiaban papeles y después Pilar cambiara el suyo con Jorge.','Descartamos los cambios y conservamos el reparto original.')
 assert.match(preguntar('¿Qué personaje interpretaría Pilar en ese supuesto?').respuesta,/maestra/)
 assert.match(preguntar('¿Qué personaje interpretó Pilar?').respuesta,/astronauta/)
})
