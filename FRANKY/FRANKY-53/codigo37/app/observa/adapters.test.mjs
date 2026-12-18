import test from 'node:test';
import assert from 'node:assert/strict';
import {fromV2} from './observer-normalize.mjs';
import {makeCollector} from './collector.mjs';
const session='ses_test';
const messages=[
 {type:'system',id:'s',text:'private instructions'},
 {type:'user',id:'u',text:'Explica cómo compilar'},
 {type:'assistant',id:'a',finish:'tool-calls',model:{providerID:'teacher1',id:'model1'},content:[
  {type:'reasoning',text:'hidden'},
  {type:'text',text:'Primero compilo'},
  {type:'tool',id:'t1',name:'bash',state:{status:'completed',input:{command:'gcc main.c'},content:[{type:'text',text:'link error'}],metadata:{exit:1}}},
  {type:'tool',id:'t2',name:'bash',state:{status:'error',input:{command:'make'},error:{type:'failed',message:'missing Makefile',response:{secret:'hidden'}}}},
  {type:'tool',id:'t3',name:'bash',state:{status:'running',input:{command:'make'}}},
  {type:'tool',id:'t4',name:'bash',state:{status:'completed',input:{command:'cat .env'},content:[{type:'text',text:'hidden'}]}},
 ]},
 {type:'assistant',id:'b',finish:'stop',model:{providerID:'teacher2',id:'model2'},content:[{type:'text',text:'Ahora funciona'}]},
 {type:'assistant',id:'c',content:[{type:'text',text:'incomplete'}]},
 {type:'synthetic',id:'d',text:'ignore'},
 {type:'compaction',id:'e',summary:'ignore'}
];
test('V2 records public text and final tool states, not reasoning or system data',()=>{
 const rows=fromV2(messages,session);
 assert.equal(rows.length,5);
 assert.deepEqual(rows.map(r=>r.kind),['dialogue','dialogue','tool','tool','dialogue']);
 assert.equal(rows[2].exitCode,1);
 assert.equal(rows[3].output,'missing Makefile');
 assert.equal(rows[4].model,'model2');
 assert.equal(fromV2([...messages,{type:'location-switched'}],session).length,0);
 assert.ok(!JSON.stringify(rows).includes('hidden'));
});
test('overlapping completion reloads latest snapshot and drains',async()=>{
 let release,loads=0;const received=[];
 const wait=new Promise(r=>release=r);
 const collector=makeCollector({load:async()=>{loads++;if(loads===1)await wait;return [loads];},normalize:x=>x,send:async x=>received.push(x)});
 const a=collector.collect(session);
 await Promise.resolve();
 const b=collector.collect(session);
 release();await Promise.all([a,b]);
 assert.deepEqual(received,[1,2]);
 collector.stop();await collector.collect(session);assert.equal(loads,2);
});
test('transport errors permit retry; scoped null snapshots never deliver',async()=>{
 let count=0,warnings=0;const delivered=[];
 const collector=makeCollector({load:async id=>id===session?[1,2]:null,normalize:x=>x,
 send:async x=>{if(count++===0)throw Error('offline');delivered.push(x);},warn:()=>warnings++});
 await collector.collect('other');await collector.collect(session);await collector.collect(session);
 assert.equal(warnings,1);assert.deepEqual(delivered,[1,2]);
});
