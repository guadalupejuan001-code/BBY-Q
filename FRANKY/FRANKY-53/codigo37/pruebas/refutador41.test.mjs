import test from 'node:test';
import assert from 'node:assert/strict';
import {refutar41} from '../app/refutador41.mjs';
import {aplicar41} from '../app/eventos41.mjs';
const contar=['distintos',['c',2]];
const pico={tipo:'barrido',i:0,j:1,u:1,v:-1,orden:0,op:'alto'};
const serie=f=>Array.from({length:6},(_,i)=>f(i));
const datos=serie(i=>[Array.from({length:5},(_,j)=>[i+j,i+10+j,j]),5]);
function comprobar(muestras,hipotesis){
 const copia=structuredClone([muestras,hipotesis]);
 const r=refutar41(muestras,hipotesis);
 assert.ok(r&&r.intentos>=1&&r.intentos<=64);
 assert.equal(r.opciones,new Set(hipotesis.map(a=>aplicar41(a,r.x))).size);
 assert.ok(r.opciones>=2);
 assert.ok(!muestras.some(([x])=>JSON.stringify(x)===JSON.stringify(r.x)));
 assert.deepEqual(refutar41(muestras,hipotesis),r);
 assert.deepEqual([muestras,hipotesis],copia);
 assert.deepEqual(Object.keys(r).sort(),['intentos','opciones','x']);
 return r
}
test('separa un recuento de identificadores del máximo de un barrido',()=>{
 for(const [x,y]of datos)for(const a of [contar,pico])assert.equal(aplicar41(a,x),y);
 const r=comprobar(datos,[contar,pico]);
 assert.ok(r.x.every(([a,b],i)=>a<b&&(!i||a>=r.x[i-1][0])))
});
test('distingue convenciones en límites compartidos',()=>{
 comprobar(datos,[pico,{...pico,orden:1}]);
 assert.equal(refutar41(datos,[pico,{...pico,orden:-1}]),null)
});
test('crea contrastes de canales numéricos sin conocer el dominio',()=>{
 const xs=serie(i=>[Array.from({length:8},(_,j)=>[i+j,i+j]),i+7]);
 const a=['alto',['c',0]],b=['ultimo',['c',1]],c=['alto',['c',1]];
 assert.equal(comprobar(xs,[a,b,c]).opciones,3);
 assert.equal(refutar41(xs,[]),null);assert.equal(refutar41(xs,[a,a]),null);
 assert.equal(refutar41(xs,[a,['alto',['inv',['c',0]]]]),null)
});
test('no cuenta errores de cálculo como predicciones diferentes',()=>{
 assert.equal(refutar41(datos,[contar,['/',['k',1],['k',0]]]),null);
 assert.throws(()=>refutar41(datos,Array(41).fill(contar)));
 assert.throws(()=>refutar41(datos.slice(0,5),[pico,contar]))
});
