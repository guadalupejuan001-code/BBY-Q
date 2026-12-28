// Regresiones de desarrollo. Los casos y las familias son públicos.
// No contabilizar en la evaluación inédita ni en cifras de inteligencia.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {
  inducir72,predecir72,actualizar72,transferir72,componer72,sugerir72,investigar72
} from '../codigo37/app/induccion72.mjs'

const rango=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i)
const medir=(xs,f)=>xs.map(x=>[x,f(x)])
const aprender=(xs,f)=>inducir72(medir(xs,f))
const valor=(m,x)=>predecir72(m,x).valor

test('ajusta parámetros racionales y conserva enteros exactos con coeficientes grandes',()=>{
  const f=x=>x*(x-1)/2+41*x-217
  const a=aprender([1,4,5,7],f)
  assert.equal(valor(a,53),f(53))
  const g=x=>999_999_999*(x-999_996)**2-499_000
  const b=aprender(rango(999_992,999_998),g)
  assert.equal(valor(b,1_000_000),g(1_000_000))
  assert.equal(valor(b,-1_000_000),null)
  assert.ok(b.reglas[0].p.some(n=>typeof n==='string'))
  const r=aprender([0,2,4,6],x=>3*x/2+5)
  assert.equal(valor(r,3),null)
})

test('los motores históricos siguen disponibles y aportan familias adicionales',()=>{
  const casos=[
    [x=>2*x**3-7*x+3,rango(-4,4),9],
    [x=>-4*3**x,rango(0,6),9],
    [x=>96/x,[1,2,3,4,6,8],12]
  ]
  for(const [f,xs,t] of casos){
    const m=aprender(xs,f)
    assert.ok(m.reglas.some(r=>r.antigua))
    assert.equal(valor(m,t),f(t))
  }
})

test('las muestras repetidas y permutadas cuentan una vez',()=>{
  const datos=medir([7,1,14,8,4],x=>17*x+48)
  const m=inducir72(datos)
  assert.deepEqual(inducir72([...datos.reverse(),...datos]),m)
  assert.equal(actualizar72(m,...datos[1]),m)
  assert.ok(Object.isFrozen(m.datos[0]))
  assert.equal(predecir72(m,7).estado,'conocido')
  assert.equal(predecir72(m,3).estado,'hipotesis')
  assert.equal(m.reglas[0].soporte,5)
})

test('diferencia una corrección explícita de datos contradictorios',()=>{
  const m=aprender([1,2,3,4,5],x=>x-21)
  const u=actualizar72(m,2,18)
  assert.deepEqual(u.contradicciones,[2])
  assert.equal(predecir72(u,2).estado,'contradiccion')
  assert.equal(valor(u,7),null)
  assert.equal(valor(u,4),-17)
  const revisado=actualizar72(u,2,-19,{corregir:true})
  assert.deepEqual(revisado,m)
  assert.equal(valor(revisado,7),-14)
  assert.equal(u.datos.length,6)
})

test('una muestra insuficiente no valida una continuación arbitraria',()=>{
  for(const datos of [[],[[1,12]],[[1,12],[2,19]]]){
    const m=inducir72(datos)
    assert.equal(m.estado,'insuficiente')
    assert.equal(valor(m,3),null)
    assert.ok(predecir72(m,3).pregunta)
  }
  const m=inducir72([[-1,1],[0,0],[1,1]])
  const respuesta=predecir72(m,2)
  assert.equal(respuesta.estado,'ambiguo')
  assert.equal(respuesta.valor,null)
  assert.deepEqual(respuesta.evidencia.map(e=>e.pronostico).sort(),[2,4])
  assert.match(respuesta.pregunta,/x = -2\?/)
  assert.equal(valor(actualizar72(m,-2,4),2),4)
  assert.equal(valor(actualizar72(m,-2,2),2),2)
  const s=aprender([-2,-1,1,2],x=>x**2)
  assert.equal(predecir72(s,3).estado,'ambiguo')
})

test('separación de hipótesis con pocos puntos, control de fase y salida fuera del rango',()=>{
  const s=aprender([-2,-1,1,2],x=>x**2)
  assert.equal(sugerir72(s,[-2,0,1]),0)
  assert.equal(sugerir72(s,[-2,-1,1]),null)
  const a=aprender([0,2,4,6],x=>x+33)
  assert.equal(sugerir72(a,[8,5,24]),5)
  assert.ok(predecir72(a,3).confianza<=0.55)
  const lejos=predecir72(a,104)
  assert.ok(lejos.confianza<0.5)
  assert.notEqual(lejos.pregunta,null)
  assert.doesNotMatch(lejos.pregunta,/104/)
})

test('aprende una transformación diferente en cada fase e incluye entradas negativas',()=>{
  const f=x=>x%2?x*x+23:19*x-27
  const m=aprender(rango(-5,6),f)
  assert.equal(valor(m,-21),f(-21))
  assert.equal(valor(m,-14),f(-14))
  const g=x=>37*((x%5+5)%5)-83
  const b=aprender(rango(-4,6),g)
  assert.equal(valor(b,-23),g(-23))
})

test('conserva una anomalía interior y la separa del pronóstico regular',()=>{
  const f=x=>54*x+71
  const dato=x=>f(x)+(x===-4?17:0)
  const m=aprender(rango(-9,4),dato)
  assert.deepEqual(m.anomalias,[-4])
  assert.equal(valor(m,-4),dato(-4))
  assert.ok(predecir72(m,-4).pregunta)
  assert.equal(valor(m,10),f(10))
  assert.deepEqual(actualizar72(m,-4,f(-4),{corregir:true}).anomalias,[])
  const sin=aprender(rango(-9,4),f)
  assert.deepEqual(sin.anomalias,[])
})

test('revisa una discontinuidad y mantiene incertidumbre entre las dos ramas',()=>{
  const f=x=>2*x+15+(x>5?125:0)
  const antes=aprender(rango(0,4),f)
  const roto=actualizar72(antes,7,f(7))
  assert.equal(valor(roto,10),null)
  assert.ok(predecir72(roto,10).pregunta)
  const luego=actualizar72(actualizar72(roto,9,f(9)),10,f(10))
  assert.equal(valor(luego,13),f(13))
  assert.equal(valor(luego,-9),f(-9))
  assert.equal(valor(luego,6),null)
  assert.match(predecir72(luego,6).pregunta,/x = 5\?/)
  const resuelto=actualizar72(actualizar72(luego,5,f(5)),6,f(6))
  assert.equal(valor(resuelto,8),f(8))
})

test('una fase minoritaria puede parecer una excepción aislada',()=>{
  const m=aprender([0,2,4,5,6,8,10],x=>x%2?77:x+13)
  assert.equal(predecir72(m,9).estado,'ambiguo')
  assert.equal(valor(m,14),27)
})

test('transferencia con dos anclas para ajuste y otra de control, con ablación local',()=>{
  const a=x=>7*x*x-12*x+19
  const b=x=>-5*a(x)+73
  const origen=aprender(rango(-5,5),a)
  const anclas=medir([2,4,7],b)
  const local=inducir72(anclas)
  assert.equal(valor(local,11),null)
  const t=transferir72(origen,anclas)
  assert.equal(t.transferencia,'validada')
  assert.deepEqual(t.controles,[anclas[2]])
  assert.equal(valor(t,11),b(11))
  assert.equal(transferir72(origen,anclas.slice(0,2)).transferencia,'insuficiente')
  const cambio=actualizar72(t,8,b(8)+1)
  assert.equal(cambio.transferencia,'refutada')
  assert.ok(cambio.reglas.every(r=>r.tipo!=='transferida'))
  const corregido=actualizar72(cambio,8,b(8),{corregir:true})
  assert.equal(corregido.transferencia,'validada')
  assert.equal(valor(corregido,-7),b(-7))
})

test('si las anclas tienen una sola salida de origen busca otra clase de control',()=>{
  const origen=aprender(rango(0,10),x=>x%2?23:17)
  const parcial=transferir72(origen,[[0,8],[2,8],[4,8]])
  assert.equal(parcial.transferencia,'insuficiente')
  assert.equal(valor(parcial,3),null)
  assert.equal(sugerir72(parcial,[3,10]),3)
  const t=actualizar72(parcial,1,-8)
  assert.equal(t.transferencia,'validada')
  assert.equal(valor(t,3),-8)
  assert.deepEqual(t.controles,[[2,8],[4,8]])
})

test('la composición respeta el orden, los límites y las abstenciones',()=>{
  const a=aprender([0,1,2],x=>5*x-7)
  const b=aprender(rango(-3,3),x=>x*x+1)
  assert.equal(valor(componer72(a,b),4),170)
  assert.equal(valor(componer72(b,a),4),78)
  assert.equal(predecir72(componer72(a,b),4).evidencia.length,2)
  assert.equal(valor(componer72(a,b),1_000_000),null)
  assert.equal(valor(componer72(inducir72([]),b),6),null)
  let cadena=a
  for(let i=0;i<5;i++)cadena=componer72(cadena,a)
  assert.throws(()=>componer72(cadena,a),RangeError)
})

test('la investigación registra la predicción previa, la refutación y la adaptación',()=>{
  const f=x=>3*x+2+(x>14?21:0)
  const datos=medir([0,2,4,6,8],f)
  const consultadas=[]
  const r=investigar72(x=>{consultadas.push(x);return f(x)},
    {datos,candidatos:rango(10,20),presupuesto:10})
  assert.equal(r.estado,'presupuesto')
  assert.equal(new Set(consultadas).size,10)
  assert.ok(r.traza.some(t=>t.resultado==='refutacion'))
  assert.ok(r.traza.some(t=>t.resultado==='confirmacion'))
  assert.ok(r.traza.some(t=>t.resultado==='abstencion'))
  let m=inducir72(datos)
  for(const t of r.traza){
    assert.deepEqual(t.prediccion,predecir72(m,t.x))
    assert.equal(t.y,f(t.x))
    m=actualizar72(m,t.x,t.y)
  }
  assert.equal(valor(r.modelo,24),f(24))
})

test('se puede detener la investigación y reanudarla con datos anteriores',()=>{
  const f=x=>7*x-45
  const a=investigar72(f,{detener:({usadas})=>usadas===3})
  assert.equal(a.estado,'detenida')
  assert.equal(a.traza.length,3)
  const b=investigar72(f,{datos:a.modelo.datos,candidatos:[...a.traza.map(t=>t.x),17]})
  assert.equal(b.estado,'agotada')
  assert.equal(b.traza.length,1)
  assert.equal(b.traza[0].resultado,'confirmacion')
  assert.equal(investigar72(()=>assert.fail(),{presupuesto:0}).traza.length,0)
})

test('reaprende desde observaciones guardadas en otro proceso y descarta fórmulas alteradas',()=>{
  const a=x=>3*x*x-11
  const b=x=>9*a(x)+5
  const c=x=>2*x+5
  const t=transferir72(aprender(rango(-3,3),a),medir([0,3,4],b))
  const m=JSON.parse(JSON.stringify(componer72(t,aprender([1,3,4],c))))
  m.etapas[0].reglas[0].p=[0,0,5,1]
  m.etapas[0].reglas[0].formula='5'
  const modulo=new URL('../codigo37/app/induccion72.mjs',import.meta.url).href
  const fuente='import {predecir72} from '+JSON.stringify(modulo)+';'+
    'import {readFileSync} from "node:fs";'+
    'const m=JSON.parse(readFileSync(0,"utf8"));'+
    'console.log(JSON.stringify([-7,13,19].map(x=>predecir72(m,x).valor)))'
  const hijo=spawnSync(process.execPath,['--input-type=module','-e',fuente],
    {input:JSON.stringify(m),encoding:'utf8',timeout:10000})
  assert.equal(hijo.status,0,hijo.stderr)
  assert.deepEqual(JSON.parse(hijo.stdout),[-7,13,19].map(x=>c(b(x))))
})

test('asignación acotada y rechazo de filas, modelos y observaciones no válidos',()=>{
  for(const datos of [[[0,NaN]],[[1,1.5]],[[2,Infinity]],[[0,1e12+1]],[[1e6+1,0]],
    [[1]],[[1,'2']],new Array(2),Array(257).fill([0,0])]){
    assert.throws(()=>inducir72(datos))
  }
  let leido=false
  const fila=[1,2]
  Object.defineProperty(fila,1,{get(){leido=true;return 2}})
  assert.throws(()=>inducir72([fila]))
  assert.equal(leido,false)
  const m=inducir72([])
  assert.throws(()=>sugerir72(m,Array(2049).fill(0)),RangeError)
  assert.throws(()=>investigar72(()=>1,{presupuesto:257}),RangeError)
  assert.throws(()=>investigar72(()=>Promise.resolve(1)),RangeError)
  const bucle={datos:[]}
  bucle.origen=bucle
  assert.throws(()=>predecir72(bucle,9),TypeError)
})

test('extiende la interpolación cúbica a observaciones grandes sin perder precisión',()=>{
  const f=x=>145*x**3-31*x*x+764*x-2_000_000
  const m=aprender([-120,-27,4,38,59,109,311],f)
  assert.equal(valor(m,59),f(59))
  assert.equal(valor(m,1087),f(1087))
  assert.equal(valor(m,1_000_000),null)
  assert.ok(m.reglas.some(r=>r.cubica))
  const g=x=>x*(x-1)*(x-2)/6+50_000_000
  assert.equal(valor(aprender([10,35,95,105,106,115],g),-413),g(-413))
})

test('una fase repetida admite controles en otras posiciones del ciclo',()=>{
  const f=x=>-39*((x%7+7)%7)+26
  const m=aprender([-9,-2,5,6,7,8,9],f)
  assert.equal(valor(m,19),f(19))
  assert.equal(valor(m,-17),f(-17))
})

test('distingue una frontera de una fase si ambas estaban confundidas',()=>{
  const f=x=>9*x+14+(x>=0?100:0)
  const m=aprender([-9,-7,-3,2,4,8],f)
  assert.equal(predecir72(m,11).estado,'ambiguo')
  const x=sugerir72(m,[-5,6,13])
  assert.equal(x,13)
  assert.equal(valor(actualizar72(m,x,f(x)),11),f(11))
})

test('descubre reinicios de una rampa con fases muestreadas una sola vez',()=>{
  const f=x=>31*((x%7+7)%7)-15
  const m=aprender([-14,-12,-10,-4,-1,8,12],f)
  assert.equal(valor(m,27),f(27))
})
