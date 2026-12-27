import test from 'node:test'
import assert from 'node:assert/strict'
import {inferir59,predecir59} from '../app/induccion59.mjs'

const datos=(f,xs)=>xs.map(x=>[x,f(x)])
function fuera(f,ajuste,control,familia){
 assert.ok(control.every(x=>!ajuste.includes(x)))
 const pares=Object.freeze(datos(f,ajuste).map(f=>Object.freeze(f)))
 const m=inferir59(pares)
 assert.equal(m.estado,'candidata',JSON.stringify(m))
 assert.equal(m.familia,familia)
 assert.deepEqual(inferir59([...pares].reverse()),m)
 const copia=JSON.parse(JSON.stringify(m))
 if(m.prueba!==undefined){
  assert.ok(!ajuste.includes(m.prueba))
  assert.equal(predecir59(copia,m.prueba),f(m.prueba))
 }
 for(const x of [...ajuste,...control])assert.ok(predecir59(copia,x)===f(x),m.formula+' con '+x)
 return m
}
test('59 · inducir grados cero a tres sobre filas desordenadas y entradas negativas',()=>{
 const xs=[-4,0,6,-2,1,9,3],pruebas=[-6,-1,5,13]
 fuera(()=>0,xs,pruebas,'constante')
 fuera(()=>-16,xs,pruebas,'constante')
 fuera(x=>7*x-11,xs,pruebas,'lineal')
 fuera(x=>-3*x*x+2*x-1,xs,pruebas,'cuadrática')
 fuera(x=>x**3+3*x-17,xs,pruebas,'cúbica')
})
test('59 · la predicción conserva las fracciones hasta el final y no redondea',()=>{
 const m=fuera(x=>(x+1)/2,[1,3,9,11],[-3,5,13],'lineal')
 assert.equal(m.formula,'y = (x + 1)/2')
 assert.equal(predecir59(m,4),null)
 const t=fuera(x=>x*(x+1)/2,[1,2,3,4,5],[-4,0,14],'cuadrática')
 assert.equal(t.formula,'y = (x² + x)/2')
 const u=fuera(x=>x*(x-1)*(x-2)/6,[0,1,2,3,4,5],[7,10,30],'cúbica')
 assert.equal(u.formula,'y = (x³ − 3x² + 2x)/6')
})
test('59 · exactitud con coeficientes y valores intermedios mayores que un entero seguro',()=>{
 const f=x=>(x-999990)**3+2*(x-999990)
 const m=fuera(f,[999988,999989,999990,999991,999992],[999986,999999,1000000],'cúbica')
 assert.ok(BigInt(m.parametros[1])<BigInt(Number.MIN_SAFE_INTEGER))
 assert.equal(predecir59(m,0),null)
 assert.equal(predecir59(m,-1000000),null)
})
test('59 · inversa con signos, cero fuera del dominio y resultados no enteros',()=>{
 const m=fuera(x=>-120/x,[2,-3,-6,8,15],[20,1,120,-1],'proporcionalidad inversa')
 assert.equal(predecir59(m,0),null)
 assert.equal(predecir59(m,7),null)
 assert.equal(inferir59([[1,18],[2,9],[3,6],[4.5,4]]).estado,'incompatible')
})
test('59 · bases enteras y recíprocas, con el origen lejos de cero',()=>{
 for(let b=2;b<=10;b++){
  const e=fuera(x=>b**x,[1,2,3,4],[0,5,6],'exponencial')
  assert.equal(e.formula,'y = '+b+'^x')
  assert.equal(predecir59(e,-1),null)
  assert.equal(predecir59(e,1000000),null)
  fuera(x=>-3*b**(4-x),[1,2,3,4],[0,-1],'exponencial')
 }
 const e=fuera(x=>2**(x-999990),[999990,999991,999992,999993,999994],[999999,1000000],'exponencial')
 assert.equal(e.formula,'y = 2^(x − 999990)')
 assert.equal(predecir59(e,-1000000),null)
 assert.equal(predecir59(e,999989),null)
})
test('59 · distancias a un centro entero observado por ambos lados',()=>{
 fuera(x=>3*Math.abs(x)+5,[-11,-3,0,2,7],[-10,3,8],'valor absoluto')
 const m=fuera(x=>7-2*Math.abs(x+3),[-7,-6,-4,-2,5,6],[-9,-3,-1,0,4],'valor absoluto')
 assert.equal(m.formula,'y = −2|x + 3| + 7')
 fuera(x=>2*x+1,[1,2,3,4],[-3,5],'lineal')
})
test('59 · la sonda resuelve un empate sin asignar un resultado al ejemplo que falta',()=>{
 const filas=[[-1,1],[0,0],[1,1]]
 const m=inferir59(filas)
 assert.equal(m.estado,'ambigua')
 assert.deepEqual(new Set(m.alternativas),new Set(['y = x²','y = |x|']))
 assert.equal(predecir59(m,2),null)
 assert.ok(Number.isInteger(m.prueba)&&Math.abs(m.prueba)>1)
 const x=m.prueba
 for(const f of [Math.abs,n=>n*n]){
  const otro=inferir59([...filas,[x,f(x)]])
  assert.equal(otro.estado,'candidata')
  assert.equal(predecir59(otro,5),f(5))
 }
})
test('59 · dos ajustes con evidencia completa se distinguen en una entrada entera',()=>{
 const m=inferir59([[-2,4],[-1,1],[1,1],[2,4]])
 assert.equal(m.estado,'ambigua')
 assert.notEqual(m.prueba**2,3*Math.abs(m.prueba)-2)
 assert.ok(m.alternativas.includes('y = x²'))
})
test('59 · repeticiones, contraejemplos y conjuntos fuera del lenguaje',()=>{
 for(const xs of [[],[[0,0]],[[4,3],[5,3],[4,3]]]){
  const m=inferir59(xs)
  assert.equal(m.estado,'ambigua')
  assert.ok(Number.isInteger(m.prueba)&&xs.every(([x])=>x!==m.prueba))
 }
 assert.equal(inferir59([[3,5],[3,5],[1,1],[2,3]]).ejemplos,3)
 assert.equal(inferir59([[1,1],[1,2],[2,3]]).estado,'incompatible')
 const xs=datos(x=>2**x,[1,2,3,4,5,6])
 assert.equal(inferir59([...xs,[7,100]]).estado,'incompatible')
 assert.equal(inferir59(datos(x=>x**4,[1,2,3,4,5,6])).estado,'incompatible')
})
test('59 · datos y modelos extraños se rechazan sin interpretar cadenas o ejecutar accesores',()=>{
 for(const a of [null,'2*x+1',{},Array(25).fill([0,3]),[[2]],[[NaN,0]],[[0,Infinity]],[[1000001,1]],[[2,-1000001]],[[0,2.3]],[[1,'3']],new Array(4)]){
  assert.equal(inferir59(a).estado,'incompatible')
 }
 const m=inferir59([[1,1],[2,2],[3,3]])
 const trampa=()=>{throw Error('No se debe llamar')}
 const fila=Object.defineProperty([1,1],0,{get:trampa})
 assert.equal(inferir59([fila,[2,2],[3,3]]).estado,'incompatible')
 for(const x of ['3',-1000001,1000001,0.5,NaN,Infinity,{},null,undefined,2n])assert.equal(predecir59(m,x),null)
 for(const malo of [null,{},'1+2',Object.defineProperty({...m},'parametros',{get:trampa}),{...m,formula:'while(1){}'},{...m,familia:'constructor'},
  {...m,parametros:['0','0','1']},{...m,parametros:['1','0','0']},{...m,parametros:['1','0','1e3']},{...m,parametros:['1','0','3'.repeat(100000)]},
  {...m,parametros:['1','0',{toString:trampa}]},{...m,familia:'exponencial',parametros:['1','0','0','0']}]){
  assert.equal(predecir59(malo,9),null)
 }
})
test('59 · banco determinista de 120 fórmulas y 720 entradas externas al ajuste',()=>{
 for(let i=0;i<120;i++){
  const a=i%13-6||1,b=i%11-5,c=i%7-3,d=i%5-2
  const f=x=>((a*x+b)*x+c)*x+d
  fuera(f,[-7,-3,-1,0,2,4,9],[-10,-5,1,3,6,13],'cúbica')
 }
})
test('59 · cuatro familias, 4000 ajustes y 13000 predicciones fuera de las muestras',()=>{
 let semilla=12853213,casos=0,controles=0
 const azar=n=>(semilla=semilla*16807%2147483647)%n
 function recorrer(f,xs,sondas,familia){
  const m=inferir59(datos(f,xs))
  assert.equal(m.estado,'candidata')
  assert.equal(m.familia,familia)
  casos++
  for(const x of sondas){
   assert.ok(!xs.includes(x))
   assert.ok(predecir59(m,x)===f(x))
   controles++
  }
 }
 for(let i=0;i<1000;i++){
  const c=azar(50)-25,s=azar(20)-10||1,b=azar(200)-100
  recorrer(x=>s*Math.abs(x-c)+b,[c-20,c-5,c-2,c+1,c+12,c+19],[c,c+5,c-35],'valor absoluto')
  const a=azar(10)-5||-3
  recorrer(x=>a*x*x+s*x+b,[-5,-2,0,1,3,4],[-7,6,9],'cuadrática')
  recorrer(x=>s*60/x,[2,3,4,5,6],[-1,12,15,20,30],'proporcionalidad inversa')
  const q=azar(9)+2
  recorrer(x=>s*q**(x-c),[c,c+1,c+2,c+3,c+4],[c+5,c+6],'exponencial')
 }
 assert.deepEqual([casos,controles],[4000,13000])
})
