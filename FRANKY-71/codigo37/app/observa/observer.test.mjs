import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync,rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { normalize,fromV1,store,api } from './observer.mjs';
const session='ses_fixture';
const info=(id,role,providerID,modelID)=>({id,sessionID:session,role,providerID,modelID,time:{completed:1}});
const part=(messageID,id,fields)=>({sessionID:session,messageID,id,...fields});
const fixture=[
 {info:info('u','user'),parts:[part('u','p1',{type:'text',text:'Compila el programa de prueba'})]},
 {info:info('a','assistant','anthropic','teacher-one'),parts:[
   part('a','p2',{type:'reasoning',text:'private trace'}),
   part('a','p3',{type:'text',text:'Voy a compilar el código'}),
   part('a','p4',{type:'tool',tool:'bash',state:{status:'completed',input:{command:'gcc test.c -o test'},output:'',metadata:{exit:0}}}),
   part('a','p5',{type:'tool',tool:'bash',state:{status:'error',input:{command:'./test'},error:'failed'}}),
   part('a','p6',{type:'tool',tool:'bash',state:{status:'completed',input:{command:'cat .env'},output:'secret contents'}}),
   part('a','p7',{type:'tool',tool:'bash',state:{status:'running',input:{command:'make'}}}),
   part('a','p8',{type:'text',text:'api_key=fixturesecret'}),
   part('a','p9',{type:'text',text:'synthetic',synthetic:true}),
   part('a','p10',{type:'file',url:'file:///private'}),
 ]},
 {info:info('b','assistant','openai','teacher-two'),parts:[
   part('b','p11',{type:'text',text:'Revisa el resultado de las pruebas'}),
   part('b','p12',{type:'tool',tool:'write',state:{status:'completed',input:{filePath:'test.c',content:'int main(){return 0;}'},output:'written'}})
 ]}
];
test('admission retains visible text and final tools from two teachers only',()=>{
 const rows=fromV1(fixture,session);
 assert.deepEqual(rows.map(x=>x.part),['p1','p3','p4','p5','p11','p12']);
 assert.equal(rows[2].exitCode,0);
 assert.equal(rows[3].exitCode,null);
 assert.equal(rows[3].status,'error');
 assert.equal(rows[4].provider,'openai');
 assert.equal(rows[5].input.content,'int main(){return 0;}');
 assert.equal(fromV1(fixture,'ses_other').length,0);
 assert.equal(normalize({...rows[0],text:'x'.repeat(16001)}),null);
 assert.equal(normalize({...rows[0],text:'password=hidden'}),null);
 assert.equal(normalize({...rows[0],kind:'reasoning'}),null);
});
test('SQLite deduplicates, persists, never promotes a skill',()=>{
 const d=mkdtempSync(join(tmpdir(),'genesis-'));let db;
 try{
   db=store(join(d,'events.sqlite'));
   const rows=fromV1(fixture,session);
   for(const x of rows)assert.equal(db.ingest(x).duplicate,false);
   for(const x of rows)assert.equal(db.ingest(x).duplicate,true);
   assert.deepEqual(db.status(),{dialogue:3,tool:3,learnedSkills:0,phase:'capture-only'});
   db.close();db=null;db=store(join(d,'events.sqlite'));
   assert.equal([...db.export()].length,6);
   assert.equal(db.status().learnedSkills,0);
 }finally{db?.close();rmSync(d,{recursive:true,force:true});}
});
test('HTTP auth, validation, replay and absence of execution routes',async()=>{
 const d=mkdtempSync(join(tmpdir(),'genesis-'));const db=store(join(d,'events.sqlite'));
 const token='local-test-only-token-1234567890123456789';
 const server=api(db,token);
 try{
   server.listen(0,'127.0.0.1');await once(server,'listening');
   const base='http://127.0.0.1:'+server.address().port;
   const h={authorization:'Bearer '+token,'content-type':'application/json'};
   assert.equal((await fetch(base+'/v1/status')).status,401);
   assert.equal((await fetch(base+'/v1/execute',{method:'POST',headers:h,body:'{}'})).status,404);
   assert.equal((await fetch(base+'/v1/experience',{method:'POST',headers:h,body:'{}'})).status,422);
   assert.equal((await fetch(base+'/v1/experience',{method:'POST',headers:h,body:JSON.stringify({x:'x'.repeat(66000)})})).status,413);
   const body=JSON.stringify(fromV1(fixture,session)[0]);
   for(const expected of [false,true]){
     const response=await fetch(base+'/v1/experience',{method:'POST',headers:h,body});
     assert.equal(response.status,200);assert.equal((await response.json()).duplicate,expected);
   }
   assert.equal((await (await fetch(base+'/v1/status',{headers:h})).json()).dialogue,1);
 }finally{
   await new Promise(resolve=>server.close(resolve));db.close();rmSync(d,{recursive:true,force:true});
 }
});
