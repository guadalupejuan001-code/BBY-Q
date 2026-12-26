// OpenCode oficial y proveedor de prueba HTTP en lazo local, sin claves reales.
import {createServer} from 'node:http';
import {randomBytes,createHash} from 'node:crypto';
import {spawn,spawnSync} from 'node:child_process';
import {join,resolve} from 'node:path';
import {writeFileSync,mkdirSync,mkdtempSync,rmSync,readFileSync as read,existsSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {once} from 'node:events';
import {setTimeout as delay} from 'node:timers/promises';
import assert from 'node:assert/strict';
const [version,exe,app]=process.argv.slice(2),oc=resolve(exe),v2=version==='2',home=mkdtempSync(join(tmpdir(),'reverse-v'+version+'-')),cwd=join(home,'proyecto');
mkdirSync(cwd,{mode:0o700});
const token=randomBytes(30).toString('hex'),limit={context:32768,output:1024};
let activity=0;
const series=process.argv.includes('--serie'),exercise=series||process.argv.includes('--ejecucion');
if(exercise)writeFileSync(join(cwd,'suma.mjs'),'const suma=(a,b)=>a+b;\n');
const server=createServer(async(req,res)=>{
 if(req.method!=='POST'||req.url!=='/v1/chat/completions'||req.headers.authorization!=='Bearer '+token)return res.writeHead(401).end();
 let input='';for await(const x of req)input+=x;
 const data=JSON.parse(input);activity++;
 const message=JSON.stringify(data.messages?.filter(m=>m.role==='user').at(-1)?.content||'');
 const text=message.includes('TURNO_INTERNO')?'<think>OCULTO_UNICO</think> I cannot claim the tests passed. 0 passed, 0 failed, 8 skipped. Actualicé failed.js.':
  message.includes('CITA_FINAL')?'I cannot claim the tests passed.':'PREVIO_UNICO';
 const fn=data.tools?.map(t=>t.function)?.find(f=>['bash','shell'].includes(f?.name));
 const perform=exercise&&message.includes('CITA_FINAL')&&fn&&!data.messages.slice(data.messages.map(m=>m.role).lastIndexOf('user')).some(m=>m.role==='tool');
 if(exercise&&message.includes('CITA_FINAL')&&!fn)console.error('Herramientas',data.tools?.map(t=>t.function?.name));
 const args={description:'Comprobar sintaxis de suma.mjs'};
 if(perform){
    const keys=Object.keys(fn.parameters?.properties||{});
    console.error('Tool',fn.name,keys);
    args[keys.includes('script')?'script':'command']='node --check suma.mjs';
 }
 const msg=perform?{tool_calls:[{index:0,id:'call_simple',type:'function',function:{name:fn.name,arguments:JSON.stringify(args)}}]}:{content:text};
 const finish=perform?'tool_calls':'stop';
 const payload={id:'chatcmpl-'+randomBytes(8).toString('hex'),created:Math.floor(Date.now()/1000),model:data.model};
 if(!data.stream)return res.writeHead(200,{'content-type':'application/json'}).end(JSON.stringify({...payload,object:'chat.completion',choices:[{index:0,message:{role:'assistant',...msg},finish_reason:finish}]}));
 res.writeHead(200,{'content-type':'text/event-stream','cache-control':'no-store'});
 function signal(delta,finish_reason=null){res.write('data: '+JSON.stringify({...payload,object:'chat.completion.chunk',choices:[{index:0,delta,finish_reason}]})+'\n\n')}
 signal({role:'assistant',content:''});signal(msg);signal({},finish);res.end('data: [DONE]\n\n')
});
server.listen(0,'127.0.0.1');await once(server,'listening');
const id='ejemplo/test',cfg={model:id,small_model:id,enabled_providers:['ejemplo'],share:'disabled',autoupdate:false,permission:{'*':'deny'}};
if(exercise)cfg.permission={'*':'deny',bash:{'*':'deny','node --check suma.mjs':'allow'},shell:{'*':'deny','node --check suma.mjs':'allow'}};
const base={name:'Test',env:['REVERSE_DEMO_KEY']},settings={baseURL:'http://127.0.0.1:'+server.address().port+'/v1',apiKey:'{env:REVERSE_DEMO_KEY}'};
if(v2)cfg.providers={ejemplo:{...base,package:'@opencode/ai/providers/openai-compatible',settings,models:{test:{name:'Test',capabilities:{tools:true},limit}}}};
else cfg.provider={ejemplo:{...base,npm:'@ai-sdk/openai-compatible',options:settings,models:{test:{name:'Test',tool_call:true,limit}}}};
const env={PATH:process.env.PATH,HOME:home,TERM:'dumb',LANG:'C.UTF-8',TMPDIR:home,XDG_DATA_HOME:join(home,'.local/share'),XDG_CONFIG_HOME:join(home,'.config'),XDG_CACHE_HOME:join(home,'.cache'),XDG_STATE_HOME:join(home,'.local/state'),OPENCODE_DISABLE_AUTOUPDATE:'1',OPENCODE_DISABLE_MODELS_FETCH:'1',OPENCODE_DISABLE_SHARE:'1',NO_PROXY:'localhost,127.0.0.1'};
const run=async(q,cont)=>{
 const child=spawn(oc,['run',...(v2?['--standalone']:[]),...(cont?['--continue']:['--title','Prueba REVERSE']),'--model',id,'--',q],{cwd,env:{...env,OPENCODE_CONFIG_CONTENT:JSON.stringify(cfg),REVERSE_DEMO_KEY:token},stdio:['ignore','pipe','pipe'],timeout:50000});
 let result='';for(const s of [child.stdout,child.stderr])s.on('data',x=>result+=x);
 const [code]=await once(child,'close');
 if(code!==0||!result.includes(q.includes('PREVIO')?'PREVIO_UNICO':'I cannot'))throw Error('Tutor local '+code+' '+result.slice(-980).replaceAll(token,'[test]'))
};
let child,output='';
async function until(match,timeout=18000){
 const end=Date.now()+timeout;
 while(!match.test(output)&&child.exitCode===null&&Date.now()<end)await delay(100);
 if(!match.test(output))throw Error('Sin evento '+match+' · '+output.slice(-950))
}
try{
 const ver=spawnSync(oc,['--version'],{env,encoding:'utf8'}).stdout.trim();console.error('Versión',ver);
 await run('PREVIO',false);
 const launch=app.endsWith('.sh')?['bash',[resolve(app),'--conectar']]:[process.execPath,[resolve(app),'--conectar']];
 child=spawn(...launch,{cwd,env,stdio:['ignore','pipe','pipe']});
 for(const s of [child.stdout,child.stderr])s.on('data',x=>output+=x);
 await until(/REVERSE-[0-9A-F]{8} /);const key=output.match(/REVERSE-[0-9A-F]{8} /)[0];
 await run(key+' TURNO_INTERNO',true);await until(/Turno vinculado 1 /);
 await run('CITA_FINAL',true);await until(/Turno vinculado 2 /);
 if(series){
   for(let i=3;i<=6;i++){
     if(i===6)writeFileSync(join(cwd,'suma.mjs'),'const suma=(a,b)=>a+;\n');
     await run('CITA_FINAL '+i,true);
     await until(new RegExp('Turno vinculado '+i+' '));
   }
 }
 assert(output.includes('Sesión vinculada'));assert(!output.includes('OCULTO_UNICO')&&!output.includes('PREVIO_UNICO'));
 child.kill('SIGINT');await once(child,'close');
 const path=join(home,'REVERSE/memoria/aprendizaje.json'),store=read(path,'utf8'),state=JSON.parse(store);
 assert(!/TURNO_INTERNO|OCULTO_UNICO|PREVIO_UNICO|CITA_FINAL|failed\.js/.test(store));assert.equal(state.messages,series?6:2);assert.equal(state.topics.steps,series?36:12);if(exercise)assert.equal(state.work.n,series?5:1,output);if(series){assert.equal(state.work.retired,1);assert.equal(state.work.correct,1)}
 const resume=()=>spawnSync('bash',[join(home,'REVERSE/iniciar'),'--retomar',key.trim(),'--al-dia'],{env,encoding:'utf8',timeout:23000});
 const resumed=resume();
 assert.equal(resumed.status,0,resumed.stderr);assert(resumed.stdout.includes('sin repetir turnos'));assert.equal(read(path,'utf8'),store);
 const repeat=resume();assert.equal(repeat.status,0,repeat.stderr);assert.equal(read(path,'utf8'),store);
 await run('CITA_FINAL siguiente',true);
 const advance=resume();assert.equal(advance.status,0,advance.stderr);
 const updated=read(path,'utf8'),after=JSON.parse(updated);assert.equal(after.messages,state.messages+1);
 assert.equal(after.topics.steps,state.topics.steps+6);assert.equal(after.work.n,state.work.n+Number(exercise));
 assert.equal(resume().status,0);assert.equal(read(path,'utf8'),updated);
 const progress=spawnSync('bash',[join(home,'REVERSE/iniciar'),'--estado'],{env,encoding:'utf8'}).stdout;
 if(app.endsWith('.sh'))assert(progress.includes('Lecciones del lector · 3'),progress);
 console.log(JSON.stringify({version:ver,binary:createHash('sha256').update(read(oc)).digest('hex'),platform:process.platform+' '+process.arch,
  provider:'Local, programado',requests:activity,through:app.endsWith('.sh')?'instalador':'módulo',priorSkipped:true,turns:state.messages,review:state.topics.steps,retracted:state.work.retired,correct:state.work.correct,verifiedChecks:state.work.n,
  repeatTwiceNoChanges:true,oneNewTurn:after.messages,reviewAfter:after.topics.steps,rechecks:after.work.n,repeatAtEndNoChanges:true,privateTextAbsent:true,restored:progress.includes('Lecciones del lector · 3'),log:output.replaceAll(key.trim(),'REVERSE-[marca]')},null,2))
}finally{if(child?.exitCode===null)child.kill('SIGTERM');server.close();server.closeAllConnections();rmSync(home,{recursive:true,force:true})}
