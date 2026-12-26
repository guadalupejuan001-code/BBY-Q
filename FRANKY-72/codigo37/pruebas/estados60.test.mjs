import test from 'node:test'
import assert from 'node:assert/strict'
import {estados60 as resolver} from '../app/estados60.mjs'
import {elemento60} from '../app/quimica59.mjs'

function turno(q,previo,patron){
 const copia=structuredClone(previo)
 const r=resolver(q,previo)
 assert.deepEqual(previo,copia,'El llamador conserva el estado original')
 assert.ok(r?.texto,q)
 assert.ok(r.tema&&r.razon,q)
 assert.match(r.texto,patron,q+' → '+r.texto)
 return r.estado
}

test('60 · conserva el núcleo al transferir electrones, con nombres, símbolos y números',()=>{
 // Son verificaciones del mismo operador para cada Z. No son 118 reglas diferentes.
 for(let z=1;z<=118;z++){
  const el=elemento60(z),delta=1+z%Math.min(5,z)
  const inicial=turno('Un átomo neutro de '+el.nombre+' tiene '+z+' protones. ¿Cuántos electrones tiene?',null,new RegExp('\\b'+z+' electr'))
  assert.equal(inicial.p,z)
  assert.equal(inicial.e,z)
  const menos=turno('Si cede '+delta+' electrones, ¿cómo queda?',inicial,new RegExp('= '+(z-delta)+' electr'))
  assert.equal(menos.carga,delta)
  assert.equal(menos.p,z)
  const mas=turno('Si ahora recupera '+delta+', ¿qué carga tiene?',menos,/Es neutro/)
  assert.equal(mas.carga,0)
  assert.equal(mas.e,z)
  const simbolo=turno('¿Cuántos electrones tiene el átomo neutro de '+el.sim+'?',null,new RegExp('\\b'+z+' electr'))
  assert.equal(simbolo.e,z)
 }
})

test('60 · se pueden encadenar, deshacer y contrastar cambios sin alterar el estado de otra charla',()=>{
 const a=turno('Considera un ion de hierro Fe³⁺. ¿Cuántos electrones tiene?',null,/23 electrones/)
 const b=turno('Tengo un ion Cl⁻. ¿Cuántos electrones hay?',null,/18 electrones/)
 const c=turno('¿Y si recibe un electrón y luego pierde dos?',a,/24 − 2 = 22 electrones/)
 assert.equal(c.carga,4)
 const d=turno('¿Y si en vez de eso gana uno?',c,/23 \+ 1 = 24 electrones/)
 assert.equal(d.carga,2)
 const e=turno('Si recupera los otros dos, ¿vuelve a ser neutro?',d,/26 electrones.*Es neutro/)
 assert.equal(e.e,26)
 turno('Si cede un electrón, ¿cómo queda?',b,/17 electrones.*Es neutro/)
 turno('¿Y ese ion es un anión o catión?',b,/anión/)
 turno('Ahora otro átomo neutro de berilio. ¿Cuántos electrones tiene?',d,/4 electrones/)
})

test('60 · distingue cantidades absolutas, variaciones y datos incompatibles',()=>{
 const a=turno('Un átomo de azufre tiene 16 protones y 18 electrones. ¿Es neutro?',null,/−2 e.*anión/)
 turno('Si se queda sin electrones, ¿qué carga tendrá?',a,/0 electrones.*\+16 e/)
 const b=turno('Un ion tiene nueve protones y gana un electrón. ¿Cuántos le quedan?',null,/carga inicial/)
 const c=turno('Su carga inicial era +1.',b,/8 \+ 1 = 9 electrones/)
 assert.equal(c.carga,0)
 for(const q of ['Si pierde veinte electrones, ¿cuántos le quedan?','Ahora pierde 1,5 electrones.', 'Un átomo neutro de litio tiene cinco protones, ¿cuántos electrones hay?', 'Si gana un protón, ¿qué cambia?', 'Si ese ion capta electrones, ¿cuántos tiene?']){
  assert.deepEqual(turno(q,c,/¿/),c)
 }
 assert.equal(resolver('Si pierde un electrón, ¿cómo queda?',null)?.estado??null,null)
 assert.equal(resolver('Un jugador pierde tres puntos, ¿cuántos quedan?',a),null)
})

test('60 · un cambio de electrones no altera la identidad del isótopo',()=>{
 const a=turno('El flúor-19 es neutro. ¿Cuántos neutrones tiene?',null,/19 − 9 = 10 neutrones/)
 const b=turno('Si gana un electrón, ¿se convierte en otro elemento?',a,/10 electrones.*mismo elemento/)
 turno('¿Y su número másico?',b,/9 \+ 10 = 19/)
 const c=turno('Si ahora tiene once neutrones en total, ¿cuántos nucleones tiene?',b,/9 \+ 11 = 20/)
 assert.equal(c.e,10)
 const d=turno('¿Y si ahora gana dos neutrones?',c,/11 \+ 2 = 13 neutrones/)
 assert.equal(d.p,9)
 assert.equal(d.carga,-1)
 turno('Un núcleo tiene número másico 30 y 16 neutrones. ¿Cuál es su número atómico?',null,/14 protones/)
 turno('Un núcleo de berilio tiene cuatro protones. ¿Cuántos neutrones tendrá?',null,/isótopo/)
})

test('60 · estaciones en las dos direcciones y con ubicaciones del mismo hemisferio',()=>{
 const opuestas={primavera:'otoño',verano:'invierno',otoño:'primavera',invierno:'verano'}
 const lugares=[['Madrid',1],['Canadá',1],['Lima',-1],['Uruguay',-1],['el hemisferio boreal',1],['el hemisferio austral',-1]]
 for(const [inicio,h] of lugares)for(const [fin,g] of lugares){
  if(inicio===fin)continue
  for(const e of Object.keys(opuestas)){
   const correcta=h===g?e:opuestas[e],patron=new RegExp('es '+correcta+'\\.')
   const a=turno('Si en '+inicio+' es '+e+', ¿qué estación es en '+fin+'?',null,patron)
   turno('¿Y en '+inicio+'?',a,new RegExp('es '+e+'\\.'))
   turno('¿Qué estación hay en '+fin+' cuando es '+e+' en '+inicio+'?',null,patron)
  }
 }
})

test('60 · resuelve el lugar desconocido mediante una aclaración sin reescribir el directorio',()=>{
 const q='Si en España es otoño, ¿qué estación es en Puerto Nube?'
 const inicial=turno(q,null,/¿norte o sur/)
 const r=turno('En el hemisferio sur.',inicial,/Puerto Nube es primavera/)
 turno('¿Y si en España es verano?',r,/Puerto Nube es invierno/)
 turno('Cuando en Puerto Nube es invierno, ¿qué estación tienen en Japón?',r,/Japón es verano/)
 turno(q,null,/¿norte o sur/)
 const p=turno('Monte Coral se ubica en el hemisferio norte.',null,/este hilo/)
 turno('Cuando en Monte Coral es verano, ¿qué estación es en Australia?',p,/Australia es invierno/)
 turno('Chile se ubica en el hemisferio norte.',p,/no coincide/)
 assert.equal(resolver('¿Y si viajo en avión de Japón a Uruguay?',r),null)
})

test('60 · sigue el calendario y retoma la comparación tras pedir una fecha concreta',()=>{
 const a=turno('¿Qué estación hay en Melbourne en agosto?',null,/invierno/)
 const b=turno('¿Y en diciembre?',a,/antes o después/)
 const c=turno('Después del solsticio.',b,/Melbourne es verano/)
 turno('¿Y en Tokio?',c,/Tokio es invierno/)
 turno('¿Y la estación anterior?',c,/Melbourne es primavera/)
 const d=turno('¿Qué estación inicia en el equinoccio de marzo en Tokio?',null,/comienza la primavera/)
 const e=turno('¿Y en el otro hemisferio?',d,/comienza el otoño/)
 turno('¿Y después del solsticio de junio allí?',e,/invierno/)
})

test('60 · el cuerpo interpuesto determina el eclipse. La fase necesaria no lo garantiza',()=>{
 const l=turno('La Luna atraviesa la sombra de la Tierra. ¿Qué sucede?',null,/eclipse lunar.*luna llena/)
 const s=turno('¿Y si fuera la Luna la que se interpone?',l,/eclipse solar.*luna nueva/)
 turno('¿Sucede siempre en cada luna nueva?',s,/no basta.*inclinación/)
 turno('¿Y al revés?',s,/eclipse lunar/)
 for(const q of ['La Luna pasa entre el Sol y nuestro planeta. ¿Qué vemos?', 'La sombra de la Luna alcanza la Tierra. ¿Qué nombre tiene el fenómeno?'])turno(q,null,/eclipse solar/)
 for(const q of ['¿Cuándo será el próximo eclipse solar?','No hay un eclipse lunar.','¿Qué fase tiene el agua?'])assert.equal(resolver(q,s),null)
})

test('60 · tasas, unidades y duración se pueden variar de forma independiente',()=>{
 const a=turno('Un glaciar retrocede 2,5 metros al año. ¿Cuántos centímetros retrocede en 8 años?',null,/^2000 cm\./)
 const b=turno('¿Y en 20 años?',a,/^5000 cm\./)
 const c=turno('¿Y si el ritmo se duplica?',b,/^10000 cm\./)
 const d=turno('¿Y en kilómetros?',c,/^0\.1 km\./)
 turno('¿Cuánto tardará en retroceder 40 metros?',d,/^8 años/)
 const e=turno('Una placa se desplaza 6 mm cada 3 años. ¿Qué distancia recorre?',null,/cuántos años/)
 turno('Quince años.',e,/^30 mm\./)
 turno('Una placa se desplaza 2 cm/año. ¿Cuántos kilómetros recorre en 2 millones de años?',null,/^40 km\./)
 for(const q of ['Ahora otro glaciar retrocede 6 m cada año y avanza 5 m al siguiente.', 'Tengo una hija de 15 años.','Una galaxia está a cinco años luz. ¿Es tiempo o distancia?','¿Con 30 años cuántos metros mide mi prima?'])assert.equal(resolver(q,a),null)
})

test('60 · evita órdenes de aprendizaje y preguntas de otros métodos',()=>{
 const a=turno('Un átomo neutro de helio tiene dos protones. ¿Qué carga tiene?',null,/neutro/)
 for(const q of [undefined,null,{},'/nuevo','No guardes el átomo de hierro.','Ahora otro tema, ¿qué es un electrón?','¿Qué es la carga de un electrón?','¿Cuántos átomos hay en siete moléculas de CO₂?', 'Explica la diferencia entre un catión y un anión.', 'Recuerda que el ion tiene ocho electrones.', 'Traduce «en verano es invierno en Chile».','¿Qué estación de tren hay en Perú?', 'En mi historia, el átomo gana ocho electrones.','Es privado. El átomo tiene cuatro protones.','¿Y si gana dos globos?', 'x'.repeat(701)])assert.equal(resolver(q,a),null,JSON.stringify(q))
})

test('60 · cambia simbólicamente la carga antes de conocer el elemento y retoma el conteo',()=>{
 const a=turno('Si un átomo neutro pierde dos electrones, ¿qué carga le queda?',null,/carga final es \+2 e/)
 const b=turno('Y después gana uno.',a,/carga final es \+1 e/)
 const c=turno('Es magnesio.',b,/12 − 2 = 10 electrones.*10 \+ 1 = 11 electrones.*Mg⁺/)
 assert.ok(c.etiquetas.includes('magnesio'))
 assert.equal(c.carga,1)
 assert.equal(c.e,11)
 const d=turno('¿En qué grupo y período está?',c,/período 3.*grupo 2/)
 const e=turno('¿Y si bajo una fila?',d,/Calcio.*número atómico es 20/)
 // La nueva casilla aporta Z, no la carga del ion anterior.
 assert.equal(e.e,null)
 const f=turno('¿Y cuántos electrones tiene?',e,/carga inicial/)
 turno('Es neutro.',f,/20 electrones/)
})

test('60 · muestra la operación que identifica la incógnita en cada dirección',()=>{
 turno('¿Cuál es el número atómico de un núcleo con número de masa 71 y 40 neutrones?',null,/Z = A − N = 71 − 40 = 31/)
 turno('El número atómico de un elemento es 24. ¿Cuántos neutrones tiene un isótopo de número másico 53?',null,/N = A − Z = 53 − 24 = 29 neutrones/)
 turno('¿Cuántos protones tiene un ion con carga −1 y 10 electrones?',null,/10 \+ \(−1\) = 9/)
 turno('¿Cuántos electrones tiene un ion de plata Ag⁺?',null,/47 − \(\+1\) = 46 electrones/)
 turno('Un ion perdió 3 electrones y ahora tiene 12 electrones. ¿Cuántos tenía al principio?',null,/15 electrones al principio.*15 − 3 = 12 electrones/)
 turno('Si un ion pierde dos electrones o gana tres, ¿cómo queda?',null,/alternativas/)
})

test('60 · deduce una ubicación a partir de observaciones simultáneas y conserva su carácter provisional',()=>{
 const a=turno('En Puerto Dorado es otoño mientras en Londres es primavera. ¿En qué hemisferio queda Puerto Dorado?',null,/Puerto Dorado estaría en el hemisferio sur/)
 turno('¿Y qué estación es en Puerto Dorado en febrero?',a,/verano.*hipótesis/)
 turno('¿En qué hemisferio queda Puerto Dorado?',a,/estaría en el hemisferio sur.*inferí/)
 turno('¿En qué hemisferio queda Puerto Dorado?',null,/ubicación más precisa/)
 turno('En Lima es primavera y al mismo tiempo en Madrid es primavera. ¿Están en el mismo hemisferio?',null,/contradicen/)
 turno('En Berlín es verano mientras en Puerto Nube es otoño. ¿En qué hemisferio queda Puerto Nube?',null,/No encajan/)
})

test('60 · deduce una tasa, la transfiere a otro intervalo y la convierte sin cambiar el tiempo',()=>{
 const a=turno('En treinta y cinco años una placa se desplaza siete metros. ¿A qué ritmo anual avanza en centímetros?',null,/^20 cm\/año/)
 const b=turno('¿Y si mantiene el ritmo durante veinte años?',a,/^400 cm/)
 const c=turno('¿Y en metros por año?',b,/^0\.2 m\/año/)
 turno('¿Y en diez años?',c,/^2 m\./)
 turno('¿Cuánto tardaría en recorrer 5 metros?',c,/^25 años/)
 turno('Una placa se mueve 2 milímetros cada año. ¿Cuántos kilómetros avanza en dos millones de años?',null,/^4 km\./)
})

test('60 · cambiar el día y el mes conserva el lugar. Un cambio de lugar conserva el día',()=>{
 for(const h of ['norte','sur']){
  const norte=h==='norte'
  let s=turno('¿Qué estación es el 11 de abril en el hemisferio '+h+'?',null,norte?/primavera/:/otoño/)
  s=turno('¿Y el 4 de octubre, sin cambiar de hemisferio?',s,norte?/otoño/:/primavera/)
  s=turno('¿Y el 30 del mismo mes?',s,/30 de octubre/)
  s=turno('¿Y en el otro hemisferio?',s,norte?/primavera/:/otoño/)
  turno('Ahora el 1 de febrero, conservando el mismo lugar.',s,norte?/verano/:/invierno/)
 }
 const a=turno('¿Qué estación hay en Uruguay el 3 de noviembre?',null,/primavera/)
 turno('¿Y si cambio la fecha al 10 de mayo?',a,/otoño/)
 turno('¿Y el mismo día en el norte?',a,/otoño/)
 assert.equal(resolver('¿Qué día de la semana cae el 5 de julio?',a),null)
})

test('60 · dos lugares conservan su orden al corregir sus hemisferios',()=>{
 const a=turno('Una isla está al norte del ecuador y otra al sur. Si en la segunda es invierno, ¿qué estación toca en la primera?',null,/primera isla es verano/)
 const b=turno('Me equivoqué, las dos están en el sur.',a,/primera isla es invierno/)
 turno('¿Y si en la primera es primavera?',b,/segunda isla es primavera/)
 turno('¿Y si en la primera es primavera?',a,/segunda isla es otoño/)
 const c=turno('El primer pueblo está en el sur y el segundo en el norte. En el primero es otoño. ¿Qué estación hay en el segundo?',null,/segundo pueblo es primavera/)
 turno('Perdón, ambos pueblos están en el norte. Si en el primero es primavera, ¿qué estación tienen en el segundo?',c,/segundo pueblo es primavera/)
 turno('Dos ciudades están en hemisferios opuestos. En la primera es primavera. ¿Qué estación tiene la segunda?',null,/segunda ciudad es otoño/)
})

test('60 · si falta el hemisferio, proyecta los dos resultados sin fijar arbitrariamente uno',()=>{
 for(const [evento,norte,sur] of [['equinoccio de marzo','primavera','otoño'],['solsticio de junio','verano','invierno'],['equinoccio de septiembre','otoño','primavera'],['solsticio de diciembre','invierno','verano']]){
  const r=turno('¿Cuál es la estación que comienza con el '+evento+'?',null,new RegExp(norte+' en el hemisferio norte.*'+sur+' en el hemisferio sur'))
  turno('¿Y en Chile?',r,new RegExp('Chile comienza (el|la) '+sur))
  turno('¿Y en Japón?',r,new RegExp('Japón comienza (el|la) '+norte))
 }
 const a=turno('¿Qué estación empieza en el solsticio?',null,/junio o diciembre/)
 turno('En diciembre.',a,/invierno en el hemisferio norte.*verano en el hemisferio sur/)
})

test('60 · distinguir identidad y carga. Una cifra sin signo ni magnitud pide confirmación',()=>{
 for(const n of [6,8,10,12,20,28,32]){
  const s=turno('Un ion tiene '+n+' protones. ¿Qué indica esa cantidad?',null,new RegExp('número atómico Z = '+n))
  const duda=turno('¿Y sus electrones?',s,/necesito la carga inicial.*signo/)
  assert.equal(duda.e,null)
  const aclaracion=turno('2',duda,/signo/)
  assert.equal(aclaracion.e,null)
  const negativo=turno('−2',aclaracion,/anión/)
  const positivo=turno('+2',aclaracion,/catión/)
  assert.equal(negativo.e,n+2)
  assert.equal(positivo.e,n-2)
 }
 const a=turno('¿Cuántos electrones tiene un átomo neutro de sodio?',null,/11 electrones/)
 turno('Y si fuera un ion, ¿cuántos electrones tiene?',a,/carga neta del ion/)
})

test('60 · las dos posiciones sobreviven hasta que se proporciona la estación de referencia',()=>{
 const a=turno('Una isla está en el hemisferio sur y la otra en el norte.',null,/referencia/)
 const b=turno('Si en la del norte es otoño, ¿qué estación hay en la del sur?',a,/primera isla es primavera/)
 const c=turno('Corrijo, ambas están en el sur.',b,/primera isla es otoño/)
 turno('Si en la primera es verano, ¿qué estación es en la segunda?',c,/segunda isla es verano/)
 const d=turno('Dos ciudades están en hemisferios opuestos.',null,/referencia/)
 turno('En la primera es invierno. ¿Qué estación tiene la segunda?',d,/segunda ciudad es verano/)
})
