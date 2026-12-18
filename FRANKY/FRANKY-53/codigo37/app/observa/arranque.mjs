import {api,store} from './observer.mjs';
import {example} from './practica.mjs';
import {spawn,spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {join,dirname} from 'node:path';
import {once} from 'node:events';
import {writeFileSync,realpathSync,mkdirSync,mkdtempSync,rmSync,lstatSync,existsSync} from 'node:fs';
const here=dirname(fileURLToPath(import.meta.url));
function cli(){
  for(const cmd of ['opencode','opencode2']){
    const r=spawnSync(cmd,['--version'],{encoding:'utf8',timeout:12000});
    const ver=(r.stdout||'').match(/(?:^|\s)v?([12])\.(\d+)\.(\d+)/);
    if(r.status===0&&ver)return {cmd,version:ver.slice(1).join('.'),v2:ver[1]==='2'};
  }
  throw Error('No encontré un OpenCode 1 o 2 operativo. Ejecuta opencode --version en esta misma terminal. Si lo tienes en Ubuntu, usa Node y este archivo dentro de Ubuntu.');
}
function stop(s){if(s){s.close();s.closeAllConnections()}}
export async function launch(home,base,demo,n,runOnce){
  const {cmd,version,v2}=cli();
  const tmp=mkdtempSync(join(base,'activo-'));
  const dir=demo?mkdtempSync(join(base,'prueba-')):join(base,'taller');
  if(!existsSync(dir))mkdirSync(dir,{mode:0o700});
  if(!lstatSync(dir).isDirectory())throw Error('El taller debe ser una carpeta propia, sin enlaces.');
  const root=realpathSync(dir), key=randomBytes(32).toString('hex'),tokenPath=join(tmp,'acceso');
  const file=join(base,demo?'pruebas.sqlite':'experiencias.sqlite');
  if(existsSync(file)&&!lstatSync(file).isFile())throw Error('El archivo de experiencias debe ser regular.');
  const db=store(file);
  let lesson,server;
  try{
    writeFileSync(tokenPath,key,{mode:0o600,flag:'wx'});
    const before=db.status(),receipts=[];let latest=null;
    const link={status:()=>db.status(),ingest(raw){
      const result=db.ingest(raw);
      if(result.accepted&&!result.duplicate)latest=raw.session;
      if(result.accepted&&!result.duplicate&&demo)receipts.push({id:result.id,role:raw.role,kind:raw.kind,tool:raw.tool,status:raw.status,model:raw.model,session:raw.session});
      return result;
    }};
    server=api(link,key);
    server.requestTimeout=10000;server.headersTimeout=5000;
    server.listen(0,'127.0.0.1');await once(server,'listening');
    if(demo)lesson=await example(root,v2,n);
    const plug=pathToFileURL(join(here,v2?'v2':'v1.mjs')).href;
    const cfg=demo?lesson.cfg:{};
    if(!demo&&process.env.OPENCODE_CONFIG_CONTENT)throw Error('Ya tienes OPENCODE_CONFIG_CONTENT. Se deja intacta. Usa una terminal sin esa variable.');
    cfg[v2?'plugins':'plugin']=[plug];
    const env={...process.env,BBYQ_OBSERVE:'1',BBYQ_OBSERVE_PROJECT:root,BBYQ_OBSERVER_TOKEN_FILE:tokenPath,
      BBYQ_OBSERVE_PORT:String(server.address().port),BBYQ_OBSERVE_FROM:String(Date.now()),OPENCODE_CONFIG_CONTENT:JSON.stringify(cfg)};
    const prompt=demo?'Localiza la tabla del taller y devuelve sus ejemplos.':runOnce;
    if(demo)Object.assign(env,{REVERSE_DEMO_KEY:lesson.token,OPENCODE_DISABLE_AUTOUPDATE:'1',OPENCODE_DISABLE_MODELS_FETCH:'1',OPENCODE_DISABLE_SHARE:'1'});
    const args=[...(prompt?['run']:[]),...(v2?['--standalone']:[]),...(demo?['--model',lesson.id,'--title','REVERSE · prueba local']:[]),...(prompt?['--',prompt]:[])];
    const err=[];
    console.log('OpenCode '+version+' · '+(demo?'ejercicio sintético con profesor programado':'REVERSE observa las sesiones nuevas del taller'));
    const child=spawn(cmd,args,{cwd:root,env,stdio:demo?['ignore','pipe','pipe']:'inherit',...(demo?{timeout:90000}:{})});
    if(demo){child.stdout.resume();child.stderr.on('data',b=>{if(err.length<8)err.push(b.toString())})}
    const interrupt=()=>{if(child.exitCode===null&&!child.killed)child.kill('SIGINT')};
    process.on('SIGINT',interrupt);
    let rc,signal;
    try{[rc,signal]=await once(child,'close')}finally{process.off('SIGINT',interrupt)}
    const after=db.status();
    const delta={dialogos:after.dialogue-before.dialogue,herramientas:after.tool-before.tool};
    if(rc!==0&&signal!=='SIGINT'){
      if(demo&&process.env.REVERSE_TEST_DEBUG==='1')console.error(err.join('').slice(-1400).replaceAll(lesson.token,'[oculto]'));
      throw Error('OpenCode terminó antes de completar el ejercicio ('+(signal||rc)+'). Comprueba que se abre en esta terminal y puede cargar complementos.');
    }
    if(!demo){
      console.log('REVERSE guardó '+delta.dialogos+' textos y '+delta.herramientas+' acciones.');
      const gaps=(after.omitted??0)-(before.omitted??0);
      if(gaps)console.log('Eventos omitidos por el formato o el filtro local · '+gaps);
      return {session:latest}
    }
    const match=receipts.find(r=>r.role==='assistant'&&r.kind==='dialogue'&&r.model===lesson.model);
    if(!lesson.stats.delivered||!match||delta.dialogos!==2||delta.herramientas!==2||!receipts.some(r=>r.tool==='read'&&r.status==='error')||!receipts.some(r=>r.tool==='read'&&r.status==='completed')){
       if(process.env.REVERSE_TEST_DEBUG==='1')console.error({receipts,stats:lesson.stats,delta});
       throw Error('Faltó la tabla o su lectura en la captura. No se contabilizó aprendizaje.');
    }
    const row=Array.from(db.export()).find(x=>x.id===match.id);
    if(JSON.parse(row.payload).text!==lesson.table)throw Error('La tabla capturada difiere del ejercicio autorizado.');
    return {version,delta,receipts,archivo:file,record:match.id,session:match.session,stats:lesson.stats,data:lesson.data};
  } finally {stop(lesson?.server);stop(server);db.close();if(demo)rmSync(dir,{recursive:true,force:true});rmSync(tmp,{recursive:true,force:true})}
}
