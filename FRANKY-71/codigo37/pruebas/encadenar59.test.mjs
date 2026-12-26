import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverCadena59 as resolver} from '../app/encadenar59.mjs'
import {resolverFisica59,conceptosFisica59} from '../app/fisica59.mjs'

const similares=(x,y)=>Number.isFinite(x)&&Math.abs(x-y)<=1e-11*Math.max(Math.abs(y),1)
function verifica(q,n,unidad,secuencia){
 const r=resolver(q)
 assert.ok(r?.respuesta,q+' → '+JSON.stringify(r))
 assert.ok(similares(r.valor,n),q+' → '+r.respuesta+' (se esperaba '+n+')')
 assert.equal(r.unidad,unidad,q)
 assert.ok(r.datos.length>=2&&r.metodo.includes(' → ')&&r.pasos.length>=2)
 assert.ok(conceptosFisica59.some(f=>f.nombre===r.tema&&f.fuente===r.fuente))
 assert.ok(!/NaN|Infinity|undefined/.test(r.respuesta))
 for(const entrada of r.datos)assert.ok(r.respuesta.includes(entrada))
 for(const [i,p] of r.pasos.entries()){
  assert.ok(Number.isFinite(p.valor)&&p.unidad&&p.formula&&p.nombre)
  assert.ok(r.fuentes.includes(p.fuente)&&new URL(p.fuente).hostname==='openstax.org')
  assert.ok(r.respuesta.includes(p.sustitucion)&&r.metodo.includes(p.formula))
  if(secuencia){
   const [esperado,unidadSI]=secuencia[i]
   assert.ok(similares(p.valor,esperado),q+' → '+JSON.stringify(p))
   assert.equal(p.unidad,unidadSI,q)
  }
 }
 if(secuencia)assert.equal(r.pasos.length,secuencia.length)
 return r
}
function permutar(arr){
 return arr.length===1?[arr]:arr.flatMap((a,i)=>permutar(arr.filter((_,j)=>j!==i)).map(resto=>[a,...resto]))
}
test('Electricidad. La misma cadena y los mismos valores en las seis permutaciones de cada problema',()=>{
 for(let i=1;i<=11;i++){
  const V=7*i+1,R=2*i+3,t=i+4,I=V/R,P=V*I
  const entradas=['voltaje de '+V+' V','resistencia de '+R+' ohmios','tiempo de '+t+' min']
  let referencia
  for(const orden of permutar(entradas)){
   const q='Circuito 26 con '+orden.join(', ')+'. ¿Qué energía consume?'
   const r=verifica(q,P*t*60,'J',[[I,'A'],[P,'W'],[P*t*60,'J']])
   if(referencia)assert.deepEqual(r,referencia)
   referencia=r
  }
 }
})
test('Distingue energía de potencia, convierte SI y conserva la traza de valores intermedios',()=>{
 verifica('Con 12 V y 3 Ω, calcula paso a paso la potencia eléctrica.',48,'W',[[4,'A'],[48,'W']])
 verifica('Un resistor de 4 Ω se conecta a 20 V. ¿Cuál es la corriente y la potencia?',100,'W',[[5,'A'],[100,'W']])
 verifica('Si conecto 0,5 kΩ a 500 V durante dos horas, ¿cuánta energía consume en kWh?',1,'kWh',[[1,'A'],[500,'W'],[3600000,'J']])
 verifica('Calcula la energía en Wh de una resistencia de 100 ohmios con 20 mA durante 30 minutos.',.02,'Wh',[[2,'V'],[.04,'W'],[72,'J']])
 verifica('Una lámpara recibe 3 A a 12 V durante 5 minutos. ¿Cuánta energía consume en kJ?',10.8,'kJ',[[36,'W'],[10800,'J']])
 verifica('Un resistor de 6Ω se conecta a 12V por 30s. Halla la corriente, la potencia y la energía.',720,'J',[[2,'A'],[24,'W'],[720,'J']])
 verifica('¿Cuánta energía disipa un resistor de 2 MΩ a 1 kV durante 4 segundos?',2,'J')
 verifica('Dame la energía de 4 V y 2 kΩ durante media hora.',14.4,'J')
 verifica('Una resistencia consume 120 J en 10 s con 4 V. Calcula la resistencia en ohmios.',4/3,'Ω',[[12,'W'],[3,'A'],[4/3,'Ω']])
 verifica('Un aparato absorbe 72 J en 2 minutos a 12 V. ¿Qué corriente circula en mA?',50,'mA',[[.6,'W'],[.05,'A']])
})
test('Extremos de movimiento. La etiqueta inicial o final prevalece sobre la posición de los números',()=>{
 for(const [m,vi,vf,t] of [[4,3,14,3],[2.5,13,2,7],[1,-2,5,8],[7,11,11,1]]){
  let referencia
  for(const orden of permutar(['masa '+m+' kg','velocidad inicial '+vi+' m/s','velocidad final '+vf+' m/s','tiempo '+t+' s'])){
   const a=(vf-vi)/t
   const q=orden.join(', ')+'. ¿Qué fuerza neta media actuó?'
   const r=verifica(q,m*a,'N',[[a,'m/s²'],[m*a,'N']])
   assert.match(r.respuesta,/neta media/)
   if(referencia)assert.deepEqual(r,referencia)
   referencia=r
  }
 }
})
test('Fuerza media. Conversión entre unidades de velocidad, arranque y detención',()=>{
 verifica('Un tren de 2 toneladas pasa de 36 a 72 km/h en 5 s. Halla la fuerza neta media.',4000,'N',[[2,'m/s²'],[4000,'N']])
 verifica('Si 250 gramos pasan de 36 km/h a 15 m/s en 500 ms, ¿qué aceleración y fuerza neta tienen?',2.5,'N',[[10,'m/s²'],[2.5,'N']])
 verifica('Una masa de 10 kg se detiene en 3 s desde una velocidad de 15 m/s. Calcula la fuerza resultante media.',-50,'N')
 verifica('Una caja de 6 kg parte del reposo y alcanza 20 m/s en 5 s. ¿Qué aceleración media y qué fuerza neta media tiene?',24,'N')
})
test('De las causas del movimiento a la velocidad y la energía final con datos reordenados',()=>{
 for(let i=1;i<=8;i++){
  const m=i*500,F=3*i+7,t=i/2,a=1000*F/m,v=a*t,K=m*v*v/2000
  for(const orden of permutar(['masa de '+m+' g','fuerza neta de '+F+' N','tiempo de '+t+' s'])){
   const q='Desde el reposo, '+orden.join(', ')+'. Calcula la velocidad final y la energía cinética.'
   verifica(q,K,'J',[[a,'m/s²'],[v,'m/s'],[K,'J']])
  }
 }
 verifica('La caja de 2 kg está en reposo y la empujo con 4 N durante tres segundos. ¿A qué velocidad llega y cuál es su energía cinética?',36,'J')
 verifica('Una pelota de 500 g parte del reposo, recibe una fuerza neta de 2 N durante 500 ms. ¿Qué velocidad final alcanza en km/h?',7.2,'km/h')
 verifica('Una masa de 2 kg arranca a 3 m/s y recibe una fuerza neta de 6 N durante 4 s. ¿Cuál es su momento lineal final?',30,'kg·m/s')
 verifica('Un cuerpo de 2 kg que va a 3 m/s recibe una fuerza de 2 N durante 3 s. ¿Cuál es su energía cinética al final?',36,'J')
 verifica('Una masa de 4 kg parte del reposo y acelera a 2 m/s² durante 3 s. ¿Qué energía cinética alcanza?',72,'J')
})
test('Encadena relaciones de otras secciones sin confundir masa con densidad ni trabajo con potencia',()=>{
 verifica('Un bloque de densidad 2000 kg/m³ y volumen 3 L se mueve a 4 m/s. Calcula su energía cinética.',48,'J',[[6,'kg'],[48,'J']])
 verifica('¿Qué fuerza requiere acelerar a 3 m/s² un bloque de densidad 2 g/cm³ y volumen 500 cm³?',3,'N',[[1,'kg'],[3,'N']])
 verifica('Calcula el desplazamiento de una caja de 4 kg desde el reposo si aplico 8 N durante 4 s.',16,'m',[[2,'m/s²'],[8,'m/s'],[4,'m/s'],[16,'m']])
 verifica('¿Cuál es la potencia media de una fuerza de 50 N que mueve una caja 10 m en 5 s?',100,'W',[[500,'J'],[100,'W']])
 verifica('¿Qué energía cinética adquiere un bloque de densidad 2 g/cm³ y volumen 2 L si parte del reposo y recibe 8 N durante 3 s?',72,'J',[[4,'kg'],[2,'m/s²'],[6,'m/s'],[72,'J']])
})
test('Los cálculos directos se reservan al motor de un paso',()=>{
 for(const q of [
 'Calcula la energía cinética de 4 kg a 5 m/s.',
 'Calcula la fuerza neta de 3 kg con 4 m/s².',
 '¿Cuál es la aceleración de 4 kg con 16 N?',
 'Calcula la potencia de una resistencia de 6 Ω con 12 V.',
 '¿Qué corriente circula con 6 V y 3 Ω?',
 'Una máquina entrega 200 W por 10 s. ¿Cuánta energía entrega?',
 '¿Qué distancia recorre desde el reposo con 2 m/s² durante 3 segundos?',
 'Un móvil pasa de 0 a 8 m/s en 2 s. ¿Cuál es su aceleración media?',
 'Si un cuerpo de 3 kg pasa de 2 a 8 m/s en 4 s, ¿cuál es su aceleración media?'
 ]){
  assert.equal(resolver(q),null,q)
  assert.ok(resolverFisica59(q)?.respuesta,q)
 }
})
test('Las faltas de unidad, datos incompatibles y dominios imposibles producen una pregunta',()=>{
 for(const [q,re] of [
 ['Calcula la energía en kg de 10 V y 5 Ω durante 3 s.',/kg/],
 ['Voltaje de 10 A, resistencia de 2 Ω y tiempo de 3 s, ¿qué energía consume?',/voltaje/],
 ['Masa de 3 s, fuerza de 4 N, tiempo de 3 s, desde reposo. Calcula la energía cinética.',/masa/],
 ['En un resistor de 12 V y 2 Ω, ¿qué energía se consume?',/tiempo/],
 ['En 3 s una fuerza de 4 N actúa sobre 2 kg. ¿Cuál es la energía cinética final?',/velocidad inicial/],
 ['¿Qué energía produce una resistencia de 0 Ω conectada a 12 V durante 3 horas?',/positivo/],
 ['Calcula la energía eléctrica de una resistencia de 4 Ω conectada a 12 V durante 3 minutos y una de 6 Ω.',/dos datos/],
 ['¿Qué energía consume a 12 V y 3 Ω durante -2 s?',/positivo/],
 ['Un objeto de -2 kg parte del reposo. Recibe 3 N por 5 s. ¿Qué velocidad final tiene?',/positivo/],
 ['Una masa de 5 kg pasa de 12 a 24 m/s en 0 segundos. Calcula la fuerza neta.',/positivo/],
 ['Una masa de 2 kg parte del reposo con una fuerza variable de 6 N durante 3 s. Calcula su velocidad final.',/constante/],
 ['Una masa de 2 kg parte del reposo con una fuerza de 6 N durante 3 s. Calcula su velocidad final en J.',/m\/s/]
 ]){
  const r=resolver(q)
  assert.ok(r?.duda&&!r.respuesta,q+' → '+JSON.stringify(r))
  assert.match(r.duda,re)
 }
})
test('Evita historias, negaciones, inferencias incompatibles y problemas fuera del modelo',()=>{
 for(const q of [
 'En mi historia el tren de 2 kg pasa de 3 a 6 m/s en 2 s. ¿Qué fuerza se aplicó?',
 'No calcules la energía de un resistor de 6 Ω a 12 V por 10 s.',
 'Juguemos a calcular la energía de un resistor de 6 Ω a 12 V por 10 s.',
 '¿Por qué la energía de 6 Ω a 12 V durante 3 s se mide en julios?',
 '¿Qué significa energía para una resistencia de 3 Ω a 12 V durante 3 s?',
 'Calcula la energía de 12 V y 4 Ω por 3 s en corriente alterna.',
 'Calcula la energía de dos resistencias de 4 Ω en serie a 12 V por 3 s.',
 'Una caja de 3 kg parte del reposo con 8 N durante 3 s en una rampa. ¿Qué velocidad alcanza?',
 'Una masa de 3 kg parte del reposo y recibe 9 N durante 2 s con fricción. ¿Qué energía cinética tiene?',
 'Una masa de 3 kg parte del reposo y recibe 9 N durante 2 s. ¿Qué energía potencial tiene?',
 '/aprende 2 kg desde el reposo con 4 N durante 3 s, calcula la energía cinética.',
 '2 kg desde el reposo con 4 N durante 3 s', 'Hablemos de fuerzas y campos', null,{},''
 ])assert.equal(resolver(q),null,String(q))
})
test('Respeta la dirección del movimiento, peticiones enlazadas y condiciones de partida',()=>{
 const signo=verifica('Con masa de 6 kg, vf = 10 m/s, v0 = 30 m/s y tiempo de 2 s, ¿cuál es la fuerza neta media?',-60,'N')
 const modulo=verifica('Con masa de 6 kg, vf = 10 m/s, v0 = 30 m/s y tiempo de 2 s, ¿cuál es la magnitud de la fuerza neta media?',60,'N')
 assert.deepEqual(signo.pasos,modulo.pasos)
 assert.match(modulo.respuesta,/valor absoluto/)
 verifica('Calcula la velocidad y la energía cinética de 2 kg con 8 N desde el reposo por 6 s.',576,'J')
 verifica('En un circuito de 9 V con resistencia de 3 Ω, calcula la corriente, luego la potencia y por último la energía consumida en 2 minutos.',3240,'J')
 verifica('Energía cinética de 4 kg y aceleración de 2 m/s² durante 3 s desde reposo, ¿cuál es?',72,'J')
 assert.equal(resolver('¿Qué potencia media entrega una fuerza de 8 N con ángulo de 30 grados al recorrer 5 m durante 2 s?'),null)
 assert.ok(resolver('¿Qué distancia recorre una masa de 2 kg con velocidad inicial de 4 m/s bajo una fuerza de -6 N durante 5 s?')?.duda)
 assert.equal(resolver('¿Cuánta energía consume una resistencia de 2 Ω a 4 V entre 2 y 4 segundos?'),null)
})
