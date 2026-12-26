import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,mkdirSync,rmSync,readFileSync,readdirSync,writeFileSync,symlinkSync} from 'node:fs';
import {aulaCreativa} from '../app/local21.mjs';
const app=fileURLToPath(new URL('../app/',import.meta.url));
function aula(t){
 const home=mkdtempSync(join(tmpdir(),'mente21-'));
 t.after(()=>rmSync(home,{recursive:true,force:true}));
 return {home,...aulaCreativa(app,home,p=>mkdirSync(p,{recursive:true,mode:0o700}))};
}
test('abstracción numérica entre 2D y 4D',t=>{
 const {chat}=aula(t);
 assert.equal(JSON.parse(chat('/abstraer')).prediccion,54);
 assert.equal(JSON.parse(chat('/recuperar')).estado,'ambigua');
 assert.equal(JSON.parse(chat('/modelo')).tipo,'rotación y traslación');
 assert.deepEqual(JSON.parse(chat('/trayectoria')).prediccion,[36,8,13]);
});
test('secciones, proyecciones y rotaciones',t=>{
 const {chat}=aula(t);
 assert.equal(JSON.parse(chat('/3d')).aristas.length,6);
 assert.equal(JSON.parse(chat('/4d')).aristas.length,12);
 assert.equal(JSON.parse(chat('/hipercubo')).aristas.length,32);
 assert.throws(()=>chat('/rotar [[2,3,4],[["XW",90]]]'));
 assert.throws(()=>chat('/proyectar [[1,2,3],2,3]'));
});
test('intersección de planos y redescubrimiento de las cotas',t=>{
 const {chat}=aula(t);
 assert.match(chat('/crear'),/>= -5/);
 assert.match(chat('/imaginar'),/sin validar/);
 assert.match(chat('/analogia'),/<= 9/);
 assert.equal(JSON.parse(chat('/predecir-idea [11,12,13]')).prediccion,0);
 assert.match(chat('/codigo-idea'),/def predecir/);
 chat('/nuevo');assert.throws(()=>chat('/codigo-idea'));
});
test('guarda la estructura validada y olvida los coeficientes',t=>{
 const {chat,home}=aula(t);
 const datos=(a,f)=>JSON.stringify(Array.from({length:10},(_,k)=>[[k+a],f(k+a)]));
 const train=datos(0,x=>7*x+12823);
 chat('/crear '+train);assert.throws(()=>chat('/probar-idea '+train));
 assert.match(chat('/probar-idea '+datos(20,x=>x)),/0 de 10/);
 assert.match(chat('/probar-idea '+datos(20,x=>7*x+12823)),/Método conservado/);
 const dir=join(home,'ideas21');
 const p=join(dir,readdirSync(dir)[0]);
 assert.ok(!readFileSync(p,'utf8').includes('12823'));
 assert.match(chat('/analogia '+datos(0,x=>3*x-11)),/Reutilicé/);
 assert.equal(JSON.parse(chat('/predecir-idea [20]')).prediccion,49);
});
test('valida los datos y rechaza etiquetas',t=>{
 const {chat}=aula(t);
 for (let raw of ['{"clase":"suma"}','[]','[[[1],1],[[1],2]]','[[[0],1.5]]'])assert.throws(()=>chat('/crear '+raw));
 assert.match(chat('/crear [[[1],0],[[2],0],[[3],0],[[4],0],[[5],0],[[6],0]]'),/abstengo/);
});
test('pronóstico, observación y refutación',t=>{
 const {chat}=aula(t);
 chat('/crear [[[0],3],[[1],6],[[2],9],[[3],12],[[4],15],[[5],18]]');
 assert.match(chat('/observar-idea [[8],101]'),/contradice/);
 assert.throws(()=>chat('/observar-idea [[8],1]'));
});
test('no se escriben escenas por solo simular',t=>{
 const {home,cli}=aula(t);
 let a=JSON.parse(cli(['--simular']));assert.deepEqual(a.desplazamiento,[-5,8,2]);
 assert.equal(a.candidatas,68921);assert.equal(a.viables,858);assert.equal(readdirSync(home).length,0);
 const neg=fileURLToPath(new URL('../../Pruebas21/sin-solucion.json',import.meta.url));
 const out=JSON.parse(cli(['--concretar',neg]));
 assert.ok(!out.archivo&&!out.viables&&!out.escena);
});
test('comprueba los formatos y las dimensiones',t=>{
 const {cli,home,chat}=aula(t);
 const p=join(home,'test.json');writeFileSync(p,'{"radio":9999,"pasos":7,"objetos":[]}');symlinkSync(p,p+'.link');
 assert.throws(()=>cli(['--simular',p]));assert.throws(()=>cli(['--simular',p+'.link']));
 assert.throws(()=>chat('/gpu [[2,2,3,0],[1,2,3,4],[4,5,6,7]]'));
 assert.equal(JSON.parse(chat('/gpu')).conservar,true);
 assert.equal(JSON.parse(chat('/gpu [[20,0,1,1],[2,0,1,1],[2,1,0,1]]')).conservar,false);
});
test('nuevas ideas en memoria no pueden ejecutar programas arbitrarios',t=>{
 const {home,chat}=aula(t);
 mkdirSync(join(home,'ideas21'));
 writeFileSync(join(home,'ideas21','0123456789abcdef.json'),'{"version":1,"dimension":1,"plan":["inventada",9],"clave":"x"}');
 assert.throws(()=>chat('/crear'),/alterado/);
});
test('ensaya soluciones inversas y separa predicción de confirmación',t=>{
 const {chat}=aula(t);
 chat('/crear');
 const r=JSON.parse(chat('/ensayar {"meta":1,"limites":[[-10,10],[-10,10],[-10,10]],"origen":[10,10,10]}'));
 assert.equal(r.estado,'predicción');assert.equal(r.comprobada,false);
 assert.equal(r.distancia2,25);
 assert.equal(r.entrada.filter(v=>v===5).length,1);
 assert.throws(()=>chat('/ensayar {"meta":1,"limites":[[5,1]]}'));
});
