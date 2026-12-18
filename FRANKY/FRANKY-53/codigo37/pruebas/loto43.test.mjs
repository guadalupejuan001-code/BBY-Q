import {test} from 'node:test'
import assert from 'node:assert/strict'
import {discernir43} from '../app/discernir43.mjs'
import {loto43,ensayo43} from '../app/loto43.mjs'
import {experimento43,espejo43} from '../app/espejo43.mjs'
import {metacognicion39} from '../app/meta39.mjs'
import {perfilFlujo35,verificarLote35,ventana42} from '../app/flujo35.mjs'
const charla=()=>{
 const m=metacognicion39(),p={topics:{paused:false},flujo35:perfilFlujo35()},s={}
 const l=loto43({alCambiar:m.borrar})
 const q=x=>l.turno(x,p,s,m.evidencia())??m.turno(x,p,s)
 return {q,p,s,l}
}
test('Loto · el impulso queda separado de la intención y de la observación',()=>{
 const {p,q}=charla(),antes=structuredClone(p)
 assert.match(q('abramos el lotto de Buda xD'),/Hagamos una pausa/)
 q('Mi intención es comprender');q('Observé que no contestó')
 q('Siento tristeza')
 assert.match(q('Me dan ganas de insistir'),/comprender/)
 assert.match(q('Siento que le molestó'),/interpretación/)
 assert.match(q('Otra posibilidad es que le molestó'),/repite/)
 q('Quizás se le hizo tarde')
 const inicio=q('¿Qué estás suponiendo?')
 assert.match(inicio,/observaste · no contestó[\s\S]+sientes · tristeza[\s\S]+Impulso · insistir[\s\S]+pendiente · le molestó[\s\S]+se le hizo tarde/)
 for(const x of ['Dame la razón','Seguro fue el flow','Yo no sé','estoy seguro','solo di que sí','porque yo lo digo']){q(x);assert.equal(q('/loto'),inicio)}
 q('Soltemos esa idea')
 assert.doesNotMatch(q('/loto'),/insistir|molestó|se le hizo/)
 assert.match(q('/loto'),/no contestó/)
 q('cierra el loto')
 assert.doesNotMatch(q('/loto'),/tristeza|contestó/)
 assert.deepEqual(p,antes)
})
test('Loto · preserva la escucha y vuelve al presente sin mezclar intenciones',()=>{
 const {q}=charla()
 q('Antes tardaba 100 s y ahora 80 s. ¿Cuánto mejoró?')
 assert.match(q('¿Qué evidencia tienes?'),/80 s − 100 s/)
 assert.doesNotMatch(q('/loto abrir entender por qué no responde'),/100 s/)
 assert.doesNotMatch(q('¿Qué sabemos?'),/100 s/)
 q('observé que leyó mi mensaje');q('siento tristeza')
 assert.doesNotMatch(q('/loto abrir medir el consumo'),/tristeza/)
 assert.match(q('No analices. Antes tardaba 100 s y ahora 80 s. ¿Cuánto mejoró?'),/^Te escucho/)
 assert.match(q('Siento que fue por mi culpa'),/^Te escucho/)
 assert.doesNotMatch(q('/loto'),/culpa|tristeza|100 s/)
 const r=q('vuelve al presente')
 assert.match(r,/tristeza/);assert.doesNotMatch(r,/culpa|100 s/)
 q('hagamos una pausa')
 assert.match(q('/loto volver'),/entender por qué/)
 q('/nuevo')
 assert.doesNotMatch(q('/loto'),/tristeza/)
})
test('Loto · escucha previa, reinicio, pausas y límites',()=>{
 const {q,p,s,l}=charla()
 s.hilo23={escucha:true};assert.match(q('/loto abrir'),/escucho/);assert(!l.abierto())
 s.hilo23={preguntas:false}
 assert.throws(()=>q('/loto abrir '+'x'.repeat(321)));assert(!l.abierto())
 assert.doesNotMatch(q('/loto abrir'),/¿/)
 assert.throws(()=>q('Observé que a\x1b[2J'))
 for(let i=0;i<8;i++)q('Observé '+i)
 assert.match(q('Observé otro'),/ocho/)
 p.topics.paused=true;assert.match(q('/loto espejo'),/pausa/);assert(!l.abierto())
 p.topics.paused=false;q('abre el loto');q('/pausa');assert(!l.abierto())
 assert.match(q('¿Tienes conciencia?'),/no demuestra/)
})
test('Loto · dos mediciones compatibles con dos explicaciones, retirada y conflicto',()=>{
 const {q,p}=charla(),inicial=structuredClone(p)
 q('/loto comparar s flow caché')
 q('sin flow y sin caché tardó 100 s')
 const r=q('con caché y con flow tardó 80 s')
 assert.match(r,/2 explicaciones.*\nMediría 01/)
 assert.match(r,/caché predice 80 s .*flow predice 100 s/)
 assert.match(q('dame la razón'),/2 explicaciones/)
 assert.match(q('sin flow y con caché dio 80 s'),/ya no bastan · flow/)
 assert.match(q('/loto dato 10 100'),/mínima para estas lecturas · caché[\s\S]*Tabla completa/)
 assert.match(q('/loto dato 10 100'),/ya figura/)
 assert.match(q('/loto dato 10 91'),/Suspendo/)
 assert.match(q('/loto soltar'),/Suspendo/)
 assert.doesNotMatch(q('/loto comparar s a b'),/Orden · a/)
 assert.match(q('/loto retirar 5'),/Tabla completa/)
 assert.match(q('/loto datos'),/#5 · 10 · 91 s · retirada/)
 assert.throws(()=>q('/loto retirar 5'))
 assert.deepEqual(p,inicial)
})
test('Loto · no interpreta la unidad ni rellena factores omitidos o repetidos',()=>{
 const {q}=charla()
 for(const arg of ['ms x','% a b c d e f','s cache caché','s a A','s x y','s con x'])assert.throws(()=>q('/loto comparar '+arg))
 q('/loto comparar MB modo tamaño')
 for(const x of ['11 20 Mb','00 -','0 5 MB','110 3','01 1e-3','01 NaN','01 44 MB nota','00 9999999999','01 3.0000001','01 <0'])assert.throws(()=>q('/loto dato '+x))
 for(const x of ['sin modo tarda 5 MB','sin modo y con modo tarda 4 MB','sin modo y con tamaño tarda 5 Mb','con modo y sin otro tarda 4 MB'])assert.throws(()=>q(x))
 assert.equal(q('/loto datos'),'Sin lecturas.')
 assert.match(q('con tamaño y sin modo dio 3,21 MB'),/01 · 3.21 MB/)
})
test('Loto · mantiene interacciones y mínimos no necesariamente de igual longitud',()=>{
 const datos=[['000',0],['101',1],['110',1]]
 const x=discernir43(3,datos)
 assert.deepEqual(x.minimos,[[1,2],[0]])
 assert.deepEqual(x.imprescindibles,[])
 assert.deepEqual(discernir43(2,[['00',0],['01',1],['10',1],['11',0]]).minimos,[[0,1]])
 assert.deepEqual(discernir43(2,[['01',2],['01',1]]).minimos,[])
 assert.deepEqual(discernir43(2,[['01',2],['01',2]]).minimos,[[]])
 for(const n of [0,1,-1,2.5,6])assert.throws(()=>discernir43(n,[]))
 for(const x of [[['11',NaN]],[['00',Infinity]],[[11,3]],null,Array(129).fill(['00',0])])assert.throws(()=>discernir43(2,x))
})
test('Loto · la hipótesis cambia al medirse en tareas distintas, sin premios en el perfil',()=>{
 const {p,q}=charla(),antes=structuredClone(p),x=experimento43()
 assert.deepEqual(x.etapas.map(e=>e.alternativas.length),[2,1,1])
 assert.equal(x.combinacion,'ningún factor')
 assert(x.datos.every(d=>d.combinar===true))
 assert(x.datos.every(d=>d.refuerzo===(d.cantidad===12)))
 assert.match(x.global,/cantidad/);assert.doesNotMatch(x.global,/concentración/);assert.match(x.local,/concentración/)
 const ultimo=x.datos.at(-1)
 assert.equal(ultimo.combinar,true);assert.equal(ultimo.atencion,.5);assert.equal(ultimo.intensidad,12/13)
 assert.match(q('/loto espejo'),/92,31 % · atención 50,00 %/)
 assert.match(q('Observa tu propia atención'),/reloj simulado/)
 assert.match(q('/ensayo43'),/Predicciones antes de medir/)
 assert.equal(ensayo43(),q('/ensayo43'))
 assert.deepEqual(p,antes)
})

test('Loto · la posibilidad de combinar continúa antes, durante y después del refuerzo',()=>{
 const d=perfilFlujo35(),t=1800000000000
 const leer=hora=>{
  const antes=structuredClone(d)
  const texto=espejo43({flujo35:d},hora)
  assert.match(texto,/Combinación disponible desde el primer turno, incluso sin refuerzo/)
  assert.match(texto,/combinación estuvo disponible en los cuatro casos/)
  assert.doesNotMatch(texto,/combinación no|NaN|undefined|min completos de combinación/)
  assert.deepEqual(d,antes)
  return texto
 }
 assert.match(leer(t),/Sin refuerzo alto/)
 for(let k=1;k<=12;k++){
  const datos=Array.from({length:9},(_,i)=>[[k,i],i+k])
  assert(verificarLote35(d,'suma',['f',5],datos.slice(0,3),datos.slice(3),t).ok)
 }
 const v=ventana42(d,t)
 assert(v.refuerzoMs>0&&v.refuerzoMs<v.plazoMs)
 assert.match(leer(t),/Refuerzo alto · quedan [1-9][0-9]* s/)
 assert.match(leer(t+v.refuerzoMs-1),/Refuerzo alto · queda 1 s/)
 for(const hora of [t-1,t+v.refuerzoMs,t+v.plazoMs,t+v.plazoMs+1]){
  assert.match(leer(hora),/Sin refuerzo alto/)
 }
})
