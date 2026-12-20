import test from 'node:test';
import assert from 'node:assert/strict';
import {task, preguntar35} from '../app/experiencia.mjs';

function ejemplo(banco,a,b,y,pausa=false){
 return task(banco,`ejemplo delta ${a} ${b} ${y}`,pausa)
}
function comprobarPregunta(t){
 const antes=JSON.stringify(t),p=preguntar35(t);
 assert.ok(p);
 assert.equal(JSON.stringify(t),antes);
 assert.deepEqual(preguntar35(JSON.parse(antes)),p);
 assert.ok(![...t.train,...t.test].some(([a,b])=>a===p.a&&b===p.b));
 assert.ok(p.peor<=p.grupos);
 if(p.tipo==='separar'){
   assert.ok(p.peor<p.grupos);
   assert.ok(p.alternativas.length>=2);
   assert.equal(new Set(p.alternativas).size,p.alternativas.length)
 }
 if(p.tipo!=='contrastar')assert.equal(p.prediccion,null);
 return p
}

test('Una intervención separa cuatro reglas y luego exige tres controles posteriores',()=>{
 const banco={};
 task(banco,'ejemplos delta 0 0 0; 1 0 1; 0 1 1; 1 1 2; 0 2 2');
 const p=comprobarPregunta(banco.t_delta),{a,b}=p;
 assert.equal(p.tipo,'separar');
 assert.equal(p.grupos,4);assert.equal(p.peor,1);
 assert.deepEqual(new Set(p.alternativas),new Set([a+b,b+a*a,2*a*b+Math.abs(a-b),a*b+Math.max(a,b)]));
 ejemplo(banco,a,b,a+b);
 const train=structuredClone(banco.t_delta.train);
 for(let i=0;i<3;i++){
   const q=comprobarPregunta(banco.t_delta);
   assert.equal(q.tipo,'contrastar');
   assert.equal(q.prediccion,q.a+q.b);
   assert.match(task(banco,'calcula delta 11 3'),/aún no tengo/);
   ejemplo(banco,q.a,q.b,q.a+q.b);
   assert.deepEqual(banco.t_delta.train,train);
   assert.equal(banco.t_delta.test.length,i+1)
 }
 assert.equal(preguntar35(banco.t_delta),null);
 assert.match(task(banco,'calcula delta 11 3'),/14 según/)
});

test('Los primeros tres pares rompen la colinealidad y no afirman una predicción',()=>{
 for(const [a,b] of [[0,0],[4,1],[-100,100],[5,5],[100,100]]){
   const banco={};
   ejemplo(banco,a,b,a+b);
   const p=comprobarPregunta(banco.t_delta);
   assert.equal(p.tipo,'explorar');
   ejemplo(banco,p.a,p.b,p.a+p.b);
   const q=comprobarPregunta(banco.t_delta);
   assert.equal(q.tipo,'explorar');
   assert.notEqual((p.a-a)*(q.b-b),(q.a-a)*(p.b-b))
 }
});

test('Ejemplos alineados pueden ocultar reglas ausentes de las alternativas',()=>{
 const banco={};
 task(banco,'ejemplos delta 1 1 2; 2 2 4; 3 3 6; 4 4 8; 5 5 10');
 const p=comprobarPregunta(banco.t_delta);
 assert.notEqual(p.a,p.b);
 assert.ok(!p.alternativas.includes(p.a+p.b));
 for(let i=0;i<9&&!banco.t_delta.active;i++){
   const q=comprobarPregunta(banco.t_delta);
   ejemplo(banco,q.a,q.b,q.a+q.b)
 }
 assert.match(task(banco,'calcula delta 42 -8'),/34 según/)
});

test('Pausa, repetición, refutación, conflicto y olvido',()=>{
 const banco={};
 task(banco,'ejemplos delta 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21');
 const p=comprobarPregunta(banco.t_delta);
 assert.equal(p.tipo,'contrastar');
 const antes=structuredClone(banco.t_delta);
 ejemplo(banco,p.a,p.b,p.prediccion,true);
 ejemplo(banco,1,0,8);
 assert.deepEqual(banco.t_delta,antes);
 assert.deepEqual(preguntar35(banco.t_delta),p);
 ejemplo(banco,p.a,p.b,p.prediccion+1);
 assert.equal(banco.t_delta.revisions,1);
 assert.equal(banco.t_delta.active,false);
 assert.equal(banco.t_delta.model,null);
 ejemplo(banco,p.a,p.b,p.prediccion);
 assert.equal(preguntar35(banco.t_delta),null);
 task(banco,'olvida delta');
 assert.equal(preguntar35(banco.t_delta),null)
});

test('Registros inválidos, alterados o completos no reciben preguntas',()=>{
 const banco={};
 task(banco,'ejemplos delta 0 0 5; 1 0 8; 0 1 7; -2 3 5; 4 2 21');
 const t=banco.t_delta;
 for(const r of [null,{},[],{...t,model:null},{...t,model:{...t.model,x:99}},
   {...t,test:[[2,3,7]]},{...t,test:[[0,0,5]]},{...t,train:[null]},
   {...t,train:[[101,0,0]]},{...t,train:[[0,0,Infinity]]},
   {...t,train:Array.from({length:64},(_,a)=>[a,a,a]),model:null}]){
   assert.equal(preguntar35(r),null)
 }
});

test('84 funciones externas y 11 256 controles fuera de la región de sondeo',()=>{
 // El oráculo se mantiene fuera del motor. Solo enviamos ejemplos observados
 // mediante la misma interfaz de texto que acepta una persona en el chat.
 const bases=[a=>a,(_,b)=>b,(a,b)=>a*b,a=>a*a,(_,b)=>b*b,(a,b)=>Math.abs(a-b),
   (a,b)=>a<b?a:b,(a,b)=>a>b?a:b];
 let tareas=0,controles=0;
 for(let i=0;i<bases.length;i++)for(let j=0;j<i;j++){
   for(const [x,y,z] of [[2,-3,5],[1,1,0],[-7,11,-13]]){
     const oraculo=(a,b)=>x*bases[i](a,b)+y*bases[j](a,b)+z;
     const banco={};
     ejemplo(banco,0,0,oraculo(0,0));
     for(let n=0;n<12&&!banco.t_delta.active;n++){
       const q=comprobarPregunta(banco.t_delta);
       const observado=oraculo(q.a,q.b);
       if(q.tipo==='contrastar')assert.equal(q.prediccion,observado);
       ejemplo(banco,q.a,q.b,observado)
     }
     assert.ok(banco.t_delta.active);
     assert.equal(banco.t_delta.test.length,3);
     tareas++;
     for(let a=-8;a<=8;a++)for(let b=-7;b<=7;b++){
       if(Math.abs(a)<=5&&Math.abs(b)<=5)continue;
       assert.ok(![...banco.t_delta.train,...banco.t_delta.test].some(([u,v])=>a===u&&b===v));
       const texto=task(banco,`calcula delta ${a} ${b}`);
       assert.ok(texto.includes('· '+oraculo(a,b)+' según'));
       controles++
     }
   }
 }
 assert.equal(tareas,84);assert.equal(controles,11256)
});
