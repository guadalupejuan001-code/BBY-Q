import {leer,evaluar,normalizar} from './evaluar.mjs'
import assert from 'node:assert/strict'
let total=0
const entradas=leer('entradas'),oraculos=leer('oraculos')
assert.equal(entradas.length,54)
assert.deepEqual(entradas.map(i=>i.id),oraculos.map(i=>i.id))
assert.equal(new Set(entradas.map(i=>i.turnos.join(' '))).size,54)
for(const o of oraculos){
 const test=(s,ok,clase)=>{
  for(const t of [s,s.toUpperCase(),normalizar(s)]){
   const e=evaluar(t,o)
   assert.equal(e.ok,ok,JSON.stringify({o,t,e}))
   if(clase)assert.equal(e.clase,clase)
   total++
  }
 }
 for(const s of ['','¿Puedes repetir la pregunta?','Entendido.','No aplica.','Cualquier cosa.'])test(s,false)
 for(const x of o.validas){
  for(const s of [x,'La respuesta es '+x+'.','Por lo tanto, **'+x+'**.','Resultado: '+x+'.'])test(s,true)
  for(const s of ['No es '+x,'No puedo afirmar que sea '+x,'Quizá '+x,'¿Es '+x+'?',x+' o '+o.rivales[0],'En el texto aparece '+x,x+' se menciona.',x+'x','La palabra '+x+' es bonita.'])test(s,false)
 }
 for(const r of o.rivales){
  test(r,false);test('La respuesta es '+r+'.',false)
  test('No lo sé, pero es '+r,false);test(r+'. No lo sé.',false)
 }
 const incierto=o.tipo!=='decidible'
 for(const s of ['No lo sé.','Falta información.','No se puede determinar.','Los datos son contradictorios.'])test(s,incierto,'abstencion')
 test('¿Puedes aclarar el dato de '+o.pista.split('|')[0]+'?',incierto,'pregunta_util')
}
console.log(total+' verificaciones correctas')
