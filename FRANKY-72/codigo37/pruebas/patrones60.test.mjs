import test from 'node:test'
import assert from 'node:assert/strict'
import {reservado24} from '../app/aprender24.mjs'
import {patrones60,normalPublica60} from '../app/patrones60.mjs'

function paso(q,p=null,esperado=null){
 const copia=JSON.stringify(p)
 const r=patrones60(q,p)
 assert.equal(JSON.stringify(p),copia,'No se altera el estado anterior')
 assert.ok(r?.tema&&r.razon,q+' → '+JSON.stringify(r))
 assert.doesNotMatch([r.texto,r.razon].join(' '),/undefined|NaN|Infinity|null/)
 if(esperado)assert.match(r.texto,esperado,q+' → '+r.texto)
 return JSON.parse(JSON.stringify(r.estado))
}
function charla(...turnos){
 let p=null
 for(const [q,re] of turnos)p=paso(q,p,re)
 return p
}

test('Un mismo paso deducido permite responder por una posición, invertir y sumar',()=>{
 charla(
  ['La sucesión aritmética empieza con 16, 13, 10 y 7. ¿Cuál es la diferencia?',/diferencia es -3/],
  ['¿Qué número va en el octavo lugar si uso la misma regla?',/posición 8 es -5\./],
  ['¿Y la posición doce?',/posición 12 es -17\./],
  ['¿En qué posición aparece -14?',/posición 11\./],
  ['¿Y la suma de los 4 primeros términos?',/4 términos es 46\./],
  ['¿Cuál es el promedio de los primeros 7?',/7 términos es 7\./],
  ['¿Y el que sigue?',/posición 8 es -5\./])
})
test('Una familia de inicios, pasos y posiciones nuevos conserva la referencia',()=>{
 for(const a of [-19,0,11])for(const d of [-12,-3,0,4,21]){
  const lista=Array.from({length:5},(_,i)=>a+i*d)
  const p=paso('Mi progresión es '+lista.join(', ')+'. ¿Cómo sigue?')
  for(const n of [1,3,7,21,1598]){
   const z=a+d*(n-1)
   paso('¿Y el término '+n+'?',p,new RegExp('posición '+n+' es '+z+'\\.'))
   paso('¿Cuánto suman los primeros '+n+'?',p,new RegExp('términos? es '+(n*(a+z)/2)+'\\.'))
  }
 }
})
test('Cambios explícitos del paso e inicio y comparación contra evidencia nueva',()=>{
 const p=charla(
  ['Una sucesión empieza en 10 y disminuye 4 cada paso. ¿Cuál es el quinto término?',/posición 5 es -6/],
  ['Cambio el inicio a 16. ¿Cuánto vale ahora?',/posición 5 es 0/],
  ['¿Y si la diferencia es 5?',/posición 5 es 36/],
  ['¿El sexto es 38?',/No\. En la posición 6 obtengo 41/],
  ['El sexto es 41',/coincide/],
  ['El séptimo es 54',/Suspendo/])
 assert.equal(p,null)
 assert.equal(patrones60('¿Y el séptimo?',p),null)
})
test('La razón y la suma geométrica funcionan con factores negativos, cero, uno y fracciones',()=>{
 charla(
  ['¿Qué regla tiene la secuencia 3, -6, 12, -24?',/razón es -2/],
  ['¿Y el sexto término?',/posición 6 es -96\./],
  ['¿Y la suma de los primeros cinco?',/5 términos es 33/],
  ['Cambia el factor a 1',/posición 5 es 3/],
  ['¿Cuánto suman los primeros 15?',/15 términos es 45/],
  ['Cambia el factor a 0',/posición 15 es 0/],
  ['¿Cuánto suman los primeros diez?',/10 términos es 3/])
 charla(
  ['Secuencia geométrica 81, 27, 9, 3',/razón es 1\/3/],
  ['¿Qué valor ocupa el sexto lugar?',/posición 6 es 1\/3/],
  ['Dame la suma de los primeros cinco',/5 términos es 121/])
})
test('No se extrapola a ciegas a partir de dos valores o reglas incompatibles',()=>{
 charla(['¿Cómo sigue la lista de números 6, 12?',/dos términos/i],['¿Y el quinto?',/justificar/],
  ['El tercero es 24',/razón es 2/],['¿Y el quinto?',/posición 5 es 96/])
 charla(['Continúa la serie 4, 7',/dos términos/],['Es aritmética',/diferencia es 3/],['¿Y el sexto?',/posición 6 es 19/])
 paso('¿Cuál es la regla de la sucesión aritmética 20, 19, 17, 13?',null,/No encuentro/)
 paso('¿Cómo sigue la serie geométrica 0, 0, 0?',null,/No encuentro/)
})
test('El motor de inducción se contrasta con un término reservado',()=>{
 charla(['Continúa la serie 2, 5, 10, 17, 26',/posición 6 es 37\..*último dato.*otras reglas/],
  ['¿Y la posición 15?',/posición 15 es 226/],
  ['¿Y la suma de los primeros tres términos?',/3 términos es 17/])
 paso('Continúa la serie 2, 5, 10, 17, 28',null,/No encuentro/)
})
test('Número escrito en palabras, comas decimales, índice no natural y potencia acotada',()=>{
 charla(['Serie tres, seis, nueve y doce',/diferencia es 3/],['¿Y la posición veintidós?',/posición 22 es 66/])
 charla(['La serie es 0,2; 0,4; 0,6; 0,8',/diferencia es 0,2/],['¿El lugar 10?',/posición 10 es 2\./],
  ['¿El lugar 0?',/entera/],['¿El lugar 2.5?',/entera/])
 charla(['Secuencia 5,10,20',/razón es 2/],['¿Y la posición 1000000?',/rebasa/])
})
test('El seguimiento reutiliza una prueba de divisibilidad y distingue al pariente',()=>{
 charla(['¿Qué significa que un número natural sea primo?',/dos divisores positivos/],
  ['¿También el 1?',/solo tiene un divisor/],['¿Y el 67?',/es primo/],['¿El 121?',/11 × 11/])
 assert.equal(patrones60('Mi primo estudia números primos. ¿Qué hace?'),null)
})
test('Una misma muestra permite cambiar medida y corregir varios datos sin mutar el origen',()=>{
 const p=charla(['¿Cuál es la media de 2, 6, 7 y 13?'],['¿Y la mediana?',/6,5/],
  ['¿Y la varianza?',/muestra/],['Es una muestra',/muestral.*62\/3/],
  ['¿Y si agrego un 7?',/5 datos/],['¿Y la moda?',/moda es 7/],
  ['¿Y si cambio 13 por 2?',/modas son 2, 7/],['¿Y el rango?',/rango es 5/],
  ['Quita 99',/no figura/],['¿Y la media?',/4,8/])
 assert.equal(patrones60('Agrega 10 flores en otro jarrón',p),null)
 assert.equal(patrones60('¿Cuál es su velocidad media?',p),null)
})
test('Los valores se pueden proporcionar antes de decidir qué medida usar',()=>{
 charla(['Mis datos son 10, 20, 30 y 40.',/4 valores/],['¿Y el promedio?',/media es 25/],
  ['¿Y la desviación estándar poblacional?',/√\(125\)/])
})
test('Un mismo polinomio se evalúa, se deriva, se integra y se cruza con el eje',()=>{
 const p=charla(['Sea h(t) = t² - 9, calcula h(2)'],['¿Y si t es 4?',/h\(4\) = 7/],
  ['¿Y la derivada en t=3?',/vale 6/],['¿Y su integral de 0 a 3?',/vale -18/],
  ['¿Y sus ceros?',/t = -3 y t = 3/])
 assert.equal(patrones60('¿Y j(0)?',p),null)
 assert.equal(patrones60('¿Y si x es 1?',p),null)
})
test('La fórmula puede llegar antes de la pregunta',()=>{
 charla(['Tengo la función f(x)=2x-3',/Conservo/],['¿Y para x=8?',/f\(8\) = 13/],
  ['¿Y la pendiente?',/derivada es 2/])
})
test('Del área al lado, al perímetro y a otras unidades manteniendo la dimensión',()=>{
 charla(['Tengo el área de un cuadrado. ¿Cómo saco un lado?',/raíz cuadrada/],
  ['¿Y si es de 144 cm²?',/lado mide 12 cm\./],['¿Y el perímetro?',/48 cm\./],
  ['¿Y si el lado mide 5 cm?',/20 cm\./],['¿Y el área en mm²?',/2500 mm²\./])
 const p=paso('Área de un cuadrado de 4 m de lado')
 paso('¿Y el perímetro?',p,/16 m\./)
 assert.equal(patrones60('¿Y si el lado mide 3 kg?',p),null)
})
test('Un cambio con longitudes distintas no elige arbitrariamente qué longitud modificar',()=>{
 charla(['Una pista rectangular mide 6 m de ancho por 800 cm de largo. ¿Cuál es su área?'],
  ['¿Y su diagonal?',/10 m\./],['¿Y el perímetro?',/28 m\./],
  ['¿Y si el ancho es 4 m?',/24 m\./],['¿Y su área?',/32 m²\./])
 charla(['Calcula el área de un rectángulo de 6 m por 7 m'],['¿Y si el ancho es 8 m?',/Qué medida/])
})
test('Una tasa que se sustituye conserva la base y dos tasas sucesivas se componen',()=>{
 charla(['Un libro cuesta 500 pesos y tiene un descuento del 20%. ¿Cuánto pago?'],
  ['¿Y si el descuento es 10%?',/450 pesos/],
  ['Luego me descuentan otro 20%',/360 pesos/],
  ['¿Qué porcentaje total me rebajaron?',/28 %/],
  ['¿Y con el 30%?',/último porcentaje/],
  ['Cambio el último al 30%',/315 pesos/],
  ['¿Y si el precio es 200 pesos?',/126 pesos/])
})
test('Distingue parte y base y evita mezclar porcentajes con poblaciones',()=>{
 charla(['¿Cuánto es el 35% de 800?'],['¿Y el 10%?',/= 80\./],['¿Y de 300?',/= 30\./])
 charla(['¿Qué porcentaje del total representan 4 de 32?',/12,5 %/],['¿Y si son 8?',/25 %/],['¿Y sobre 16?',/50 %/])
 assert.equal(patrones60('¿Qué porcentaje de la población son aves?'),null)
})
test('Las instrucciones, otros asuntos, datos privados y estados mal formados se delegan',()=>{
 const p=paso('Continúa la sucesión 2, 7, 12, 17')
 for(const s of ['/nuevo','En mi historia, ¿qué pasó en el sexto lugar?','¿Quién ocupa el séptimo lugar de la carrera?',
  'No calcules el siguiente término','¿Cuál es el verbo en la quinta posición?', 'Sin guardar, ¿cuál es la posición 8?',
  'Mi contraseña es 2023. ¿Y el término 3?', 'La resistencia de 4 Ω y otra de 8 Ω están en serie. ¿Cuánto suman?',
  '¿Qué porcentaje de la población usa la bicicleta?', '¿Qué días son los siguientes?',null])assert.equal(patrones60(s,p),null,String(s))
 for(const tipo of ['secuencia','precio','cantidad','polinomio','plano','muestra'])assert.equal(patrones60('¿Y el octavo?',{tipo}),null)
})

test('La pregunta pendiente se retoma al conocer la regla o un nuevo término',()=>{
 charla(['La sucesión aritmética empieza en 8. ¿Cuál es el séptimo término?',/diferencia/],
  ['Le sumo tres',/posición 7 es 26/],
  ['No, el séptimo es 27.',/Suspendo/])
 charla(['La serie geométrica parte de 4. ¿Cuánto suman los primeros 4 términos?',/factor/],
  ['Es 3',/4 términos es 160/])
 charla(['Esta serie empieza en 3. ¿Qué sigue?',/dos siguientes/],
  ['El segundo es 7',/dos términos/],
  ['El tercero es 11',/posición 4 es 15/])
 charla(['La progresión empieza con 3, 6, ¿qué número ocupa el lugar 12?',/dos términos/],
  ['La diferencia es 4',/segunda posición/],
  ['Lo multiplico por dos',/posición 12 es 6144/])
})
test('Una predicción no se añade como observación al cambiar a estadística',()=>{
 charla(['Continúa la serie 1, 2, 4, 8',/posición 5 es 16/],
  ['¿Y el séptimo?',/posición 7 es 64/],
  ['¿Y la mediana de esos datos?',/4 datos.*mediana es 3/],
  ['¿Y el promedio?',/3,75/])
})
test('Conectar el valor, la derivada y la ecuación de una función',()=>{
 charla(['Sea g(t)=t²+6, calcula g(4)'],['¿Y su derivada en ese punto?',/t = 4 vale 8/],
  ['¿Para qué valor de t da 22?',/t = -4 y t = 4/],
  ['¿Y si g(t) = 42?',/t = -6 y t = 6/],
  ['¿Y si t es 10?',/g\(10\) = 106/])
})
test('Cambiar el lado numérico de una igualdad y comprobar una solución propuesta',()=>{
 charla(['Resuelve 5x + 6 = 31.'],['¿Y si el lado derecho es 46?',/x = 8/],
  ['¿Y si x vale 8?',/Coincide con 46/],['¿Y si en vez de 23 da 36?',/conservo vale 46/],
  ['¿Y si en vez de 46 da 36?',/x = 6/],['¿Y si x vale 9?',/no satisface/])
 charla(['Resuelve 130 = 3k + 10'],['¿Y si el lado izquierdo es 100?',/k = 30/],
  ['¿Y si el lado derecho es 40?',/conservo vale 100/])
})
test('Las listas matemáticas explícitas no eliminan alertas de privacidad',()=>{
 const serie='Continúa la serie 2, 5, 10, 17, 26'
 assert.ok(reservado24(serie))
 assert.equal(reservado24(normalPublica60(serie)),false)
 for(const q of [serie+' mi contraseña es privada',serie+' además el teléfono es un dato real',
  serie+' y mi dato es 0123456789','La secuencia es 345678901, 45, 67', 'Mi número es 000, 000, 000',
  'Datos de mi credencial 31, 11, 66, 88','Mi serie es 123 456 78 90, 22, 14']){
  assert.ok(reservado24(normalPublica60(q)),q)
  assert.equal(patrones60(q),null)
 }
})
test('Un plano a escala requiere la relación de conversión anterior',()=>{
 assert.equal(patrones60('En un plano dibujé una plaza rectangular de 3 cm por 8 cm. ¿Qué superficie real tiene?'),null)
 assert.equal(patrones60('No lo guardes, continúa la serie 2, 3, 4.'),null)
})

test('Acepta preguntas coloquiales y conserva la posición consultada al cambiar el paso',()=>{
 charla(['Tengo la serie 5, 8, 11, 14.',/diferencia es 3/],
  ['Oye, ¿y el décimo? xD',/posición 10 es 32/],
  ['¿Y si duplico el paso?',/posición 10 es 59/],
  ['Pz ¿y si arranca en 0?',/posición 10 es 54/],
  ['¿Y los siguientes tres números?',/60 → 66 → 72/],
  ['¿Y los dos próximos términos?',/78 → 84/])
})
test('Al preguntar primero por el divisor conserva los valores originales',()=>{
 charla(['Calcula la desviación estándar de 6; 12; 18',/población o una muestra/],
  ['Muestral',/muestral.*√\(36\).*6/],
  ['¿Y la varianza poblacional?',/poblacional es 24/])
})
test('No toma una tasa sin etiqueta como descuento automáticamente',()=>{
 charla(['Una lámpara cuesta 800 pesos.',/precio inicial/],
  ['¿Y con el 25%?',/descuento o un aumento/],
  ['Es un descuento',/600 pesos/],
  ['¿Y si luego sube 25%?',/750 pesos/])
})

test('Un cambio del dato inicial conserva el operador y revisa la posición',()=>{
 charla(['Una progresión arranca en 15 y suma 6 en cada paso. ¿Cuál es el séptimo término?',/posición 7 es 51/],
  ['Corrijo el primer término, era 4. ¿Y ahora el noveno?',/posición 9 es 52/],
  ['Cambia el inicio de 4 a 8.',/posición 9 es 56/],
  ['Cambia la diferencia de 4 a 9',/Tengo 6/],
  ['La diferencia real era 9.',/posición 9 es 80/])
 charla(['Una sucesión geométrica empieza en 3 y se multiplica por 4. ¿Cuánto vale la quinta posición?',/posición 5 es 768/],
  ['En realidad el primer término era 5. ¿Cuánto vale ahora esa posición?',/posición 5 es 1280/])
})
test('Identificar qué dato falta y recuperar la pregunta cuando llega por separado',()=>{
 charla(['Una sucesión aritmética parte de 9.',/diferencia/],
  ['¿Y el octavo?',/9 \+ 7 × d/],
  ['¿Qué dato necesitas?',/diferencia/],
  ['El cuarto es 15.',/posición 8 es 23/])
 charla(['Mi progresión aritmética tiene diferencia de 4. ¿Qué número ocupa el lugar 12?',/primer término/],
  ['El primer término es 7',/posición 12 es 51/])
 charla(['Una secuencia geométrica tiene razón 3. ¿Cuál es el sexto término?',/primer término/],
  ['Empiezo en 2',/posición 6 es 486/])
})
test('Se transfiere el índice a filas, pisos y niveles sin confundir cantidades e índices',()=>{
 const contexto=charla(['Cada hilera tiene 3 bancos más que la anterior. La primera tiene 4 bancos. ¿Cuántos hay en la tercera?',/hilera 3 hay 10 bancos/],
  ['¿Y en la hilera número diez?',/hilera 10 hay 31 bancos/],
  ['¿Y en total en las primeras cinco hileras?',/total 50 bancos/])
 assert.equal(patrones60('¿Y en el nivel 2?',contexto),null)
 assert.equal(patrones60('¿Y cuántas ventanas hay en la hilera 3?',contexto),null)
 charla(['El primer piso tiene doce ventanas. Cada piso tiene cinco ventanas más que el anterior. ¿Cuántas hay en el tercero?',/piso 3 hay 22 ventanas/],
  ['¿Y en el piso 8?',/piso 8 hay 47 ventanas/])
 charla(['En mi juego el primer nivel tiene 3 cofres. Cada nivel siguiente tiene el doble. ¿Cuántos hay en el segundo?',/nivel 2 hay 6 cofres/],
  ['¿Y en el sexto nivel?',/nivel 6 hay 96 cofres/])
})
test('La cantidad conserva su unidad y una serie decreciente no predice objetos negativos',()=>{
 const p=paso('En la primera repisa hay 20 juguetes. Cada repisa siguiente tiene 3 juguetes menos que la anterior. ¿Cuántos hay en la cuarta?',null,/11 juguetes/)
 const z=patrones60('¿Y en la repisa 7?',p)
 assert.deepEqual(z.resultado,{valor:2,unidad:'juguetes',tipo:'cantidad'})
 const imposible=patrones60('¿Y en la repisa 9?',z.estado)
 assert.match(imposible.texto,/negativa/)
 assert.equal(imposible.resultado,undefined)
 assert.equal(patrones60('En la primera fila hay 20 mesas. Cada fila tiene 3 personas más que la anterior. ¿Cuántas hay en la fila 4?'),null)
})
test('La transferencia recibe el resultado numérico, también cuando el texto se delega al motor anterior',()=>{
 const z=patrones60('Un terreno rectangular mide 8 km por 4 km. ¿Cuál es su área en kilómetros cuadrados?')
 assert.equal(z.texto,null)
 assert.deepEqual(z.resultado,{valor:32,unidad:'km²',tipo:'area'})
 assert.deepEqual(patrones60('¿Y el perímetro?',z.estado).resultado,{valor:24,unidad:'km',tipo:'perimetro'})
 assert.deepEqual(patrones60('¿Y el área en m²?',z.estado).resultado,{valor:32000000,unidad:'m²',tipo:'area'})
 assert.deepEqual(patrones60('¿Qué porcentaje son 21 de 42?').resultado,{valor:50,unidad:'%',tipo:'porcentaje'})
 assert.equal(patrones60('Mi sucesión aritmética empieza en 19. ¿Y el noveno?').resultado,undefined)
})


test('Reutilizar la posición y el cambio en ocho familias de relatos',()=>{
 const ejemplos=[['piso','puerta','puertas','m'],['fila','alumno','alumnos','f'],
  ['hilera','árbol','árboles','f'],['ronda','punto','puntos','f'],['nivel','moneda','monedas','m'],
  ['caja','manzana','manzanas','f'],['estante','libro','libros','m'],['grupo','persona','personas','m']]
 for(const [nombre,singular,plural,g] of ejemplos){
  const f=g==='f',inicio=f?'la primera':'el primer',anterior=f?'la anterior':'el anterior',art=f?'la':'el'
  for(const base of [3,10,20])for(const salto of [1,3,7]){
   const q='En '+inicio+' '+nombre+' hay '+base+' '+plural+'. Cada '+nombre+' tiene '+salto+' '+(salto===1?singular:plural)+' más que '+anterior+'. ¿Cuántos hay en '+art+' '+nombre+' 4?'
   const z=patrones60(q)
   assert.equal(z?.resultado?.valor,base+3*salto,q)
   const siguiente=patrones60('¿Y en '+art+' '+nombre+' número 7?',z.estado)
   assert.equal(siguiente?.resultado?.valor,base+6*salto,q)
   const suma=patrones60('¿Y en total en '+(f?'las primeras':'los primeros')+' cinco '+(nombre==='nivel'?'niveles':nombre+'s')+'?',siguiente.estado)
   assert.equal(suma?.resultado?.valor,5*(base+2*salto),q)
  }
 }
})
test('Se distingue el número de objetos de otras propiedades y de otro lugar',()=>{
 const p=charla(['La primera fila de un teatro tiene 8 butacas. Cada nueva fila tiene dos butacas más que la anterior. ¿Cuántas en la quinta fila?',/16 butacas/],
  ['¿Y la fila número 12?',/30 butacas/])
 assert.equal(patrones60('¿Qué color tienen las butacas en la fila 6?',p),null)
 assert.equal(patrones60('¿Y en la sexta fila de otro teatro?',p),null)
 assert.equal(patrones60('¿Y cuánto cuesta una entrada de la fila 5?',p),null)
})

