import test from 'node:test';
import assert from 'node:assert/strict';
import {fichas35,investigar35} from '../app/imaginacion35.mjs';
import {cards,run} from '../app/genesis13.mjs';

test('Solo examina las 78 expresiones de cuatro enteros del intérprete',()=>{
 assert.equal(fichas35.length,78);
 assert.deepEqual(fichas35,Object.keys(cards).filter(id=>cards[id].rep==='expression'&&cards[id].run));
 assert.deepEqual(investigar35('I2:U'),investigar35('i2:u'));
 let n=0;
 for(const id of ['amp:medir','inexistente','__proto__',null,0]){
   assert.throws(()=>investigar35(id,()=>++n),RangeError)
 }
 assert.equal(n,0)
});

test('Un oráculo constante verifica el aislamiento de coordenadas y la separación entre lotes',()=>{
 const llamadas=[];
 const r=investigar35(fichas35[0],x=>{
   assert.ok(x.length===4&&x.every(n=>Number.isInteger(n)&&Math.abs(n)<=32));
   llamadas.push([...x]);
   x.fill(999); // La medición externa no puede alterar los vectores de control.
   return -2
 });
 assert.equal(r.consultas,120);assert.equal(llamadas.length,r.consultas);
 assert.equal(r.inestable,false);assert.deepEqual(r.cambios,[]);
 assert.match(r.texto,/siempre -2/);assert.match(r.texto,/casos probados/);
 const unicos=[];
 for(let i=0;i<80;i+=2){
   assert.deepEqual(llamadas[i],llamadas[i+1]);unicos.push(llamadas[i])
 }
 assert.equal(new Set(unicos.map(x=>x.join(','))).size,40);
 assert.deepEqual(llamadas.slice(80),unicos.slice().reverse());
 for(let k=0;k<40;k+=5)for(let i=0;i<4;i++){
   const base=unicos[k],otra=unicos[k+1+i];
   assert.deepEqual([0,1,2,3].filter(j=>base[j]!==otra[j]),[i])
 }
});

test('Las 16 combinaciones de dependencias aparecen con el mismo id y oráculos distintos',()=>{
 for(let mask=0;mask<16;mask++){
   const activas=[0,1,2,3].filter(i=>(mask>>i)&1);
   let consultas=0;
   const resultado=investigar35('i2:mul-1-1',x=>{
     consultas++;
     return activas.reduce((v,i)=>v*x[i],1)
   });
   assert.equal(resultado.inestable,false);
   assert.deepEqual(resultado.cambios,activas);
   assert.equal(resultado.consultas,consultas);assert.ok(consultas<=120);
   assert.match(resultado.texto,/\?$/)
 }
});

test('Un cambio sin réplica queda como indicio y una dependencia oculta no se descarta',()=>{
 const soloUnLote=investigar35('i2:sum',([a,b,c,d])=>Number(a===2&&b===0&&c===0&&d===0));
 assert.equal(soloUnLote.inestable,false);assert.deepEqual(soloUnLote.cambios,[]);
 assert.match(soloUnLote.texto,/indicios/);
 const fuera=investigar35('i2:sum',x=>Number(x[0]===32));
 assert.deepEqual(fuera.cambios,[]);
 assert.match(fuera.texto,/casos probados/);
 assert.match(fuera.texto,/32 en la posición 1/)
});

test('El ruido, incluso diferido, descarta el resultado completo',()=>{
 for(const medir of [
   (_,n)=>n%2,
   (x,n)=>x[1]+Number(n>80),
   (_,n)=>n>80?1:0,
   ()=>NaN,()=>Infinity,()=>0.1,()=>1e18,()=>null,()=>{throw Error('interrumpido')}
 ]){
   let llamadas=0;
   const r=investigar35('i2:sum',x=>medir(x,++llamadas));
   assert.equal(r.inestable,true);assert.deepEqual(r.cambios,[]);
   assert.equal(llamadas,r.consultas);assert.ok(llamadas<=120)
 }
});

test('Contraste independiente en las 78 fichas con 2 320 entradas reservadas por ficha',()=>{
 // Cada vector tiene al menos un extremo ajeno a ambos lotes. Agrupamos
 // por las otras tres coordenadas, sin leer las fórmulas de las fichas.
 const v=[-31,-17,0,1,2,19,29],reserva=[];
 for(const a of v)for(const b of v)for(const c of v)for(const d of v){
   const x=[a,b,c,d];if(x.some(n=>Math.abs(n)>13))reserva.push(x)
 }
 assert.equal(reserva.length,2320);
 for(const id of fichas35){
   const r=investigar35(id);
   assert.equal(r.inestable,false);assert.ok(r.consultas<=120);
   const lotes=[0,1,2,3].map(()=>new Map()),cambios=new Set();
   for(const x of reserva){
     const y=run(id,x).value;
     for(const [i,grupo] of lotes.entries()){
       if(cambios.has(i))continue;
       const contexto=x.filter((_,j)=>j!==i).join(',');
       if(grupo.has(contexto)&&grupo.get(contexto)!==y)cambios.add(i);
       else grupo.set(contexto,y)
     }
   }
   assert.deepEqual(r.cambios,[...cambios].sort(),id)
 }
});
