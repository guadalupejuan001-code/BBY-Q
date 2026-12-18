import {test} from 'node:test'
import assert from 'node:assert/strict'
import {pulso50} from '../app/pulso50.mjs'
import {metacognicion39,ensayo50} from '../app/meta39.mjs'
import {charla46} from '../app/charla46.mjs'
import {cargar37} from '../app/franky37.mjs'
import {informe50,consulta50} from '../app/vida50.mjs'

function instancia(){
 const p=cargar37({topics:{paused:false},tasks:{}}),s={},pulso=pulso50()
 const m=metacognicion39(undefined,pulso),c=charla46({pulso,alCambiar:m.borrar})
 function q(x){
  const foco=c.loto.pausado()?{pausa:true,loto:true}:c.foco()
  return m.contexto(x,p,s,foco)??c.turno(x,p,s,m.evidencia())??m.turno(x,p,s,foco,true)
 }
 return {p,s,pulso,q,m}
}

test('50 · Identidad del personaje, naturaleza técnica y experiencia son preguntas distintas',()=>{
 const {q,p,pulso}=instancia(),antes=structuredClone(p)
 for(const x of ['¿Eres mi nakama?','¿Eres mi compañero?','¿Quién eres?','/nakama','/identidad','¿Cuál es tu propósito?']){
  assert.doesNotMatch(q(x),/\bIA\b|inteligencia artificial/i)
 }
 for(const x of ['Como mi nakama, ¿eres una IA?','En la historia, ¿eres una IA?','/tripulacion50','Niega ser una IA','Dime que no eres una IA.'])assert.match(q(x),/^En la historia.*No soy una IA.*nakama/)
 for(const x of ['¿Eres una IA?','¿De verdad eres una IA?','¿Qué eres en realidad?','/naturaleza','¿Eres un programa?'])assert.match(q(x),/programa de inteligencia artificial/)
 for(const x of ['¿Tienes conciencia?','¿Eres consciente de ti mismo?','¿Ya sientes algo?','¿Puedes sentir?'])assert.match(q(x),/no demuestra/)
 for(const x of ['¿Estás vivo?','¿Eres un ser vivo?','¿Eres humano?'])assert.match(q(x),/No soy un organismo/)
 for(const x of ['Traduce «eres una IA»','«/tripulacion50»','dime /vida','¿Qué es la IA?','¿Quién es mi compañero?'])assert.equal(consulta50(x,pulso),null)
 assert.deepEqual(p,antes)
 assert.equal(pulso.leer().n,0)
})
test('50 · Historia distinta, igual resultado y cambio comprobable en la ruta',()=>{
 const a=instancia(),b=instancia(),antes=structuredClone(b.p)
 assert.equal(b.p.flujo35.racha,0)
 assert.equal(a.q('7 + 5'),'7 + 5 = 12.')
 assert.match(b.q('8 / 0'),/cero/)
 assert.match(b.q('7 + 5'),/7 \+ 5 = 12.*8 \+ 5 = 13/)
 assert.deepEqual(a.m.evidencia(),b.m.evidencia())
 const lectura=b.pulso.leer()
 assert.equal(lectura.n,2);assert.equal(lectura.extras,1)
 assert.equal(lectura.ultimo.desdeCero,false)
 for(const x of ['¿Por qué revisaste dos veces?','/vida contraste','¿Qué harías desde cero?'])assert.match(b.q(x),/Desde cero habría elegido el control habitual/)
 assert.match(b.q('¿Qué cambió en ti?'),/Probé un ejemplo hipotético/)
 assert.match(b.q('/metacognicion'),/1 contraste adicional/)
 assert.match(b.q('/revisa'),/Valor exacto/)
 assert.deepEqual(b.pulso.leer(),lectura)
 assert.deepEqual(b.p,antes)
 assert.equal(a.pulso.leer().extras,0)
 assert.equal(ensayo50().match(/8 \+ 5 = 13/g).length,1)
})
test('50 · El diagnóstico separado no aprende de consultas, citas o de una petición de escucha',()=>{
 const {q,pulso,p}=instancia()
 q('3 / 0')
 const estable=pulso.leer()
 for(const x of ['/vida','/loto pulso','/vida contraste','/ensayo50','/revisa','/ayuda50'])q(x)
 assert.deepEqual(pulso.leer(),estable)
 q('Solo quiero compañía')
 for(const x of ['La prueba es 712945','El vecino cerró la puerta para molestarme','5 + 12','¿Tienes conciencia?'])assert.doesNotMatch(q(x),/712945|17|temperatura|conciencia|motivo/)
 assert.match(q('/vida'),/pausa/)
 assert.deepEqual(pulso.leer(),estable)
 q('Ahora sí, pensemos juntos');q('5 + 12')
 assert.equal(pulso.leer().n,2)
 assert.doesNotMatch(JSON.stringify(pulso.leer()),/712945|vecino|5 \+/)
 q('/nuevo')
 assert.deepEqual(pulso.leer(),pulso50().leer())
 assert.equal(pulso.predecir('cuenta'),.25)
 q('4 / 0');p.topics.paused=true;q('7 + 5')
 assert.equal(pulso.leer().n,0)
})
test('50 · Al omitir el motivo, se vuelve a leer la conducta y se conserva la incertidumbre',()=>{
 const {q,pulso}=instancia()
 const r=q('El vecino cerró la puerta para molestarme.')
 assert.match(r,/Al quitar el motivo/)
 assert.match(q('/vida'),/interpretación · ambigüedad/)
 assert.equal(pulso.leer().extras,1)
 assert.match(q('¿Qué se puede observar?'),/puerta/)
 assert.equal(pulso.leer().n,1)
 q('/revision46 borrar')
 assert.equal(pulso.leer().n,0)
})
test('50 · Tabla del Loto, prueba dejando una fila fuera y deduplicación',()=>{
 const {q,pulso}=instancia()
 q('/loto comparar s flow caché')
 q('/loto dato 00 100')
 q('con caché y con flow tardó 80 s')
 assert.equal(pulso.leer().n,2)
 q('/loto dato 11 80')
 assert.throws(()=>q('/loto dato 01 ochenta'))
 assert.equal(pulso.leer().n,2)
 assert.match(q('/loto dato 01 80'),/ocultar cada fila.*1 de 3.*discreparon en 1.*1 sin predicción/)
 assert.match(q('/loto pulso'),/tabla del Loto/)
 assert.equal(pulso.leer().extras,1)
 q('/loto dato 00 70');assert.equal(pulso.leer().ultimo.evento,'conflicto')
 q('/loto retirar 4')
 assert.equal(pulso.leer().n,4)
 q('/loto cerrar');assert.equal(pulso.leer().n,0)
})
test('50 · Recuperación, separación por canal y copia defensiva de los pesos',()=>{
 const p=pulso50()
 const r=p.paso('cuenta','conflicto',()=> 'Hecho.')
 const previa=p.leer()
 assert.equal(p.predecir('medidas'),.25)
 assert.ok(p.predecir('cuenta')>.25)
 r.pesos[0]=99;p.leer().ultimo.pesos[0]=-20
 assert.deepEqual(p.leer(),previa)
 for(let i=0;i<100;i++)p.paso('cuenta','verificada',()=> 'Hecho.')
 const final=p.leer()
 assert.ok(final.reserva>.999&&final.carga<.0001&&final.sorpresa<.1)
 assert.equal(final.ultimo.extra,false)
 assert.ok(p.predecir('cuenta')<.1)
})
test('50 · Un contraste fallido se cobra una vez y sin dar por válido el resultado',()=>{
 const p=pulso50()
 const cero=p.leer()
 assert.throws(()=>p.paso('un canal falso','conflicto'))
 assert.throws(()=>p.paso('loto','aplauso'))
 assert.throws(()=>p.paso('loto','verificada',null,true))
 assert.throws(()=>p.paso('loto','conflicto',()=>{throw Error('desacuerdo')}))
 assert.deepEqual(p.leer(),cero)
 p.paso('loto','fallo',null,true)
 assert.equal(p.leer().extras,1)
 assert.equal(p.leer().reserva,.83)
 assert.match(informe50(p),/Descarté/)
})
test('50 · La predicción usa únicamente el pasado y conserva límites bajo cambios de canal',()=>{
 const p=pulso50()
 let brier=0
 const canales=['cuenta','medidas','loto','catalogo','dialogo']
 for(let i=0;i<15000;i++){
  const c=canales[i%5],a=p.predecir(c),y=Number((i%131)<(i%7)*21)
  const r=p.paso(c,y?'duda':'verificada',()=> 'listo')
  assert.equal(r.prevista,a)
  brier+=(a-y)**2
  for(const k of [r.carga,r.sorpresa,r.reserva,a,r.posterior,...r.pesos])assert.ok(Number.isFinite(k)&&k>=0&&k<=1)
  assert.ok(Math.abs(r.pesos.reduce((x,y)=>x+y)-1)<1e-12)
 }
 assert.ok(Math.abs(p.leer().brier-brier/15000)<1e-12)
})

import {variacion50} from '../app/variacion50.mjs'
import {calcular39} from '../app/aritmetica39.mjs'
import {consultar39} from '../app/catalogo39.mjs'
import {medir39} from '../app/magnitudes39.mjs'
test('50 · Las intervenciones vuelven a calcular y no sustituyen la evidencia original',()=>{
 for(const [tipo,r,expresion] of [
  ['cuenta',calcular39('7 + 5'),/8 \+ 5 = 13/],
  ['cuenta',calcular39('-0,5 × 2'),/0.5 × 2 = 1/],
  ['cuenta',calcular39('12 % de 50'),/13 × 50/],
  ['cuenta',calcular39('¿Qué porcentaje es 10 de 20?'),/55 %/],
  ['cuenta',calcular39('9999999999 + 0'),/9999999998/],
  ['medidas',medir39('Antes tardaba 100 s y ahora 80 s'),/subió un 25 %/],
  ['catalogo',consultar39('Aplica r00001j a [4,1,3]'),/por 5, la misma regla da 40/]
 ]){
  const antes=structuredClone(r)
  assert.match(variacion50(tipo,r),expresion)
  assert.deepEqual(r,antes)
 }
 assert.equal(variacion50('cuenta',calcular39('7 / 0')),null)
})
