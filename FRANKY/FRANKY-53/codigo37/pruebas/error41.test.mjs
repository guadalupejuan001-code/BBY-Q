import test from 'node:test';
import assert from 'node:assert/strict';
import {diagnosticar41} from '../app/error41.mjs';

const cero={a:['k',0],ancho:1,objetivo:0,modo:'predecir'};
function serie(n=200){
 let s=301;
 const valor=()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return s%101};
 return Array.from({length:n},()=>[0,valor(),valor()])
}
function ejemplo(n=200){
 const X=serie(n);
 for(let t=2;t<X.length;t++)X[t][0]=+(X[t-2][1]>53);
 return X
}

test('descubre un retardo estricto, conserva el historial del corte y contabiliza los avisos',()=>{
 const X=ejemplo(401),original=structuredClone(X);
 const r=diagnosticar41(X,cero);
 assert.ok(r);
 assert.equal(r.corte,200);
 assert.equal(r.controles,201);
 assert.equal(r.aprendizaje.controles,196);
 assert.equal(r.condicion.retardo,2);
 assert.equal(r.condicion.canal,1);
 const fallos=X.slice(200).reduce((n,f)=>n+f[0],0);
 assert.equal(r.fallos,fallos);
 assert.equal(r.precision,r.aciertos/r.avisos);
 assert.equal(r.cobertura,r.aciertos/fallos);
 assert.ok(r.precision>.9&&r.cobertura>.9);
 assert.deepEqual(X,original)
});

test('la regla queda congelada al alterar solo etiquetas de contraste',()=>{
 const X=ejemplo(400);
 const r=diagnosticar41(X,cero);
 const i=X.findIndex((f,i)=>i>200&&f[0]===1);
 X[i][0]=0;
 const s=diagnosticar41(X,cero);
 assert.deepEqual(r.condicion,s.condicion);
 assert.deepEqual(r.aprendizaje,s.aprendizaje);
 assert.equal(s.fallos,r.fallos-1);
 assert.equal(s.avisos,r.avisos);
 assert.equal(s.aciertos,r.aciertos-1)
});

test('no rescata una alerta si cambia la relación en el tramo final',()=>{
 const X=ejemplo(300);
 for(let i=150;i<X.length;i++)X[i][0]=+(X[i-2][2]<-53);
 assert.equal(diagnosticar41(X,cero),null)
});

test('el canal contemporáneo que revela los fallos no se puede usar para alertar',()=>{
 const X=serie(400);
 for(const f of X)f[0]=+(f[2]>53);
 assert.equal(diagnosticar41(X,cero),null);
 assert.equal(diagnosticar41(X,{...cero,modo:'reconstruir'}),null)
});

test('una reconstrucción usa el presente para definir el error y solo el pasado para su aviso',()=>{
 const X=serie(400);
 for(let i=0;i<X.length;i++)X[i][0]=X[i][2]+Number(i>0&&X[i-1][1]<-50);
 const r=diagnosticar41(X,{...cero,modo:'reconstruir',a:['ultimo',['c',2]]});
 assert.ok(r);
 assert.equal(r.condicion.canal,1);
 assert.equal(r.condicion.retardo,1);
 assert.ok(r.precision>.9&&r.cobertura>.9)
});

test('se abstiene sin fallos, con fallo permanente o con evidencia insuficiente',()=>{
 const X=serie(300);
 assert.equal(diagnosticar41(X,cero),null);
 assert.equal(diagnosticar41(X,{...cero,a:['k',1]}),null);
 X[20][0]=1;X[60][0]=1;
 assert.equal(diagnosticar41(X,cero),null)
});

test('rechaza matrices y programas incompatibles, incluida la fuga directa al reconstruir',()=>{
 const X=serie(300);
 for(const p of [null,{...cero,ancho:0},{...cero,objetivo:3},{...cero,a:['c',0]},
  {...cero,modo:'reconstruir',a:['ultimo',['c',0]]},{...cero,a:['ultimo',['c',3]]}])
  assert.throws(()=>diagnosticar41(X,p));
 X[256]=[0,0];
 assert.throws(()=>diagnosticar41(X,cero),TypeError)
});
