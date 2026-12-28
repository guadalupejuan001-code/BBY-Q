import test from 'node:test'
import assert from 'node:assert/strict'
import {vinculosRelato73} from '../../../codigo37/app/vinculosRelato73.mjs'
const resolver=(q,...ss)=>vinculosRelato73(q,ss.map((s,i)=>({i:i+1,j:1,s})))
test('Recorre de dentro hacia fuera sin tomar por respuesta un sujeto intermedio',()=>{
 const q='¿Quién es la tutora de la inventora del reloj Ler?'
 const a='La inventora del reloj Ler es Elsa',b='La tutora de Elsa es Ana'
 for(const par of [[a,b],[b,a]]){
  const r=resolver(q,...par,'La tutora de Mir es Carmen')
  assert.equal(r.valor,'Ana')
  assert.equal(r.evidencia.length,2)
 }
 assert.equal(resolver(q,a,b,'La tutora de Elsa es Julia').estado,'contradiccion')
 assert.equal(resolver(q,a,'La tutora de Julia es Alba').valor,null)
})
test('La ubicación lleva la etiqueta pedida y cita los tres enlaces',()=>{
 const q='¿En qué edificio está la caja?'
 const r=resolver(q,'La caja está en el armario Moss','El armario Moss está en la oficina B','La oficina B está en el edificio Cáucaso')
 assert.equal(r.valor,'Cáucaso')
 assert.equal(r.evidencia.length,3)
})
test('Una cadena de ubicaciones circular no deriva un edificio',()=>{
 assert.equal(resolver('¿En qué edificio está Pina?','Pina está en Cora','Cora está en Pina')?.valor??null,null)
})
test('No se mezclan cadenas por compartir un nombre de pila',()=>{
 const q='¿Cómo se llama la tutora de la dueña de la finca?'
 const r=resolver(q,'La dueña de la finca es Ada','La tutora de Ada Ruiz es Emma','La tutora de Ada Cruz es Elena')
 assert.equal(r?.valor??null,null)
})
