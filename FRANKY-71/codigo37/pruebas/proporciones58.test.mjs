import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarProporciones58} from '../app/proporciones58.mjs'
import {red} from '../app/conexiones57.mjs'
const interpretar=(enunciados,pregunta,extra={})=>interpretarProporciones58(pregunta,{enunciados,...extra})
function resolver(enunciados,pregunta,extra){
 const xs=interpretar(enunciados,pregunta,extra)
 assert.equal(xs.length,1,pregunta)
 assert.equal(xs[0].tipo,'proporcion')
 assert.equal(xs[0].verificado,true)
 assert(xs[0].fuentes.length>=2)
 assert(xs[0].criterios.length>=2)
 return xs[0].respuesta
}
test('La capacidad solo indica asistencia si se declara ocupación completa',()=>{
 const c='Cada grada tiene capacidad para ocho personas.'
 assert.match(resolver([c,'Se llenaron cinco gradas.'],'¿Cuánta gente asistió?'),/^40 personas/)
 assert.deepEqual(interpretar([c,'Hay dos gradas parcialmente ocupadas.'],'¿Cuánta gente asistió?'),[])
 assert.deepEqual(interpretar([c,'Se llenaron tres cabinas.'],'¿Cuántas personas asistieron?'),[])
 assert.deepEqual(interpretar([c,'Se llenaron tres gradas.'],'¿Cuántas entradas se vendieron?'),[])
 assert.match(resolver([c,'Hay cinco gradas.'],'¿Cuántas personas caben?'),/^40 personas/)
})
test('La proporción distingue la unidad de la base y pregunta por un grupo incompleto',()=>{
 const c='Me regalan dos estampas por cada cuatro puntos.'
 assert.match(resolver([c,'Tengo veinte puntos.'],'¿Cuántas estampas me dan?'),/^10 estampas/)
 assert.match(resolver([c],'Llevo doce puntos. ¿Cuántas estampas me regalarán?'),/^6 estampas/)
 assert.match(interpretar([c,'Llevo siete puntos.'],'¿Cuántas estampas me darán?')[0].duda,/grupo incompleto/)
 assert.deepEqual(interpretar([c,'Tengo veinte monedas.'],'¿Cuántas estampas me dan?'),[])
 assert.deepEqual(interpretar([c,'Tengo veinte puntos.'],'¿Cuántos sellos obtengo?'),[])
})
test('Los envases deben ser enteros e indicamos si es imposible adquirir la cantidad exacta',()=>{
 const c='Los vasos vienen en cajas de seis unidades.'
 assert.match(resolver([c,'Necesitamos trece vasos.'],'¿Cuántas cajas hay que comprar?'),/^3 cajas.*5 vasos de más/)
 assert.match(resolver([c,'Quiero exactamente trece vasos.'],'¿Cuántas cajas compro?'),/^No se puede.*3 cajas/)
 assert.match(resolver([c,'Quiero exactamente doce vasos.'],'¿Cuántas cajas compro?'),/^2 cajas/)
 assert.deepEqual(interpretar([c,'Quiero 7 tapas.'],'¿Cuántas cajas compro?'),[])
 assert.deepEqual(interpretar([c,'Quiero 7 vasos.'],'¿Cuántos cubos compro?'),[])
})
test('El saldo después del supuesto se calcula sin escribir nada en el inventario',()=>{
 const r=red({}, {}, [], [{tema:'avión',v:'tiene 4 aspas'}])
 const foto=structuredClone([...r.piezas])
 const ctx={r,cantidadActual:d=>d==='aspas'?27:null}
 const a=Object.freeze(['Tengo veintisiete aspas.'])
 assert.match(resolver(a,'Si fabrico cinco aviones, ¿cuántas aspas me sobran?',ctx),/sobrarían 7 aspas/)
 assert.match(resolver(a,'Si fabrico nueve aviones, ¿cuántas aspas me faltarían?',ctx),/faltarían 9 aspas/)
 assert.match(interpretar(a,'Si fabrico cinco aviones, ¿cuántas aspas me sobran?',{r})[0].duda,/cantidad disponible/)
 assert.deepEqual(interpretar(a,'¿Cuántas aspas necesitan cinco aviones?',ctx),[])
 assert.deepEqual([...r.piezas],foto)
})
test('Distinguir dos variantes y sumar por la unidad común con las clases en cualquier orden',()=>{
 const c='Cada cinta morada lleva seis flores y cada amarilla lleva ocho flores.'
 const q='¿Cuántas flores necesito en total?'
 for(const orden of ['Hago diez moradas y seis amarillas.','Hago seis amarillas y diez moradas.','Hago seis cintas amarillas y diez cintas moradas.']){
  assert.match(resolver([c,orden],q),/^108 flores/)
 }
 assert.deepEqual(interpretar([c,'Hago seis verdes y tres moradas.'],q),[])
 assert.deepEqual(interpretar([c,'Hago seis amarillas y tres moradas.'],'¿Cuántos hilos necesito en total?'),[])
 assert.deepEqual(interpretar([c.replace('ocho flores','ocho listones'),'Hago seis amarillas y tres moradas.'],q),[])
})
test('No convertir deseos dudosos, aforos diferentes o cifras inválidas en hechos',()=>{
 const c='Cada torre tiene capacidad para 7 personas.'
 const q='¿Cuántas personas entraron?'
 assert.deepEqual(interpretar([c,'Si se llenaron tres torres.'],q),[])
 assert.deepEqual(interpretar([c,'Se llenaron 2.5 torres.'],q),[])
 assert.match(interpretar([c,'Cada torre tiene capacidad para 12 personas.','Se llenaron tres torres.'],q)[0].duda,/varias cantidades/)
 assert.deepEqual(interpretar(['Cada torre tiene capacidad para 999999999 personas.','Se llenaron 999999999 torres.'],q),[])
})

test('Una unidad no mencionada, una ubicación distinta o dos cantidades bloquean la lectura',()=>{
 const d=['Me dan cuatro monedas por cada cinco puntos.','Llevo cuarenta puntos.']
 assert.deepEqual(interpretar(d,'¿Cuántas monedas ganaré por diez tarjetas?'),[])
 assert.deepEqual(interpretar(d,'Si tengo 18 puntos y 10 puntos, ¿cuántas monedas me dan?'),[])
 assert.match(resolver(d,'¿Cuántas monedas ganaré por diez puntos?'),/^8 monedas/)
 assert.deepEqual(interpretar(['Los botones vienen en cajas de siete unidades.','Necesito 35 botones.'],'Para comprar 42 flores ¿cuántas cajas compro?'),[])
 assert.deepEqual(interpretar(['Cada mesa tiene sitio para ocho personas.','Se llenaron seis mesas.'],'¿Cuánta gente hubo en la boda de Lola?'),[])
})
