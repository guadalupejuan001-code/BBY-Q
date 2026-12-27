import assert from 'node:assert/strict'
import {test} from 'node:test'
import {spawnSync} from 'node:child_process'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'
import {hilo71} from '../codigo37/app/hilo71.mjs'

function dialogo(...turnos){
 const m=crearSemantica72()
 for(const q of turnos)m.turno(q)
 const preguntar=q=>{assert.ok(m.turno(q),q);return m.detalle()}
 return {m,preguntar}
}
test('La evidencia conserva tiempos, procedencia y correcciones fuera de orden',()=>{
 const m=crearSemantica72()
 m.hecho('Nár','en','duna',{tiempo:7,fuente:'croquis'})
 m.hecho('nar','en','muelle',{tiempo:-4})
 m.hecho('nar','en','arco',{tiempo:7,perspectiva:'Xi'})
 assert.equal(m.consulta('NAR','en',null,{tiempo:0}).valor,'muelle')
 assert.equal(m.consulta('Nár','en',null,{tiempo:-5}).estado,'desconocido')
 assert.equal(m.consulta('nar','en').evidencia[0].fuente,'croquis')
 assert.equal(m.hecho('nar','en','río',{tiempo:7}).estado,'contradiccion')
 assert.equal(m.consulta('nar','en').valor,null)
 assert.equal(m.consulta('nar','en',null,{perspectiva:'Xi'}).valor,'arco')
 m.hecho('nar','en','mar',{tiempo:7,corregir:true})
 assert.equal(m.consulta('nar','en').valor,'mar')
 assert.equal(m.consulta('nar','en','duna').valor,false)
 assert.equal(m.exportar().hechos.length,5)
})
test('Negación, orden estricto, ciclo y transitividad con evidencia',()=>{
 const m=crearSemantica72()
 m.hecho('a','antes','b');m.hecho('b','antes','c')
 const d=m.consulta('a','antes','c')
 assert.equal(d.valor,true);assert.deepEqual(d.evidencia.map(x=>x.id),[1,2])
 assert.equal(m.consulta('c','antes','a').valor,false)
 m.hecho('c','antes','a')
 assert.equal(m.consulta('a','antes','b').estado,'contradiccion')
 m.hecho('z','lleva','ámbar',{positivo:false})
 assert.equal(m.consulta('z','lleva','ambar').valor,false)
 assert.equal(m.consulta('z','lleva','oro').valor,null)
 m.hecho('z','lleva','ámbar')
 assert.equal(m.consulta('z','lleva','ambar').estado,'contradiccion')
})
test('Una intervención se limita al escenario y no presupone causas exhaustivas',()=>{
 const m=crearSemantica72()
 m.hecho('nieve','causa','corte');m.hecho('corte','causa','demora')
 m.hecho('niebla','causa','demora')
 assert.equal(m.predecir('demora',{presentes:['nieve']}).valor,true)
 assert.equal(m.predecir('demora',{presentes:['nieve'],ausentes:['corte','niebla']}).valor,null)
 assert.equal(m.predecir('demora',{presentes:['nieve'],ausentes:['corte','niebla'],cerrado:true}).valor,false)
 assert.equal(m.predecir('demora',{presentes:['nieve'],ausentes:['nieve']}).estado,'contradiccion')
 assert.equal(m.predecir('demora',{presentes:['nieve']}).valor,true)
 assert.equal(m.exportar().hechos.length,3)
})
test('Analogía directa, inversa y subdeterminada',()=>{
 const m=crearSemantica72()
 m.hecho('vela','aprovecha','viento');m.hecho('turbina','aprovecha','agua')
 assert.equal(m.analogia('viento','vela','agua').valor,'turbina')
 assert.equal(m.analogia('vela','viento','turbina').valor,'agua')
 m.hecho('turbina','aprovecha','vapor')
 assert.equal(m.analogia('vela','viento','turbina').estado,'ambiguo')
})
test('Dos testigos de un traslado y una persona ausente',()=>{
 const {preguntar}=dialogo('Itza dejó el sextante en la mesa.',
  'Luno y Ena vieron que moví el sextante de la mesa al maletín.',
  'Mientras ella no miraba lo pasé al armario.')
 assert.equal(preguntar('¿Dónde cree Itza que está el sextante?').valor,'mesa')
 assert.equal(preguntar('¿Dónde buscará Luno el sextante?').valor,'maletín')
 assert.equal(preguntar('¿Dónde cree Ena que está el sextante?').valor,'maletín')
 assert.equal(preguntar('¿Dónde estaba el sextante antes?').valor,'maletín')
 assert.equal(preguntar('¿Dónde está ahora el sextante?').valor,'armario')
 assert.equal(preguntar('¿Dónde cree Max que está el sextante?').estado,'desconocido')
})
test('Una creencia no altera los hechos y una pregunta no enseña su respuesta',()=>{
 const {m,preguntar}=dialogo('Zoé piensa que el prisma está en la galería.', 'El prisma está en el jardín.')
 assert.equal(preguntar('¿Dónde piensa Zoé que está el prisma?').valor,'galería')
 assert.equal(preguntar('Dime dónde está el prisma').valor,'jardín')
 assert.equal(m.exportar().hechos.length,2)
})
test('Las alternativas lógicas no autorizan afirmar la recíproca',()=>{
 const {m,preguntar}=dialogo('Para cruzar se exige un sello.', 'Luna tiene un sello.')
 assert.equal(preguntar('¿Puede cruzar Luna?').valor,null)
 m.turno('Dani no tiene ninguno.')
 assert.equal(preguntar('¿Puede cruzar Dani?').valor,false)
 const b=dialogo('Para saltar basta una capa.', 'Max tiene dos.')
 assert.equal(b.preguntar('¿Puede saltar Max?').valor,true)
})
test('Restricciones de tiempo y cambio de unidad',()=>{
 const {preguntar}=dialogo('El velero sale a las 12:30. Son las 12:05. El taxi tarda 30 minutos.')
 const r=preguntar('¿Alcanzo el velero?')
 assert.equal(r.valor,false);assert.equal(r.evidencia.length,3)
 assert.match(r.texto,/5 minutos/)
})
test('La grafía nominal tiene prioridad sobre una posible errata',()=>{
 const {preguntar}=dialogo('llego colocó el noto en la sala.', 'puse dejó el noto en el sige.')
 assert.equal(preguntar('donde esta el noto?').valor,'sige')
})
test('Pausa, borrado y privacidad interrumpen las referencias',()=>{
 const {m}=dialogo('La roca está en el vaso.')
 assert.equal(m.turno('La roca está en el mar.',true),null)
 assert.deepEqual(m.exportar().hechos,[])
 m.turno('No guardes esto, el pin está en el bolso.')
 assert.equal(m.exportar().hechos.length,0)
 assert.equal(m.turno('Hola'),null)
 assert.equal(m.turno('/ayuda71'),null)
 m.turno('El zafiro está en la cueva.')
 m.turno('/nuevo')
 assert.equal(m.exportar().hechos.length,0)
})
test('Las expresiones de cálculo, plan y roles previos llegan al hilo 71',()=>{
 const s=crearSemantica72(),f=hilo71({},()=>{})
 const t=q=>s.turno(q)??f(q)
 t('Para limpiar 4 cristales necesito 8 trapos.')
 assert.match(t('Con 12 trapos, ¿cuántos cristales completos puedo limpiar?'),/^6 /)
 t('Quien recibe es voko.');t('Eva envió un libro a Sol.')
 assert.match(t('¿Quién fue voko en este envío?'),/^Sol es /)
 t('Planeaba pedir una sopa pero terminé pidiendo un té.')
 t('Corrijo, mi plan era una ensalada.')
 assert.match(t('¿Qué planeaba pedir?'),/ensalada/)
})
test('Exportación, validación atómica y recuperación en otro proceso',()=>{
 const {m}=dialogo('Mara guardó el índice en el cofre.')
 const datos=m.exportar(),antes=structuredClone(datos)
 datos.hechos.push({sujeto:'x',relacion:'en',objeto:'y',tiempo:0.5})
 assert.throws(()=>m.cargar(datos))
 assert.deepEqual(m.exportar(),antes)
 const ruta=new URL('../codigo37/app/semantica72.mjs',import.meta.url)
 const codigo=`import {crearSemantica72} from ${JSON.stringify(ruta.href)}
 import fs from 'node:fs'
 const m=crearSemantica72();m.cargar(JSON.parse(fs.readFileSync(0,'utf8')))
 m.turno('Mientras ella estaba fuera lo moví al estante.')
 const consultar=q=>{m.turno(q);return m.detalle().valor}
 console.log(JSON.stringify([consultar('¿Dónde buscará Mara el índice?'),consultar('¿Dónde está el índice?')]))`
 const r=spawnSync(process.execPath,['--input-type=module','-e',codigo],{input:JSON.stringify(antes),encoding:'utf8',timeout:10000})
 assert.equal(r.status,0,r.stderr)
 assert.deepEqual(JSON.parse(r.stdout),['cofre','estante'])
})
