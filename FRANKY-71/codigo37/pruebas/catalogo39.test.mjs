import test from 'node:test';
import assert from 'node:assert/strict';
import {consultar39 as preguntar} from '../app/catalogo39.mjs';
import {obtener38} from '../app/entrenamiento38.mjs';
import {computar29} from '../app/formula29.mjs';

function verificar(q,id,resultado,previa=null){
 const r=preguntar(q,previa);
 assert.equal(r?.estado,'verificada',q+' → '+r?.respuesta);
 assert.equal(r.datos.id,id,q);
 assert.equal(r.datos.resultado,resultado,q);
 assert.match(r.prueba,/enteros exactos/);
 assert.deepEqual(JSON.parse(JSON.stringify(r)),r);
 return r
}
test('La operación se interpreta por términos completos, incluso en otro orden',()=>{
 for(const q of [
  'Aplica R00001J a [4,1,3]',
  'Suma los cuadrados, la cantidad de pares y el máximo de [4,1,3]',
  '¿Cuánto da la suma de cuadrados más el número de pares más el mayor valor en [4,1,3]?',
  'Usa la fórmula del catálogo que suma los cuadrados, el número de pares y el máximo para [4,1,3]',
  'Franky, suma los cuadrados de cada número, luego agrega cuántos son pares y por último el mayor [4,1,3]',
  'Suma el máximo, la cantidad de números pares y los cuadrados de [4,1,3]',
  'Con [4,1,3], suma los cuadrados y añade uno por cada par y el número más grande',
  'cuadrados + pares + máximo con 4, 1 y 3',
  'Suma los cuadrados de cada número en [4,1,3] y añade la cantidad de pares y el valor máximo'
 ])verificar(q,'r00001j',31);
});
test('Resta, producto, extremos y rasgos simples remiten a sus propias reglas',()=>{
 for(const q of [
  'Calcula la suma posicional menos la cantidad de positivos y el mínimo de [4,1,3]',
  'Usa la suma ponderada por posición desde 1, resta el número de positivos y resta el menor de [4,1,3]',
  '[4,1,3] posicional - positivos - mínimo'
 ])verificar(q,'r00000p',11);
 for(const q of [
  'El máximo entre la suma de productos adyacentes y el número de distintos menos la cantidad de ceros en [4,1,3]',
  'En [4,1,3] toma el mayor entre los productos adyacentes y los valores distintos, y resta los ceros'
 ])verificar(q,'r00000x',7);
 verificar('la cantidad de pares por la longitud de [4,3,2]','r000004',6);
 verificar('suma los cuadrados de [4,1,3]','r000006',26);
 verificar('Dime el máximo de [-7,-9]','r00000d',-7)
});
test('El contexto es explícito, recuperable y queda intacto al corregir la lista',()=>{
 const a=verificar('Usa r00001j con [4,1,3]','r00001j',31);
 const congelada=JSON.stringify(a);
 for(const q of ['¿Y con [8,4]?','No, era [8,4]','Corrijo, la lista correcta es [8,4]','prueba con [8,4]','[8,4]','Aplica esa misma regla a [8,4]'])
  verificar(q,'r00001j',90,a.datos);
 verificar('¿Y la r00000p con la misma lista?','r00000p',11,a);
 assert.equal(JSON.stringify(a),congelada);
 const falta=preguntar('aplica r00001j');
 assert.equal(falta.estado,'faltan');
 verificar('con [4,1,3]','r00001j',31,falta.datos);
 const vacia=preguntar('aplica esa regla a [4,1,3]');
 assert.equal(vacia.estado,'faltan');
 verificar('r00001j','r00001j',31,vacia);
 assert.equal(preguntar('r00000p',a).estado,'faltan');
});
test('El parecido, los datos mal formados y las instrucciones incompatibles no autorizan un resultado',()=>{
 const anterior=preguntar('aplica r00001j en [4,1,3]');
 for(const q of [
  'r00001j o r00000p [4,1,3]', 'no uses r00001j [4,1,3]', 'r00001j pero cambia el máximo por el mínimo [4,1,3]',
  'aplica r00001j que calcula la longitud a [4,1,3]', 'r00001j en [4,1,3] y [5,6,7]', 'rzzzzzz [4,1,3]',
  'r00001j [513]', 'r00001j [[2]]','r00001j ["1",3]','r00001j [2.5]', 'r00001j [4?,1,3]',
  'r00001j [2,3', 'r00001j '+JSON.stringify(Array(65).fill(1)),
  'suma los cuadrados de los pares en [4,1,3]', 'cuadrados o máximo de [4,1,3]',
  'la suma de los pares de [4,1,3]', 'aplica r00001j a [4,1,3] sin contar los pares',
  'cambia el segundo de [4,1,3] por 8 primero y aplica r00001j'
 ]){
  const r=preguntar(q,anterior);
  assert.notEqual(r?.estado,'verificada',q);
  assert.equal(r?.datos?.resultado,undefined)
 }
});
test('Las consultas descriptivas distinguen reglas, resultados y temas ajenos',()=>{
 assert.match(preguntar('¿Cuántas fórmulas contiene tu catálogo?').respuesta,/317[., ]?976/);
 const ficha=preguntar('¿Qué hace r00001j?');
 assert.equal(ficha.estado,'verificada');assert.match(ficha.respuesta,/cuadrados/);
 assert.equal(ficha.datos.resultado,undefined);
 for(const q of ['¿Cómo va el barco?', '¿y mis puntos?', '/flujo', 'Haz una función en Python que sume [1,2,3]', '¿Cómo va mi catálogo de libros?', 'hola', null])
  assert.equal(preguntar(q,ficha),null,q)
});
test('Fuzzing reproducible sobre las tres descripciones, con extremos, valores repetidos y listas vacías',()=>{
 let semilla=390123;
 const azar=n=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return Math.floor(semilla*n/4294967296)};
 const suma=v=>v.reduce((a,b)=>a+b,0);
 for(let j=0;j<256;j++){
  const v=j===0?[]:j===1?[-512,0,512]:j===2?Array(64).fill(-3):Array.from({length:azar(65)},()=>azar(1025)-512);
  const lista=JSON.stringify(v);
  verificar('cuadrados + pares + máximo '+lista,'r00001j',suma(v.map(n=>n*n+(n%2===0?1:0)))+(v.length?Math.max(...v):0));
  verificar('posicional - positivos - mínimo '+lista,'r00000p',suma(v.map((n,i)=>n*(i+1)-(n>0?1:0)))-(v.length?Math.min(...v):0));
  verificar('máximo entre adyacentes y distintos menos ceros '+lista,'r00000x',Math.max(suma(v.slice(1).map((n,i)=>v[i]*n)),new Set(v).size)-v.filter(n=>n===0).length);
 }
});
test('Los identificadores generales consultan el árbol real del catálogo',()=>{
 for(const id of ['r000000','r000001','r000008','r00001e','r0009ws','r00px9t']){
  const x=[-3,0,4,2,1,1,0];
  verificar('Usa '+id+' con '+JSON.stringify(x),id,computar29(obtener38(id).a,x))
 }
});
test('Identificar y explicar una fórmula son consultas de solo lectura, aun cuando se indica una lista',()=>{
 for(const pregunta of [
  '¿Qué hace la regla r00001j? Dímelo sin calcularla.',
  'Describe la fórmula r00001j para [4,3,1] sin evaluarla',
  '¿Qué identificador tiene la regla que suma cuadrados, pares y máximo?',
  '¿Cómo se llama la fórmula que suma los cuadrados, el máximo y el número de pares?',
  '¿Cuál es el ID de la fórmula de la suma de cuadrados más la cantidad de pares más el mayor?'
 ]){
  const r=preguntar(pregunta);
  assert.equal(r?.estado,'verificada',pregunta+' → '+r?.respuesta);
  assert.equal(r.datos.id,'r00001j');assert.equal(r.datos.resultado,undefined);
  assert.match(r.respuesta,/suma de cuadrados.*cantidad de pares.*máximo/);
 }
});
test('La condición de avisar ante un identificador desconocido no altera la búsqueda ni permite sustituciones',()=>{
 const anterior=preguntar('Aplica r00001j a [7,1]');
 for(const q of [
  '¿Cuánto da la regla rzzzzzz para [4,2,7]? Si no existe, dímelo.',
  'Usa r000002 para [8,2,1]. Si no la encuentras, avísame.'
 ]){
  const r=preguntar(q,anterior);
  assert.equal(r.estado,'faltan');assert.match(r.respuesta,/No encontré r[0-9a-z]{6} en el catálogo/);
  assert.equal(r.datos.resultado,undefined);assert.equal(r.datos.id,undefined)
 }
 verificar('Aplica r00001j a [4,1,3]. Si no existe, avísame.','r00001j',31);
});

test('La introducción coloquial deja intacto el identificador solicitado',()=>{
 verificar('A ver qué te da r00001j con [8, -3, 0, 5].','r00001j',108);
 verificar('Oye, vamos a ver cuánto sale con r00000p para [4,1,3]','r00000p',11);
 verificar('Veamos qué resultado obtienes al aplicar r00000x a [4,1,3]','r00000x',7);
 verificar('A ver si puedes usar r000004 con [4,3,2]','r000004',6)
});
test('Los atributos de una suma completa se resuelven por su estructura y admiten varios órdenes',()=>{
 verificar('Para [1,6,-3,2], combina la suma de cuadrados con el número de pares y el valor máximo. ¿Qué resultado da?','r00001j',58);
 verificar('Combina la cantidad de positivos con la suma de cuadrados y el mínimo en [1,6,-3,2]','r003t98',50);
 verificar('Junta la suma de cuadrados con la longitud y el número de pares para [1,6,-3,2]','r001ld2',56);
 verificar('A ver, combina el mínimo con el número de pares y la suma de cuadrados en [1,6,-3,2]','r00b2jn',49);
 for(const q of [
  'A ver qué te da r00001j o r00000p con [8,-3,0,5]',
  'Veamos qué te da r00001j con [3,2] y [2,3]',
  'Combina los cuadrados con los pares y el máximo de [4,1,3]',
  'Combina la suma de cuadrados con el número de pares o el máximo de [4,1,3]',
  'Combina la suma de cuadrados con el número de pares y multiplica por el máximo de [4,1,3]',
  'Combina la suma de cuadrados con el número de pares y el mínimo de [4,1,3] usando r00001j'
 ])assert.notEqual(preguntar(q)?.estado,'verificada',q)
});

test('Una consulta por ID admite expresiones variadas para la entrada y la salida tras una corrección',()=>{
 const limite=preguntar('Prueba r00001j con [513,2,-1]. Si la entrada excede el límite, avísame.');
 const decimal=preguntar('¿Sirve [6,1.5,3] para r00001j? Si no admite decimales, no lo redondees.');
 assert.equal(limite.estado,'faltan');assert.equal(decimal.estado,'faltan');
 verificar('Entonces usa r00001j en [512,2,-1]. ¿Qué número sale?','r00001j',262663,limite);
 verificar('¿Qué valor calcula r00000p para [-512,0,511,-7,4]?','r00000p',1523);
 verificar('Vuelvo a probar con enteros. Calcula la regla r00001j para [6,15,3].','r00001j',286,decimal);
 verificar('Dime el resultado de r00000p usando la secuencia [2,1,-4,-9,-5].','r00000p',-62);
 for(const inicio of ['A ver,','Veamos','Esta vez,','Con estos datos,','Por favor,'])
  for(const verbo of ['qué valor arroja','qué número calcula','cuál es la salida de','qué resultado obtienes al usar'])
   for(const entrada of ['la lista','la secuencia','el vector','estos enteros'])
    verificar(inicio+' ¿'+verbo+' r00000x con '+entrada+' [4,1,3]?','r00000x',7)
});
test('La redacción flexible de una consulta directa no elimina operaciones ni advertencias contradictorias',()=>{
 const previa=preguntar('Aplica r00001j con [4,1,3]');
 for(const q of [
  '¿Qué valor calcula r00000p para [4,1,3] si duplicas el resultado?',
  'Dame la salida de r00001j para la secuencia [3,4] al revés.',
  'Dime el resultado de r00000p usando la secuencia [2,1,3] salvo el primero.',
  'Vuelvo a probar. Calcula r00001j aplicando el mínimo a [2,1,3].',
  '¿Qué cifra sale de r00000x usando [1,2,3] menos dos?',
  '¿Qué valor da r00000p en [1,2,3]? Creo que esa regla suma los cuadrados.',
  'Usa r00000x en [4,1,3] y reemplaza la primera entrada con 2',
  'Prueba r00001j en [1,2] o en [7,8]',
  'Calcula el número de elementos de [4,1,3] usando r00001j',
  'No calcules r00001j con la secuencia [4,1,3]'
 ])assert.notEqual(preguntar(q,previa)?.estado,'verificada',q)
});
