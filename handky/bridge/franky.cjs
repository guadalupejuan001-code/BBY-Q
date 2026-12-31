'use strict';
// Bridge for the FRANKY host and its animated Linux surface. No TCP server.
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const crypto = require('node:crypto');
const rl = require('node:readline');
const {spawn,spawnSync} = require('node:child_process');
const ELF = path.join(__dirname,'..','bin','franky-mx');
const baseDefault = process.env.FRANKY_HOME || path.join(process.env.XDG_STATE_HOME || path.join(os.homedir(),'.local/state'),'franky-mx');
function safeDir(dir) {
  fs.mkdirSync(dir,{recursive:true,mode:0o700});
  const info=fs.lstatSync(dir);
  if(!info.isDirectory() || info.uid!==process.getuid() || (info.mode & 0o077))
    throw Error('FRANKY necesita un directorio privado propio de modo 0700');
}
function install(home=baseDefault){
  home=path.resolve(home);
  safeDir(home);
  const key=path.join(home,'franky-88.key');
  if(fs.existsSync(key) && fs.existsSync(path.join(home,'host.sha256'))) return key;
  const result=spawnSync(ELF,['pair',key],{encoding:'utf8',env:{...process.env,FRANKY_HOME:home}});
  if(result.status!==0)throw Error('No se pudo vincular la instalación. '+(result.error?.message||result.stdout||result.stderr));
  return key;
}
function catalog(){
  const r=spawnSync(ELF,['catalog'],{encoding:'utf8'});
  if(r.status!==0)throw Error('FRANKY MX no está disponible');
  return JSON.parse(r.stdout);
}
function lineReader(processHandle){
  const lines=rl.createInterface({input:processHandle.stdout,crlfDelay:Infinity});
  const it=lines[Symbol.asyncIterator]();
  return async function next(wanted,timeoutMs=45000){
    let timer;
    try{
      const {done,value}=await Promise.race([it.next(),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Tiempo agotado esperando '+wanted)),timeoutMs);
      })]);
      if(done)throw Error('FRANKY 88 terminó antes de '+wanted);
      const event=JSON.parse(value);
      if(event.event!==wanted)throw Error(event.error||'Evento imprevisto de FRANKY 88');
      return event;
    }finally{clearTimeout(timer);}
  };
}
function launchBrain(hand,home){
  safeDir(home);
  const child=spawn(process.execPath,[path.join(__dirname,'hand_brain.cjs')],{
    env:{HOME:home,PATH:'/usr/bin:/bin',LANG:'C.UTF-8'},stdio:['pipe','pipe','ignore']});
  child.stdin.on('error',()=>{});child.on('error',()=>{});
  const next=lineReader(child);
  return {
    child, hand, ready:()=>next('brain_ready'),
    async ask(msg,name){
      if(!child.stdin.writable)throw Error('El clon de la mano '+hand+' no está disponible');
      child.stdin.write(JSON.stringify(msg)+'\n');
      return await next(name);
    },
    end(){if(child.exitCode===null && !child.signalCode)child.kill('SIGTERM');},
  };
}
// Call from the trusted part of FRANKY. Never derive exec approval or the workspace from AI text.
async function runMission({project,plan,home=baseDefault,key,allowExec=false,approveRestore,onEvent=()=>{},signal}){
  if(typeof project!=='string'||!project)throw Error('Selecciona el proyecto');
  const dir=fs.realpathSync(project);
  const st=fs.statSync(dir,{bigint:true});
  if(!st.isDirectory())throw Error('El proyecto debe ser una carpeta');
  home=path.resolve(home);key=key||path.join(home,'franky-88.key');
  const list=Array.isArray(plan)?plan:plan?.tasks;
  if(!Array.isArray(list)||!list.length||list.length>64)throw Error('Se requieren entre 1 y 64 tareas');
  const known=new Set(catalog().tools.map(x=>x.tool));
  const tasks=list.map((t,i)=>{
    if(!known.has(t?.tool))throw Error('Herramienta desconocida');
    if((t.tool==='notebook'||t.tool==='clipboard')&&t.hand===undefined)throw Error('Indica la mano dueña');
    if(t.hand!==undefined&&(!Number.isInteger(t.hand)||t.hand<1||t.hand>4))throw Error('Mano inválida');
    return {...t,hand:t.hand??(i%4+1)};
  });
  if(tasks.some(t=>['terminal','debug'].includes(t.tool))&&allowExec!==true)
    throw Error('La terminal y el depurador necesitan permiso de ejecución del anfitrión');
  for(let i=0;i<tasks.length;++i){
    const t=tasks[i];
    if(t.tool==='restore'&&['undo','redo'].includes(t.action)){
      if(typeof approveRestore!=='function'||(await approveRestore(Object.freeze({
          project:dir,hand:t.hand,source:t.source,action:t.action,expected_sha256:t.expected_sha256
      })))!==true)throw Error('La interfaz debe confirmar el cambio de versión');
      tasks[i]={...t,confirm:true};
    }
  }
  const input=JSON.stringify({tasks});
  if(Buffer.byteLength(input)>1048576)throw Error('Plan superior a 1 MiB');
  const projectId=crypto.createHash('sha256').update(dir+':'+st.dev+':'+st.ino).digest('hex');
  const group=crypto.randomUUID();
  let sequence=0;
  const report=ev=>onEvent({...ev,session:group,order:++sequence});
  const hands=[...new Set(tasks.map(x=>x.hand))].sort();
  const job=h=>tasks.flatMap((t,i)=>t.hand===h?[i+' '+t.tool]:[]).join(', ');
  const clones=[];let native;
  const cancel=()=>{if(native && native.exitCode===null)native.kill('SIGTERM');for(const b of clones)b.end();};
  const check=()=>{if(signal?.aborted)throw Error('Misión cancelada');};
  const fd=fs.openSync(key,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
  signal?.addEventListener('abort',cancel,{once:true});
  try{
    check();
    for(const h of hands)clones.push(launchBrain(h,path.join(home,'profiles',projectId,'F'+h)));
    await Promise.all(clones.map(async b=>{
      const ready=await b.ready();
      const h=b.hand;
      const mission='Mano '+h+' de FRANKY, tareas '+job(h).slice(0,220);
      const contract={mission,peers:hands.filter(k=>k!==h).map(k=>'F'+k+' '+job(k)),constraint:'Respeta el proyecto autorizado, las dependencias y la verificación del núcleo MX.'};
      const recall=await b.ask({op:'contract',job:group+'-'+h,contract},'brain_contract');
      if(!String(recall.recall).includes(mission))throw Error('F'+h+' no pudo recuperar el contrato');
      report({event:'brain_contract',hand:h,brain_pid:ready.pid,mission_text:mission,gesture:'think',version:ready.version});
    }));
    check();
    const args=['run',dir,'-'];
    if(allowExec===true)args.push('--allow-exec');
    const env={PATH:'/usr/bin:/bin',LANG:'C.UTF-8',FRANKY_HOME:home,FRANKY_SESSION_FD:'3'};
    native=spawn(ELF,args,{env,stdio:['pipe','pipe','inherit',fd]});
    const exited=new Promise(resolve=>{
      native.on('error',err=>resolve({error:err}));
      native.on('close',(code,sig)=>resolve({code,sig}));
    });
    native.stdin.on('error',()=>{});native.stdin.end(input);
    const outcomes=new Map(hands.map(h=>[h,[]]));let end;
    for await(const line of rl.createInterface({input:native.stdout,crlfDelay:Infinity})){
      const event=JSON.parse(line);
      if(['task_verified','task_failed','task_blocked'].includes(event.event))
        outcomes.get(event.hand)?.push(event.task+' '+event.tool+' '+event.event);
      if(['mission_verified','mission_failed','mission_cancelled','mission_rejected'].includes(event.event))end=event;
      report(event);
    }
    const exit=await exited;
    if(exit.error||!end)throw exit.error||Error('El motor no entregó recibo de misión');
    let reviewed=0;
    if(!signal?.aborted&&end.event!=='mission_rejected')await Promise.all(clones.map(async b=>{
      try{
        const evidence=outcomes.get(b.hand).join(', ');
        const review=await b.ask({op:'evidence',evidence},'brain_review');
        ++reviewed;report({event:'brain_review',hand:b.hand,brain_pid:review.pid,evidence,gesture:'check'});
      }catch(err){report({event:'brain_review_failed',hand:b.hand,error:err.message});}
    }));
    return {session:group,code:exit.code,mission:end,reviewed,clones:hands.length};
  }finally{
    fs.closeSync(fd);signal?.removeEventListener('abort',cancel);cancel();
  }
}
// Refresh the notebook, clipboard or version list while a mission owns the project.
async function readPanel({project,home=baseDefault,key,request}){
  const panel={notebook:['list','get'],clipboard:['peek'],restore:['list']};
  if(!Object.hasOwn(panel,request.tool)||!panel[request.tool].includes(request.action))throw Error('Panel de consulta inválido');
  const payload=JSON.stringify({tasks:[request]});
  home=path.resolve(home);key=key||path.join(home,'franky-88.key');
  const fd=fs.openSync(key,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW);
  let child;
  try{
    child=spawn(ELF,['run',fs.realpathSync(project),'-'],{env:{
      PATH:'/usr/bin:/bin',LANG:'C.UTF-8',FRANKY_HOME:home,FRANKY_SESSION_FD:'3'
    },stdio:['pipe','pipe','ignore',fd]});
  }finally{fs.closeSync(fd);}
  const finish=new Promise(resolve=>{
    child.on('error',()=>resolve(2));child.on('close',resolve);
  });
  child.stdin.on('error',()=>{});child.stdin.end(payload);
  let data,err;
  for await(const line of rl.createInterface({input:child.stdout,crlfDelay:Infinity})){
    const event=JSON.parse(line);
    if(event.event==='task_verified')data=event.result;
    if(event.error)err=event.error;
  }
  if(await finish!==0||!data)throw Error(err||'El panel no obtuvo un resultado');
  return data;
}
module.exports={runMission,install,catalog,readPanel};
