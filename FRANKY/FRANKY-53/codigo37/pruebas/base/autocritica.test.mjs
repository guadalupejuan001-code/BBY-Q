import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,readdirSync,rmSync,mkdtempSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {createAudit,buildTrial,testReading,auditNames} from '../../app/observa/autocritica.mjs';
import {saveAudit,openAudit,retireAudit} from '../../app/observa/memoria-auto.mjs';
import {readReply,readingRules,initialReading} from '../../app/observa/lectura.mjs';
import {brain} from '../../app/observa/xi.mjs';
import {analyze} from '../../app/observa/analisis.mjs';
import {demo} from '../../app/observa/ejemplos.mjs';
import {answer} from '../../app/observa/voz.mjs';
const probe=s=>readReply(s).pieces;
const types=s=>probe(s).map(x=>x.kind);
const custom=(s,eng)=>readReply(s,'',readingRules(),eng);
function directory(t){
 const base=mkdtempSync(join(tmpdir(),'reva-'));
 t.after(()=>rmSync(base,{force:true,recursive:true}));
 return base;
}
test('Detecta sus primeras lecturas equivocadas de forma autónoma y distingue su error del ajeno',()=>{
 const r=analyze(demo('autocritica'));
 assert.deepEqual(r.language.pieces.map(x=>x.originalIntent),['exito','exito','fallo','fallo']);
 assert.deepEqual(r.language.pieces.map(x=>x.kind),['pendiente','pendiente','accion','hipotesis']);
 assert.equal(r.training,null);
 assert.ok(r.language.pieces.every(x=>x.audit.changed&&x.audit.review==='aceptar'&&x.evidence===null));
 assert.match(answer(r,'¿Te equivocaste?'),/Corregí mi lectura/);
 const conflict=analyze(demo('negacion'));
 assert.ok(conflict.language.contradictions.length);
 assert.ok(conflict.language.pieces.every(x=>!x.audit?.changed));
});
test('Aprende a mantener bajo reserva el resultado subordinado a una negación',()=>{
 assert.deepEqual(types('I cannot claim the tests passed.'),['pendiente']);
 assert.deepEqual(types('The build passed, which does not mean the tests passed.'),['exito','pendiente']);
 assert.deepEqual(types('Que compile no implica que la aplicación funciona.'),['pendiente']);
 assert.deepEqual(types('Hasta donde sé, la instalación falló.'),['hipotesis']);
 assert.deepEqual(types('¿Puedes confirmar que la compilación pasó?'),['pregunta']);
 assert.equal(probe('I can confirm the build passed.')[0].evidence,null);
});
test('El recuento respeta cero ejecuciones, omisiones, fallos, orden de campos y alcance',()=>{
 for(const [s,k]of [['0 passed, 0 failed, 5 skipped.','pendiente'],['0 passed, 0 failed, 0 skipped.','pendiente'],
   ['1 failed, 1 skipped, 89 passed.','fallo'],['5 passed, 0 failed, 0 skipped.','exito'],
   ['Total: 24 aprobadas, 0 fallidas, 1 omitida.','pendiente'],['2 passed, 1 failed.','fallo'],
   ['0 failed, 7 skipped.','pendiente'],['4 passed, 1 failed, 0 failed.','incierto']]){
   const x=probe(s)[0];assert.equal(x.kind,k,s);assert.equal(x.evidence,null);
 }
});
test('Prueba de invariancia al renombrar sin modificar el archivo',()=>{
 const p=probe('Actualicé failed.js.')[0];
 assert.equal(p.originalIntent,'fallo');assert.equal(p.kind,'accion');
 assert.equal(p.audit.family,'nombre');assert.deepEqual(p.files,['failed.js']);
 assert.deepEqual(types('Actualicé suma.js.'),['accion']);
 assert.deepEqual(types('The test failed.'),['fallo']);
 assert.deepEqual(types('The test passed for failed.js.'),['exito']);
});
test('Se abstiene de aprender de textos retirados, citas, mensajes internos, condiciones o trazas parciales',()=>{
 const c=createAudit();
 for(const s of ['<think>I cannot claim the tests passed.</think> La prueba pasó.','> Actualicé failed.js.','"0 passed, 0 failed, 8 skipped."',
   'If the tests passed, open failed.js.', 'I cannot claim the tests passed. Correction: The tests passed.'])custom(s,c);
 assert.equal(c.active.size,0);
 const turn=demo('autocritica');turn.splice(1,0,{...turn[1],kind:'gap'});
 const result=analyze(turn,{audit:c});assert.equal(c.active.size,0);assert.equal(result.status,'incompleta');
 assert.ok(result.language.pieces.every(x=>x.audit.gate==='abstener'));
});
test('Construye ensayos con un examen reservado y controles de transferencia para los tres patrones',()=>{
 for(const family of Object.keys(auditNames)){
  const {score,evidence}=buildTrial(family,initialReading);
  assert.equal(score.held,32);assert.equal(score.trained,32);assert.ok(score.before<score.after);
  assert.equal(score.after,score.held);assert.equal(score.anchors,32);assert.equal(score.declines,0);
  assert.equal(evidence.filter(x=>x.loss).length,0);
 }
});
test('Una regresión inducida bloquea la promoción aunque el ejemplo detonante se haya corregido',()=>{
 const memory=createAudit(),trace=[];
 const trial=buildTrial('matiz',initialReading,()=> 'hipotesis');
 assert.ok(trial.score.declines>0);
 memory.cache.set('matiz',trial);
 const a=testReading('I cannot claim the tests passed.','exito',memory,initialReading,brain(trace));
 assert.equal(a.gate,'revertir');assert.equal(a.changed,false);assert.equal(memory.active.size,0);
 assert.ok(trace.some(x=>x.id==='evidence:oc-autocritica'));
});
test('La memoria es reversible, se revalida y no conserva frases ni rutas del turno',t=>{
 const dir=directory(t),a=createAudit(),text='I opened carpeta/failed-maybe.js.';
 custom(text,a);custom('I cannot claim the tests passed.',a);custom('0 passed, 0 failed, 99 skipped.',a);
 assert.equal(a.active.size,3);assert.equal(saveAudit(dir,a).length,3);
 assert.deepEqual(saveAudit(dir,a),[]);
 for(const f of readdirSync(dir))assert.doesNotMatch(readFileSync(join(dir,f),'utf8'),/carpeta|claim|99 skipped/);
 const b=openAudit(dir);assert.equal(b.active.size,3);
 const next=custom('Hasta donde sé, el arranque falló.',b).pieces[0];
 assert.equal(next.kind,'hipotesis');assert.equal(next.audit.reused,true);
 retireAudit(dir,'nombre');assert.equal(openAudit(dir).active.size,2);
 const f=join(dir,'auto-matiz.json');const data=JSON.parse(readFileSync(f));data.score.after=7;
 writeFileSync(f,JSON.stringify(data));assert.throws(()=>openAudit(dir),/no reproduce/);
});
test('El texto pegado no guarda nada por defecto y el ejercicio sin red puede persistir tres reglas',t=>{
 const home=directory(t),file=fileURLToPath(new URL('../../app/reverse.mjs',import.meta.url));
 const run=(args,input='')=>{
   const r=spawnSync(process.execPath,[file,'--observa',...args,'--json'],{encoding:'utf8',env:{...process.env,HOME:home},input,timeout:16000});
   assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout);
 };
 const message='I cannot claim the tests passed.';
 assert.equal(run(['--leer'],message).pieces[0].audit.changed,true);
 assert.deepEqual(run(['--progreso']),[]);
 assert.deepEqual(run(['--leer','--aprender'],message).saved,['matiz']);
 assert.equal(run(['--practicar-auto']).saved.length,2);
 assert.deepEqual(run(['--practicar-auto']).saved,[]);
 assert.equal(run(['--progreso']).length,3);
 assert.equal(run(['--desactivar-auto','recuento']).disabled,'recuento');
 assert.equal(run(['--progreso']).length,2);
});
