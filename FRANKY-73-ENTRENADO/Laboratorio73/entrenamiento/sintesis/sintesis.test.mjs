import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {inducir73,inferir73,ejecutar73,sondear73} from '../../../codigo37/app/programas73.mjs'
import {iniciarPesos73,aprenderPesos73,familias73,ordenar73} from '../../../codigo37/app/gramaticaSintesis73.mjs'
import {buscarSintesis73} from '../../../codigo37/app/modeloSintesis73.mjs'
import {investigar73} from '../../../codigo37/app/investigar73.mjs'
import {reconstruir73,resolver73} from '../../../codigo37/app/biblioteca73.mjs'

const entradas=[[3,2,5,4],[-2,6,-3,7],[9,-8,4,2],[2,5,-7,8],[-4,7,-1,3],
 [-5,-9,5,8],[1,5,3,-8],[-7,-3,-7,2],[7,1,-2,-9],[6,1,2,7]]
const observar=(ley,xs)=>xs.map(x=>[...x.slice(0,ley.length),ley(...x)])

test('El entrenamiento redistribuye exactamente un voto por ejercicio',()=>{
 const pesos=iniciarPesos73()
 const compatibles=familias73(3).filter(f=>f.raiz==='producto'&&f.izq==='cuadrado')
 assert.ok(compatibles.length>1)
 aprenderPesos73(pesos,compatibles)
 assert.ok(Math.abs(pesos.raiz.producto-1)<1e-10)
 assert.deepEqual(pesos.ramas.producto[0],pesos.ramas.producto[1])
 assert.equal(pesos.raiz.cociente,0)
 const distribuidos=JSON.parse(readFileSync(new URL('../../../codigo37/app/datos/sintesis73.json',import.meta.url)))
 assert.deepEqual(Object.keys(distribuidos),Object.keys(pesos))
 for(const [n,tope] of [[1,40],[2,512],[3,1152],[4,1152]]){
  const a=ordenar73(n,distribuidos,tope),b=ordenar73(n,null,tope)
  assert.equal(a.length,tope)
  assert.equal(b.length,tope)
  assert.notDeepEqual(a,b)
  assert.equal(new Set(a.map(p=>JSON.stringify(p))).size,tope)
 }
})

test('Reconstruye reglas de una a cuatro entradas sin aumentar la confianza',()=>{
 for(const ley of [a=>a*a+2*a,(a,b)=>a*a+b*b,(a,b,c)=>a*a+b*c,
  (a,b,c,d)=>(a+b)*(c-d),(a,b,c,d)=>a*b+c*d]){
  const filas=observar(ley,entradas)
  const ajuste=filas.slice(0,6),m=inducir73(ajuste)
  assert.equal(m.sintesis,'entrenado')
  assert.equal(m.reglas.length,1)
  assert.deepEqual(inducir73(ajuste.toReversed()).reglas,m.reglas)
  for(const f of filas.slice(6)){
   const p=inferir73(m,f.slice(0,-1))
   assert.equal(p.valor,f.at(-1))
   assert.equal(p.estado,'hipotesis')
   assert.ok(p.confianza<=.25)
  }
 }
})

test('Dos columnas correlacionadas exigen un experimento discriminante',()=>{
 const ley=(a,b,c,d)=>(a+c)*(b-d)
 const inicial=observar(ley,entradas.slice(0,4).map(([a,,c,d])=>[a,a,c,d]))
 const m=inducir73(inicial)
 assert.equal(m.sintesis,'entrenado')
 assert.equal(m.reglas.length,2)
 const candidatas=entradas.slice(0,-1)
 const s=sondear73(m,candidatas)
 assert.equal(s.opciones,2)
 assert.equal(inferir73(m,s.x).estado,'ambiguo')
 let llamadas=0
 const {modelo}=investigar73(inicial,candidatas,x=>{
  llamadas++
  assert.deepEqual(x,s.x)
  return ley(...x)
 },{limite:1})
 assert.equal(llamadas,1)
 assert.equal(modelo.reglas.length,1)
 assert.equal(inferir73(modelo,entradas.at(-1)).valor,ley(...entradas.at(-1)))
})

test('Sólo se transfiere una regla aprendida de fuente única y contrastada',()=>{
 const ley=(a,b,c,d)=>a*b+c*d
 const filas=observar(ley,entradas)
 const origen={nombre:'origen',ajuste:filas.slice(0,6),control:filas.slice(6,9)}
 const otras=entradas.slice(0,6).map(x=>x.map((u,i)=>u+2*i+3))
 const destino={nombre:'destino',ajuste:observar((a,b,c,d)=>-ley(a,b,c,d),otras),control:[]}
 const p={memoria73:{tareas:[origen,destino]}}
 const predecir=()=>resolver73(p,'destino',entradas.at(-1))
 assert.equal(reconstruir73(p.memoria73).length,1)
 assert.equal(predecir().valor,-ley(...entradas.at(-1)))
 assert.deepEqual(predecir().evidencia.origenes,['origen'])
 origen.control[0][4]++
 assert.equal(predecir().valor,null)
 origen.control[0][4]--
 assert.equal(predecir().valor,-ley(...entradas.at(-1)))
 p.memoria73.tareas.shift()
 assert.equal(predecir().valor,null)
})

test('Sin evidencia suficiente, fuera de dominio y sin presupuesto se abstiene',()=>{
 const datos=observar((a,b,c,d)=>a*b+c*d,entradas)
 assert.equal(inducir73(datos.slice(0,2)).sintesis,undefined)
 assert.equal(inducir73([...datos,[...entradas[0],777]]).estado,'contradiccion')
 const ruido=inducir73(entradas.map((x,i)=>[...x,800000000000-i]))
 assert.equal(ruido.estado,'sin ajuste')
 assert.equal(inferir73(ruido,[1,2,3,4]).valor,null)
 assert.equal(ejecutar73(['cociente',['suma',0,1],['resta',2,3]],[1,2,3,3]),null)
 assert.equal(ejecutar73(['producto',['producto',0,1],['producto',2,3]],Array(4).fill(1e6)),null)
 assert.equal(buscarSintesis73(4,()=>true,0).estado,'presupuesto')
})
