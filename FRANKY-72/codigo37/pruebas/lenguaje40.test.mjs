import test from 'node:test';
import assert from 'node:assert/strict';
import {rasgos29} from '../app/formula29.mjs';
import {rasgosGeometricos40} from '../app/espacio40.mjs';
import {
 nombres40,rasgos40,unarios40,binarios40,conmutativos40,
 operar40,validar40,computar40,forma40,exportar40
} from '../app/lenguaje40.mjs';

const k=n=>['k',n],f=i=>['f',i],max=Number.MAX_SAFE_INTEGER;
const entradas=[[],[0],[-0],[-512,512],[7,7,-4,2,0],Array.from({length:64},(_,i)=>i%2?512:-512)];
const invalidas=[null,{},'2',[null],[true],['1'],[NaN],[Infinity],[1.5],[-513],[513],Array(1),Array(65).fill(0)];

// Ejecutar el texto como módulo independiente, sin acceso a los imports locales.
async function cargar(ast){
 const fuente=exportar40(ast);
 assert.match(fuente,/^function programa40\(xs\)/);
 assert.doesNotMatch(fuente,/\b(?:eval|Function|import|require)\s*\(/);
 const url='data:text/javascript;charset=utf-8,'+encodeURIComponent(fuente+'\nexport default programa40;');
 return (await import(url)).default;
}

test('Cada índice selecciona el mismo rasgo en ambos entornos',async()=>{
 for(const xs of entradas){
  const antes=xs.slice(),vector=rasgos40(xs);
  const posiciones=[1,2,3,-2,-3,-4].map(i=>xs.at(i)??0);
  assert.deepEqual(vector,rasgos29(xs).concat(rasgosGeometricos40(xs),posiciones).map(n=>n===0?0:n));
  assert.equal(vector.length,nombres40.length);
  for(let i=0;i<nombres40.length;i++){
   const ast=f(i),programa=await cargar(ast);
   assert.equal(forma40(ast),nombres40[i]);
   assert.equal(computar40(ast,xs,vector),vector[i]);
   assert.equal(programa(xs),vector[i]);
  }
  assert.deepEqual(xs,antes);
 }
});

test('Las posiciones desde ambos extremos se completan con ceros',async()=>{
 assert.deepEqual(rasgos40([]).slice(-6),[0,0,0,0,0,0]);
 assert.deepEqual(rasgos40([8,7,5]).slice(-6),[7,5,0,7,8,0]);
 assert.deepEqual(rasgos40([1,2,3,4,5,6,7,8]).slice(-6),[2,3,4,7,6,5]);
 const ast=['*',f(0),f(nombres40.indexOf('segundo'))],programa=await cargar(ast);
 assert.equal(programa([-5,3,0,1,4]),-15);
 assert.equal(programa([1]),0);
});

test('El dominio se comprueba incluso con constantes y rasgos precalculados',async()=>{
 const programa=await cargar(k(7)),vector=rasgos40([]);
 for(const xs of invalidas){
  assert.throws(()=>rasgos40(xs));
  assert.throws(()=>computar40(k(7),xs,vector));
  assert.throws(()=>programa(xs));
 }
 for(const v of [null,[],vector.map(()=>NaN),Array(vector.length)])assert.throws(()=>computar40(f(0),[],v));
});

test('Gramática cerrada, límites inclusivos y copia sin campos externos',()=>{
 const ciclo=['abs'];ciclo.push(ciclo);
 const erroneos=[null,'+',[],{},['__proto__',k(1)],['constructor',k(1)],['+',k(1)],['abs',k(1),k(2)],
  ['+',k(1),null],['k',0,1],['k',{}],k(max+1),k(1.1),k('1'),k(Infinity),f(-1),f(0.5),f(nombres40.length),ciclo];
 for(const ast of erroneos){
  for(const accion of [validar40,forma40,exportar40])assert.throws(()=>accion(ast),TypeError);
  assert.throws(()=>computar40(ast,[]),TypeError);
 }
 let h=k(-max);
 for(let i=0;i<16;i++)h=['neg',h];
 assert.equal(computar40(h,[]),-max);
 assert.throws(()=>validar40(['neg',h]),TypeError);
 let completo=k(1);
 for(let i=0;i<6;i++)completo=['+',completo,completo];
 assert.equal(computar40(completo,[]),64);
 assert.throws(()=>validar40(['abs',completo]),TypeError);
 const original=['+',k(-0),f(0)];
 original.toJSON=original[1].toJSON=()=>{throw Error('No serializar el objeto de entrada')};
 const copia=validar40(original);
 assert.deepEqual(copia,['+',k(0),f(0)]);
 assert.notEqual(copia[1],original[1]);
 assert.equal(exportar40(original),exportar40(copia));
});

test('Cada operador tiene aridad, resultado y representación definidos',()=>{
 const un={abs:7,neg:-7,cuad:49,signo:1,raiz:2,raizTecho:3,raizRedondeo:3,'~':-8};
 const bin={'+':-2,'-':-8,'*':-15,'/':-1,'%':-2,min:-5,max:3,dist:8,'**':-125,mcd:1,mcm:15,
  '==':0,'!=':1,'<':1,'<=':1,'>':0,'>=':0,'&':3,'|':-5,'^':-8,'<<':-40,'>>':-1,'>>>':536870911,
  piso:-2,techo:-1,redondeo:-2,euclideo:-2,restoPiso:1,restoTecho:-2,restoRedondeo:1,mod:1};
 assert.deepEqual([...unarios40].sort(),Object.keys(un).sort());
 assert.deepEqual([...binarios40].sort(),Object.keys(bin).sort());
 for(const op of unarios40){
  assert.equal(operar40(op,7),un[op],op);
  assert.ok(Number.isNaN(operar40(op,NaN)));
  assert.doesNotMatch(forma40([op,k(7)]),/undefined/);
 }
 for(const op of binarios40){
  assert.equal(operar40(op,-5,3),bin[op],op);
  assert.ok(Number.isNaN(operar40(op,NaN,0)));
  assert.ok(Number.isNaN(operar40(op,1,Infinity)));
  assert.ok(Number.isNaN(operar40(op,0)));
  assert.doesNotMatch(forma40([op,k(-5),k(3)]),/undefined/);
 }
 for(const op of conmutativos40){
  assert.ok(binarios40.includes(op));
  for(const a of [-5,0,7,max])for(const b of [-3,0,4,max])assert.equal(operar40(op,a,b),operar40(op,b,a));
 }
});

test('Cocientes y restos concuerdan con aritmética entera exacta para ambos signos',()=>{
 function piso(a,b){
  if(b<0n)return piso(-a,-b);
  return a<0n?(a-b+1n)/b:a/b;
 }
 const numeros=[0,1,2,3,4,5,7,19,32,41,2**31,max-2,max-1,max].flatMap(n=>[n,-n]);
 for(const x of numeros)for(const y of numeros){
  if(y===0)continue;
  const a=BigInt(x),b=BigInt(y);
  for(const [cociente,resto,q] of [
   ['/','%',a/b],['piso','restoPiso',piso(a,b)],['techo','restoTecho',-piso(-a,b)],
   ['redondeo','restoRedondeo',piso(2n*a+b,2n*b)],['euclideo','mod',b>0n?piso(a,b):-piso(-a,b)]
  ]){
   assert.equal(operar40(cociente,x,y),Number(q),cociente);
   assert.equal(operar40(resto,x,y),Number(a-q*b),resto);
  }
 }
});

test('Potencias, raíces, divisores y palabras de 32 bits respetan sus límites',()=>{
 assert.equal(operar40('**',0,0),1);
 assert.equal(operar40('**',-1,53),-1);
 assert.equal(operar40('**',3,33),Number(3n**33n));
 assert.equal(operar40('mcd',0,0),0);
 assert.equal(operar40('mcm',0,0),0);
 assert.equal(operar40('mcm',-14,21),42);
 assert.equal(operar40('mcd',-14,21),7);
 assert.equal(operar40('>>>',-1,0),4294967295);
 assert.equal(operar40('<<',1,31),-2147483648);
 assert.equal(operar40('~',4294967295),0);
 for(const n of [1,2,3,666,90000000,94906265]){
  assert.equal(operar40('raiz',n*n-1),n-1);
  assert.equal(operar40('raizTecho',n*n),n);
  assert.equal(operar40('raizTecho',n*n+1),n+1);
  assert.equal(operar40('raizRedondeo',n*n+n),n);
  assert.equal(operar40('raizRedondeo',n*n+n+1),n+1);
 }
});

test('El intérprete y la función independiente rechazan los mismos desbordamientos',async()=>{
 const prohibidas=[['+',max,1],['-',-max,1],['*',max,2],['cuad',max],['dist',-max,1],['mcm',max,2],
  ['**',1,54],['**',2,53],['**',2,-1],['raiz',-1],['raizTecho',-1],['raizRedondeo',-1],
  ['~',2**32],['|',0,-2147483649],['^',max,0],['<<',1,32],['>>',1,-1],['>>>',max,0]];
 for(const op of ['/','%','piso','techo','redondeo','euclideo','restoPiso','restoTecho','restoRedondeo','mod'])
  prohibidas.push([op,5,0]);
 for(const [op,...args] of prohibidas){
  assert.ok(Number.isNaN(operar40(op,...args)),op);
  const ast=['*',k(0),[op,...args.map(k)]],programa=await cargar(ast);
  assert.throws(()=>computar40(ast,[]),RangeError);
  assert.throws(()=>programa([]),RangeError);
 }
 for(const args of [['?',1,2],['+',0.2,1],['*',2n,0],['<',null,0],['~','1']])assert.ok(Number.isNaN(operar40(...args)));
});

test('Todos los operadores se ejecutan igual tras exportar y volver a cargar',async()=>{
 const arboles=[
  ...unarios40.map(op=>[op,['abs',f(0)]]),
  ...binarios40.map(op=>[op,f(0),['+',k(1),['mod',f(1),k(4)]]]),
  ['dist',['neg',f(3)],['+',f(2),f(nombres40.length-1)]]
 ];
 for(const ast of arboles){
  const programa=await cargar(ast);
  for(const xs of entradas)assert.equal(programa(xs),computar40(ast,xs),forma40(ast));
 }
});
