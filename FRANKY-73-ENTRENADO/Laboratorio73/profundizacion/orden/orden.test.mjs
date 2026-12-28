import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ordenContexto73} from '../../../codigo37/app/ordenContexto73.mjs'
const resolver=(textos,q)=>ordenContexto73(q,textos.map((s,i)=>({s,i:i+1,j:1})))
test('La dirección declarada invierte el orden de la enumeración',()=>{
 for(const [dir,valor] of [['izquierda a derecha','Lima'],['derecha a izquierda','Roma']]){
  const r=resolver(['De '+dir+' se ven Roma, París y Lima'],'¿Cuál está a la derecha de París?')
  assert.equal(r.valor,valor)
 }
})
test('Un empate topológico no autoriza elegir por orden de mención',()=>{
 const datos=['Eloy llega antes que Sofía','Eloy llega antes que Luisa','Sofía llega antes que Diego','Luisa llega antes que Diego']
 for(const orden of [datos,[...datos].reverse()]){
  assert.equal(resolver(orden,'¿Quién llegó primero?').valor,'Eloy')
  assert.equal(resolver(orden,'¿Quién llegó en segundo lugar?').valor,null)
  assert.equal(resolver(orden,'¿Quién llegó en último lugar?').valor,'Diego')
 }
 assert.equal(resolver([...datos,'Diego llega antes que Eloy'],'¿Quién llegó primero?').estado,'contradiccion')
})
test('Una cadena circular permite retroceder y avanzar sin memorizar nombres',()=>{
 const inicio=['La insignia pasa de Nila a Poro, de Poro a Jemi y de Jemi a Nila','Hoy le toca a Nila']
 for(const [marca,y] of [['ayer','Jemi'],['pasado mañana','Jemi'],['anteayer','Poro'],['mañana','Poro']])
  assert.equal(resolver(inicio,'¿Quién tiene la insignia '+marca+'?').valor,y)
})
test('La posición corresponde al orden enunciado y admite un intercambio',()=>{
 const fs=['El orden es sauce, pino y cedro','Se intercambian el cedro y el sauce']
 assert.equal(resolver(fs,'¿Cuál es el primero?').valor,'cedro')
 assert.equal(resolver(fs,'¿Cuál ocupa el cuarto lugar?').valor,null)
})
test('Se aplican en orden las transiciones de dos eventos distintos',()=>{
 const bases=['La sirena mueve Sama a Tomi, Tomi a Cira o Cira a Sama','La luz lo devuelve a Tomi','Al inicio está en Sama']
 const q='¿En qué estado queda al final?'
 assert.equal(resolver([...bases,'Sonó la sirena y después la luz'],q).valor,'Tomi')
 assert.equal(resolver([...bases,'Apareció la luz y luego la sirena'],q).valor,'Cira')
 assert.equal(resolver([...bases,'Apareció la luz y sonó la sirena dos veces','Se perdió el orden'],q).valor,null)
})
test('Una relación con dos sucesores no es una cadena determinista',()=>{
 const r=resolver(['El relevo pasa de Roma a Cádiz y de Roma a Bilbao','Hoy se está en Roma'],'¿Dónde será mañana?')
 assert.equal(r?.valor??null,null)
})
