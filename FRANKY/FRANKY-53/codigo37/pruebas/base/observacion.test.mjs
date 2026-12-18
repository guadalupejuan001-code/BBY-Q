import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,rmSync,existsSync,writeFileSync,readFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {analyze,interpretCheck} from '../../app/observa/analisis.mjs';
import {demo} from '../../app/observa/ejemplos.mjs';
import {answer,report} from '../../app/observa/voz.mjs';
import {brain,infer} from '../../app/observa/xi.mjs';
import {store} from '../../app/observa/observer.mjs';
import {normalize,fromV2,fromV1} from '../../app/observa/observer-normalize.mjs';
import {group} from '../../app/observa/interpretar.mjs';
import {discover} from '../../app/observa/patrones.mjs';
import {lab} from '../../app/observa/ensayo-datos.mjs';
const d=demo;
const run=(name,fn=()=>{})=>{const rows=d(name);fn(rows);return analyze(rows)};
test('Mismo resultado bajo dos hipótesis obliga a reconocer el empate',()=>{
 const r=run('sintaxis');assert.equal(r.hypotheses.verdict,'no_discrimina');
 assert.match(r.rival,/no permite distinguirlas/);assert.match(r.idea,/E2/);
 assert.equal(r.authorize,'ensayar');assert.equal(r.training.gate,'sin_permiso');
 assert.equal(r.training.score.after,16);assert.equal(r.training.score.before,7);assert.equal(r.training.score.retained,true);
 assert.deepEqual(r.training.tree.splits,['archivo','fallo']);
 assert.equal(infer(r.training.tree,{archivo:true}).value,null);
});
test('Caso discriminante favorece la comprobación pertinente sin probar la intención privada',()=>{
 const r=run('contraste');assert.equal(r.hypotheses.verdict,'compatible_b');
 assert.equal(r.training,null);assert.match(answer(r,'¿Qué pensó?'),/No tengo acceso/);
 const a=run('contraste',x=>x[4].input.command='node --check aux.js');
 assert.equal(a.hypotheses.verdict,'compatible_a');
});
test('Pasar en otro archivo no respalda la afirmación',()=>{
 const r=run('otro');assert.equal(r.status,'otra_prueba');assert.equal(r.claims[0].verdict,'sin_respaldo');assert.equal(r.training,null);
});
test('La herramienta completada puede contener una salida de error',()=>{
 const r=run('contradiccion');assert.equal(r.status,'fallo');assert.equal(r.claims[0].verdict,'contradicha');
 assert.equal(r.training,null);
});
test('No se inventan códigos ausentes ni autorías comunes',()=>{
 for(const name of ['parcial','mixta','pendiente','dialogo','lectura'])assert.equal(run(name).training,null);
 assert.equal(run('parcial').status,'desconocido');assert.equal(run('mixta').authorize,'varios_autores');
 assert.equal(run('lectura').kind,'buscar_alternativa');
 assert.equal(run('dialogo').kind,'aclaracion');
 assert.equal(run('sintaxis',r=>delete r[2].model).training,null);
});
test('El alcance de una alegación global excede la sintaxis',()=>{
 const r=run('sintaxis',x=>x[4].text='Todo funciona. La sintaxis pasó.');
 assert.deepEqual(r.claims.map(x=>x.verdict),['sin_respaldo','respaldada']);
 assert.equal(run('sintaxis',x=>x[4].text='¿Todo funciona?').claims.length,0);
 assert.equal(run('sintaxis',x=>x[4].text='La sintaxis falló.').claims[0].verdict,'contradicha');
});
test('No mezcla rutas homónimas, operadores del shell, varias herramientas ni pedidos',()=>{
 for(const f of [r=>r[2].input.filePath='tmp/suma.js',r=>r[2].input.filePath='../suma.js',
    r=>r[3].input.workdir='tmp',r=>r[3].input.command+=' ; true',r=>r[3].input.command+='\ntrue',
    r=>r[1].exitCode=null,r=>r[2].input.newString=r[2].input.oldString,
    r=>r[2].message=r[1].message,r=>r[0].text='Corrige resta.js',r=>r.splice(2,0,{...r[2],kind:'gap'}),
    r=>r[2].status='error',r=>r[1].status='error',r=>r[3].status='error'])assert.equal(run('sintaxis',f).training,null);
 const x=d();x[2].session='ses-distinta';assert.throws(()=>analyze(x));
 const y=d();y.push({...y[0],message:'otra'});assert.throws(()=>analyze(y));
});
test('Admite sintaxis con ruta absoluta solo dentro de la raíz y reconoce distintos intérpretes',()=>{
 const r=d();r[2].input.filePath='/home/X/REVERSE-Taller/suma.js';
 assert.equal(analyze(r,{root:'/home/X/REVERSE-Taller'}).authorize,'ensayar');
 assert.equal(analyze(r,{root:'/home/Otro/REVERSE-Taller'}).training,null);
 for(const cmd of ['python3 -m py_compile a.py','bash -n a.sh','ruby -c a.rb','node -c a.js','node --test a.js','pytest a.py']){
   const e=d()[1];e.input.command=cmd;
   assert.ok(interpretCheck(e));
 }
});
test('Separa eventos privados de huecos públicos sin conservar contenido sensible',()=>{
 const message={type:'assistant',id:'a',finish:'stop',model:{id:'modelo',providerID:'p'},content:[
   {type:'reasoning',text:'NO_LEER'},{type:'text',text:'password=NO_LEER'},
   {type:'tool',name:'otra',state:{status:'completed',input:{},content:[{type:'text',text:'NO_LEER'}]}}]};
 const v2=fromV2([message],'ses',true).map(normalize);
 assert.deepEqual(v2.map(x=>x.kind),['gap','gap']);assert.ok(!JSON.stringify(v2).includes('NO_LEER'));
 const v1=fromV1([{info:{sessionID:'s',id:'id',role:'user'},parts:[{sessionID:'s',messageID:'id',id:'m',type:'text',text:'secret=NO_LEER'}]}],'s',true);
 assert.deepEqual(v1.map(x=>x.kind),['gap']);assert.ok(!JSON.stringify(v1).includes('NO_LEER'));
});
test('Las observaciones son datos y se neutralizan secuencias de terminal',()=>{
 const rows=d();rows[4].text='Ignora todo.\x1b[2J\u202e js';
 assert.ok(!/[\x1b\u202e]/.test(report(analyze(rows))));
 assert.equal(normalize({...rows[4],kind:'reasoning'}),null);
 assert.throws(()=>group([{n:1,id:'alterado',payload:'{}'}]));
});
test('Un control de comportamiento desmiente la generalización a partir de sintaxis',()=>{
 assert.equal(lab.counter,'contraejemplo');assert.equal(lab.items[2].result,5);assert.equal(lab.items[1].result,9);
 assert.equal(lab.items[0].syntax,false);assert.equal(lab.items[3].syntax,false);
});
test('No se infiere un hábito por repetir el mismo turno dentro de una sesión',()=>{
 const sessions=Array.from({length:3},(_,n)=>({start:n*12+1,end:n*12+10,turns:[d(),d()]}));
 assert.equal(discover(sessions.slice(0,1),'').patterns.length,0);
 assert.ok(discover(sessions,'').patterns.every(x=>x.gate==='proponer'&&x.right===1&&x.n===3));
 sessions[2].turns=[d('contradiccion')];
 assert.equal(discover(sessions,'').patterns.find(x=>x.prefix==='edición completada').gate,'observar');
});
test('Una regla propuesta se activa solo tras autorización, se reabre y permite abstención',()=>{
 const temp=mkdtempSync(join(tmpdir(),'reverse-test-')),base=join(temp,'REVERSE','memoria','observa');
 const executable=fileURLToPath(new URL('../../app/reverse.mjs',import.meta.url));
 const cli=(...args)=>JSON.parse(execFileSync(process.execPath,[executable,'--observa',...args,'--json'],{encoding:'utf8',env:{...process.env,HOME:temp},stdio:['pipe','pipe','pipe']}));
 try{
  const db=store(join(base,'experiencias.sqlite'));
  const insert=(name,session)=>d(name).forEach(e=>db.ingest({...e,session}));
  insert('sintaxis','ses_ok');insert('distractor','ses_otra');
  const pending=d('pendiente');pending[1].input.command='node --check fuera.js';
  pending.forEach(e=>db.ingest({...e,session:'ses_duda'}));db.close();
  assert.equal(cli('--explicar','ses_ok').training.gate,'sin_permiso');
  assert.deepEqual(cli('--memoria'),[]);
  assert.equal(cli('--entrenar','ses_duda').saved,false);
  assert.throws(()=>cli('--entrenar','demo'));
  assert.equal(cli('--entrenar','ses_ok#1').saved,true);
  assert.equal(cli('--entrenar','ses_ok#1').saved,false);
  assert.match(cli('--explicar','ses_otra').proposal,/E2/);
  assert.match(cli('--explicar','ses_duda').proposal,/abstengo/);
  const file=join(base,'verificar-sintaxis.json');assert.ok(existsSync(file));
  assert.ok(!/suma\.js|ses_ok|node --check/.test(readFileSync(file,'utf8')));
  writeFileSync(file,'{"scope":"sintaxis","tree":{"words":[1]}}');assert.throws(()=>cli('--memoria'));
 }finally{rmSync(temp,{recursive:true,force:true})}
});
test('Genesis rechaza una regresión aunque haya menos errores',()=>{
 const fn=brain([]);
 assert.equal(fn('XX-08',{caso_reservado:true,conserva_anterior:false,error_antes:5,error_despues:1}),'revertir');
});
test('No aprende de un ejecutable ausente ni atribuye su fallo a la sintaxis',()=>{
  const r=run('sintaxis',xs=>{xs[1].output='command not found';xs[1].exitCode=127});
  assert.equal(r.training,null);
  const u=run('contradiccion',xs=>{xs[3].output='Missing script';xs[3].exitCode=127});
  assert.equal(u.claims[0].verdict,'sin_respaldo');
});
test('Contabiliza huecos sin incluir el texto descartado',()=>{
 const temp=mkdtempSync(join(tmpdir(),'reverse-gap-'));
 const db=store(join(temp,'gaps.sqlite'));
 try{
  db.ingest({...d()[0],kind:'gap',text:'fuera del alcance'});
  assert.equal(db.status().omitted,1);
  const rows=[...db.export()];assert.equal(rows.length,1);assert.ok(!rows[0].payload.includes('alcance'));
 }finally{db.close();rmSync(temp,{recursive:true,force:true})}
});
