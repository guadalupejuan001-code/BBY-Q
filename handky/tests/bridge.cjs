'use strict';
const {runMission,install,catalog}=require('../bridge/franky.cjs');
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),assert=require('node:assert/strict');
const base=fs.mkdtempSync(path.join(os.tmpdir(),'franky-e2e-'));
const home=path.join(base,'home'),project=path.join(base,'project');
fs.mkdirSync(project);
(async()=>{
  install(home);
  assert.equal(catalog().tools.length,13);
  const events=[];
  const tasks=[
    {tool:'notebook',hand:1,action:'append',kind:'progress',text:'Preparando la prueba local'},
    {tool:'clipboard',hand:2,action:'copy',text:'Contenido de la mano 2'},
    {tool:'meter',hand:3,action:'system'},
    {tool:'terminal',hand:4,action:'test',source:'suma.mx',entry:'suma',args:[54,34],expected_value:'88'},
    {tool:'clipboard',hand:2,action:'paste',destination:'recibo.txt',after:[1]},
    {tool:'restore',hand:1,action:'list',source:'recibo.txt',after:[4]}];
  fs.writeFileSync(path.join(project,'suma.mx'),'backend system;\nfn suma(a: u64, b: u64) -> u64 { return a + b; }\n');
  const out=await runMission({project,home,plan:{tasks},allowExec:true,onEvent:e=>events.push(e)});
  const contracts=events.filter(e=>e.event==='brain_contract'),reviews=events.filter(e=>e.event==='brain_review');
  assert.equal(new Set(contracts.map(e=>e.brain_pid)).size,4);assert.equal(out.reviewed,4);
  assert.equal(reviews.length,4);assert.equal(out.mission.verified,6);assert.equal(out.code,0);
  assert.equal(fs.readFileSync(path.join(project,'recibo.txt'),'utf8'),'Contenido de la mano 2');
  const last=events.find(e=>e.event==='task_verified'&&e.task===5);
  assert.equal(last.result.versions.length,1);
  console.log('FRANKY 88 real · 4 PID de mente con contratos recordados y 4 revisiones · 6 tareas MX verificadas');
  if(process.env.FRANKY_EXAMPLE_LOG)fs.writeFileSync(process.env.FRANKY_EXAMPLE_LOG,events.map(x=>JSON.stringify(x)+'\n').join(''));
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>fs.rmSync(base,{recursive:true,force:true}));
