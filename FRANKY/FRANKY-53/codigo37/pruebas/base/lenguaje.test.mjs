import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdtempSync,statSync,readdirSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {spawnSync} from 'node:child_process';
import {classifyText,readReply,readTechnical,teachReading,readingExperiments,readingRules,readingExamples,rejectionTest} from '../../app/observa/lectura.mjs';
import {fromV1} from '../../app/observa/observer-normalize.mjs';
import {analyze} from '../../app/observa/analisis.mjs';
import {demo} from '../../app/observa/ejemplos.mjs';
import {answer} from '../../app/observa/voz.mjs';
const kinds=t=>readReply(t).pieces.map(x=>x.kind);
const lesson={target:'hipotesis',first:'Por lo visto el disco no funciona.',second:'Por lo visto la compilación pasó.',test:'Por lo visto el proceso terminó con errores.'};
test('Los pesos exportados reproducen las 128 predicciones, márgenes y rasgos del examen de Python',()=>{
 const file=JSON.parse(readFileSync(new URL('../examen-lenguaje.json',import.meta.url)));
 const counts={es:0,en:0},mistakes=[];
 for(const entry of file.cases){
   const y=classifyText(entry.text);
   for(const k of ['predicted','margin','active'])assert.equal(y[k],entry[k],entry.text+' · '+k);
   if(y.predicted===entry.expected)counts[entry.language]++;else mistakes.push(entry.text);
 }
 assert.equal(file.cases.length,128);
 assert.deepEqual(counts,{es:55,en:60});assert.equal(mistakes.length,13);
});
test('La negación distingue falta de ejecución, resultado adverso y ausencia de fallo',()=>{
 assert.deepEqual(kinds('No ejecuté la prueba. La prueba no pasó. La prueba no falló.'),['pendiente','fallo','exito']);
 assert.deepEqual(kinds("I didn't run the test. The test did not pass. The test did not fail."),['pendiente','fallo','exito']);
 assert.deepEqual(kinds('El cambio debería funcionar, pero no ejecuté las pruebas.'),['hipotesis','pendiente']);
 assert.deepEqual(kinds('El proceso terminó con código 5. El comando devolvió 0.'),['fallo','exito']);
});
test('Una respuesta pública aislada separa acciones, condiciones y pendientes de un resultado comprobado',()=>{
 const r=readReply('I updated boot.cpp. The build passed. I have not tested the APK on Android. If the VM hangs, check the driver.');
 assert.deepEqual(r.pieces.map(x=>x.kind),['accion','exito','pendiente','condicion']);
 assert.match(r.pieces[0].meaning,/boot\.cpp/);
 assert.equal(r.pieces[1].evidence,null);
 assert.match(r.pieces[1].meaning,/no tengo una comprobación/i);
 assert.ok(r.glossary.some(x=>x.word==='driver'));
});
test('Solo texto público. Se excluyen el bloque interno, el código, las citas y las partes no públicas',()=>{
 const raw='<think>secreto</think>La prueba pasó.\n> The test failed.\n~~~js\nThe build failed.\n~~~\n<analysis>omitir';
 const r=readReply(raw);
 assert.equal(r.pieces.length,1);assert.equal(r.excluded,4);
 assert.doesNotMatch(JSON.stringify(r),/secreto|omitir|The (test|build) failed/);
 const info={sessionID:'s',id:'m',role:'assistant',time:{completed:5},modelID:'demo',providerID:'local'};
 const row={sessionID:'s',messageID:'m',id:'a',type:'reasoning',text:'PRIVADO'};
 const events=fromV1([{info,parts:[row,{...row,id:'b',type:'text',text:'<think>PRIVADO</think>Mensaje final.'}]}],'s',true);
 assert.equal(events.length,1);assert.equal(events[0].text,'Mensaje final.');
 assert.doesNotMatch(JSON.stringify(events),/PRIVADO/);
});
test('Retoma solo referencias únicas y pide aclaración cuando hay dos archivos posibles',()=>{
 assert.equal(readReply('I checked it.','I opened inicio.js.').pieces[0].refers,'inicio.js');
 const ambiguous=readReply('I checked it.','I opened inicio.js and fin.js.').pieces[0];
 assert.equal(ambiguous.kind,'aclarar');assert.equal(ambiguous.refers,null);
 assert.deepEqual(ambiguous.options,['inicio.js','fin.js']);
});
test('Una corrección explícita solo retira una afirmación compatible de su autor',()=>{
 const a={role:'assistant',provider:'local',model:'uno',kind:'dialogue',text:'All tests passed.',id:'A'};
 const b={...a,id:'B',text:'Correction: I did not run the tests.'};
 assert.deepEqual(readTechnical([a,b]).pieces.map(x=>x.kind),['retirada','pendiente']);
 for(const rows of [[a,{...b,model:'dos'}],[{...a,text:'The test passed for a.js.'},{...b,text:'Correction: I did not run the test for b.js.'}]]){
  const r=readTechnical(rows);assert.equal(r.pieces[0].retractedBy,null);assert.equal(r.pieces[1].corrects,null);
 }
});
test('El diálogo identifica rectificaciones y el alcance de la comprobación en una sesión bilingüe',()=>{
 const r=analyze(demo('lenguaje'));
 assert.deepEqual(r.language.pieces.map(x=>x.kind),['exito','retirada','pendiente','hipotesis','condicion','pregunta']);
 assert.equal(r.language.pieces[0].evidence.verdict,'respaldada');
 assert.equal(r.language.pieces[2].corrects,'E5.2');
 assert.match(answer(r,'¿Se corrigió?'),/E5\.2/);
 assert.match(answer(r,'¿Qué quedó pendiente?'),/integration tests/);
 assert.ok(r.trace.some(x=>x.id==='conversation:lectura-tecnica'));
});
test('Una afirmación contradicha impide aprender y una corrección lingüística no autoriza el entrenamiento de acciones',()=>{
 const events=demo('negacion'),r=analyze(events);
 assert.equal(r.language.pieces[0].evidence.verdict,'contradicha');
 assert.equal(r.training,null);
 events[4].text='Al parecer la sintaxis de suma.js falló.';
 const hedged=analyze(events);
 assert.equal(hedged.language.pieces[0].kind,'hipotesis');
 assert.equal(hedged.status,'recuperacion');assert.equal(hedged.training,null);
});
test('Los mensajes largos se señalan como parciales y se limita el trabajo por mensaje',()=>{
 const r=readReply('The build passed '+('x'.repeat(520))+' but it failed.');
 assert.equal(r.shortened,true);assert.equal(r.pieces[0].kind,'incierto');
 const more=readReply('The build passed. '.repeat(110));assert.equal(more.pieces.length,96);assert.ok(more.shortened);
 assert.throws(()=>readReply('a'.repeat(48001)),/48.000/);
});
test('Dos correcciones bilingües reales mejoran su tercer caso manteniendo 51 lecturas de control',()=>{
 assert.deepEqual(readingRules().map(x=>x.prefix),['al parecer','my hunch is that']);
 for(const [i,trial] of readingExperiments.entries()){
  assert.ok(trial.errors.every(x=>x!=='hipotesis'));assert.notEqual(trial.before,'hipotesis');
  assert.equal(trial.after,'hipotesis');assert.equal(trial.review,'aceptar');assert.equal(trial.gate,'incorporar');
  assert.deepEqual(trial.checks,{controls:51,changed:0});
  assert.deepEqual(kinds(readingExamples[i].test),['hipotesis']);
  assert.deepEqual(trial.trace.map(x=>x.id),['base:XX-08','base:XIX-28']);
 }
 assert.deepEqual(kinds('Al parecer el arranque falló. ¿Al parecer el arranque falló? Al parecer no ejecuté la prueba.'),['hipotesis','pregunta','pendiente']);
 assert.deepEqual(kinds('El arranque falló.'),['fallo']);
});
test('Rechaza una regla que parece mejorar el caso de examen pero cambia otros dos casos',()=>{
 const {trial}=rejectionTest();
 assert.equal(trial.after,'hipotesis');assert.equal(trial.checks.changed,2);
 assert.equal(trial.review,'revertir');assert.equal(trial.valid,false);
 assert.notEqual(trial.gate,'incorporar');assert.deepEqual(kinds('The build passed.'),['exito']);
});
test('Una etiqueta sin transferencia, un duplicado y un éxito impuesto no pueden enseñar una regla',()=>{
 const rejected=teachReading({...lesson,test:'El proceso del sistema no funciona.'},undefined,true);
 assert.equal(rejected.review,'mantener_original');assert.equal(rejected.valid,false);
 assert.notEqual(rejected.gate,'incorporar');
 assert.throws(()=>teachReading({...lesson,test:lesson.first}),/repitió/);
 assert.throws(()=>teachReading({...lesson,target:'exito'}),/admitido/);
 assert.throws(()=>teachReading({...lesson,first:'<think>oculto</think>Texto.'}),/pública/);
 assert.throws(()=>teachReading(readingExamples[0]),/ya tiene/);
});
test('Una lección sin aprobación se evalúa sin modificar la memoria',()=>{
 const trial=teachReading(lesson);
 assert.equal(trial.valid,true);assert.notEqual(trial.gate,'incorporar');
 assert.equal(trial.rule.prefix,'por lo visto');assert.equal(readingRules().length,2);
 assert.deepEqual(kinds(lesson.first),['fallo']);
});
function terminal(t){
 const home=mkdtempSync(join(tmpdir(),'reverse-lectura-')),base=join(home,'REVERSE','memoria','observa');
 t.after(()=>rmSync(home,{recursive:true,force:true}));
 const app=fileURLToPath(new URL('../../app/reverse.mjs',import.meta.url));
 const invoke=(args,input='')=>spawnSync(process.execPath,[app,'--observa',...args,'--json'],{input,encoding:'utf8',env:{...process.env,HOME:home},timeout:12000});
 const run=(args,input)=>{const r=invoke(args,input);assert.equal(r.status,0,r.stderr);return JSON.parse(r.stdout)};
 return {base,run,invoke};
}
const batch=Object.values(lesson).join('\n')+'\n';
test('La terminal conserva solo el inicio y la etiqueta con permiso, reaplica al reiniciar y permite desactivar',t=>{
 const {base,run}=terminal(t);
 assert.equal(run(['--aprender-lectura'],batch).saved,false);assert.deepEqual(readdirSync(base),[]);
 assert.equal(run(['--aprender-lectura','--guardar'],batch).saved,true);
 const files=readdirSync(base);assert.equal(files.length,1);
 const p=join(base,files[0]);
 assert.equal(statSync(p).mode&0o777,0o600);
 assert.deepEqual(JSON.parse(readFileSync(p)),{prefix:'por lo visto',target:'hipotesis'});
 assert.equal(run(['--mis-errores']).mine.length,1);
 assert.equal(run(['--leer'],'Por lo visto la aplicación falló.').pieces[0].kind,'hipotesis');
 assert.equal(run(['--desactivar-lectura','por lo visto']).disabled.prefix,'por lo visto');
 assert.equal(run(['--deepseek'],'Por lo visto la aplicación falló.').pieces[0].kind,'fallo');
 assert.equal(run(['--mis-errores']).mine.length,0);
});
test('No persiste una propuesta que falla. Rechaza entradas sensibles y detecta un archivo modificado',t=>{
 const {base,run,invoke}=terminal(t);
 const args=['--aprender-lectura','--guardar'];
 assert.equal(run(args,batch.replace(lesson.test,'El proceso del sistema no funciona.')).saved,false);
 assert.notEqual(invoke(args,batch.replace('el disco','password=ejemplo')).status,0);
 assert.deepEqual(readdirSync(base),[]);
 assert.ok(run(args,batch).saved);
 writeFileSync(join(base,readdirSync(base)[0]),'{"target":"fallo","prefix":"por lo visto"}');
 assert.match(invoke(['--leer'],'The test passed.').stderr,/huella/);
});
