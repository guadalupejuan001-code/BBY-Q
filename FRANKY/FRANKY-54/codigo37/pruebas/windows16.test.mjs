import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync as read} from 'node:fs';
import {win16,taller16,replica16,instante16,diagnostico16,intervalo16} from '../app/windows16.mjs';
import {ajustar16} from '../app/inducir16.mjs';
test('El hilo de clase sigue la pieza y se reinicia sin perder los alias',()=>{
 let n=0;const p={topics:{}},ask=taller16(),turn=q=>ask(q,p,()=>n++);
 assert.match(turn('/clase-vm'),/máquina|Mundo X/);
 assert.match(turn('cómo se mide la velocidad en microsegundos'),/VmStepRate/);
 assert.match(turn('¿y el código?'),/long sample/);
 assert.match(turn('¿cómo lo compruebo?'),/900 000/);
 assert.match(turn('¿qué límite tiene?'),/THz/);
 turn('/llama-vm mi relojito = turno');assert.equal(n,1);
 assert.equal(turn('/nuevo'),null);assert.equal(turn('¿y el código?'),null);
 assert.match(taller16()('mi relojito',p),/VmStepRate/);
 p.topics.paused=true;turn('/olvida-vm mi relojito');assert.equal(n,1);
 p.topics.paused=false; turn('/olvida-vm mi relojito');assert.equal(n,2);
 assert.equal(turn('/coding'),null);assert.equal(turn('/familias'),null);
 assert.match(turn('/windows cocina de dinosaurios'),/No tengo evidencia/);
});
test('Un caso incompatible y otro ambiguo no producen código',()=>{
 assert.equal(ajustar16([[0,0,0,0],[1,1,1,1],[0,0,0,1]]).compatibles,0);
 assert.ok(ajustar16([[0,0,0,0],[0,0,0,0],[0,0,0,0]]).compatibles>1);
 assert.match(taller16()('/deduce-vm [[0,0,0,0],[1,0,0,1],[0,1,0,256]]'),/x \+ y \* 256/);
});
test('Diez funciones reconstruidas otra vez desde números',()=>{
 const ref=JSON.parse(read(new URL('../../Experimento16/modelos/ajustes.json',import.meta.url)));
 for(let i=0;i<10;i++){
  const r=replica16(i+1);assert.equal(r.model.expr,ref[i].expr);
  for(const [x,y,z,out]of win16.programas[i].filas)assert.equal(r.model.calcular(x,y,z),out)
 }
 assert.equal(replica16(5,[127,2]).y,1);assert.equal(replica16(6,[127,2]).y,2);
 assert.equal(replica16(9,[300,-300,1]).y,255);assert.equal(replica16(10,[300,-300,1]).y,0);
 assert.throws(()=>replica16(1,[256,0]));assert.throws(()=>replica16(4,[1.5]));
});
test('El estimador declara desacuerdos y no reemplaza el registro',()=>{
 assert.equal(win16.recorridos['129'].frames.filter((r,i)=>instante16('129',i).includes('DISCREPA')).length,0);
 assert.match(instante16('129',4),/declarada · firmware/);
 assert.match(instante16('129',96),/5610004/);
});
test('Un diagnóstico incompleto no se trata como éxito',()=>{
 const a={windows_boot:{},cpu_topology:{},laplace:{steps:{phase:10}}};
 assert.equal(diagnostico16(a).estado,'parcial');assert.throws(()=>diagnostico16(null));
 const b=structuredClone(a);b.laplace.steps.phase=9;assert.throws(()=>intervalo16(a,b));
});
test('Las catorce familias proceden de la enumeración versionada',()=>{
 const t=taller16(),xs=t('/familias-vm').split('\n');assert.equal(xs.length,14);
 assert.match(t('/windows CPU-13'),/Atómicas/);assert.match(t('/windows CPU-08'),/Pila/);
});
