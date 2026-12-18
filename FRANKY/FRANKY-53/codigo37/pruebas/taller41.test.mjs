import test from 'node:test'
import assert from 'node:assert/strict'
import {taller41,esOrden41,seguir41,validarPerfil41,flujo41,preparar41} from '../app/taller41.mjs'
import {muestra41,investigar41} from '../app/fabricar41.mjs'
import {vigilar41} from '../app/vigilia41.mjs'
import {eventos41,aplicar41,fuente41} from '../app/eventos41.mjs'
import {runInNewContext} from 'node:vm'
const json=JSON.stringify
const orden=()=>taller41().turno
const perfil=()=>({topics:{paused:false}})
const par=i=>[[[i],[4-i],[i*2]],4+i*2]
const ajuste=[-5,0,4,1,3,-2].map(par)
const abrir='/fabricar41 '+json({ajuste})
const controles=[6,9,7,8].map(par),cerrar='/validar41 '+json(controles)
const sec=(i,k=3)=>Array.from({length:128},(_,j)=>{const a=(j*j*37+j*59+i*123)%251;return [a,k*a+7]})
test('taller · programa portátil, guardado único y lectura en otra sesión',()=>{
 const p=perfil(),f=orden()
 assert(esOrden41(abrir))
 assert.match(f(abrir,p,{}),/Propuesta/)
 assert.match(f(cerrar,p,{},()=>{}),/4\/4.*P1/)
 validarPerfil41(JSON.parse(json(p)))
 assert.match(orden()('/medicion41 P1 '+json(par(14)[0]),p,{}),/32/)
 assert.equal(runInNewContext(f('/exportar41 P1',p,{})+';instrumento41([[1],[4],[8]])'),13)
 f(abrir,p,{});assert.throws(()=>f(cerrar,p,{},()=>{}),/inéditos/)
 assert.equal(p.instrumentos41.propios.length,1)
 assert(!json(p).includes(json(ajuste[1][0])))
})
test('taller · rechazo, duplicados, solapamiento y reserva',()=>{
 const f=orden(),p=perfil()
 f(abrir,p,{})
 assert.throws(()=>f('/validar41 '+json([ajuste[0],...controles]),p,{}),/inéditos/)
 assert.throws(()=>f('/validar41 '+json([...controles,controles[1]]),p,{}),/repetida/)
 const malos=structuredClone(controles);malos[3][1]++
 assert.match(f('/validar41 '+json(malos),p,{},()=>{}),/Descartada/)
 assert.equal(p.instrumentos41.propios.length,0)
 assert.equal(p.instrumentos41.usados.length,4)
})
test('taller · error de disco no guarda huellas ni fórmulas',()=>{
 const f=orden(),p=perfil()
 f(abrir,p,{})
 assert.throws(()=>f(cerrar,p,{},()=>{throw Error('ENOSPC')}),/ENOSPC/)
 assert.deepEqual(p,perfil())
 assert.match(f(cerrar,p,{},()=>{}),/P1/)
})
test('taller · escucha, pausa y nueva calibración con control de tipos',async()=>{
 const p=perfil(),f=orden()
 assert.match(f(abrir,p,{hilo23:{escucha:true}}),/pausa/)
 p.topics.paused=true;assert.match(f(abrir,p,{}),/pausa/)
 assert.throws(()=>seguir41('serie',sec(1),p,()=>{}),/pausa/)
 assert.throws(()=>muestra41(Array(6)))
 await assert.rejects(investigar41({ajuste,pool:Array(6)}))
 assert.throws(()=>preparar41({ajuste,pool:[ajuste[0][0]]},p),/repite/)
 p.topics.paused=false;f(abrir,p,{})
 assert.match(f('/observar41 '+json(par(15)),p,{}),/7 ejemplos/)
})
test('eventos · límites, solapes, empates y código portátil',()=>{
 const x=[[[0,2],[2,4]],[[0,2],[1,4]],[[0,2],[1,4],[1,3]],[[1,1]],[[8,10],[3,8],[6,7]],[[0,1],[1,2],[3,4]]]
 const r=eventos41(x.map((a,i)=>[a,[1,2,3,0,2,1][i]])),a=r.lista[0]
 assert.equal(r.examinados,96);assert.equal(aplicar41(a,[[2,2],[3,7],[6,11],[7,9]]),2)
 assert.equal(runInNewContext(fuente41(a)+';instrumento41([[1,4],[4,6]])'),1)
 assert.throws(()=>aplicar41({...a,i:Infinity},x[0]))
 assert.throws(()=>fuente41({...a,op:'run()'}))
 assert.match(orden()('/medicion41 M1 [[1,2,0],[2,3,1]]',perfil(),{}),/1 tarea$/)
})
test('vigilia · retirada tras cambio y espera a un bloque nuevo',()=>{
 const a=vigilar41('X',sec(1)),b=vigilar41('X',sec(2),a.registro)
 assert.ok(a.altas.length>=1);assert.ok(b.confirmadas.length>=1)
 const c=vigilar41('X',sec(3,-5),b.registro)
 assert.ok(c.bajas.some(s=>s.includes('reconstruir C2')))
 assert.ok(!c.altas.some(s=>s.includes('reconstruir C2')))
 const d=vigilar41('X',sec(4,-5),c.registro)
 assert.ok(d.altas.some(s=>s.includes('reconstruir C2')))
 assert.equal(vigilar41('X',sec(4,-5),d.registro).repetido,true)
 assert.throws(()=>vigilar41('Y',sec(1),d.registro),/fuente/)
})
test('vigilia · persistencia, límites, bloque final y reversión',async()=>{
 const p=perfil(),out=[]
 await flujo41('local',[...sec(1),...sec(2),...sec(3)].map(json),p,()=>{},s=>out.push(s))
 assert.equal(out.length,2);validarPerfil41(p)
 const antes=json(p)
 assert.throws(()=>seguir41('local',sec(4),p,()=>{throw Error('ENOSPC')}),/ENOSPC/)
 assert.equal(json(p),antes)
 assert.throws(()=>seguir41('__proto__',sec(1),p,()=>{}))
 await assert.rejects(flujo41('local',['[1,2]','[3,4,5]'],p,()=>{},()=>{}))
 assert.equal(json(p),antes)
})

import {autocalibrar41,simular41,autonomia41} from '../app/taller41.mjs'
import {readFileSync} from 'node:fs'
test('autocalibración · elige el experimento, mide y refuta la hipótesis de hilos',()=>{
 const pares=JSON.parse(readFileSync(new URL('../app/datos/calibracion41.json',import.meta.url),'utf8'))
 let medidas=0
 const r=autocalibrar41(pares,x=>{medidas++;return simular41(x)})
 assert.equal(medidas,1);assert.equal(r.pasos[0].anterior,4);assert.equal(r.pasos[0].y,1);assert.equal(r.pasos[0].refutada,true)
 assert.equal(pares.length,12)
 assert.equal(aplicar41(r.final,[[0,2,1],[2,3,2],[2,6,3]]),2)
 assert.match(autonomia41(),/refutada/)
 assert.throws(()=>autocalibrar41(pares,simular41,9))
 assert.equal(autocalibrar41(pares,()=>{throw Error()},0).pasos.length,0)
})
