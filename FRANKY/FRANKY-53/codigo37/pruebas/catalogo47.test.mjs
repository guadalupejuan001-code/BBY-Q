import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cards,run} from '../app/genesis13.mjs'
import {layout,chain,matchFields} from '../app/combinacion13.mjs'
import {createDesk,details} from '../app/taller13.mjs'

test('47 · Todas las fichas se consultan, incluidas las treinta de diálogo',()=>{
  let dialogos=0
  for(const [id,c] of Object.entries(cards)){
    const ficha=details(id)
    assert.equal(!!layout(c),!!c.run,id)
    if(c.rep==='dialogue'){
      assert.ok(ficha.includes('Campos · '+c.run.fields.join(', ')),id)
      dialogos++
    }
  }
  assert.equal(dialogos,30)
})

test('47 · Cada entrada nativa viaja intacta en ambas direcciones',()=>{
  const tipos={texto:0,lista:0,objeto:0}
  for(const [id,c] of Object.entries(cards)){
    if(layout(c)?.shape!=='raw')continue
    const x=structuredClone(c.example)
    const r=run(id,x)
    assert.equal(r.status,'answer',id)
    for(const spec of ['paso x | '+id+' @1',id+' x | paso @1']){
      const z=chain(spec,{x})
      assert.equal(z.status,'answer',id)
      assert.deepEqual(z.value,r.value,id)
      assert.deepEqual(x,c.example,id)
    }
    tipos[Array.isArray(x)?'lista':typeof x==='string'?'texto':'objeto']++
  }
  assert.deepEqual(tipos,{texto:263,lista:169,objeto:68})
})

test('47 · Dos programas de secuencias se combinan con datos JSON sin registrar sus valores',()=>{
  const d=createDesk(),profile={topics:{paused:false},retos:{}}
  let escrituras=0
  const enviar=q=>d.talk(q,{profile,save(){escrituras++}})
  assert.match(enviar('/combina serie stream:suma x | stream:multiplo @1'),/Guardé/)
  profile.topics.paused=true
  assert.ok(enviar('/aplica serie {"x":["00","01","10","11"]}').includes('Resultado · ["si","no","no","no"]'))
  assert.ok(!JSON.stringify(profile).includes('"00"'))
  assert.equal(escrituras,1)
})

test('47 · Una habilidad con argumentos puede producir texto o consumirlo',()=>{
  const z=chain('V-39 a b c | VI-07 @1',{a:'Sol51',b:'Hilo85',c:'Tigre93'})
  assert.equal(z.value,'PUSH Sol51*Hilo85 PUSH Sol51*Tigre93 ADD')
  const spec='texto:equipo frase | III-15 @1 rotulo legible claro'
  const entrada={frase:'equipo=Azul-Norte',rotulo:'Azul-Norte',legible:true,claro:true}
  assert.equal(chain(spec,entrada).value,'acuerdo')
  assert.notEqual(chain(spec,{...entrada,rotulo:'Verde'}).value,'acuerdo')
  assert.deepEqual(matchFields({a:1,b:2}).map(m=>m.key),['ir:IR-084'])
})

test('47 · El enlace no ignora incompatibilidades, faltantes o abstenciones',()=>{
  assert.throws(()=>chain('texto:equipo x | VI-08 @1 b c',{x:'equipo=Azul-Norte',b:1,c:2}),/Paso 2/)
  assert.throws(()=>chain('VI-08 a b c | stream:suma @1',{a:1,b:2,c:3}),/Paso 2/)
  assert.equal(chain('paso x | stream:suma @1',{x:['xyz']}).status,'abstain')
  assert.equal(chain('paso x | stream:suma @1',{}).status,'ask')
  for(const spec of [
    'paso x | paso @1','paso x | R48 @1','paso x | conversation:integral-02 @1',
    'paso x | texto:equipo @1.extra','paso x | texto:equipo @1.constructor',
    'paso x | texto:equipo @2','paso x | texto:equipo y','texto:equipo x | paso @1.__proto__',
    'paso constructor | texto:equipo @1','paso x | texto:equipo @1 | '+Array(7).fill('paso @1').join(' | '),
    'paso x | texto:equipo @1'+' '.repeat(800)
  ])assert.throws(()=>chain(spec,{}),spec)
})

test('47 · Los datos anidados aceptan JSON simple y rechazan accesores y propiedades peligrosas',()=>{
  const ciclo={};ciclo.vuelta=ciclo
  let leido=false
  const lector={get inicio(){leido=true;return []},meta:['entrega']}
  const spec='paso x | plan:recarga @1'
  const valido=cards['plan:recarga'].example
  assert.equal(chain(spec,{x:valido}).status,'answer')
  for(const x of [ciclo,lector,Object.create(valido),new Array(100),Infinity,NaN,Symbol(),()=>{},1n,
    ...['constructor','prototype','__proto__'].map(k=>({...valido,[k]:1}))]){
    assert.throws(()=>chain(spec,{x}))
  }
  assert.equal(leido,false)
})
