import test from 'node:test';
import assert from 'node:assert/strict';
import {rasgosGeometricos40 as rasgos,nombresGeometricos40 as nombres,espacio40 as responder,determinarTransformacion40 as deducir} from '../app/espacio40.mjs';

const preguntar=o=>responder('/espacio '+JSON.stringify(o));
const mapa=([x,y])=>[3-y,2+x];
const pares=[[0,0],[0,1],[1,0]].map(v=>[v,mapa(v)]);
function generador(semilla){
 return (n=1025)=>{semilla=(Math.imul(1664525,semilla)+1013904223)>>>0;return Math.floor(semilla*n/4294967296)}
}
function mezcla(v,azar){
 for(let i=v.length-1;i>0;i--){
  const j=azar(i+1);
  [v[i],v[j]]=[v[j],v[i]]
 }
 return v
}
const suma=v=>v.reduce((a,b)=>a+b,0);

test('Los 12 rasgos son enteros seguros y admiten vectores vacíos y el dominio de síntesis completo',()=>{
 assert.equal(new Set(nombres).size,12);
 assert.deepEqual(rasgos([]),Array(12).fill(0));
 assert.deepEqual(rasgos([3,-4,2]),[9,29,4,1,-2,28,2,7,85,13,86,13]);
 assert.deepEqual(rasgos([-7]),[7,49,7,0,0,49,0,0,0,0,0,0]);
 for(const o of [null,{},[1,'2'],[1.5],[-513],[513],[NaN],Array(65).fill(0),new Array(1)])
  assert.throws(()=>rasgos(o),/64 enteros/);
 assert.match(preguntar([3,-4]),/cuadrado = 25/)
});
test('Contraste independiente de los rasgos con el área poligonal y las distancias por pares',()=>{
 const azar=generador(400120);
 for(let j=0;j<512;j++){
  const n=j%65;
  const x=Object.freeze(Array.from({length:n},(_,i)=>j===64?(i%2?-512:512):azar()-512));
  const y=[...x].reverse(),saltos=x.slice(1).map((v,i)=>v-x[i]);
  let area=0,distancias=0;
  for(let i=0;i<n;i++){
   const k=(i+1)%n;
   area+=i*x[k]-k*x[i];
   for(let t=0;t<i;t++)distancias+=(x[t]-x[i])**2
  }
  const esperado=[
   suma(x.map(Math.abs)),suma(x.map(v=>v**2)),Math.max(0,...x.map(Math.abs)),
   -suma(saltos)||0,suma(x.map((v,i)=>2*(i-(n-1)/2)*v)),
   suma(y.map((v,i)=>v*x[i])),suma(y.map((v,i)=>(x[i]-v)**2)),Math.max(0,...saltos.map(Math.abs)),
   suma(saltos.map(v=>v*v)),suma(x.slice(2).map((v,i)=>Math.abs(x[i]+v-2*x[i+1]))),distancias,area
  ];
  const medidos=rasgos(x);
  assert.equal(medidos.length,nombres.length);assert.ok(medidos.every(Number.isSafeInteger));
  assert.deepEqual(medidos,esperado)
 }
});
test('Una rotación y una traslación aprendidas en 2D se trasladan a otra referencia',()=>{
 const ejemplo=structuredClone(pares);
 const f=deducir(ejemplo);
 assert.equal(f.estado,'determinada');assert.equal(f.rango,3);
 assert.deepEqual(f.matriz,[[0,-1],[1,0]]);assert.deepEqual(f.desplazamiento,[3,2]);
 assert.deepEqual(f.aplicar([4,2]),[1,6]);
 assert.deepEqual(f.transferir([14,22],[10,20],[100,200]),[98,204]);
 assert.deepEqual(ejemplo,pares);
 const t=responder('/espacio ejemplo');
 assert.match(t,/\[4,2\] → \[1,6\]/);assert.match(t,/\[14,22\] → \[98,204\]/);
 assert.equal(t.match(/1\/1 coincidieron/g).length,2);
 assert.equal(responder('/espacio ejemplo'),t)
});
test('En 3D proyecta a dos dimensiones, detecta empates y comprueba perpendicularidad',()=>{
 const giro=([x,y,z])=>[x+z+2,y-3*z];
 const ajuste=[[2,3,1],[3,3,1],[2,4,1],[2,3,2],[1,7,10]].map(x=>[x,giro(x)]);
 const r=deducir(ajuste);
 assert.deepEqual(r.matriz,[[1,0,1],[0,1,-3]]);
 assert.deepEqual(r.aplicar([10,-2,4]),[16,-14]);
 const escena=preguntar({punto:[2,1,0],eje:[1,1,0],vecinos:[[1,1,0],[3,1,0],[4,3,5]]});
 assert.match(escena,/3\/2.*3\/2.*0/);assert.match(escena,/perpendicular/);
 assert.match(escena,/Empate.*1, 2/);assert.match(escena,/cuadrado · 1/);
 assert.match(preguntar({punto:[0,0],eje:[0,0]}),/eje nulo/)
});
test('No redondea coeficientes ni predicciones fuera del intervalo numérico seguro',()=>{
 const a=deducir([[[1],[2,3]],[[4],[3,1]]]);
 assert.deepEqual(a.matriz,[['1/3'],['-2/3']]);
 assert.deepEqual(a.desplazamiento,['5/3','11/3']);
 assert.deepEqual(a.aplicar([2]),['7/3','7/3']);
 assert.deepEqual(a.transferir([2],[1],[10,12]),['31/3','34/3']);
 const b=deducir([[[0],[0]],[[1],[Number.MAX_SAFE_INTEGER]]]);
 assert.deepEqual(b.aplicar([2]),['18014398509481982']);
 const k=Number.MAX_SAFE_INTEGER;
 const muyCerca=deducir([[[k,k],[1]],[[k-1,k],[0]],[[k,k-1],[2]]]);
 assert.deepEqual(muyCerca.matriz,[[1,-1]]);
 assert.deepEqual(muyCerca.aplicar([0,0]),[1])
});
test('Los controles no completan una base insuficiente y una contradicción no se reajusta',()=>{
 const linea=[[0,0],[1,1],[3,3]].map(v=>[v,mapa(v)]);
 const dudosa=deducir(linea);
 assert.equal(dudosa.estado,'ambigua');assert.equal(dudosa.aplicar,undefined);
 const nueva=dudosa.prueba;
 assert.equal(deducir([...linea,[nueva,mapa(nueva)]]).estado,'determinada');
 const r=preguntar({pares:linea,control:[[nueva,mapa(nueva)]],puntos:[[5,1]]});
 assert.match(r,/varias transformaciones/);assert.doesNotMatch(r,/→/);
 for(const ejemplos of [[...linea,[[2,2],[0,0]]],[...pares,[[1,0],[9,8]]],[...pares,[[9,3],[4,5]]]])
  assert.equal(deducir(ejemplos).estado,'incompatible');
 assert.match(preguntar({pares,control:[pares[0]],puntos:[[2,3]]}),/entradas distintas/);
 const falla=preguntar({pares,control:[[[1,1],[1,1]]],puntos:[[2,3]]});
 assert.match(falla,/contradice/);assert.doesNotMatch(falla,/→/);
 assert.match(preguntar({pares,puntos:[[2,3]]}),/provisionales/);
 assert.match(preguntar({pares,transferencia:{origen:[1,2],destino:[4,5],control:[[[3,2],[0,0]]],puntos:[[3,1]]}}),/segundo sistema.*contradice/);
 assert.equal(deducir([]).estado,'ambigua')
});
test('Rechaza dimensiones, entradas no enteras y órdenes mezcladas antes de publicar una predicción',()=>{
 for(const o of [null,{},[[]],[[[],[0]]],[[[1],[1,2]],[[2],[2]]],[[[1.5],[2]]],[[Array(65).fill(0),[2]]],Array(129).fill(pares[0])])
  assert.equal(deducir(o).estado,'invalida');
 const r=deducir(pares);
 assert.throws(()=>r.aplicar([1]));assert.throws(()=>r.transferir([0,1],[2,3],[3]));
 assert.equal(responder('¿Qué es el espacio?'),null);assert.equal(responder('/espacios'),null);
 assert.match(responder('/espacio'),/ayuda|ejemplo/);
 assert.match(responder('/espacio [1,'),/formato JSON/);
 assert.match(preguntar({pares,punto:[1,2]}),/solo estos campos/);
 assert.match(preguntar({pares,puntos:[[1,2],[4]]}),/2 coordenadas/);
 assert.match(preguntar({pares,control:null}),/control/);
 assert.match(preguntar({pares,ajuste:pares}),/un solo conjunto/)
});
test('Una base de 65 puntos separa las 64 coordenadas y se aplica a un punto inédito',()=>{
 const origen=Array(64).fill(0),base=[origen,...origen.map((_,i)=>origen.map((_,j)=>+(i===j)))];
 const ley=v=>[suma(v),v[2]-v[49]+11,v[63]+3*v[47]];
 const r=deducir(base.map(x=>[x,ley(x)]));
 assert.equal(r.rango,65);
 const v=origen.map((_,i)=>i-31);
 assert.deepEqual(r.aplicar(v),ley(v))
});
test('Fuzzing reproducible de 160 transformaciones y 1.600 predicciones con puntos nuevos',()=>{
 const azar=generador(400817);
 for(let t=0;t<160;t++){
  const n=azar(9)+1,m=azar(6)+1;
  const vector=(d=n)=>Array.from({length:d},()=>azar(21)-10);
  const a=Array.from({length:m},()=>vector()),b=vector(m);
  const esperado=v=>a.map((fila,j)=>b[j]+suma(fila.map((k,i)=>v[i]*k)));
  const p=vector(),base=[p,...p.map((_,i)=>p.map((k,j)=>k+(j===i?azar(10)+1:j<i?azar(7)-3:0))),vector()];
  const ejemplos=mezcla(base,azar).map(x=>[x,esperado(x)]);
  const r=deducir(ejemplos);
  assert.equal(r.estado,'determinada');assert.deepEqual(r.matriz,a);assert.deepEqual(r.desplazamiento,b);
  for(let i=0;i<10;i++){
   const v=vector().map(x=>x+50);
   assert.deepEqual(r.aplicar(v),esperado(v))
  }
 }
});
