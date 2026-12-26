import test from 'node:test';
import assert from 'node:assert/strict';
import {muestra41,fabricar41,proyectar41,investigar41} from '../app/fabricar41.mjs';
import {medir41,validar41,forma41} from '../app/instrumento41.mjs';

// Series pequeñas reproducibles. Las etiquetas se calculan sin el intérprete
// y las matrices de comprobación se generan con una semilla distinta.
function series(n,ancho,semilla=9){
 let s=semilla;
 const valor=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)%41)-20;
 return Array.from({length:n},(_,i)=>Array.from({length:4+i%7},()=>Array.from({length:ancho},valor)));
}
const etiquetar=(xs,regla)=>xs.map(x=>[x,regla(x)]);
const suma=(x,c=0)=>x.reduce((t,fila)=>t+fila[c],0);
const columna=lista=>lista.map(n=>[n]);
const diferentes=[-11,0,6,-5,7,34,2,1,18];
const ajuste=diferentes.map(n=>[[[n]],n]);
const pool=[[3,11],[4,-1,2],[5,-4,-8]].map(columna);

function comprobar(r,pares){
 assert.ok(r.candidatos.length>0&&r.candidatos.length<=96);
 assert.ok(r.evaluadas>0&&r.rasgos>0);
 const vistas=new Set();
 let ultimo=0;
 for(const {a,canales,coste} of r.candidatos){
  assert.deepEqual(validar41(a),a);
  assert.ok(Number.isFinite(coste)&&coste>=ultimo);
  ultimo=coste;
  const clave=JSON.stringify(a);
  assert.ok(!vistas.has(clave));
  vistas.add(clave);
  assert.ok(canales.length>0);
  assert.deepEqual(canales,[...new Set(canales)].sort((a,b)=>a-b));
  for(const [x,y] of pares)assert.equal(medir41(a,x),y);
 }
}

test('La muestra se copia y exige etiquetado, formato y matrices distintas',()=>{
 const copia=muestra41(ajuste);
 assert.deepEqual(copia,ajuste);
 copia[0][0][0][0]=100;
 assert.equal(ajuste[0][0][0][0],-11);
 const seis=ajuste.slice(0,6);
 assert.equal(muestra41(seis).length,6);
 for(const entrada of [null,[],ajuste.slice(0,5),Array(41).fill(seis[0]),
  [...seis,seis[0]],[...seis,[seis[1][0],123]],[...seis,[[],3]],
  [...seis,[[[1,2]],0]],[...seis,[[[88]],1.5]],[...seis,[[[88]],Number.MAX_SAFE_INTEGER+1]]
 ])assert.throws(()=>muestra41(entrada));
});

test('Calibración entera reproducible y refutación de una etiqueta tardía',()=>{
 const regla=x=>-17*suma(x,1)+23,pares=etiquetar(series(15,2),regla);
 const original=structuredClone(pares),r=fabricar41(pares,{flow:false});
 comprobar(r,pares);
 assert.deepEqual(pares,original);
 assert.deepEqual(fabricar41(pares,{flow:false}),r);
 const mejor=r.candidatos[0];
 assert.equal(mejor.via,'calibración');
 assert.deepEqual(mejor.canales,[1]);
 for(const x of series(6,2,72))assert.equal(medir41(mejor.a,x),regla(x));
 pares.at(-1)[1]=Number.MAX_SAFE_INTEGER;
 const refutado=fabricar41(pares,{flow:false});
 assert.ok(refutado.refutadas>0);
 assert.equal(refutado.candidatos.length,0);
});

test('Cruces de canales y síntesis inversa distinguen señales con el mismo prefijo',()=>{
 const xs=series(15,2);
 const producto=x=>x.reduce((s,[a,b])=>s+a*b,0);
 // Las primeras seis observaciones coinciden en ambos canales y, por tanto,
 // también su huella abreviada. Una lectura de un solo canal sería espuria.
 const repetidas=xs.map((x,i)=>i<6?x.map(([a])=>[a,a]):x);
 const combinada=x=>suma(x)+x.slice(1).reduce((s,f,i)=>s+Math.abs(f[1]-x[i][1]),0);
 for(const [matrices,regla] of [[xs,producto],[repetidas,combinada]]){
  const pares=etiquetar(matrices,regla),r=fabricar41(pares);
  comprobar(r,pares);
  assert.deepEqual(r.candidatos[0].canales,[0,1]);
  if(regla===combinada)assert.ok(r.candidatos.some(c=>c.via==='síntesis inversa'));
  for(const x of series(8,2,87))assert.equal(medir41(r.candidatos[0].a,x),regla(x));
 }
});

test('Una propuesta de memoria se valida contra toda la evidencia',()=>{
 const regla=x=>x.reduce((s,[a],i)=>s+a*x[x.length-1-i][0],0);
 const pares=etiquetar(series(14,1),regla);
 const arbol=['suma',['*',['inv',['c',0]],['c',0]]];
 const memoria=[['suma',['c',8]],['alto',['c',0]],arbol,arbol];
 const r=fabricar41(pares,{memoria});
 comprobar(r,pares);
 assert.deepEqual(r.candidatos.filter(c=>c.via==='memoria').map(c=>c.a),[arbol]);
 assert.throws(()=>fabricar41(pares,{memoria:[['suma',['k',1]]]}));
});

test('Composición, escala y calibración combinada generalizan a series nuevas con y sin Flow',()=>{
 for(const flow of [false,true])for(const [via,regla] of [
  ['composición',x=>Math.abs(suma(x)-suma(x,1))],
  ['escala',x=>suma(x)%13||0],
  ['calibración combinada',x=>11*suma(x)-7*suma(x,1)+31]
 ]){
  const pares=etiquetar(series(15,2),regla),r=fabricar41(pares,{flow});
  comprobar(r,pares);
  const hallada=r.candidatos.find(c=>c.via===via);
  assert.ok(hallada,via);
  for(const x of series(7,2,728))assert.equal(medir41(hallada.a,x),regla(x));
 }
});

test('La proyección pondera por coste, evita preguntas repetidas y descarta consensos',()=>{
 const candidatos=[{a:['primero',['c',0]],coste:1},{a:['ultimo',['c',0]],coste:3}];
 const opciones=[[1,1],[1,2],[2,3]].map(columna);
 const p=proyectar41(candidatos,opciones);
 assert.equal(p.i,1);
 assert.equal(p.opciones,2);
 assert.ok(Math.abs(p.g-4/9)<1e-12);
 assert.equal(proyectar41(candidatos,opciones,[1]).i,2);
 assert.equal(proyectar41(candidatos,opciones,[1,2]),null);
 assert.equal(proyectar41([],opciones),null);
});

test('La investigación mantiene la ambigüedad sin respuestas y respeta el presupuesto',async()=>{
 const entrada={ajuste,pool},sin=await investigar41(entrada);
 assert.equal(sin.estado,'ambigua');
 assert.equal(sin.a,null);
 assert.ok(Number.isInteger(sin.pregunta));
 const pendiente=await investigar41(entrada,async()=>null);
 assert.equal(pendiente.pregunta,sin.pregunta);
 assert.deepEqual(pendiente.consultas,[]);
 const cero=await investigar41(entrada,()=>assert.fail('No se autorizó una medición'),{maximo:0});
 assert.equal(cero.estado,'ambigua');
 assert.equal(cero.a,null);
 assert.equal(cero.pregunta,null);
 const una=await investigar41(entrada,i=>suma(pool[i]),{maximo:1});
 assert.equal(una.consultas.length,1);
 assert.equal(una.estado,'ambigua');
 assert.equal(una.a,null);
});

test('La hipótesis inicial se fija antes de medir y las consultas distinguen lecturas',async()=>{
 const entrada={ajuste,pool},antes=structuredClone(entrada),consultadas=[];
 let inicial;
 const r=await investigar41(entrada,async i=>{
  assert.ok(inicial);
  assert.ok(!consultadas.includes(i));
  consultadas.push(i);
  return suma(pool[i]);
 },{maximo:3,alFijar:async a=>{
  assert.equal(consultadas.length,0);
  inicial=structuredClone(a);
  a[0]='modificación externa';
 }});
 assert.deepEqual(entrada,antes);
 assert.deepEqual(r.primera,inicial);
 assert.ok(consultadas.length>0&&consultadas.length<=3);
 assert.deepEqual(r.consultas,consultadas.map(i=>({i,y:suma(pool[i])})));
 assert.equal(r.pasos.length,consultadas.length);
 assert.ok(r.pasos.every(p=>p.antes>p.despues));
 assert.equal(r.estado,'provisional');
 assert.equal(r.forma,forma41(r.a));
 for(const x of [...pool,...series(4,1,808)])assert.equal(medir41(r.a,x),suma(x));
});

test('Una medición que refuta todas las opciones permite reconstruir una lectura temporal',async()=>{
 const regla=x=>x.slice(1).reduce((s,[a],i)=>s+(a-x[i][0])*x[i][0],0);
 const inicial=etiquetar(diferentes.map(a=>columna([a,a+1])),regla);
 const opciones=[[-9,2,13,-15],[3,1,8,4],[5,3,13,3,9],[-3,7,13,7,4]].map(columna);
 for(const flow of [false,true]){
  const r=await investigar41({ajuste:inicial,pool:opciones},i=>regla(opciones[i]),{flow});
  assert.equal(r.pasos[0].despues,0);
  assert.equal(r.reevaluada,true);
  assert.equal(r.estado,'provisional');
  assert.ok(r.fases.includes('refutación y reconstrucción'));
  for(const x of [...opciones,...series(8,1,83)])assert.equal(medir41(r.a,x),regla(x));
 }
});

test('En consenso se contrasta un extremo y se descarta la hipótesis si falla',async()=>{
 const entrada={
  ajuste:etiquetar(series(14,1),suma),
  pool:[[0,4],[1000000,1],[12,13]].map(columna)
 };
 const r=await investigar41(entrada,i=>suma(entrada.pool[i]));
 assert.deepEqual(r.consultas,[{i:1,y:1000001}]);
 assert.equal(r.inicial,r.restantes);
 assert.equal(r.estado,'provisional');
 const imposible=await investigar41(entrada,()=>Number.MAX_SAFE_INTEGER);
 assert.equal(imposible.estado,'sin instrumento');
 assert.equal(imposible.restantes,0);
 assert.equal(imposible.a,null);
 assert.equal(imposible.reevaluada,true);
});

test('La investigación se abstiene sin variación y rechaza presupuestos o medidas inválidos',async()=>{
 const constante=await investigar41({ajuste:ajuste.map(([x])=>[x,0])});
 assert.equal(constante.estado,'sin variación');
 assert.equal(constante.a,null);
 assert.equal(constante.primera,null);
 for(const maximo of [-1,0.5,9])await assert.rejects(investigar41({ajuste},null,{maximo}));
 for(const opciones of [[pool[0],pool[0]],[ajuste[0][0]],[[[1,2]]],Array(65).fill(pool[0])])
  await assert.rejects(investigar41({ajuste,pool:opciones}));
 await assert.rejects(investigar41({ajuste,pool},async()=>3.5));
});

test('Estrés acotado de muestras, filas y canales, con ceros y magnitudes extremas',()=>{
 for(const [n,filas,ancho] of [[40,256,1],[6,4,16]]){
  const matrices=Array.from({length:n},(_,i)=>Array.from({length:filas},(_,r)=>
   Array.from({length:ancho},(_,k)=>r===0?0:r===1?(i%2?1000000:-1000000):(10007*i+199*r+511*k+i*r*(k+3))%100000)));
  const pares=etiquetar(matrices,x=>suma(x,ancho-1));
  const r=fabricar41(pares,{flow:false});
  comprobar(r,pares);
  assert.ok(r.candidatos.some(c=>c.canales.includes(ancho-1)));
 }
});
