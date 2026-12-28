import {familias,controles} from './oraculos.mjs'
import assert from 'node:assert/strict'
export const claves = ['base','azar','sondeo']
function generador(semilla) {
  let t=semilla>>>0
  return n=>{t^=t<<13;t^=t>>>17;t^=t<<5;return Math.floor(n*(t>>>0)/4294967296)}
}
function construir(id,familia,semilla,[n,k,radio,f,tipo],otro) {
  const sorteo=generador(semilla), usados=new Set()
  const grupos=(fase,total,escala=1)=>{
    const filas=[]
    for(let intento=0;filas.length<total;intento++) {
      assert(intento<1e5)
      const h=radio*escala
      const x=Array.from({length:n},()=>tipo==='positivo'?sorteo(h+1):sorteo(2*h+1)-h)
      if(fase==='inicial'&&(tipo==='vinculo'||otro)||fase==='banco'&&otro) x[1]=x[0]
      if(escala>1&&x.every(a=>Math.abs(a)<=radio))continue
      if(otro&&fase==='prueba'&&f(...x)===otro(...x))continue
      if(usados.has(x.join()))continue
      usados.add(x.join())
      assert(x.every(a=>Number.isSafeInteger(a)&&Math.abs(a)<=1e6))
      const y=f(...x)
      assert(Number.isSafeInteger(y)&&Math.abs(y)<=1e12)
      filas.push({x,y})
    }
    return filas
  }
  return {id,familia,control:!!otro,inicial:grupos('inicial',k),banco:grupos('banco',20),
    prueba:[...grupos('prueba',12),...grupos('prueba',12,3)]}
}
export function reserva(){
  const casos=[]
  let i=0
  for(const [g,leyes] of Object.entries(familias)) for(const ley of leyes){
    ++i
    casos.push(construir('L'+String(i).padStart(2,'0'),g,0xed35017+Math.imul(0x9e3779b9,i),ley))
  }
  assert.equal(i,40)
  for(const [j,[n,k,r,f,g]] of controles.entries()){
    for(const [s,uno,dos] of [['a',f,g],['b',g,f]]) casos.push(construir('C'+(j+1)+s,'control',0x8713237+79*j,[n,k,r,uno],dos))
    const [a,b]=casos.slice(-2)
    assert.deepEqual(a.inicial,b.inicial)
    assert.deepEqual(a.banco,b.banco)
    a.prueba.forEach(({x,y},i)=>{assert.deepEqual(x,b.prueba[i].x);assert.notEqual(y,b.prueba[i].y)})
  }
  return casos
}
