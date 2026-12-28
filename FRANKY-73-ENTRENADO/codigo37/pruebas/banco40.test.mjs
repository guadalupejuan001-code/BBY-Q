import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {resolver40} from '../app/sintesis40.mjs';
import {buscarBanco40,estadoBanco40,memoriaBanco40,evidencia40,balance40} from '../app/banco40.mjs';
import {pregunta40} from '../app/dudas40.mjs';
import {computar40,exportar40} from '../app/lenguaje40.mjs';
import {inventar40,patron40} from '../app/inventar40.mjs';
import {campana40} from '../app/investigacion40.mjs';
import {taller40} from '../app/taller40.mjs';
const d=JSON.parse(readFileSync(new URL('../app/datos/inventos40.json',import.meta.url)));
test('El banco íntegro cuadra con las tareas verificadas y la clasificación de dudas',()=>{
 const formas=new Set(),ast=new Set();
 let aciertos=0;
 for(const [i,[a,n,t]] of d.programas.entries()){
  assert.deepEqual(buscarBanco40('B'+(i+1)),a);
  assert.deepEqual(evidencia40(a),{aciertos:n,tareas:t});
  assert.ok(n>0&&n<=t);aciertos+=n;
  formas.add(patron40(a));ast.add(JSON.stringify(a))
 }
 assert.equal(aciertos,d.resueltas);
 assert.equal(d.resueltas+d.fallos+d.abstenciones,d.total);
 assert.equal(d.conteo.ambiguas.fallos+d.conteo.sinDiscrepancia.fallos,d.fallos);
 assert.equal(formas.size,d.estructuras);assert.equal(ast.size,d.programas.length);
 for(const id of ['B0','B2e2',' b1','B'+(ast.size+1),null,{}])assert.equal(buscarBanco40(id),null);
 assert.match(estadoBanco40(),/B1/);assert.match(balance40(),/duda40/);
 assert.match(pregunta40(String(d.fallos)),/La regla elegida falló/);
 assert.match(pregunta40('0'),/Elige/);
 const p=memoriaBanco40();assert.equal(p.length,24);p[0][0]='x';
 assert.notEqual(buscarBanco40('B1')[0],'x')
});
test('Combina y pondera sin Flow, al retroceder el reloj y tras vencer las tres horas de refuerzo',()=>{
 const c=campana40(),a=buscarBanco40('B1'),t=8000;
 assert.equal(c.plan(t).capacidad,6);assert.equal(c.plan(t).combinar,true);assert.equal(c.plan(t).refuerzo,false);
 const resp={a,superaPrimera:true,exactas:1,candidatas:[{a}]};
 c.registrar(Array(12).fill(resp),t);
 assert.equal(c.plan(t).capacidad,24);assert.equal(c.plan(t).combinar,true);assert.equal(c.plan(t).refuerzo,true);
 for(const h of [t-1,t+10800000]){
  assert.equal(c.plan(h).capacidad,6);assert.equal(c.plan(h).combinar,true);assert.equal(c.plan(h).refuerzo,false);
  assert.deepEqual(c.plan(h).memoria,[a])
 }
 const sin=campana40({flow:false});
 sin.registrar(Array(12).fill(resp),t);
 const base=sin.plan(t);
 assert.equal(base.combinar,true);assert.equal(base.refuerzo,false);assert.equal(base.intensidad,0);
 assert.equal(base.apoyo.patrones[patron40(a)],12);
 assert.deepEqual(base.memoria,[a]);
 assert.deepEqual(sin.elegir([{a:buscarBanco40('B2')},{a}]).a,a)
});
test('La memoria transfiere la estructura cuando cambia una constante en los dos presupuestos',()=>{
 const origen=['+',['f',0],['%',['f',1],['k',6]]];
 const meta=['+',['f',0],['%',['f',1],['k',17]]];
 const datos=Array.from({length:18},(_,i)=>[i*7-40,12-i,i*i-5,-i*3]);
 const ajuste=datos.slice(0,12).map(x=>[x,computar40(meta,x)]);
 for(const flow of [false,true]){
  const r=inventar40(ajuste,{flow,memoria:[origen],profundidad:0});
  assert.equal(r.via,'transferencia');
  for(const x of datos.slice(12))assert.equal(computar40(r.a,x),computar40(meta,x))
 }
});
test('La consola aplica y genera programas reutilizables con signos negativos',()=>{
 const t=taller40(),p={},inicial=structuredClone(p);
 assert.match(t.turno('/duda40 15',p),/alternativa/);
 assert.match(t.turno('/aplicar40 B1 [9,4,7,8]',p),/= 3$/);
 assert.match(t.turno('/aplicar40 B1 [9,4,7,-8]',p),/= 0$/);
 assert.equal(runInNewContext(exportar40(buscarBanco40('B1'))+'\nprograma40([9,4,7,8])'),3);
 assert.deepEqual(p,inicial)
});
test('El taller transfiere tres operandos a un reto distinto y verifica extrapolaciones',()=>{
 let sem=40;
 const azar=()=>{sem=(Math.imul(1664525,sem)+1013904223)>>>0;return sem>>>10};
 const xs=()=>Array.from({length:5+azar()%12},()=>azar()%91-45);
 const y=x=>x.reduce((s,v)=>s+v,0)+Math.max(...x)%17;
 const pares=Array.from({length:16},()=>{let x=xs();return [x,y(x)]});
 const r=resolver40(pares,{memoria:[buscarBanco40('B1')],transferir:true});
 assert.ok(r.a);assert.equal(r.via,'transferencia');
 for(let k=0;k<128;k++){const x=xs();assert.equal(computar40(r.a,x),y(x))}
});
