import {test} from 'node:test'
import assert from 'node:assert/strict'
import {runInNewContext} from 'node:vm'
import {simbolos42,tabla42,evaluar42,emitir42,distinguir42} from '../app/primitiva42.mjs'
import {inducir42,investigar42,pares42} from '../app/inducir42.mjs'

// Una lectura intermedia de −5 corresponde a dos memorias diferentes.
// El resultado de añadir un 1 distingue sus respuestas futuras.
const referencia={alfabeto:[0,1],transiciones:[[0,1],[1,2],[2,0]],salidas:[9,-5,-5],inicial:0}
const f=x=>x.reduce((s,t)=>(s+t)%3,0)===0?9:-5
const ejemplos=[[1],[0],[0,0],[1,1],[1,0],[0,1],[1,1,1],[0,1,1,1],[0,0,1,0,1,1],[1,0,1,0,1,0,1]]
const ajuste=(g=f)=>ejemplos.map(x=>[x.slice(),g(x)])
const rapido={comparar:false,adaptar:false,presupuesto:128,sondas:16}
const anillo=(n,m=1)=>({
 alfabeto:Array.from({length:m},(_,j)=>j-1),
 transiciones:Array.from({length:n},(_,i)=>Array.from({length:m},(_,j)=>(i+j+1)%n)),
 salidas:Array.from({length:n},(_,i)=>i),inicial:0
})
function exportada(t){
 const codigo=emitir42(t)
 return runInNewContext(codigo+'\noperacion42',Object.create(null),{timeout:500})
}

test('42 · símbolos, longitudes y copias defensivas de tablas y observaciones',()=>{
 const xs=[-1000000,0,1000000]
 const copia=simbolos42(xs)
 xs[1]=3
 assert.deepEqual(copia,[-1000000,0,1000000])
 const datos=ajuste(),pares=pares42(datos)
 datos[0][0][0]=123
 assert.equal(pares[0][0][0],1)
 const original=structuredClone(referencia),t=tabla42(original)
 original.alfabeto[0]=2;original.transiciones[0][1]=2;original.salidas[1]=0
 assert.deepEqual(t,referencia)
 assert.equal(evaluar42(referencia,Array(4096).fill(1)),-5)
 for(const x of [[],[1000001],[-1000001],[1.5],[NaN],[Infinity],['1'],null,Array(2),Array(4097).fill(0)])assert.throws(()=>simbolos42(x))
 assert.throws(()=>evaluar42(referencia,[2]),/dominio/)
})
test('42 · acepta los 32 estados y 12 símbolos, rechaza referencias rotas o inalcanzables',()=>{
 assert.deepEqual(tabla42(anillo(32,12)),anillo(32,12))
 for(const x of [null,{},anillo(33),anillo(2,13),anillo(0),anillo(2,0),
  ...[{alfabeto:[0,0]},{inicial:-1},{inicial:3},{salidas:Array(3)},{salidas:[1,2,NaN]},
   {transiciones:Array(3)},{transiciones:[[0,1],[1,2],[2,3]]},{transiciones:[[0,1],[1,2],[2]]},
   {transiciones:[[0,1],[1,-1],[2,0]]},{transiciones:[[0,1],[1,1],[2,0]]}].map(v=>({...referencia,...v}))
 ])assert.throws(()=>tabla42(x))
})
test('42 · el código exportado funciona en otro contexto y reproduce la traza completa',()=>{
 const t=structuredClone(referencia),fn=exportada(t)
 t.salidas[0]=333
 for(const x of [[1],[0,1,1,1,0,1],[1,1,1],Array.from({length:4096},(_,i)=>+(i%5===3))]){
  assert.equal(fn(x),f(x))
  assert.equal(fn(x,false),f(x))
  assert.deepEqual(Array.from(fn(x,true)),evaluar42(referencia,x,true))
 }
 assert.deepEqual(Array.from(fn([1,1,1,0,1],true)),[-5,-5,9,9,-5])
 for(const x of [[],[9],[0.5],Array(4097).fill(0)])assert.throws(()=>fn(x))
 assert.throws(()=>emitir42({...referencia,salidas:['texto',1,2]}))
})
test('42 · una permutación del alfabeto conserva la función, un cambio de dominio se distingue',()=>{
 const permutada={...referencia,alfabeto:[1,0],transiciones:referencia.transiciones.map(([i,j])=>[j,i])}
 assert.equal(distinguir42(referencia,permutada),null)
 assert.deepEqual(distinguir42(referencia,anillo(1)),{dominio:true})
})
test('42 · distinguir ignora la salida vacía y sí comprueba el retorno al estado inicial',()=>{
 const sinRetorno={alfabeto:[-4],inicial:0,salidas:[3,4],transiciones:[[1],[1]]}
 assert.equal(distinguir42(sinRetorno,{...sinRetorno,salidas:[999,4]}),null)
 const original=anillo(32),modificada=anillo(32)
 modificada.salidas[0]=333
 const w=distinguir42(original,modificada)
 assert.deepEqual(w,{x:Array(32).fill(-1),a:0,b:333})
 assert.equal(evaluar42(original,w.x),w.a)
 assert.equal(evaluar42(modificada,w.x),w.b)
})
test('42 · la distinción mínima puede necesitar más de una vuelta y más de 32 símbolos',()=>{
 // Los dos anillos emiten 1 en el paso 29 y tardan 30 o 31 pasos en repetirlo.
 const a=anillo(30),b=anillo(31)
 a.salidas.fill(0);a.salidas[29]=1
 b.salidas.fill(0);b.salidas[29]=1
 const w=distinguir42(a,b)
 assert.equal(w.x.length,59)
 assert.notEqual(w.a,w.b)
 for(let i=1;i<w.x.length;i++)assert.equal(evaluar42(a,w.x.slice(0,i)),evaluar42(b,w.x.slice(0,i)))
})
test('42 · síntesis desde cero, refutaciones, sondeo sin repeticiones y transferencia a entradas largas',()=>{
 const datos=ajuste(),original=structuredClone(datos)
 const vistas=new Set(datos.map(([x])=>x.join(',')))
 const preguntas=[]
 const r=inducir42(datos,x=>{
  assert.ok(x.length>=1&&x.length<=32&&x.every(c=>c===0||c===1))
  assert.ok(!vistas.has(x.join(',')))
  vistas.add(x.join(','));preguntas.push([x.slice(),f(x)])
  return f(x)
 })
 assert.equal(r.estado,'propuesta')
 assert.ok(r.refutaciones>0&&r.cambios.length===r.refutaciones)
 assert.ok(r.cambios.every(c=>c.sufijo.length>0))
 assert.equal(r.consultas,preguntas.length)
 assert.deepEqual(r.observaciones,preguntas)
 assert.deepEqual(datos,original)
 assert.equal(distinguir42(r.tabla,referencia),null)
 assert.equal(r.tabla.salidas.length,3)
 assert.equal(r.novedad,r.baseCompatible===0)
 const fn=exportada(r.tabla)
 for(const n of [33,64,255,1025,4096]){
  const x=Array.from({length:n},(_,i)=>+(i*i%11<6))
  assert.equal(evaluar42(r.tabla,x),f(x));assert.equal(fn(x),f(x))
 }
})
test('42 · una regla que ya sabe expresar no se anuncia como primitiva inédita',()=>{
 const g=x=>x.at(-1)
 const r=inducir42(ajuste(g),g,{...rapido,comparar:true})
 assert.equal(r.estado,'propuesta')
 assert.ok(r.baseInicial>0&&r.baseCompatible>0&&r.baseFinal)
 assert.equal(r.novedad,false)
})
test('42 · sincronía y asincronía conservan la misma secuencia de mediciones',async()=>{
 const r=inducir42(ajuste(),f,rapido)
 const s=await investigar42(ajuste(),async x=>f(x),rapido)
 assert.deepEqual(s,r)
 await assert.rejects(investigar42(ajuste(),async()=>{throw Error('fuente interrumpida')},rapido),/fuente interrumpida/)
})
test('42 · el observador puede mutar su copia sin modificar la pregunta almacenada',()=>{
 const r=inducir42(ajuste(),x=>{const valor=f(x);x.push(9988);return valor},rapido)
 assert.equal(r.estado,'propuesta')
 assert.equal(distinguir42(r.tabla,referencia),null)
 assert.ok(r.observaciones.every(([x])=>!x.includes(9988)))
})
test('42 · falta una medición, no se entrega la hipótesis provisional',()=>{
 const inicial=inducir42(ajuste(),undefined,rapido)
 assert.equal(inicial.estado,'pendiente');assert.equal(inicial.tabla,null)
 assert.equal(inicial.consultas,0)
 assert.ok(!ejemplos.some(x=>x.join(',')===inicial.consulta.join(',')))
 const ampliado=ajuste().concat([[inicial.consulta,f(inicial.consulta)]])
 const segunda=inducir42(ampliado,()=>null,rapido)
 assert.equal(segunda.estado,'pendiente')
 assert.notDeepEqual(inicial.consulta,segunda.consulta)
})
test('42 · presupuesto agotado o demasiados estados excluyen la promoción',()=>{
 for(const presupuesto of [0,1,3]){
  let contador=0
  const r=inducir42(ajuste(),x=>{contador++;return f(x)},{...rapido,presupuesto})
  assert.equal(r.estado,'limite');assert.equal(r.tabla,null)
  assert.equal(r.consultas,presupuesto);assert.equal(contador,presupuesto)
 }
 const g=x=>x.reduce((s,t)=>(s*2+t)%37,0)
 const r=inducir42(ajuste(g),g,rapido)
 assert.equal(r.estado,'limite');assert.equal(r.tabla,null)
 assert.match(r.motivo,/estados/)
})
test('42 · reserva de Flow amplía las comprobaciones sin cambiar la respuesta ni superar el máximo',()=>{
 const config={...rapido,sondas:8}
 const a=inducir42(ajuste(),f,{...config,flow:{combinar:true,refuerzo:false,capacidad:6}})
 assert.deepEqual(a,inducir42(ajuste(),f,config))
 const b=inducir42(ajuste(),f,{...config,flow:{combinar:true,refuerzo:true,capacidad:6}})
 assert.equal(a.flow,false);assert.equal(b.flow,true)
 assert.ok(b.sondas>a.sondas&&b.consultas<=config.presupuesto)
 assert.equal(distinguir42(a.tabla,b.tabla),null)
})
test('42 · agotamiento de todas las consultas unarias y generalización posterior',()=>{
 const g=x=>x.length%3,xs=Array.from({length:6},(_,i)=>Array(i+1).fill(-7))
 const r=inducir42(xs.map(x=>[x,g(x)]),g,{...rapido,sondas:144})
 assert.equal(r.estado,'propuesta');assert.equal(r.consultas,26)
 assert.equal(evaluar42(r.tabla,Array(4096).fill(-7)),1)
})
test('42 · una contradicción detiene el sondeo, una repetición no cuenta y una constante no basta',()=>{
 const datos=ajuste()
 const r=inducir42([...datos,[datos[0][0],55]],()=>assert.fail('No debe pedir otra medida.'))
 assert.equal(r.estado,'contradiccion');assert.equal(r.consultas,0);assert.equal(r.tabla,null)
 assert.throws(()=>inducir42([...datos,datos[0]],f),/repetida/)
 const c=inducir42(ajuste(()=>1),()=>1,rapido)
 assert.equal(c.estado,'insuficiente');assert.equal(c.tabla,null)
})
test('42 · límites de ajuste, respuestas, presupuesto y dimensiones',()=>{
 const datos=ajuste()
 for(const malos of [null,datos.slice(0,5),Array(6),Array(3073),[...datos,null],
  [...datos,[[1],1e9+1]],[...datos,[Array(33).fill(0),0]],[...datos,[[1000001],3]],
  Array.from({length:13},(_,i)=>[[i],i])])assert.throws(()=>inducir42(malos,f,rapido))
 for(const conf of [{presupuesto:-1},{presupuesto:3001},{presupuesto:1.2},{sondas:7},{sondas:1025},{sondas:Infinity}])
  assert.throws(()=>inducir42(datos,f,{...rapido,...conf}))
 for(const v of [true,1.3,-1e9-1,NaN,[],{}])assert.throws(()=>inducir42(datos,()=>v,rapido))
})
test('42 · un atajo compatible con todo el ajuste se refuta con una medición nueva',()=>{
 const casos=[[0],[1],[0,0],[1,0],[0,1],[1,1],[1,0,0],[0,1,1]]
 const g=x=>x.length<4?x.at(-1):1-x.at(-1)
 const r=inducir42(casos.map(x=>[x,g(x)]),g,{presupuesto:512,sondas:40,adaptar:false,comparar:true})
 assert.equal(r.estado,'propuesta')
 assert.ok(r.baseInicial>0&&r.baseCompatible===0)
 assert.ok(r.refutacionBase)
 const [x,y]=r.refutacionBase
 assert.equal(g(x),y)
 assert.notEqual(x.at(-1),y)
 assert.equal(r.novedad,true)
 for(let n=1;n<=100;n++){
  const z=Array.from({length:n},(_,k)=>k%2)
  assert.equal(evaluar42(r.tabla,z),g(z))
 }
})
test('42 · se solicita la traza solo con true tanto en el motor como en la exportación',()=>{
 const fn=exportada(referencia),x=[1,0,1,1]
 for(const bandera of [1,'false',{},null,0,false,undefined]){
  assert.equal(evaluar42(referencia,x,bandera),f(x))
  assert.equal(fn(x,bandera),f(x))
 }
 assert.deepEqual(Array.from(fn(x,true)),evaluar42(referencia,x,true))
})
test('42 · Flow sin capacidad declarada adopta el mínimo de seis y conserva el sondeo',()=>{
 const opciones={...rapido,flow:{combinar:true,refuerzo:true}}
 const r=inducir42(ajuste(),f,opciones)
 const s=inducir42(ajuste(),f,{...opciones,flow:{combinar:true,refuerzo:true,capacidad:6}})
 assert.equal(r.estado,'propuesta')
 assert.equal(r.sondas,s.sondas)
 assert.equal(r.consultas,s.consultas)
 assert.equal(distinguir42(r.tabla,s.tabla),null)
})
test('42 · si las primeras 24 salidas son constantes, una regla conocida no se vuelve novedosa por reordenar los ejemplos',()=>{
 const g=x=>x.at(-1)
 const xs=Array.from({length:24},(_,i)=>[...i.toString(2).split('').map(Number),0]).concat([[1],[1,1]])
 const datos=xs.map(x=>[x,g(x)])
 for(const ajuste of [datos,datos.slice().reverse()]){
  const r=inducir42(ajuste,g,{...rapido,comparar:true})
  assert.equal(r.estado,'propuesta');assert.equal(r.novedad,false)
  assert.ok(r.baseCompatible>0)
  assert.equal(evaluar42(r.tabla,[1,0,1]),1)
 }
})
test('42 · reconoce una regla previa si la primera variación llega por una consulta',()=>{
 const g=x=>x.at(-1)
 const datos=Array.from({length:6},(_,i)=>[[...i.toString(2).split('').map(Number),0],0])
 const r=inducir42(datos,g,{...rapido,comparar:true})
 assert.equal(r.estado,'propuesta')
 assert.ok(r.observaciones.some(([,y])=>y===1))
 assert.equal(r.novedad,false);assert.ok(r.baseCompatible>0)
})
