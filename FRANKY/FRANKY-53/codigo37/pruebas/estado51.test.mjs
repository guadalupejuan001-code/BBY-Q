import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {pulso50} from '../app/pulso50.mjs'

const canales=['cuenta','loto','dialogo','medidas','catalogo']
const sucesos=['verificada','conflicto','duda','verificada','correccion','faltan','fallo']
const serial=x=>JSON.parse(JSON.stringify(x))
function secuencia(n,semilla=20261216){
 let x=semilla
 function azar(limite){x=(Math.imul(x,1664525)+1013904223)>>>0;return x%limite}
 return Array.from({length:n},()=>[canales[azar(5)],sucesos[azar(7)],azar(3)])
}
function avanzar(m,[canal,evento,modo]){
 if(evento==='fallo'&&modo===2)return m.paso(canal,evento,null,true)
 return m.paso(canal,evento,modo===1?()=> 'prueba privada 810419':null)
}

test('51 · Mantiene el pronóstico exacto en un proceso Node distinto, sin incluir el contraste privado',()=>{
 const motor=pulso50()
 const r=motor.paso('cuenta','conflicto',()=> 'prueba privada 810419')
 assert.equal(r.texto,'prueba privada 810419')
 assert.equal(motor.predecir('cuenta'),.3624625)
 const json=JSON.stringify(motor.exportar())
 assert.doesNotMatch(json,/privada|810419|texto/)
 const url=new URL('../app/pulso50.mjs',import.meta.url).href
 const script=`
  import {pulso50} from ${JSON.stringify(url)}
  import {readFileSync} from 'node:fs'
  const p=pulso50()
  p.restaurar(JSON.parse(readFileSync(0,'utf8')))
  console.log(JSON.stringify([p.predecir('cuenta'),p.paso('cuenta','verificada'),p.exportar()]))
 `
 const proceso=spawnSync(process.execPath,['--input-type=module','-e',script],{input:json,encoding:'utf8',timeout:15000})
 assert.equal(proceso.status,0,proceso.stderr)
 assert.deepEqual(JSON.parse(proceso.stdout),[motor.predecir('cuenta'),motor.paso('cuenta','verificada'),motor.exportar()])
})

test('51 · Alterna los cinco canales y permuta los cortes sin cambiar decisiones, pesos ni diagnósticos',()=>{
 const datos=secuencia(2048)
 const continuo=pulso50()
 const esperado=datos.map(d=>avanzar(continuo,d))
 for(const cortes of [[1],[97,7,47,3],[3,47,7,97],[1000,18,17,68]]){
  let m=pulso50(),j=0,faltan=cortes[0]
  for(const [i,d] of datos.entries()){
   assert.deepEqual(avanzar(m,d),esperado[i])
   if(--faltan===0){
    const guardado=serial(m.exportar())
    m=pulso50()
    m.restaurar(guardado)
    faltan=cortes[++j%cortes.length]
   }
  }
  assert.deepEqual(m.exportar(),continuo.exportar())
  for(const c of canales)assert.equal(m.predecir(c),continuo.predecir(c))
 }
})

test('51 · Aísla objetos internos y restaurar null vuelve al estado inicial de los cinco canales',()=>{
 const m=pulso50(),antes=m.exportar()
 m.restaurar(serial(antes))
 for(const d of secuencia(55))avanzar(m,d)
 const guardado=m.exportar(),otro=pulso50()
 otro.restaurar(guardado)
 guardado.estado.ultimo.pesos[0]=0
 guardado.pistas.loto.historia.total=0
 guardado.pistas.cuenta.transiciones.pop()
 assert.deepEqual(m.exportar(),otro.exportar())
 m.restaurar(null)
 assert.deepEqual(m.exportar(),antes)
 assert.equal(otro.leer().n,55)
 for(const c of canales)assert.equal(m.predecir(c),.25)
})

test('51 · No adopta datos truncados, incoherentes, extraños o privados ante una corrupción',()=>{
 const m=pulso50()
 for(const d of secuencia(120))avanzar(m,d)
 const antes=m.exportar()
 const rechazar=x=>{
  assert.throws(()=>m.restaurar(x),/incompatible/)
  assert.deepEqual(m.exportar(),antes)
 }
 for(const x of [{},undefined,[],1,'',true,{version:2},JSON.parse('{"__proto__":{}}')])rechazar(x)
 let leyo=false
 const mutaciones=[
  d=>{d.version=2},d=>{d.estado.n++},d=>{d.estado.n=-1},
  d=>{d.estado.extras=d.estado.n+1},d=>{d.estado.brier=Infinity},
  d=>{d.estado.carga=-.1},d=>{d.estado.reserva=NaN},d=>{d.estado.sorpresa='0'},
  d=>{d.estado.ultimo=null},d=>{d.estado.ultimo.preferencia=!d.estado.ultimo.preferencia},
  d=>{d.estado.ultimo.base+=.01},d=>{d.estado.ultimo.doble=1e100},
  d=>{d.estado.ultimo.canal='oculto'},d=>{d.estado.ultimo.evento='charla privada'},
  d=>{d.estado.ultimo.texto='dato privado'},d=>{d.estado.ultimo.posterior=.998},
  d=>{d.pistas.cuenta.reciente.total=33},d=>{d.pistas.loto.pesos=[0,0,1]},
  d=>{d.pistas.dialogo.pesos.push(0)},d=>{d.pistas.cuenta.pesos.texto='dato privado'},
  d=>{d.pistas.cuenta.transiciones[0].total++},d=>{d.pistas.medidas.previo=2},
  d=>{delete d.pistas.medidas},d=>{delete d.pistas.catalogo.pesos[1]},
  d=>{d.pistas.cuenta.historia.dificiles=2.5},d=>{d.pistas.cuenta.historia.total=1e80},
  d=>{d.pistas.constructor=d.pistas.loto},d=>{d.pistas.__proto__={cuenta:{}}},
  d=>{Object.defineProperty(d.estado,'extra',{value:'privado'})},
  d=>{Object.defineProperty(d.pistas.dialogo.pesos,1,{get(){leyo=true;return 0}})},
  d=>{Object.defineProperty(d.estado,'reserva',{get(){leyo=true;return 1}})}
 ]
 for(const alterar of mutaciones){
  const d=serial(antes)
  alterar(d)
  rechazar(d)
 }
 assert.equal(leyo,false)
})

test('51 · Las series largas respetan el descuento, incluso con episodios casi olvidados',()=>{
 const m=pulso50()
 for(let i=0;i<45;i++)m.paso('loto','fallo',null,true)
 assert.equal(m.leer().reserva,0)
 m.restaurar(serial(m.exportar()))
 m.paso('medidas','conflicto')
 for(const evento of ['verificada','faltan','verificada']){
  for(let i=0;i<9000;i++)m.paso('medidas',evento)
  const memoria=m.exportar()
  m.restaurar(serial(memoria))
  assert.deepEqual(m.exportar(),memoria)
 }
})
