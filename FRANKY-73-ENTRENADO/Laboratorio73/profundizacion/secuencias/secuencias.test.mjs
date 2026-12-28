import {test} from 'node:test'
import assert from 'node:assert/strict'
import {inducirSecuencia73 as aprender,resolverSecuencia73 as aplicar,sondearSecuencia73 as sondear} from '../../../codigo37/app/secuencias73.mjs'
import {crearAprendiz73,validar73} from '../../../codigo37/app/aprendiz73.mjs'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
import {plan72} from '../../../codigo37/app/planes72.mjs'
const dos=[['a b','b a'],['x y','y x'],['sol mar','mar sol']]
const varias=[...dos,['rojo verde azul oro','oro azul verde rojo']]
test('Dos símbolos ocultan varias reglas de posición',()=>{
 const m=aprender(dos)
 assert.equal(aplicar(m,'frío agua').valor,'agua frío')
 assert.equal(aplicar(m,'a b c d').estado,'ambiguo')
 assert.equal(sondear(m,['a b','a b c d']).x,'a b c d')
 assert.equal(aplicar(aprender(varias),'el tren llegó').valor,'llegó tren el')
})
test('Intervalos variables entre anclas y reordenación',()=>{
 const m=aprender([['trae Luna desde San Juan','San Juan recibe Luna'],['trae Los Olmos desde Lima','Lima recibe Los Olmos'],['trae Luz desde Sur','Sur recibe Luz']])
 assert.equal(aplicar(m,'trae Luna Nueva desde Tres Ríos').valor,'Tres Ríos recibe Luna Nueva')
 assert.equal(aplicar(m,'trae Libro desde Al sur desde Casa').valor,null)
})
test('La discrepancia se puede rectificar sin tocar las otras filas',()=>{
 const p={},a=crearAprendiz73(p,()=>{})
 const cmd=(q,v)=>JSON.parse(a.turno('/'+q+'73 salto '+JSON.stringify(v)))
 cmd('patron',varias)
 assert.equal(cmd('patron',[['x y','x y']]).estado,'contradiccion')
 assert.equal(cmd('aplica','mar rojo').valor,null)
 cmd('corrigepatron',[['x y','y x']])
 validar73(p.memoria73)
 assert.equal(cmd('aplica','mar rojo').valor,'rojo mar')
 const r=plan72(p,null,{datos:{x:'tres dos uno'},pasos:[{id:'&salto',usa:['x'],da:'a'},{id:'&salto',usa:['a'],da:'b'}],meta:'b'})
 assert.equal(r.valor,'tres dos uno')
 a.turno('/borrar73 salto confirmar')
 assert.throws(()=>cmd('aplica','mar rojo'))
})
test('Errores de validación y escritura dejan el perfil intacto',()=>{
 const p={},a=crearAprendiz73(p,()=>{throw Error('disco')})
 assert.throws(()=>a.turno('/patron73 eco '+JSON.stringify(varias)),/disco/)
 assert.throws(()=>a.turno('/patron73 eco '+JSON.stringify([...varias,['mi contraseña','hola']])))
 assert.deepEqual(p,{})
 assert.throws(()=>aprender(Array(3).fill(['x','y'])))
 assert.throws(()=>aprender([...dos,['j'.repeat(361),'y']]))
 assert.equal(a.turno('/patron73 eco '+JSON.stringify(varias),true),'Aprendizaje en pausa.')
})
test('Demostraciones textuales y numéricas de un hilo no se memorizan',async()=>{
 const g=crearGenesis72({},()=>assert.fail('memoria inesperada'))
 for(const [x,y] of varias)await g.turno('«'+x+'» da «'+y+'».')
 assert.equal(await g.turno('¿Y con «cielo río pez»?'),'pez río cielo')
 await g.turno('/nuevo')
 assert.notEqual(await g.turno('¿Y con «cielo río pez»?'),'pez río cielo')
 for(const [x,y] of [[7,4],[3,5],[1,2],[6,3],[0,8],[-1,9]])await g.turno('«'+x+' '+y+'» da «'+(2*x+y)+'»')
 assert.equal(await g.turno('¿Y «9 4»?'),'22')
 assert.equal(g.detalle().evidencia.length,6)
 await g.turno('/pausa')
 assert.notEqual(await g.turno('¿Y «9 4»?'),'22')
})
test('Las cadenas sin espacios también se pueden transformar',()=>{
 const m=aprender([['aire','eria'],['ocio','oico'],['roble','elbor']])
 assert.equal(aplicar(m,'charca').valor,'acrahc')
})
