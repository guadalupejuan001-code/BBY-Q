import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,mkdirSync,rmSync,readFileSync,writeFileSync,symlinkSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {auto20} from '../app/local20.mjs';
const app=fileURLToPath(new URL('../app/',import.meta.url));
function aula(t){
 const home=mkdtempSync(join(tmpdir(),'aula20-'));
 t.after(()=>rmSync(home,{recursive:true,force:true}));
 return {home,...auto20(app,home,p=>mkdirSync(p,{recursive:true,mode:0o700}))};
}
const linea='[[[1],3],[[2],5],[[3],7],[[4],9]]';
test('elige sin etiqueta y exporta una función autónoma',t=>{
 const {chat}=aula(t);
 assert.match(chat('/auto '+linea),/afín/);
 assert.match(chat('/predecir-auto [10]'),/"prediccion":21/);
 const p=spawnSync('python3',['-ISB','-'],{input:chat('/codigo-auto')+'\nprint(predecir([15]))',encoding:'utf8'});
 assert.equal(p.status,0);assert.equal(p.stdout.trim(),'31');
});
test('aprende sin aceptar instrucciones ni resultados contradictorios',t=>{
 const {chat}=aula(t);
 for(const raw of ['{"tipo":"suma","pares":'+linea+'}','[[[0],1],[[0],2]]','[[true,1]]','[[1,1.2]]','[[[3],null]]','[["1+1",2]]','[[0,18446744073709551616]]'])assert.throws(()=>chat('/auto '+raw));
 assert.throws(()=>chat('/predecir-auto [1]'));
});
test('puede abstenerse, recibir un contraejemplo y abandonar el ajuste',t=>{
 const {chat}=aula(t);
 assert.match(chat('/auto [[[1],0],[[2],0],[[3],0]]'),/abstención/);
 assert.throws(()=>chat('/codigo-auto'));
 chat('/auto '+linea);
 assert.match(chat('/observar-auto [[5],54]'),/refutó/);
 assert.throws(()=>chat('/observar-auto [[5],55]'));
});
test('las cuatro propuestas nuevas de la segunda serie se reproducen en conversación',t=>{
 const {chat}=aula(t);
 const r=JSON.parse(readFileSync(new URL('../../Pruebas20/respuestas-b.json',import.meta.url),'utf8'))['6'];
 chat('/auto');
 for(const s of r.consultas){
  assert.ok(chat('/siguiente-auto').includes(JSON.stringify(s.x)));
  chat('/observar-auto '+JSON.stringify([s.x,s.y]));
 }
 assert.match(chat('/predecir-auto [119999999999,1]'),/"prediccion":1/);
 assert.match(chat('/predecir-auto [119999999999,2]'),/"prediccion":0/);
});
test('JSON conserva enteros de 64 bits incluso después de guardar y recuperar',t=>{
 const {chat,home}=aula(t);
 const datos='[[[1],1],[[2],2],[[3],3],[[18446744073709551614],18446744073709551614]]';
 chat('/auto '+datos);chat('/guardar-auto alta');
 assert.equal(readFileSync(join(home,'ejemplos20','alta.json'),'utf8'),datos);
 assert.throws(()=>chat('/guardar-auto alta'));assert.throws(()=>chat('/guardar-auto ../../error'));
 chat('/nuevo');assert.throws(()=>chat('/predecir-auto [2]'));
 chat('/usar-auto alta');assert.match(chat('/predecir-auto [18446744073709551615]'),/"prediccion":18446744073709551615/);
});
test('separa los archivos de observaciones de rutas indirectas',t=>{
 const {home,cli}=aula(t);
 const p=join(home,'prueba.json');writeFileSync(p,linea);symlinkSync(p,p+'.enlace');
 assert.equal(JSON.parse(cli(['--predecir-auto',p,'[5]'])).prediccion,11);
 assert.throws(()=>cli(['--auto',p+'.enlace']));
 assert.throws(()=>cli(['--auto',home]));
});
test('autómata de salida observable, transición desconocida y reinicio',t=>{
 const {chat}=aula(t);
 assert.match(chat('/auto [[[0,1,1],[0,1,1]],[[1,1,0],[1,1,0]],[[1,0,0],[1,0,0]],[[0,0,1,1],[0,0,1,1]]]'),/Autómata/);
 assert.throws(()=>chat('/predecir-auto [0,2]'),/transición/);
 assert.match(chat('/predecir-auto [1,0]'),/"prediccion":\[1,0\]/);
});
