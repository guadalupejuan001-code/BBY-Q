import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,rmSync,readFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {reader,monitor} from '../../app/observa/sesion-abierta.mjs';
const key='REVERSE-5AF410AD';
function createDb(t,v2){
 const temp=mkdtempSync(join(tmpdir(),'lectura-abierta-')),file=join(temp,'opencode.db');
 const db=new DatabaseSync(file);
 t.after(()=>{db.close();rmSync(temp,{force:true,recursive:true})});
 const st=v2?'session_v2':'session',mt=v2?'session_message':'message',pt=v2?'session_part':'part';
 db.exec('CREATE TABLE '+st+'(id TEXT, directory TEXT,parent_id TEXT,revert TEXT,time_archived INTEGER,fork_session_id TEXT);'+
 'CREATE TABLE '+mt+'(id TEXT, session_id TEXT,type TEXT,data TEXT);CREATE TABLE '+pt+'(id TEXT,session_id TEXT,message_id TEXT,ordinal INTEGER,data TEXT)');
 for(const name of ['s','other','child','arch','fork'])db.prepare('INSERT INTO '+st+' VALUES(?,?,?,?,?,?)').run(name,'/local',name==='child'?'parent':null,null,name==='arch'?1:null,name==='fork'?'old':null);
 let n=0;
 function put(session,request,reply,mode='stop'){
   const u='u'+(++n),a='a'+n;
   const m=db.prepare('INSERT INTO '+mt+' VALUES(?,?,?,?)'),p=db.prepare('INSERT INTO '+pt+' VALUES(?,?,?,?,?)');
   m.run(u,session,'user',JSON.stringify(v2?{text:request}:{role:'user'}));
   if(!v2)p.run('xx'+n,session,u,0,JSON.stringify({type:'text',text:request}));
   m.run(a,session,'assistant',JSON.stringify({role:'assistant',parentID:u,modelID:'demo',providerID:'local',model:{providerID:'local',id:'demo'},finish:mode,time:{completed:2}}));
   p.run('private'+n,session,a,0,JSON.stringify({type:'reasoning',text:'contenido_interno'}));
   p.run('txt'+n,session,a,1,JSON.stringify({type:'text',text:reply}));
   return a;
 }
 function finish(id){db.prepare("UPDATE "+mt+" SET data=json_set(data,'$.finish','stop') WHERE id=?").run(id)}
 return {file,put,finish};
}
for(const v2 of [false,true]){
 test('V'+(v2?2:1)+' · excluye el historial, sesiones ajenas, partes internas y repeticiones. El origen queda intacto',async t=>{
  const {file,put}=createDb(t,v2);
  put('s',key+' previo','preexistente');
  const ro=await reader(file);t.after(()=>ro.close());
  const feed=monitor(ro,key);
  assert.equal(feed.find(),false);
  put('other',key+'X fuera','ajeno');put('child',key+' vínculo','hija');put('arch',key+' vínculo','archivada');
  if(v2)put('fork',key+' vínculo','copia');
  assert.equal(feed.find(),false);
  put('s',key+' revisa la prueba','<think>oculto</think>I cannot claim the tests passed.');
  const before=readFileSync(file);
  const q=feed.read();
  assert.equal(q.events.length,2);assert.equal(q.events[0].text,'revisa la prueba');
  assert.equal(q.events[1].text,'I cannot claim the tests passed.');
  assert.doesNotMatch(JSON.stringify(q),/contenido_interno|oculto|preexistente|ajeno/);
  assert.equal(feed.read(),null);assert.equal(feed.read(),null);
  assert.deepEqual(readFileSync(file),before);
  put('other','comprobación privada','otra conversación');assert.equal(feed.read(),null);
  put('s','turno dos','Actualicé failed.js.');
  assert.equal(feed.read().events[1].text,'Actualicé failed.js.');
  assert.equal(feed.read(),null);
 });
 test('V'+(v2?2:1)+' · espera el mensaje terminado y descarta un turno con datos sensibles',async t=>{
  const {file,put,finish}=createDb(t,v2),ro=await reader(file);t.after(()=>ro.close());
  const feed=monitor(ro,key);
  const id=put('s',key+' revisa','Texto público.','tool-calls');
  assert.equal(feed.read(),null);finish(id);assert.equal(feed.read().events[1].text,'Texto público.');
  put('s','Prueba','password=demostracion');assert.match(feed.read().skip,/privacidad/);
  assert.equal(feed.read(),null);
 });
 test('V'+(v2?2:1)+' · la ruta alternativa con SQLite de Python puede leer la sesión marcada',async t=>{
  const {file,put}=createDb(t,v2),ro=await reader(file,true);t.after(()=>ro.close());
  const feed=monitor(ro,key);put('s',key+' Hola','Solo texto.');
  assert.equal(feed.read().events[1].text,'Solo texto.');
 });
}
test('Una marca ambigua no selecciona ninguna conversación',async t=>{
 const {file,put}=createDb(t,true),ro=await reader(file);t.after(()=>ro.close());
 const feed=monitor(ro,key);
 put('s',key+' ejemplo','sesión 1');put('other',key+' ejemplo','sesión 2');
 assert.throws(()=>feed.read(),/ambigua/);
});
