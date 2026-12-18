import test from 'node:test';
import assert from 'node:assert/strict';
import {
 transformaciones41,reductores41,binarios41,validar41,matriz41,medir41,
 forma41,exportar41,calcular41,operar41
} from '../app/instrumento41.mjs';

const c=i=>['c',i],k=n=>['k',n],max=Number.MAX_SAFE_INTEGER;
const v=Object.freeze([-4,2,2,2,0,-3]),x=v.map(n=>[n]);

// El módulo dinámico no hereda el ámbito del intérprete.
async function cargar(a){
 const js=exportar41(a);
 assert.match(js,/^function instrumento41\(x\)/);
 assert.doesNotMatch(js,/\b(?:eval|Function|import|require)\s*\(/);
 const url='data:text/javascript;charset=utf-8,'+encodeURIComponent(js+'\nexport default instrumento41;');
 return (await import(url)).default;
}

test('Matriz rectangular y densa, copia independiente y límites inclusivos',async()=>{
 const grande=Array.from({length:256},()=>Array.from({length:16},(_,j)=>j%2?-1000000:1000000));
 const copia=matriz41(grande);
 assert.deepEqual(copia,grande);
 copia[255][15]=12;
 assert.equal(grande[255][15],-1000000);
 assert.equal(medir41(['suma',c(15)],grande),-256000000);
 assert.deepEqual(matriz41([[-0]]),[[0]]);
 const constante=await cargar(k(-max));
 assert.equal(constante(grande),-max);
 const invalidas=[null,'1',[],{},[1],[[]],[null],Array(1),[Array(1)],
  [[1],[2,3]],[[1],[2.2]],[[true]],[[null]],[['1']],[[NaN]],[[Infinity]],[[2n]],
  [[1000001]],[[-1000001]],[Array(17).fill(0)],Array(257).fill([1])];
 for(const matriz of invalidas){
  assert.throws(()=>matriz41(matriz),TypeError);
  assert.throws(()=>medir41(k(1),matriz),TypeError);
  assert.throws(()=>constante(matriz),TypeError);
 }
});

test('Cada transformación conserva el orden y la longitud que le corresponden',async()=>{
 const resultados={
  delta:[6,0,0,-2,-3],abs:[4,2,2,2,0,3],neg:[4,-2,-2,-2,0,3],
  cuad:[16,4,4,4,0,9],signo:[-1,1,1,1,0,-1],acum:[-4,-2,0,2,2,-1],
  inv:[-3,0,2,2,2,-4],centrar:[0,6,6,6,4,1],prev:[-4,2,2,2,0],sig:[2,2,2,0,-3]
 };
 assert.deepEqual([...transformaciones41].sort(),Object.keys(resultados).sort());
 for(const [op,esperado] of Object.entries(resultados)){
  const nodo=[op,c(0)],ast=['suma',nodo],programa=await cargar(ast);
  assert.deepEqual(operar41(op,v),esperado,op);
  assert.deepEqual(calcular41(validar41(nodo),matriz41(x)),esperado,op);
  assert.equal(programa(x),esperado.reduce((a,b)=>a+b,0),op);
  assert.doesNotMatch(forma41(ast),/undefined/);
 }
 assert.deepEqual(x,v.map(n=>[n]));
});

test('Reductores, mediana inferior, media truncada y rachas consecutivas',async()=>{
 const resultados={
  suma:-1,media:0,bajo:-4,alto:2,rango:6,primero:-4,ultimo:-3,longitud:6,mediana:0,
  positivos:3,ceros:1,negativos:2,variacion:11,distintos:4,energia:37,
  ascensos:1,descensos:2,cambios:3,racha:3,pico:4
 };
 assert.deepEqual([...reductores41].sort(),Object.keys(resultados).sort());
 for(const [op,esperado] of Object.entries(resultados)){
  const ast=[op,c(0)],programa=await cargar(ast);
  assert.equal(operar41(op,v),esperado,op);
  assert.equal(medir41(ast,x),esperado,op);
  assert.equal(programa(x),esperado,op);
  assert.doesNotMatch(forma41(ast),/undefined/);
 }
 assert.equal(operar41('mediana',[20,2,6]),6);
 assert.equal(operar41('media',[-5,2]),-1);
 assert.equal(operar41('racha',[4,4,1,4,4,4]),3);
 assert.equal(operar41('racha',[2]),1);
 assert.equal(operar41('variacion',[2]),0);
 assert.equal(operar41('distintos',[1,1,2,1]),2);
});

test('Operadores binarios con dos vectores o dos escalares',async()=>{
 const a=Object.freeze([-5,4,2]),b=Object.freeze([3,-3,2]),matriz=a.map((n,i)=>[n,b[i]]);
 const resultados={
  '+':[-2,1,4],'-':[-8,7,0],'*':[-15,-12,4],dist:[8,7,0],min:[-5,-3,2],max:[3,4,2],
  '/':[-1,-1,1],'%':[-2,1,0],'>':[0,1,0],'==':[0,0,1]
 };
 assert.deepEqual([...binarios41].sort(),Object.keys(resultados).sort());
 for(const [op,esperado] of Object.entries(resultados)){
  const nodo=[op,c(0),c(1)],programa=await cargar(['suma',nodo]);
  const escalar=[op,['primero',c(0)],['primero',c(1)]],primero=await cargar(escalar);
  assert.deepEqual(operar41(op,a,b),esperado,op);
  assert.deepEqual(calcular41(validar41(nodo),matriz41(matriz)),esperado,op);
  assert.equal(programa(matriz),esperado.reduce((a,b)=>a+b,0));
  assert.equal(primero(matriz),esperado[0]);
  assert.equal(medir41(escalar,matriz),esperado[0]);
  for(let i=0;i<3;i++)assert.equal(operar41(op,a[i],b[i]),esperado[i]);
  assert.doesNotMatch(forma41(nodo),/undefined/);
 }
});

test('Escalares, transformación afín y composición de dos canales',async()=>{
 const a=['abs',['afin',['suma',['-',['prev',c(0)],['sig',c(1)]]],-3,-5]];
 const matriz=[[3,1],[2,8],[-4,5]],programa=await cargar(a);
 assert.equal(medir41(a,matriz),19);
 assert.equal(programa(matriz),19);
 assert.equal(operar41('abs',-19),19);
 assert.equal(operar41('afin',-8,[-3,-5]),19);
 assert.equal(operar41('afin',-8,-3,-5),19);
 assert.equal(medir41(['afin',k(max),0,-max],matriz),-max);
 assert.match(forma41(a),/canal 2/);
 assert.equal(medir41(['+',['longitud',['delta',c(0)]],['longitud',c(0)]],matriz),5);
});

test('La validación rechaza árboles no tipados, incompletos, cíclicos o excesivos',()=>{
 const ciclo=['abs'];ciclo.push(ciclo);
 const invalidos=[null,undefined,{},'c',[],['c'],[9,4],['k',0,1],k(max+1),k(0.1),k(true),k('3'),
  c(-1),c(1.1),c(16),['?',k(1)],['constructor',c(0)],['__proto__',k(0)],['abs',2],
  ['afin',k(1),2],['afin',c(0),1,0],['afin',k(1),0.2,0],['afin',k(1),2,max+1],
  ['+',k(1)],['+',k(1),c(0)],['suma',k(1)],['neg',k(2)],['acum',k(2)],['inv',c(0),c(1)],
  ['-',c(0),['delta',c(1)]],['dist',['prev',c(0)],['sig',['sig',c(1)]]],ciclo];
 for(const nodo of invalidos){
  for(const funcion of [validar41,forma41,exportar41])assert.throws(()=>funcion(nodo));
  assert.throws(()=>medir41(nodo,x));
 }
 let h=k(1);
 for(let i=0;i<11;i++)h=['abs',h];
 assert.equal(medir41(h,x),1);
 assert.throws(()=>validar41(['abs',h]),RangeError);
 let completo=k(1);
 for(let i=0;i<5;i++)completo=['+',completo,completo];
 assert.equal(medir41(completo,x),32);
 assert.throws(()=>validar41(['abs',completo]),RangeError);
});

test('El árbol exportado se reconstruye con datos canónicos y devuelve solo escalares',()=>{
 const original=['suma',c(-0)];
 original.toJSON=original[1].toJSON=()=>{throw Error('No invocar métodos del árbol de entrada')};
 const copia=validar41(original);
 assert.deepEqual(copia,['suma',c(0)]);
 assert.notEqual(original[1],copia[1]);
 assert.equal(exportar41(original),exportar41(copia));
 const vector=['acum',c(0)];
 assert.deepEqual(validar41(vector),vector);
 assert.throws(()=>medir41(vector,x),TypeError);
 assert.throws(()=>exportar41(vector),TypeError);
});

test('Cada nodo rechaza operandos no enteros, vacíos o incompatibles',()=>{
 for(const args of [
  ['?',0],['suma',0],['abs',1,2],['suma',[]],['media',Array(2)],['inv',Array(257).fill(1)],
  ['primero',[1,NaN]],['neg',[-Infinity]],['signo',[null]],['abs',max+1],['suma',[1,0.2]],
  ['+',0,[2]],['+',[],[]],['-',[1,2],[1]],['>',2],['min',0,1,2],['==',3,3n],
  ['afin',[1],1,2],['afin',0,[1]],['afin',0,[1,'2']],['afin',3,0.5,1],['afin',1,[0,1,2]]
 ])assert.throws(()=>operar41(...args));
 for(const op of ['delta','prev','sig'])assert.throws(()=>operar41(op,[1]),RangeError);
});

test('El cálculo comprueba cada valor intermedio, incluso cuando el resultado cabría',async()=>{
 for(const args of [
  ['+',max,1],['-',-max,1],['*',[max],[2]],['dist',-max,1],['/',1,0],['%',[1,0],[1,0]],
  ['afin',max,2,-max],['afin',1,1,max],['acum',[max,1,-1]],['suma',[max,1,-1]],
  ['media',[max,1]],['rango',[-max,1]],['delta',[-max,1]],['centrar',[1,-max]],
  ['variacion',[max,0,-1]],['energia',[max]],['cuad',[max]]
 ])assert.throws(()=>operar41(...args),RangeError);
 for(const [a,matriz] of [
  [['suma',c(1)],x],[['media',['delta',c(0)]],[[1]]],[['suma',['sig',['prev',c(0)]]],[[1],[2]]],
  [['energia',['cuad',c(0)]],[[1000000]]],[['afin',k(max),2,-max],x],
  [['*',k(0),['+',k(max),k(1)]],x],[['/',k(3),k(0)],x],[['suma',['%',c(0),c(0)]],x]
 ]){
  const programa=await cargar(a);
  assert.throws(()=>calcular41(validar41(a),matriz41(matriz)),RangeError);
  assert.throws(()=>medir41(a,matriz),RangeError);
  assert.throws(()=>programa(matriz),RangeError);
 }
});

test('Identidades de diferencias y energía para longitudes de 2 a 256',async()=>{
 const delta=['delta',c(0)],variacion=['variacion',c(0)],energia=['energia',delta];
 const diferencias=['-',['sig',c(0)],['prev',c(0)]];
 const medirVariacion=await cargar(['suma',['abs',diferencias]]);
 const medirEnergia=await cargar(['suma',['*',delta,diferencias]]);
 for(let n=2;n<=256;n++){
  const matriz=Array.from({length:n},(_,i)=>[(i*i+7*i+3*n)%31-15]);
  assert.deepEqual(calcular41(delta,matriz),calcular41(diferencias,matriz));
  assert.equal(medir41(variacion,matriz),medirVariacion(matriz));
  assert.equal(medir41(energia,matriz),medirEnergia(matriz));
 }
});
