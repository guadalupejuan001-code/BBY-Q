import {test} from 'node:test';
import assert from 'node:assert/strict';
import {initial,observe,task} from '../app/experiencia.mjs';
const feed=(id,code=0,name='suma.mjs')=>[
 {message:id,session:'a',role:'user',kind:'dialogue',text:'Comprueba '+name},
 {role:'assistant',message:'msg2',session:'a',kind:'tool',tool:'bash',input:{command:'node --check '+name},status:'completed',output:code?'SyntaxError: Unexpected token':'',exitCode:code},
 {role:'assistant',message:'msg3',session:'a',kind:'dialogue',text:'Todo pasó'}];
test('No entrena con texto, duplicados ni archivos que no corresponden',()=>{
 const n=initial(),ev=feed('1');
 assert.deepEqual(observe(n,[ev[0],ev[2]],'/t',{}),[]);
 observe(n,ev,'/t');observe(n,ev,'/t');assert.equal(n.n,1);
 for(const f of [v=>{v.kind='gap'},v=>{v.input.command='node --check otro.mjs'},v=>{v.exitCode=undefined},v=>{v.status='error'},v=>{v.output='module not found'},v=>{v.input.command+=' && echo OK'}]){
   const x=feed('2');f(x[1]);assert.deepEqual(observe(n,x,'/t'),[])
 }
 assert.equal(n.n,1);assert(!JSON.stringify(n).includes('suma'))
});
test('Predicción anterior, cambio en otra tarea y retirada',()=>{
 const n=initial();
 for(let i=0;i<3;i++)assert.equal(observe(n,feed('u'+i,0,'t'+i+'.mjs'),'/x')[0].prior,null);
 assert.equal(n.scored,0);
 assert.equal(observe(n,feed('ok',0,'otro.js'),'/x')[0].prior,true);
 const t=observe(n,feed('falla',1,'tercero.js'),'/x')[0];
 assert(t.retracted);assert.equal(n.retired,1);assert.equal(n.scored,2);assert.equal(n.correct,1);
 assert.equal(observe(n,feed('fin',1),'/x')[0].prior,null)
});
test('Las pruebas omitidas no son resultados útiles',()=>{
 for(const [message,accept]of [['0 passed, 3 skipped',false],['3 passed, 1 skipped',false],['2 passed, 0 failed',true],['# pass 3\n# fail 0',true],['9 failed',false]]){
  const n=initial(),ev=feed('test');ev[1].input.command='node --test suma.mjs';ev[1].output=message;
  assert.equal(observe(n,ev,'/x').length,Number(accept),message)
 }
});
test('Inducción, separación del contraste y retirada',()=>{
 const b={};
 task(b,'ejemplos brisa 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21');
 assert(!b.t_brisa.active);assert.match(task(b,'calcula brisa 3 2'),/no tengo/);
 task(b,'ejemplos brisa 1 0 8; 1 0 8; 1 0 8');assert(!b.t_brisa.active);
 task(b,'ejemplos brisa 2 3 17; 5 1 22; -3 -1 -6');
 assert(b.t_brisa.active);assert.match(task(b,'calcula brisa 8 2'),/33 según/);
 task(b,'ejemplo brisa 3 5 21');assert(!b.t_brisa.active);
 assert.equal(b.t_brisa.revisions,1);assert.equal(b.t_brisa.test.length,0);
 task(b,'ejemplo brisa 1 0 900');assert(b.t_brisa.disputed)
});
test('Sin ley inequívoca no obtiene una regla',()=>{
 const b={};task(b,'ejemplos eco 1 1 2; 2 2 4; 3 3 6; 4 4 8; 5 5 10; 6 6 12; 7 7 14; 8 8 16');
 assert(!b.t_eco.active);assert.equal(task(b,'ejemplo bloqueo 1 2 3',true),'El aprendizaje está en pausa.');assert(!b.t_bloqueo)
});
