import test from 'node:test'
import assert from 'node:assert/strict'
import {habitos57} from '../app/habitos57.mjs'
import {crear} from '../../Curso26/practicar.mjs'

function chat(){
 const modelo=crear(),p={dialogo23:[],asociaciones24:[]}
 let s={}
 function decir(q){
  const r=modelo.answer({q,state:s,memoria:p.dialogo23,archivo:p.asociaciones24})
  s=r.state
  return r.result.text
 }
 const turno=q=>habitos57(q,p,s,decir)??decir(q)
 return {turno,p}
}
test('57 · la ubicación habitual exige la misma actividad y objeto',()=>{
 const {turno,p}=chat()
 turno('Cada vez que salgo a patinar guardo mi casco en la alacena.')
 turno('Hoy lo dejé en otro sitio.')
 assert.match(turno('Cuando salgo a patinar, ¿dónde suelo guardar mi casco?'),/alacena/)
 assert.doesNotMatch(turno('Cuando salgo a patinar, ¿dónde suelo guardar mi radio?'),/alacena/)
 assert.deepEqual(p.asociaciones24,[])
 turno('Guarda mis asociaciones.')
 assert.equal(p.asociaciones24.length,1)
 turno('Olvida mis asociaciones.')
 assert.doesNotMatch(turno('Cuando salgo a patinar, ¿dónde suelo guardar mi casco?'),/alacena/)
})
test('57 · el horario cambia de día sin guardar automáticamente',()=>{
 const {turno,p}=chat()
 turno('Mi día fijo para ensayar teatro es el viernes.')
 turno('Ahora mi día fijo para ensayar teatro es el miércoles.')
 assert.equal(turno('¿Qué día ensayo teatro ahora?'),'miércoles.')
 assert.deepEqual(p.asociaciones24,[])
})
test('57 · olvidar el apodo conserva solo la preferencia separada',()=>{
 const {turno,p}=chat()
 turno('Recuerda que mi apodo es Luna y mi bebida favorita es el té.')
 assert.equal(p.dialogo23.length,2)
 turno('Olvida mi apodo. Lo de la bebida sí guárdalo.')
 assert.deepEqual(p.dialogo23.map(d=>d.v),['el té'])
 assert.match(turno('¿Qué apodo tienes guardado para mí?'),/ningún apodo/)
})
test('57 · sin aprendizaje al pausar ni al excluir el registro',()=>{
 for(const q of ['No guardes mi apodo.','No anotes que mi día fijo para nadar es el domingo.']){
  assert.equal(habitos57(q,{}, {},()=>assert.fail()),null)
 }
 assert.equal(habitos57('Mi día fijo para nadar es el domingo.',{topics:{paused:true}}, {},()=>assert.fail()),null)
})
