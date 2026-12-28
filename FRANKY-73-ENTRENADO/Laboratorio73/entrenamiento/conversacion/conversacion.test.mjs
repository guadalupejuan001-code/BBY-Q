import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
import {crearConversacion73} from '../../../codigo37/app/razonarConversacion73.mjs'

const nuevo=()=>crearGenesis72({},()=>assert.fail('El relato no se guarda en el perfil'))
const consultar=(...h)=>{
 const m=crearConversacion73()
 let r
 for(const q of h)r=m.turno(q)
 return r
}
const dato='El tranvía circular se estrena en mayo.'
const pregunta='¿En qué mes se estrena el tranvía circular?'
test('La evidencia sólo contiene la premisa y no atraviesa sesiones',async()=>{
 const a=nuevo(),b=nuevo()
 await a.turno(dato)
 assert.match(await a.turno(pregunta),/mayo/iu)
 const r=JSON.parse(await a.turno('/evidencia72'))
 assert.equal(r.evidencia.length,1)
 assert.equal(r.evidencia[0].contenido,dato.slice(0,-1))
 assert.doesNotMatch(String(await b.turno(pregunta)),/mayo/iu)
})
test('Reinicio, pausa y datos reservados eliminan las premisas',async()=>{
 for(const [orden,pausa] of [['/nuevo'],['solo escucha'],['Mi contraseña es ficticia.'],['Hola',true],['/contexto45 borrar']]){
  const m=nuevo()
  await m.turno(dato)
  await m.turno(orden,pausa)
  assert.doesNotMatch(String(await m.turno(pregunta)),/mayo/iu)
  assert.doesNotMatch(await m.turno('/evidencia72'),/mayo|ficticia/iu)
 }
})
test('Los límites del contexto y las preguntas no permiten inventar datos',()=>{
 assert.equal(consultar(dato,...Array(12).fill('Otra intervención.'),pregunta),null)
 assert.equal(consultar('¿Se estrena el tranvía circular en mayo?',pregunta),null)
 assert.equal(consultar('Si se estrena el tranvía circular en mayo, voy.',pregunta),null)
 assert.equal(consultar('Creo que el tranvía circular se estrena en mayo.',pregunta),null)
})
test('Las fuentes no votan y sólo corrigen su propia versión',()=>{
 const a='La prensa dice que el tranvía circular se estrena en enero.'
 const b='El conductor indica que el tranvía circular se estrena en abril.'
 for(const h of [[a,b],[b,a,a]]){
  const r=consultar(...h,pregunta)
  assert.equal(r.estado,'contradiccion')
  assert.equal(r.valor,null)
  assert.match(r.texto,/abril/u)
  assert.match(r.texto,/enero/u)
  assert.equal(new Set(r.evidencia.map(x=>x.fuente)).size,2)
 }
 const r=consultar(a,b,'El conductor rectifica: el tranvía circular se estrena en marzo.',pregunta)
 assert.match(r.texto,/enero/)
 assert.match(r.texto,/marzo/)
 assert.doesNotMatch(r.texto,/abril/)
})
test('Elipsis local con atributo compatible y evidencia recuperable',()=>{
 const r=consultar(dato,'Perdón, es en julio.',pregunta)
 assert.equal(r.valor,'julio')
 assert.deepEqual(r.evidencia.map(e=>e.turno),[1,2])
 assert.equal(consultar(dato,'El metro se estrena en marzo.','Perdón, es en julio.',pregunta).valor,'mayo')
})
test('Nunca se presenta como vigente una negación o un saldo inicial',()=>{
 for(const h of [
  [dato,'El tranvía circular no se estrena en mayo.',pregunta],
  [dato,'Rectifico, el tranvía circular no se estrena en mayo.',pregunta],
  ['Los músicos leen el sábado.','¿Qué día leo?'],
  ['Tengo doce sobres.','Perdí tres.','¿Cuántos sobres tengo?'],
  ['El jarrón es de Marcelo.','¿De qué material es el jarrón?'],
  ['Amalia estudia francés y Esther estudia alemán.','¿Qué idioma estudia Esther?']
 ])assert.equal(consultar(...h)?.valor??null,null,h.join(' '))
})
test('La segunda pregunta cambia únicamente el referente de la primera',()=>{
 const r=consultar('El acuario abre en enero.','La ludoteca abre en marzo.',
  '¿En qué mes abre el acuario?','¿Y la ludoteca?')
 assert.equal(r.valor,'marzo')
 assert.equal(r.evidencia.length,1)
 assert.equal(r.evidencia[0].turno,2)
})
