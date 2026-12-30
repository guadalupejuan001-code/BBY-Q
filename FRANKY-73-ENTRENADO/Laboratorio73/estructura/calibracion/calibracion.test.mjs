import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {calibrarDialogo73} from '../../../codigo37/app/ajustarConfianzaDialogo73.mjs'
import {rasgosConfianza73,probabilidad73} from '../../../codigo37/app/rasgosConfianzaDialogo73.mjs'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
import {medidas,comparar} from './medir.mjs'
import {paneles,acierta} from './paneles.mjs'
import {entrenamiento,comprobarUnicos} from './entrenar.mjs'
import {entrenar} from './ajuste.mjs'
import {sha} from './observar.mjs'

const leer=r=>readFileSync(new URL('../../../'+r,import.meta.url),'utf8')
const modelo=JSON.parse(leer('codigo37/app/datos/confianzaDialogo73.json'))
const registros=n=>leer('Pruebas73/estructura/calibracion/'+n+'.jsonl').trimEnd().split('\n').map(s=>JSON.parse(s))
const pregunta='¿Dónde vive Nadia?'
const filas=Object.freeze([Object.freeze({i:1,j:1,s:'Nadia vive en Ronda'})])
const r=Object.freeze({valor:'Ronda',texto:'Ronda.',confianza:.78,estado:'conocido',pasos:1,
 evidencia:Object.freeze([Object.freeze({turno:1,clausula:1,contenido:filas[0].s})])})

test('Preserva una respuesta inmutable, identifica el ajuste y evita la doble calibración',()=>{
 const nuevo=calibrarDialogo73(pregunta,filas,r)
 assert.notEqual(nuevo,r)
 for(const [k,v] of Object.entries(r))if(k!=='confianza')assert.equal(nuevo[k],v)
 assert.equal(nuevo.confianzaOriginal,r.confianza)
 assert.equal(nuevo.calibracion.huella,modelo.huella)
 assert.equal(nuevo.confianza,probabilidad73(rasgosConfianza73(pregunta,filas,r),modelo))
 assert.deepEqual(calibrarDialogo73(pregunta,filas,nuevo),nuevo)
 assert(!JSON.stringify(nuevo.calibracion).includes('Nadia'))
})

test('Abstenciones, contradicciones y resultados sin puntuación continúan intactos',()=>{
 for(const estado of ['desconocido','ambiguo','contradiccion']){
  const antes={estado,valor:null,confianza:0,pregunta:'¿Qué dato falta?'}
  const despues=calibrarDialogo73(pregunta,filas,antes)
  assert.notEqual(antes,despues)
  assert.deepEqual(antes,despues)
 }
 for(const objeto of [null,{valor:'dato'},{confianza:.5}])
  assert.deepEqual(calibrarDialogo73(pregunta,filas,objeto),objeto)
 for(const valor of [0,false]){
  const copia=calibrarDialogo73(pregunta,filas,{...r,valor})
  assert.equal(copia.valor,valor)
  assert.equal(copia.confianzaOriginal,r.confianza)
 }
})

test('Renombrar entidades y cambiar los campos ajenos al modelo no revela la etiqueta',()=>{
 const a=rasgosConfianza73(pregunta,filas,r)
 const b=rasgosConfianza73('¿Dónde vive Saida?',[{i:1,j:1,s:'Saida vive en Siero'}],{
  ...r,valor:'Siero',evidencia:[{turno:1,clausula:1,contenido:'Saida vive en Siero',metodo:'otro'}],
  texto:'Siero.',objetivo:'otra cosa',ok:false,panel:99})
 assert.deepEqual(a,b)
 assert.deepEqual(Object.keys(a),Object.keys(modelo.pesos))
 assert.ok(Object.values(a).every(Number.isFinite))
})

test('La evidencia antigua y una revisión posterior producen rasgos diferentes',()=>{
 const despues=[...filas,{s:'Me equivoqué, se mudó a otra ciudad',i:2,j:1}]
 const x=rasgosConfianza73(pregunta,despues,r)
 assert.equal(x.revisionPosterior,1)
 assert.equal(x.indefinidoPosterior,1)
 assert.ok(calibrarDialogo73(pregunta,despues,r).confianza<calibrarDialogo73(pregunta,filas,r).confianza)
})

test('El oráculo examina el valor y conserva como errores las afirmaciones sobre controles',()=>{
 const o={objetivo:'Lérida|Lleida',rival:'Reus'}
 assert.equal(acierta('en Lerida',o),true)
 assert.equal(acierta('Lleida o Reus',o),false)
 assert.equal(acierta('Lérida',{objetivo:null}),false)
 assert.equal(acierta(null,o),null)
})

test('Separación de familias, diálogos completos y registros de ajuste',()=>{
 const a=entrenamiento(),b=paneles(true)
 comprobarUnicos([...a,...b])
 const familias=new Set(a.map(c=>c.familia))
 assert.ok(!b.some(c=>familias.has(c.familia)))
 for(const [casos,n] of [[a,'desarrollo'],[b,'validacion']]){
  const lineas=registros(n)
  assert.equal(lineas.length,casos.length)
  for(const [i,c] of casos.entries()){
   assert.equal(lineas[i].id,c.id)
   assert.equal(lineas[i].entrada,sha(JSON.stringify(c.turnos)))
   if(!lineas[i].motivo)assert.equal(lineas[i].ok,acierta(lineas[i].valor,c))
  }
 }
})

test('Las filas de ajuste reproducen el modelo distribuido y las predicciones de validación',()=>{
 const d=registros('desarrollo').filter(c=>c.ok!==null)
 assert.equal(d.length,modelo.ejemplos)
 assert.equal(sha(JSON.stringify(d.map(c=>[c.id,c.entrada,c.x,c.ok]))),modelo.huella)
 const m=entrenar(d,modelo.lambda)
 assert.equal(m.sesgo,modelo.sesgo)
 assert.deepEqual(m.pesos,modelo.pesos)
 for(const c of registros('validacion'))if(c.ok!==null)assert.equal(probabilidad73(c.x,m),c.p)
})

test('Los empates se prorratean y las abstenciones afectan sólo la cobertura',()=>{
 const datos=[{ok:true,p:1,original:.8},{ok:false,p:0,original:.8},{ok:null}]
 const m=medidas(datos)
 assert.equal(m.brier,0)
 assert.equal(m.ece,0)
 assert.equal(m.alta.n,1)
 assert.equal(m.alta.cobertura,.333333)
 assert.equal(comparar(datos).igualCobertura[0].antes.erroresEsperados,.5)
})

test('Genesis conserva el texto, la evidencia y el valor en la consulta posterior',async()=>{
 const g=crearGenesis72({},()=>{throw Error('Persistencia inesperada')})
 await g.turno(filas[0].s+'.')
 assert.equal(g.detalle()?.calibracion,undefined)
 const texto=await g.turno(pregunta)
 const d=g.detalle()
 assert.equal(d.texto,texto)
 assert.equal(d.valor.toLowerCase(),'ronda')
 assert.equal(d.calibracion.huella,modelo.huella)
 assert.ok(Number.isFinite(d.confianzaOriginal))
 assert.deepEqual(JSON.parse(await g.turno('/evidencia72')),JSON.parse(JSON.stringify(d)))
 await g.turno('/nuevo')
 assert.equal(g.detalle(),null)
})
