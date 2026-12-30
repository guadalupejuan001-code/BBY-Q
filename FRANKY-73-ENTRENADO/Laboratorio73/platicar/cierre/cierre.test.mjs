import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {normal59} from '../../../codigo37/app/indice59.mjs'
import {cierre73} from '../../../codigo37/app/despedir73.mjs'
import {ajustar} from './ajustar.mjs'
import {entrenamiento} from './ejemplos.mjs'
import {validacion} from './validacion.mjs'
import {medir} from './medir.mjs'

const leer=ruta=>JSON.parse(readFileSync(new URL(ruta,import.meta.url),'utf8'))

test('la validación no aporta frases al entrenamiento, aun cambiando el contexto',()=>{
 const usadas=new Set(entrenamiento.map(f=>normal59(f.q)))
 for(const {q} of validacion)assert.ok(!usadas.has(normal59(q)),q)
})
test('pesos y evaluación reproducibles',()=>{
 assert.deepEqual(ajustar(entrenamiento).pesos,leer('../../../codigo37/app/datos/despedir73.json'))
 const resultado=medir()
 assert.deepEqual(resultado,leer('./resultado.json'))
 assert.ok(resultado.validacion.precision>.9)
 assert.ok(resultado.validacion.sensibilidad>.85)
})
test('no escribe en el historial ni convierte una mención en un cierre',()=>{
 const historia=Object.freeze([Object.freeze({tipo:'relato',q:'Te platico lo de mi vecino.'})])
 for(const q of ['La última línea decía «me retiro».','No me voy todavía, oye.', '¿Qué te sugiere la palabra adiós?', 'Gracias por aclararme la duda.','Ya me voy a quedar a cenar con mi hermana.']){
  assert.equal(cierre73(q,historia).cerrar,false,q)
 }
 for(const q of ['¡Chau, Franky!','Lo continuamos mañana.','Gracias por escucharme esta noche.','Voy a acostarme en un momento. Me hizo bien charlar.']){
  assert.equal(cierre73(q,historia).cerrar,true,q)
 }
})
test('despedida recíproca frente a un acuerdo',()=>{
 const q='Igualmente, compañero'
 assert.equal(cierre73(q,[{tipo:'despedida'}]).cerrar,true)
 assert.equal(cierre73(q,[{tipo:'acuerdo'}]).cerrar,false)
})
test('entradas sin evidencia',()=>{
 for(const q of ['',undefined,{},'   ','a'.repeat(2049)])assert.deepEqual(cierre73(q),{cerrar:false,puntuacion:0})
})
