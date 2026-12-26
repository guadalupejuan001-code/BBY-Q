import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,mkdirSync,rmSync,readFileSync} from 'node:fs';
import {deduccion19} from '../app/local19.mjs';
const app=fileURLToPath(new URL('../app/',import.meta.url));
function taller(t){
 const home=mkdtempSync(join(tmpdir(),'aula19-'));
 t.after(()=>rmSync(home,{recursive:true,force:true}));
 return deduccion19(app,home,p=>mkdirSync(p,{recursive:true,mode:0o700}));
}
test('los diez niveles se pueden repetir desde el chat',t=>{
 const {chat}=taller(t);
 for(let i=1;i<=10;i++)assert.ok(chat('/deducir '+i).startsWith('Nivel '+i+' · '));
});
test('no redondea al cruzar 2 elevado a 53',t=>{
 const {chat}=taller(t);
 assert.match(chat('/deducir 10'),/18446744073709551614,9223372036854775808/);
 assert.match(chat('/deducir doble [[0,1],18446744073709551615,100]'),/100 · cuota agotada/);
 assert.throws(()=>chat('/deducir doble [[0,1],18446744073709551616,1]'),/dominio/);
});
test('la misma ley funciona en enteros de ocho bits y retiene la prueba',t=>{
 const {chat}=taller(t);
 const a={tipo:'serie',bits:8,ajuste:[[[0,0],[0,0]],[[0,1],[2,2]],[[1,0],[1,0]],[[50,129],[52,2]]],prueba:[[[[0,1],8],[254,0]]]};
 assert.match(chat('/aprender-ley '+JSON.stringify(a)),/superó la reserva/);
 assert.equal(chat('/predecir-ley [[1,1],25]'),'[255,0]');
 a.prueba[0][1][0]=0;
 assert.throws(()=>chat('/aprender-ley '+JSON.stringify(a)),/Falló la reserva/);
 assert.throws(()=>chat('/predecir-ley [[1,1],25]'),/antes de predecir/);
});
test('rechaza un ajuste no afín',t=>{
 const {chat}=taller(t);
 assert.throws(()=>chat('/aprender-ley {"tipo":"serie","ajuste":[[[0],[0]],[[1],[1]],[[2],[4]]]}'),/refutada/);
});
test('no inventa una recta si los ejemplos no tienen rango completo',t=>{
 assert.throws(()=>taller(t).chat('/aprender-ley {"tipo":"recta","ajuste":[[[1,2],4],[[2,4],8],[[3,6],12]]}'),/independientes/);
});
test('una señal constante no determina su periodo',t=>{
 assert.throws(()=>taller(t).chat('/aprender-ley {"tipo":"periodo","ajuste":[0,0,0,0,0,0]}'),/constante/);
});
test('compara la predicción con un índice de reserva y guarda explícitamente',t=>{
 const {chat}=taller(t);
 chat('/aprender-ley {"tipo":"periodo","ajuste":[3,1,3,1,3,1],"prueba":[[10,3]]}');
 assert.equal(chat('/predecir-ley 19'),'1');
 assert.throws(()=>chat('/guardar-ley ../x'),/sin rutas/);
 chat('/guardar-ley ejemplo');
 assert.throws(()=>chat('/guardar-ley ejemplo'),/Ya existe/);
 chat('/nuevo');assert.throws(()=>chat('/predecir-ley 17'),/antes de predecir/);
 chat('/usar-ley ejemplo');assert.equal(chat('/predecir-ley 20'),'3');
});
test('bloquea ejemplos duplicados y casos de prueba ya vistos',t=>{
 const {chat}=taller(t);
 assert.throws(()=>chat('/aprender-ley {"tipo":"recta","ajuste":[[[3],5],[[3],5]]}'),/repite/);
 assert.throws(()=>chat('/aprender-ley {"tipo":"recta","ajuste":[[[0],5],[[1],7]],"prueba":[[[0],5]]}'),/Repite/);
});
test('la suma de contadores distingue hipótesis y columnas desconocidas',t=>{
 const {chat}=taller(t);
 assert.throws(()=>chat('/aprender-ley {"tipo":"balance","columnas":["a","b"],"ajuste":[[[1,1],1],[[2,2],2]]}'),/Dos balances/);
 assert.throws(()=>chat('/deducir pasos [1,2,3,4,0,0,0,0,0]'),/recalibrar/);
 assert.match(chat('/deducir pasos {"valores":[1,null,3,0,2,1,0,16,0],"total":16}'),/Resultado · 9/);
});
test('respeta los márgenes de pantalla y la longitud de ventana',t=>{
 const {chat}=taller(t);
 assert.match(chat('/deducir pantalla [1920,1080,7680]'),/true/);
 assert.match(chat('/deducir pantalla [1920,1080,7679]'),/false/);
 assert.throws(()=>chat('/deducir reloj [0,9000001]'),/dominio/);
});
test('la salida ATA tiene longitud y sello correctos',t=>{
 const {cli}=taller(t);
 const r=JSON.parse(cli(['--deducir-json','unidad','[3906250000,1,65]']));
 const b=Buffer.from(r.resultado,'hex');assert.equal(b.length,512);assert.equal(b[510],165);
 assert.equal(b.reduce((p,v)=>p+v,0)%256,0);
 assert.equal(b.readBigUInt64LE(200),3906250000n);
 assert.throws(()=>cli(['--deducir-json','unidad','[0,1,65]']),/dominio/);
});
test('una secuencia no puede inventar acciones',t=>{
 const {chat}=taller(t);
 assert.throws(()=>chat('/deducir raton ["desconocida"]'),/Acción/);
 assert.match(chat('/deducir temporizador29 ["cinco","cinco","cinco","cinco","cinco","dos","dos"]'),/65536/);
});
test('los programas emitidos coinciden con los que compilaron en el examen',t=>{
 const {cli}=taller(t);
 for(const k of ['rango','paso','doble'])assert.equal(cli(['--codigo-ley',k]),readFileSync(new URL('../../Pruebas19/cpp/'+k+'.cpp',import.meta.url),'utf8').trimEnd());
});
test('un ajuste sin comprobación se mantiene provisional',t=>{
 const {chat}=taller(t);
 assert.match(chat('/aprender-ley {"tipo":"recta","ajuste":[[[0],1],[[1],4]]}'),/sin reserva/);
 assert.throws(()=>chat('/guardar-ley sinControl'),/reserva/);
});
