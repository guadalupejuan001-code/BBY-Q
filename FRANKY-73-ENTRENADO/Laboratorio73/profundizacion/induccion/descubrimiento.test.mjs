import test from 'node:test'
import assert from 'node:assert/strict'
import {crearAprendiz73} from '../../../codigo37/app/aprendiz73.mjs'
import {resolver73,reconstruir73} from '../../../codigo37/app/biblioteca73.mjs'
import {inducir73,inferir73,ejecutar73,sondear73} from '../../../codigo37/app/programas73.mjs'
import {plan72} from '../../../codigo37/app/planes72.mjs'

test('Una ley con sesgo se conserva en el perfil y se puede refutar y corregir',()=>{
 const p={},a=crearAprendiz73(p,()=>{})
 const xs=[-8,-7,-2,0,4,6,9,15],tabla=b=>JSON.stringify(xs.map(x=>[x,x+b]))
 const consulta=()=>resolver73(JSON.parse(JSON.stringify(p)),'salto',[38])
 a.turno('/ejemplos73 salto '+tabla(13))
 assert.equal(consulta().valor,51)
 a.turno('/control73 salto [[1,15],[-3,11],[8,22]]')
 assert.equal(consulta().estado,'refutada')
 a.turno('/rectifica73 salto '+tabla(14))
 assert.equal(consulta().valor,52)
 assert.equal(consulta().evidencia.validada,true)
 assert.deepEqual(p.memoria73.tareas[0].ajuste,JSON.parse(tabla(14)))
 assert.equal(plan72(p,null,{datos:{u:61},pasos:[{id:'@salto',usa:['u'],da:'z'}],meta:'z'}).valor,75)
})

test('La transferencia permuta índices, conserva literales y recorre las dos ramas',()=>{
 const f=x=>x<0?3*x+5:8-4*x,filas=xs=>xs.map(x=>[x,f(x)])
 const t={nombre:'fuente',ajuste:filas([-7,-6,-3,-1,0,3,7,9,10]),control:filas([-11,2,5])}
 const u={nombre:'hija',ajuste:[[5,2],[3,-4],[-7,6],[2,0]].map(([x,y])=>[x,y,x*f(y)]),control:[]}
 const p={memoria73:{tareas:[t,u]}}
 const ver=x=>resolver73(p,'hija',[11,x])
 assert.equal(reconstruir73(p.memoria73)[0].programa[0],'si')
 assert.deepEqual(ver(-13).evidencia.origenes,['fuente'])
 for(const x of [-13,17])assert.equal(ver(x).valor,11*f(x))
 t.control[0][1]++
 assert.equal(ver(-13).valor,null)
})

test('Las entradas correlacionadas dejan alternativas y dirigen el sondeo',()=>{
 const datos=[-8,-4,6,11,13].map(x=>[x,x,9*x-41]),m=inducir73(datos)
 assert.equal(m.reglas.length,2)
 assert.equal(inferir73(m,[4,3]).estado,'ambiguo')
 assert.deepEqual(sondear73(m,[[4,3],[40,40]]).x,[4,3])
 const nuevo=inducir73([...datos,[4,3,-14]])
 assert.equal(inferir73(nuevo,[1,10]).valor,49)
 assert.equal(inducir73([...datos,[-8,-8,2]]).estado,'contradiccion')
})

test('Rango completo con escalas grandes, polinomios, divisiones, bits y umbrales',()=>{
 const filas=Array.from({length:25},(_,i)=>[i-12,(17*i+7)%29-13,(i*i+9)%17-8,(i**3+9)%23-12])
 const comparar=(f,xs,consulta)=>{
  const datos=xs.map(x=>[...x,f(...x)])
  const m=inducir73(datos),r=inferir73(m,consulta)
  assert.equal(r.valor,f(...consulta),JSON.stringify(m.reglas))
  assert.ok(r.confianza<=.25)
  assert.ok(m.revisadas<=24000)
  assert.equal(inferir73(inducir73(datos.toReversed()),consulta).valor,r.valor)
 }
 comparar((a,b,c,d)=>7*b+4*d-17*a+41*c-318,filas.map(x=>x.map(v=>v*40001)),[4,11,17,3])
 comparar((a,b,c,d)=>-3*a*b+2*d+c-19,filas,[7,3,1,2])
 comparar((a,b,c,d)=>(a^d)|(b&c),filas,[83,-3,2,511])
 const una=filas.map(([x])=>[x])
 comparar(x=>Math.floor(x/4)+((x%3+3)%3),una,[-711])
 comparar(x=>x<5?9*x-1:3-x,una,[56])
})

test('Un empate no resuelto en el corte y los desbordamientos se abstienen',()=>{
 const datos=[-7,-5,-3,2,3,6,9,11,12].map(x=>[x,x<=0?6*x+2:17-x])
 assert.equal(inferir73(inducir73(datos),[0]).valor,null)
 assert.equal(ejecutar73(['xor',['cuadrado',0],1],[100000,8]),null)
 assert.equal(ejecutar73(['producto',['cuadrado',0],['constante',9]],[1000000]),null)
 assert.equal(ejecutar73(['si',['inferior',0,1],0,['cociente',1,0]],[0,5]),0)
})
