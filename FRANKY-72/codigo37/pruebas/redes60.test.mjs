import test from 'node:test'
import assert from 'node:assert/strict'
import { redes60 } from '../app/redes60.mjs'

// Cada pregunta se envía solo con datos serializables del turno anterior.
// Comparar la copia detecta posibles mutaciones entre dos historias.
function caso(texto,re,previo){
 const copia=JSON.stringify(previo)
 const r=redes60(texto,previo)
 assert.equal(JSON.stringify(previo),copia)
 assert.ok(r?.texto,texto)
 assert.match(r.texto,re,texto+' → '+r.texto)
 assert.ok(r.tema&&r.razon&&new URL(r.fuente).protocol==='https:')
 return JSON.parse(JSON.stringify(r.estado))
}

test('Distingue el nombre de un nivel del organismo que lo ocupa',()=>{
 const a=caso('En la laguna, las truchas comen larvas y las larvas comen algas. ¿Quién es el productor?',/^El alga/)
 const b=caso('¿Y cuál de los tres es el consumidor secundario?',/^La trucha.*nivel 3.*alga → larva → trucha/,a)
 const c=caso('¿Y el primario?',/^La larva/,b)
 caso('¿Por qué?',/alga → larva/,c)
 caso('¿Cuántos niveles hay?',/3 niveles/,b)
 caso('¿Cuál es el último?',/^La trucha/,b)
 caso('¿Quién se come a las larvas?',/^La trucha/,a)
 caso('¿De qué se alimenta la larva?',/^El alga/,a)
 caso('¿Qué consume la trucha?',/^La larva/,b)
 caso('¿Y quién se come a la trucha?',/no indica/i,b)
})

test('De una base inventada deduce papeles y recupera la pregunta pendiente',()=>{
 const a=caso('En la red trófica, el maro devora al galo. El galo se alimenta de la luma. ¿Quién es el consumidor secundario?',/Falta.*[Ll]uma/)
 const b=caso('La luma hace fotosíntesis.',/Retomo.*maro.*luma → galo → maro/i,a)
 caso('¿Qué papel ocupa el galo?',/consumidor primario/,b)
 caso('¿Qué organismo está en el tercer nivel?',/^El maro/,b)
 const c=caso('A es productor. A → B → C → D. ¿Quién tiene el papel de consumidor terciario?',/^D /)
 caso('¿Quién se come a B?',/^C\./,c)
})

test('Extrae la dirección y las referencias con varias sintaxis',()=>{
 const inicios=[
  'La garza consume peces, los peces comen algas.',
  'Las algas son comidas por los peces. La garza se alimenta de peces.',
  'La garza come peces que comen algas.',
  'La garza se come al pez y este se come al alga.',
  'El alga alimenta al pez y el pez a la garza.',
  'En la cadena de algas, peces y garzas,',
  'En la cadena trófica, alga → pez → garza.'
 ]
 for(const frase of inicios){
  const estado=caso(frase+' ¿Cuál es el consumidor primario?',/^El pez/)
  caso('¿Y el secundario?',/^[Ll]a garza/,estado)
 }
})

test('Cada consulta deriva los niveles aun cuando cambian los nombres y el orden de los hechos',()=>{
 // Se define una base y enlaces. El motor no recibe las soluciones.
 const raiz=['pasto','alfalfa','zacate','maíz','nopal']
 const sujetos=['tambo','rula','peco','mino','lira','fabo','doma']
 for(let i=0;i<raiz.length;i++){
  const ruta=[raiz[i],...sujetos.slice(i).concat(sujetos.slice(0,i))]
  for(const paso of [1,3,5]){
   const trozos=[]
   for(let k=0;k<ruta.length-1;k++){
    const p=(k*paso)%(ruta.length-1)
    trozos.push(ruta[p+1]+' se alimenta de '+ruta[p])
   }
   let estado=caso(trozos.join('. ')+'. ¿Cuál es el productor?',new RegExp(raiz[i]))
   for(let j=2;j<=ruta.length;j++){
    const preg='¿Qué organismo ocupa el nivel '+j+'?'
    const re=new RegExp('^(?:El |La )?'+ruta[j-1]+' .*nivel '+j)
    estado=caso(preg,re,estado)
   }
  }
 }
})

test('Admite más de un nivel y evita seleccionar una única respuesta en redes con ramas',()=>{
 const a=caso('En la red trófica, la nutria come peces y plantas. Los peces comen plantas. ¿Qué nivel tiene la nutria?',/primario.*secundario.*depende del camino/)
 caso('¿Quién consume las plantas?',/nutria.*pez/,a)
 caso('Si aumenta la cantidad de plantas, ¿qué pasa con las nutrias?',/varias vías/,a)
 caso('Si la planta recibe 1300 kJ y el 20 % pasa por nivel, ¿cuánto llega a la nutria?',/varias rutas/,a)
 const b=caso('En el bosque, los venados y los conejos comen pasto. El zorro se come al conejo. ¿Quiénes son los consumidores primarios?',/venado.*conejo/)
 caso('¿Y quién es el consumidor secundario?',/^El zorro/,b)
})

test('Ramas hipotéticas se apartan del relato real y las correcciones sustituyen la relación negada',()=>{
 const a=caso('Trigo → ratón → lechuza. ¿Quién es el consumidor secundario?',/^La lechuza/)
 const b=caso('Si el halcón se la come, ¿qué papel tiene el halcón?',/supuesto.*halcón.*consumidor terciario/,a)
 const c=caso('Si el águila caza al halcón, ¿qué papel tiene el águila?',/consumidor cuaternario/,b)
 assert.equal(c.original.original,undefined)
 const d=caso('¿Cuántos niveles hay en la cadena original?',/3 niveles/,c)
 assert.equal(d.original,undefined)
 caso('¿Quién es el consumidor terciario?',/no llega/,d)
 caso('¿Y quién se come al ratón?',/^La lechuza/,a)
 const e=caso('La lechuza no come ratones, sino trigo. ¿Qué nivel tiene la lechuza?',/consumidor primario/,a)
 caso('¿Cuántos niveles hay?',/2 niveles/,e)
})

test('Relaciona cambios en consumidores y recursos con límites explícitos',()=>{
 const a=caso('Hierba → grillo → sapo. ¿Qué papel tiene el sapo?',/secundario/)
 const b=caso('Si se van los sapos, ¿qué sucede con los grillos?',/grillos.*podría aumentar.*disminuye.*tendencia inicial/,a)
 caso('¿Y con la hierba?',/podría disminuir.*indirecto/,b)
 caso('¿Qué pasaría con el grillo si sube la población de sapos?',/podría disminuir.*aumenta/,a)
 caso('Si aumenta la hierba, ¿qué pasa con los sapos?',/podría aumentar.*indirecto/,a)
 caso('Si desaparece el consumidor secundario, ¿qué sucede con el primario?',/grillos.*podría aumentar/,a)
 caso('Si desaparecen los sapos, ¿cuántos grillos habrá?',/no puedo estimar/,a)
})

test('Transforma la distancia al productor en pasos para el cálculo de energía de 59',()=>{
 const a=caso('Planta → pulgón → mariquita → gorrión. ¿Qué nivel tiene el gorrión?',/nivel trófico 4/)
 const b=caso('Si el productor recibe 64000 J y se transfiere 25 % por nivel, ¿cuánto llega al gorrión?',/Llegan 1000 J.*3 transferencias/,a)
 const c=caso('¿Y si pasa el 50 %?',/Llegan 8000 J/,b)
 const d=caso('¿Y con 1200 J?',/Llegan 150 J/,c)
 caso('¿Cuánta energía llega a la mariquita?',/Llegan 300 J/,d)
 caso('¿Qué pasa con la energía si se transfiere el 150 %?',/entre 0 % y 100 %/,a)
 caso('¿Cuánta energía llega al pulgón si el productor dispone de 800 J?',/qué porcentaje/,a)
})

test('Un ciclo, una ambigüedad o la falta de fuente no justifican un nivel inventado',()=>{
 caso('Zorro → ratón → zorro. ¿Quién es el consumidor secundario?',/ciclo/)
 caso('Zorro → garza. ¿Qué nivel trófico tiene la garza?',/Falta la base/)
 caso('En una red trófica la liebre es productora y la liebre come hierba. ¿Qué papel tiene la liebre?',/dos papeles/)
 const a=caso('Mora → gato. ¿Qué papel trófico tiene el gato?',/Falta la base/)
 caso('¿Qué come el gato?',/^La mora/,a)
 const b=caso('En otra cadena, alga → pez → foca. ¿Quién es el consumidor secundario?',/^La foca/,a)
 assert.equal(b.nombres.some(([id])=>id==='gato'),false)
})

test('El subgrupo se interpreta respecto del total y no como variación entre dos recuentos',()=>{
 const a=caso('De los 54 árboles del jardín, 9 eran pinos. ¿Qué porcentaje eran pinos?',/16\.66666667 %/)
 const b=caso('¿Y si son 27 pinos?',/50 %/,a)
 const c=caso('¿Y si el total es de 108 árboles?',/25 %/,b)
 caso('¿Qué porcentaje representa el resto?',/81 de 108.*75 %/,c)
 caso('¿Y si son 115 pinos?',/entre cero y el total/,c)
 caso('7 de las 35 aves son patos. ¿Qué porcentaje son patos?',/20 %/)
 caso('¿Qué porcentaje representan 8 truchas de un total de 40 peces?',/20 %/)
 assert.equal(redes60('¿Son los 108 árboles frutales?',c),null)
})

test('Pregunta por métricas nuevas conservando la muestra de ecología',()=>{
 const a=caso('Calcula la riqueza de especies con [5,5,0].',/2 especies/)
 const b=caso('¿Y Shannon?',/0\.6931472/,a)
 const c=caso('¿Y la dominancia de Simpson?',/0\.5/,b)
 caso('¿Y la equidad de Pielou?',/Pielou J = 1/,c)
 assert.equal(redes60('¿Qué riqueza personal tengo?',c),null)
})

test('Usa pistas para distinguir secuencias del desarrollo y la llegada de polen',()=>{
 const a=caso('Una larva pasa por una pupa y de ella sale un escarabajo. ¿Cómo se llama este cambio?',/metamorfosis completa/)
 const b=caso('¿Qué etapa sigue a la larva?',/fase de pupa/,a)
 caso('¿Y cuál sigue?',/fase de adulto/,b)
 caso('¿Cómo se denomina el desarrollo de una ninfa que pasa a adulta sin una pupa?',/metamorfosis incompleta/)
 const c=caso('El viento transporta polen hasta el estigma de una flor. ¿Qué proceso ocurrió?',/polinización/)
 caso('¿Eso garantiza semillas?',/fecundación.*no garantiza/,c)
 caso('El polen no llega al estigma de la flor. ¿Hubo polinización?',/no puedo afirmar/)
})

test('No intercepta otros temas ni órdenes, con o sin estado previo',()=>{
 const a=caso('Maíz → grillo → sapo. ¿Quién ocupa el primer nivel?',/^El maíz/)
 for(const q of [null,1,{},'','/salir','/nuevo','t'.repeat(1800),'\u0000','¿Cuántos kilos hay en una tonelada?',
  'Conjuga «comer» en presente.', '¿Qué es un nivel trófico?', 'Traduce la frase pasto → liebre → león.',
  '¿Quién es el productor de la película?', '¿Qué nivel de batería tengo?', 'Escribe un cuento sobre una rana.',
  '¿Qué significa la metamorfosis en Kafka?', 'La abuela come sopa y el niño come pan. ¿Qué come la abuela?',
  '¿Cuál es el porcentaje de descuento sobre una compra de 560 pesos?', 'Enseña a calcular dos más dos.']){
   assert.equal(redes60(q),null,String(q))
   assert.equal(redes60(q,a),null,String(q))
 }
})

test('Transfiere las relaciones a 500 redes lineales generadas sin nombres registrados',()=>{
 // Las plantillas son conocidas. Varían identidades, tamaño, orden de las
 // frases, dirección sintáctica y nivel que se vuelve a preguntar.
 let semilla=88775
 const sorteo=k=>{
  semilla=(Math.imul(1664525,semilla)+1013904223)>>>0
  return Math.floor(semilla/4294967296*k)
 }
 const consonantes='bdgfhjklmnopqrvwxz',vocales='aeiou'
 function nombre(){
  let s=''
  for(let j=0;j<4;j++)s+=consonantes[sorteo(consonantes.length)]+vocales[sorteo(5)]
  return s
 }
 for(let j=0;j<500;j++){
  const n=3+sorteo(6),nombres=Array.from({length:n},nombre)
  assert.equal(new Set(nombres).size,n)
  const enlaces=[]
  for(let i=0;i<n-1;i++){
   const a=nombres[i],b=nombres[i+1]
   enlaces.push([a+' alimenta a '+b,b+' se alimenta de '+a,a+' es consumido por '+b,b+' come '+a,
    a+' sirve de alimento a '+b,b+' se come al '+a,b+' devora a '+a,a+' es presa de '+b][sorteo(8)])
  }
  const hechos=enlaces.map(x=>[sorteo(99999),x]).sort(([a],[b])=>a-b).map(x=>x[1]).join('. ')
  const q='En un bosque, '+nombres[0]+' es productor. '+hechos+'. ¿Quién es el consumidor secundario?'
  const x=caso(q,new RegExp('^(?:El|La) '+nombres[2]+' '))
  assert.equal(x.foco,nombres[2])
  const i=sorteo(n)
  const y=caso('¿Qué organismo ocupa el nivel '+(i+1)+'?',new RegExp('^(?:El|La) '+nombres[i]+' '),x)
  assert.equal(y.foco,nombres[i])
 }
})
test('Verificar una afirmación no agrega datos a la red',()=>{
 const a=caso('El conejo come pasto.',/pasto → conejo/)
 const b=caso('El zorro se come al conejo.',/conejo → zorro/,a)
 const c=caso('¿El conejo come al zorro?',/sentido opuesto/,b)
 const d=caso('¿El zorro consume pasto?',/No tengo registrado/,c)
 const e=caso('¿El zorro se come al conejo?',/^Sí/,d)
 assert.deepEqual(b.enlaces,e.enlaces)
 caso('¿Quién es el productor?',/^El pasto/,e)
 caso('¿Qué comen los conejos?',/^El pasto/,e)
 caso('¿Qué comen los zorros?',/^El conejo/,e)
 caso('¿Cuál es el último eslabón?',/^El zorro/,e)
})
test('Encuentra relaciones indirectas y recursos comunes por caminos distintos',()=>{
 const a=caso('En una red, el trigo alimenta al conejo y al ratón. El lince come conejos y la víbora come ratones. ¿Quiénes son los consumidores primarios?',/conejo.*ratón/)
 caso('¿Cómo se relaciona el trigo con el lince?',/indirecta.*del trigo al lince a través del conejo/,a)
 caso('¿Qué relación hay entre el conejo y el ratón?',/Comparten alimento.*trigo/,a)
 caso('¿Y entre la víbora y el lince?',/fuente común indirecta.*trigo → ratón → víbora.*trigo → conejo → lince/,a)
 caso('¿Qué enlace hay entre el ratón y la víbora?',/directo.*víbora.*ratones/,a)
 caso('¿El lince y el conejo comparten alimento?',/No hay un alimento en común/,a)
})
test('El signo de una hipótesis respeta la diferencia entre consumo de plantas y depredación',()=>{
 const a=caso('Alga → kril → ballena. Si disminuyen las ballenas, ¿qué pasaría con el kril?',/podría aumentar.*menor depredación/)
 const r=redes60('Si disminuye el kril, ¿qué pasa con las algas?',a)
 assert.match(r.texto,/podría aumentar.*presión de consumo/)
 assert.doesNotMatch(r.texto,/depredación/)
})
test('Conserva nombres y cantidades cuando cambia la pregunta sobre una muestra',()=>{
 const a=caso('En un bosque hay 4 pinos y 6 robles. ¿Cuál es la riqueza de especies?',/2 especies/)
 const b=caso('¿Qué porcentaje son pinos?',/pino 40 %/,a)
 const c=caso('¿Y cuáles son más abundantes?',/Mayor abundancia en roble/,b)
 caso('¿Cuál es el índice de Shannon?',/0\.6730117/,c)
 assert.equal(redes60('¿Cuál es el porcentaje de abedules?',a),null)
})
test('Se puede completar la tasa y después salir del problema de energía',()=>{
 const a=caso('Maíz → ratón → búho. ¿Cuál es el nivel del búho?',/nivel trófico 3/)
 const b=caso('¿Cuánta energía llega al búho si el productor dispone de 800 J?',/qué porcentaje/,a)
 const c=caso('10 %',/Llegan 8 J/,b)
 caso('¿Y al ratón?',/Llegan 80 J/,c)
 for(const q of ['¿Cuál es la energía cinética de una masa de 5 kg a 4 m/s?', '¿Qué porcentaje es 10 de 100?',
  '¿Cuál es el precio con un descuento de 20 %?', '¿Cuánto es 25 % de 200?', '¿Qué es la energía potencial?'])assert.equal(redes60(q,c),null,q)
})

test('Relaciona papeles sin confundir quién come con a quién se come',()=>{
 const a=caso('Lechuga → oruga → gorrión → águila. ¿Quién es el productor?',/^La lechuga/)
 caso('¿Qué organismo se alimenta del productor?',/^La oruga/,a)
 caso('¿Quién se come al consumidor primario?',/^El gorrión/,a)
 caso('¿Qué come el consumidor terciario?',/^El gorrión/,a)
 caso('¿Quién produce su propio alimento?',/^La lechuga/,a)
 caso('¿Qué papel cumplen la oruga y el gorrión?',/oruga.*primario.*gorrión.*secundario/,a)
 caso('¿Qué organismos son consumidores?',/primario · oruga[\s\S]*terciario · águila/,a)
 caso('¿Quién hace la fotosíntesis?',/lechuga.*luz/,a)
})

test('Una base no identifica por sí sola la fuente de energía',()=>{
 const a=caso('El linzo es productor. El daso come linzo. ¿Quién es el consumidor primario?',/^El daso/)
 const b=caso('¿Quién hace la fotosíntesis?',/no basta/,a)
 const c=caso('El linzo realiza la fotosíntesis.',/linzo → daso/,b)
 caso('¿Quién hace la fotosíntesis?',/^El linzo/,c)
})

test('Reconoce un productor identificado por el complemento de planta o árbol',()=>{
 const casos=[
  ['La planta de tomate alimenta a un pulgón. La mariquita se alimenta del pulgón.',/planta de tomate/,/mariquita/],
  ['Un ratón come las plantas de avena y una lechuza se lo come.',/planta de avena/,/lechuza/],
  ['Árbol de mango → oruga → gorrión.',/árbol de mango/,/gorrión/]
 ]
 for(const [q,origen,final] of casos){
  const a=caso(q+' ¿Quién ocupa el tercer nivel trófico?',final)
  const b=caso('¿Y quién es el productor?',origen,a)
  assert.equal(b.grado,0)
  assert.ok(b.etiquetas.includes('cadena alimentaria')&&b.etiquetas.includes('red trófica'))
 }
})

test('Recibe enlaces adicionales en oraciones de relativo y con el alimento antepuesto',()=>{
 const a=caso('En el lago, el kril come algas. ¿Qué papel trófico ocupa el kril?',/consumidor primario/)
 const b=caso('Después aparece un pez que se alimenta del kril.',/alga → kril → pez/,a)
 const c=caso('Al pez se lo come una garza.',/kril → pez → garza/,b)
 caso('¿Quién es ahora el consumidor terciario?',/^La garza/,c)
 const d=caso('En la misma red también hay una nutria que come peces.',/pez → nutria/,c)
 caso('¿Quiénes consumen al pez?',/garza.*nutria/,d)
})

test('Una edición por nombre o por papel conserva los dos lados de cada enlace',()=>{
 const a=caso('En la red, la planta de brócoli alimenta a un insecto. Un sapo come insectos. ¿Quién es el consumidor secundario?',/^El sapo/)
 const b=caso('Me equivoqué. En vez del insecto va un caracol. ¿Qué ocupa el segundo nivel?',/^El caracol/,a)
 assert.ok(!b.enlaces.flat().includes('insecto'))
 caso('¿Qué come el sapo?',/^El caracol/,b)
 caso('¿De qué se alimenta el caracol?',/planta de brócoli/,b)
 const c=caso('Reemplaza el segundo eslabón por una oruga.',/brócoli → oruga → sapo/,b)
 const d=caso('No era el sapo, sino un gorrión.',/oruga → gorrión/,c)
 const e=caso('Sustituye la planta de brócoli por la planta de tomate.',/tomate → oruga → gorrión/,d)
 caso('¿Cuál es el productor?',/planta de tomate/,e)
 const f=caso('El grillo sustituye a la oruga.',/tomate → grillo → gorrión/,e)
 caso('¿Qué comen los gorriones?',/^El grillo/,f)
})

test('Evita fusionar dos organismos o tomar una pregunta como una corrección',()=>{
 const a=caso('Maíz → ratón → lechuza. ¿Cuál es el consumidor secundario?',/lechuza/)
 const b=caso('¿Un conejo sustituye al ratón?',/Hasta ahora aparece el ratón/,a)
 const c=caso('Cambia el ratón por la lechuza.',/ya aparece/,b)
 assert.deepEqual(a.enlaces,c.enlaces)
 const d=caso('También hay un lince que consume ratones.',/ratón → lince/,c)
 const e=caso('Cambia el consumidor secundario por un halcón.',/No hay un único/,d)
 assert.deepEqual(d.enlaces,e.enlaces)
 caso('¿Quién se come al ratón?',/lechuza.*lince/,e)
})

test('Retoma los vecinos del grafo inicial después de una sustitución imaginada',()=>{
 const a=caso('En un ecosistema, luma → oruga → gorrión. ¿Cuál es el consumidor primario?',/Falta la base/)
 const b=caso('Es una planta.',/Retomo.*oruga/,a)
 const c=caso('Si cambio el consumidor primario por un grillo, ¿qué se come el gorrión?',/grillo/,b)
 const d=caso('¿Y originalmente?',/^La oruga/,c)
 assert.deepEqual(b.enlaces,d.enlaces)
 assert.equal(d.original,undefined)
})

test('La identidad de un pronombre dudoso se aprende al aclararlo y se retoma el nivel pendiente',()=>{
 const a=caso('Un ratón come maíz y el halcón se lo come. ¿Qué organismo está en el tercer nivel trófico?',/ratón o el maíz.*«lo»/)
 assert.equal(a.enlaces.length,1)
 const b=caso('Me refería al ratón.',/Retomo.*halcón.*maíz → ratón → halcón/,a)
 assert.equal(b.enlaces.length,2)
 caso('¿Qué consume el halcón?',/^El ratón/,b)
 const c=caso('Al maíz.',/no llega/,a)
 caso('¿Qué consume el halcón?',/^El maíz/,c)
})
