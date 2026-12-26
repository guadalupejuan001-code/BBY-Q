import test from 'node:test';
import assert from 'node:assert/strict';
import {medir39} from '../app/magnitudes39.mjs';
const primera='Si mi máquina ahora tarda 80 segundos en vez de 100, ¿cuánto mejoró?';
const ver=(s,p)=>{
 const r=medir39(s,p);
 assert.equal(r?.estado,'verificada',s+' → '+JSON.stringify(r));
 assert.ok(r.prueba.length&&r.respuesta.length);
 assert.deepEqual(JSON.parse(JSON.stringify(r.datos)),r.datos);
 assert.doesNotMatch(r.respuesta+r.prueba,/NaN|Infinity|undefined/);
 return r
};
const cerca=(actual,esperado,motivo)=>{
 if(esperado===null)return assert.equal(actual,null,motivo);
 assert.ok(Number.isFinite(actual)&&Math.abs(actual-esperado)<1e-8*Math.max(1,Math.abs(esperado)),
  motivo+' → '+actual+' frente a '+esperado)
};

test('tiempo y rendimiento responden a preguntas distintas',()=>{
 const t=ver(primera);
 assert.deepEqual(t.calculo,{inicio:100,fin:80,unidad:'s',diferencia:-20,porcentaje:-20,puntos:null,
  factor:.8,porcentajeRendimiento:25,factorRendimiento:1.25});
 assert.match(t.respuesta,/^El tiempo bajó un 20 %/);
 const r=ver('¿Y en velocidad?',t.datos);
 assert.match(r.respuesta,/^Para el mismo trabajo, la velocidad subió un 25 %/);
 assert.match(ver('¿Cuánto tiempo ahorré?',r).respuesta,/20 s/);
 assert.equal(t.datos.objetivo,'cambio')
});
test('correcciones, sustituciones, inversión y contexto serializado',()=>{
 const previo=ver('¿Y en velocidad?',ver(primera));
 const t=ver('corrijo, al principio eran 120',JSON.parse(JSON.stringify(previo.datos)));
 assert.equal(t.calculo.inicio,120);assert.equal(t.calculo.fin,80);
 assert.equal(t.calculo.porcentajeRendimiento,50);
 const u=ver('perdón el final era 70',t);
 assert.equal(u.calculo.fin,70);assert.equal(u.calculo.inicio,120);
 const v=ver('y si fueran 60',u.datos);
 assert.equal(v.calculo.porcentaje,-50);
 const w=ver('al revés',v);
 assert.equal(w.calculo.porcentaje,100);assert.equal(w.calculo.porcentajeRendimiento,-50);
 assert.match(ver('¿y en porcentaje?',w).respuesta,/^El tiempo subió un 100 %/);
 assert.equal(ver('de 100 a 80, perdón el final era 60').calculo.fin,60);
 assert.equal(previo.datos.inicio.valor,100)
});
test('pide solo el dato que falta, admite respuesta abreviada y cambio de asunto',()=>{
 const f=medir39('ahora tarda 80 segundos, ¿cuánto mejoró?');
 assert.equal(f.estado,'faltan');assert.equal(f.datos.inicio,null);assert.match(f.respuesta,/inicial/);
 assert.equal(ver('antes tardaba 100',f.datos).calculo.porcentaje,-20);
 assert.equal(ver('100 s',f).calculo.porcentaje,-20);
 const t=medir39('Antes tardaba 120 s, ¿cuánto mejoré?');
 assert.equal(t.estado,'faltan');assert.equal(t.datos.fin,null);
 assert.equal(ver('90',t.datos).calculo.porcentaje,-25);
 assert.equal(medir39('¿Qué significa velocidad en física?',f),null);
 assert.equal(medir39('¿Quién inventó la rueda?',f),null)
});
test('distingue porcentajes relativos y puntos porcentuales',()=>{
 const t=ver('pasó de 20 % a 25 %, ¿subió 5 %?');
 assert.equal(t.calculo.coincideDeclaracion,false);
 assert.equal(t.calculo.puntos,5);assert.equal(t.calculo.porcentaje,25);
 assert.match(t.respuesta,/^No\. .*5 puntos porcentuales.*25 %/);
 const u=ver('¿y en porcentaje?',t);
 assert.match(u.respuesta,/^El cambio relativo fue del 25 %/);
 assert.match(ver('¿y en puntos porcentuales?',u).respuesta,/^La proporción subió 5 puntos/);
 assert.equal(ver('de 40 por ciento a 35 %, ¿bajó 5 puntos porcentuales?').calculo.coincideDeclaracion,true);
 assert.equal(ver('de 55 minutos a 40 minutos, ¿es un 27,27 % menos?').calculo.coincideDeclaracion,true);
 assert.equal(ver('de 80 a 84, ¿subió un 5 %?').calculo.coincideDeclaracion,true)
});
test('tiempos, duraciones compuestas y tasas mixtas',()=>{
 assert.equal(ver('Pasó de un minuto a 45 s.').calculo.porcentaje,-25);
 assert.equal(ver('de 2 min y 30 segundos a 1 min 15 s').calculo.porcentaje,-50);
 assert.equal(ver('de 100 ms a 0,2 segundos').calculo.porcentaje,100);
 assert.equal(ver('de 2 tareas por segundo a 90 tareas/min').calculo.porcentajeRendimiento,-25);
 assert.equal(ver('de 120 consultas por minuto a 3 consultas/s').calculo.porcentaje,50);
 assert.equal(ver('antes resolvía 20 tareas en 10 s y ahora 30 en 10 s').calculo.porcentaje,50);
 assert.equal(ver('de 240 tareas en 2 minutos a 3 tareas en 1 s').calculo.porcentaje,50);
 assert.equal(ver('de 60 por minuto a 2 por segundo').calculo.porcentaje,100);
 assert.equal(ver('de 1,5 h a 45 min').calculo.porcentaje,-50)
});
test('cero no genera cocientes ficticios y el empate no es mejora',()=>{
 for(const v of ['de 0 a 20','de 0 a 0','pasó de 0 % a 15 %','de 0 s a 10 s',
   'pasé de cero consultas por minuto a 9. ¿Cuál fue el porcentaje de aumento?', 'de cero % a 2 %']){
  const r=ver(v);assert.equal(r.calculo.porcentaje,null);assert.equal(r.calculo.factor,null);assert.match(r.respuesta,/cero/)
 }
 const n=ver('de 40 s a 0 s');assert.equal(n.calculo.porcentaje,-100);assert.equal(n.calculo.porcentajeRendimiento,null);
 const empate=ver('antes 1 minuto y ahora 60 s');
 assert.equal(empate.calculo.porcentaje,0);assert.equal(empate.calculo.porcentajeRendimiento,0)
});
test('el singular mantiene su denominador aunque cambie el intervalo de la tasa',()=>{
 const r=ver('Sacaba 15 piezas por minuto y ahora 1 pieza por segundo. ¿En qué porcentaje aumentó mi tasa?');
 assert.equal(r.calculo.porcentaje,300);assert.equal(r.calculo.inicio,.25);assert.equal(r.calculo.fin,1);
 assert.equal(r.datos.fin.unidad,'piezas/s');
 for(const [singular,plural] of [['pieza','piezas'],['solicitud','solicitudes'],['tarea','tareas'],['imagen','imágenes'],
    ['operación','operaciones'],['unidad','unidades'],['error','errores'],['token','tokens'],['petición','peticiones']]){
  const texto='de 1 '+singular+'/s a 45 '+plural+'/min';
  assert.equal(ver(texto).calculo.porcentaje,-25,texto);
  const inverso='de 30 '+plural+' por minuto a 1 '+singular+' por segundo';
  assert.equal(ver(inverso).calculo.porcentaje,100,inverso)
 }
 assert.equal(ver('de una tarea por segundo a 180 tareas por minuto').calculo.porcentaje,200);
 assert.equal(ver('De 1 petición por segundo a 120 por minuto').calculo.porcentaje,100)
});
test('una unidad explícita no admitida nunca hereda la de la otra cifra',()=>{
 for(const s of ['de 16 litros a 20 segundos', 'de 2 ms a 3 barriles', 'de 1 pieza/s a 75 tornillos/min',
  'antes 3 tareas por segundo y ahora 4 tareas por semana','de 2 vatios a 5 %']){
  const r=medir39(s);assert.equal(r?.estado,'conflicto',s);
  assert.match(r.respuesta,/comparar.*unidad/);assert.equal(r.calculo,undefined)
 }
 assert.equal(medir39('perdón, el final era 12 metros',ver(primera)).estado,'conflicto')
});
test('los marcadores temporales pueden seguir a una cifra o precederla',()=>{
 for(const s of [
  'El reloj indicó 0,4 segundos al inicio y marcó 100 ms ahora. ¿Qué porcentaje ahorré?',
  'Compara 400 ms al principio con 0,1 segundos al final.',
  'Medí 100 ms al cierre y 0,4 s al principio. ¿En qué porcentaje bajó el tiempo?',
  'Observé 400 ms antes, 0,1 s ahora. ¿Cómo cambió el tiempo?',
  'La demora era de 400 ms y la dejé en 0,1 s. ¿Cuánto cayó en porcentaje?'
 ])assert.equal(ver(s).calculo.porcentaje,-75,s);
 assert.equal(medir39('Registré 45 MB/s al principio y 50 km/h al final. ¿Qué mejora hay?').estado,'conflicto');
 for(const s of ['Tardaba 50 s y 10 s adicionales. ¿Cuál era la duración total?',
   'Tengo 90 tareas y 3 minutos para hacerlas. ¿Cuál es mi porcentaje?',
   'Tardaba 8 s. Tenía 1 s libre. ¿Cuánto mejoró?'])
  assert.notEqual(medir39(s)?.estado,'verificada',s)
});
test('con dos mediciones basta nombrar el sujeto y su unidad una vez',()=>{
 assert.equal(ver('El primer ciclo tuvo 0 solicitudes por hora. El siguiente, 90. ¿Qué porcentaje creció?').calculo.porcentaje,null);
 assert.equal(ver('Acertábamos el 50 % y ahora acertamos el 30 %. ¿Qué cambio relativo hubo?').calculo.porcentaje,-40);
 const resultado=ver('El servidor enviaba 30 archivos/s y pasó a 45 archivos/s. ¿Cuánto creció?');
 assert.equal(resultado.calculo.porcentaje,50);
 assert.equal(ver('¿Y si en lugar de 45 fueran 36 archivos/s?',resultado).calculo.porcentaje,20);
 assert.equal(ver('Por hora despachábamos 45 paquetes y ahora sale 1 paquete/min. ¿Cuánto aumentó?').calculo.factor,4/3);
 assert.equal(ver('Cada segundo salen 5 piezas. Ahora son 240 piezas por minuto. ¿Qué variación hubo?').calculo.porcentaje,-20)
});
test('reserva la atribución causal, aunque la comparación sea calculable',()=>{
 const r=ver('Gracias al flow bajé de 100 ms a 80 ms. ¿Cuánto mejoró?');
 assert.ok(r.datos.causa);assert.match(r.respuesta,/20 %.*no demuestra la causa/);
 assert.equal(ver(primera).datos.causa,false)
});
test('cambios de unidad solicitados y sustituciones con dos cantidades',()=>{
 const prev=ver('Antes tardaba 5 minutos, ahora 4 min');
 assert.match(ver('¿Y en segundos?',prev).respuesta,/60 s/);
 assert.equal(ver('Sustituye 240 segundos por 2 minutos',prev).calculo.porcentaje,-60);
 assert.equal(ver('¿Y si en vez de 4 fueran 3?',prev).calculo.porcentaje,-40);
 assert.equal(ver('¿Y si fueran 3 en vez de 4?',prev).calculo.porcentaje,-40);
 assert.equal(ver('Perdón, no eran 5, eran 8',prev).calculo.porcentaje,-50);
 assert.equal(medir39('Reemplaza 9 por 7',prev).estado,'conflicto');
 assert.equal(medir39('Reemplaza 5 por 6',ver('de 5 a 5')).estado,'conflicto')
});
test('factores de velocidad y duración, tasas por intervalos y valoración del cambio',()=>{
 const t=ver('Un render pasó de 210 s a 140 s. ¿Por qué factor creció su velocidad?');
 assert.equal(t.datos.causa,false);
 assert.match(t.respuesta,/1,5 veces/);
 assert.match(ver('Mis tiempos pasaron de 40 a 60 segundos, ¿cuántas veces dura?').respuesta,/1,5 veces/);
 assert.match(ver('Pasé de 30 s a 40 s. ¿Mejoré o empeoré?').respuesta,/empeoró/);
 const u=ver('Antes recibía 360 peticiones por hora y ahora recibo 5 por minuto');
 cerca(u.calculo.porcentaje,-100/6,'tasas equivalentes');
 const v=ver('Hacíamos 18 piezas en 3 minutos y ahora 36 piezas en 4 minutos. ¿Cuánto aumentó el rendimiento?');
 assert.equal(v.calculo.porcentajeRendimiento,50);
 assert.equal(medir39('pasé de 5 segundos a 3 kilómetros').estado,'conflicto')
});
test('mantiene el objetivo de seguimiento y diferencia un porcentaje de una subida en puntos',()=>{
 const r=ver('El porcentaje de éxito pasó del 12 % al 18 %. ¿Subió un 6 %?');
 assert.equal(r.calculo.coincideDeclaracion,false);
 assert.match(r.respuesta,/6 puntos porcentuales/);
 assert.equal(r.calculo.porcentaje,50);
 const z=ver('de 18 a 24 tareas por segundo. ¿En qué porcentaje subió?');
 const t=ver('Corrijo, al final fueron 27',z);
 assert.match(ver('Entonces ¿cuánto subió en porcentaje?',t).respuesta,/50 %/);
 assert.match(ver('Perdón, al final fueron 9. ¿Cuánto ahorré?',t).respuesta,/50 %/)
});
test('ignora distractores y no decide arbitrariamente entre valores en conflicto',()=>{
 const x=ver('En 2026, con 4 hilos y 23 pruebas, FRANKY-38 pasó de 2 min a 45 s. ¿Cuánto mejoró?');
 assert.equal(x.calculo.inicio,120);assert.equal(x.calculo.fin,45);
 assert.equal(ver('Antes con 3 hilos tardaba 20 s, ahora con 5 hilos tarda 15 s').calculo.porcentaje,-25);
 for(const s of ['de 80 ms a 30 tareas/s','antes 10 y ahora 20 y ahora 30','antes 100 s, ahora 80 o 60 s',
  'de 20 % a 3 s','de 10 a 20, pero el final era 30','de 1 s a -2 s','de 3 kg a 7 s']){
  const r=medir39(s);assert.equal(r?.estado,'conflicto',s);assert.equal(r.calculo,undefined)
 }
 for(const s of ['me siento mejor','tengo 2 hilos y 8 núcleos','dime 3 chistes','¿cuánto es el 25 % de 100?',
  'mejorar el flujo','el día 4 de 2025','suma 20 y 25','FRANKY 39','¿y en porcentaje?','¿y en velocidad?','al revés'])
  assert.equal(medir39(s),null,s)
});
function azar(semilla){
 return n=>{semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return Math.floor(semilla*n/2**32)}
}
test('fuzz funcional reproducible de 400 tiempos con ruido, inversión y corrección',()=>{
 const r=azar(20261216);
 const unidades=[['s',1],['segundos',1],['ms',.001],['minutos',60],['min',60],['milisegundos',.001],['h',3600]];
 const numero=x=>r(2)?String(x).replace('.',','):String(x);
 for(let k=0;k<400;k++){
  const [u,m]=unidades[r(unidades.length)],[v,n]=unidades[r(unidades.length)];
  const x=k%29?r(10000)/10:0,y=k%31?r(10000)/10:0;
  const a=numero(x)+' '+u,b=numero(y)+' '+v;
  const s='En '+(2000+r(26))+' con '+(r(8)+1)+' hilos, '+[
   'pasé de '+a+' a '+b, 'antes tardaba '+a+', ahora '+b,
   'ahora tarda '+b+' en vez de '+a,'bajé de '+a+' a '+b
  ][r(4)]+', ¿cuánto cambió?';
  const t=ver(s),c=t.calculo;
  cerca(c.porcentaje,x?100*(y*n/(x*m)-1):null,s);
  cerca(c.porcentajeRendimiento,x&&y?100*(x*m/(y*n)-1):null,s);
  cerca(c.diferencia,(y*n-x*m)/Math.min(m,n),s);
  const z=r(100);
  cerca(ver('corrijo, al final eran '+z,t).calculo.porcentaje,x?100*(z*n/(x*m)-1):null,s);
  cerca(ver('al revés',t.datos).calculo.porcentaje,y?100*(x*m/(y*n)-1):null,s)
 }
});
test('fuzz funcional reproducible de 200 tasas, porcentajes y cruces incompatibles',()=>{
 const r=azar(988711);
 for(let i=0;i<200;i++){
  const x=r(101),y=r(101);
  const s='de '+x+' tareas/min a '+y+' tareas/s';
  const t=ver(s);
  cerca(t.calculo.porcentaje,x?(60*y/x-1)*100:null,s);
  cerca(t.calculo.porcentajeRendimiento,t.calculo.porcentaje,s);
  const p=ver('de '+x+' % a '+y+' %').calculo;
  cerca(p.puntos,y-x,s);cerca(p.porcentaje,x?(y/x-1)*100:null,s);
  assert.equal(medir39('de '+x+' ms a '+y+' tareas/s').estado,'conflicto')
 }
});
