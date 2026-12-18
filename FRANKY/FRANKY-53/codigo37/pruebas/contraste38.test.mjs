import test from 'node:test';
import assert from 'node:assert/strict';
import {cargar37} from '../app/franky37.mjs';
import {resolverLote35} from '../app/paralelo35.mjs';
import {contraste38} from '../app/contraste38.mjs';
import {entrada37} from '../app/registro37.mjs';
import {lote35} from './lote35.mjs';
const perfil=()=>cargar37({topics:{},tasks:{}});
const correr=(p,t)=>resolverLote35([t],p,{hilos:1,reloj:()=>1_800_000_000_000});
function sesgo(){
 const filas=Array.from({length:14},(_,i)=>[[10+i,11+i,12+i],10+i]);
 return {id:'origen',ajuste:filas.slice(0,8),control:filas.slice(8)}
}

test('Una duda concreta deja los controles intactos hasta recibir una observación informativa',async()=>{
 const t=sesgo(),p=perfil();
 const inicial=structuredClone(p.flujo35);
 const r=await correr(p,t),q=r.tareas[0];
 assert.equal(q.estado,'ambigua');assert.equal(r.puntosNuevos,0);
 assert.deepEqual(p.flujo35,inicial);assert.equal(p.destrezas35.length,0);
 const {entrada:x,opciones}=q.contraste;
 assert.ok(q.pregunta.includes(JSON.stringify(x)));
 assert.equal(opciones.find(y=>y.formula==='primero').prediccion,x[0]);
 assert.equal(opciones.find(y=>y.formula==='mínimo').prediccion,Math.min(...x));
 assert.notEqual(x[0],Math.min(...x));
 for(const [xs]of t.control.slice(3))assert.ok(!p.reserva37.usadas.includes(entrada37(xs)));
 assert.equal(p.reserva37.refutadas.length,0);
 t.ajuste.push([x,Math.min(...x)]);
 const p2=cargar37(JSON.parse(JSON.stringify(p))),solucion=await correr(p2,t);
 assert.equal(solucion.tareas[0].formula,'mínimo');assert.equal(solucion.puntosNuevos,1);
 assert.equal((await correr(p2,t)).puntosNuevos,0)
});

test('La pregunta evita las entradas de examen y no depende de sus resultados',async()=>{
 const t=sesgo();t.control[5]=[[2,1,3],1];
 const s=structuredClone(t);s.control[5][1]=2;
 const a=await correr(perfil(),t),b=await correr(perfil(),s);
 assert.equal(a.tareas[0].estado,'ambigua');assert.deepEqual(a.tareas,b.tareas);
 assert.notDeepEqual(a.tareas[0].contraste.entrada,[2,1,3])
});

test('El atajo de memoria también se abstiene si un orden artificial oculta alternativas',async()=>{
 const p=perfil();
 await correr(p,lote35()[3]);
 const anterior=structuredClone(p.flujo35),n=p.destrezas35.length;
 const r=await correr(p,sesgo());
 assert.equal(r.tareas[0].metodo,'memoria');assert.equal(r.tareas[0].estado,'ambigua');
 assert.deepEqual(p.flujo35,anterior);assert.equal(p.destrezas35.length,n)
});

test('Se evita extrapolar por longitud cuando la tarea entera tiene dos columnas',()=>{
 const x=Array.from({length:10},(_,i)=>[[i,19-i*2],19-i]);
 assert.equal(contraste38(['+',['f',0],['f',1]],x,[]),null);
 const u=x.map(([xs])=>[xs,Math.min(...xs)]);
 assert.equal(contraste38(['f',3],u,[]),null)
});

test('Dos funciones afines indistinguibles sobre ejemplos ordenados también generan una pregunta',()=>{
 const t=sesgo(),v=t.ajuste.map(([x,y])=>[x,3*y+1]);
 const r=contraste38(['afin',['f',0],3,1],v,[]);
 assert.notEqual(3*r.entrada[0]+1,3*Math.min(...r.entrada)+1);
 assert.ok(r.opciones.some(x=>x.formula.includes('mínimo')))
});

test('Cuando la salida es constante se pide una entrada donde la predicción cambie',()=>{
 const casos=Array.from({length:6},(_,i)=>[[i+1,i+3,i+5],0]);
 const r=contraste38(['f',9],casos,[]);
 assert.ok(r.opciones.some(x=>x.formula==='constante'&&x.prediccion===0));
 assert.ok(r.opciones.some(x=>x.formula==='negativos'&&x.prediccion>0))
});
