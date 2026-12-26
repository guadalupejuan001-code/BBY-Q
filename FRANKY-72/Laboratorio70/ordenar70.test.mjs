import test from 'node:test'
import assert from 'node:assert/strict'
import {crearOrdenar70} from '../codigo37/app/ordenar70.mjs'

const declaracion='Al repartir los versos, la poeta lee primero el último, después el primero y al final el segundo. En el coro usan el mismo orden de posiciones para elegir solistas.'
const concurso='En la lista del coro figuran, de arriba abajo, Iris, Saúl y Noa. ¿En qué orden los eligen para cantar solos?'
const archivo='La archivista conserva la carta más antigua, aunque haya otra más larga. La programadora del cine elige películas aplicando el mismo criterio a su fecha y duración.'
const cine='En el cine compiten Ceniza, de 1981 y 74 minutos, y Marea, de 2003 y 98 minutos. ¿Qué película elige la programadora?'
const permutar=lista=>lista.length?lista.flatMap(x=>permutar(lista.filter(y=>x!==y)).map(cola=>[x,...cola])):[[]]
const unir=lista=>lista.slice(0,-1).join(', ')+' y '+lista.at(-1)

test('Traslada una secuencia declarada o pide las posiciones y aprovecha la aclaración',()=>{
 const h=crearOrdenar70()
 assert.match(h.turno(concurso).texto,/falta la pauta/)
 assert.match(h.turno(declaracion).texto,/^Noa → Iris → Saúl/)
 h.turno('La directora escoge primero la segunda, luego la última y por último la primera.')
 const r=h.turno(concurso)
 assert.match(r.texto,/^Saúl → Noa → Iris/)
 assert.match(r.prueba,/2 para Saúl.*3 para Noa.*1 para Iris/)
})
test('Seis órdenes de tres puestos y todas las permutaciones de dos, cuatro y cinco puestos',()=>{
 const ord=['primero','segundo','tercero','cuarto','quinto']
 for(let k=2;k<=5;k++){
  const participantes=['Sol','Nube','León','Flor','Luz'].slice(0,k)
  for(const p of permutar(participantes.map((_,i)=>i))){
   const h=crearOrdenar70()
   const regla='Orden de posiciones. Primero '+p.map(i=>'el '+(i===k-1?'último':ord[i])).join(', luego ')+'.'
   const q='La lista incluye '+unir(participantes)+'. ¿En qué orden los escogen?'
   assert.ok(h.turno(regla)?.patron,regla)
   assert.equal(h.turno(q)?.texto.split('.')[0],p.map(i=>participantes[i]).join(' → '),regla)
  }
 }
})
test('La elección compara fecha o duración aunque el atributo secundario apunte a otro nombre',()=>{
 const h=crearOrdenar70()
 assert.match(h.turno(cine).texto,/criterio de selección/)
 assert.match(h.turno(archivo).texto,/^Elige Ceniza/)
 h.turno('La jueza prefiere la novela más larga, aunque haya otra más antigua.')
 assert.match(h.turno(cine).texto,/^Elige Marea/)
 h.borrar()
 h.turno(cine)
 assert.match(h.turno('La más breve.').texto,/^Elige Ceniza/)
})
test('400 comparaciones con años, duraciones y posición de candidatos variables',()=>{
 for(let i=0;i<50;i++)for(const invertir of [true,false]){
  const datos=['Bruma, de '+(1900+i)+' y '+(50+i)+' minutos','Ola, de '+(1960+i)+' y '+(120+i)+' minutos']
  if(invertir)datos.reverse()
  for(const [atributo,espera] of [['más reciente','Ola'],['más antigua','Bruma'],['de menor duración','Bruma'],['de mayor duración','Ola']]){
   const h=crearOrdenar70()
   h.turno('El jurado elige la obra '+atributo+'.')
   assert.ok(h.turno('Compiten '+unir(datos)+'. ¿Cuál gana?').texto.startsWith('Elige '+espera+'.'))
  }
 }
})
test('No completa permutaciones parciales, repeticiones, atributos ausentes o empates por intuición',()=>{
 const h=crearOrdenar70()
 assert.ok(h.turno('Primero el primero, luego el primero y al final el segundo.').duda)
 h.turno(declaracion)
 assert.ok(h.turno('En la lista figuran Tomás y Vera. ¿En qué orden los eligen?').duda)
 h.turno(declaracion)
 assert.ok(h.turno('En la lista figuran Tomás, Vera y Tomás. ¿En qué orden los eligen?').duda)
 h.turno(archivo)
 assert.match(h.turno(cine.replace('2003','1981')).texto,/empate/)
 h.turno(archivo)
 assert.ok(h.turno(cine.replace('98 minutos','2 horas')).duda)
 assert.ok(h.turno('El jurado elige la obra más antigua y más larga.').duda)
})
test('El cambio de tema y los datos reservados descartan la regla',()=>{
 for(const q of ['Otro tema.','/nuevo','Esto es privado.','No conserves la fecha anterior.','¿Cómo se forma la nieve?']){
  const h=crearOrdenar70()
  h.turno(archivo)
  assert.equal(h.turno(q),null)
  assert.ok(h.turno(cine).duda)
 }
})
test('Tres candidatos de nombres compuestos y empates en el atributo secundario',()=>{
 const h=crearOrdenar70()
 h.turno('Prefiere el documental más reciente, sin importar su duración.')
 const r=h.turno('Compiten Noche Azul, de 1991 y 85 minutos, Sal, de 2010 y 85 minutos, y Tierra Clara, de 1988 y 100 minutos. ¿Cuál gana?')
 assert.match(r.texto,/^Elige Sal\./)
 assert.match(r.prueba,/Noche Azul \(1991\).*Sal \(2010\).*Tierra Clara \(1988\)/)
})
