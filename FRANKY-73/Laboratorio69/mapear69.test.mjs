import test from 'node:test'
import assert from 'node:assert/strict'
import {crearMapa69} from '../codigo37/app/mapear69.mjs'

const chat=(...q)=>{const m=crearMapa69();return q.map(x=>m.turno(x)).at(-1)}
const base=[
 ['red',[
  (a,b)=>'En un parque hay '+a+' conectadas por '+b,
  (a,b)=>'Los '+b+' unen las '+a,
  (a,b)=>'En una fábrica, las '+a+' se comunican mediante los '+b,
  (a,b)=>'Las '+a+' están vinculadas entre sí a través de '+b,
  (a,b)=>'Las '+a+' se enlazan por '+b,
  (a,b)=>'En otro mundo, las '+a+' están unidas con '+b,
  (a,b)=>'Un sistema tiene '+a+' ligadas por medio de '+b
 ]],
 ['reserva',[
  (a,b)=>'La '+a+' guarda '+b+' para más tarde',
  (a,b)=>'El '+a+' almacena '+b+' que se usan después',
  (a,b)=>'En un taller, una '+a+' acumula '+b,
  (a,b)=>'La '+a+' sirve para almacenar '+b,
  (a,b)=>'Un '+a+' conserva '+b+' y luego se vacía',
  (a,b)=>'La '+a+' contiene '+b
 ]],
 ['coordinacion',[
  (a,b,c)=>'Un '+a+' indica qué '+b+' pueden '+c,
  (a,b,c)=>'En un taller, el '+a+' indica a los '+b+' cuándo '+c,
  (a,b,c)=>'La '+a+' avisa a los '+b+' para que puedan '+c,
  (a,b,c)=>'Durante un partido, un '+a+' señala qué '+b+' deben '+c,
  (a,b,c)=>'La '+a+' marca cuándo los '+b+' deben '+c,
  (a,b,c)=>'La '+a+' da una señal para que los '+b+' puedan '+c
 ]],
 ['orientacion',[
  (a,b)=>'Un '+a+' me permite encontrar '+b+' sin revisar todo',
  (a,b)=>'Una '+a+' sirve para localizar '+b,
  (a,b)=>'En la sierra, un '+a+' permite ubicar '+b,
  (a,b)=>'Una '+a+' nos ayuda a encontrar '+b,
  (a,b)=>'Un '+a+' facilita buscar '+b,
  (a,b)=>'Un '+a+' localiza '+b
 ]],
 ['filtro',[
  (a,b,c)=>'Un '+a+' deja pasar '+b+' y retiene '+c,
  (a,b,c)=>'Una '+a+' acepta '+b+' pero rechaza '+c,
  (a,b,c)=>'Un '+a+' bloquea '+c+' y deja pasar '+b,
  (a,b,c)=>'Una '+a+' descarta '+c+' pero admite '+b,
  (a,b,c)=>'En un taller, un '+a+' permite el paso de '+b+' y aparta '+c,
  (a,b,c)=>'El '+a+' atrapa '+c+' y permite pasar '+b
 ]],
 ['medicion',[(a,b)=>'El '+a+' mide '+b,(a,b)=>'La '+a+' permite cuantificar '+b]],
 ['transporte',[(a,b)=>'El '+a+' transporta '+b,(a,b)=>'La '+a+' traslada '+b]],
 ['proteccion',[(a,b)=>'El '+a+' protege '+b,(a,b)=>'La '+a+' cubre '+b]]
]
const preguntas=[
 '¿Qué función comparten?',
 '¿Qué tienen en común?',
 '¿En qué se parecen ambos?',
 '¿Qué principio se repite?',
 '¿Qué papel juega cada uno?',
 'Compara los dos casos.',
 '¿Cuál es la analogía?',
 '¿Cómo se relacionan?',
 '¿Qué se mantiene en las dos situaciones?',
 '¿Cuál es el patrón común?'
]
const serie=(i,j,p)=>{
 const partes=['mu','ke','lo','pa','si','ta','vu','go','lu','fe','ri','ve','vi','ka','da','se']
 let x=partes[(i*13+j*7)%16]+partes[(j*5+p*3)%16]+partes[(p+i*5)%16]
 return ['xa'+x+'s','bu'+x+'s','ca'+x+'s','de'+x+'s','fi'+x+'s','nu'+x+'s']
}
test('Variación exhaustiva de construcciones, papeles, nombres, separación entre turnos y formas de preguntar',()=>{
 let aciertos=0,total=0
 const errores=[]
 for(const [tipo,verbos] of base){
  for(const [i,f] of verbos.entries())for(const [j,g] of verbos.entries())for(const [p,q] of preguntas.entries()){
   let [a,b,c,d,e,h]=serie(i,j,p)
   if(tipo==='coordinacion')[c,h]=['cantar','pintar']
   const ladoA=f(a,b,c)+'.',ladoB=g(d,e,h)+'.'
   const partes=[[ladoA+' '+ladoB+' '+q],[ladoA,ladoB+' '+q],[ladoA,ladoB,q],[ladoA+' '+ladoB,q]][(i+j+p)%4]
   const z=chat(...partes)
   const pares=[[a,d],[b,e]]
   if(f.length===3)pares.push([c,h])
   total++
   if(z?.patron===tipo&&pares.every(([x,y])=>z.texto.includes(x+' → '+y)))aciertos++
   else errores.push({tipo,partes,resultado:z?.texto})
  }
 }
 if(errores.length){
  const v=Object.fromEntries(base.map(([t])=>[t,errores.filter(e=>e.tipo===t).length]))
  console.log(v)
  for(const [t] of base)console.log(errores.find(e=>e.tipo===t))
 }
 console.log('Mapa de roles',aciertos,'de',total)
 assert.equal(aciertos,total)
})


const lados=base.map(([tipo,formas])=>{
 const f=formas[0]
 return [tipo,f('turmas','serlas',tipo==='coordinacion'?'saltar':'vales')+'.',f('bercas','vianas',tipo==='coordinacion'?'dormir':'fichas')+'.']
})
test('Comparación sin antecedente, funciones incompatibles, preguntas ajenas y cambio de tema',()=>{
 const errores=[]
 let total=0
 function verificar(partes,esperado=null){
  const y=chat(...partes)
  total++
  if(esperado===null?y!==null:y?.patron!==esperado)errores.push({partes,y})
 }
 for(const [tipo,a,b] of lados){
  for(const [tipo2,,c] of lados)if(tipo!==tipo2)verificar([a,c,'¿En qué se parecen ambos casos?'],'sin correspondencia')
  for(const q of preguntas){
   verificar([b,q])
   verificar([a,'/nuevo',b,q])
   verificar([a,'/pausa',b,q])
   verificar([a,'Cambiemos de tema.',b,q])
   verificar([a,'Solo escucha.',b,q])
  }
  for(const q of [
   '¿Qué función comparten el coche y el avión?', '¿En qué se parecen dos planetas?', '¿En qué se parece la cúpula a la luna?',
   '¿Qué función comparten un gorro y un guante?', '¿Qué mide la velocidad?', '¿Dónde está el lago?',
   '¿Qué tienen en común una nube y una roca?', '¿En qué se parecen los músicos y el hielo?', 'La pelota es blanca.',
   '¿Qué diferencia hay entre una ficha y un barco?', '¿Qué significa la palabra pelota?', '¿Cuántos cubos quedan?',
   'No compares estos ejemplos.', '¿Quién es tu capitán?', '¿Qué tiempo hace?', '¿Qué representa un semáforo en el manual?',
   '¿En qué se parece esa pasta a un sobre?', '¿Qué comparten la Luna y Marte?', 'Dibuja un cuadro.',
   '¿Cuántas letras tienen en común?', '¿Qué es un mapa?', '¿Quién eres?', '¿Cómo se relacionan los átomos?',
   '¿Un pincel y una canción se parecen?', '¿Qué relación hay entre un reloj y un termómetro?',
   '¿En qué se parece un perro a un gato?', '¿Qué principio se repite en la historia de Galileo?',
   '¿Qué comparten dos primos?', '¿Qué relación tiene la red con el ordenador?', '¿En qué se parecen un gato y un perro?',
   '¿Hay algo en común entre la vida y un viaje?'
  ])verificar([a,b,q])
 }
 console.log('Controles negativos',total-errores.length,'de',total)
 if(errores.length)console.log([...new Set(errores.map(e=>e.partes.at(-1)))])
 assert.equal(errores.length,0)
})
test('Los hechos del relato mandan sobre el sentido típico de la palabra. Un término nuevo cambia el recurso en la respuesta',()=>{
 for(const [recurso,objetivo,esperado] of [
  ['pegatinas','batería de una lámpara','energía'], ['plumas','embalse','agua'],
  ['canicas','biblioteca','libros'], ['tornillos','granero','grano'],['cascabeles','memoria USB','datos']
 ]){
  const inicial='Un tanque guarda '+recurso+' para después.'
  const q='¿En qué se parece a una '+objetivo+'?'
  const r=chat(inicial,q)
  assert.ok(r?.texto.includes(recurso+' → '+esperado))
  assert.match(r.fuente,/relato.*Uso habitual/)
  assert.equal(chat(q),null)
  const cambio=chat(inicial,'Corrijo, un tanque guarda sellos.',q)
  assert.ok(cambio?.texto.includes('sellos → '+esperado)&&!cambio.texto.includes(recurso))
 }
 for(const destino of ['batería de cocina','batería de preguntas','batería de pruebas','batería musical','pila de papeles','plano inclinado','plano cartesiano','índice bursátil','índice de precios','piedra del río'])
  assert.equal(chat('Un tanque guarda agua.','¿Qué tiene en común con un '+destino+'?'),null)
})
test('La inversión del orden cambia la correspondencia y no arrastra los papeles del antecedente equivocado',()=>{
 const a='La barcaza acepta las flores y rechaza las piedras.'
 const m=crearMapa69()
 assert.equal(m.turno(a),null)
 assert.equal(m.turno('Va.'),null)
 const r=m.turno('¿En qué se parece a un portal que descarta el humo y admite el aire?')
 assert.ok(r.texto.includes('las flores → el aire')&&r.texto.includes('las piedras → el humo'))
 assert.match(m.turno('¿A qué corresponde el humo?').texto,/el humo.*las piedras/)
 assert.match(m.turno('¿Por qué?').texto,/flores.*piedras.*aire.*humo/)
 assert.match(m.turno('¿Dónde falla la analogía?').texto,/criterio/)
 assert.match(m.turno('¿Y si pasa todo?').texto,/cambio.*criterio/)
 assert.equal(m.turno('¿Y qué tienen en común?'),null)
 const g=chat(a,'¿En qué se parece a un portal que descarta el aire y admite el humo?')
 assert.ok(g.texto.includes('las flores → el humo')&&g.texto.includes('las piedras → el aire'))
})
test('Contraejemplos por familia y recuperación de límites',()=>{
 const retos=['¿Y si funciona en un solo sentido?', '¿Y si se pierde todo?', '¿Y si nadie lo percibe?', '¿Y si las indicaciones están desactualizadas?', '¿Y si todo pasa?', '¿Y si solo detecta?', '¿Y si no llega?', '¿Y si no protege?']
 for(const [i,[tipo,a,b]] of lados.entries()){
  const m=crearMapa69()
  m.turno(a);m.turno(b)
  const x=m.turno('¿Qué tienen en común?')
  assert.equal(x.patron,tipo)
  assert.equal(m.turno('Dame un contraejemplo.').texto,x.limite)
  const y=m.turno(retos[i])
  assert.ok(y?.texto.includes(x.limite),retos[i])
  assert.equal(m.turno('¿Por qué?'),null)
 }
})


test('Reconoce nodos explícitos y referentes elípticos aunque el sujeto sea una conexión',()=>{
 const ladosA=[
  ['En una isla los faros son puntos y las rutas los conectan.','faros','rutas'],
  ['En una constelación las estrellas son los nodos y los láseres las unen entre sí.','estrellas','láseres'],
  ['Las calles son las aristas que unen los cruces.','cruces','calles'],
  ['En una red las estaciones representan los puntos y los pasajes son las conexiones.','estaciones','pasajes']
 ]
 const ladosB=[
  ['En una biblioteca digital, las páginas están conectadas por enlaces.','páginas','enlaces'],
  ['Los hilos unen las perlas.','perlas','hilos'],
  ['Las habitaciones son puntos y los pasillos las comunican.','habitaciones','pasillos']
 ]
 let total=0
 for(const [a,p,l] of ladosA)for(const [b,q,r] of ladosB){
  const y=chat(a,b+' ¿Qué corresponde a qué?')
  assert.equal(y?.patron,'red')
  assert.ok(y.texto.includes(p+' → '+q)&&y.texto.includes(l+' → '+r),y.texto)
  const z=chat(b,a+' ¿Qué corresponde a qué?')
  assert.ok(z.texto.includes(q+' → '+p)&&z.texto.includes(r+' → '+l),z.texto)
  total+=2
 }
 console.log('Nodos en ambas direcciones',total)
})
test('Al cambiar solo una relación de origen la respuesta invierte los papeles homólogos',()=>{
 const m=crearMapa69()
 const base='Los gondos unen las rimas.'
 m.turno(base)
 const destino='En un pueblo hay plazas conectadas por avenidas. ¿Qué corresponde a qué?'
 const y=m.turno(destino)
 assert.match(y.texto,/rimas → plazas.*\n.*gondos → avenidas/)
 assert.match(m.turno('¿A qué corresponde una plaza?').texto,/plazas.*rimas/)
 m.borrar()
 m.turno('Las rimas unen los gondos.')
 const z=m.turno(destino)
 assert.match(z.texto,/gondos → plazas.*\n.*rimas → avenidas/)
 m.borrar()
 assert.equal(m.turno(destino),null)
})

test('El intercambio de nombres o la ausencia de la convención inicial deben cambiar la asignación',()=>{
 const casos=[
  [(x,y)=>'Al emisor se llama '+x+' y al receptor se llama '+y,'La bocina emite la señal y los jueces la reciben','bocina','jueces'],
  [(x,y)=>'En casa, quien recibe el mensaje se llama '+y+' y quien lo emite se llama '+x,'La agente envía el mensaje a los clientes','agente','clientes'],
  [(x,y)=>'En un cuento llamamos '+x+' a cada árbol y '+y+' a cada cuerda que conecta dos árboles','Pasa esa idea a una red de plazas unidas por calles','plazas','calles'],
  [(x,y)=>'Llamamos '+y+' a cada río que une dos pueblos y '+x+' a cada pueblo','Los caminos unen las casas','casas','caminos'],
  [(x,y)=>'El nodo se llama '+x+' y la arista se llama '+y,'Las costas están conectadas mediante barcos','costas','barcos'],
  [(x,y)=>'Llamamos '+x+' al recipiente y '+y+' al contenido','El depósito almacena zumo','depósito','zumo'],
  [(x,y)=>'El vehículo se llama '+x+' y la carga se llama '+y,'La barca transporta carbón','barca','carbón']
 ]
 const fallos={}
 let total=0,bien=0
 for(const [i,[nombres,relato,a,b]] of casos.entries())for(const x of ['lapi','verom','claspo','yuca','repa'])for(const y of ['dilo','sumo','coco','permo','talpo'])for(const invertir of [false,true])for(const orden of [true,false]){
  const pregunta=relato+'. ¿Qué sería un '+(orden?x:y)+' y qué sería un '+(orden?y:x)+'?'
  const r=chat((invertir?nombres(y,x):nombres(x,y))+'.',pregunta)
  const c=chat(pregunta)
  total++
  if(r?.texto.includes('«'+x+'» corresponde a «'+(invertir?b:a)+'»')&&r?.texto.includes('«'+y+'» corresponde a «'+(invertir?a:b)+'»')&&c?.duda&&c.texto.includes(x)&&c.texto.includes(y))bien++
  else fallos[i]??=r?.texto||'sin resultado'
 }
 console.log('Papeles renombrados con control sin antecedente',bien,total)
 if(total!==bien)console.log(fallos)
 assert.equal(bien,total)
})
