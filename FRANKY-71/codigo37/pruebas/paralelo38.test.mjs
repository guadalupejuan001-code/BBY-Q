import test from 'node:test';
import assert from 'node:assert/strict';
import {cargar37,franky37} from '../app/franky37.mjs';
import {resolverLote35,medirParalelo35} from '../app/paralelo35.mjs';
import {lote35} from './lote35.mjs';

const perfil=()=>cargar37({topics:{paused:false},tasks:{}});
const reloj=()=>1800000000000;
function tarea(id,entradas,fn){
 const filas=entradas.map(x=>[x,fn(...x)]);
 return {id,ajuste:filas.slice(0,-6),control:filas.slice(-6)}
}
const sumar=(a,b)=>a+b;

test('Distingue intervalos de métodos, tareas y tareas cuya pasada se verificó',()=>{
 const intervalo=(id,inicio,fin,revision=false)=>({id,inicio,fin,revision});
 const traza=[intervalo('a',0,10),intervalo('a',1,6),intervalo('b',2,6),
   intervalo('c',6,9),intervalo('d',3,6),intervalo('d',12,13,true),intervalo('e',10,10)];
 const historial=['a','b','c','d'].map(id=>({id,estado:id==='c'?'refutada por control reservado':'verificada',revisada:id==='d'}));
 const r=medirParalelo35(traza,historial);
 assert.equal(r.maximoSimultaneo,4);assert.equal(r.maximoTareasSimultaneas,3);
 assert.equal(r.maximoTareasVerificadasSimultaneas,2);assert.equal(r.tiempoActivoMs,11);
 assert.deepEqual(r.histogramaTareasMs,[0,4,4,3,0,0,0,0,0]);
 assert.deepEqual(r.histogramaMetodosMs,[0,3,4,1,3,0,0,0,0]);
 assert.equal(medirParalelo35([],[]).maximoTareasSimultaneas,0)
});

test('Un único problema permite múltiples métodos y la reutilización directa no consume hilos',async()=>{
 const p=perfil(),t=lote35()[0],opts={reloj,hilos:3,grupos:8,trazas:true};
 const primera=await resolverLote35([t],p,opts),segunda=await resolverLote35([t],p,opts);
 assert.equal(primera.intervalos.length,3);assert.equal(primera.maximoTareasSimultaneas,1);
 assert.equal(primera.maximoTareasVerificadasSimultaneas,1);assert.equal(primera.hilosUsados,3);
 assert.equal(segunda.intervalos.length,0);assert.equal(segunda.tiempoActivoMs,0);
 assert.equal(segunda.maximoTareasVerificadasSimultaneas,0);
 assert.equal(segunda.puntosNuevos,0);assert.equal(segunda.directas,1)
});

test('Control de flow conserva memoria y recompensas. Solo fija el tamaño de transferencia',async()=>{
 const p=perfil(),q=perfil(),t=lote35().slice(0,10);
 const opts={reloj,hilos:2,grupos:8};
 const a=await resolverLote35(t,p,opts),b=await resolverLote35(t,q,{...opts,flow:false});
 assert.ok(!('intervalos'in a));assert.ok(a.tareas.slice(0,8).every(v=>v.capacidad===6));
 assert.deepEqual(a.tareas.slice(8).map(v=>v.capacidad),[22,22]);
 assert.ok(b.tareas.every(v=>v.capacidad===6));
 assert.deepEqual(p,q);assert.equal(p.flujo35.logros,10);
 const c=await resolverLote35(t,q,{...opts,flow:false});
 assert.equal(c.directas,10);assert.equal(c.puntosNuevos,0);
 assert.equal(c.maximoTareasSimultaneas,0)
});

test('No admite bloques inválidos o valores no booleanos y no cambia el perfil',async()=>{
 const p=perfil(),inicial=structuredClone(p),l=[lote35()[0]];
 for(const opciones of [{grupos:0},{grupos:1.5},{grupos:9},{flow:'false'},{trazas:1}]){
  await assert.rejects(resolverLote35(l,p,opciones));
  assert.deepEqual(p,inicial)
 }
});

test('La mitad auxiliar puede refutar un atajo del cuaderno y dejar una opción válida en la memoria',async()=>{
 const p=perfil(),opts={reloj,hilos:1};
 const a=tarea('maximo',[[15,67],[222,4],[78,5],[1,99],[24,14],[18,19],[16,3],[7,18],[10,60],[3,6],[40,1],[3,99]],Math.max);
 await resolverLote35([a],p,opts);
 const ia=franky37({reloj}),q=s=>ia.turno(s,p,{},()=>{});
 q('/idea Totales');
 q('/tabla '+JSON.stringify({ajuste:[[3,1,2],[9,4,5],[10,6,4],[12,10,2]],control:[[20,5,15],[17,7,10],[18,8,10]]}));
 const b=tarea('otra',[[3,0],[0,8],[5,0],[0,2],[4,0],[0,6],[25,3],[2,27],[4,50],[3,16],[20,2],[46,11]],Math.max);
 const r=await resolverLote35([b],p,opts);
 assert.equal(r.verificadas,1);assert.equal(r.directas,1);assert.equal(r.tareas[0].formula,'máximo')
});

test('Un ajuste de otro trabajador no puede contar como examen nuevo en el mismo bloque',async()=>{
 const base=Array.from({length:21},(_,i)=>[i+1,31-i*2]);
 const una=tarea('uno',base.slice(0,12),sumar),dos=tarea('dos',base.slice(9),sumar);
 for(const lote of [[una,dos],[dos,una]]){
  const p=perfil(),r=await resolverLote35(lote,p,{hilos:2,reloj});
  assert.equal(r.puntosNuevos,1);assert.equal(r.verificadas,2);
  assert.equal(r.tareas.find(t=>t.id==='uno').puntos,0);
  assert.equal(r.tareas.find(t=>t.id==='dos').puntos,1)
 }
});

test('Una combinación recién verificada abre un último intento para sus dependientes, sin repetir el examen de las refutadas',async()=>{
 const lote=lote35(3809),tomar=id=>lote.find(t=>t.id===id);
 const profunda=tomar('marea');profunda.id='profunda';
 const y=x=>x.reduce((s,v,i)=>s+v*v+Number(v%2===0)+(i?Math.abs(v-x[i-1]):0),0)+Math.min(...x);
 for(const par of profunda.ajuste.concat(profunda.control))par[1]=y(par[0]);
 const grupo=[profunda,tomar('faro'),tomar('coral'),tomar('alba'),tomar('roble'),tomar('cobre')];
 const opts={hilos:4,grupos:8,reloj,trazas:true};
 const base=await resolverLote35(grupo,perfil(),{...opts,reconsiderar:false});
 assert.equal(base.tareas[0].estado,'sin solución verificada');
 const p=perfil(),r=await resolverLote35(grupo,p,opts);
 assert.equal(r.tareas[0].estado,'verificada');assert.equal(r.tareas[0].pasada,2);
 assert.equal(r.tareas[0].metodo,'transferir');assert.ok(r.tareas[0].usa.includes('faro'));
 assert.deepEqual(r.tareas[0].metodos,['transferir']);
 assert.equal(r.tareas[1].pasada,1);assert.equal(r.recuperadasPorReglaNueva,1);
 assert.equal(r.tareas[5].estado,'refutada por control reservado');
 assert.ok(r.intervalos.filter(t=>t.id==='cobre').every(t=>t.pasada===0));
 assert.equal(r.puntosNuevos,5);
 assert.equal((await resolverLote35(grupo,p,opts)).puntosNuevos,0)
});
test('El pico de tareas aprobadas solo cuenta la pasada que produjo la respuesta',()=>{
 const intervalos=[{id:'a',inicio:3,fin:6,revision:true,pasada:1},{id:'a',inicio:7,fin:9,revision:true,pasada:2},{id:'b',inicio:3,fin:6,revision:false,pasada:0}];
 const r=medirParalelo35(intervalos,[{id:'a',estado:'verificada',revisada:true,pasada:2},{id:'b',estado:'verificada'}]);
 assert.equal(r.maximoTareasSimultaneas,2);assert.equal(r.maximoTareasVerificadasSimultaneas,1)
});
