import test from 'node:test'
import assert from 'node:assert/strict'
import {dependencias60 as paso} from '../app/dependencias60.mjs'

function iniciar(q){
 const z=paso(q)
 assert.ok(z?.estado,q)
 return z.estado
}
function responder(e,q){
 // Simular una serialización entre cada turno y prohibir mutación del antecedente.
 const estado=structuredClone(e)
 const r=paso(q,e)
 assert.deepEqual(e,estado,q)
 assert.ok(r?.texto,q+' → '+JSON.stringify(r))
 assert.equal(typeof r.razon,'string')
 assert.ok(r.tema)
 return r
}
const casi=(a,b,q)=>assert.ok(Number.isFinite(a)&&Math.abs(a-b)<Math.max(1e-22,1e-10*Math.abs(b)),q+' → '+a+' en vez de '+b)

// Aquí se prescribe la operación, nunca una respuesta preparada del motor.
// Una fórmula única se prueba con varios factores, sujetos y conjugaciones.
const familias=[
 ['energía cinética','la rapidez',n=>n*n],
 ['segunda ley de Newton','la aceleración',n=>n],
 ['gravitación universal','la separación',n=>1/(n*n)],
 ['ley de Coulomb','la distancia entre las dos cargas',n=>1/(n*n)],
 ['ley de Ohm','la resistencia',n=>1/n],
 ['presión','el área de contacto',n=>1/n],
 ['densidad de masa','el volumen',n=>1/n],
 ['círculo','el radio',n=>n*n],
 ['área del cuadrado','el lado',n=>n*n],
 ['área de un triángulo','la altura',n=>n],
 ['área de un rectángulo','la base',n=>n],
 ['volumen del cubo','la arista',n=>n**3],
 ['volumen de una esfera','el diámetro',n=>n**3],
 ['volumen del cilindro','el radio',n=>n*n],
 ['circunferencia','el radio',n=>n],
 ['fuerza centrípeta','el radio',n=>1/n],
 ['energía potencial gravitatoria','la altura',n=>n],
 ['ley de Hooke','la elongación',n=>n],
 ['energía potencial elástica','la elongación',n=>n*n],
 ['trabajo mecánico','el desplazamiento',n=>n],
 ['rapidez media','la duración',n=>1/n],
 ['velocidad media','el tiempo',n=>1/n],
 ['longitud de onda','la frecuencia',n=>1/n],
 ['impulso mecánico','el tiempo',n=>n],
 ['potencia media','la duración',n=>1/n],
 ['potencia eléctrica','la corriente',n=>n],
 ['momento lineal','la rapidez',n=>n],
 ['peso gravitatorio','la gravedad',n=>n],
 ['péndulo simple','la longitud',Math.sqrt],
 ['periodo de un resorte','la rigidez',n=>1/Math.sqrt(n)],
 ['ley de los gases ideales','el volumen',n=>1/n],
 ['fotón','la frecuencia',n=>n],
 ['frecuencia de oscilación','el periodo',n=>1/n]
]
for(const [tema,x,f] of familias)test('Cambio de escala · '+tema,()=>{
 const e=iniciar('¿Cuál es la fórmula de '+tema+'?')
 for(const [factor,consulta] of [[2,'¿Y si duplico '+x+'?'],[3,'¿Qué cambia si '+x+' se triplica?'],[4,'¿Y con el cuádruple de '+x+'?'],[.5,'¿Y si reduzco '+x+' a la mitad?'],[1.25,'¿Y si '+x+' aumenta un 25 %?'],[7,'¿Si multiplico '+x+' por 7?']]){
  const r=responder(e,consulta)
  casi(r.estado.proporcion?.k,f(factor),consulta+' '+r.texto)
 }
})

test('Reconoce el cambio y lo que se deja fijo en cualquier orden',()=>{
 const e=iniciar('¿Qué es la energía cinética?')
 for(const q of [
   '¿Y qué ocurre con esa energía si conserva la misma masa y triplica su rapidez?',
   'Manteniendo la masa fija, si ahora va tres veces más rápido, ¿por cuánto se multiplica esa energía?',
   '¿Y si triplico la rapidez pero no cambio la masa?',
   '¿Y si la rapidez pasa de 8 m/s a 24 m/s?',
   'Si la rapidez aumenta de 18 km/h a 15 m/s, ¿por cuánto se multiplica esa energía?',
   'Si la masa es constante y la rapidez se multiplica por tres ¿cuánto crece la energía?'
 ]){
  const r=responder(e,q)
  assert.match(r.texto,/por 9\b/)
  assert.equal(r.estado.proporcion.k,9)
 }
})
test('Despeje inverso y cambios combinados usando explicaciones comprobables',()=>{
 const e=iniciar('¿Cuál es la fórmula de la energía cinética para un ladrillo que se traslada?')
 for(const [q,x,k] of [
  ['Quiero nueve veces la energía sin cambiar la masa, ¿qué le pasa a la rapidez?','v',3],
  ['¿Si la masa se triplica y la rapidez se cuadruplica?','K',48],
  ['¿Y si se multiplica la masa por 4 y la rapidez baja a la mitad?','K',1],
  ['¿Y si sube 20% la masa y la rapidez disminuye un 25%?','K',1.2*.75*.75],
  ['¿Qué factor necesito en la masa si duplico la rapidez a energía constante?','m',.25],
  ['¿Y si duplico ambas?','K',8],
  ['¿Si triplico la energía y duplico la rapidez, qué pasa con la masa?','m',.75],
 ]){
  const r=responder(e,q)
  assert.equal(r.estado.proporcion?.objetivo,x,r.texto)
  casi(r.estado.proporcion.k,k,q)
 }
})
test('Cambio ambiguo, reparación y uso posterior sin resolver otra vez la pregunta',()=>{
 const e=iniciar('¿Qué es la energía cinética?')
 const a=responder(e,'¿Y si se duplica?')
 assert.match(a.texto,/masa o la rapidez/)
 const b=responder(a.estado,'La velocidad.')
 assert.equal(b.estado.proporcion.k,4)
 const c=responder(b.estado,'¿Y si inicialmente eran 17 J?')
 assert.match(c.texto,/68 J/)
 assert.equal(responder(a.estado,'La masa.').estado.proporcion.k,2)
})
test('Mantener datos SI y sustituir sólo una o dos magnitudes con unidades compatibles',()=>{
 const e=iniciar('Calcula la energía cinética de 13 kg a 18 km/h.')
 const a=responder(e,'¿Y si viaja a 7 m/s?')
 assert.equal(a.estado.cantidades.K,318.5)
 const b=responder(a.estado,'¿Y con 5000 g en lugar de 13 kg?')
 assert.equal(b.estado.cantidades.K,122.5)
 const c=responder(b.estado,'¿Y si duplico la masa y la rapidez ahora es de 36 km/h?')
 casi(c.estado.cantidades.K,500,c.texto)
 const d=responder(c.estado,'¿Y en kJ?')
 assert.match(d.texto,/0\.5 kj/i)
 const f=responder(c.estado,'¿Y en amperios?')
 assert.match(f.texto,/otra magnitud/)
 assert.deepEqual(e.cantidades,{m:13,v:5,K:162.5})
})
test('Más de un turno para completar la fórmula y conservar las hipótesis',()=>{
 const e=iniciar('Explica la energía cinética.')
 const a=responder(e,'¿Y si tiene 17 kg?')
 assert.match(a.texto,/falta la rapidez/)
 const b=responder(a.estado,'8 m/s')
 assert.equal(b.estado.cantidades.K,544)
 assert.equal(responder(b.estado,'¿Y si sube de 8 m/s a 16 m/s?').estado.cantidades.K,2176)
})
test('Cambia desplazamiento, ángulo y trabajo sin arrastrar supuestos',()=>{
 const e=iniciar('¿Qué es el trabajo mecánico?')
 const a=responder(e,'¿Y con 17 N y 6 m?')
 assert.match(a.texto,/ángulo/)
 const b=responder(a.estado,'Perpendicular al movimiento.')
 assert.equal(b.estado.cantidades.W,0)
 const c=responder(b.estado,'¿Y si están en sentido contrario?')
 assert.equal(c.estado.cantidades.W,-102)
 casi(responder(c.estado,'¿Y con 60 grados?').estado.cantidades.W,51,'trabajo a 60°')
})
test('Reutiliza tiempo o rapidez, cambia de fórmula y distingue rapidez media de instantánea',()=>{
 const e=iniciar('Un autobús recorre 500 m en 20 s. ¿Cuál es su rapidez media?')
 const a=responder(e,'¿Y si tarda 40 segundos?')
 assert.equal(a.estado.cantidades.v,12.5)
 const b=responder(a.estado,'¿Cuál sería su energía cinética si su masa es de 4000 kg?')
 assert.match(b.texto,/rapidez media coincide/)
 assert.equal(b.estado.cantidades.K,312500)
 const c=responder(b.estado,'¿Y su momento lineal?')
 assert.equal(c.estado.cantidades.p,50000)
 const d=responder(c.estado,'¿Y con 36 km/h?')
 assert.equal(d.estado.cantidades.p,40000)
})
test('La potencia media puede usar el trabajo previo sin confundirlo con energía cinética',()=>{
 const e=iniciar('Empujo con 17 N durante 8 m en la dirección del empuje. ¿Cuánto trabajo hago?')
 assert.equal(responder(e,'¿Y la potencia media si tardé 4 segundos?').estado.cantidades.P,34)
 const cin=iniciar('Calcula la energía cinética de un objeto de 3 kg a 9 m/s.')
 assert.ok(!paso('¿Y la potencia media si tardé 4 segundos?',cin)?.estado?.cantidades?.P)
})
test('Elimina una variable compartida, distingue qué se conserva y mantiene la ecuación compuesta',()=>{
 const e=iniciar('Una resistencia de 4 Ω recibe 20 V. ¿Cuál es la corriente?')
 const cambioR=responder(e,'¿Y qué potencia eléctrica absorbe si duplico la resistencia manteniendo el voltaje?')
 assert.match(cambioR.texto,/elimino la corriente/)
 casi(cambioR.estado.cantidades.P,50,cambioR.texto)
 const cambioV=responder(e,'¿Y su potencia eléctrica si duplico el voltaje sin cambiar la resistencia?')
 casi(cambioV.estado.cantidades.P,400,cambioV.texto)
 const cambioI=responder(e,'¿Y la potencia eléctrica si duplico la corriente y mantengo fija la resistencia?')
 casi(cambioI.estado.cantidades.P,400,cambioI.texto)
 const extra=responder(cambioV.estado,'¿Y si la resistencia pasa a 8 Ω?')
 casi(extra.estado.cantidades.P,200,extra.texto)
})
test('Transferencia algebraica entre movimiento, energía y cantidad de movimiento',()=>{
 const e=iniciar('Calcula la energía cinética de 9 kg a 6 m/s.')
 const m=responder(e,'¿Y si cuadruplico esa energía y conservo la masa, cómo cambia su momento lineal?')
 assert.match(m.texto,/elimino la rapidez/)
 casi(m.estado.cantidades.p,108,m.texto)
 const otro=responder(m.estado,'¿Y con 32 J?')
 casi(otro.estado.cantidades.p,24,otro.texto)
 const a=responder(e,'¿Qué ocurre con la fuerza centrípeta si triplico la energía cinética y conservo el radio?')
 assert.equal(a.estado.proporcion.k,3)
 const v=iniciar('¿Qué es la rapidez media?')
 const b=responder(v,'¿Y su energía cinética si recorre el triple de distancia en el mismo tiempo a masa constante?')
 assert.match(b.texto,/rapidez constante/i)
 assert.equal(b.estado.proporcion.k,9)
})
test('Aplica un factor a varias salidas evitando duplicarlo dos veces',()=>{
 const e=iniciar('Calcula la energía cinética de 9 kg a 6 m/s.')
 const a=responder(e,'¿Y si triplico la velocidad?')
 assert.equal(a.estado.cantidades.K,1458)
 const b=responder(a.estado,'¿Y qué le pasa al momento lineal con ese mismo cambio?')
 assert.equal(b.estado.cantidades.p,162)
 const r=responder(iniciar('¿Qué es la circunferencia?'),'¿Y si se triplica el radio?')
 assert.equal(responder(r.estado,'¿Y el área?').estado.proporcion.k,9)
})
test('No confunde intervalos de tiempo, simultaneidad y el efecto acústico',()=>{
 const reloj=paso('El reloj de la nave va muy rápido respecto a nosotros y registra menos tiempo. ¿Qué fenómeno es?')
 assert.match(reloj.texto,/dilatación del tiempo/)
 const gamma=responder(reloj.estado,'¿Y al 60% de la velocidad de la luz?')
 assert.match(gamma.texto,/1\.25/)
 assert.match(responder(gamma.estado,'Y si pasan 16 segundos a bordo, ¿cuánto pasa en el laboratorio?').texto,/20 segundos/)
 assert.match(responder(gamma.estado,'Y si en la Tierra pasan 10 segundos, ¿cuánto pasa en la nave?').texto,/8 segundos/)
 assert.match(responder(gamma.estado,'¿Y a 1,2 c?').texto,/menor que c/)
 assert.equal(paso('Alguien que viaja juzga distintos dos sucesos simultáneos según otro observador, ¿qué fenómeno es?'),null)
 const sonido=iniciar('Una sirena suena más aguda al acercarse. ¿Qué fenómeno es?')
 assert.match(responder(sonido,'¿Y al alejarse?').texto,/más grave/)
 assert.match(responder(sonido,'¿Y si están quietos?').texto,/desaparece/)
})
test('Rechaza conversaciones privadas, supuestos incompatibles y datos sin contexto',()=>{
 const e=iniciar('Calcula la energía cinética de 5 kg a 4 m/s.')
 for(const q of ['Sin registrar, ¿y si triplico la masa?','Mi teléfono es 123456789, ¿y si duplico la rapidez?','/olvidar59','¿Y si la nave viaja a 0,9 c?','Olvida la masa y duplica la rapidez.','¿Y si una persona paga el doble de precio?','Traduce la palabra rapidez.','Otra cosa, ¿qué es la luz?',null,'x'.repeat(700)]){
  assert.equal(paso(q,e),null,q)
 }
 assert.equal(paso('¿Y con 2 kg?'),null)
 assert.equal(paso('¿Y si duplico la rapidez?'),null)
 assert.ok(!paso('¿Y si el otro objeto tiene 10 kg?',e)?.texto)
 assert.ok(!paso('¿Y si la masa se duplica y además se mantiene fija la masa?',e)?.estado?.proporcion)
 const antes=JSON.stringify(e)
 const r=responder(e,'¿Y con -1 kg?')
 assert.match(r.texto,/condiciones/)
 assert.equal(JSON.stringify(e),antes)
 assert.deepEqual(r.estado.cantidades,e.cantidades)
})

test('Una cantidad reemplazada, un incremento y un gasto conservan semánticas distintas',()=>{
 const e=iniciar('Calcula la energía cinética de 4 kg a 3 m/s.')
 const a=responder(e,'¿Y si aumento la rapidez a 7 m/s?')
 assert.equal(a.estado.cantidades.K,98)
 const b=responder(a.estado,'¿Y si la rapidez aumenta en 2 m/s?')
 assert.equal(b.estado.cantidades.K,162)
 const c=responder(b.estado,'¿Y si quito 500 gramos?')
 assert.equal(c.estado.cantidades.K,141.75)
 const d=responder(c.estado,'¿Y si en lugar de 3.5 kg uso 2 kg?')
 assert.equal(d.estado.cantidades.K,81)
 const f=responder(d.estado,'¿Y si fueran 3 kg en lugar de 2?')
 assert.equal(f.estado.cantidades.K,121.5)
 assert.ok(!paso('¿Y si un saco de 5 kg de arroz cuesta el doble?',e)?.texto)
})
test('Un único factor compartido afecta a las dos entradas, una disyunción exige aclaración',()=>{
 const e=iniciar('¿Qué es la energía cinética?')
 for(const q of ['La masa y la rapidez se duplican, ¿qué cambia?', '¿Si duplico la masa y la rapidez?', '¿Y si duplico la rapidez y la masa también?']){
  assert.equal(responder(e,q).estado.proporcion.k,8,q)
 }
 assert.match(responder(e,'¿Y si la rapidez se duplica o se triplica?').texto,/precisar/)
 assert.match(responder(e,'¿Y si duplico la rapidez pero también crece la masa?').texto,/precisar/)
 assert.match(responder(e,'Si se duplica la masa pero la rapidez disminuye 25 %, ¿en qué porcentaje cambia la energía?').texto,/12\.5 %/)
})
test('Distingue porcentajes, fracciones y variaciones que dejan el resultado fijo',()=>{
 const e=iniciar('Calcula la energía cinética de 8 kg a 10 m/s.')
 const f=responder(e,'¿Si la rapidez baja a 3/4 de la anterior?')
 assert.equal(f.estado.cantidades.K,225)
 assert.equal(responder(e,'¿Y si baja la velocidad al 75% de la anterior?').estado.cantidades.K,225)
 assert.equal(responder(e,'¿Y si baja la velocidad un 75%?').estado.cantidades.K,25)
 assert.match(responder(e,'¿Y si cambia el sentido y conserva la rapidez?').texto,/no cambia/)
 const detenido=responder(e,'¿Y si se detiene?')
 assert.equal(detenido.estado.cantidades.K,0)
 assert.equal(responder(detenido.estado,'¿Y con 36 km/h?').estado.cantidades.K,400)
 const pendulo=iniciar('Explica el péndulo simple.')
 assert.match(responder(pendulo,'¿Y si duplico la masa?').texto,/periodo no cambia/)
})
test('Resuelve la inversa y enlaza directamente dos leyes sin conocer la variable que se elimina',()=>{
 const e=iniciar('Calcula la energía cinética de 4 kg a 3 m/s.')
 casi(responder(e,'¿Con esa misma masa qué rapidez necesito para llegar a 200 J?').estado.cantidades.v,10,'rapidez de una masa con energía dada')
 for(const masa of [1,3,7,11,17])for(const rapidez of [2,4,8,10,16]){
  const K=masa*rapidez*rapidez/2,p=masa*rapidez
  const a=paso('Un cuerpo tiene una energía cinética de '+K+' J y una masa de '+masa+' kg. ¿Cuál es su cantidad de movimiento?')
  const b=paso('Si la cantidad de movimiento de un cuerpo de '+masa+' kg es de '+p+' kg·m/s, ¿qué energía cinética tiene?')
  casi(a?.estado.cantidades.p,p,'|p| a partir de K')
  casi(b?.estado.cantidades.K,K,'K a partir de |p|')
  assert.match(a.texto,/elimino la rapidez/)
  assert.match(b.texto,/elimino la rapidez/)
 }
})
test('Potencia óhmica por dos rutas. Tras variar el dato correcto recuperan la misma medida',()=>{
 const a=iniciar('Un resistor de 5 Ω conduce 4 A. ¿Qué potencia disipa?')
 const b=iniciar('¿Cuál es la potencia eléctrica de una resistencia de 5 Ω conectada a 20 V?')
 for(const factor of [2,3,4,5,7,10]){
  const x=responder(a,'¿Y si multiplico la corriente por '+factor+'?')
  const y=responder(b,'¿Y si multiplico el voltaje por '+factor+'?')
  casi(x.estado.cantidades.P,80*factor**2,x.texto)
  casi(y.estado.cantidades.P,x.estado.cantidades.P,y.texto)
 }
})

test('Una comparación entre cuerpos conserva el modelo, incluso con el recuento expresado en cifras',()=>{
 for(const q of [
  '¿De qué depende la atracción gravitatoria entre dos planetas?',
  '¿Cuál es la fórmula de la gravitación universal entre 2 cuerpos?',
  '¿De qué depende la fuerza eléctrica entre dos cargas puntuales?'
 ]){
  const e=iniciar(q)
  for(const n of [2,4,5,7]){
   const a=responder(e,'Si multiplico por '+n+' la distancia entre centros, ¿qué fracción de la fuerza queda?')
   casi(a.estado.proporcion.k,1/(n*n),a.texto)
  }
 }
})
test('Una resistencia a un voltaje no es una transición temporal. Confirma que el dato fijo coincida',()=>{
 for(const [ohm,v] of [[5,15],[6,48],[12,18],[32,8],[8,0.5]]){
  const e=iniciar('¿Qué corriente pasa por una resistencia de '+ohm+' Ω a '+v+' V?')
  const a=responder(e,'Si dejo los mismos '+v+' V y triplico la resistencia, ¿cuántos amperios circulan?')
  casi(a.valor,v/(3*ohm),a.texto)
  assert.equal(a.unidad,'A')
  const b=responder(e,'Si mantengo los mismos '+(v+1)+' V y triplico la resistencia, ¿cuánta corriente habrá?')
  assert.match(b.texto,/Cuál conservo/)
  assert.equal(b.valor,undefined)
 }
})
test('Conserva masa auxiliar, aceleración media y sus signos en varias unidades',()=>{
 for(const [q,F] of [
  ['Un carrito de 900 gramos parte del reposo y alcanza 12 m/s en 2 s. ¿Cuál es la aceleración media?',5.4],
  ['Una moto de 155 kg desacelera de 36 km/h a 18 km/h en 5 s. ¿Qué aceleración media tiene?',-155],
  ['Una lancha de 420 kg pasa de 6 a 24 m/s en 9 s. ¿Cuál es su aceleración media?',840]
 ]){
  const e=iniciar(q)
  const a=responder(e,'¿Y qué fuerza neta media actuó sobre ese mismo cuerpo?')
  casi(a.valor,F,a.texto)
  assert.equal(a.unidad,'N')
  assert.match(a.razon,/Δv.*F = ma/)
 }
 const e=iniciar('Un vagón pasa de 7 a 22 m/s en 5 segundos. ¿Qué aceleración media tiene?')
 const a=responder(e,'¿Qué fuerza neta media actuó sobre ese mismo vagón?')
 assert.match(a.texto,/falta la masa/)
 assert.equal(responder(a.estado,'320 kg').valor,960)
})
test('Una declaración antes de la pregunta conserva sus mediciones y pide sólo las faltantes',()=>{
 const e=iniciar('Un bloque tiene una masa de 750 gramos.')
 assert.deepEqual(e.etiquetas,['bloque'])
 const b=responder(e,'¿Cuánta energía cinética tiene?')
 assert.match(b.texto,/falta la rapidez/)
 assert.equal(b.valor,undefined)
 const c=responder(b.estado,'Iba a 36 km/h.')
 casi(c.valor,37.5,c.texto)
 assert.equal(c.unidad,'J')
 assert.deepEqual(c.estado.etiquetas,['bloque'])
 const d=responder(e,'¿Cuál es su fuerza neta?')
 assert.match(d.texto,/falta la aceleración/)
 casi(responder(d.estado,'4 m/s²').valor,3,'fuerza neta')
 assert.ok(!paso('¿Cuánta energía cinética tiene otra pelota?',e)?.estado?.cantidades?.m)
})
test('Selecciona por magnitudes una única relación y aclara las hipótesis de movimiento',()=>{
 const a=iniciar('Una resistencia de 11 Ω.')
 assert.equal(responder(a,'¿Qué corriente pasa con 33 V?').valor,3)
 const b=iniciar('Una pelota se mueve a 9 km/h.')
 const d=responder(b,'¿Qué distancia recorre en 2 minutos?')
 assert.match(d.texto,/mantiene esa rapidez/)
 casi(d.valor,300,d.texto)
 const m=responder(b,'Y su masa es de 2 kg.')
 casi(responder(m.estado,'¿Qué energía lleva?').valor,6.25,'transferencia de datos')
 const f=iniciar('Un objeto de 3 kg se mueve a 8 m/s. ¿Cuál es su energía cinética?')
 assert.deepEqual(f.etiquetas,['objeto'])
 const otro=responder(f,'Si conserva la masa pero va a 11 m/s, ¿qué energía cinética tendrá?')
 assert.equal(otro.valor,181.5)
 assert.deepEqual(otro.estado.etiquetas,['objeto'])
})
test('Los hechos de dos objetos, datos privados y compras no se convierten en un mismo modelo',()=>{
 for(const q of [
  'Una caja tiene una masa de 8 kg y un auto viaja a 32 m/s.',
  'Un objeto de masa 7 kg. Sin registrar.',
  'Tengo 3 kg de arroz en una caja.',
  'Un paquete de 5 kg cuesta 80 pesos.',
  'Una nave vale 13 millones. Telefono 12345678.'
 ])assert.equal(paso(q),null,q)
})

test('No elige una unidad para un número aislado y retoma el dato al recibirla',()=>{
 const e=iniciar('Un cuerpo tiene una masa de 4 kg.')
 const a=responder(e,'¿Cuánta energía cinética lleva?')
 const b=responder(a.estado,'18')
 assert.match(b.texto,/unidad/)
 assert.equal(b.valor,undefined)
 const c=responder(b.estado,'kg')
 assert.match(c.texto,/no mide la rapidez/)
 assert.equal(c.valor,undefined)
 casi(responder(c.estado,'km/h').valor,50,'interpretar 18 km/h')
 casi(responder(c.estado,'m/s').valor,648,'interpretar 18 m/s')
 const d=responder(a.estado,'25 N')
 assert.match(d.texto,/no mide la rapidez/)
 casi(responder(d.estado,'5 m/s').valor,50,'reparar una unidad incompatible')
})
