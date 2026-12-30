import {test} from 'node:test'
import assert from 'node:assert/strict'
import {analogiaRed73,transferirRed73} from '../../../codigo37/app/analogiaRed73.mjs'

const indices=n=>Array.from({length:n},(_,i)=>i)
function ciclo(n,offset=0){
 return indices(n).map(i=>['a'+(i+offset),'r','a'+(offset+(i+1)%n)])
}
const bidireccional=hs=>hs.flatMap(([a,r,b])=>[[a,r,b],[b,r,a]])
// Las permutaciones del vocabulario y de los hechos son independientes.
const renombrar=x=>'v'+((13*Number(x.slice(1))+7)%31)
function traducir(hs){
 const filas=hs.map(([a,r,b])=>[renombrar(a),'nuevo'+r,renombrar(b)])
 return filas.filter((_,i)=>i%3===2).reverse().concat(filas.filter((_,i)=>i%3!==2))
}
test('Todas las rotaciones del anillo de 30, con y sin reflexiones',()=>{
 for(const origen of [ciclo(30),bidireccional(ciclo(30))]){
  const r=analogiaRed73({origen,destino:traducir(origen),foco:'a11'})
  assert.equal(r.estado,'ambiguo')
  assert.deepEqual(r.candidatos,indices(30).map(i=>renombrar('a'+i)).sort())
 }
})
test('Componentes regulares, dos intercambiables y una de otra longitud',()=>{
 const origen=[...ciclo(8),...ciclo(8,8),...ciclo(14,16)]
 const destino=traducir(origen)
 for(const [foco,ini,tam] of [['a0',0,16],['a19',16,14]]){
  const r=analogiaRed73({origen,destino,foco})
  assert.deepEqual(r.candidatos,indices(tam).map(i=>renombrar('a'+(ini+i))).sort())
 }
})
test('Prisma triangular y K3,3 son cúbicos, pero sólo el primero contiene triángulos',()=>{
 const puentes=indices(3).map(i=>['a'+i,'r','a'+(3+i)])
 const origen=bidireccional([...ciclo(3),...ciclo(3,3),...puentes])
 const destino=bidireccional(indices(3).flatMap(i=>indices(3).map(j=>['a'+i,'r','a'+(3+j)])))
 assert.equal(analogiaRed73({origen,destino,foco:'a1'}).estado,'incompatible')
})
test('La proyección a los roles no multiplica las traducciones por las rotaciones',()=>{
 const origen=ciclo(15).flatMap(([x,r,y])=>[[x,r,y],[y,'s',x]])
 const destino=traducir(origen)
 const modelo={aridad:1,programas:[[{origen:0,pasos:[{rol:'r',inverso:false}]}]]}
 const probar=y=>transferirRed73(modelo,{origen,destino,consulta:{
  entrada:'u',hechos:[['u','nuevor','v'],['u','nuevos',y]]
 }})
 const acuerdo=probar('v')
 assert.equal(acuerdo.valor,'v')
 assert.equal(acuerdo.traducciones,2)
 const disputa=probar('w')
 assert.equal(disputa.estado,'ambiguo')
 assert.deepEqual(disputa.candidatos.sort(),['v','w'])
})
test('Más de 128 traducciones no autorizan una respuesta parcial',()=>{
 const roles=indices(6).map(i=>'r'+i)
 const origen=roles.map(r=>['a0',r,'a1'])
 const modelo={aridad:1,programas:[[{origen:0,pasos:roles.map(rol=>({rol,inverso:false}))}]]}
 const consulta={entrada:'u',hechos:roles.map(r=>['u','nuevo'+r,'u'])}
 const r=transferirRed73(modelo,{origen,destino:traducir(origen),consulta})
 assert.equal(r.estado,'presupuesto')
 assert.equal(r.valor,null)
})
