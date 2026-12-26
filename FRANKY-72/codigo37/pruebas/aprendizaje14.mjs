// Al ajuste se envía sólo la serie de observaciones. Las predicciones adicionales quedan fuera.
import {readFileSync as read} from 'node:fs';
import {strict as assert} from 'node:assert';
import {deducir,predecir} from '../app/deduccion14.mjs';
import {analizar,comparar} from '../app/archivo14.mjs';
import {familias,habilidades,practicar} from '../app/curso14.mjs';
import {valor32} from '../app/polinomio14.mjs';
const db=f=>JSON.parse(read(new URL(f,import.meta.url)));
const series=db('cajas14.json'),correct=db('casos48.json'),src=f=>read(new URL('../../Muestras14/'+f,import.meta.url));
const results=[],groups={},formulas=new Set();
let future=0,fit=0,reserve=0,negative=0;
for(const [k,{serie,futuro}] of series.entries()){
 const r=deducir(serie),ex=new Set(serie.map(v=>v[0]));
 assert.equal(r.estado,'validada');assert.equal(r.aciertos,7);assert.equal(r.ajuste,16);assert.equal(ex.size,23);
 formulas.add(r.formula);fit+=r.ajuste;reserve+=r.aciertos;
 const type=r.modelo.modulo?'modular':r.modelo.tope!=null?'saturación':r.modelo.c?'cuadrática':'afín';
 groups[type]=(groups[type]||0)+1;
 const test=[];
 for(const [x,y] of futuro){
   assert(!ex.has(x));ex.add(x);
   const actual=predecir(r.modelo,x);assert.equal(actual,y);test.push([x,y,actual]);future++
 }
 const broken=structuredClone(serie),trial=broken.find(v=>v[2]==='prueba');trial[1]++;
 const fail=deducir(broken);assert.equal(fail.estado,'refutada');assert(!fail.modelo);assert.equal(fail.testigo.x,trial[0]);negative++;
 results.push({caso:k+1,formula:r.formula,validacion:r.aciertos,futuro:test,alteracion:fail.testigo})
}
assert.equal(formulas.size,100);assert.equal(future,1000);
const cases=[],kinds={};let count=0;
for(const [k,f] of Object.entries(familias)){
 const r=practicar(k);assert.equal(r.estado,'answer');assert.deepEqual(r.resultado,correct[k]);cases.push(r);
 kinds[r.origen]=(kinds[r.origen]||0)+1;
 for(const id of f.habilidades){assert.equal(habilidades[id].familia,k);count++}
}
assert.equal(count,440);assert.equal(cases.length,48);
const w=src('escala.wasm'),java=src('Escala.class');
assert(WebAssembly.validate(w));
const same=comparar(java,w);assert.equal(same.calculo.estado,'coinciden los coeficientes');
const ca=same.antes.datos.calculo.coeficientes,cb=same.despues.datos.calculo.coeficientes;
let bits=0;
for(let x=-32768;x<=32767;x++){
 const expected=3*x+7;
 assert.equal(valor32(ca,x),expected);assert.equal(valor32(cb,x),expected);bits++
}
for(const x of [-2147483648,-2147483647,-1073741824,1073741824,2147483646,2147483647]){
 const ref=Number(BigInt.asIntN(32,BigInt(x)*3n+7n));assert.equal(valor32(ca,x),ref);assert.equal(valor32(cb,x),ref);bits++
}
console.log(JSON.stringify({programas:series.length,formulasUnicas:formulas.size,familiasDeReglas:groups,ajuste:fit,reserva:reserve,futuro:future,alteracionesDetectadas:negative,practicas:kinds,comparacionSimbolica:{puntos:bits,alcance:'Polinomios extraídos y expresión de referencia, sin ejecutar los binarios en REVERSE.'},columnasFuturo:['x','salidaC','prediccion'],resultados:results,casos:cases},null,2))
