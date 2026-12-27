import test from 'node:test'
import assert from 'node:assert/strict'
import {creencias73} from '../codigo37/app/creencias73.mjs'
import {crearGenesis72} from '../codigo37/app/genesis72.mjs'
import {recursosRelato72 as api} from '../codigo37/app/relato72.mjs'

function consultar(...turnos){
 const filas=Object.freeze(turnos.flatMap((s,i)=>s.split(/[.!]/u).filter(Boolean).map((s,j)=>Object.freeze({s:s.trim(),i:i+1,j:j+1}))))
 return pregunta=>{
  const q=Object.freeze(api.leer(pregunta).map(Object.freeze))
  const r=creencias73(filas,q,api)
  assert.deepEqual(r,creencias73(filas,q,api))
  if(!r)return null
  assert.ok(Object.isFrozen(r))
  assert.ok(r.evidencia.length)
  assert.ok(Object.isFrozen(r.evidencia))
  for(const e of r.evidencia){
   assert.ok(filas.some(f=>e.contenido===f.s&&e.turno===f.i&&e.clausula===f.j))
   assert.ok(e.metodo)
  }
  if(r.valor===null){
   assert.ok(r.pregunta.endsWith('?'))
   assert.equal(r.confianza,0)
  }
  return r
 }
}

test('Compara las versiones de un atributo nominal nuevo en ambos órdenes',()=>{
 const q='¿Cuál es la divisa de Bremia?'
 const a='Según el mapa, la divisa de Bremia es luz.'
 const b='El boletín indica que la divisa de Bremia es tritón.'
 for(const datos of [[a,b],[b,a]]){
  const r=consultar(...datos)(q)
  assert.equal(r.estado,'contradiccion')
  assert.equal(r.decisivo,true)
  assert.equal(new Set(r.evidencia.map(e=>e.fuente)).size,2)
  assert.match(r.texto,/luz/u)
  assert.match(r.texto,/tritón/u)
  const t=consultar(...datos,'Me equivoqué. La divisa de Bremia es zúmar.')(q)
  assert.equal(t.valor,'zúmar')
  assert.equal(t.decisivo,true)
  assert.deepEqual(t.evidencia.map(e=>e.turno),[1,2,3,3])
 }
})
test('Una fuente aislada mantiene su atribución y dos copias no votan',()=>{
 const q='¿En qué ciudad nació Ema?'
 const a='Según Omar, Ema nació en Cañete.'
 const r=consultar(a)(q)
 assert.equal(r.estado,'hipotesis')
 assert.match(r.texto,/Omar/u)
 assert.ok(!r.decisivo)
 assert.equal(consultar(a,a,'Ema nació en Múnich.')(q).estado,'contradiccion')
 assert.match(consultar('Ema vive en Cañete.')(q).pregunta,/nació Ema/u)
})
test('Una corrección no altera otro propietario ni otro atributo',()=>{
 const p=consultar('El broche de Ula es verde.','El broche de Ula es de vidrio.',
   'El broche de Pau es azul.','Rectifico, el broche de Ula es amarillo.')
 assert.equal(p('¿De qué material es el broche de Ula?').valor,'vidrio')
 assert.equal(p('¿De qué color es el broche de Pau?').valor,'azul')
 const r=p('¿De qué color es el broche de Ula?')
 assert.equal(r.valor,'amarillo')
 assert.deepEqual(r.evidencia.map(e=>e.turno),[1,4])
 assert.equal(p('¿De qué color es el broche de Beni?'),null)
 assert.equal(p('¿De qué color es el broche?').estado,'ambiguo')
})
test('Correcciones elípticas, negación de un valor y corrección posterior',()=>{
 const q='¿De qué color es el marco?'
 const a='El marco es verde.'
 assert.equal(consultar(a,'Perdón, azul.')(q).valor,'azul')
 assert.equal(consultar(a,'Rectifico, es negro.')(q).valor,'negro')
 assert.equal(consultar(a,'El marco no es verde.')(q).estado,'contradiccion')
 assert.equal(consultar(a,'Corrijo, el marco no es verde.')(q).valor,null)
 assert.equal(consultar(a,'El marco no es verde sino amarillo.')(q).valor,'amarillo')
 assert.equal(consultar(a,'La alfombra es roja.','Rectifico, es azul.')(q).valor,'verde')
})
test('La disputa sobre el paso intermedio detiene una ruta de parentesco',()=>{
 const q='¿Cómo se llama el abuelo paterno de Eric?'
 const a='El padre de Eric se llama Milo.'
 const b='El padre de Milo se llama Íñigo.'
 assert.equal(consultar(a,b)(q).valor,'Íñigo')
 assert.match(consultar(a,'La hermana de Milo se llama Ana.')(q).pregunta,/padre de Milo/u)
 const r=consultar(a,b,'El padre de Eric se llama Toni.')(q)
 assert.equal(r.estado,'contradiccion')
 assert.doesNotMatch(r.texto,/Íñigo/u)
})
test('Una asignación se revisa solo para la misma fecha y tarea',()=>{
 const a='El jueves atiende Celia.'
 const b='El viernes atiende Silvia.'
 const q='¿Quién atiende el jueves?'
 assert.equal(consultar(a,b)(q).valor,'Celia')
 assert.equal(consultar(a,b,'Dije mal el nombre. El jueves atiende Eloy.')(q).valor,'Eloy')
 assert.equal(consultar('Según Leo, el jueves atiende Raquel.',a,b)(q).estado,'contradiccion')
 assert.equal(consultar('La reunión es el martes.','Corrección, la reunión es el sábado.')('¿Qué día es la reunión?').valor,'sábado')
})
test('Las versiones iniciales se concilian antes de sumar movimientos',()=>{
 const a='Empecé con catorce sellos.',b='Perdí seis sellos.',c='Gané dos sellos.'
 const q='¿Cuántos sellos me quedan?'
 assert.equal(consultar(a,b,c)(q).valor,10)
 assert.equal(consultar(a,'Conté mal. Empecé con veinte sellos.',b,c)(q).valor,16)
 assert.match(consultar(b,c)(q).pregunta,/sellos.*principio/u)
 assert.equal(consultar(a,'Según Ira, empecé con quince sellos.',b,c)(q).estado,'contradiccion')
 assert.equal(consultar(a,'Lola perdió dos sellos.')(q),null)
 assert.equal(consultar(a,'Perdí tres chapas.')(q),null)
})
test('Tarifa y cantidad exigen una moneda común y un producto identificable',()=>{
 const q='¿Cuánto pagué en total?'
 const a='Compré 9 jarras.',b='Cada jarra cuesta 3 pesos.'
 assert.equal(consultar(a,b)(q).valor,27)
 assert.match(consultar(a)(q).pregunta,/cada jarra/u)
 assert.equal(consultar(a,b,'Me equivoqué. Cada jarra cuesta cuatro pesos.')(q).valor,36)
 assert.equal(consultar(a,b,'Según el recibo, cada jarra cuesta 4 pesos.')(q).estado,'contradiccion')
 assert.equal(consultar(a,b,'Cada jarra vale cinco euros.')(q),null)
 assert.equal(consultar('Compré 9007199254740991 jarras.',b)(q),null)
 assert.equal(consultar('Compré 2 relojes.',b)(q),null)
})
test('Se ceden supuestos, memoria, perspectiva, pasado y exceso de contexto',()=>{
 for(const s of ['Si la grúa es roja, se mueve el carro.','Creo que la grúa es roja.','Quizá la grúa es roja.'])
  assert.equal(consultar(s)('¿De qué color es la grúa?'),null)
 const p=consultar('La grúa es roja.')
 for(const q of ['¿De qué color era antes la grúa?','¿Qué color cree Leo que tiene la grúa?','¿De qué color es la grúa según Leo?','¿Qué color no tiene la grúa?'])assert.equal(p(q),null)
 assert.equal(consultar(...Array(25).fill('La grúa es roja.'))('¿De qué color es la grúa?'),null)
 assert.equal(p('¿De qué color es la grúa '+'ahora '.repeat(50)+'?'),null)
})
test('El chat arbitra la corrección y /nuevo borra las versiones',async()=>{
 const m=crearGenesis72({},()=>assert.fail('La revisión no se guarda en el perfil'))
 const q='¿De qué color es la bufanda?'
 await m.turno('La bufanda es roja.')
 await m.turno('La bufanda es verde.')
 assert.match(await m.turno(q),/incompatibles/u)
 await m.turno('Me confundí de prenda. La bufanda es negra.')
 assert.match(await m.turno(q),/^negra\./iu)
 assert.equal(m.detalle().decisivo,true)
 await m.turno('/nuevo')
 assert.doesNotMatch(String(await m.turno(q)),/negra|verde|roja/u)
})
