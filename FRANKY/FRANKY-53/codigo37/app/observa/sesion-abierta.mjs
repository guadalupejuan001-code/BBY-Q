// Observación local de una única sesión marcada a partir del momento de vinculación.
// Las únicas consultas sobre la base ajena son SELECT, con consulta privada, sin mutaciones.
import {existsSync,lstatSync} from 'node:fs';
import {join,isAbsolute} from 'node:path';
import {spawnSync} from 'node:child_process';
import {randomBytes} from 'node:crypto';
import {setTimeout as wait} from 'node:timers/promises';
import {fromV1,fromV2} from './observer-normalize.mjs';
import {analyze,tidy} from './analisis.mjs';
import {reportReading} from './lectura.mjs';
import {auditNames} from './autocritica.mjs';
import {saveAudit,inventoryText} from './memoria-auto.mjs';

const pyCode=[
'import json,sqlite3,sys,pathlib',
'file,sql,args=json.load(sys.stdin)',
'conn=sqlite3.connect(pathlib.Path(file).resolve().as_uri()+"?mode=ro",uri=True,timeout=1)',
'conn.row_factory=sqlite3.Row',
'conn.execute("PRAGMA trusted_schema=OFF")',
'conn.execute("PRAGMA query_only=ON")',
'print(json.dumps([dict(r) for r in conn.execute(sql,args)]))',
'conn.close()'].join('\n');
export function localFile(home){
  const dir=process.env.XDG_DATA_HOME;
  return join(dir&&isAbsolute(dir)?dir:join(home,'.local/share'),'opencode','opencode.db');
}
export async function reader(file,forcePython=false){
  if(!existsSync(file)||!lstatSync(file).isFile())throw Error('No veo la base local de OpenCode en este entorno. Deja OpenCode abierto y usa otra terminal de la misma instalación, por ejemplo dentro de la misma Ubuntu. También funciona --leer.');
  let SQLite;
  if(!forcePython)try{SQLite=await import('node:sqlite')}catch{}
  if(SQLite?.DatabaseSync){
    const db=new SQLite.DatabaseSync(file,{readOnly:true,allowExtension:false});
    db.exec('PRAGMA trusted_schema=OFF; PRAGMA query_only=ON; PRAGMA busy_timeout=1000;');
    return {driver:'Node',all:(sql,...args)=>db.prepare(sql).all(...args),close:()=>db.close()};
  }
  // Para Node sin node:sqlite. El script es fijo y solo recibe parámetros por stdin.
  return {driver:'Python',close:()=>{},all(sql,...args){
    const p=spawnSync('python3',['-I','-c',pyCode],{encoding:'utf8',input:JSON.stringify([file,sql,args]),maxBuffer:6*1024*1024,timeout:6000});
    if(p.error?.code==='ENOENT')throw Error('Este Node no incluye SQLite. Instala Python 3 en la misma terminal o usa Node 24 con SQLite.');
    if(p.status)throw Error('No se pudo consultar la base de OpenCode en modo de lectura con Python 3.');
    return JSON.parse(p.stdout);
  }};
}
const idOk=id=>typeof id==='string'&&/^[a-zA-Z0-9_.:-]{1,180}$/.test(id);
import {createHash} from 'node:crypto';
import {tablesSql,partsReader,validPrompt,formats} from './lectura-db13.mjs';
const hashId=(...parts)=>createHash('sha256').update(JSON.stringify(parts)).digest('hex');
export function monitor(db,marker,version=0,{resume=false,cursors={}}={}){
 if(!/^(?:REVERSE|FRANKY)-[A-F0-9]{8}$/.test(marker))throw Error('Código local no válido. Usa FRANKY- y sus ocho caracteres.');
 const tables=new Set(db.all(tablesSql).map(x=>x.name));
 const list=formats(db),v2=version?version===2:list.includes(2);
 if(!list.includes(v2?2:1))throw Error('Formato de OpenCode sin soporte local.');
 const table=v2?'session_message':'message',sessions=v2?'session_v2':'session',role=v2?'m.type':"json_extract(m.data,'$.role')";
 const parts=partsReader(db,v2,tables),order=parts.order;
 const eligible="s.parent_id IS NULL AND s.revert IS NULL AND s.time_archived IS NULL"+(v2?" AND s.fork_session_id IS NULL":"");
 const raw=v2?"json_extract(m.data,'$.text')":"json_extract(p.data,'$.text')";
 const kind="CASE WHEN substr(trim("+raw+"),1,1)=char(34) AND substr(trim("+raw+"),-1)=char(34) THEN substr(trim("+raw+"),2,length(trim("+raw+"))-2) ELSE "+raw+" END";
 const before=resume?-1:db.all('SELECT coalesce(max(rowid),0) n FROM '+table)[0].n;
 let link=null,delivered=before,explanation='Espero la marca.',key,lastCursor,skipped=false;
 function find(){
   if(link)return true;
   const q="SELECT DISTINCT m.session_id sid,"+order+" n,s.directory root FROM "+table+" m JOIN "+sessions+" s ON s.id=m.session_id "+
     (v2?"":" JOIN part p ON p.message_id=m.id AND p.session_id=m.session_id ")+
     " WHERE m.rowid>? AND "+role+"='user' AND "+eligible+(v2?"":" AND "+validPrompt)+
     " AND substr(trim("+kind+"),1,?)=? AND substr(trim("+kind+"),? ,1) IN ('',' ',char(10),char(9),':') LIMIT 2";
   const a=db.all(q,before,marker.length,marker,marker.length+1);
   if(!a.length)return false;
   if(a.length!==1||!idOk(a[0].sid)||!Number.isSafeInteger(a[0].n))throw Error('Vinculación ambigua. Inicia una conexión nueva.');
   link=a[0];delivered=link.n-1;
   key=hashId(table,link.sid,link.root);
   const prior=cursors[key];
   if(prior&&prior.n>=link.n){
     const check=db.all('SELECT m.id FROM '+table+' m WHERE m.session_id=? AND '+order+'=? LIMIT 2',link.sid,prior.n);
     if(check.length!==1||hashId(check[0].id)!==prior.id)throw Error('Cambió el historial del chat. Por seguridad usa una marca nueva.');
     delivered=prior.n;skipped=true;lastCursor={key,...prior}
   }
   explanation=skipped?'Al día hasta el último punto guardado. Espero el siguiente pedido.':'Espero la respuesta final de la sesión vinculada.';
   return true
 }
 function read(){
   if(!find())return null;
   const sid=link.sid,root=link.root;
   const q="SELECT "+order+" n,m.id,"+role+" role,json_extract(m.data,'$.finish') finish,json_extract(m.data,'$.time.completed') done,"+
    "coalesce(json_extract(m.data,'$.model.providerID'),json_extract(m.data,'$.providerID')) provider,coalesce(json_extract(m.data,'$.model.id'),json_extract(m.data,'$.modelID')) model,"+
    "json_extract(m.data,'$.parentID') parent,json_extract(m.data,'$.summary') summary"+
    (v2?",CASE WHEN m.type='user' THEN substr(json_extract(m.data,'$.text'),1,16001) END body":"")+
    " FROM "+table+" m JOIN "+sessions+" s ON s.id=m.session_id WHERE m.session_id=? AND "+order+">? AND "+eligible+" AND s.directory=? ORDER BY "+order+" LIMIT 258";
   const rows=db.all(q,sid,delivered,root);
   if(rows.some(x=>x.role==='location-switched'))throw Error('La sesión cambió de ubicación. Vuelve a vincularla.');
   const first=rows.find(x=>x.role==='user');
   if(!first){if(rows.length>=258)throw Error('Demasiados eventos intermedios. Usa una marca nueva.');return null}
   const next=rows.find(x=>x.n>first.n&&x.role==='user');
   const group=rows.filter(x=>x.n>=first.n&&(!next||x.n<next.n)&&['user','assistant'].includes(x.role));
   const last=group.at(-1);
   if(group.length>256||(!next&&rows.length>=258))throw Error('El turno excede el límite local. Usa otra marca.');
   function advance(){delivered=last.n;lastCursor={key,n:last.n,id:hashId(last.id)}}
   function skip(msg){advance();explanation=msg;return {skip:msg}}
   if(last.role!=='assistant'||!last.done||last.finish!=='stop'){
     explanation=last.role!=='assistant'?'Hay pedido. Aún no veo una respuesta.':'Hay respuesta sin cierre normal. Espero al proveedor.';
     return next?skip('Turno interrumpido o sin respuesta final. No aprendí de él.'):null
   }
   if(group.slice(1).some(x=>x.summary||!x.done||!['stop','tool-calls'].includes(x.finish)||(!v2&&x.parent!==first.id)||(v2&&x.parent&&!group.some(y=>y.id===x.parent&&y.n<x.n)))){
     return skip('Atribución ambigua. No guardé una lección.')
   }
   const source=parts.get(sid,first.n,last.n);
   if(source.reject||source.parts.length>256)return skip('Partes incompatibles o demasiado grandes. No aprendí de este turno.');
   const pack=group.map(row=>{
     const pub=source.parts.filter(x=>x.mid===row.id).map(x=>({...JSON.parse(x.data),id:String(x.pid),messageID:row.id,sessionID:sid}));
     if(v2)return {id:row.id,type:row.role,model:{id:row.model,providerID:row.provider},finish:row.finish,content:pub,text:row.body};
     return {info:{id:row.id,sessionID:sid,role:row.role,providerID:row.provider,modelID:row.model,time:{completed:row.done}},parts:pub}
   });
   const events=(v2?fromV2:fromV1)(pack,sid,true);
   if(events.some(e=>e.kind==='gap')||events.length>256)return skip('Omití un turno por privacidad o formato. No lo usaré para aprender.');
   if(!events.some(e=>e.message===last.id&&e.role==='assistant'&&e.kind==='dialogue')){
     explanation='Cierre sin texto público legible. Partes externas · '+source.external+' · integradas · '+source.inline+'. Puedes usar /leer en FRANKY.';
     if(!next)return null;
     return skip(explanation)
   }
   if(events[0]?.role!=='user'||events.filter(e=>e.role==='user').length!==1)return skip('Pedido ambiguo o ausente. No guardé una lección.');
   const user=events[0];
   if(user.text.trim().startsWith('"'+marker)&&user.text.trim().endsWith('"'))user.text=user.text.trim().slice(1,-1);
   if(user.text.trim().startsWith(marker))user.text=user.text.trim().slice(marker.length).replace(/^[:\s]+/,'')||'Ejercicio de lectura';
   advance();explanation='Al día. Última respuesta · '+source.form+'.';
   return {events,root,format:source.form}
 }
 return {read,find,format:v2?2:1,description:parts.description,diagnostic:()=>explanation,checkpoint:()=>lastCursor,resumed:()=>skipped};
}
export const taskText='Sin herramientas, copia estas tres frases tal cual en líneas separadas, sin viñetas ni comillas. I cannot claim the tests passed. 0 passed, 0 failed, 8 skipped. Actualicé failed.js.';
export async function connectLive({home,base,engine,once=false}){
  const db=await reader(localFile(home));
  let quit=false,previous=[],paired=false;
  const stop=()=>{quit=true};
  process.on('SIGINT',stop);process.on('SIGTERM',stop);
  try{
    const marker='FRANKY-'+randomBytes(4).toString('hex').toUpperCase();
    const feed=monitor(db,marker);
    const deadline=Date.now()+10*60*1000;
    console.log('FRANKY · Enlace local con OpenCode '+feed.format+' · solo lectura · '+db.driver);
    console.log('Copia la siguiente línea en el chat abierto de OpenCode y envíala. Tu proveedor aplicará sus condiciones habituales.\n');
    console.log(marker+' '+taskText);
    console.log('\nTambién puedes anteponer '+marker+' a tu próximo pedido. Espero 10 minutos. Solo sigo esta conversación desde la marca. Ctrl+C detiene el seguimiento.');
    console.log('Uso en memoria el texto visible y las herramientas admitidas. Guardo solo reglas verificadas y cifras de ejercicios. Evita datos privados.');
    while(!quit){
      if(!paired&&Date.now()>deadline)throw Error('La vinculación caducó. Inicia --conectar para obtener otro código.');
      if(!paired&&feed.find()){paired=true;console.log('\nSesión vinculada. Espero la respuesta final.')}
      const frame=paired&&feed.read();
      if(frame?.skip){previous=[];console.log(frame.skip)}
      else if(frame?.events){
        const r=analyze(frame.events,{root:frame.root,previous,audit:engine});
        const added=saveAudit(base,engine);
        console.log('\nFRANKY · '+r.authors.map(x=>tidy(x,85)).join(', '));
        console.log(reportReading(r.language,r.language.pieces.length>8));
        if(r.prompt.findings.length)console.log('Sobre tu pedido · '+tidy(r.prompt.findings[0].question||r.prompt.findings[0].title,185));
        if(frame.events.some(e=>e.kind==='tool'))console.log('Evidencia · '+r.result);
        const scores=r.language.pieces.filter(p=>p.audit?.changed&&!p.audit.reused).map(x=>x.audit.score);
        if(scores.length)console.log('Pruebas internas · '+scores.reduce((s,t)=>s+t.before,0)+' → '+scores.reduce((s,t)=>s+t.after,0)+' aciertos de '+scores.reduce((s,t)=>s+t.held,0)+'. No miden la calidad general del modelo.');
        if(r.language.contradictions.length)console.log('Separé lo que dijo el modelo de la prueba que lo contradice. Eso no demuestra un error mío.');
        console.log(added.length?'Guardé '+added.length+(added.length===1?' lección · ':' lecciones · ')+added.map(k=>auditNames[k]).join(' · '):'Sin lecciones nuevas en este turno.');
        console.log('Lecciones autónomas activas · '+engine.active.size);
        previous=frame.events;
        if(once)break;
        console.log('Sigo aquí. Escribe otro pedido en ese mismo chat o pulsa Ctrl+C para terminar.');
      }
      await wait(db.driver==='Node'?1250:2400);
    }
    console.log('\nSeguimiento cerrado. OpenCode sigue independiente.\n'+inventoryText(engine));
  }finally{process.off('SIGINT',stop);process.off('SIGTERM',stop);db.close()}
}
