import {test} from 'node:test'
import assert from 'node:assert/strict'
import {calcular73} from '../../../codigo37/app/cursoEntrenado73.mjs'
import {problema73} from '../../../codigo37/app/resolverEnunciado73.mjs'

test('El orden de lectura no determina el signo ni el papel de los datos',()=>{
 for(let i=0;i<25;i++){
  const a=210+i,b=514-i
  const casos=[
   ['balance', {llegadas:a,salidas:b},'saldo migratorio','llegaron '+a,'salieron '+b],
   ['ion',{protones:a,electrones:b},'carga neta',a+' protones',b+' electrones'],
   ['espera',{llegada:a,inicio:b},'tiempo de espera','llegada '+a+' ms','inicio '+b+' ms'],
   ['impulso',{fuerza:-a,tiempo:b},'impulso','fuerza de -'+a+' N',b+' segundos']
  ]
  for(const [tema,entradas,objetivo,p,q] of casos)for(const [x,y] of [[p,q],[q,p]]){
   const texto=x+' y '+y+'. ¿Cuál es el '+objetivo+'?'
   const r=problema73(texto),directa=calcular73(tema,entradas)
   assert.equal(r.tema,tema,texto)
   assert.deepEqual(r.entradas,entradas)
   assert.equal(r.valor,directa.valor)
   assert.deepEqual(r.evidencia.curso,directa.evidencia)
   assert.equal(r.evidencia.asignacion[0].dato,x===p?1:2)
  }
 }
})

test('La unidad de superficie conserva la escala de los lados',()=>{
 for(const u of ['mm','cm','m','km']){
  const r=problema73('Dime el área de un rectángulo de 6 '+u+' por 7 '+u)
  assert.equal(r.unidad,u+'²')
  assert.equal(r.valor,42)
 }
})

test('Entradas fuera del dominio y peticiones ambiguas',()=>{
 for(const s of [null,undefined,[],{},'','a'.repeat(1201),'9999999999 m/s durante 5 s, ¿qué distancia recorre?',
   'Área y perímetro del rectángulo de 7 m por 8 m','Área del rectángulo de 7 cm por 8 m',
   'Durante 6 s a 3 m/s, ¿qué velocidad lleva?', 'Calcular impulso, 3.2 N durante 6 s',
   'Halla el impulso de 7 N por 8 N','Llegadas 2 y llegadas 3. ¿Qué saldo migratorio hay?',
   'Salieron 17. ¿Cuál es el saldo?','La base de un rectángulo es 4 cm. ¿Cuál es el área?']){
  const r=problema73(s)
  assert.equal(r.valor,null,String(s))
  assert.equal(r.estado,'desconocido')
  assert.equal(r.confianza,0)
 }
})
