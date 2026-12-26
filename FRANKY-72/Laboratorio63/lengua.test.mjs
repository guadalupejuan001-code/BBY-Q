import test from 'node:test'
import assert from 'node:assert/strict'
import {sustantivo56} from '../codigo37/app/numero56.mjs'
import {relato56} from '../codigo37/app/relato56.mjs'
import {consulta56,analizarFrase56} from '../codigo37/app/lengua56.mjs'
import {fuzzLengua} from './lengua.mjs'
import {fileURLToPath} from 'node:url'
test('Los símbolos de unidad conservan su grafía y su valor al cambiar de número',()=>{
 for(const simbolo of ['g','kg','mg','cm','m','km','L','mL','mm','s','min','h'])for(const n of [0,1,2,5,33]){
  const a=sustantivo56(n+' '+simbolo)
  assert.deepEqual([a.correcto,a.cantidad,a.numero,a.singular,a.plural],[true,n,n===1?'singular':'plural',simbolo,simbolo])
 }
 assert.equal(sustantivo56('3 paleta').correcto,false)
 assert.equal(sustantivo56('3 caja de arroz').correcto,false)
})
test('Las preguntas sobre unidades recuperan cantidades sin cruzar unidades ni complementos',()=>{
 const h=relato56()
 for(const q of ['Tengo 3 kg.','Usé 25 mL.','Tengo 6 g.'])assert.doesNotMatch(h.turno(q).texto,/No concuerdan/)
 assert.match(h.turno('¿Cuántos kg tengo?').texto,/3 kg/)
 assert.match(h.turno('¿Cuántos mL usé?').texto,/25 mL/)
 assert.match(h.turno('¿Cuántos g tengo?').texto,/6 g/)
 const r=relato56()
 r.turno('Tengo 9 kg de sal.')
 r.turno('Tengo 3 kg de maíz.')
 r.turno('Usé 2 kg de sal.')
 assert.match(r.turno('¿Cuántos kg de sal tengo?').texto,/7 kg de sal/)
 assert.match(r.turno('¿Cuántos kg de maíz tengo?').texto,/3 kg de maíz/)
})
test('Se mantiene el tratamiento y la interpretación del tiempo en frases con contexto',()=>{
 assert.equal(consulta56('Pasa usted va a leer un poema al plural'),'Ustedes van a leer un poema.')
 assert.equal(consulta56('Pasa estas alumnas leyeron sus poemas al singular'),'Esta alumna leyó sus poemas.')
 assert.equal(consulta56('Pasa ella me dice algo al plural'),'Ellas me dicen algo.')
 assert.equal(analizarFrase56('estas en casa',null,true).forma,'estás')
 assert.equal(analizarFrase56('Mañana nosotros cantamos').tiempo,'futuro')
 assert.equal(analizarFrase56('Nosotros cantamos').error,'ambiguo')
})
test('Reproduce las mutaciones de lengua con expectativas fijadas fuera del motor',async()=>{
 const r=await fuzzLengua(fileURLToPath(new URL('../',import.meta.url)))
 assert.equal(r.huella,'e8f8368398c61ba12410b42a2f3353590aa6159917608b566f4a80b923cc6a5f')
 assert.equal(r.total,6399)
 assert.deepEqual(r.fallos.slice(0,5),[])
})
