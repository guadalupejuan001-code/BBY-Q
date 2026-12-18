import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {mkdtempSync, readFileSync, writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {perfilViaje35,registrar35,ruta35,principios35} from '../app/proposito35.mjs';
import {perfilCurioso35,proxima35,explorar35,duda35} from '../app/curiosidad35.mjs';
import {tripulacion35,cargar35} from '../app/tripulacion35.mjs';
import {foco35,perfilFlujo35,minutos35} from '../app/flujo35.mjs';
const bin=fileURLToPath(new URL('../app/reverse.mjs',import.meta.url));
function chat(t){
 const home=mkdtempSync(join(tmpdir(),'tripulacion35-'));
 t.after(()=>rmSync(home,{recursive:true,force:true}));
 const path=join(home,'REVERSE/memoria/aprendizaje.json');
 const hablar=(...lineas)=>{
  const r=spawnSync(process.execPath,[bin,'--chat'],{env:{...process.env,HOME:home},encoding:'utf-8',input:[...lineas,'/salir',''].join('\n'),timeout:30000});
  assert.equal(r.status,0,r.stderr);return r.stdout
 };
 return {hablar,perfil:()=>JSON.parse(readFileSync(path)),path,home}
}

test('El propósito persiste y el progreso declarado no produce recompensa',t=>{
 const {hablar,perfil}=chat(t);
 const a=hablar('¿Cuál es tu propósito?','/principios','/objetivo energia | ahorrar electricidad | medir consumo | repetir dos semanas','/avance primer ensayo','/avance PRIMER ENSAYO','/fallo se perdió la referencia','/fallo la base no coincidió','/capitan','me sirvió','gracias','pruebas superadas');
 assert.match(a,/convertirte en el Rey de los Piratas en el mundo real/);
 assert.equal(principios35.length,12);for(const [p]of principios35)assert.ok(a.includes(p));
 assert.match(a,/ya figura/);assert.match(a,/Dos intentos fallaron/);
 assert.equal(perfil().viaje35.elegida,'energia');assert.equal(perfil().viaje35.historia.length,3);
 assert.equal(perfil().flujo35.logros,0);
 const b=hablar('/capitan','/bitacora');assert.match(b,/ahorrar electricidad/);assert.match(b,/última versión útil/);
});

test('Cuidado, voluntad ajena, límites acumulados, privacidad y objeciones',()=>{
 const v=perfilViaje35();
 for(const [op,re]of [['permiso',/decisión libre/],['riesgo',/reversible/],['privacidad',/información privada/],['esenciales',/comida/],['desacuerdo',/objeción/],['rechazo',/declinó/],['pausa',/reposo/]]){
  assert.match(registrar35('/condicion',op,v),re)
 }
 registrar35('/condicion','resolver riesgo',v);
 assert.equal(v.limites.length,6);
 assert.throws(()=>registrar35('/avance','una prueba',v));
 assert.match(ruta35('/capitan',v),/decisión libre/);
 assert.throws(()=>registrar35('/objetivo','prueba | mi numero de telefono | crear una nota | revisar mi telefono',v));
 registrar35('/elegir','vida',v);registrar35('/promesa','devolver una herramienta',v);
 assert.match(ruta35('/capitan',v),/renegociarla/);registrar35('/promesa','cerrar',v);
 assert.match(ruta35('/capitan',v),/desperdicio/);
 assert.deepEqual(perfilViaje35(JSON.parse(JSON.stringify(v))),v);
 assert.throws(()=>perfilViaje35({...v,elegida:'cambiada'}));
 assert.throws(()=>perfilViaje35({...v,limites:[{id:'criterio',tipo:'constructor'}]}))
});
test('Pregunta a partir del mapa y respeta el hilo temporal',t=>{
 const {hablar,perfil}=chat(t);
 const a=hablar('Windows depende de QRAM. Laplace depende de QRAM.','Windows depende de QRAM.','QRAM está operativo.','/curiosidad','/elegir vida');
 assert.equal(a.match(/¿Funciona QRAM/g)?.length,1,a);
 assert.match(a,/Windows, Laplace/);assert.ok(!JSON.stringify(perfil()).includes('QRAM'));
 assert.doesNotMatch(hablar('/curiosidad'),/QRAM/);
});
test('Exploración interna no se recompensa y el presupuesto de preguntas es finito',t=>{
 const {hablar,perfil}=chat(t);
 const a=hablar('/investiga','/investiga','/hallazgos');
 assert.match(a,/2\/78 expresiones/);assert.equal(perfil().flujo35.logros,0);
 const d=perfilCurioso35();
 for(let i=0;i<78;i++)explorar35(d);
 assert.equal(proxima35(d),null);assert.equal(new Set(d.map(x=>x.id)).size,78);
 assert.match(explorar35(d),/detengo/);
 assert.deepEqual(perfilCurioso35(d),d);
 assert.throws(()=>perfilCurioso35([d[0],d[0]]));
});
test('Una predicción nueva cuenta solo después de fijar el modelo y contrastar',t=>{
 const {hablar,perfil}=chat(t);
 const a=hablar('ejemplos delta 0 0 0; 1 0 1; 0 1 1; 1 1 2; 0 2 2','ejemplo delta -1 -2 -3','ejemplo delta 0 -1 -1','ejemplo delta -1 -1 -2','ejemplo delta 1 2 3','/flujo');
 assert.match(a,/4 comportamientos/);assert.match(a,/6 puntos/);assert.equal(perfil().flujo35.racha,3);
 hablar('ejemplo delta 1 2 3','ejemplo delta 11 1 0');
 assert.equal(perfil().flujo35.logros,3);assert.equal(perfil().flujo35.racha,0);
});
test('Un mismo programa conserva el foco entre sesiones y no se premia por repetir un control',t=>{
 const {hablar,perfil}=chat(t);
 hablar('/codigo js suma','/probar','/probar [[[2,3],5]]');
 assert.equal(perfil().flujo35.logros,1);
 const a=hablar('/codigo js suma','/probar [[[2,3],5]]','/probar [[[2,4],6]]','/probar [[[4,7],11]]','/curiosidad');
 assert.match(a,/Prueba repetida/);assert.match(a,/recompensa \+3/);assert.match(a,/ceros, extremos/);
 const d=perfil().flujo35;assert.equal(d.puntos,6);
 hablar('/codigo js suma','/probar [[[3,7],11]]','/flujo','me ayudaste');
 assert.deepEqual(perfil().flujo35,d);
 hablar('/pausa','/investiga','/probar [[[3,7],10]]','/objetivo masa | sigue aqui | medir la masa | dos veces','/reanuda');
 assert.equal(perfil().flujo35.racha,0);assert.equal(perfil().flujo35.logros,3);
 assert.equal(perfil().curiosidad35.length,0);assert.equal(perfil().viaje35.propias.length,0)
});
test('Cambiar de tarea vuelve a +1 y una sesión nueva libera el foco',t=>{
 const {hablar,perfil}=chat(t);
 hablar('/codigo js suma','/probar [[[2,3],5]]','/codigo js cuenta','/probar [[[7,2],2]]');
 assert.equal(perfil().flujo35.racha,1);
 assert.equal(perfil().flujo35.puntos,2);hablar('/nuevo');
 assert.equal(perfil().flujo35.racha,0);
});
test('El foco realmente modifica la prioridad y caduca sin una alarma',()=>{
 let hora=1000;
 const sesion=tripulacion35({reloj:()=>hora}),p={tasks:{},topics:{}};cargar35(p);
 const guardar=()=>{},mente={huecos:()=>[{parte:'RAM',relevantes:['A','B','C','D'],afectados:['A','B','C','D'],choque:true}]};
 const curio=()=>sesion.turno('/curiosidad',p,{},guardar,mente);
 const par=s=>sesion.pares(s,p,{},guardar);
 par('ejemplos brisa 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21');
 assert.match(curio(),/RAM/);
 par('ejemplo brisa 2 3 17');
 assert.match(curio(),/brisa/);hora+=60000*minutos35;assert.match(curio(),/RAM/);
 assert.equal(foco35(p.flujo35,hora).atencion,0)
});
test('Fallo de guardado conserva tarea, bitácora y racha sin recompensa fantasma',()=>{
 const p={tasks:{},topics:{}};cargar35(p);
 const sesion=tripulacion35(),falla=()=>{throw Error('sin espacio')};
 const a=JSON.stringify(p);assert.throws(()=>sesion.turno('/avance Funcionó con el ejemplo',p,{},falla),/sin espacio/);
 assert.equal(JSON.stringify(p),a);
 sesion.pares('ejemplos brisa 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21',p,{},()=>{});
 const b=JSON.stringify(p);assert.throws(()=>sesion.pares('ejemplo brisa 2 3 17',p,{},falla),/sin espacio/);
 assert.equal(JSON.stringify(p),b);
});
test('Rechaza historial incoherente sin reescribir el perfil',t=>{
 const {hablar,perfil,path,home}=chat(t);
 hablar('/codigo js suma','/probar [[[2,3],5]]','/probar [[[4,6],10]]');
 const p=perfil();p.flujo35.puntos=2;assert.throws(()=>perfilFlujo35(p.flujo35));
 const s=JSON.stringify(p);writeFileSync(path,s);
 const r=spawnSync(process.execPath,[bin,'--estado'],{env:{...process.env,HOME:home},encoding:'utf-8'});
 assert.notEqual(r.status,0);assert.equal(readFileSync(path,'utf8'),s)
});
test('La serie avanza sola y se detiene sin premiar un fallo, una repetición o un lote inválido',t=>{
 const {hablar,perfil}=chat(t);
 const a=hablar('/codigo js suma','/serie [[[2,3],5]] | [[[4,5],9]] | [[[7,8],15]]');
 assert.match(a,/recompensa \+1.*\n.*\n.*recompensa \+2.*\n.*\n.*recompensa \+3/);
 assert.equal(perfil().flujo35.puntos,6);
 const b=hablar('/codigo js suma','/serie [[[2,3],5]] | [[[4,6],10]]','/serie [[[8,9],17]] | [[[8,9],17]]','/serie [[[5,7],12]] | [[[9,10],20]] | [[[7,9],16]]');
 assert.match(b,/entrada entre las tandas/);
 assert.match(b,/Prueba repetida/);assert.match(b,/Sin recompensa/);
 assert.equal(perfil().flujo35.puntos,10);assert.equal(perfil().flujo35.logros,4);
});
test('Un límite de tiempo alcanzado dentro de una serie impide arrancar la próxima tanda',()=>{
 let hora=1000;const sesion=tripulacion35({reloj:()=>hora}),p={tasks:{},topics:{}};cargar35(p);
 let llamadas=0;
 const codigo={actual:()=>({programa:{ops:[{op:'suma'}]},pruebas:[]})};
 const guardar=()=>{hora+=minutos35*60000};
 const x=sesion.turno('/serie [[[2,3],5]] | [[[4,5],9]]',p,{},guardar,{},codigo,{test(){llamadas++;return 'Control simulado.'}});
 assert.equal(llamadas,1);assert.match(x,/Terminó el plazo/);assert.equal(p.flujo35.logros,1)
});
