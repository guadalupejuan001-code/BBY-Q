import assert from 'node:assert/strict'
import {test} from 'node:test'
import {porMagnitudes73 as resolver,despejar73} from '../../../codigo37/app/invertirMagnitudes73.mjs'
import {readFileSync} from 'node:fs'
const modelos=JSON.parse(readFileSync(new URL('../../../codigo37/app/datos/dimensiones73.json',import.meta.url)))

test('Las magnitudes se reordenan sin alterar el cálculo y se reconoce una incógnita inversa',()=>{
 for(const [q,y,u] of [
  ['Un coche viaja 15 s y cubre 240 m. ¿Cuál es su velocidad?',16,'m/s'],
  ['Un objeto de 14 kg acelera a 2 m/s². ¿Qué fuerza neta experimenta?',28,'N'],
  ['Una caja ejerce 300 N sobre una base de 15 m². ¿Qué presión soporta?',20,'Pa'],
  ['En un motor de corriente continua, la potencia es de 72 W y el voltaje de 12 V. ¿Cuántos amperios consume?',6,'A'],
  ['Viajan 63 bytes en 7 s. ¿Cuál es la tasa en bytes/s?',9,'byte/s'],
  ['Se observan 64 ciclos en 8 s. ¿Cuántos hercios?',8,'Hz'],
  ['Hay 14 g y un valor de 7 g/mol. ¿Cuántos moles son?',2,'mol'],
  ['La lámpara emplea 24 V con 6 A. ¿Cuál es su potencia?',144,'W'],
  ['Una resistencia de 91 Ω se conecta en serie con otra de 13 Ω. ¿Cuál es la resistencia total?',104,'Ω']
 ]){
  const r=resolver(q)
  assert.equal(r?.valor,y,q);assert.equal(r.unidad,u)
  assert.equal(r.evidencia.verificacion[r.evidencia.incognita],y)
 }
})
test('Se abstiene ante divisores nulos, decimales, datos de más, unidades incompatibles y alternativas',()=>{
 for(const q of ['0 m en 0 s. ¿Qué rapidez media tiene?', '4 V o 5 A. ¿Qué potencia?', '24 V y 6 A. ¿Qué energía mide en vatios?',
  '1 V con 4 A. ¿Cuántos ohmios?', '23,1 m en 3 s. ¿Qué rapidez?', '10 m y 5 s. ¿Qué velocidad y tiempo?',
  'Dos valores de 4 Ω y 2 Ω. ¿Qué resistencia?', 'Hay 11 s y 6 m/s². ¿Qué velocidad?', '12 m en 3 s y 2 s. ¿Velocidad?'])
  assert.equal(resolver(q),null,q)
})
test('Cada ecuación con magnitudes distintas permite restituir cada término desde un dato de control nuevo',()=>{
 for(const m of modelos){
  const [a,b,c]=m.unidades
  if(a===b)continue
  const datos=[{unidad:a,valor:397},{unidad:b,valor:67},{unidad:c,valor:26599}]
  for(const [i,d] of datos.entries()){
   const r=despejar73(m,datos.filter((_,j)=>j!==i).reverse(),d.unidad)
   assert.equal(r[0]?.valor,d.valor,m.nombre)
  }
 }
})
