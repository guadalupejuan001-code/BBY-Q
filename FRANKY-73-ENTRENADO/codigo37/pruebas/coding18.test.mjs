import {test} from 'node:test';
import assert from 'node:assert/strict';
import {fileURLToPath} from 'node:url';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,writeFileSync,readFileSync,rmSync,existsSync} from 'node:fs';
import {nativo18} from '../app/local18.mjs';
import {demoPy18} from '../app/curso18.mjs';
const app=fileURLToPath(new URL('../app/',import.meta.url));
function fixture(t){
 const root=mkdtempSync(join(tmpdir(),'examen18-'));
 t.after(()=>rmSync(root,{recursive:true,force:true}));
 const {cli,chat}=nativo18(app,root,path=>mkdirSync(path,{recursive:true,mode:0o700}));
 function tarea({fuente,...casos}){
  const path=join(root,'modulo.py'),data=join(root,'contrato.json');
  writeFileSync(path,fuente);
  writeFileSync(data,JSON.stringify(casos));
  const r=JSON.parse(cli(['--reparar-py',path,data]));
  assert.equal(readFileSync(path,'utf8'),fuente);
  return {r,diff:()=>cli(['--parche-py',path,data])}
 }
 return {cli,chat,tarea,root};
}
const ventas='suma [importe] por [tienda] donde [estado] = "pagado"';
test('corrige un bucle sin cambiar el archivo original',t=>{
 const {r,diff}=fixture(t).tarea(demoPy18());
 assert.equal(r.estado,'verificada');
 assert.equal(r.reserva.total,3);
 assert.equal(r.primerFallo.obtenido,-5);
 assert.match(diff(),/^\+ +total \+=/m);
});
test('separa las entradas vistas de las que sirven de examen',t=>{
 const d=demoPy18();d.prueba.push(d.ajuste[0]);
 const {r}=fixture(t).tarea(d);assert.equal(r.estado,'no_admitido');
});
test('un fallo de reserva veta la propuesta sin escoger otra',t=>{
 const d=demoPy18();d.prueba[0][1]=42;
 const {r,diff}=fixture(t).tarea(d);
 assert.equal(r.estado,'rechazada');assert.equal(r.codigo,undefined);
 assert.equal(r.parche,undefined);assert.throws(diff,/Sin parche verificado/);
});
test('sin reserva no exporta un parche',t=>{
 const d=demoPy18();delete d.prueba;
 const {r,diff}=fixture(t).tarea(d);assert.equal(r.estado,'propuesta');
 assert.throws(diff,/Sin parche verificado/);
});
test('rechaza instrucciones externas sin ejecutarlas',t=>{
 const {root,tarea}=fixture(t);
 const path=join(root,'efecto');
 const d=demoPy18();
 d.fuente='from pathlib import Path\nPath('+JSON.stringify(path)+').touch()\n'+d.fuente;
 assert.equal(tarea(d).r.estado,'no_admitido');assert.ok(!existsSync(path));
});
test('la pregunta discrimina dos respuestas y prosigue en la sesión',t=>{
 const {chat,root}=fixture(t);
 assert.match(chat('/reparar-py ambiguo'),/ambiguo.*\[\[2,1\]\]/s);
 assert.throws(()=>chat('/guardar-parche temprano'),/reserva/);
 assert.match(chat('/responder-py false'),/verificada/);
 assert.match(chat('/parche-py'),/ == /);
 chat('/guardar-parche aprobado');
 assert.ok(existsSync(join(root,'programas/aprobado/propuesta.diff')));
 assert.throws(()=>chat('/responder-py true'),/pendiente/);
 chat('/nuevo');assert.match(chat('/parche-py'),/No hay/);
});
test('ejecuta el recuento de capturas de la VM',t=>{
 const {cli}=fixture(t);
 const r=JSON.parse(cli(['--probar-datos','129','python cuenta filas por [stage]']));
 assert.deepEqual(r.resultado.map(x=>x.resultado).sort((a,b)=>a-b),[5,20,73]);
});
for(const [lang,ext,run] of [['python','py','python3'],['js','mjs',process.execPath]]){
 test('exporta un programa y sus pruebas ejecutables en '+lang,t=>{
  const {chat,root}=fixture(t);
  chat('/datos '+lang+' '+ventas);
  assert.match(chat('/probar-datos ventas'),/95/);
  assert.match(chat('/caso-datos [[{"importe":10,"tienda":"X","estado":"pagado"}],[{"grupo":"X","resultado":10}]]'),/aceptación/);
  chat('/guardar-datos prueba');
  const dir=join(root,'programas/prueba');
  execFileSync(run,[join(dir,'pruebas.'+ext)],{env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}});
  assert.equal(JSON.parse(readFileSync(join(dir,'cobertura.json'))).aportados,1);
  assert.throws(()=>chat('/guardar-datos prueba'),/intacta/);
 });
}
test('comparación con un resultado incorrecto indicado por una persona',t=>{
 const {chat}=fixture(t);
 chat('/datos python '+ventas);
 assert.match(chat('/caso-datos [[],[{"grupo":"Z","resultado":93}]]'),/Prueba fallida/);
 assert.throws(()=>chat('/guardar-datos ../ejemplo'),/sin rutas/);
});
test('la traducción conserva el resultado y el reinicio borra la propuesta',t=>{
 const {chat}=fixture(t);
 chat('/datos python '+ventas);
 const a=chat('/probar-datos ventas');
 chat('/traducir-datos js');
 const b=chat('/probar-datos ventas');
 assert.equal(a.split('Resultado · ')[1],b.split('Resultado · ')[1]);
 chat('/nuevo');assert.throws(()=>chat('/pruebas-datos'),/primero/);
});
test('no arrastra una petición vieja si la nueva falla',t=>{
 const {chat}=fixture(t);
 chat('/datos python '+ventas);
 assert.throws(()=>chat('/datos inventa una ciudad'));
 assert.throws(()=>chat('/probar-datos ventas'),/primero/);
});
test('sintetiza a partir de números y conserva la prueba de reserva',t=>{
 const {chat,root,cli}=fixture(t);
 assert.match(chat('/sintetizar-py'),/verificada.*return \(dato \+ 7\) \/\/ 8.*4 de 4/s);
 chat('/guardar-parche bloques');
 assert.match(readFileSync(join(root,'programas/bloques/propuesta.py'),'utf8'),/def resolver/);
 assert.equal(JSON.parse(cli(['--sintetizar-py'])).estado,'verificada');
});
test('aprende una operación por elemento de una lista',t=>{
 const {chat}=fixture(t);
 assert.match(chat('/sintetizar-py '+JSON.stringify({forma:'lista',ajuste:[[[[3,4,1]],[9,16,1]],[[[-2,9]],[4,81]]],prueba:[[[[5,-5]],[25,25]]]})),/verificada.*x \* x/s);
});
test('aprende un total sin recibir una función',t=>{
 const {chat}=fixture(t);const d={forma:'suma',ajuste:[[[[1,2,5]],8*64],[[[3] ],192],[[[0,0]],0]],prueba:[[[[3,2]],320]]};
 assert.match(chat('/sintetizar-py '+JSON.stringify(d)),/verificada.*sum\(x \* 64/s);
});
test('rechaza una forma incompatible aunque la función identidad encaje',t=>{
 const {chat}=fixture(t);
 assert.match(chat('/sintetizar-py {"forma":"entero","ajuste":[[["X"],"X"],[["Y"],"Y"]]}'),/no_admitido/);
});
test('si una respuesta de reserva discrepa, no guarda la síntesis',t=>{
 const {chat}=fixture(t);
 assert.match(chat('/sintetizar-py {"forma":"entero","ajuste":[[[1],2],[[2],3],[[4],5]],"prueba":[[[8],99]]}'),/rechazada/);
 assert.throws(()=>chat('/guardar-parche conflicto'),/reserva/);
});
test('aprende el carácter de recorte sin tocar el texto intermedio',t=>{
 const {tarea}=fixture(t);const r=tarea({fuente:"def resolver(dato):\n    return dato.strip()\n",ajuste:[[['.voz.'],'voz'],[['.a.b'],'a.b'],[[' x '],' x '],[['yo.'],'yo']],prueba:[[['..m.n..'],'m.n']]});
 assert.equal(r.r.estado,'verificada');
 assert.match(r.diff(),/\.strip\('\.'\)/);
});

