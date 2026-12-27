import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverAdicionalFis59 as r} from '../app/ampliacionFis59.mjs'
import {resolverFisica59 as fisica} from '../app/fisica59.mjs'

test('Distingue la frecuencia recibida y el cambio de volumen',()=>{
 const d=r('Un silbato de tren cambia de tono cuando se aleja, ¿cómo se explica?')
 assert.match(d.respuesta,/Doppler/)
 assert.match(d.respuesta,/disminuye la frecuencia/)
 assert.ok(d.fuente.startsWith('https://'))
 assert.equal(r('¿Qué volumen tiene una sirena cuando se acerca?'),null)
})
test('Explica el ritmo relativo de relojes y la geometría de la luz',()=>{
 assert.match(r('Explica la dilatación temporal entre observadores inerciales.').respuesta,/más despacio/)
 assert.match(r('¿Puede la gravedad desviar la luz de una estrella?').respuesta,/geodésica/)
 assert.equal(r('Explícame la dilatación del tiempo cerca de un agujero negro.'),null)
})
test('Conservación de energía en dos sentidos y disipación',()=>{
 assert.match(r('Sin fricción, ¿qué ocurre con la energía potencial y cinética al descender por una colina?').respuesta,/rapidez aumenta/)
 assert.match(r('¿Qué ocurre con la energía mecánica al subir por una superficie lisa?').respuesta,/rapidez disminuye/)
 assert.match(r('Al descender por una pista con rozamiento, ¿cómo cambia la energía mecánica?').respuesta,/energía interna/)
})
test('La comparación de caídas distingue cambios de masa de cambios de altura o de arrastre',()=>{
 const q='Si suelto dos piedras de distinta masa de la misma altura en el vacío, ¿llega antes la de mayor masa?'
 const p={q,r:r(q)}
 assert.match(p.r.respuesta,/mismo tiempo/)
 for(const m of [1.1,9.7,11,22])assert.match(r('¿Y si cambio la masa de una a '+m+' kg?',p).respuesta,/mismo tiempo/)
 assert.match(r('¿Y si ahora hay viento y resistencia del aire?',p)?.respuesta??'Sin datos',/Sin datos|arrastre/)
 assert.match(r('¿Y si ahora caen con aire?',p).respuesta,/arrastre/)
 assert.equal(r('¿Cuál es el peso de una caja de 17 kg?'),null)
 assert.equal(r('¿Y si cambio de tema?',p),null)
})
test('Usa la alimentación anterior en nuevas condiciones, sin reutilizar la potencia ni la resistencia',()=>{
 for(let i=7;i<=23;i++){
  const V=2*i+1,I=i/100
  const q='Calcula la potencia de un equipo con '+V+' V y 350 mA.'
  const p={q,r:fisica(q)}
  const otra=r('Conservo el voltaje pero la corriente pasa a '+I+' A. ¿Qué potencia absorbe?',p)
  assert.ok(Math.abs(otra.valor-V*I)<1e-10)
  const nuevo=r('Ahora otra lámpara consume la misma corriente a 125 V. ¿Qué potencia representa en kW?',{q:'',r:otra})
  assert.ok(Math.abs(nuevo.valor-125*I/1000)<1e-10)
  assert.equal(r('¿Qué potencia tiene algo de 95 mA?',p),null)
  assert.equal(r('No calcules la potencia con el mismo voltaje y 21 A.',p),null)
 }
})
test('Cambio de velocidad en una dimensión con unidades mixtas',()=>{
 const x=r('Una máquina arranca a 36 km/h y tras 11 s llega a 32 m/s en el mismo sentido. Calcula la aceleración media.')
 assert.equal(x.valor,2)
 assert.equal(x.unidad,'m/s²')
 assert.equal(r('En mi historia el tren pasa de 12 a 23 m/s en 11 s en línea recta. ¿Qué aceleración tiene?'),null)
})
