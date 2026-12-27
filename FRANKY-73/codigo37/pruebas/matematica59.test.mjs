import test from 'node:test'
import assert from 'node:assert/strict'
import {conceptosMatematica59 as fichas, resolverMatematica59 as resolver} from '../app/matematica59.mjs'

function resultado(q){
 const r=resolver(q)
 assert.ok(r?.respuesta, q+' → '+JSON.stringify(r))
 assert.ok(r.datos.length&&r.datos.every(x=>typeof x==='string'&&x.length>0),q)
 assert.ok(r.metodo&&fichas.some(f=>f.nombre===r.tema&&f.fuente===r.fuente),q)
 assert.doesNotMatch(r.respuesta,/NaN|Infinity|undefined|null/)
 return r
}
function valor(q,x,unidad){
 const r=resultado(q)
 assert.ok(Number.isFinite(r.valor)&&Math.abs(r.valor-x)<=1e-11*Math.max(1,Math.abs(x)), q+' → '+r.respuesta+' (esperaba '+x+')')
 if(unidad)assert.equal(r.unidad,unidad,q)
 return r.respuesta
}
function duda(q,re=/./){
 const r=resolver(q)
 assert.ok(r?.duda&&!r.respuesta&&r.valor===undefined,q+' → '+JSON.stringify(r))
 assert.match(r.duda,re)
}
function delegar(...preguntas){
 for(const q of preguntas)assert.equal(resolver(q),null,String(q))
}

test('Fichas con ejemplos, límites, referencias y conexiones navegables',()=>{
 assert.ok(fichas.length>=32)
 const ids=new Set(fichas.map(f=>f.id)), nombres=new Set(fichas.map(f=>f.nombre))
 assert.equal(ids.size,fichas.length)
 assert.equal(nombres.size,fichas.length)
 for(const f of fichas){
  assert.match(f.id,/^mat-[a-z0-9-]+$/)
  assert.equal(f.area,'matematicas')
  assert.ok(f.alias.length>0&&f.conexiones.length>0)
  assert.ok([f.explicacion,f.ejemplo,f.limite].every(x=>typeof x==='string'&&x.length>15),f.id)
  assert.equal(new URL(f.fuente).hostname,'openstax.org')
  for(const nombre of f.conexiones)assert.ok(nombres.has(nombre)&&nombre!==f.nombre,f.nombre+' → '+nombre)
 }
})
test('Operaciones con prioridad, fracciones y signos',()=>{
 assert.match(valor('Calcula dos tercios más un cuarto.',11/12),/11\/12/)
 valor('¿Cuánto es 3/4 de 20?',15)
 valor('Calcula 1/2 + 1/3',5/6)
 valor('Calcula (3 + 2) × (7 − 4) / 2',7.5)
 valor('Calcula -3^2 + 5',-4)
 valor('Calcula (-3)^2 + 5',14)
 duda('Calcula 1/(3-3)',/cero/)
})
test('Preguntas españolas, incógnita en ambos lados, decimales y equivalencia',()=>{
 valor('Resuelve dos equis más tres igual a once',4)
 valor('2x + 6 = 20. ¿Cuánto vale x?',7)
 valor('¿Cuál es el valor de x en 2x + 1 = 9?',4)
 valor('3(t + 1) = 2t - 7',-10)
 valor('0,3x + 0,2 = 0,8',2)
 assert.match(valor('Resuelve 7x = 1',1/7),/1\/7/)
 assert.match(resultado('2(x+1) = 2x + 2').respuesta,/Cualquier/)
 assert.match(resultado('2(x+1) = 2x - 1').respuesta,/No hay solución/)
})
test('Ecuaciones lineales generadas con valores no presentes en las fichas',()=>{
 for(const a of [-11,-3,-1,1,5,19])for(let x=-7;x<=7;x++){
  const c=4*x+3
  valor('Resuelve '+a+'z + ('+c+') = '+(a*x+c),x)
 }
})
test('Cuadráticas con raíces distintas, dobles, irracionales y complejas',()=>{
 for(let x=-5;x<=3;x++)for(let y=x;y<=4;y++){
  const r=resultado('Resuelve (x-('+x+'))(x-('+y+')) = 0').respuesta
  assert.ok(r.startsWith(x===y?'x = '+x+' (raíz doble)':'x = '+x+' y x = '+y+'.'),r)
 }
 assert.match(resultado('x² − 2 = 0').respuesta,/√.*1,41421/)
 assert.match(resultado('x² + 4 = 0').respuesta,/No hay raíces reales.*i√/)
 duda('x^3 = 8',/grado/)
})
test('Sistemas lineales verifican las dos ecuaciones y detectan degeneración',()=>{
 assert.match(resultado('Resuelve el sistema x + y = 7, x - y = 1').respuesta,/x = 4 e y = 3/)
 assert.match(resultado('x+y = 1; 2x+2y = 2').respuesta,/infinit/i)
 assert.match(resultado('x+y = 1; 2x+2y = 4').respuesta,/no hay|incompatible|sin soluci/i)
})
test('Desarrollo, evaluación y diferenciación de polinomios',()=>{
 assert.match(resultado('deriva (x+1)^2').respuesta,/2x \+ 2/)
 valor('deriva 3x^3 - 4x + 1 en x = -2',32)
 valor('segunda derivada de 4x^3 + x en x = 2',48)
 valor('evalúa f(t) = 2t^3 - t + 4 en t = 3',55)
 valor('derivada de 42',0)
 for(let n=2;n<=12;n++)for(const t of [-2,0,3]){
  valor('Deriva 5t^'+n+' + 2t - 8 en t = '+t,5*n*t**(n-1)+2)
 }
})
test('Primitivas, límites orientados e integración de monomios',()=>{
 assert.match(resultado('∫ x² dx').respuesta,/\+ C/)
 valor('integral de 0 a 1 de 3x² dx',1)
 valor('integral de x entre 2 y 0',-2)
 for(let n=1;n<=11;n++)valor('integra de 0 a 2 x^'+n,2**(n+1)/(n+1))
 duda('integral definida de 3x^2',/límites/)
})
test('Límites por continuidad y por cancelación',()=>{
 valor('Calcula el límite cuando x tiende a 2 de x^2',4)
 valor('lim x->2 (x+1)^2',9)
 valor('límite de (x² − 1)/(x − 1) cuando x tiende a 1',2)
})
test('Estadística descriptiva con repetidos y coma decimal',()=>{
 valor('media de 2,4,6',4)
 valor('mediana de 8, 9, 3, 2',5.5)
 valor('mediana de 2,5; 6,5; 3,5',3.5)
 assert.match(resultado('cuál es la moda de 1,3,3,5,5').respuesta,/3, 5/)
 valor('varianza poblacional de 1,2,3',2/3)
 valor('varianza muestral de 1,2,3',1)
 valor('desviación estándar poblacional de 1,2,3',Math.sqrt(2/3))
 duda('varianza de 1,2,3',/población/)
 duda('varianza muestral de 8',/dos/)
})
test('La extrapolación declara la hipótesis y comprueba todos los términos',()=>{
 assert.match(valor('¿Qué sigue en la sucesión 3,6,12?',24),/posible/)
 assert.match(valor('Continúa la serie 5, 2, -1, -4',-7),/otras/)
 duda('qué sigue en la serie 1,2',/regla/)
 delegar('Continúa la serie 1,2,4,9','qué sigue en esta historia')
})
test('Casos equiprobables y dado',()=>{
 valor('¿Cuál es la probabilidad de 4 favorables de 16 posibles?',1/4)
 valor('Probabilidad de sacar un número par al lanzar un dado justo',0.5)
 valor('probabilidad de obtener mayor que 4 con un dado',1/3)
 duda('probabilidad de 7 casos favorables de 6 posibles',/total/)
 delegar('probabilidad de sacar un 6 en un dado trucado')
})
test('Porcentajes en palabras, descuentos y aumentos',()=>{
 valor('¿Cuánto es un 15% de cien?',15)
 valor('Un reloj cuesta 300 pesos y tiene un descuento del 25%, ¿cuánto pago?',225,'pesos')
 valor('aplica un aumento del 12% a 50 euros',56,'euros')
 duda('aplica un descuento del 120% a 5 euros',/porcentaje/)
})
test('Geometría plana, figuras imposibles y unidades mixtas',()=>{
 valor('¿Cuánto mide la hipotenusa de un triángulo rectángulo cuyos catetos miden 3 y 4?',5)
 valor('área de un rectángulo de 2 m por 25 cm',0.5,'m²')
 valor('área de un rectángulo de 2 m por 25 cm en cm²',5000,'cm²')
 valor('perímetro de triángulo de lados 3,4,5',12)
 valor('área de un triángulo con 4 de altura y 5 de base',10)
 valor('área de un círculo de diámetro 6 cm',9*Math.PI,'cm²')
 duda('perímetro de un triángulo de lados 2, 1, 4',/triángulo/)
 duda('área del círculo de 7 cm',/radio/)
 duda('área de un cuadrado de lado -2',/positivas/)
})
test('Volúmenes y superficies distinguen radios, diámetros y alturas',()=>{
 valor('volumen de un cilindro de 4 cm de radio y 5 cm de altura',80*Math.PI,'cm³')
 valor('volumen de un cono de altura 7 m y radio 3 m',21*Math.PI,'m³')
 valor('superficie de una esfera de radio 2 m',16*Math.PI,'m²')
 valor('volumen de un cubo de lado 3 cm',27,'cm³')
 duda('volumen de cilindro de radio 3 m',/altura/)
})
test('Dominio de raíces, base de logaritmos y unidad angular',()=>{
 valor('√2',Math.SQRT2)
 valor('Calcula la raíz cuadrada de 81',9)
 assert.match(resultado('raíz cuadrada de -9').respuesta,/real/)
 valor('logaritmo en base 2 de 8',3)
 valor('logaritmo de 8 en base 2',3)
 valor('ln(2)',Math.LN2)
 duda('log(8)',/base/)
 valor('sen(30°)',0.5)
 valor('coseno de 60 grados',0.5)
 assert.match(resultado('tangente de 90°').respuesta,/indefinida/)
})
test('Operaciones entre puntos y vectores',()=>{
 valor('¿Cuál es la pendiente entre (1, 2) y (5, 10)?',2)
 valor('producto escalar de los vectores (2, 3) y (4, 1)',11)
 valor('módulo del vector (3, 4)',5)
 assert.match(resultado('Dame la suma de los vectores (1,2) y (2,4)').respuesta,/\(3, 6\)/)
})
test('Delega el cálculo básico, consultas conceptuales, otras acciones y narraciones',()=>{
 delegar('calcula 3+4','2 + 2','¿Cuánto es el 15 % de 200?','3/0',
  '¿Qué es la derivada?','¿Qué diferencia hay entre media y mediana?','Explícame el área del triángulo',
  'la media de Luis era azul','Ayer jugó con 3 amigos y hoy con 5','xD','cuánto es 3 kg más 2 m',
  'no resuelvas 2x = 3','Recuerda que 2x + 3 = 5','/aprender 3x=9','imagina una historia con 1,2,3')
})
test('Entradas adversas, tipos no textuales y límites explícitos',()=>{
 delegar(null,undefined,23,{},false,'',' ', 'x'.repeat(481), '2*(3+4)\n5','deriva Math.random()',
  'evalúa 1+2; process.exit(0)','1+2; alert(7)','1+2<script>','3x=6 // comentario','deriva x^2 + globalThis.z')
 duda('deriva x^300')
 duda('deriva '+ '('.repeat(100)+'x'+')'.repeat(100))
 duda('deriva x/(x+1)')
 duda('deriva 1/(x-x)')
})


test('Variantes de conversación y comprobación inversa de Pitágoras',()=>{
 valor('Si un cateto mide 6 cm y otro 8 cm, ¿cuánto mide la hipotenusa?',10,'cm')
 valor('Si la hipotenusa mide 13 cm y un cateto mide 5 cm, ¿cuánto mide el otro cateto?',12,'cm')
 duda('Si la hipotenusa mide 4 cm y un cateto mide 7 cm, ¿cuánto mide el otro cateto?',/mayor/)
 valor('Área de un triángulo con lados 3,4,5',6)
 valor('Área de un triángulo con lados 4, 5 y 7 cm',Math.sqrt(96),'cm²')
 duda('Área de un triángulo con lados 3, 4 y 7 cm',/triángulo/)
 duda('Área de un rectángulo de radio 3 y altura 4',/lados/)
})
test('Distingue el ahorro del precio pagado y del cambio porcentual',()=>{
 valor('¿Cuánto cuesta un reloj de 80 pesos con 15% de descuento?',68,'pesos')
 valor('¿Cuánto ahorro si un reloj cuesta 80 pesos y tiene un descuento del 15%?',12,'pesos')
 valor('¿Qué porcentaje de 50 es 40?',80,'%')
 valor('¿Qué porcentaje aumentó de 40 a 50?',25,'%')
 duda('¿Qué porcentaje de 0 es 40?',/cero/)
})
test('Variantes de notación, separadores, variable y delegación',()=>{
 valor('∫₀¹ x² dx',1/3)
 valor('La integral de 3x² en [1,2]',7)
 valor('deriva x^2 + 3x + 2 y evalúa en x=3',9)
 valor('media de 1,5, 2,5 y 3,5',2.5)
 valor('si dos equis más uno es igual a cinco, ¿cuánto vale x?',2)
 duda('despeja x de 3y = 12',/variable/)
 delegar('¿Cuánto es el 15% de 240?', '2 x 3 = 6', 'sin 2','2026-11-20','x=1, y=2, ¿cuánto suman?')
})


import {continuarMatematica59 as continuar} from '../app/matematica59.mjs'

function dialogo(turnos){
 let previa=null
 for(const [q,x,u] of turnos){
  const copia=JSON.stringify(previa)
  const r=previa?continuar(q,previa):resultado(q)
  assert.equal(JSON.stringify(previa),copia,'No se cambia la evidencia anterior')
  assert.ok(r?.respuesta&&r.contextoMat59&&r.datos?.length,q+' → '+JSON.stringify(r))
  assert.ok(Math.abs(r.valor-x)<1e-10,q+' → '+r.respuesta)
  if(u)assert.equal(r.unidad,u,q)
  previa=JSON.parse(JSON.stringify({q,r}))
 }
 return previa
}

test('Un cargo único se resta una vez y se valida el número de unidades',()=>{
 valor('Un museo cobra 5 euros de entrada y 2 euros por actividad. Gasté 21 euros. ¿Cuántas actividades hice?',8,'actividades')
 valor('Pagué 76 pesos en total, 16 pesos por envío y 12 pesos por libro. ¿Cuántos libros pedí?',5,'libros')
 duda('Una tienda cobra 11 euros de transporte y 7 euros por caja. Pagué 30 euros en total. ¿Cuántas cajas son?',/entero/)
 for(let x=2;x<25;x++){
  const fijo=3*x+1,tarifa=2*x-1
  valor('Un taller cobra '+fijo+' euros de tarifa fija y '+tarifa+' euros por pieza. En total pagué '+(fijo+x*tarifa)+' euros. ¿Cuántas piezas pedí?',x)
 }
})
test('Porcentajes sucesivos, rebajas mixtas y base declarada',()=>{
 valor('Una mesa cuesta 160 pesos y tiene dos descuentos sucesivos del 25% y 5%. ¿Cuánto cuesta ahora?',114,'pesos')
 valor('De 260 euros bajan 25% y después suben 8%. ¿Cuál es el precio final?',210.6,'euros')
 valor('Un abrigo vale 200 euros, baja 20 % y vuelve a bajar 5 %. ¿Cuánto se paga?',152,'euros')
 duda('Una mesa cuesta 120 pesos. Descuentan primero el 10% y después el 15% sobre el precio original. ¿Qué precio queda?',/inicial/)
 valor('El abrigo cuesta 280 euros y tiene una rebaja del 30%. ¿Cuánto dinero ahorro?',84,'euros')
 valor('En un almacén hay 80 piezas, el 15% tiene rayas. ¿Cuántas piezas tienen rayas?',12,'piezas')
 valor('El 15% tiene rayas y en un almacén hay 80 piezas. ¿Cuántas piezas tienen rayas?',12,'piezas')
})
test('Longitud oblicua y superficies con conversión antes de operar',()=>{
 valor('Una cancha rectangular mide 300 cm por 4 m. ¿Cuánto mide su diagonal en metros?',5,'m')
 valor('Un terreno rectangular de 20 por 21 metros. ¿Cuál es su diagonal?',29,'m')
 valor('Una escalera forma un triángulo rectángulo con base de 5 m y altura 1200 cm. ¿Cuánto mide la escalera en m?',13,'m')
 valor('Una pista rectangular de 450 cm por 11 m. ¿Cuánto mide su superficie en m²?',49.5,'m²')
 valor('¿Cuánto mide la hipotenusa en mm si los catetos miden 9 cm y 40 cm?',410,'mm')
})
test('Extracciones condicionadas explican la reposición y el evento',()=>{
 assert.match(valor('Una urna contiene 5 bolas azules, 6 rojas y 4 blancas. Extraigo 3 sin reposición. ¿Cuál es la probabilidad de que todas sean rojas?',4/91),/4\/91/)
 valor('En una caja hay 5 pelotas rojas y 7 azules. Tomo dos sin reemplazo. ¿Qué probabilidad hay de que ambas sean rojas? Dime el resultado simplificado.',5/33)
 valor('Hay siete canicas blancas y cinco negras en una urna. Extraigo tres con reposición. ¿Qué probabilidad hay de obtener tres blancas?',343/1728)
 valor('Una urna tiene 2 bolas rojas y 7 verdes. Saco tres sin reposición. ¿Qué probabilidad hay de obtener tres rojas?',0)
 duda('Hay 5 bolas rosadas y 9 violetas en una caja. Elijo dos. ¿Cuál es la probabilidad de que ambas sean violetas?',/Devuelves/)
 delegar('Una urna contiene 6 bolas amarillas y 5 rojas. Extraigo 2 sin reposición. ¿Qué probabilidad hay de que al menos una sea roja?')
})
test('Comparar definiciones personales de números mediante su ecuación',()=>{
 valor('Si multiplico un número por 5 y luego resto 2 obtengo 48. ¿Cuál es el número?',10)
 valor('Si sumo 3 a un número y después lo multiplico por 5 obtengo 60. ¿Qué número era?',9)
 valor('Divido un número entre 7 y sumo 4. El resultado es 6. ¿Cuál era el número?',14)
})
test('Distingue cantidad de mediciones y valores medidos',()=>{
 valor('¿Cuál fue la temperatura media si las lecturas fueron -7 °C, 5 °C y 11 °C?',3,'°C')
 valor('Mis notas en tres exámenes fueron 6, 7 y 9. ¿Cuál es el promedio?',22/3)
 duda('Mis notas en cuatro exámenes fueron 6, 7 y 9. ¿Cuál es el promedio?',/coincide/)
})
test('Mantiene la razón unitaria y la unidad preferida al cambiar los destinatarios',()=>{
 const a=dialogo([
  ['Para 6 raciones uso 1,2 kg de arroz. ¿Cuántos gramos corresponden a cada ración?',200,'g'],
  ['¿Y para 9 raciones?',1800,'g'],
  ['¿Cuántos kilogramos necesito para 25 raciones?',5,'kg']
 ])
 assert.equal(continuar('Otra receta para 2 raciones',a),null)
 assert.equal(continuar('¿Qué cantidad para 9 raciones?',null),null)
})
test('Actualiza índice, dato inicial e incremento de una progresión',()=>{
 const a=dialogo([
  ['Una progresión inicia en 12 y disminuye 3 cada paso. ¿Cuál es el quinto término?',0],
  ['¿Y el lugar 8?',-9],
  ['Cambio el valor inicial a 4, ¿cuál es ahora?',-17],
  ['Ahora el incremento es 6. ¿Cuál es ese término?',46],
  ['¿Cuál ocupa la posición 3?',16]
 ])
 assert.equal(continuar('Dime el primer verbo de mi historia',a),null)
})
test('Polinomio asociado al nombre de la función, con sustitución negativa',()=>{
 const a=dialogo([
  ['Sea g(t)=3t³ - 2t + 1, calcula g(-2)',-19],
  ['¿Y g(4)?',185],
  ['Evalúa la misma función en -3',-74]
 ])
 assert.equal(continuar('¿Y h(4)?',a),null)
 assert.equal(continuar('Ahora calcula la derivada en -2',a),null)
 assert.equal(continuar('Ahora tengo 8 canicas en 2 bolsas',a),null)
})
test('La escala convierte cada lado, no solo el área del dibujo',()=>{
 dialogo([
  ['En un mapa, 2 cm equivalen a 5 km. ¿Cuántos kilómetros representa un centímetro?',2.5,'km/cm'],
  ['¿Cuál es la superficie real de un terreno rectangular de 3 cm por 6 cm en el mapa?',112.5,'km²'],
  ['¿Cuál es la longitud real de 30 mm en el mapa?',7.5,'km']
 ])
})


test('Contextos incompletos, datos ajenos y unidades incompatibles',()=>{
 for(const tipo of ['serie','funcion','reparto','escala']){
  const r={contextoMat59:{tipo}}
  for(const q of ['¿Y para 20 personas?','¿Cuál es la posición 6?','¿Y en el plano de 3 cm?','Ahora evalúa en 8']){
   assert.equal(continuar(q,{r}),null)
  }
 }
 const previa=dialogo([['Una sucesión empieza en 6 y aumenta 4. ¿Qué término ocupa la posición 5?',22]])
 assert.equal(continuar('¿Qué jugador alcanzó el puesto 8 de la clasificación?',previa),null)
 delegar('Calcula el área de un rectángulo de 5 m² por 4 m')
 duda('Para 6 personas se reparten 900 g. ¿Cuántos litros van por persona?',/magnitudes/)
})

