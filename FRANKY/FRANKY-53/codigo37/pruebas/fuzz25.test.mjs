import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resultado25,tablas25,fila25,azar25,reducir25} from '../app/fichas25.mjs';
import {ciclo25,memoria25,jugar25,repetir25,revisar25,ranking25,comprobar25,vacia25,sello25} from '../app/ciclo25.mjs';
import {orden25,serie25} from '../app/aula25.mjs';
const {tabla}=JSON.parse(readFileSync(new URL('../app/datos/fichas25.json',import.meta.url),'utf8'));
const perfil=()=>({topics:{paused:false}});
test('25 · IR-022 y las dos operaciones VI-43 aportan datos',()=>{
 const a=tablas25();
 for(let n=0;n<6;n++){
  assert.deepEqual(a.pasos[n],{inferior:n-1,frontera:n,superior:n+1});
  assert.deepEqual(a.bits[n],[1,2,4].map(x=>x^n).filter(x=>x<6));
  assert.deepEqual(a.bordes[n],[n-1,n,n+1,n+2].filter(x=>x>=0&&x<=5))
 }
});
test('25 · las seis estrategias respetan el dominio',()=>{
 const r=azar25(0);
 for(let m=0;m<6;m++)for(let k=3;k<=5;k++)for(let f=0;f<=2;f++)for(let i=0;i<100;i++){
   const x=fila25(m,k,r,f);assert(x.length>=k&&x.length<=5);
   assert(x.every(n=>Number.isInteger(n)&&n>=0&&n<=5));
 }
});
test('25 · una ficha extra puede cambiar el recuento',()=>{
 assert.deepEqual(resultado25(0,3,0,[2,2,2,2,2]),{esperado:3,observado:3});
 assert.deepEqual(resultado25(1,3,7,[1,2,3,2]),{esperado:1,observado:2});
 assert.deepEqual(resultado25(2,3,5,[5,1,3,1]),{esperado:1,observado:0});
 assert.deepEqual(resultado25(3,3,6,[5,3,0]),{esperado:1,observado:1});
});
test('25 · un testigo requiere la ficha vecina',()=>{
 const x=reducir25(1,3,7,[0,1,2,2,4]);assert.equal(x.fila.length,4);assert.equal(x.observado,2);
 assert.throws(()=>reducir25(1,3,7,[0,1,2]));
});
test('25 · reserva y entrenamiento se reconstruyen desde una tabla vacía',()=>{
 let t=vacia25();
 for(let s=10001;s<=10096;s++)t=ciclo25(t,s,'practica','memoria').nueva;
 assert.deepEqual(t,tabla);assert.deepEqual(t.map(f=>ranking25(f)[0].m),[2,3,4,5]);
});
test('25 · una sola ronda actualiza la tabla una vez',()=>{
 const a=memoria25(tabla),b=structuredClone(a);
 const {ronda,siguiente}=jugar25(a,25);assert.deepEqual(a,b);
 assert.deepEqual(repetir25(siguiente),ronda);
 const n=t=>t.flat().reduce((s,p)=>s+p[0],0);
 assert.equal(n(siguiente.tabla)-n(a.tabla),ronda.resumen.ensayos);
 assert.equal(comprobar25(siguiente.casos),8);
 assert.notEqual(sello25(ciclo25(vacia25(),25)),sello25(ronda));
});
test('25 · el historial cambia la elección de estrategia',()=>{
 let distintos=0;
 for(let s=0;s<32;s++){
  const a=ciclo25(tabla,s), b=ciclo25(vacia25(),s);
  for(const [i,r]of a.detalle.entries()){
   assert.equal(r.v,b.detalle[i].v);
   distintos+=Number(r.pruebas[0].m!==b.detalle[i].pruebas[0].m);
  }
 }
 assert(distintos>120);
});
test('25 · la marca y el caso guardado se verifican por separado',()=>{
 const a=jugar25(memoria25(tabla),15).siguiente;
 const b=structuredClone(a);b.casos[0].observado+=1;assert.throws(()=>revisar25(b));
 a.ultimo.sello='aaaaaaaa';assert.throws(()=>repetir25(a));
});
test('25 · duplicados y entradas ajenas se rechazan',()=>{
 const a=jugar25(memoria25(tabla),25).siguiente;
 assert.throws(()=>comprobar25(a.casos.concat([a.casos[0]])));
 for(const x of [-1,1.5,'25',4294967296,{},null])assert.throws(()=>jugar25(a,x));
 for(const x of [[],[5,6],[1,2,3,4,5,3],[-1,3]])assert.throws(()=>resultado25(0,4,0,x));
 assert.throws(()=>ciclo25(tabla,2,'archivo'));assert.throws(()=>serie25(a,33));
});
test('25 · pausa, ayuda y mensajes corrientes',()=>{
 const p=perfil();p.topics.paused=true;
 const f=q=>orden25(q,p,tabla,()=>assert.fail());
 assert.match(f('/fuzz'),/no cambió/);assert.match(f('/fuzz auto 2'),/pausa/);
 assert.match(f('/inversa fuzzing'),/IR-022/);assert.match(f('/fuzz cosa.txt'),/ayuda/);
 assert.match(f('/fuzz ayuda'),/juegos/);assert.equal(f('Hoy estoy alegre'),null);
 assert.equal(f('/fuzzx'),null);assert.equal(p.fichas25,undefined);
});
test('25 · un error de escritura conserva la memoria anterior',()=>{
 const p=perfil();orden25('/fuzz 7',p,tabla,()=>{});
 const copia=structuredClone(p);assert.throws(()=>orden25('/fuzz 8',p,tabla,()=>{throw Error('fallo simulado')}));
 assert.deepEqual(p,copia)
});
test('25 · la serie autónoma usa la misma memoria que las rondas manuales',()=>{
 const a=perfil(),b=perfil();let veces=0;
 orden25('/fuzz auto 32',a,tabla,()=>veces++);
 for(let i=0;i<32;i++)orden25('haz fuzzing',b,tabla,()=>{});
 assert.deepEqual(a,b);assert.equal(veces,1);
 const copia=structuredClone(b);for(const k of ['repetir','verificar','memoria','comparar'])orden25('/fuzz '+k,b,tabla,()=>assert.fail());
 assert.deepEqual(b,copia);
});
