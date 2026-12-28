import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearAbstraccion67,resumenAbstraccion67} from '../codigo37/app/abstraer67.mjs'

test('Una estructura de llegadas se reconoce y se cambia de objeto y de unidad de tiempo',()=>{
 const {turno}=crearAbstraccion67()
 assert.match(turno('En un muelle llegan 14 barcos por hora y despachan 8. ¿Qué patrón ves?'),/6 barcos/)
 const r=turno('Aplica eso a un servidor que recibe 28 solicitudes por minuto y resuelve 13.')
 assert.match(r,/14 barcos por hora → 28 solicitudes por minuto/)
 assert.match(r,/15 solicitudes/)
 assert.match(turno('¿Y en 4 minutos?'),/60 solicitudes/)
 assert.match(turno('¿Cómo lo comprobaste?'),/60 \+ 52 = 112/)
 assert.match(turno('¿Dónde se rompe esa comparación?'),/intervalo/)
 assert.match(turno('¿Y en 2 horas?'),/mismo intervalo/)
 assert.match(turno('¿Y en 2 minutos?'),/30 solicitudes/)
})
test('Ejemplos de la ayuda, uso por voz y cierre de contexto',()=>{
 const {turno,borrar}=crearAbstraccion67()
 for(const q of resumenAbstraccion67().split('\n'))assert.ok(turno(q),q)
 assert.match(turno('¿Dónde se rompe esa comparación?'),/biológico/)
 borrar()
 assert.equal(turno('¿Cómo lo comprobaste?'),null)
 assert.equal(turno('El archivo pesa 18 bytes.'),null)
 assert.equal(turno('¿Cómo se llama el capitán?'),null)
 assert.equal(turno('En un puerto llegan 27 naves por hora y salen 13.'),null)
 assert.match(turno('Transfiere el patrón al mercado, llegan 60 clientes y atienden 31.'),/29 clientes/)
 assert.equal(turno('/nuevo'),null)
 assert.equal(turno('¿Y en 3 horas?'),null)
 assert.match(turno('Aplica ese patrón a una planta.'),/origen/)
})
test('Funciones del lenguaje de un caso inventado y su correspondencia con otros dominios',()=>{
 const {turno}=crearAbstraccion67()
 assert.match(turno('Abstrae. En Muna, Orla deja pasar lúmenes y retiene granos.'),/Orla/)
 const a=turno('Aplica esa analogía al correo electrónico.')
 assert.match(a,/Orla → el filtro de correo/)
 assert.match(a,/lúmenes → los mensajes aceptados/)
 assert.match(a,/granos → los mensajes sospechosos/)
 assert.match(turno('¿Y en el control de acceso?'),/entradas autorizadas/)
 assert.match(turno('¿Y en una batería?'),/no coinciden/i)
 assert.match(turno('Abstrae. Riva transporta mojos de Sera a Locán.'),/Sera a Locán/)
 const b=turno('¿Y en una red informática?')
 assert.match(b,/mojos → los paquetes de datos/)
 assert.match(b,/Sera a Locán → los equipos/)
})
test('Composición conceptual sin memorizar parejas y con límites explícitos',()=>{
 const preguntas=[
  ['¿Qué relación hay entre una semilla y una idea?',/una semilla → una idea/,/germina/],
  ['¿Qué tienen en común una presa y una batería?',/agua → la energía/,/capacidad/],
  ['¿En qué se parecen un termostato y un flotador?',/la temperatura → el nivel/,/retraso/],
  ['¿Cuál es la analogía entre un filtro de café y una membrana celular?',/bebida → ciertas sustancias/,/clasificación/],
  ['Una malla deja pasar agua y retiene arena. ¿Cómo aplicarías eso al correo electrónico?',/agua → los mensajes/,/clasificación/],
  ['¿En qué se parecen las carreteras e internet?',/vehículos → los paquetes/,/rutas/],
  ['Una estrella es como una naranja.',null,null]
 ]
 for(const [q,a,b] of preguntas){
  const {turno}=crearAbstraccion67()
  const r=turno(q)
  if(!a){assert.equal(r,null);continue}
  assert.match(r,a,q)
  assert.match(turno('¿Dónde falla la analogía?'),b,q)
 }
})
test('Una reserva finita, su inversa y una salida que excede la cantidad disponible',()=>{
 const {turno}=crearAbstraccion67()
 const r=turno('En Nara hay 30 fichas, entran 8 y salen 4. Transfiere el patrón a Lumo, donde hay 60 piedras, entran 3 y salen 9.')
 assert.match(r,/Quedan 54 piedras/)
 assert.match(turno('¿Cómo lo comprobaste?'),/63/)
 assert.match(turno('Aplica eso a otra ruta, hay 2 cajas, entran 3 y salen 8.'),/superarían/)
 assert.match(turno('Aplica eso a otra ruta, hay 2 cajas, entran 3 y procesan 8.'),/Quedan 0 cajas/)
 assert.match(turno('Aplica eso a otra ruta, entran 3 cajas y procesan 8.'),/cola vacía/)
})
test('Distingue serie de paralelo, rechaza cambios de unidades y datos no asignables',()=>{
 const {turno}=crearAbstraccion67()
 assert.match(turno('Abstrae. En serie, procesan 20 y 14 cajas por hora.'),/14 cajas por hora/)
 assert.match(turno('Transfiere ese patrón a otra cadena en paralelo con 6 y 7 trabajos por minuto.'),/No puedo aplicar/)
 assert.match(turno('Abstrae el patrón. En serie procesan 5, 7 y 9 tareas por hora.'),/etapa 1/)
 assert.match(turno('¿Y si fueran en paralelo?'),/21 tareas/)
 for(const [q,esperado] of [
  ['Abstrae. Llegan 7 autos por hora y salen 4 por minuto.',/intervalos/],
  ['Abstrae. Llegan 7 autos y salen 4 camiones.',/objetos/],
  ['Abstrae. Entran 7 litros y salen 3 kilos.',/objetos/],
  ['Abstrae. Entran 12 por día y salen 4 por día durante 5 horas.',/tasas/],
  ['Abstrae. Entran 12 pero no salen 4.',/negación/],
  ['Abstrae. Entran 7, llegan 6 y salen 2.',/flujos/],
  ['Abstrae. Entran 1.25 y salen 3.',/enteras/],
  ['Abstrae. Entran 5 y salen -4.',/enteras/],
  ['Abstrae. Entran 5000000 y salen 3.',/millón/]
 ])assert.match(turno(q),esperado,q)
})
test('Razón o producto comprobado por pares, ambigüedad y contradicción',()=>{
 const {turno}=crearAbstraccion67()
 assert.match(turno('En Tava, 2 cajas contienen 10 perlas y 4 cajas contienen 20 perlas. Aplica el mismo patrón a 7 sacos.'),/35 unidades de salida/)
 assert.match(turno('¿Cómo lo verificaste?'),/20 ÷ 4 = 5/)
 assert.match(turno('Abstrae. 2 obreros tardan 8 días y 4 obreros tardan 4 días.'),/inversa/)
 assert.match(turno('¿Y con 8 obreros?'),/2 días/)
 assert.match(turno('Abstrae. Dos ejemplos. 2 nubes dan 4 rayos y 6 nubes dan 9 rayos.'),/contradice/)
 assert.match(turno('Abstrae. 2 conchas dan 5 ópalos.'),/muchas reglas/)
 assert.match(turno('Abstrae. Por cada 2 conchas hay 5 ópalos.'),/5\/2/)
 assert.match(turno('¿Y con 3 peras?'),/15\/2/)
})
test('Prueba metamórfica con tasas únicas, nombres ajenos al corpus, orden invertido y duración',()=>{
 let semilla=67101
 const azar=m=>((semilla=(Math.imul(1664525,semilla)+1013904223)>>>0)%m)
 for(let j=0;j<120;j++){
  const {turno}=crearAbstraccion67()
  const e=20+azar(200),s=2+azar(15),n=2+azar(12)
  const etiqueta='nura'+String.fromCharCode(97+j%25)+String.fromCharCode(97+Math.floor(j/25))+'s'
  const otro='en Mosa salen '+s+' '+etiqueta+' y llegan '+e+' por semana.'
  assert.ok(turno('Abstrae. Llegan 17 barcos por día y salen 11.'))
  const resultado=turno('Transfiere eso a otro dominio, '+otro)
  assert.ok(resultado.includes(' '+(e-s)+' '+etiqueta),resultado)
  const retoma=turno('¿Y en '+n+' semanas?')
  assert.ok(retoma.includes(' '+((e-s)*n)+' '+etiqueta),retoma)
  const espejo=turno('Aplica la misma idea. Llegan '+(e+7)+' '+etiqueta+' por semana y se procesan '+(s+7)+'.')
  assert.ok(espejo.includes(' '+(e-s)+' '+etiqueta),espejo)
 }
})
test('Mantiene la proporcionalidad al cambiar el dominio y la escala',()=>{
 for(let k=2;k<=20;k++)for(let j=1;j<6;j++){
  const {turno}=crearAbstraccion67(),x=3+j
  const r=turno('Abstrae. 2 brotes generan '+(2*k)+' pétalos y '+x+' brotes generan '+(x*k)+' pétalos.')
  assert.match(r,/proporción directa/)
  const nuevo=turno('Ahora aplica el patrón a '+(x+9)+' nidos.')
  assert.ok(nuevo.includes(' '+((x+9)*k)+' unidades de salida'),nuevo)
 }
})
test('Una corrección puntual cambia un solo dato y un nuevo dominio no hereda los caudales',()=>{
 const {turno}=crearAbstraccion67()
 assert.match(turno('Abstrae. Llegan 8 canicas por día y salen 3.'),/5 canicas/)
 assert.match(turno('¿Y si entran 17?'),/14 canicas/)
 assert.match(turno('¿Y en 3 días?'),/42 canicas/)
 assert.match(turno('¿Y si salen 7 por minuto?'),/intervalo/)
 assert.match(turno('Aplica eso a un sitio donde entran 50 mochilas.'),/Falta saber.*procesa/)
 assert.match(turno('En un filtro los granos quedan atrapados y el agua pasa. Aplica eso al correo.'),/los granos → los mensajes sospechosos/)
 assert.match(turno('Abstrae. Un zorno retiene cajas y deja pasar esquís.'),/Lo que pasa · esquís/)
})
test('Infiero el servicio de una segunda operación y compruebo el límite de una cola vacía',()=>{
 for(let i=2;i<=40;i++){
  const {turno}=crearAbstraccion67()
  assert.match(turno('Un muelle entrega 18 bultos por hora y el camión transportador empaca 12. ¿Cuántos se acumulan?'),/6 bultos/)
  const r=turno('Ahora cambia de contexto. En una oficina vacía ingresan '+i+' solicitudes por día y un operador puede atender hasta '+(i+4)+' por día. ¿Cuántas quedan pendientes en 3 días?')
  assert.match(r,/Quedan 0 solicitudes/,r)
  assert.match(r,/No se forma cola/)
  const b=turno('Aplica la misma lógica. El taller empieza vacío, llegan '+(i+8)+' bicicletas por hora y los técnicos terminan '+i+' por hora. ¿Cuántas quedan pendientes tras 5 horas?')
  assert.match(b,/Quedan 40 bicicletas/,b)
 }
})
test('Aprende una relación de escala en palabras y vuelve a calcular el factor local sin trasladar una constante',()=>{
 for(let i=2;i<=20;i++){
  const {turno}=crearAbstraccion67()
  assert.equal(turno('Si duplico las invitaciones, necesito el doble de sobres.'),null)
  const r=turno('Traslada la misma proporción a la fabricación de sillas. Si '+i+' sillas requieren '+(i*4)+' patas, ¿cuántas harían falta para '+(i+5)+' sillas?')
  assert.ok(r.includes(' '+(i+5)*4+' patas'),r)
  assert.equal(turno('Con el doble de obreros, un encargo tarda la mitad de tiempo.'),null)
  const b=turno('Usa la misma proporción. Si 4 máquinas tardan 18 horas, ¿cuánto tardan 6 máquinas?')
  assert.match(b,/12 horas/)
 }
})
test('Si falta una tasa, puede aceptar después el dato que faltaba en el destino',()=>{
 const {turno,borrar}=crearAbstraccion67()
 turno('Abstrae. Entran 44 litros y salen 41 por hora.')
 const r=turno('Traslada el patrón al puerto. Llegan 17 buques por día. Desconozco la capacidad de salida. ¿Cuántos se acumulan en 3 días?')
 assert.match(r,/Falta saber/)
 assert.doesNotMatch(r,/41/)
 assert.match(turno('Salen 8 por hora.'),/mismo intervalo/)
 assert.match(turno('Salen 8 por día.'),/27 buques/)
 borrar()
 assert.equal(turno('Salen 8 por día.'),null)
})
test('Distingue el contenido indicado en el relato del que sugería el nombre del dispositivo',()=>{
 const {turno}=crearAbstraccion67()
 const a=turno('Un colador retiene los pétalos y deja pasar el aceite. ¿En qué se parece a un buscador que separa noticias de anuncios?')
 assert.match(a,/el aceite →/)
 assert.match(a,/los pétalos →/)
 assert.match(a,/tamaño físico/)
 assert.match(a,/clasificación/)
 assert.match(a,/noticias.*anuncios/)
 const b=turno('¿Qué analogía hay entre una cuenta bancaria y un almacén?')
 assert.match(b,/saldo → las existencias/)
 assert.match(b,/los pagos → el despacho/)
 assert.match(b,/los depósitos → la reposición/)
})
test('Una observación inconsistente o una tasa ambigua no se convierten en ejemplo',()=>{
 const {turno}=crearAbstraccion67()
 assert.match(turno('Abstrae. Llegan 19 llamadas por hora y responden 8. Se acumulan 21 por hora.'),/Falta|asignar|no coincide/)
 assert.match(turno('Abstrae. Llegan 19 llamadas por hora y atienden 8. Se acumulan 21 por hora.'),/no coincide/)
 assert.match(turno('Abstrae. Entran 21 cartas por día y salen 9 cada hora.'),/intervalos/)
})
test('Puntos y rutas se descubren por las relaciones descritas, incluso con sustantivos nuevos',()=>{
 const {turno}=crearAbstraccion67()
 for(const [origen,destino,nodos,enlaces] of [
  ['En Loria hay islas unidas por ferris','En Doria hay luceros conectados por hilos','islas → luceros','ferris → hilos'],
  ['Los puentes unen las aldeas','Los túneles comunican las cuevas','aldeas → cuevas','puentes → túneles'],
  ['Las lumas están enlazadas mediante plumas','Los toros se conectan por ramas','lumas → toros','plumas → ramas']
 ]){
  const q=origen+'. '+destino+'.'
  const a=turno(q+' ¿Qué son los nodos y las conexiones?')
  assert.ok(a.includes(nodos)&&a.includes(enlaces),a)
  turno('/nuevo')
  assert.equal(turno(q),null)
  const b=turno('¿Qué tienen en común los dos casos?')
  assert.ok(b.includes(nodos)&&b.includes(enlaces),b)
  turno('/nuevo')
  assert.equal(turno('¿Qué tienen en común los dos casos?'),null)
 }
})
test('Señales con personas y dispositivos sin suponer identidad entre los objetos',()=>{
 const {turno}=crearAbstraccion67()
 const t='Un faro indica qué barcos pueden avanzar. Una silbata da señales para que cada corredor salga cuando corresponde.'
 assert.equal(turno(t),null)
 const r=turno('¿Qué tienen en común el faro y la silbata?')
 assert.match(r,/faro → silbata/)
 assert.match(r,/barcos → corredor/)
 assert.match(r,/avanzar → salir/)
 assert.match(turno('¿Dónde falla la analogía?'),/tipo de señal/)
})
test('La etapa más lenta se desplaza con las capacidades, aunque cambien los nombres',()=>{
 for(let j=2;j<40;j++){
  const {turno}=crearAbstraccion67()
  turno('En una cadena hay dos fases en serie. La mezcla consigue 51 lotes por turno y la cocción permite 40.')
  const r=turno('Hay dos etapas sucesivas. La llenadora admite '+j+' jarras por turno y la selladora solo admite '+(42-j)+'. ¿Qué etapa limita el ritmo?')
  const k=Math.min(j,42-j)
  assert.ok(r.includes(' '+k+' jarras por turno'),r)
  if(j===21)assert.match(r,/etapas 1 y 2/)
  else assert.ok(r.includes(j<21?'«llenadora»':'«selladora»'),r)
 }
})
test('Cambio de variable conocida, conservación de la unidad compuesta y rechazo de escalas mezcladas',()=>{
 for(let j=2;j<30;j++){
  const {turno}=crearAbstraccion67()
  turno('En la escuela se usa la misma cantidad por grupo.')
  const r=turno('Aplica esa relación al sendero. Con 5 bidones limpio 40 metros cuadrados. ¿Qué hace falta para '+(8*j)+' metros cuadrados?')
  assert.ok(r.includes(' '+j+' bidones'),r)
  assert.match(r,/8 metros cuadrados por bidón|8 metros cuadrados por bidon/)
  const otro=turno('Aplica la misma razón a la tienda. Con 5 sacos cubro 80 metros cuadrados. ¿Y para 64 metros cúbicos?')
  assert.match(otro,/magnitud/)
 }
})
test('Flujo de existencias con verbos direccionales y motivo para no igualar duración y capacidad',()=>{
 const {turno}=crearAbstraccion67()
 turno('Al presupuesto se agrega lo que llega y se resta lo que se gasta.')
 assert.match(turno('Transfiere esa idea a un rancho. Contaba con 86 caballos, compraron 20 y vendieron 13. ¿Cuántos quedan?'),/93 caballos/)
 turno('/nuevo')
 turno('Dos equipos independientes producen el doble de tarjetas.')
 const r=turno('¿Por eso el barniz de una sola tarjeta tardará la mitad en secarse?')
 assert.match(r,/No se puede deducir/)
 assert.match(r,/secar|secado/)
 assert.match(r,/duración fija/)
})
test('Red descrita en dos turnos con términos desconocidos y descarte de un vínculo inventado',()=>{
 const {turno}=crearAbstraccion67()
 assert.equal(turno('En esta isla las torres están unidas por cuerdas.'),null)
 assert.match(turno('¿Y si en otro mundo hay flores conectadas mediante raíces?'),/torres → flores/)
 assert.match(turno('¿Cómo lo comprobaste?'),/cuerdas → raíces/)
 turno('/nuevo')
 assert.equal(turno('Una ciudad tiene estaciones conectadas por rutas.'),null)
 assert.equal(turno('Cambiando de tema, ayer compré velas.'),null)
 assert.equal(turno('¿Y si en otro mundo hay flores conectadas mediante raíces?'),null)
})
test('Un rendimiento declarado imposible no se usa como una tercera capacidad',()=>{
 const {turno}=crearAbstraccion67()
 assert.match(turno('Abstrae. En serie revisan 16 pedidos por turno y aprueban 8, así que salen 30 por turno.'),/supera el máximo/)
})
