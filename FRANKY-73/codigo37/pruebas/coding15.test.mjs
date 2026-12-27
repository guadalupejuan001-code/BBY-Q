import test from 'node:test';
import {strict as assert} from 'node:assert';
import {estudio15,encargo,leerPython,ejemplo15} from '../app/coding15.mjs';
import {evaluar,aprenderPrograma,validar,comprobar,operaciones} from '../app/motor15.mjs';
import {emitir,ejemplos} from '../app/emitir15.mjs';
import {programables} from '../app/traductor15.mjs';
import {archivo15} from '../app/programas15.mjs';
function start(){
 const profile={topics:{paused:false}},studio=estudio15();
 return {profile,studio,send:q=>studio.chat(q,profile,()=>{})}
}
test('Cadenas de pasos y frases españolas con orden anidado',()=>{
 for(const [q,x,y]of [
 ['Escribe una función en C que me sume los cuadrados de los pares',[4,-2,1],20],
 ['suma los pares de una lista',[4,-2,1],2],
 ['cuenta los números pares de una lista',[0,0,-2,1],3],
 ['suma de los cuadrados de los positivos',[-4,3,4],25],
 ['javascript quita los negativos y ordena',[0,-4,3,4],[0,3,4]],
 ['python suma los múltiplos de 3',[-6,3,0,7],-3],
 ['calcula las diferencias consecutivas y suma los positivos',[0,4,2,8],10],
 ['elimina duplicados, ordena de mayor a menor y toma los primeros 3',[-1,3,3,9,1],[9,3,1]],
 ['genera una función que cuente los impares',[-1,0,5,1,4],3],
 ['multiplica por -3, módulo 5',[1,-2,0,5],[2,1,0,0]]
 ])assert.deepEqual(evaluar(encargo(q).programa,x),y,q)
});
test('Composición bajo el límite de longitud y entradas enteras acotadas',()=>{
 const plan=encargo('suma').programa;
 assert.equal(evaluar(plan,[]),0);assert.equal(evaluar(plan,Array(4096).fill(1)),4096);
 for(const x of [Array(4097).fill(1),[1e9+1],[false],['1'],[1.7],[1e9,1]])assert.throws(()=>evaluar(plan,x));
 assert.throws(()=>encargo('suma, duplica'));assert.throws(()=>encargo('módulo 0'));
 assert.throws(()=>encargo('crea un sistema operativo entero'));assert.throws(()=>encargo('suma, luego llama al servidor'));
});
test('Una petición de reparación se interpreta como datos',()=>{
 assert.throws(()=>leerPython('def resolver(datos): return otra(datos)'));
 assert.throws(()=>leerPython('def resolver(datos): return sum(datos)\nprint(datos)'));
 assert.throws(()=>validar({ops:[{op:'porK',k:'1 + 1'}]}));
 assert.throws(()=>validar({ops:[{op:'constructor'}]}));
 assert.throws(()=>validar({ley:{a:'3',b:2}}));
 assert.throws(()=>encargo('genesis I-00000'))
});
test('Detecta el contraejemplo e induce otra función con datos separados',()=>{
 const prev=leerPython('def resolver(datos): return sum(datos)');
 const r=aprenderPrograma(ejemplo15,prev);
 assert.equal(r.estado,'validada');assert.equal(r.prueba.aciertos,3);assert.deepEqual(r.anterior.primerFallo,{entrada:[4,1,-2],esperado:20,obtenido:3});
 assert.equal(r.seleccion.decision,'algoritmo_b');assert.equal(evaluar(r.programa,[1,2,4,8,-10]),184)
});
test('No memoriza una hipótesis refutada ni un conjunto con entradas repetidas',()=>{
 const d=structuredClone(ejemplo15);d.prueba[2][1]=999;
 assert.equal(aprenderPrograma(d).estado,'refutada');
 const {profile,send}=start();assert.match(send('/aprende-codigo x '+JSON.stringify(d)),/falla/);
 assert(!profile.codigo15);d.prueba[2]=d.ajuste[2];assert.equal(aprenderPrograma(d).estado,'rechazado')
});
test('Pregunta por un cero ausente y retoma el caso tras la aclaración',()=>{
 const d={ajuste:[[[2,3,-1,2],[6,9,-3,6]],[[4,5,-2],[12,15,-6]],[[2,2,2],[6,6,6]]],prueba:[[[1,6],[3,18]],[[-3,8],[-9,24]]]};
 const {profile,send}=start();assert.match(send('/aprende-codigo triple '+JSON.stringify(d)),/\[0\]/);assert(!profile.codigo15);
 let r=send('/aporta []');
 if(r.includes('/aporta'))r=send('/aporta [9,9,6,-12,-3]');
 assert.match(r,/Guardé/);send('/codigo js @triple');assert.match(send('/evaluar [2,0,-4,1]'),/\[6,-12,3\]/)
});
test('Respeta la pausa, conserva versiones y no reusa el último código tras un encargo inválido',()=>{
 const {profile,send,studio}=start();send('/codigo js pares');profile.topics.paused=true;
 assert.throws(()=>send('/guardar-programa p'));profile.topics.paused=false;
 send('/guardar-programa p');assert.throws(()=>send('/guardar-programa p'));
 assert.throws(()=>send('/codigo zzzzz'));assert.equal(studio.actual(),null);
 assert.equal(send('¿Qué hacemos?'),null)
});
test('El código generado se valida al traducir o descargar',()=>{
 const {send,studio}=start();send('/codigo python genesis VI-08');
 assert.equal(evaluar(studio.actual().programa,[3,4,5]),17);
 assert.match(send('/traducir c'),/int resolver/);assert.match(archivo15(studio.actual()),/REVERSE_PRUEBAS/);
 assert.match(send('/traducir js'),/export function resolver/);
 assert.match(archivo15(studio.actual()),/const casos/);
 assert.throws(()=>send('/traducir idioma-desconocido'));
 assert.equal(programables.length,448);assert.equal(Object.keys(operaciones).length,38)
});
test('Todas las fichas compatibles tienen datos de prueba válidos y código en los tres lenguajes',()=>{
 for(const genesis of programables){
   const p={genesis},xs=ejemplos(p);
   assert(xs.length>0);assert.equal(comprobar(p,xs).primerFallo,null);
   for(const lang of ['python','js','c'])assert(!emitir(p,lang).includes('undefined'))
 }
});
test('Traduce las cuatro clases de leyes de REVERSE 14',()=>{
 const profile={leyes14:{}};
 for(const [modelo,salida]of [[{a:3,b:7},43],[{a:3,b:7,c:1},187],[{a:3,b:7,tope:40},40],[{a:3,b:7,modulo:10},3]]){
   profile.leyes14.ley_escala={modelo};for(const lang of ['python','js','c']){
     const v=encargo(lang+' ley escala',profile);assert.equal(evaluar(v.programa,12),salida);assert(archivo15(v).includes('resolver'))
   }
 }
});
