#!/usr/bin/env node
'use strict';
// Run a fixed, local mission containing all seven tools in a fresh directory.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {spawnSync}=require('node:child_process');
const {createHandky}=require('./bridge/handky.cjs');
const base=fs.mkdtempSync(path.join(os.tmpdir(),'franky-mx-demo-'));
const project=path.join(base,'Proyecto'),home=path.join(base,'FRANKY');
fs.mkdirSync(project,{mode:0o700});
const put=(file,text)=>fs.writeFileSync(path.join(project,file),text,{flag:'wx',mode:0o600});
put('ensayo.mx','backend system;\nfn suma(a: u64, b: u64) -> u64 { return a + b; }\n');
put('prueba.c','#include <stdio.h>\nint main(void){printf("%d\\n",40+2);return 0;}\n');
const picture=spawnSync('/usr/bin/ffmpeg',['-v','error','-nostdin','-f','lavfi','-i','testsrc=size=96x64:duration=1:rate=1','-threads','1','-frames:v','1',path.join(project,'patron.png')],{timeout:12000});
if(picture.status!==0)throw Error('La demostración necesita FFmpeg con testsrc y PNG.');
const plan={tasks:[
 {hand:1,tool:'terminal',action:'test',source:'ensayo.mx',entry:'suma',args:[40,2],expected_value:'42'},
 {hand:2,tool:'debug',source:'prueba.c',expected_stdout:'42\n'},
 {hand:3,tool:'media',action:'rotate',source:'patron.png',destination:'giro.png',turn:90},
 {hand:4,tool:'clipboard',action:'copy',text:'Verificación de FRANKY MX'},
 {hand:4,tool:'clipboard',action:'paste',destination:'avance.txt',after:[3]},
 {hand:4,tool:'restore',action:'save',source:'avance.txt',after:[4]},
 {hand:1,tool:'notebook',action:'append',kind:'knowledge',title:'Mundo X',text:'Las dos pruebas devolvieron 42.',after:[0,1]},
 {hand:3,tool:'meter',action:'benchmark',source:'giro.png',operation:'hash',samples:8,after:[2]},
 {hand:2,tool:'restore',action:'list',source:'avance.txt',after:[5]}
]};
function log(e){
  fs.appendFileSync(path.join(base,'eventos.jsonl'),JSON.stringify(e)+'\n',{mode:0o600});
  if(e.event==='brain_contract')console.log('F'+e.hand+' · contrato confirmado en FRANKY 88');
  if(e.event==='task_verified')console.log('F'+e.hand+' · '+e.label+' · verificado en '+(e.elapsed_ns/1e6).toFixed(2)+' ms');
  if(e.event==='task_failed'||e.event==='mission_rejected')console.error(e.error);
}
(async()=>{
  console.log('Proyecto temporal',project);
  const body=createHandky({home,onEvent:log});
  body.open(project);
  console.log('FRANKY › Trabajo › Handky');
  process.once('SIGINT',()=>body.cancel());
  const receipt=await body.submit(plan,{allowExec:true});
  const notes=await body.read({hand:1,tool:'notebook',action:'list',kind:'knowledge'});
  if(receipt.code!==0||receipt.reviewed!==4||receipt.mission.verified!==9||!notes.entries.length)
    throw Error('Comprobación incompleta. Revisa eventos.jsonl en '+base);
  console.log('FRANKY 88 · 4 contratos y 4 revisiones. Las 7 herramientas completaron 9 tareas.');
  console.log('Cuaderno F1 · '+notes.entries[0].text);
  console.log('Handky · '+body.state().status);
  body.close();
  console.log('Archivos y eventos en '+base);
})().catch(e=>{console.error(e.message);process.exitCode=1;});
