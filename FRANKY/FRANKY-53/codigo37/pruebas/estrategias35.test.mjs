import test from 'node:test';
import assert from 'node:assert/strict';
import {arbol29,complejidad29,computar29,contiene29,huella29} from '../app/formula29.mjs';
import {metodos35,resolver35} from '../app/estrategias35.mjs';

const entradas=[
 [-1,1],[7,0,-2,-7],[-5,5,-1,-1,-5],[6,-1,6,-4,-7,7,-1,-5],[6,6,0,-2],
 [0,1,0,5,4,0],[-5,0,-5,3,-6],[6,1,-4,1,4,5,-5,2],[-3,-4,5,-3],[-2,6,-4,5],[-3,6,5]
];
const pares=fn=>entradas.map(x=>[x,fn(x)]);
const suma=x=>x.reduce((s,n)=>s+n,0);
const base=x=>(suma(x)*x.length)**2;
const aprendida=['cuad',['*',['f',5],['f',2]]];
const escalada=['afin',['f',1],13,0];

function buscar(metodo,ajuste,biblioteca=[]){
 const copia=structuredClone([ajuste,biblioteca]);
 const {candidatos,intentos}=resolver35(metodo,ajuste,biblioteca);
 assert.deepEqual([ajuste,biblioteca],copia);
 assert.ok(Number.isSafeInteger(intentos)&&intentos>=0&&intentos<=35928);
 assert.ok(candidatos.length<=16);
 assert.equal(new Set(candidatos.map(huella29)).size,candidatos.length);
 let previa=0;
 for(const ast of candidatos){
   assert.deepEqual(arbol29(ast),ast);
   assert.ok(complejidad29(ast)>=previa);previa=complejidad29(ast);
   if(metodo==='transferir')assert.ok(biblioteca.some(t=>contiene29(ast,t)));
   for(const [x,y]of ajuste)assert.equal(computar29(ast,x),y)
 }
 return candidatos
}

// Se generan solo en el evaluador y después de elegir el árbol. Ninguna
// entrada se comunica al buscador. Las coordenadas iniciales son inéditas.
function contrastar(ast,oraculo){
 for(let a=-18;a<=-9;a++)for(let b=9;b<=18;b++){
   const x=[a,b,0,b%3,-1,a%5];
   assert.equal(computar29(ast,x),oraculo(x))
 }
}

test('Las rutas básicas encuentran rasgos, operadores, escalas y recurrencias',()=>{
 assert.deepEqual(metodos35,['directo','componer','inducir','transferir']);
 const serie=x=>7*x.reduce((s,n)=>-3*s+n,0)+6;
 for(const [metodo,oraculo] of [['directo',suma],['directo',x=>suma(x)**2],
     ['componer',base],['componer',x=>x[0]-x.at(-1)],['inducir',serie]]){
   const [ast]=buscar(metodo,pares(oraculo));assert.ok(ast);contrastar(ast,oraculo)
 }
 assert.deepEqual(buscar('directo',pares(base)),[]);
 assert.deepEqual(buscar('componer',pares(serie)),[])
});

test('La transferencia necesita una habilidad previa y la usa en una tarea nueva',()=>{
 const [memoria]=buscar('componer',pares(base));assert.deepEqual(memoria,aprendida);
 const objetivo=x=>base(x)+x[0],ajuste=pares(objetivo);
 for(const metodo of metodos35)assert.deepEqual(buscar(metodo,ajuste),[]);
 for(const metodo of metodos35.slice(0,3))assert.deepEqual(buscar(metodo,ajuste,[memoria]),[]);
 const candidatos=buscar('transferir',ajuste,[memoria]);
 assert.equal(candidatos.length,1);
 assert.deepEqual(candidatos[0],['+',aprendida,['f',0]]);
 contrastar(candidatos[0],objetivo);
 assert.deepEqual(resolver35('transferir',ajuste,[]),{candidatos:[],intentos:0})
});

test('La biblioteca permite reutilizar, combinar dos reglas y ajustar una escala',()=>{
 assert.deepEqual(buscar('transferir',pares(base),[aprendida])[0],aprendida);
 for(const oraculo of [x=>base(x)+13*x.at(-1),x=>2*(base(x)-13*x.at(-1))-3]){
   const ajuste=pares(oraculo);
   assert.deepEqual(buscar('transferir',ajuste,[aprendida]),[]);
   assert.deepEqual(buscar('transferir',ajuste,[escalada]),[]);
   const [ast]=buscar('transferir',ajuste,[aprendida,escalada]);
   assert.ok(contiene29(ast,aprendida)&&contiene29(ast,escalada));
   contrastar(ast,oraculo)
 }
});

test('Búsqueda ambigua y determinista, sin duplicados ni más de 16 propuestas',()=>{
 const ajuste=[[[],0],[[0],0],[[0,0],0]];
 for(const metodo of metodos35){
   const biblioteca=[aprendida,escalada],lista=buscar(metodo,ajuste,biblioteca);
   if(metodo!=='inducir')assert.equal(lista.length,16);
   assert.deepEqual(buscar(metodo,ajuste,[...biblioteca,...biblioteca]),lista)
 }
});

test('Los árboles máximos y desbordamientos no contaminan las otras hipótesis',()=>{
 const grande=Array.from({length:16},(_,i)=>[i,...Array(63).fill(512)]).map(x=>[x,x[0]]);
 const profunda=Array.from({length:7}).reduce(a=>['abs',a],['f',0]);
 const biblioteca=[profunda,['serie',4],...Array.from({length:22},(_,i)=>['cuad',['*',['f',i],['f',2]]])];
 assert.deepEqual(buscar('transferir',grande,[profunda,['serie',4]]),[profunda]);
 assert.ok(buscar('transferir',grande,biblioteca).length>0);
 for(const metodo of metodos35.slice(0,3))buscar(metodo,grande,biblioteca)
});

test('Se rechazan tareas y bibliotecas fuera del contrato sin evaluar texto',()=>{
 const ajuste=pares(suma);
 assert.throws(()=>resolver35('desconocido',ajuste,[]));
 for(const datos of [null,ajuste.slice(0,2),[...ajuste,...ajuste],ajuste.slice(0,2).concat([ajuste[0]]),
   [...ajuste,[[513],1]],[...ajuste,[[1],NaN]],[...ajuste,[Array(3),0]],[...ajuste,[Array(65).fill(5),1]]]){
   assert.throws(()=>resolver35('directo',datos,[]))
 }
 for(const b of [null,Array(25).fill(aprendida),[['f',24]],[['ejecutar','texto']],
   [Array.from({length:8}).reduce(a=>['abs',a],['f',0])]]){
   assert.throws(()=>resolver35('transferir',ajuste,b))
 }
});

test('El filtro de rescate conserva escalas, envoltorios y ambos sentidos de la resta',()=>{
 for(const fn of [x=>base(x)+13*x.at(-1),x=>2*(13*x.at(-1)-base(x))-3,
    x=>Math.abs(13*x.at(-1)-base(x)),x=>(base(x)+13*x.at(-1))**2]){
  const ajuste=pares(fn),completa=resolver35('transferir',ajuste,[aprendida,escalada]);
  const rescate=resolver35('transferir',ajuste,[aprendida],[escalada]);
  assert.ok(completa.candidatos.length);
  assert.deepEqual(rescate.candidatos,completa.candidatos);
  contrastar(rescate.candidatos[0],fn)
 }
 const ajuste=pares(base);
 assert.deepEqual(resolver35('transferir',ajuste,[aprendida],[aprendida]),{candidatos:[],intentos:0});
 assert.throws(()=>resolver35('componer',ajuste,[],[aprendida]));
 assert.throws(()=>resolver35('transferir',ajuste,[],Array(537).fill(aprendida)));
 assert.throws(()=>resolver35('transferir',ajuste,[],[['otro',0]]))
});
