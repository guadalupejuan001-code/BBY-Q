// Pruebas de las primitivas nuevas. Las tres o más demostraciones son
// necesarias para activar el segundo lenguaje de hipótesis.
import test from 'node:test'
import assert from 'node:assert/strict'
import {aplicarOperador73} from '../../../codigo37/app/abstraerOperador73.mjs'
import {inducirRed73,indexarRed73,predecirRed73,claveRed73} from '../../../codigo37/app/inducirRed73.mjs'
import {transferirRed73} from '../../../codigo37/app/analogiaRed73.mjs'
function ejemplo(i,grados){
 const hechos=[]
 const entrada='p'+i
 for(const [j,n] of grados.entries()){
  const sujeto='q'+i+j
  hechos.push([entrada,'ofrece',sujeto])
  for(let k=0;k<n;k++)hechos.push([sujeto,'usa','n'+k])
 }
 return {hechos,entrada,salida:'q'+i+grados.indexOf(Math.max(...grados))}
}
test('Descubrir una selección por magnitud y no por orden, admitir empate y trasladarla',()=>{
 const m=inducirRed73([[1,4,2],[2,1,3],[4,0,1],[2,6,3],[3,2,1]].map((x,i)=>ejemplo(i,x)))
 assert.equal(m.ampliada,true)
 assert.equal(claveRed73(m),null)
 const {salida,...consulta}=ejemplo(7,[2,5,1])
 consulta.hechos.reverse()
 const r=predecirRed73(m,consulta)
 assert.equal(r.valor,salida)
 assert.ok(r.evidencia[0].length>=3)
 const {hechos,entrada}=ejemplo(9,[4,4,2])
 assert.equal(predecirRed73(m,{hechos,entrada}).valor,null)
 const puente={origen:[['R','ofrece','S'],['S','usa','T']],destino:[['Z','ata','A'],['A','vive','M']]}
 const otra={entrada:consulta.entrada,hechos:consulta.hechos.map(([a,r,b])=>[a,r==='ofrece'?'ata':'vive',b])}
 assert.equal(transferirRed73(m,{...puente,consulta:otra}).valor,salida)
})
test('Una capa de ruta mínima admite convergencia y no privilegia una rama',()=>{
 const g=indexarRed73({entrada:['x','z'],hechos:[['x','r','p'],['x','r','q'],['q','r','s'],['p','r','s'],['s','r','z'],['z','r','q']]})
 const f=modo=>aplicarOperador73(g,{origen:0,operador:'trayecto',modo,pasos:[{rol:'r',inverso:false}]})
 assert.equal(f('primero'),(1<<g.idx.get('p'))|(1<<g.idx.get('q')))
 assert.equal(f('ultimo'),1<<g.idx.get('s'))
 assert.equal(f('mitad'),0)
})
test('Encontrar una composición larga en ambas direcciones sin constantes de entidad',()=>{
 function caso(k,n){
  const hechos=Array.from({length:n},(_,i)=>['L'+i+k,'va','L'+(i+1)+k])
  return {hechos,entrada:'L0'+k,salida:'L8'+k}
 }
 const m=inducirRed73([caso('A',9),caso('B',12),caso('C',10),caso('D',14)])
 const {salida,...q}=caso('J',15)
 assert.equal(predecirRed73(m,q).valor,salida)
 assert.equal(m.coste,8)
 assert.equal(m.programas.length,1)
})
