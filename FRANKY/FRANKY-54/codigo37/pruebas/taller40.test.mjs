import test from 'node:test';
import assert from 'node:assert/strict';
import {runInNewContext} from 'node:vm';
import {mkdtempSync,rmSync,existsSync,readFileSync} from 'node:fs';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {taller40,validarInventos40,esOrden40} from '../app/taller40.mjs';
import {entrada37,huella,registro37} from '../app/registro37.mjs';
import {buscarBanco40} from '../app/banco40.mjs';
import {exportar40} from '../app/lenguaje40.mjs';
import {perfilFlujo35} from '../app/flujo35.mjs';

const listas=[[-6,2],[4,0,-11,2],[-3],[8,4,7],[10,0,6,-4,2],[-6,-4,-1,1]];
const nuevas=[[8,2],[4,-9,3],[7,7,-1]];
const otras=[[6],[3],[8,9]];
const pares=(listas,b=3)=>listas.map(x=>[x,x.reduce((u,v)=>u+v,b)]);
const ajuste=(b=3,x=listas)=>JSON.stringify({ajuste:pares(x,b)});
const propuesta='/inventar '+ajuste();
const validar=(x=nuevas,b=3)=>'/validar40 '+JSON.stringify(pares(x,b));
const perfil=()=>({topics:{paused:false},flujo35:perfilFlujo35()});
function sesion(p=perfil()){
 const t=taller40(),guardados=[];
 const hablar=(q,s={},save=()=>guardados.push(structuredClone(p)))=>t.turno(q,p,s,save);
 return {p,t,guardados,hablar}
}

test('Sólo una validación completa publica un invento, sin alterar puntos, y exporta JS independiente',()=>{
 const {p,guardados,hablar}=sesion(),antes=structuredClone(p);
 assert.match(hablar(propuesta),/suma \+ 3/);
 assert.match(hablar('/investigar40'),/contraste interno/);
 assert.deepEqual(p,antes);
 assert.equal(guardados.length,0);
 assert.match(hablar(validar()),/3\/3 controles inéditos\. Guardé I1/);
 assert.equal(guardados.length,1);
 assert.deepEqual(p,guardados[0]);
 assert.equal(p.inventos40.length,1);
 assert.deepEqual(p.flujo35,antes.flujo35);
 assert.deepEqual(p.inventos40[0].control,nuevas.map(entrada37));
 assert.doesNotThrow(()=>validarInventos40(p));
 const siguiente=sesion(guardados[0]);
 assert.match(siguiente.hablar('/ingenio'),/I1 · \(suma \+ 3\)/);
 assert.match(siguiente.hablar('/aplicar40 i1 [4,1,-2]'),/= 6$/);
 const js=siguiente.hablar('/herramienta40 I1');
 assert.match(js,/^function programa40\(xs\)/);
 assert.equal(runInNewContext(js+'\nprograma40([4,1,-2])'),6);
 assert.match(siguiente.hablar('/aplicar40 I1 [513]'),/512/);
 assert.match(siguiente.hablar('/herramienta40 I9'),/No encuentro/);
 assert.equal(siguiente.guardados.length,0)
});
test('Transferencia explícita, control fresco incluso al reiniciar y sin duplicar fórmulas',()=>{
 const {p,hablar}=sesion();
 hablar(propuesta);hablar(validar());
 const t=sesion(structuredClone(p));
 assert.match(t.hablar('/transferir40 I1 '+ajuste(7)),/Adapté la estructura de I1/);
 assert.match(t.hablar(validar([...nuevas].reverse(),7)),/inéditos/);
 assert.match(t.hablar(validar(otras,7)),/Guardé I2/);
 assert.match(t.hablar('/aplicar40 I2 [4,1,-2]'),/= 10$/);
 assert.match(t.hablar('/transferir40 I1 '+ajuste()),/Reutilicé I1/);
 assert.match(t.hablar(validar([[6,-1],[3,-9],[1,2]])),/ya está guardada/);
 assert.match(t.hablar('/inventar '+ajuste(7,[...listas,...nuevas])),/ya utilizado/);
 assert.equal(t.guardados.length,1);
 assert.doesNotThrow(()=>validarInventos40(t.p));
 assert.equal(t.p.inventos40.length,2)
});
test('Rechaza datos juntos, controles repetidos, insuficientes, del ajuste, ya predichos o reservados por otra idea',()=>{
 const {p,hablar,guardados}=sesion();
 p.cuaderno36={ideas:[{estudios:[{estado:'pendiente',control:[[0,93,78]]}]}]};
 const antes=structuredClone(p);
 assert.match(hablar('/inventar '+JSON.stringify({ajuste:pares(listas),control:pares(nuevas)})),/solo/);
 assert.match(hablar(validar()),/No hay/);
 assert.match(hablar('/inventar {"ajuste":[null]}'),/6 a 32/);
 hablar(propuesta);
 assert.match(hablar(validar(otras.slice(1))),/3 a 32/);
 assert.match(hablar(validar([...otras,otras[1]])),/repetida/);
 assert.match(hablar(validar([...otras,listas[0]])),/inéditos/);
 assert.match(hablar(validar([...otras,[93,78]])),/reservada/);
 assert.match(hablar('/validar40 [bad]'),/JSON/);
 assert.match(hablar('/validar40 [[[1],"1"],[[2],2],[[3],3]]'),/entero/);
 assert.match(hablar('/inventar {'),/JSON/);
 assert.match(hablar(validar()),/No hay/);
 assert.deepEqual(p,antes);
 assert.equal(guardados.length,0);
 hablar(propuesta);hablar(validar());
 hablar('/aplicar40 I1 [6]');
 hablar('/inventar '+ajuste(7));
 assert.match(hablar(validar(otras,7)),/inéditos/);
 assert.equal(guardados.length,1)
});
test('Una refutación registra únicamente huellas, no selecciona otra hipótesis y consume todas las entradas del examen',()=>{
 const {hablar,p,guardados}=sesion();
 hablar(propuesta);
 const control=pares(nuevas);
 control[1][1]++;
 assert.match(hablar('/validar40 '+JSON.stringify(control)),/2\/3.*refutada/);
 assert.equal(guardados.length,1);
 assert.equal(Object.hasOwn(p,'inventos40'),false);
 const reg=registro37(p.reserva37);
 for(const x of listas)assert.ok(reg.vista(entrada37(x)));
 for(const x of nuevas)assert.ok(reg.refutada(entrada37(x)));
 assert.match(hablar(validar(otras)),/No hay/);
 const t=sesion(structuredClone(p));
 t.hablar(propuesta);
 assert.match(t.hablar(validar()),/Usa controles inéditos/);
 assert.match(t.hablar(validar(otras)),/Guardé I1/);
 assert.deepEqual(t.p.flujo35,perfilFlujo35())
});
test('Ante una alternativa viva no guarda el empate. Una sonda responde al ajuste y nunca cuenta como control',()=>{
 const {hablar,p}=sesion();
 assert.match(hablar('/inventar '+ajuste(0)),/ambigua/);
 const m=hablar('/investigar40').match(/Con (\[[^\]]*\]) predigo (-?\d+),/);
 assert.ok(m);
 const x=JSON.parse(m[1]);
 assert.match(hablar(validar([...otras,x],0)),/inéditos/);
 assert.match(hablar(validar(otras,0)),/ambigua/);
 assert.equal(p.inventos40,undefined);
 const nuevo=sesion();
 nuevo.hablar('/inventar '+ajuste(0));
 assert.match(nuevo.hablar('/investigar40 '+JSON.stringify([x,Number(m[2])])),/7 ejemplos de ajuste/);
 assert.match(nuevo.hablar(validar([...otras,x],0)),/inéditos/);
 assert.deepEqual(nuevo.p,perfil())
});
test('Pausa, escucha, reinicio y datos repetidos no mueven el reloj ni crean herramientas',()=>{
 const {t,hablar,p,guardados}=sesion();
 hablar(propuesta);
 hablar('/inventar '+ajuste(3,[...listas].reverse()));
 assert.match(hablar('/ingenio'),/en esta sesión · 1/);
 const antes=structuredClone(p);
 for(const s of [{sesion24:{escucha:true}},{hilo23:{escucha:true}}]){
  assert.match(hablar(propuesta,s),/escucho/);
  assert.match(hablar(validar(),s),/escucho/);
  assert.equal(hablar('Enséñame a inventar',s),null)
 }
 p.topics.paused=true;
 assert.match(hablar(propuesta),/pausa/);
 assert.match(hablar(validar()),/pausa/);
 p.topics.paused=false;
 t.borrar();
 assert.match(hablar(validar()),/No hay/);
 assert.deepEqual(p,antes);
 assert.equal(guardados.length,0)
});
test('El taller protege las reservas del cuaderno antes y después de proponer una sonda',()=>{
 const tabla=x=>({ideas:[{estudios:[{estado:'pendiente',control:[[0,...x]]}]}]});
 const q='/inventar '+ajuste(0);
 const t=sesion();
 const x=JSON.parse(t.hablar(q).match(/Con (\[[^\]]*\]) predigo/)[1]);
 t.p.cuaderno36=tabla(x);
 assert.match(t.hablar(validar(nuevas,0)),/cuaderno reservó/);
 assert.equal(t.guardados.length,0);
 const siguiente=sesion(structuredClone(t.p));
 assert.match(siguiente.hablar(q),/ya está reservada/);
 assert.doesNotMatch(siguiente.hablar('/investigar40'),/predigo/);
 siguiente.hablar(validar(nuevas,0));
 assert.equal(siguiente.guardados.length,1);
 assert.ok(!registro37(siguiente.p.reserva37).vista(entrada37(x)))
});
test('Un fallo de escritura revierte simultáneamente memoria y reserva. Permite repetir la misma validación',()=>{
 for(const b of [3,4]){
  const {hablar,p}=sesion(),antes=structuredClone(p);
  hablar(propuesta);
  assert.throws(()=>hablar(validar(nuevas,b),{},()=>{
   assert.ok(p.reserva37);
   assert.equal(!!p.inventos40,b===3);
   throw Object.assign(Error('disco lleno'),{code:'ENOSPC'})
  }),/disco lleno/);
  assert.deepEqual(p,antes);
  assert.match(hablar(validar(nuevas,b)),b===3?/Guardé I1/:/refutada/);
  assert.deepEqual(p.flujo35,antes.flujo35)
 }
});
test('La carga detecta alteraciones de programa, sello e historial y no crea un registro en perfiles heredados',()=>{
 const {hablar,p}=sesion();
 validarInventos40(p);
 assert.ok(!Object.hasOwn(p,'inventos40'));
 p.criterio39={alertas:[huella(['+',['f',5],['k',3]])]};
 assert.match(hablar(propuesta),/Mantengo la alerta/);
 hablar(validar());
 validarInventos40(p);
 for(const cambiar of [
  q=>{q.inventos40[0].a=['k',1]},q=>{q.inventos40[0].control.pop()},
  q=>{q.inventos40[0].sello=''},q=>{q.inventos40.push(q.inventos40[0])},
  q=>{q.reserva37.usadas=[]},q=>{q.inventos40=null}
 ]){
  const q=structuredClone(p);cambiar(q);
  assert.throws(()=>validarInventos40(q),/incompatibles/)
 }
});
test('El banco, las geometrías y las rutas históricas conviven sin guardar datos',()=>{
 const {hablar,p}=sesion(),a=buscarBanco40('B1');
 if(a){
  assert.equal(hablar('/herramienta40 B1'),exportar40(a));
  assert.match(hablar('/transferir40 B1 '+ajuste()),/B1/)
 }else assert.match(hablar('/herramienta40 B1'),/No encuentro/);
 assert.match(hablar('/espacio [3,-4,2]'),/cuadrado = 29/);
 assert.match(hablar('/espacio ejemplo'),/Segundo sistema/);
 for(const q of ['/espacio hipercubo 3','/inventar nombre [[[1,2],3]]','/ensayo39','/valida []','/investiga','inventar']){
  assert.ok(!esOrden40(q));assert.equal(hablar(q),null)
 }
 assert.deepEqual(p,perfil())
});
test('La consola conserva --ensayo39, aísla --ensayo40 y borra tanto la revisión anterior como el ensayo al cambiar de hilo',()=>{
 const home=mkdtempSync(join(tmpdir(),'franky40-taller-'));
 const programa=fileURLToPath(new URL('../app/reverse.mjs',import.meta.url));
 const memoria=join(home,'REVERSE','memoria','aprendizaje.json');
 function llamar(opcion,lineas=[]){
  const r=spawnSync(process.execPath,[programa,opcion],{input:lineas.join('\n')+'\n',encoding:'utf8',
   env:{HOME:home,PATH:process.env.PATH,TMPDIR:home},timeout:60000});
  assert.equal(r.status,0,r.stderr||r.error?.message);return r.stdout
 }
 try{
  assert.match(llamar('--ensayo39'),/39/);
  assert.match(llamar('--ensayo40'),/Guardé I1[\s\S]*= 6/);
  assert.equal(existsSync(memoria),false);
  const salida=llamar('--chat',['¿Cuánto es 9 + 8?','/espacio [3,-4,2]','/revisa',propuesta,
   '/nuevo',validar(),propuesta,validar(),'/salir']);
  assert.match(salida,/9 \+ 8 = 17[\s\S]*No tengo una cuenta reciente/);
  assert.match(salida,/No hay una hipótesis fija[\s\S]*Guardé I1/);
  const datos=readFileSync(memoria,'utf8');
  validarInventos40(JSON.parse(datos));
  assert.match(llamar('--chat',['/aplicar40 I1 [4,1,-2]','/salir']),/= 6/);
  assert.equal(readFileSync(memoria,'utf8'),datos)
 }finally{rmSync(home,{recursive:true,force:true})}
});
