import {test} from 'node:test'
import assert from 'node:assert/strict'
import {referentes72} from '../codigo37/app/referentes72.mjs'
import {recursosRelato72 as api} from '../codigo37/app/relato72.mjs'

function relato(...textos){
 const filas=Object.freeze(textos.flatMap((s,i)=>s.split('.').filter(Boolean).map((s,j)=>Object.freeze({s:s.trim(),i:i+1,j:j+1}))))
 return pregunta=>{
  const q=Object.freeze(api.leer(pregunta).map(Object.freeze))
  const r=referentes72(filas,q,api)
  assert.deepEqual(referentes72(filas,q,api),r)
  if(r){
   assert.ok(r.evidencia.length)
   for(const e of r.evidencia)assert.ok(filas.some(f=>f.s===e.contenido&&f.i===e.turno&&f.j===e.clausula))
   if(r.estado==='ambiguo'){
    assert.equal(r.confianza,0)
    assert.equal(r.pregunta,r.texto)
    assert.equal(r.valor,null)
   }
  }
  return r
 }
}
test('El sujeto personal conserva nombre, domicilio y lugar de trabajo por separado',()=>{
 const p=relato('Soy Álvaro y mi hermana se llama Ana','Trabajo en Cádiz','Resido en Ávila')
 assert.equal(p('¿Cuál es mi nombre?').valor,'Álvaro')
 assert.equal(p('¿Cuál es el nombre de mi hermana?'),null)
 assert.equal(p('¿Dónde vivo?').valor,'Ávila')
 assert.equal(p('¿Dónde trabajo?').valor,'Cádiz')
 assert.match(relato('Mi hermana se llama Ana')('¿Cómo me llamo yo?').pregunta,/tu nombre/)
 assert.match(relato('Vivo en Almería','Ya no vivo en Almería')('¿Dónde vivo?').pregunta,/ciudad/)
 assert.equal(relato('Jara vive en Menorca','Elsa vive en Ibiza')('¿Dónde reside Jara?').valor,'Menorca')
})
test('Atributos con propietario, elipsis, cambio y alternativa sin identificar',()=>{
 for(const [a,b] of [['cobre','latón'],['latón','cobre']]){
  const p=relato('Helena tiene una taza de '+a+' y Vic tiene una de '+b)
  assert.equal(p('¿De qué material es la que tiene Vic?').valor,b)
  assert.equal(p('¿De qué material es la taza de Helena?').valor,a)
  assert.equal(p('¿De qué material es la taza de Tom?'),null)
  assert.equal(p('¿De qué material es la taza?').estado,'ambiguo')
 }
 const q=relato('La gorra de Darío es verde','Pinté la gorra de Darío de gris')
 assert.equal(q('¿De qué color es la gorra de Darío?').valor,'gris')
 assert.equal(relato('Mi gorra es verde','Mi gorra ya no es verde')('¿De qué color es mi gorra?').estado,'ambiguo')
})
test('Los movimientos se aplican al objeto recuperado y citan sus antecedentes',()=>{
 const p=relato('Guardé el farol en la bodega y la pala en el patio','Saqué el farol y lo puse en el balcón')
 assert.equal(p('¿Dónde está la pala?').valor,'patio')
 const r=p('¿Dónde tengo el farol?')
 assert.equal(r.valor,'balcón')
 assert.deepEqual(r.evidencia.map(e=>e.turno),[1,2])
 assert.equal(p('¿Dónde está el reloj?'),null)
 const q=relato('El timbre está en la bolsa','No moví el timbre a la mesa')
 assert.equal(q('¿Dónde está el timbre?').valor,'bolsa')
 assert.match(relato('El timbre está en la bolsa','Lo retiré')('¿Dónde está el timbre?').pregunta,/timbre/)
})
test('El traslado de un contenedor preserva el sitio inmediato y actualiza el exterior',()=>{
 const inicio='La ficha está dentro del estuche. El estuche está en la bolsa'
 const p=relato(inicio,'Transporté la bolsa al comedor')
 assert.equal(p('¿Dónde está la ficha?').valor,'estuche')
 const r=p('¿En qué habitación está la ficha?')
 assert.equal(r.valor,'comedor')
 assert.deepEqual(r.evidencia.map(e=>[e.turno,e.clausula]),[[1,1],[1,2],[2,1]])
 const a=relato(inicio,'He trasladado la bolsa a otro lugar')
 assert.match(a('¿En qué habitación está la ficha?').pregunta,/bolsa/)
 assert.equal(relato('El estuche está en la funda','La funda está en el estuche')('¿En qué habitación está la funda?'),null)
})
test('El parentesco se compone con la orientación y el género documentados',()=>{
 const p=relato('Oro es hija de Zócalo','Zócalo es hijo de Inés')
 assert.equal(p('¿Qué es Oro de Inés?').valor,'nieta')
 assert.equal(p('¿Qué es Inés de Oro?').estado,'ambiguo')
 const q=relato('Judith es hermana de Marcos','Marcos es padre de Berta')
 assert.equal(q('¿Qué parentesco tiene Judith con Berta?').valor,'tía')
 const a=relato('El padre de Cleo se llama Roque','Cleo fue a ver a Ari')
 assert.match(a('¿Qué es Roque de Ari?').pregunta,/Cleo.*Ari/)
})
test('El identificador ha de ser singular y vigente. Se conservan ceros iniciales',()=>{
 const p=relato('Me asignaron el asiento 007','Antes me correspondía el doce')
 assert.equal(p('¿Qué asiento tengo?').valor,'007')
 assert.equal(p('¿Qué número de puerta tengo?'),null)
 const q=relato('Uso la cabaña número setenta y ocho','Mi hermana usa la cabaña 16')
 assert.equal(q('¿Qué cabaña uso?').valor,'78')
 assert.match(relato('Mi asiento es el 42','Ahora me corresponde otro asiento')('¿Qué asiento tengo?').pregunta,/número/)
 assert.equal(relato('Tengo tres abrigos')('¿Qué número tengo?'),null)
})
test('La convención relaciona una marca con su sentido sin usar posiciones de listas',()=>{
 const p=relato('La estrella representa la cima','El arco indica la entrada')
 assert.equal(p('¿Qué significa el arco?').valor,'entrada')
 assert.equal(p('¿Qué significa la onda?'),null)
 const q=relato('Uso cuadrados para los puentes y cruces para los túneles','He trazado un cuadrado')
 assert.equal(q('¿Qué representa esa figura?').valor,'puentes')
 const a=relato('Usaré un signo para cada región','El arco y la cruz')
 assert.equal(a('¿Qué indica la cruz?').estado,'ambiguo')
})
test('La exclusión necesita alternativas cerradas y un vínculo con la etiqueta consultada',()=>{
 const datos=['Hay dos sobres, uno azul y otro rojo','Uno contiene contratos y el otro facturas']
 assert.equal(relato(...datos)('¿Qué hay en el sobre azul?').estado,'ambiguo')
 assert.equal(relato(...datos,'El sobre rojo contiene contratos')('¿Qué hay en el sobre azul?').valor,'facturas')
 assert.equal(relato(...datos,'El sobre azul no contiene facturas')('¿Qué hay en el sobre azul?').valor,'contratos')
 assert.equal(relato(...datos)('¿Qué hay en el sobre negro?'),null)
})
test('Sin afirmación no hay hipótesis, y la memoria tiene límites',()=>{
 for(const s of ['Si pongo el vaso en la mesa','No puse el vaso en la mesa','Creo que puse el vaso en la mesa','Pondré el vaso en la mesa'])
  assert.equal(relato(s)('¿Dónde está el vaso?'),null)
 assert.equal(relato(...Array(25).fill('Vivo en Luján'))('¿Dónde vivo?'),null)
 assert.equal(relato('Vivo en Luján')('¿Dónde vivo '+'hoy '.repeat(49)+'?'),null)
})
