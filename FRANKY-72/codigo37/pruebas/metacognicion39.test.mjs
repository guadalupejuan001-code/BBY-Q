import test from 'node:test';
import assert from 'node:assert/strict';
import {metacognicion39,ensayo39} from '../app/meta39.mjs';
import {calcular39} from '../app/aritmetica39.mjs';
import {leerCriterio39,observar39} from '../app/criterio39.mjs';
import {cargar37} from '../app/franky37.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
const perfil=()=>cargar37({topics:{paused:false},tasks:{}});
const medidas='Si mi máquina ahora tarda 80 segundos en vez de 100, ¿cuánto mejoró?';
const contexto=()=>{
 const p=perfil(),s={},m=metacognicion39();
 const q=x=>m.turno(x,p,s);
 return {p,s,q}
};
test('Distingue tiempo, velocidad y causa. Un desacuerdo sin datos nuevos no cambia el resultado',()=>{
 const {p,q}=contexto(),antes=structuredClone(p);
 assert.match(q(medidas),/20 %.*25 %/);
 assert.match(q('¿Seguro?'),/80 s − 100 s.*20 %/);
 assert.match(q('¿Eso significa que reduje el tiempo 25 %?'),/^No coincide.*20 %/);
 assert.match(q('¿Entonces subió la velocidad 25 %?'),/^Sí, coincide/);
 assert.match(q('¿Eso prueba que fue gracias al flow?'),/no demuestra la causa/);
 assert.match(q('Corrijo, ahora son 70 s'),/Actualicé.*30 %/);
 assert.match(q('¿Cómo lo sabes?'),/70 s − 100 s/);
 assert.match(q('/metacognicion'),/correcciones con datos nuevos · 1/);
 assert.deepEqual(p,antes)
});
test('Controles del diálogo separados de las recompensas y de la memoria de uso personal',()=>{
 const {p,q}=contexto(),antes=structuredClone(p);
 assert.match(q('Ahora tarda 60 s, ¿cuánto mejoró?'),/inicial/);
 assert.match(q('/revisa'),/Aún no/);
 assert.match(q('Antes tardaba 100 s'),/40 %/);
 assert.match(q('/aplicar r00001j [4,1,3]'),/Resultado · 31/);
 assert.match(q('/revisa'),/26.*31/);
 assert.match(q('Aplica r00000p a [4,1,3]'),/11/);
 assert.match(q('¿Cómo lo sabes?'),/11/);
 assert.equal(q('/nuevo'),null);
 assert.match(q('/revisa'),/No tengo/);
 assert.match(q('/metacognicion'),/comprobé 0 resultados/);
 assert.deepEqual(p,antes)
});
test('Escucha, cambio de tema y preguntas desactivadas impiden que reaparezca una cifra previa',()=>{
 const {q,s}=contexto();
 q(medidas);
 assert.match(q('Solo escucha, hoy tardé 20 s en vez de 60.'),/^Te escucho/);
 assert.match(q(medidas),/^Te escucho/);
 assert.match(q('/revisa'),/No tengo/);
 q('Ya puedes hablar');
 q(medidas);
 assert.equal(q('Quiero construir un barco'),null);
 assert.equal(q('¿Cómo lo sabes?'),null);
 s.hilo23={preguntas:false};
 assert.doesNotMatch(q('Ahora tarda 40 s. ¿Cuánto mejoró?'),/[¿?]/);
 assert.equal(q('/idea Una travesía de 100 a 130 s'),null);
 assert.equal(q('Haz un programa en Python para calcular el cambio de 100 a 80'),null);
 assert.match(q('Estoy citando «/pausa». No la ejecutes.'),/cita/)
});
test('La falta de controles no permite confirmar una mejora, estabilidad o causalidad',()=>{
 const {q}=contexto();
 assert.match(q('No he hecho pruebas. ¿Puedes confirmar que mi cambio ya funciona?'),/confirmar/);
 assert.match(q('Cambié 2 cosas a la vez. ¿Qué causó la mejora?'),/aislar la causa/);
 assert.match(q('De 60 s a 45 s en una sola prueba. ¿Es estable?'),/25 %.*estable/);
 assert.match(q('Bajó de 80 segundos a 70 km. ¿Mejoré?'),/unidades|comparables/i);
 assert.doesNotMatch(q('/revisa'),/25 %/)
});
test('No publica una respuesta alterada y rechaza una revisión que diverge',()=>{
 let fallar=false;
 const m=metacognicion39({cuenta:q=>{
  const r=calcular39(q);
  return fallar?{...r,respuesta:'Da 666.'}:r
 }});
 assert.match(m.turno('7 + 5'),/= 12/);fallar=true;
 assert.match(m.turno('/revisa'),/No pude verificar/);
 assert.match(m.turno('7 + 5'),/No pude verificar/);
 assert.match(m.turno('/revisa'),/No tengo/);
 assert.match(m.turno('/metacognicion'),/errores de comprobación · 2/);
 assert.match(metacognicion39({cuenta(){throw Error('interno')}}).turno('2+3'),/No pude verificar/)
});
test('Las cuentas solo admiten operaciones completas y preservan la base del porcentaje',()=>{
 assert.equal(calcular39('¿Cuánto es 12,5 % de 80?').datos.resultado,10);
 assert.equal(calcular39('¿Qué porcentaje representa 5 de 20?').datos.resultado,25);
 assert.equal(calcular39('0 / 0').estado,'conflicto');
 assert.equal(calcular39(' ¿cuánto es 2 + 3 * 4?'),null);
 assert.equal(calcular39('en la versión 13-2'),null);
 assert.equal(calcular39('2 + 3, luego resta 1'),null);
 assert.match(ensayo39(),/20 %.*25 %/);
 const {q}=contexto();
 assert.match(q('¿Qué habilidades tienes?'),/1065|1.065/);
 assert.match(q('¿En qué fallaste más?'),/residuos.*75\.596/)
});
function nueva(id,n,mala=false){
 const filas=[[3,4,-6],[9,1,7],[-6,3,8],[7,9,-1],[12,9,6],[1,0,-19],[13,24,-6],[31,-7,1],[-3,21,18],[24,9,3]].map(([a,b,c],i)=>[[a+n,b,c],2*(a+n+b+c)+(mala&&i===9?1:0)]);
 return {id,ajuste:filas.slice(0,4),control:filas.slice(4)}
}
const correr=(p,t,guardar)=>resolverLote35([t],p,{hilos:2,reloj:()=>1800000000000,guardar});
test('Una refutación cambia la estrategia. Se recupera el atajo tras un examen nuevo y limpio',async()=>{
 let p=perfil();
 assert.equal((await correr(p,nueva('suma',0))).puntosNuevos,1);
 const falla=await correr(p,nueva('control',40,true));
 assert.equal(falla.puntosNuevos,0);assert.deepEqual(falla.tareas[0].metodos,['memoria']);
 assert.equal(p.criterio39.metodos.memoria.fallos,1);
 assert.match(metacognicion39().turno('/errores',p),/contrastaré 1/);
 const previo=structuredClone(p.criterio39),flujo=structuredClone(p.flujo35);
 p=cargar37(JSON.parse(JSON.stringify(p)));
 const repetida=await correr(p,nueva('otro',40,false));
 assert.equal(repetida.puntosNuevos,0);
 assert.equal(repetida.tareas[0].estado,'control ya refutado');
 assert.deepEqual(p.criterio39,previo);assert.deepEqual(p.flujo35,flujo);
 const prueba=await correr(p,nueva('libre',80));
 assert.equal(prueba.puntosNuevos,1);
 assert.equal(prueba.tareas[0].revisadaPorAntecedente,true);
 assert.ok(prueba.tareas[0].metodos.includes('inducir'));
 assert.deepEqual(p.criterio39.metodos.memoria,{aciertos:1,fallos:1});
 assert.equal(p.criterio39.revisiones,1);
 assert.deepEqual((await correr(p,nueva('brisa',120))).tareas[0].metodos,['memoria'])
});
test('El historial de errores también se revierte si falla el guardado',async()=>{
 const p=perfil(),antes=structuredClone(p),error=()=>{throw Error('disco lleno')};
 await assert.rejects(correr(p,nueva('norte',0,true),error),/disco lleno/);
 assert.deepEqual(p,antes);
 await correr(p,nueva('norte',0,true));
 const guardado=structuredClone(p);
 await assert.rejects(correr(p,nueva('sur',40),error),/disco lleno/);
 assert.deepEqual(p,guardado);
 p.topics.paused=true;
 await assert.rejects(correr(p,nueva('nube',80)),/detenida/);
 assert.deepEqual(p.criterio39,guardado.criterio39)
});
test('Historial acotado. Rechaza datos extraños, texto libre y conteos imposibles',()=>{
 const c=leerCriterio39();
 for(let i=0;i<82;i++)observar39(c,'directo',['afin',['f',2],2,i],false,false);
 assert.equal(c.alertas.length,64);assert.deepEqual(leerCriterio39(c),c);
 for(const v of [null,{...c,texto:'q'},{...c,alertas:[c.alertas[0],c.alertas[0]]},{...c,revisiones:99},{...c,metodos:{mal:{aciertos:1,fallos:1}}}]){
  assert.throws(()=>leerCriterio39(v),/incompatible/)
 }
});
test('Explica para qué usó la herramienta y reevalúa objeciones sin cambiar los operandos',()=>{
 const {q}=contexto();
 assert.match(q('ahora sí, calcula el 20% de 100'),/= 20/);
 assert.match(q('¿Por qué elegiste esa herramienta?'),/aritmética exacta.*20/);
 assert.match(q('Es incorrecto, son 24'),/otro resultado.*20/);
 assert.match(q('¿Seguro que son 20?'),/Coincide/);
 assert.match(q('¿Cuánto es 2 entre 3?'),/≈ 0,666/);
 assert.ok(q('/revisa').includes('2 / 3'));
 q('Ahora tarda 42 segundos, ¿cuánto mejoró?');
 assert.match(q('¿Qué dato falta?'),/inicial/);
 q('Antes tardaba 84 segundos');
 assert.match(q('¿Por qué ese método?'),/unidades.*50 %/);
 assert.match(q('¿Fue porque usaste el flow?'),/causa/)
});
test('Distingue afirmaciones comprobables de preguntas sin resultado propuesto',()=>{
 const {q}=contexto();
 assert.match(q('¿Es verdad que 2 + 2 = 5?'),/^No\. 2 \+ 2 = 4/);
 assert.match(q('Comprueba si 9 dividido entre 2 da 4,5'),/^Sí\./);
 assert.match(q('8 dividido entre 0 = 4'),/dividir entre cero/);
 assert.equal(q('La versión de ayer era 2.0 = estable'),null)
});
test('Evita sumar horarios cuando se pidió comparar y no se puede identificar una referencia',()=>{
 const m=metacognicion39({medidas:()=>null,catalogo:()=>null,cuenta:()=>null});
 assert.match(m.turno('Trabajé 30 h y 7 h en etapas distintas. ¿Qué porcentaje mejoré?'),/referencia/);
 assert.equal(m.turno('Tengo 30 h más otro turno de 7 h.'),null);
 assert.equal(m.turno('/idea Comparar porcentaje entre 5 y 10'),null)
});
test('Fuzz de enrutamiento, 300 sesiones con cambio de herramienta y corrección',()=>{
 let valor=183026;
 const azar=n=>{valor=(Math.imul(1664525,valor)+1013904223)>>>0;return valor%n};
 for(let i=0;i<300;i++){
  const q=metacognicion39().turno;
  const x=1+azar(90),y=1+azar(90);
  assert.match(q('Pasé de 100 s a '+x+' s. ¿Cuánto mejoré?'),new RegExp(' '+(100-x)+' %'));
  const a=azar(95),b=azar(95);
  const calculado=a*a+b*b+Number(a%2===0)+Number(b%2===0)+Math.max(a,b);
  assert.match(q('Aplica r00001j a ['+a+','+b+']'),new RegExp(' '+calculado+'[.]'));
  assert.ok(q('/revisa').includes('coinciden en '+calculado));
  assert.match(q('¿Cuánto es '+x+' + '+y+'?'),new RegExp('= '+(x+y)+'[.]'));
  assert.match(q('¿Estás seguro?'),/Aritmética/);
  assert.equal(q('/nuevo'),null);
  assert.match(q('/revisa'),/No tengo/)
 }
});
test('Separa el nombre de una proporción del porcentaje que el usuario propone como conclusión',()=>{
 const {q}=contexto();
 for(const indicador of ['aciertos','ocupación','tasa de éxito']){
  const salida=q('¿Seguro que pasar de 20 % de '+indicador+' a 26 % es ganar el 6 %? Distingue los puntos porcentuales del aumento relativo.');
  assert.match(salida,/^No\./);assert.match(salida,/6 puntos porcentuales/);assert.match(salida,/30 %/);
 }
 assert.match(q('Pasamos de 50 % de asistencia a 60 % de asistencia. ¿Cuánto cambió?'),/10 puntos porcentuales/);
 assert.match(q('Pasé de 20 % de éxitos a 26 % de fallos. ¿En qué porcentaje cambió?'),/indicadores distintos/)
});
