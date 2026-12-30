import {test} from 'node:test'
import assert from 'node:assert/strict'
import {oraculo,diferencia} from './oraculo.mjs'
import {analogiaRed73} from '../../../codigo37/app/analogiaRed73.mjs'

const estrella={origen:[['a','p','b'],['a','p','c']],destino:[['z','q','y'],['z','q','x']],foco:'b'}
test('Las simetrías sólo cuentan una vez por destino del foco',()=>{
 const centro={...estrella,foco:'a'}
 const r=oraculo(centro)
 assert.equal(r.ensayos,6)
 assert.equal(r.biyecciones,2)
 assert.deepEqual(r.candidatos,['z'])
 assert.equal(diferencia(centro,r,analogiaRed73(centro)),null)
 const falso=analogiaRed73(centro)
 falso.testigo.entidades[1][1]='z'
 assert.equal(diferencia(centro,r,falso),'testigo')
})
test('El comparador exige todas las imágenes y rechaza repeticiones',()=>{
 const r=oraculo(estrella),real=analogiaRed73(estrella)
 assert.deepEqual(r.candidatos,['x','y'])
 assert.equal(diferencia(estrella,r,real),null)
 for(const candidatos of [['x'],['x','x','y'],['y','z']])
  assert.equal(diferencia(estrella,r,{...real,candidatos}),'candidatos')
})
test('Los roles y las entidades pueden intercambiarse de forma independiente',()=>{
 const caso={origen:[['a','a','a'],['b','b','b']],destino:[['u','v','u'],['v','u','v']],foco:'a'}
 const r=oraculo(caso)
 assert.equal(r.ensayos,4)
 assert.equal(r.biyecciones,2)
 assert.deepEqual(r.candidatos,['u','v'])
 assert.equal(diferencia(caso,r,analogiaRed73(caso)),null)
})
test('Igual número de nodos, roles y flechas no garantiza compatibilidad',()=>{
 const caso={...estrella,destino:[['z','q','y'],['x','q','z']]}
 const r=oraculo(caso)
 assert.equal(r.ensayos,6)
 assert.equal(r.biyecciones,0)
 assert.equal(r.estado,'incompatible')
 assert.equal(diferencia(caso,r,analogiaRed73(caso)),null)
})
test('Un cruce conserva los grados pero rompe las multiplicidades de pares',()=>{
 const origen=Array.from({length:7},(_,i)=>['este','oeste','norte','sur'].map(r=>['a'+i,r,'a'+((i+1)%7)])).flat()
 const destino=origen.map(([x,r,y])=>[x+'z',r+'z',y+'z'])
 const fin=destino[0][2]
 destino[0][2]=destino[12][2]
 destino[12][2]=fin
 const caso={origen,destino,foco:'a5'}
 const r=oraculo(caso)
 assert.equal(r.ensayos,120960)
 assert.equal(r.estado,'incompatible')
 assert.equal(diferencia(caso,r,analogiaRed73(caso)),null)
})
