import test from 'node:test'
import assert from 'node:assert/strict'
import {proyeccion73} from '../codigo37/app/proyeccion73.mjs'
import {recursosRelato72 as api} from '../codigo37/app/relato72.mjs'

function consultar(...textos){
 const filas=Object.freeze(textos.map((s,i)=>Object.freeze({i:i+1,j:1,s})))
 return pregunta=>{
  const q=Object.freeze(api.leer(pregunta).map(Object.freeze))
  const r=proyeccion73(filas,q,api)
  assert.deepEqual(proyeccion73(filas,q,api),r)
  if(!r)return null
  assert.ok(r.valor&&r.confianza>0&&r.evidencia.length)
  assert.equal(r.texto,r.valor+'.')
  for(const e of r.evidencia){
   assert.equal(e.contenido,textos[e.turno-1])
   assert.equal(e.clausula,1)
   assert.ok(e.metodo)
  }
  return r
 }
}

test('Sustituciones productivas y permutaciones de participantes',()=>{
 for(const raiz of ['trum','grel','sorv','melc']){
  const v=raiz+'ó',objeto=raiz+'ina naranja',medio=raiz+'ete'
  const extra='Nuri '+v+' la '+objeto+' con un imán para Bea'
  for(const f of [
   'María '+v+' la '+objeto+' con el '+medio+' para Ivo',
   'Con el '+medio+', María '+v+' para Ivo la '+objeto,
   'La '+objeto+' la '+v+' María para Ivo con el '+medio,
   'Para Ivo, María '+v+' con el '+medio+' la '+objeto
  ]){
   const leer=consultar(extra,f)
   for(const [q,esperado] of [
    ['¿Quién '+v+' la '+objeto+' para Ivo?','María'],
    ['¿Qué '+v+' María con el '+medio+'?',objeto],
    ['¿Con qué María '+v+' la '+objeto+'?',medio],
    ['¿Para quién '+v+' María la '+objeto+'?','Ivo']
   ]){
    const r=leer(q)
    assert.equal(r?.valor,esperado,f+' '+q)
    assert.deepEqual(r.evidencia.map(x=>x.turno),[2])
   }
  }
 }
})

test('El papel de cada nombre y de cada modificador se conserva',()=>{
 const q=consultar('Fabián le remitió el boceto rojo a Ada desde Écija en un sobre',
  'Ada remitió el boceto verde a Fabián desde Soria en una caja')
 assert.equal(q('¿A quién remitió Fabián el boceto rojo?')?.valor,'Ada')
 assert.equal(q('¿Desde dónde remitió Ada el boceto verde?')?.valor,'Soria')
 assert.equal(q('¿Qué remitió Ada a Fabián?')?.valor,'boceto verde')
 assert.equal(q('¿Quién remitió el boceto rojo a Fabián?'),null)
 assert.equal(q('¿Desde dónde remitió Fabián el boceto verde?'),null)
 assert.equal(q('¿Qué recibió Ada de Fabián?'),null)
 assert.equal(q('¿Para quién remitió Ada el boceto verde?'),null)
 assert.equal(q('¿Qué color remitió Ada?'),null)
 assert.equal(q('¿Qué remitió Gema?'),null)
})

test('Una categoría inédita necesita su propia evidencia',()=>{
 const x='El núbel es un plorio',y='Jana zumbea un núbel en la azotea'
 const p='¿Qué plorio zumbea Jana?'
 for(const datos of [[x,y],[y,x]]){
  const leer=consultar('La flecha es un plorio',...datos)
  const r=leer(p)
  assert.equal(r?.valor,'núbel')
  assert.deepEqual(r.evidencia.map(x=>x.turno),[2,3])
  assert.equal(leer('¿Qué bruma zumbea Jana?'),null)
  assert.equal(leer('¿Dónde zumbea Jana el núbel?')?.valor,'azotea')
 }
 assert.equal(consultar(y)(p),null)
 assert.equal(consultar(x,y,'El núbel no es un plorio')(p),null)
})

test('La negación bloquea el valor y dos testimonios distintos no se desempatan',()=>{
 const a='Álex teje una red',b='Álex teje una capa',c='Álex no teje una red'
 for(const datos of [[a,b],[b,a,a],[a,c],[c,a],[c]]){
  assert.equal(consultar(...datos)('¿Qué teje Álex?'),null)
 }
 const r=consultar(a,a,'Joel teje una capa')('¿Qué teje Álex?')
 assert.equal(r?.valor,'red')
 assert.deepEqual(r.evidencia.map(x=>x.turno),[1,2])
})

test('Ni intenciones ni dudas constituyen premisas',()=>{
 for(const s of ['Si hay tiempo, Eva pruna una seda','Eva pruna una seda si llueve',
  'Se dice que Eva pruna una seda','Tal vez Eva pruna una seda','Eva no pruna una seda',
  'Supongamos que Eva pruna una seda','Eva pruna una seda, creo','Según Edna, Eva pruna una seda',
  'En caso de lluvia, Eva pruna una seda','Eva pruna una seda o una flor','Eva va a prunar una seda']){
  assert.equal(consultar(s)('¿Quién pruna una seda?'),null,s)
  assert.equal(consultar(s)('¿Qué pruna Eva?'),null,s)
 }
 for(const v of ['prunaría','prunará','planea','quiere','intenta'])
  assert.equal(consultar('Eva '+v+' una seda')('¿Qué '+v+' Eva?'),null)
 assert.equal(consultar('Eva va a prunar una seda')('¿A dónde va Eva?'),null)
})

test('Persona tácita, reloj, modificador nominal y límites',()=>{
 assert.equal(consultar('Guardé la linterna en la bodega')('¿Dónde guardé la linterna?')?.valor,'bodega')
 assert.equal(consultar('El debate finaliza a las seis de la tarde')('¿A qué hora finaliza el debate?')?.valor,'seis de la tarde')
 assert.equal(consultar('El debate finaliza a la derecha')('¿A qué hora finaliza el debate?'),null)
 assert.equal(consultar('Raúl duerme en la cabina 412')('¿En qué cabina duerme Raúl?')?.valor,'412')
 assert.equal(consultar(...Array(25).fill('Raúl duerme en la cabina'))('¿Dónde duerme Raúl?'),null)
})

test('Un atributo aislado no demuestra la clase ni cambia el sujeto',()=>{
 assert.equal(consultar('La baliza es pequeña')('¿Qué es la baliza?'),null)
 const p=consultar('Mei cocina pescado','Yo cocino acelgas')
 assert.equal(p('¿Qué cocino yo?')?.valor,'acelgas')
 assert.equal(p('¿Qué cocino?')?.valor,'acelgas')
 assert.equal(p('¿Qué cocina Aroa?'),null)
})
