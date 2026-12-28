import {test} from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {mkdtempSync,rmSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {reviewPrompt,promptText,historyOfPrompts} from '../../app/observa/prompt.mjs';
import {analyze} from '../../app/observa/analisis.mjs';
import {demo} from '../../app/observa/ejemplos.mjs';
import {answer} from '../../app/observa/voz.mjs';
const codes=(s,c={})=>reviewPrompt(s,c).findings.map(x=>x.code);
const turn=(text,session='demo-ambiguo')=>[{session,kind:'dialogue',role:'user',text,message:'origen'}];
test('Una expresión informal o un error de escritura no son por sí mismos un fallo',()=>{
 for(const raw of ['oye revisa suma.js xD','que incluso vea los fallos del promt mio.','Explícame qué significa «hazlo más rápido».','dame un resumen','Revisa el código de inicio.js y dime qué hace.'])assert.deepEqual(codes(raw),[],raw);
});
test('El alcance importa para distinguir dos instrucciones incompatibles',()=>{
 for(const raw of ['No modifiques nada y edita suma.js.','Edita suma.js y no cambies suma.js.','Edita a.js sin modificar ningún archivo.','Ejecuta la prueba y no ejecutes nada.','Sin código, dame el código completo.','Solo JSON. Incluye una explicación fuera del JSON.'])assert.deepEqual(codes(raw),['contradiccion'],raw);
 for(const raw of ['Edita a.js sin cambiar b.js','No modifiques a.js y cambia b.js','Dime cómo modifica el archivo sin editar nada','Cambia a.js sin modificar ningún otro archivo','Corrige el texto en una copia, sin modificar el original','Solo JSON. Incluye una explicación dentro del JSON.'])assert.deepEqual(codes(raw),[],raw);
});
test('Distingue límites numéricos incompatibles sin confundir unidades o alternativas',()=>{
 assert.deepEqual(codes('Escribe al menos 40 palabras y máximo 20 palabras.'),['contradiccion']);
 for(const s of ['Escribe al menos 20 palabras y máximo 40 palabras','Usa exactamente 5 líneas y máximo 4 palabras','Responde en exactamente 2 líneas o exactamente 4 líneas','Usa al menos 3 ejemplos y máximo 3 ejemplos'])assert.deepEqual(codes(s),[]);
});
test('Un objetivo de rendimiento mal definido recibe una pregunta y no una cifra inventada',()=>{
 const r=reviewPrompt('Hazlo más rápido');
 assert.deepEqual(r.findings.map(x=>x.code),['falta_contexto','criterio_abierto']);
 assert.match(r.suggestion,/métrica elegida/);assert.doesNotMatch(r.suggestion,/\d/);
 assert.deepEqual(codes('Acelera inicio.js y mide el tiempo de arranque con la misma entrada.'),[]);
 assert.deepEqual(codes('Soluciona el error.'),['falta_contexto']);
 assert.deepEqual(codes('Corrige el error al iniciar Node, aparece TypeError.'),[]);
});
test('El papel de OpenCode puede requerir aclaración, observar explícitamente ya define el papel',()=>{
 const r=reviewPrompt('Quiero usar la API de OpenCode con REVERSE');
 assert.equal(r.code,'varias_lecturas');assert.match(r.findings[0].question,/observe/);
 assert.deepEqual(codes('Conecta REVERSE a la API de OpenCode para que observe errores y explique las acciones.'),[]);
});
test('Retoma el turno anterior solo con un archivo único, sin huecos y en la misma sesión',()=>{
 const r=analyze(demo('ambiguo'),{previous:turn('Revisa uno.js')});
 assert.equal(r.prompt.code,'criterio_abierto');assert.match(r.prompt.note,/uno.js/);
 assert.equal(analyze(demo('ambiguo'),{previous:turn('Revisa uno.js','ses-otra')}).prompt.code,'falta_contexto');
 assert.equal(analyze(demo('ambiguo'),{previous:turn('Compara uno.js con dos.js')}).prompt.code,'varias_lecturas');
 const prior=[...turn('Revisa uno.js'),{kind:'gap',session:'demo-ambiguo'}];
 assert.equal(analyze(demo('ambiguo'),{previous:prior}).prompt.code,'falta_contexto');
});
test('Una edición prohibida no se convierte en una lección aunque obtenga una salida 0',()=>{
 const r=analyze(demo('limite'),{permission:true});
 assert.equal(r.status,'recuperacion');assert.equal(r.prompt.code,'sin_indicio');
 assert.equal(r.prompt.action.verdict,'limite_excedido');assert.equal(r.training,null);
 const text=answer(r,'¿El fallo fue de mi promt?');assert.match(text,/E1/);assert.match(text,/E3/);
 const q=analyze(demo('conflicto'),{permission:true});
 assert.equal(q.prompt.code,'contradiccion');assert.equal(q.training,null);
 assert.notEqual(q.prompt.action.verdict,'limite_excedido');
});
test('Distingue entorno, objetivo equivocado, prueba intermedia y traza parcial',()=>{
 assert.equal(analyze(demo('entorno')).prompt.action.verdict,'problema_entorno');
 assert.equal(analyze(demo('otro')).prompt.action.verdict,'objetivo_distinto');
 assert.notEqual(analyze(demo('distractor')).prompt.action.verdict,'objetivo_distinto');
 const rows=demo('limite');rows.splice(2,0,{...rows[2],kind:'gap'});
 assert.equal(analyze(rows).prompt.action.verdict,'traza_insuficiente');
 const x=demo('conflicto');x[0].kind='gap';assert.equal(analyze(x).prompt.code,'omitido');
});
test('Una pregunta repetida solo aporta un voto por sesión y se excluyen pedidos no disponibles',()=>{
 const stats=historyOfPrompts([{turns:[turn('Hazlo más rápido'),turn('Hazlo más rápido')]},{turns:[turn('Hazlo más rápido')]},{turns:[[{role:'user',kind:'gap'}]]}]);
 assert.equal(stats.total,2);assert.deepEqual(stats.issues.map(x=>x.count),[2,2]);assert.ok(!JSON.stringify(stats).includes('Hazlo'));
});
test('La revisión previa no guarda el contenido del pedido y filtra secretos comunes',()=>{
 const temp=mkdtempSync(join(tmpdir(),'reverse-prompt-'));
 const app=fileURLToPath(new URL('../../app/reverse.mjs',import.meta.url));
 const execute=(input,...flags)=>execFileSync(process.execPath,[app,'--observa',...flags],{env:{...process.env,HOME:temp},input,encoding:'utf8',stdio:['pipe','pipe','pipe']});
 try{
  const r=JSON.parse(execute('Revisa esto','--prompt','--json'));assert.equal(r.code,'falta_contexto');
  assert.match(execute('','--promt','Corrige x.js y no edites archivos.'),/incompatibles/);
  assert.throws(()=>execute('api_key=dato_privado','--prompt'));
  assert.deepEqual(readdirSync(join(temp,'REVERSE','memoria','observa')),[]);
 }finally{rmSync(temp,{recursive:true,force:true})}
});
