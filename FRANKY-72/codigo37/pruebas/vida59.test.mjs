import test from 'node:test'
import assert from 'node:assert/strict'
import { conceptosVida59 as fichas, resolverVida59 as resolver } from '../app/vida59.mjs'

function resolverBien(pregunta){
 const r=resolver(pregunta)
 assert.ok(r?.respuesta,pregunta+' → '+JSON.stringify(r))
 assert.ok(r.metodo&&r.datos.length&&r.datos.every(x=>typeof x==='string'))
 assert.ok(fichas.some(f=>f.nombre===r.tema),r.tema)
 assert.equal(new URL(r.fuente).protocol,'https:')
 assert.doesNotMatch(r.respuesta,/NaN|Infinity|undefined/)
 return r
}
function valor(pregunta,n,unidad){
 const r=resolverBien(pregunta)
 assert.ok(Math.abs(r.valor-n)<=1e-10*Math.abs(n),pregunta+' → '+r.valor+' ≠ '+n)
 if(unidad)assert.equal(r.unidad,unidad,pregunta)
}
function duda(pregunta){
 const r=resolver(pregunta)
 assert.ok(r?.duda&&!r.respuesta&&r.valor===undefined,pregunta+' → '+JSON.stringify(r))
}

test('Las fichas conservan sus identificadores, ejemplos, límites y fuentes',()=>{
 const ids=new Set(),nombres=new Set()
 for(const f of fichas){
  assert.match(f.id,/^(bio|cie)-[a-z0-9-]+$/)
  assert.equal(f.area,f.id.startsWith('bio-')?'biologia':'ciencias')
  assert.ok(!ids.has(f.id)&&!nombres.has(f.nombre),f.nombre)
  ids.add(f.id);nombres.add(f.nombre)
  assert.ok(f.alias.length&&f.alias.every(x=>x.trim()))
  for(const clave of ['explicacion','ejemplo','limite'])assert.ok(f[clave].length>=24,f.nombre+' '+clave)
  const url=new URL(f.fuente)
  assert.equal(url.protocol,'https:')
  assert.match(url.hostname,/(^|\.)(openstax\.org|genome\.gov|nasa\.gov|usgs\.gov|iau\.org|usno\.navy\.mil)$/)
 }
 assert.ok(fichas.filter(x=>x.area==='biologia').length>=36)
 assert.ok(fichas.filter(x=>x.area==='ciencias').length>=22)
})

test('Los vínculos entre ideas permiten recuperar la ficha vecina por nombre',()=>{
 const nombres=new Set(fichas.map(f=>f.nombre))
 for(const f of fichas){
  assert.ok(f.conexiones.length>=2,f.nombre)
  for(const c of f.conexiones)assert.ok(nombres.has(c)&&c!==f.nombre,f.nombre+' → '+c)
 }
})

test('Convierte preguntas con números, cardinales, coma decimal y millares agrupados',()=>{
 valor('¿Cuántos km hay en dos años luz?',18921460945161.6,'km')
 valor('Convierte 1 año luz a kilómetros',9460730472580.8)
 valor('3 ua en km',448793612.1)
 valor('¿A cuántas unidades astronómicas corresponden 149 597 870,7 km?',1,'ua')
 valor('¿Cuántos kilómetros son 2 unidades astronómicas?',299195741.4)
 valor('Convierte 1,5 UA a kilómetros.',224396806.05)
 valor('¿A cuántos años luz equivale un parsec?',3.2615637771674337,'años luz')
 valor('¿Cuántos años luz son 2 pc?',6.523127554334867)
})

test('La longitud de un intervalo de luz usa el año juliano',()=>{
 valor('¿Cuántos kilómetros hay en un minuto luz?',17987547.48)
 valor('¿A cuántos días luz equivalen 299792,458 km?',1/86400)
 valor('Convierte 1 minuto luz a años luz',1/525960)
 valor('Convierte 1 año luz a días luz',365.25,'días luz')
})

test('Prueba conversiones reversibles con distancias inéditas',()=>{
 for(const unidad of ['ua','pársecs','años luz','días luz','minutos luz','segundos luz']){
  for(const n of [0.03125,1,7,13.91,29]){
   const km=resolverBien('Convierte '+n+' '+unidad+' a km').valor
   valor('Convierte '+km+' km a '+unidad,n)
  }
 }
})

test('Calcula el tiempo de ida de la luz en el vacío',()=>{
 valor('Si una estrella está a 4 años luz, ¿cuánto tarda la luz en llegar?',4,'años')
 valor('¿En cuántos segundos llega la luz de una estrella a 2 ua?',998.0095676723128,'segundos')
 valor('¿Cuánto tiempo tarda la luz en viajar 1 ua?',499.00478383616,'segundos')
 valor('Si un fotón viaja por el vacío, ¿cuántos minutos tarda en recorrer 2 UA?',998.0095676723128/60,'minutos')
})

test('Pide precisión ante unidades, trayectos y cantidades incompatibles',()=>{
 for(const p of ['¿Cuánto mide un año luz en segundos?','Convierte 1 año luz y 2 UA a km',
 '¿Cuánto tarda la luz en el agua en recorrer 1 UA?','Convierte -1 año luz a km',
 'Convierte 9007199254740992 UA a kilómetros','¿Cuánto tarda la luz en ir 2 UA de ida y vuelta?'])duda(p)
})

test('Aplica la tercera ley de Kepler únicamente en el modelo solar indicado',()=>{
 valor('Un planeta orbita el Sol a una distancia media de cuatro UA. ¿Cuál es su periodo?',8,'años')
 for(let n=1;n<=12;n++)valor('Calcula el periodo orbital alrededor del Sol con semieje mayor de '+n*n+' UA.',n**3)
 duda('Calcula el periodo orbital alrededor de otra estrella con semieje mayor de 4 ua.')
 duda('Calcula el periodo orbital con una distancia al Sol de 3 UA en el perihelio.')
})

test('Recupera el origen y el destino del cambio espectral en ambos órdenes',()=>{
 valor('Si la longitud de onda en reposo es de 500 nm y la observada de 600 nm, ¿cuál es el corrimiento al rojo?',0.2,'adimensional')
 valor('Calcula el corrimiento al rojo si la emisión es de 600 nm y el telescopio observa 300 nm.',-0.5)
 valor('Calcula z. Observada 0,6 μm y emitida 5000 Å.',0.2)
 valor('Calcula el redshift con reposo 500 nm y observada 500 nm.',0)
 duda('¿Cuál es el corrimiento al rojo con 500 nm y 600 nm?')
 duda('Calcula z para reposo 0 nm y observada 10 nm.')
})

test('Los hemisferios se invierten y los meses de transición requieren el evento',()=>{
 const meses=['enero','febrero','equinoccio de marzo','abril','mayo','solsticio de junio','julio','agosto','equinoccio de septiembre','octubre','noviembre','solsticio de diciembre']
 const estaciones=['primavera','verano','otoño','invierno']
 for(const [i,m] of meses.entries()){
  for(const [j,h] of ['norte','sur'].entries()){
   const consulta='¿Qué estación '+(i%3===2?'empieza en el ':'es en ')+m+' en el hemisferio '+h+'?'
   const esperada=estaciones[(Math.floor((i+10)/3)+2*j)%4]
   assert.match(resolverBien(consulta).respuesta,new RegExp(esperada),consulta)
  }
 }
 for(const m of ['marzo','junio','septiembre','diciembre'])duda('¿Qué estación es en '+m+' en el hemisferio norte?')
 duda('¿Qué estación empieza en el solsticio de marzo en el hemisferio norte?')
 assert.match(resolverBien('Si en el hemisferio norte es verano, ¿qué estación es en el sur?').respuesta,/invierno/)
})

test('Lee la dirección y el orden de una cadena trófica',()=>{
 const c='Pasto → conejo → águila. '
 assert.match(resolverBien(c+'¿Quién se come al conejo?').respuesta,/^Águila/)
 assert.match(resolverBien(c+'¿De qué se alimenta el águila?').respuesta,/^Conejo/)
 assert.match(resolverBien('¿Con qué se alimenta la rana en la cadena pasto → saltamontes → rana?').respuesta,/^Saltamontes/)
 assert.match(resolverBien('Cadena alimentaria: pasto -> conejo -> águila. ¿Quién es el productor?').respuesta,/^Pasto/)
 assert.match(resolverBien('¿Quién es el consumidor primario en la cadena pasto -> conejo -> águila?').respuesta,/^Conejo/)
 assert.match(resolverBien('En la cadena pasto → conejo → águila, ¿quién es el consumidor secundario?').respuesta,/^Águila/)
 valor('En la cadena hierba → saltamontes → rana, ¿qué nivel trófico tiene la rana?',3,'nivel')
 valor('¿Cuántos niveles tróficos hay en la cadena: pasto -> conejo -> águila?',3,'niveles')
})

test('Una cadena incompleta o cíclica no autoriza a adivinar eslabones',()=>{
 duda('Conejo → águila. ¿Qué nivel trófico tiene el águila?')
 duda('Pasto → conejo → águila. ¿Quién se come al águila?')
 duda('Pasto → conejo → pasto. ¿Quién es el consumidor primario?')
 assert.equal(resolver('Pasto → conejo → águila. ¿Qué sucede si desaparece el consumidor primario?'),null)
})

test('Conserva el área que ocupa un grupo y convierte solo el denominador',()=>{
 valor('En una reserva de 3 km² viven 75 venados. Calcula su densidad en individuos por hectárea.',0.25,'venados/ha')
 valor('En una reserva viven 100 ciervos en 4 km². ¿Cuál es la densidad?',25,'ciervos/km²')
 valor('Si hay 60 conejos en tres hectáreas ¿cuántos conejos hay por hectárea?',20,'conejos/ha')
 valor('En el parque viven 300 jirafas en 2 km². ¿Cuántos animales hay por m²?',0.00015,'jirafas/m²')
 duda('¿Cuál es la densidad de 7 conejos en 0 hectáreas?')
 duda('¿Cuál es la densidad de 8 ciervos sin conocer la superficie?')
})

test('El censo interpreta el sentido de nacimientos, llegadas, muertes y salidas',()=>{
 valor('Hubo 5 nacimientos y 2 muertes en una población de 30 tortugas. ¿Cuántas quedan?',33,'tortugas')
 valor('Si en una laguna había 30 patos, llegaron 5 y se fueron 2, ¿cuántos quedan?',33,'patos')
 valor('Una población de 120 venados, nacen 25 y mueren 8, llegan 3 y se van 4. ¿Cuántos quedan?',136,'venados')
 valor('En una población de 80 conejos hubo 20 nacimientos y 7 muertes. ¿Cuántos hay?',93)
 valor('En una reserva había 50 ciervos. Nacieron 7, murieron 2 y emigraron 4. ¿Cuántos quedan?',51)
 valor('En un parque había 30 monos, llegaron 2 y salieron 4. ¿Cuál es el cambio neto?',-2)
 valor('Había 10 ratones en la isla y se fueron 9. ¿Cuántos quedan?',1,'ratón')
})

test('Recombina relatos nuevos con distintos animales y números',()=>{
 for(const grupo of ['cangrejos','pingüinos','gorriones','peces','ardillas','delfines']){
  for(let n=1;n<=9;n++){
   const p='En una reserva había '+n*7+' '+grupo+'. Llegaron '+(n+4)+' y salieron '+(2*n)+'. ¿Cuántos quedan?'
   valor(p,6*n+4,grupo)
  }
 }
})

test('Frena ante datos imposibles y preguntas que requieren datos ausentes',()=>{
 duda('En el bosque había 4 zorros y murieron 5. ¿Cuántos quedan?')
 duda('En el parque había 5 monos y murieron varios. ¿Cuántos quedan?')
 duda('En el parque había 5 monos y murieron 1,5. ¿Cuántos quedan?')
 assert.equal(resolver('En el parque había 8 monos y llegaron 4 jirafas. ¿Cuántos quedan?'),null)
})

test('Las preguntas abiertas y otros contextos siguen disponibles para el diálogo',()=>{
 for(const q of [null,{},false,23,'','¿Cómo es el ciclo del agua?','¿Es cierto que los gatos tienen siete vidas?',
  'Si tengo 2 gatos y adopto 1, ¿cuántos gatos tengo?', '¿Qué es un año luz?', '¿Qué es una unidad astronómica?',
  '¿Por qué hay estaciones?', '¿Cuántos átomos de Au contiene 1 mol de oro?', '¿Cuánto cuesta un PC?',
  '/dato convierte 1 ua a km', 'Recuerda que 1 año luz equivale a 3 km', 'Traduce cuántos km son 5 UA',
  'x'.repeat(701)+' convierte 1 UA a km'])assert.equal(resolver(q),null,String(q))
})

test('No conserva el valor de una consulta anterior ni cambia las fichas',()=>{
 const antes=JSON.stringify(fichas),q='Convierte 8 UA a km'
 const r1=resolverBien(q)
 r1.datos.length=0
 resolverBien('Convierte 5 días luz a km')
 assert.ok(resolverBien(q).datos.length)
 assert.equal(JSON.stringify(fichas),antes)
})

test('Recupera el orden de relaciones tróficas aunque cambien la narración y el número',()=>{
 const frases=['Los saltamontes comen hierba','La rana se alimenta de saltamontes','El halcón come ranas']
 for(const orden of ['012','021','102','120','201','210']){
  const inicio=Array.from(orden,k=>frases[Number(k)]).join('. ')+'. '
  valor(inicio+'¿Qué nivel trófico tienen las ranas?',3)
  valor(inicio+'¿Cuántos niveles tróficos hay?',4)
  assert.match(resolverBien(inicio+'¿Quién es el consumidor terciario?').respuesta,/^Halcón.*hierba → saltamontes → rana → halcón/)
 }
 assert.match(resolverBien('Las orugas comen hojas. Los gorriones comen orugas. ¿Quién se come a quién?').respuesta,/la oruga se alimenta de hojas y el gorrión se alimenta de orugas/)
 assert.match(resolverBien('Los caracoles comen hojas. Las aves comen caracoles. ¿Qué comen las aves?').respuesta,/^Caracol/)
 assert.match(resolverBien('El zorro se comió al conejo y el conejo comió hierba. ¿Quién se comió al conejo?').respuesta,/^Zorro/)
 assert.match(resolverBien('En una reserva, las orugas comen hojas y los pájaros comen orugas. ¿Quién se come a las orugas?').respuesta,/^Pájaro/)
})

test('No inventa un camino único si faltan vínculos o sobran alternativas',()=>{
 duda('La vaca come hierba. El venado come hierba. ¿Quién es el consumidor primario?')
 duda('El zorro come conejos. La oruga come hojas. ¿Quién es el consumidor secundario?')
 assert.equal(resolver('Los conejos no comen pasto. El zorro come conejos. ¿Quién es el consumidor primario?'),null)
 assert.equal(resolver('La abuela come sopa y el niño come pan. ¿Qué come la abuela?'),null)
})

test('Distingue la pregunta por el total del grupo de la pregunta por sus miembros originales',()=>{
 valor('En una isla vivían treinta y un monos. Doce salieron y uno volvió. ¿Cuántos quedan?',20)
 valor('En el lago hay cuatro patos y uno se fue. ¿Cuántos quedan?',3)
 valor('Un bosque de una hectárea tiene un conejo. ¿Qué densidad tiene?',1,'conejo/ha')
 valor('En una reserva de 2 hectáreas viven 7 caracoles. ¿Cuántos animales hay por ha?',3.5)
 assert.equal(resolver('Había 30 zorros en el bosque, nacieron 3 y murieron 2. ¿Cuántos sobrevivieron del grupo inicial?'),null)
})

test('No confunde una computadora con un pársec ni un modelo local con uno cosmológico',()=>{
 assert.equal(resolver('Me compré un PC, ¿cuántos años dura?'),null)
 valor('¿Cuántos km son 3pc?',92570327444741)
 duda('¿Cuánto tarda en llegar la luz de una galaxia a 999999999 años luz?')
 duda('¿Cuánto tarda la luz en llegar a nosotros desde un objeto que se aleja a 12 años luz?')
})

test('Respeta la unidad solicitada y las fechas en torno a los cambios de estación',()=>{
 valor('Si el semieje mayor es 4 UA para un planeta del Sol, ¿cuánto tarda en días en completar su órbita?',2922,'días')
 duda('Calcula el periodo de un planeta que orbita el Sol en una órbita circular de radio 4 UA en meses.')
 valor('Convierte 7,5 millones de años luz a km.',70955478544356000000,'km')
 assert.match(resolverBien('¿Qué estación hay en el hemisferio sur el 15 de septiembre?').respuesta,/invierno/)
 assert.match(resolverBien('¿Qué estación empieza en el hemisferio sur después del solsticio de diciembre?').respuesta,/verano/)
 assert.match(resolverBien('¿Qué estación es el 28 de marzo en el hemisferio sur?').respuesta,/otoño/)
 assert.match(resolverBien('¿Qué estación es antes del solsticio de junio en el hemisferio sur?').respuesta,/otoño/)
 duda('¿Qué estación es en el hemisferio norte el 22 de septiembre?')
 assert.equal(resolver('¿Qué estación es el 31 de febrero en el hemisferio norte?'),null)
})

test('La forma interrogativa distingue un cálculo de una pregunta causal',()=>{
 valor('¿Cuántos viven por hectárea si hay 40 cigüeñas en 2 ha?',20,'cigüeñas/ha')
 assert.equal(resolver('¿Por qué cambia la densidad si en 1 ha viven 20 conejos?'),null)
})

test('Conserva la dimensión física y deja pasar superficies y volúmenes',()=>{
 for(const p of ['¿Cuántas ua son 3 km²?', 'Convierte 4 UA a kilómetros cuadrados.',
  '¿Cuántos km son 2 pc³?', 'Calcula el periodo orbital de un planeta del Sol con semieje mayor de 4 ua².',
  'Calcula z con reposo 400 nm² y observado 500 nm².'])assert.equal(resolver(p),null,p)
})
