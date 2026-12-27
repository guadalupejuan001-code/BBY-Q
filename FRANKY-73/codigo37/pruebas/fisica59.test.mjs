import test from 'node:test'
import assert from 'node:assert/strict'
import {conceptosFisica59 as catalogo,resolverFisica59 as resolver} from '../app/fisica59.mjs'

const nombres=new Set(catalogo.map(f=>f.nombre))
const c=299792458,h=6.62607015e-34
function comprueba(q,esperado,unidad){
 const r=resolver(q)
 assert.ok(r?.respuesta,q+' → '+JSON.stringify(r))
 assert.ok(Number.isFinite(r.valor)&&Math.abs(r.valor-esperado)<=Math.max(1e-45,Math.abs(esperado)*1e-10),q+' → '+r.respuesta)
 assert.equal(r.unidad,unidad,q)
 assert.ok(r.metodo&&r.datos.length&&nombres.has(r.tema)&&/^https:\/\//.test(r.fuente))
 assert.equal(/NaN|Infinity|undefined/.test(r.respuesta),false)
 assert.deepEqual(resolver(q),r)
 return r
}
test('Física 59. Fichas conectadas con límites y referencias',()=>{
 assert.ok(catalogo.length>=80)
 assert.equal(nombres.size,catalogo.length)
 assert.equal(new Set(catalogo.map(f=>f.id)).size,catalogo.length)
 for(const f of catalogo){
  assert.ok(f.id.startsWith('fis-')&&f.area==='fisica')
  assert.ok(f.alias.length&&f.explicacion&&f.ejemplo&&f.limite&&f.conexiones.length,f.nombre)
  assert.equal(new URL(f.fuente).protocol,'https:')
  for(const nombre of f.conexiones)assert.ok(nombres.has(nombre)&&nombre!==f.nombre,f.nombre)
 }
})
test('Segunda ley y energía con números nuevos, palabras, orden alterno y datos accesorios',()=>{
 for(let i=1;i<=17;i++){
  const m=i*37,a=3*i
  comprueba('Un carro de '+m+' gramos acelera a '+a+' m/s². ¿Qué fuerza neta lo impulsa?',m*a/1000,'N')
  comprueba('¿Cuál es la aceleración si la fuerza es '+a+' N y la masa '+m+' kg?',a/m,'m/s²')
  comprueba('Con '+a+' newtons y aceleración de '+m+' m/s^2, ¿cuál es la masa?',a/m,'kg')
  comprueba('El tren número 44 de '+m+' kg va a '+a+' km/h. Calcula su energía cinética.',m*(a/3.6)**2/2,'J')
 }
 comprueba('¿Qué fuerza neta adquiere una masa de dos kilos a tres metros por segundo al cuadrado?',6,'N')
 comprueba('La caja 19 tiene 1,5 kg y acelera a 400 cm/s². ¿Qué fuerza neta actúa?',6,'N')
})
test('Movimiento, caída y gravedad',()=>{
 comprueba('Si un auto viaja a 90 km/h por 2 horas, ¿qué distancia recorre?',180,'km')
 comprueba('Un tren recorre 12 km en 10 min. ¿Cuál es su rapidez en km/h?',72,'km/h')
 comprueba('Un auto pasa de 10 a 25 m/s en 3 s. Calcula su aceleración.',5,'m/s²')
 comprueba('Parte del reposo y acelera a 2 m/s² durante 6 s. ¿Qué distancia recorre?',36,'m')
 comprueba('Se deja caer una bola desde 19,6 m. ¿Cuánto tarda en llegar al piso?',2,'s')
 comprueba('¿Cuánto pesa un objeto de 2 kg en Marte si g = 3.71 m/s²?',7.42,'N')
 comprueba('¿Qué fuerza gravitatoria hay entre 3 kg y 12 kg separados 2 m?',6.67430e-11*9,'N')
 comprueba('Calcula la aceleración centrípeta a 4 m/s en una curva de radio 2 m.',8,'m/s²')
})
test('Trabajo, impulso, oscilaciones, energía y fluidos',()=>{
 comprueba('Una fuerza de 9 N forma 60° con el desplazamiento de 4 m. ¿Qué trabajo realiza?',18,'J')
 comprueba('Calcula el impulso de 8 N durante 500 ms.',4,'kg·m/s')
 comprueba('Calcula el momento lineal de 4 kg a -3 m/s.',-12,'kg·m/s')
 comprueba('Calcula la energía potencial elástica de un resorte de 200 N/m estirado 20 cm.',4,'J')
 comprueba('¿Cuál es el período de un péndulo de 1 m?',2*Math.PI/Math.sqrt(9.8),'s')
 comprueba('Calcula la energía potencial de 5 kg a una altura de 2 m.',98,'J')
 comprueba('Calcula la densidad de 1 kg en 2 L.',500,'kg/m³')
 comprueba('Calcula la presión en kPa con 50 N en 10 cm².',50,'kPa')
 comprueba('¿Qué presión hidrostática hay a 2 m de profundidad si la densidad es 1000 kg/m³?',19600,'Pa')
 comprueba('¿Qué potencia media entrega al producir 12 kJ en 2 minutos?',100,'W')
})
test('Temperatura, Carnot y electricidad',()=>{
 comprueba('Convierte 25 °C a kelvin.',298.15,'K')
 comprueba('Convierte 32 °F a °C.',0,'°C')
 comprueba('Calcula el rendimiento de Carnot entre 600 K y 300 K.',50,'%')
 comprueba('¿Qué corriente en mA circula con 6 V y 2 kΩ?',3,'mA')
 comprueba('Calcula el voltaje de 4 ohmios con 250 mA.',1,'V')
 comprueba('Calcula la resistencia si hay 24 V y 3 amperios.',8,'Ω')
 comprueba('Calcula la potencia de una resistencia de 4 Ω conectada a 12 V.',36,'W')
})
test('Ondas y fotones con unidades diminutas o grandes',()=>{
 comprueba('Calcula la frecuencia de una onda que viaja a 340 m/s con una longitud de onda de 2 m.',170,'Hz')
 comprueba('¿Cuál es la longitud de onda de una señal de radio de 100 MHz en el vacío?',c/1e8,'m')
 comprueba('Calcula el periodo de una onda de 500 Hz en milisegundos.',2,'ms')
 comprueba('¿Qué energía tiene un fotón de 450 nm?',h*c/450e-9,'J')
 comprueba('Calcula la energía de un fotón en eV si su frecuencia es 5 × 10¹⁴ Hz.',h*5e14/1.602176634e-19,'eV')
 comprueba('¿Cuánto tarda la luz en recorrer 300 km?',300000/c,'s')
})
test('Relojes, factores de Lorentz y masa',()=>{
 comprueba('¿Qué energía tiene un cuerpo de 1 kg en reposo?',c*c,'J')
 comprueba('Calcula el factor de Lorentz a 0,6 c',1.25,'')
 comprueba('Una nave se mueve a 0.8c. Si pasan 3 s a bordo, ¿cuántos segundos mide el laboratorio?',5,'s')
 comprueba('Una nave viaja a 0.8c y pasan 10 s en el laboratorio. ¿Cuánto tiempo transcurre a bordo?',6,'s')
 comprueba('Calcula la energía cinética relativista de 2 kg a 0.6c.',.5*c*c,'J')
})
test('Solicita datos específicos cuando faltan o no encajan',()=>{
 for(const q of [
 'Calcula la fuerza neta de un cuerpo de 3 kg.',
 '¿Cuál es la energía cinética de una pelota de 4 kg?',
 'Calcula la fuerza neta en metros con 2 kg y 3 m/s².',
 '¿Cuánto pesa un objeto de 4 kg en la Luna?',
 'Calcula la aceleración de 2 kg o 4 kg con 8 N.',
 'Calcula la aceleración de 0 kg con 10 N.',
 'Calcula la energía cinética de -2 kg a 5 m/s.',
 'Calcula el factor de Lorentz a 1.1c.',
 'Calcula el periodo de una onda de 0 Hz.',
 'Calcula la frecuencia de la luz en vidrio con longitud de onda de 350 nm.',
 'Calcula la energía de 5 fotones de 600 nm.',
 'Calcula la presión absoluta a 2 m de profundidad con densidad 1000 kg/m³.',
 'Convierte -400 °C a K.'
 ])assert.ok(resolver(q)?.duda,q)
})
test('No ocupa turnos conceptuales, historias, juegos, negaciones ni otras materias',()=>{
 for(const q of [
 '¿Qué es la aceleración?', '¿Por qué dos masas de 2 kg caen igual?', '¿Qué significa 9.8 m/s²?',
 'No calcules la fuerza neta de 1 kg con 2 m/s².', 'En mi historia, ¿qué fuerza tiene el personaje de 30 kg?',
 'Juguemos a adivinar la energía de 4 kg a 5 m/s.', 'Recuerda que tengo 4 kg.',
 'Compré 5 kg y vendí 2 kg, ¿cuántos me quedan?', 'Calcula el área de 2 m por 4 m.',
 'Una opción cuesta 12 pesos y la otra 24 pesos. ¿Cuál es la diferencia?',
 '/aprende calcula el peso de 4 kg', null, {}, ''
 ])assert.equal(resolver(q),null,String(q))
})
test('Reconoce la incógnita y vuelve a aplicar el mismo principio tras despejar otra variable',()=>{
 comprueba('¿Cuál es el peso de 3 kg en la Tierra?',29.4,'N')
 comprueba('¿A qué velocidad se mueve una onda con frecuencia de 3 Hz y longitud de onda de 10 m?',30,'m/s')
 comprueba('¿Cuál es la energía mecánica de un objeto de 2 kg con una velocidad de 3 m/s a 4 metros de altura?',87.4,'J')
 comprueba('¿Qué resistencia tiene una bombilla de 60 W conectada a 120 V?',240,'Ω')
 comprueba('¿Tengo 2 kg de masa y 30 N de fuerza, cómo saco la aceleración?',15,'m/s²')
 comprueba('Convierte 36 km/h a m/s.',10,'m/s')
 comprueba('Convierte 3 kilogramos a gramos.',3000,'g')
 comprueba('¿Cuántos segundos tarda en caer una piedra de 20 kg desde 100 metros?',Math.sqrt(200/9.8),'s')
 comprueba('Energía de un fotón de 500 nm en eV, ¿cuál es?',h*c/500e-9/1.602176634e-19,'eV')
 for(const [m,v] of [[2,10],[4,5],[13,6.25],[5,.8*c],[7,.95*c]]){
  const K=resolver('Calcula la energía cinética de '+m+' kg a '+v+' m/s.').valor
  comprueba('¿A qué velocidad debe ir algo de '+m+' kg para tener '+K+' J de energía cinética?',v,'m/s')
  comprueba('¿Qué masa debe tener un cuerpo con '+K+' J de energía cinética y una velocidad de '+v+' m/s?',m,'kg')
 }
 assert.ok(resolver('Convierte 100 kg en metros.')?.duda)
 assert.ok(resolver('Calcula la velocidad y la aceleración de un auto que recorre 20 m en 10 s.')?.duda)
 assert.equal(resolver('¿A qué se debe que un cuerpo de 1 kg caiga sin resistencia?'),null)
})
test('Distingue el marco de referencia y conserva la incógnita al aparecer otra magnitud',()=>{
 comprueba('¿Qué presión ejerce una fuerza de 50 N sobre una superficie de 25 cm²?',2e4,'Pa')
 comprueba('¿Cuánto tiempo pasa en una nave que va a 0.8c si en la Tierra transcurren 10 años?',6,'años')
 comprueba('¿A qué distancia llega una nave si se mueve a 0.8 c durante 3 s?',2.4*c,'m')
 comprueba('Si tengo un cubo de 3 kg sin aceleración ¿qué fuerza neta tiene?',0,'N')
})

import {continuarFisica59 as continuar} from '../app/fisica59.mjs'
function etapa(q,anterior,n,unidad){
 const r=continuar(q,{r:anterior})
 assert.ok(r?.respuesta&&Number.isFinite(r.valor),q+' → '+JSON.stringify(r))
 assert.ok(Math.abs(r.valor-n)<=1e-10*Math.max(1,Math.abs(n)),r.respuesta)
 assert.equal(r.unidad,unidad)
 assert.ok(r.metodo&&r.datos?.length&&r.fuente?.startsWith('https://'))
 return r
}
test('La fuerza resultante conserva el sentido del vector aceleración y distingue los datos del viaje',()=>{
 for(const sentido of ['la izquierda','el oeste','el norte','abajo','adelante']){
  const r=comprueba('Una pieza de 450 gramos acelera a 14 m/s² hacia '+sentido+'. Calcula la fuerza resultante.',6.3,'N')
  assert.equal(r.sentido,sentido)
  assert.ok(r.respuesta.includes('hacia '+sentido))
 }
 comprueba('El ciclista tardó 40 minutos y recorrió 22 km. ¿Cuál fue la velocidad media en km/h?',33,'km/h')
 comprueba('Recorrí 22 km a lo largo de 40 min. ¿Cuál era mi rapidez en km/h?',33,'km/h')
 comprueba('Un ferry navega a 27 km/h por 40 min. ¿Cuántos kilómetros avanza?',18,'km')
})
test('La misma ley del resorte explica los cambios de energía con y sin constante declarada',()=>{
 for(const [a,b,e] of [[11,22,13],[20,30,19],[25,15,2.75],[21,0,11],[32,16,71]]){
  const r=comprueba('El estiramiento de un muelle cambia de '+a+' mm a '+b+' mm. La energía inicial era '+e+' julios. Calcula su energía elástica final.',e*(b/a)**2,'J')
  etapa('¿Y si ahora lo estiro hasta 13 mm? ¿Qué energía almacena?',r,e*(13/a)**2,'J')
 }
 const r=comprueba('Un resorte de 180 N/m se estira 20 cm. ¿Qué energía potencial elástica almacena?',3.6,'J')
 etapa('Luego la elongación llega a 35 cm. Calcula la energía.',r,11.025,'J')
 comprueba('Un muelle con k = 50 N/m cambia su elongación de 20 cm a 500 mm. Calcula la variación de energía.',5.25,'J')
 assert.ok(resolver('Un resorte pasa de una elongación de 0 cm a 11 cm y antes tenía 13 J. Calcula la energía.')?.duda)
})
test('Separa ondas viajeras, número de oscilaciones por segundo y periodo',()=>{
 comprueba('Los valles vecinos de una onda viajera distan 45 cm. Avanza a 11,7 m/s. ¿Cuántos ciclos por segundo completa?',26,'Hz')
 comprueba('La separación entre una cresta y el valle siguiente es 25 cm. La onda viaja a 21 m/s. Halla su frecuencia.',42,'Hz')
 comprueba('Una onda a 33 m/s tiene picos sucesivos separados 66 cm. Calcula su período en ms.',20,'ms')
 comprueba('Una onda vibra a 13 Hz y la separación entre valles es 35 cm. ¿Cuál es su velocidad?',4.55,'m/s')
})
test('La altura del estado se actualiza en cada tramo y no se comparte entre conversaciones',()=>{
 for(const [m,g,h] of [[11,9.81,2.6],[2.5,1.62,1.1],[.65,3.72,4.1]]){
  const r=comprueba('Elevo una caja de '+m+' kg a '+h+' m con g = '+g+' m/s². Calcula el incremento de energía potencial.',m*g*h,'J')
  const t=etapa('Luego la subo hasta 520 cm del suelo. Calcula el cambio de energía.',r,m*g*(5.2-h),'J')
  etapa('Después desciende hasta 130 cm. ¿Cuánta energía pierde?',t,m*g*3.9,'J')
  etapa('Ahora la elevo 75 cm más. Calcula el incremento de energía.',r,m*g*.75,'J')
  etapa('Ahora llega a 720 cm. ¿Cuánta energía potencial total tiene?',r,m*g*7.2,'J')
  assert.equal(continuar('¿Y si cambio de tema y quiero saber sobre la luz?',{r}),null)
 }
 comprueba('Una masa de 11 kg se eleva de 40 cm a 210 cm. ¿Cuál es el cambio de energía gravitatoria?',11*9.8*1.7,'J')
})
test('Retiene componentes individuales aunque el cálculo anterior use una resistencia equivalente',()=>{
 const inicio=comprueba('Conecto 15 Ω a una fuente de 45 V. Calcula la corriente.',3,'A')
 const par=etapa('Añado un resistor de 30 Ω en paralelo. Calcula la resistencia equivalente.',inicio,10,'Ω')
 const serie=etapa('¿Y si conecto ambos en serie, qué corriente circula?',par,1,'A')
 etapa('Ahora agrego otra resistencia de 45 Ω en serie. ¿Qué potencia total disipan?',serie,22.5,'W')
 etapa('Luego pongo todo en paralelo. ¿Qué potencia total disipan?',serie,202.5,'W')
 comprueba('Con 20 V sobre 15 Ω y 30 Ω en paralelo, ¿cuál es la corriente total?',2,'A')
 comprueba('Dos resistores de 120 Ω y 180 Ω en serie se conectan a 21 V. ¿Cuánta corriente circula en mA?',70,'mA')
 assert.equal(continuar('Quiero cambiar de tema y conocer la resistencia del aire.',{r:serie}),null)
 assert.equal(continuar('Ahora las conecto en paralelo. ¿Qué corriente total pasa?',null),null)
})
test('Los factores de cambio del fotón usan el contexto o las dos frecuencias indicadas',()=>{
 const tema=catalogo.find(f=>f.id==='fis-foton')
 for(const factor of [1.25,.75,2,13]){
  const r=continuar('Si la nueva frecuencia es '+factor+'f, ¿cómo cambia su energía?',{temas:[tema]})
  assert.equal(r.valor,factor)
  assert.match(r.respuesta,/cada fotón/)
 }
 assert.equal(continuar('Si la frecuencia cambia a f/11, ¿cuál es el factor de energía?',{f:tema}).valor,1/11)
 assert.equal(continuar('Si se duplica la longitud de onda, ¿qué pasa con su energía?',{f:tema}).valor,.5)
 assert.equal(continuar('Si la frecuencia cambia a 13f, ¿cómo cambia la energía?',{}),null)
 comprueba('La frecuencia de un fotón varía de 230 THz a 460 THz. ¿Por qué factor cambia la energía de un fotón?',2,'')
})
test('La rapidez inicial se conserva por inercia y se actualiza en tramos con aceleración y frenado',()=>{
 const reposo=comprueba('Una pieza en reposo y sin fuerza neta, ¿qué velocidad tendrá?',0,'m/s')
 etapa('Ahora acelera a 2,5 m/s² por 12 s. ¿Qué rapidez alcanza?',reposo,30,'m/s')
 const r=comprueba('Un automóvil va a 54 km/h. Si la fuerza neta es nula, ¿qué rapidez conserva?',15,'m/s')
 const t=etapa('Luego acelera a 2,5 m/s² por 12 s. ¿Qué velocidad alcanza?',r,45,'m/s')
 etapa('Después frena a 1,25 m/s² durante 20 s. ¿Cuál es la rapidez final en km/h?',t,72,'km/h')
 etapa('Luego acelera a 2,5 m/s² por 12 s. ¿Qué distancia recorre?',r,360,'m')
 assert.equal(resolver('No me digas la velocidad de una caja sin fuerza neta que se mueve a 13 m/s.'),null)
})
test('Generaliza a intervalos, datos con la unidad compartida y resistencias iguales',()=>{
 comprueba('Con tres resistencias iguales de 60 Ω en paralelo y una fuente de 22 V, calcula la corriente total.',1.1,'A')
 comprueba('Dos resistencias de 220 y 330 Ω en paralelo. ¿Cuál es la resistencia equivalente?',132,'Ω')
 comprueba('El estiramiento de un muelle pasa de 20 a 60 mm con una energía inicial de 1,2 J. Calcula su energía final.',10.8,'J')
 comprueba('Una cuerda tiene crestas espaciadas 75 cm. La onda avanza a 15 m/s. ¿Cuántas oscilaciones completa en 11 segundos?',220,'ciclos')
 comprueba('Un fotón duplica su frecuencia. ¿Por qué factor cambia la energía?',2,'')
 comprueba('Una caja se encuentra en reposo. ¿Cuál es su aceleración si no existe una fuerza neta?',0,'m/s²')
 comprueba('Un disco se mueve a 13 m/s en una mesa sin fuerza neta. ¿Qué distancia recorre en 21 segundos?',273,'m')
})

test('Agrupar millares antes de interpretar la magnitud y conservar listas independientes',async()=>{
 const {agruparCifras59}=await import('../app/fisica59.mjs')
 for(const espacio of [' ','\u00a0','\u202f']){
  assert.equal(agruparCifras59('12'+espacio+'345'+espacio+'678 km'),'12345678 km')
  assert.equal(agruparCifras59('9'+espacio+'752,4 kg'),'9752,4 kg')
  comprueba('Un objeto de 1'+espacio+'500 kg acelera a 3 m/s². ¿Qué fuerza neta recibe en N?',4500,'N')
 }
 assert.equal(agruparCifras59('Mido 3 m y 600 m.'),'Mido 3 m y 600 m.')
 assert.equal(agruparCifras59('Tengo 2, 450 y 10 datos.'),'Tengo 2, 450 y 10 datos.')
})
