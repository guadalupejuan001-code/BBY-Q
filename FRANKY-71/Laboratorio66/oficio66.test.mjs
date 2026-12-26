import test from 'node:test'
import assert from 'node:assert/strict'
import {entrenar66,reconocer66,validarOficio66} from '../codigo37/app/oficio66.mjs'
const ensayo=entrenar66(6601)
const despues=ensayo.propuesta
test('Las seis tareas tienen indicios básicos disponibles antes de practicar',()=>{
 for(const [t,c] of [
  ['¿Dónde arranca el proyecto?', 'mapa'],
  ['¿Por qué no compila la app?','diagnostico'],
  ['Pz crea una calcu oscura sin historial','crear'],
  ['Repara la función de Python con estos casos','reparar'],
  ['Comprueba la calculadora','verificar'],
  ['¿Qué hiciste en tu última tarea?','explicar']
 ])for(const m of [null,despues])assert.equal(reconocer66(t,m).intencion,c,t)
})
test('Una práctica mejora la cobertura. No se guardan las frases ni se aplican operaciones',()=>{
 assert.ok(ensayo.aceptar)
 assert.ok(ensayo.despues>ensayo.antes)
 assert.equal(ensayo.perdidas,0)
 assert.equal(ensayo.total,ensayo.practica.total+ensayo.control.total)
 assert.equal(ensayo.control.perdidas,0)
 assert.ok(ensayo.control.despues>ensayo.control.antes)
 assert.deepEqual(Object.keys(despues).sort(),['pesos','semilla','version'])
 assert.ok(despues.pesos.flat().every(Number.isInteger))
 const nuevo=JSON.parse(JSON.stringify(despues)),antes=JSON.stringify(nuevo)
 assert.ok(validarOficio66(nuevo))
 let ganadas=0
 for(const [frase,k] of [
  ['Ármame una calcu para mi cel con historial','crear'],
  ['Dibuja un árbol de mi proyecto de meteorología','mapa'],
  ['Compón mi fórmula con estos casos','reparar'],
  ['Coteja la salida de mi proyecto de números enteros','verificar']
 ]){
  const t=reconocer66(frase,nuevo)
  assert.equal(t.intencion,k,frase)
  assert.ok(t.confianza>0&&t.confianza<=1)
  if(!reconocer66(frase).intencion)ganadas++
 }
 assert.ok(ganadas>=3)
 assert.equal(JSON.stringify(nuevo),antes)
 assert.equal(entrenar66(6601,nuevo).aceptar,false)
})
test('Negaciones, citas, peticiones dobles y temas desconocidos provocan abstención',()=>{
 const ejemplos=['No me hagas esa calculadora','Olvídate de corregir la función','Ni se te ocurra probar la app',
  'Ella me dijo “crea una calculadora”','Pruébala y repara la función Python','corrige mi función o crea una calcu',
  'Compón y verifica la función','Dame un mapa del proyecto y prueba la calculadora','Cancela el diagnóstico',
  'Actualiza el pronóstico del tiempo','Quiero una bici','Borra el código','¿Qué es una calculadora?',
  'Mi proyecto tiene una calculadora','abre una calculadora','4 + 5 en la calculadora',null,{},'','z'.repeat(421)]
 for(const v of ejemplos)for(const m of [null,despues]){
  const r=reconocer66(v,m)
  assert.equal(r.intencion,null,String(v));assert.equal(r.confianza,0)
 }
})
test('Los ajustes se reproducen por semilla y rechazan alteraciones',()=>{
 assert.deepEqual(ensayo,entrenar66(6601))
 assert.ok(validarOficio66(undefined)&&validarOficio66(null))
 for(const semilla of [-1,2.1,NaN,4294967296,'1'])assert.throws(()=>entrenar66(semilla))
 for(const semilla of [0,42,729,4294967295]){
  const r=entrenar66(semilla)
  assert.ok(validarOficio66(r.propuesta))
  if(r.aceptar)assert.ok(!r.perdidas&&r.despues>r.antes)
 }
 for(const campo of [
  {semilla:'12'},{version:0},{extra:1},{pesos:[]},{pesos:null},{pesos:[[],...despues.pesos.slice(1)]}
 ]){
  const m={...despues,...campo}
  assert.equal(validarOficio66(m),false)
  assert.throws(()=>entrenar66(9,m))
 }
 const copia=structuredClone(despues)
 copia.pesos[0][0]++
 assert.equal(validarOficio66(copia),false)
})
