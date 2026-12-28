import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {cotidiano73,proponerCotidiano73} from '../../../codigo37/app/lectorCotidiano73.mjs'
import {preparar,corpus} from './corpus.mjs'
import {casos} from './validacion.mjs'
const preguntar=(turnos,q,previa)=>cotidiano73(q,Object.freeze(preparar({turnos}).map(Object.freeze)),previa)
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const json=p=>JSON.parse(readFileSync(new URL(p,import.meta.url)))
test('La huella del ajuste corresponde al corpus, sin los diálogos manuales',()=>{
 const entradas=[...new Map([...corpus()].map(x=>[JSON.stringify(x),x])).values()]
 const m=json('../../../codigo37/app/datos/cotidiano73.json')
 const log=json('../../../Pruebas73/profundizacion/cotidiano/ajuste.json')
 assert.equal(sha(entradas),m.corpus)
 assert.equal(sha(m),log.modelo)
 const vistas=new Set(entradas.flatMap(x=>x.turnos))
 assert.ok(!casos.some(x=>x.turnos.some(y=>vistas.has(y.replace(/[.]$/u,'')))))
 assert.ok(log.negativos>0&&log.desarrollo.bien>log.sinPesos.bien)
})
test('Los rasgos permanecen al renombrar los participantes y el objeto',()=>{
 const rasgos=(persona,objeto)=>proponerCotidiano73('¿Qué arregló '+persona+'?',
  preparar({turnos:[persona+' reparó el '+objeto]})).lista.map(x=>x.rasgos)
 assert.deepEqual(rasgos('Ciro','coche'),rasgos('Zito','dron'))
})
test('Un objeto omitido no autoriza a usar el de la otra acción',()=>{
 const h=['Ivette reparó el coche y Carla reparó el dron.']
 assert.equal(preguntar(h,'¿Qué arregló Carla?').valor,'dron')
 assert.equal(preguntar(h,'¿Quién reparó el coche?').valor,'Ivette')
 assert.equal(preguntar(h,'¿Qué vendió Carla?')?.valor??null,null)
 assert.equal(preguntar(h,'¿Qué reparó Francisca?')?.valor??null,null)
})
test('Invertir agente y destinatario conserva el sentido de cada préstamo',()=>{
 const h=['Lisa prestó un collar a Hugo.','Hugo prestó una pulsera a Lisa.']
 assert.equal(preguntar(h,'¿Qué prestó Lisa a Hugo?').valor,'collar')
 assert.equal(preguntar([...h].reverse(),'¿Qué prestó Hugo a Lisa?').valor,'pulsera')
})
test('El seguimiento necesita una pregunta anterior y un referente único',()=>{
 const h=['Nicolás escribe poemas.','Andrea escribe cuentos.']
 const q='¿Qué escribe Nicolás?'
 assert.equal(preguntar(h,'¿Y ella?',q).valor,'cuentos')
 assert.equal(preguntar(h,'¿Y ella?'),null)
 assert.equal(preguntar([...h,'Olivia escribe novelas.'],'¿Y ella?',q),null)
})
test('El traslado conserva sus dos evidencias y retirar sin destino invalida la ubicación',()=>{
 const r=preguntar(['Puse la gorra en el desván.','La llevé al comedor.'],'¿Dónde está la gorra?')
 assert.equal(r.valor,'comedor')
 assert.ok(r.actualizado)
 assert.deepEqual(r.evidencia.map(x=>x.turno),[1,2])
 const d=preguntar(['Puse el anillo en la cocina.','Lo saqué.'],'¿Dónde está el anillo?')
 assert.equal(d.estado,'desconocido')
 assert.ok(d.decisivo&&d.texto.includes('?'))
})
test('Una permuta explícita conserva las premisas y permuta los dos valores',()=>{
 const h=['Dina toca la zanfona.','Antón toca el arpa.','Se intercambiaron instrumentos.']
 const d=preguntar(h,'¿Qué toca Dina ahora?')
 assert.equal(d.valor,'arpa')
 assert.equal(preguntar(h,'¿Qué toca Antón ahora?').valor,'zanfona')
 assert.deepEqual(d.evidencia.map(x=>x.turno),[1,2,3])
})
test('No se consume una condición o atribución como hecho firme',()=>{
 for(const f of ['Si Noel dibuja una torre, gana','Beto dice que Noel dibuja una torre','Noel no dibuja una torre']){
  assert.equal(preguntar([f],'¿Qué dibuja Noel?')?.valor??null,null)
 }
})
test('Solo se devuelven fragmentos que figuran en el hilo',()=>{
 for(const x of casos){
  const r=preguntar(x.turnos,x.pregunta,x.previa)
  if(r?.valor!=null)assert.ok(r.evidencia.some(e=>e.contenido.includes(r.valor)),x.id)
 }
})
