import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverFisica59} from '../codigo37/app/fisica59.mjs'
import {crearCalculo64} from '../codigo37/app/calculo64.mjs'
const ronda=(...qs)=>qs.map(crearCalculo64().turno)
function comprobar(r,re){
 assert.equal(r?.estado,'comprobado',r?.texto||'sin respuesta')
 for(const k of ['texto','prueba','operacion','datos'])assert.ok(typeof r[k]==='string'&&r[k].length>0,k)
 assert.match(r.texto,re)
}
test('La afirmación de un tercero no sustituye a una operación',()=>{
 const [a,b]=ronda('Un compañero dice que 41 menos 7 da 36.','Haz tú la resta, ¿coincide?')
 assert.equal(a,null)
 comprobar(b,/41 − 7 = 34.*No coincide con 36/)
 assert.match(b.prueba,/34 \+ 7 = 41/)
 comprobar(ronda('¿Es correcto?','El supervisor afirma que 6 por 8 son 48.','Comprueba si coincide.').at(-1),/48.*Coincide/)
})
test('Contrasta lo anunciado y lo contado, y pregunta por datos ausentes',()=>{
 const rs=ronda('El auxiliar dijo que guardó 28 etiquetas.','Al contarlas encuentro solo 23.','¿Qué diferencia hay?')
 comprobar(rs.at(-1),/5 etiquetas/)
 assert.match(rs[2].prueba,/23 \+ 5 = 28/)
 assert.equal(ronda('El vendedor anunció 13 paquetes.','¿Cuántos faltan?').at(-1)?.estado,'pendiente')
 assert.equal(ronda('El encargado anotó 21 cajas.','Veo 18 tapas.','¿Cuántas faltan?').at(-1),null)
})
test('Distingue base inicial, resultado, resta posterior y pregunta ajena',()=>{
 const [a,b,c]=ronda('Dame el 30 % de 500.','¿Y un 20 % del resultado?','¿Y el 10 % del valor inicial?')
 comprobar(a,/ = 150\./);comprobar(b,/ = 30\./);comprobar(c,/ = 50\./)
 const [u,v,w]=ronda('¿Cuánto da 16 por 5?', 'Si al resultado le resto 12, ¿cuánto queda?', '¿Qué pasa si lo divido entre 2?')
 comprobar(u,/ = 80/);comprobar(v,/ = 68/);comprobar(w,/ = 34/)
 assert.equal(ronda('¿Cuánto da 31 por 2?', '¿Cómo se forma una nube?', '¿Y si le sumo 4?').at(-1),null)
})
test('Suma de grupos, fracciones indivisibles y complementos',()=>{
 comprobar(ronda('En una caja hay 19 cintas rojas y 15 verdes.','¿Cuántas cintas tengo en total?').at(-1),/34 cintas/)
 assert.equal(ronda('Tengo 12 cajas y 7 platos. ¿Cuántas cajas hay en total?')[0],null)
 comprobar(ronda('En el taller hay 45 socios. Dos quintas partes votaron ayer.','¿Cuántos socios votaron?').at(-1),/18 socios/)
 comprobar(ronda('En el taller hay 45 socios. Dos quintas partes votaron ayer.','¿Cuántos socios no votaron?').at(-1),/27 socios/)
 assert.equal(ronda('En la banda hay 13 músicos. La mitad tocó ayer.','¿Cuántos músicos tocaron?').at(-1)?.estado,'pendiente')
})
test('Una conversión de formato conserva numerador y denominador',()=>{
 const [a,b]=ronda('Convierte 7/8 a decimal.','¿Y expresado como porcentaje?')
 comprobar(a,/0\.875/);comprobar(b,/87\.5 %/)
 assert.equal(ronda('¿Cuánto es 7/0 en decimal?')[0]?.estado,'pendiente')
 assert.equal(ronda('¿Cuánto es 8 entre 0?')[0]?.estado,'pendiente')
})
test('Una compra se retoma por nombre y sin mezclar productos',()=>{
 const [a,b,c,d]=ronda('Cuatro cuadernos iguales cuestan 60 euros, ¿cuánto cuesta cada uno?', '¿Qué es la Luna?', 'Volviendo a los cuadernos, ¿cuánto pagaría por siete?', '¿Cuánto pagaría por dos mesas?')
 comprobar(a,/15 euros/);assert.equal(b,null);comprobar(c,/105 euros/);assert.equal(d,null)
 const c2=crearCalculo64()
 c2.turno('Cinco vasos valen 25 pesos. ¿Cuánto cuesta cada uno?')
 c2.borrar()
 assert.equal(c2.turno('Retomando los vasos, ¿cuánto pagaría por tres?'),null)
})
test('Área y perímetro con cambios de una entrada y unidades mixtas',()=>{
 const [a,b,c]=ronda('Un rectángulo mide 15 cm de largo y 4 cm de ancho. Calcula el área.','¿Y el perímetro?', 'Cambia el ancho a 50 mm. ¿Qué área tiene ahora?')
 comprobar(a,/60 cm²/);comprobar(b,/38 cm/);comprobar(c,/75 cm²/)
 const [d,e,f]=ronda('El triángulo tiene base 16 cm y altura 50 mm. Calcula su área.', 'Conserva la altura y cambia la base a 6 cm. ¿Cuál es el área?', '¿Y el perímetro?')
 comprobar(d,/40 cm²/);comprobar(e,/15 cm²/);assert.equal(f?.estado,'pendiente')
})
test('Comprueba por sustitución con coeficientes de distinto signo',()=>{
 comprobar(ronda('¿Cuál es el valor de y en -4y + 2 = 14?')[0],/y = -3/)
 comprobar(ronda('Me salió 9 al resolver 7x - 2 = 54.', 'Compruébalo sustituyendo el 9.').at(-1),/No.*7 × 9 − 2 = 61.*x = 8/)
 assert.equal(ronda('En el problema la masa m=32 g.')[0],null)
 assert.equal(ronda('¿Cuánto vale x si 0x + 2 = 6?')[0]?.estado,'pendiente')
})
test('Ahorro de tiempo con distinta escala y pregunta de causalidad delegada',()=>{
 comprobar(ronda('Antes tardábamos 3 minutos y ahora 135 segundos.','¿Qué porcentaje del tiempo inicial ahorramos?').at(-1),/25 %/)
 assert.equal(ronda('Antes tardaba 3 segundos y ahora 2 segundos.','¿Es seguro que solo fue por la memoria?').at(-1),null)
})
test('La rapidez se deduce del trayecto y no se inventa la duración',()=>{
 const [a,b,c]=ronda('Un tren recorrió 144 kilómetros en dos horas.', '¿Cuál fue su rapidez media?', '¿Cuánto es eso en metros por segundo?')
 assert.equal(a,null);comprobar(b,/72 km\/h/);comprobar(c,/20 m\/s/)
 const [d,e,f]=ronda('Necesito calcular la rapidez media. Recorrí 95 kilómetros.','¿Qué dato me falta?', 'Tardé 5 horas.')
 assert.equal(d?.estado,'pendiente');assert.match(e.texto,/tiempo/);comprobar(f,/19 km\/h/)
 assert.equal(ronda('Recorrí 24 km en dos horas.', '¿Cuál es la rapidez en gramos?').at(-1)?.estado,'pendiente')
})
test('Densidad, corriente eléctrica, energía y fuerza reutilizan comprobaciones SI',()=>{
 const frase='Una pieza de 150 g ocupa 30 mL. ¿Cuál es su densidad?'
 const [a,b]=ronda(frase,'¿Y si el volumen aumenta en 20 mL?')
 assert.equal(a,null)
 assert.equal(resolverFisica59(frase).valor,5000)
 assert.equal(resolverFisica59(frase).unidad,'kg/m³')
 comprobar(b,/sería 3 g\/mL/)
 comprobar(ronda('¿Qué corriente hay con 8 ohmios y 40 voltios?', '¿Y si aplico 56 voltios a esa misma resistencia?').at(-1),/7 A/)
 comprobar(ronda('Un objeto de 10 kg viaja a 4 m/s. Calcula su energía cinética.', '¿Y si se duplica la rapidez?').at(-1),/320 J/)
 comprobar(ronda('Un objeto de 3 kg acelera a 7 m/s². Calcula su fuerza neta.','¿Y si se triplica la masa?').at(-1),/63 N/)
 assert.equal(ronda('Calcula la densidad de 30 g y 5 mL.', '¿Y si el volumen fuera de 3 kg?').at(-1)?.estado,'pendiente')
})
test('No interpreta movimientos de saldo, texto de archivos ni comandos de usuario',()=>{
 for(const qs of [
  ['Tengo 8 litros.','Gasté 235 mililitros.','¿Cuántos mililitros me quedan?','¿Y en litros?'],
  ['Tengo 12 kilogramos.','Agregué 302 gramos.','¿Cuántos gramos tengo?','¿Y en kilogramos?'],
  ['Crea informe.txt con "Distancia 70 km. Tiempo 2 h."','Lee informe.txt','Calcula la rapidez en km/h','¿Y en m/s?'],
  ['/pausa','No guardes 4 + 5','Abre notas.txt']
 ])assert.deepEqual(ronda(...qs),qs.map(()=>null))
})
test('No se decide una cuenta cuando hay negación, otra unidad o un precio distinto',()=>{
 for(const frase of [
  'No hay 20 mesas rojas y 5 verdes. ¿Cuántas mesas hay en total?',
  'No son 24 piezas. Dos tercios están rotas. ¿Cuántas piezas están rotas?',
  '¿Cuánto es 1/4 y 1/5 en decimal?',
  '¿Cuánto es 0,1/4 como porcentaje?'
 ])assert.notEqual(ronda(frase)[0]?.estado,'comprobado')
 assert.notEqual(ronda('Tres termos cuestan 30 pesos, ¿cuánto vale cada uno?','¿Cuánto pagaría por dos con descuento?').at(-1)?.estado,'comprobado')
 assert.notEqual(ronda('La masa es de 4 mL y el volumen de 7 g. Calcula la densidad.')[0]?.estado,'comprobado')
})
test('Escalas, operación inversa y continuidad entre preguntas sin unidades',()=>{
 const [a,b,c,d]=ronda('La mitad de 54.', '¿Y el doble?', '¿Y si le sumo 7?', '¿Y el triple del resultado?')
 comprobar(a,/54 ÷ 2 = 27/);comprobar(b,/27 × 2 = 54/);comprobar(c,/54 \+ 7 = 61/);comprobar(d,/61 × 3 = 183/)
 comprobar(ronda('¿Cuál es la cuarta parte de 30?')[0],/30 ÷ 4 = 7\.5/)
 comprobar(ronda('¿Cuánto es el doble de nueve?')[0],/9 × 2 = 18/)
 assert.equal(ronda('Tengo 12 litros.', '¿Y el doble?').at(-1),null)
 assert.equal(ronda('¿Cuánto es 7 entre 0?', '¿Y el doble?').at(-1),null)
 assert.equal(ronda('¿Cuánto es 7 más 5?', '¿Y el doble de kilómetros?').at(-1),null)
})
test('Calcula sobre el resultado del porcentaje sin perder la base',()=>{
 const [a,b,c,d,e,f]=ronda('¿Cuánto es el 25 % de 80?', 'El 10 % del resultado.', 'El 10 % de la base inicial.', '¿Y si le sumo 5?', '¿Y el doble?', 'El 10 % de la base inicial.')
 comprobar(a,/80 = 20/);comprobar(b,/20 = 2/);comprobar(c,/80 = 8/);comprobar(d,/8 \+ 5 = 13/)
 comprobar(e,/13 × 2 = 26/);comprobar(f,/80 = 8/)
})
test('Cede el turno a la física que ya conocía, incluida la unidad de salida',()=>{
 for(const [q,u,v] of [
  ['Un carrito de 2 kg acelera a 8 m/s². ¿Qué fuerza neta recibe en N?','N',16],
  ['Un objeto de 6 kg se mueve a 5 m/s. ¿Cuánta energía cinética tiene en J?','J',75],
  ['En un circuito óhmico, la corriente es de 3 A y la tensión es de 45 V. ¿Cuánto vale la resistencia en Ω?','Ω',15]
 ]){
  assert.equal(ronda(q)[0],null)
  const c=resolverFisica59(q)
  assert.equal(c.unidad,u);assert.equal(c.valor,v)
 }
 const [x,y]=ronda('Una furgoneta recorre 108 km en dos horas. ¿Cuál es su rapidez media?', '¿Cuánto es eso en metros por segundo?')
 assert.equal(x,null);comprobar(y,/15 m\/s/)
})
test('Delegar mantiene el hilo previo para otras magnitudes, circuitos y direcciones',()=>{
 for(const grupo of [
  ['Un barco avanza 50 metros en 10 segundos a rapidez constante. ¿Cuánto recorre por segundo?','Si mantiene ese paso otros 12 segundos, ¿cuántos metros más avanza?'],
  ['Un vehículo recorre 72 m en 8 s con rapidez constante. ¿Cuál es su rapidez en m/s?', 'Tiene una masa de 4 kg. ¿Cuánta energía cinética tiene a esa rapidez?'],
  ['Una pila ideal de 18 V alimenta una resistencia de 9 Ω. ¿Cuál es la corriente?', 'Añado otra de 8 Ω en serie. ¿Cómo queda la resistencia equivalente?', '¿Y en paralelo?'],
  ['Un foco funciona con 15 V y por él pasan 2 A. ¿Cuánta potencia eléctrica consume?', 'Ahora otro foco usa el mismo voltaje, pero por él pasan 5 A. ¿Cuántos watts consume este segundo?'],
  ['Un móvil de 9 kg tiene aceleración de 3 m/s² hacia la derecha. ¿Cuántos newtons vale la fuerza y hacia dónde apunta?']
 ])assert.deepEqual(ronda(...grupo),grupo.map(()=>null))
})
