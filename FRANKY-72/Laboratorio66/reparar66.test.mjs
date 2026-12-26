import {test} from 'node:test'
import assert from 'node:assert/strict'
import {reparar66} from '../codigo37/app/reparar66.mjs'

const area='def area(base, altura):\n    return base + altura  # cm2\n'
const banco={funcion:'area',ejemplos:[[[2,3],6],[[4,5],20],[[3,7],21]],control:[[[1,9],9],[[5,6],30]]}
function casos(funcion,metodo,entradas,n=3){
 const filas=entradas.map(x=>[x,metodo(...x)])
 return {funcion,ejemplos:filas.slice(0,n),control:filas.slice(n)}
}
const enteros=[[2],[7],[15],[-3],[0],[28]]
const pares=[[2,9],[13,2],[41,7],[-4,12],[7,-2],[31,15]]
test('Una sola edición con evidencia separada y repetición sin cambios',async()=>{
 const r=await reparar66(area,banco)
 assert.deepEqual(r.cambio,{antes:'+',despues:'*',linea:2,columna:17,tipo:'operador'})
 assert.equal(r.codigo,area.replace('+','*'))
 assert.equal(r.estado,'reparado')
 assert.deepEqual(r.ajuste,{antes:0,despues:3,total:3})
 assert.deepEqual(r.control,{antes:0,despues:2,total:2})
 const repetido=await reparar66(r.codigo,banco)
 assert.equal(repetido.codigo,null)
 assert.equal(repetido.estado,'correcto')
 assert.equal(repetido.antes,banco.ejemplos.length+banco.control.length)
})
test('UTF-8, CRLF, anotaciones, docstrings, más de una función y comentarios en la operación',async()=>{
 const codigo=['"""Área y escala"""','def otra(x):','    return x - 1','','def área(á, base: int) -> int:',
  '    """No alterar el signo + del ejemplo."""','    valor = ((á)  # + no es el operador', '             + (base))', '    return valor', ''].join('\r\n')
 const r=await reparar66(codigo,{...banco,funcion:'área'})
 assert.equal(r.estado,'reparado')
 assert.equal(r.linea,8);assert.equal(r.cambio.columna,14)
 assert.equal(r.codigo,codigo.replace('+ (base)','* (base)'))
 const misma=await reparar66('def área(á, base): return á + base',{...banco,funcion:'área'})
 assert.equal(misma.cambio.columna,29)
})
test('No toma el subconjunto de control como criterio para elegir entre división real y entera',async()=>{
 const desarrollo=[[8,2],[6,3],[9,3]],separados=[[7,2],[10,3]]
 const codigo='def dividir(x,y): return x+y'
 const r=await reparar66(codigo,casos('dividir',(a,b)=>a/b,[...desarrollo,...separados]))
 const s=await reparar66(codigo,casos('dividir',(a,b)=>Math.floor(a/b),[...desarrollo,...separados]))
 assert.equal(r.estado,'ambiguo')
 assert.equal(r.codigo,null)
 assert.deepEqual(r.siguiente,s.siguiente)
 assert.ok(r.siguiente[1]&&r.siguiente[0]%r.siguiente[1])
 const t=await reparar66(codigo,casos('dividir',(a,b)=>a/b,[...desarrollo,r.siguiente,...separados],4))
 assert.equal(t.codigo,codigo.replace('+','/'))
 assert.equal(t.control.despues,2)
})
test('Un control fallido veta el candidato. Se conserva el rendimiento original',async()=>{
 const cambios={...banco,control:[[[1,9],9],[[5,6],31]]}
 const r=await reparar66(area,cambios)
 assert.equal(r.estado,'sin_solucion');assert.equal(r.codigo,null)
 assert.equal(r.despues,r.antes)
 assert.deepEqual(r.ensayo,{ajuste:3,control:1})
 const s=await reparar66(area.replace('+','*'),cambios)
 assert.equal(s.estado,'insuficiente');assert.equal(s.probadas,0)
})
test('Corregir una variable local, una constante, una potencia y un signo. Precedencia analizada tras el cambio',async()=>{
 const lotes=[
  ['def x(a,b):\n    z = a - a\n    return z','a - a','a - b',(a,b)=>a-b,pares],
  ['def x(a): return a*24','24','60',a=>a*60,enteros],
  ['def x(a): return a**3','3','2',a=>a*a,enteros],
  ['def x(a): return -a','-','+',a=>a,enteros],
  ['def x(a,b): return a + b * 2','+','*',(a,b)=>2*a*b,pares],
  ['def x(a): return a - 1.2','-','+',a=>a+1.2,enteros]
 ]
 for(const [fuente,de,a,modelo,x] of lotes){
  const r=await reparar66(fuente,casos('x',modelo,x))
  assert.equal(r.estado,'reparado',fuente)
  assert.equal(r.codigo,fuente.replace(de,a))
 }
})
test('Los fallos aritméticos son observaciones fallidas. Una búsqueda acotada no inventa soluciones',async()=>{
 const r=await reparar66('def x(a,b):return a/b',casos('x',(a,b)=>a-b,[[1,0],...pares]))
 assert.equal(r.estado,'reparado')
 assert.equal(r.codigo,'def x(a,b):return a-b')
 const s=await reparar66('def x(a,b):return a/b',casos('x',(a,b)=>a+2*b+1,pares))
 assert.equal(s.estado,'sin_solucion')
 assert.equal(s.codigo,null)
})
test('Rechazar fuentes fuera de la gramática. Nunca ejecutar fuentes ni sus importaciones',async()=>{
 for(const codigo of [
  '# coding: latin1\n'+area,area.replace('base','__debug__'),'print(0)\n'+area,'import math\n'+area,'@decorador\n'+area,area+area,area+'\nif True:\n    pass',
  area.replace('base + altura','max(base, altura)'),area.replace('base + altura','base ** altura'),
  area.replace('base + altura','base ** 90'),area.replace('base + altura','altura.valor'),
  area.replace('base + altura','True'),area.replace('base + altura','1e9000'),
  area.replace('base + altura','base + dato'),area.replace('base, altura','base, altura=metodo()'),
  area.replace('base, altura','base, base'),area.replace('altura','altura: metodo()'),
  area.replace('base + altura','1'+'+1'.repeat(250)),area+'\0',area.repeat(1000)
 ]){
  const r=await reparar66(codigo,banco)
  assert.equal(r.estado,'rechazado',codigo.slice(0,80))
  assert.equal(r.codigo,null)
 }
})
test('No premiar duplicados, entradas no numéricas ni controles ausentes',async()=>{
 for(const control of [[banco.ejemplos[1],banco.control[1]],[[[2,7],14],[[2,7],13]],
  [[[4,1],4],[[2,true],2]],[[[4,1],4],[[Infinity,1],0]],[[[],0],[[2,1],2]],Array(65).fill([[2,3],6])]){
  assert.equal((await reparar66(area,{...banco,control})).estado,'rechazado')
 }
 assert.equal((await reparar66(area,{funcion:'area',ejemplos:banco.ejemplos})).estado,'insuficiente')
 assert.equal((await reparar66(area,{...banco,ejemplos:banco.ejemplos.slice(1)})).estado,'insuficiente')
})
// El oráculo es una función local de JS, separada del evaluador Python.
// Cambian nombres, formato y datos con la semilla. No se ejecuta el archivo recibido.
test('Fuzzing funcional determinista de ocho familias en 64 archivos nuevos',async t=>{
 let azar=660313
 const elegir=n=>{azar=(Math.imul(azar,1664525)+1013904223)>>>0;return azar%n}
 const patrones=[
  ['a + b','a * b',(a,b)=>a*b],
  ['a * b','a - b',(a,b)=>a-b],
  ['a - b','a + b',(a,b)=>a+b],
  ['a + b','a / b',(a,b)=>a/b],
  ['a * b','a // b',(a,b)=>Math.floor(a/b)],
  ['a + b','a % b',(a,b)=>a-b*Math.floor(a/b)],
  ['a - a','a - b',(a,b)=>a-b],
  ['a * 10 + b','a * 60 + b',(a,b)=>a*60+b]
 ]
 let archivos=0,ajustes=0,controles=0
 for(let i=0;i<8;i++)for(const [de,a,procedimiento] of patrones){
  const nombre='prueba_'+i+'_'+elegir(1000000)
  const tabla=[],vistos=new Set()
  while(tabla.length<10){
   const u=elegir(98)-49,v=elegir(48)-24
   if(u===0||v===0||u===v||u%v===0||vistos.has([u,v].join()))continue
   tabla.push([u,v]);vistos.add([u,v].join())
  }
  const cuerpo='def '+nombre+'(a,b):\n'+' '.repeat(1+elegir(8))+'return ('+de+')  # ejercicio '+i+'\n'
  const r=await reparar66(cuerpo,casos(nombre,procedimiento,tabla,6))
  assert.equal(r.estado,'reparado',JSON.stringify({de,a,nombre,tabla,r}))
  assert.equal(r.codigo,cuerpo.replace('('+de+')','('+a+')'))
  assert.equal(r.despues,10)
  archivos++;ajustes+=r.ajuste.despues;controles+=r.control.despues
 }
 t.diagnostic(JSON.stringify({semilla:660313,archivos,ajustes,controles}))
})
