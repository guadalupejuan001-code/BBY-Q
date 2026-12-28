import test from 'node:test';
import assert from 'node:assert/strict';
import {study,predict} from '../../app/observa/c0.mjs';
import {samples} from '../../app/observa/practica.mjs';
import {fromV1,fromV2,normalize} from '../../app/observa/observer-normalize.mjs';
import {scope} from '../../app/observa/scope.mjs';
import {tmpdir} from 'node:os';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {join} from 'node:path';
test('V1 conserva el turno humano con resumen de archivos y evita el resumen del agente',()=>{
 const message=role=>({info:{id:'a',role,sessionID:'s',time:{completed:4},summary:{diffs:[]}},parts:[{id:'t',sessionID:'s',messageID:'a',type:'text',text:'Programa de ejemplo'}]});
 const data=fromV1([message('user'),message('assistant')],'s');
 assert.deepEqual(data.map(x=>x.role),['user']);
});
test('V2 conserva resultados finales locales incluso cuando executed es false y adapta path',()=>{
 const events=[{type:'assistant',id:'msg',finish:'tool-calls',content:['error','completed','running'].map(status=>({name:'read',executed:false,type:'tool',state:{input:{path:'x.txt'},status,content:[{type:'text',text:'abc'}]}}))}];
 const rec=fromV2(events,'s');
 assert.deepEqual(rec.map(x=>x.status),['error','completed']);assert.equal(rec[0].input.filePath,'x.txt');
 assert.equal(fromV2([...events,{type:'location-switched'}],'s').length,0);
});
test('Filtra indicadores de secretos y texto interno',()=>{
 const base={v:1,source:'opencode',session:'a',message:'b',part:'c',role:'user',kind:'dialogue'};
 for(const text of ['.env.local','cat ~/.ssh/keys','npm_token = mostrador','Cookie: ejemplo','printenv','GITHUB_TOKEN=ejemplo','{"secret":"valor"}','Bearer abcdefghi','cat auth.json','https://prueba:ejemplo@dominio.invalid','cat .npmrc'])assert.equal(normalize({...base,text}),null,text);
 assert.equal(normalize({...base,kind:'reasoning',text:'omitido'}),null);
});
test('Restringe proyectos, fechas y sesiones hijas',()=>{
 const tmp=mkdtempSync(join(tmpdir(),'scope-'));
 try{
   const token=join(tmp,'t');writeFileSync(token,'c'.repeat(64));
   Object.assign(process.env,{BBYQ_OBSERVE:'1',BBYQ_OBSERVE_PROJECT:tmp,BBYQ_OBSERVER_TOKEN_FILE:token,BBYQ_OBSERVE_PORT:'12345',BBYQ_OBSERVE_FROM:'100'});
   const s=scope(tmp),info={id:'s',time:{created:120}};
   assert.equal(s.allowed(info,'s',tmp),true);
   assert.ok(!s.allowed({...info,parentID:'p'},'s',tmp));assert.ok(!s.allowed({...info,time:{created:10}},'s',tmp));
   assert.ok(!s.allowed(info,'z',tmp));assert.ok(!s.allowed(info,'s','/'));assert.ok(!scope('/'));
   process.env.BBYQ_OBSERVE='0';assert.ok(!scope(tmp));
 } finally {rmSync(tmp,{recursive:true,force:true})}
});
test('C0 recorre las siete familias, incluidos factores y sesgos',()=>{
 for(let n=1;n<=7;n++)for(const [k,bias]of [[1,0],[-2,3],[5,-9]]){
   const {rows,exam,transfer}=samples(n),conv=data=>data.map(([a,b,z])=>[a,b,z*k+bias]);
   const r=study(conv(rows),conv(exam),conv(transfer));
   assert.deepEqual(r.rule,{family:n,scale:k,bias});
   for(const [a,b,z] of conv(transfer))assert.equal(predict(r.rule,a,b),z);
 }
});
test('No promueve datos truncados, contradictorios, duplicados o ambiguos',()=>{
 const {rows,exam,transfer}=samples(4);
 assert.throws(()=>study(rows.slice(0,8),exam,transfer));
 assert.throws(()=>study(rows,exam,exam));
 assert.throws(()=>study(rows.slice(0,3),exam,transfer));
 assert.throws(()=>study(rows,[['x',0,1],...exam],transfer));
 exam[0][2]+=1;
 assert.throws(()=>study(rows,exam,transfer));
});
