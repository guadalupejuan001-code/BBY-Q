import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverEstadistica59 as resolver,conceptosEstadistica59 as fichas} from '../app/estadistica59.mjs'
import {conceptosMetodo59} from '../app/metodo59.mjs'
import {conceptosMatematica59} from '../app/matematica59.mjs'

function respuesta(s){
 const r=resolver(s)
 assert.ok(r?.respuesta,s+' → '+JSON.stringify(r))
 assert.ok(r.metodo&&r.datos.length&&r.datos.every(x=>typeof x==='string'&&x.length>0),s)
 assert.ok(fichas.some(f=>f.nombre===r.tema&&f.fuente===r.fuente),s)
 assert.doesNotMatch(r.respuesta,/NaN|Infinity|undefined|null/)
 return r
}
function valor(s,x,unidad){
 const r=respuesta(s)
 assert.ok(Number.isFinite(r.valor)&&Math.abs(r.valor-x)<=1e-10*Math.max(1,Math.abs(x)),s+' → '+r.respuesta+' esperaba '+x)
 if(unidad)assert.equal(r.unidad,unidad,s)
 return r.respuesta
}
function duda(s,re=/./){
 const r=resolver(s)
 assert.ok(r?.duda&&!r.respuesta&&r.valor===undefined,s+' → '+JSON.stringify(r))
 assert.match(r.duda,re)
}
function delegar(...qs){
 for(const s of qs)assert.equal(resolver(s),null,String(s))
}

test('Las fichas amplían el catálogo y conectan con conceptos existentes',()=>{
 const anteriores=[...conceptosMetodo59,...conceptosMatematica59]
 const nombres=new Set([...fichas,...anteriores].map(f=>f.nombre))
 const ids=new Set(fichas.map(f=>f.id))
 assert.equal(ids.size,fichas.length)
 assert.ok(fichas.length>=10&&fichas.length<=18)
 for(const f of fichas){
  assert.equal(f.area,'ciencias')
  assert.match(f.id,/^est-[a-z0-9-]+$/)
  assert.ok(!anteriores.some(v=>v.nombre===f.nombre),f.nombre)
  assert.ok(f.alias.length&&f.conexiones.length&&[f.ejemplo,f.explicacion,f.limite].every(s=>s.length>20))
  assert.equal(new URL(f.fuente).protocol,'https:')
  for(const nombre of f.conexiones)assert.ok(nombres.has(nombre)&&nombre!==f.nombre,f.nombre+' → '+nombre)
 }
})
test('Los conteos se comparan por sus tasas y por denominadores explícitos',()=>{
 const s=valor('Compara los aciertos del control 14/20 y prueba 18/20',20,'puntos porcentuales')
 assert.match(s,/70 %.*90 %.*20 puntos porcentuales/)
 assert.match(s,/causalidad/)
 valor('Grupo A acertó 7 de 10 y grupo B 9 de 12. ¿Cuál tuvo mejor tasa?',5)
 valor('Compara grupo A 80/100 frente a grupo B 90/120',-5)
 assert.match(valor('Compara grupos A 12/18 y B 4/6',0),/empatan/)
 valor('Si Franky acertó 18 de 24 preguntas, ¿cuál es su porcentaje de aciertos?',75,'%')
})
test('El cambio relativo usa una base y distingue puntos porcentuales',()=>{
 assert.match(valor('Antes 50/100 y después 75/100, ¿cuál es el cambio relativo?',50,'%'),/25 puntos porcentuales/)
 const r=respuesta('Antes 0/10 y después 8/10, ¿cuál es el cambio relativo?')
 assert.equal(r.valor,undefined)
 assert.match(r.respuesta,/no está definido/)
})
test('Una comparación pareada revela tanto recuperaciones como retrocesos',()=>{
 assert.match(valor('Calcula el cambio en 30 preguntas, recuperó 6 y perdió 3',10),/9 respuestas/)
 assert.match(valor('Compara el control 8/10 con la prueba 9/10 en las mismas preguntas',10),/retrocesos/)
 duda('Compara el control 8/10 y prueba 8/12 para las mismas preguntas',/totales/)
 duda('Calcula el cambio en 3 preguntas, recuperó 2 y perdió 2')
})
test('La tasa global y el promedio simple dan respuestas distintas',()=>{
 assert.match(valor('Tasa ponderada y promedio simple: 9/10 y 1/2',100*10/12,'%'),/70 %/)
 valor('Promedio simple de las tasas de aciertos 9/10 y 1/2',70)
 valor('Media ponderada de valores [80,60] con pesos [3,1]',75)
 duda('Media ponderada de valores [80,60] con pesos [3,-1]',/negativos/)
 duda('Media ponderada de valores [80,60] con pesos [1]',/falta/)
})
test('Simpson exige inversión estricta en todos los estratos',()=>{
 const a=respuesta('¿Hay paradoja de Simpson? Fáciles A 9/10 B 80/100; difíciles A 30/100 B 2/10')
 assert.match(a.respuesta,/Sí, hay.*39\/110.*82\/110/)
 assert.match(respuesta('Analiza Simpson: fáciles B 8/10 A 9/10. Difíciles A 4/20 B 2/10').respuesta,/No hay/)
 duda('Simpson: A 8/10 y B 10/100',/bloque/)
 duda('Simpson: 8/10 7/10 6/10 5/10',/marcar/)
})
test('Wilson respeta los extremos y declara sus supuestos',()=>{
 assert.match(respuesta('intervalo de confianza al 95% para 9/10').respuesta,/59,58.*98,21.*independientes/)
 assert.match(respuesta('Wilson para 0/10').respuesta,/de 0 % a/)
 assert.match(respuesta('Wilson para 10/10').respuesta,/a 100 %/)
 duda('intervalo de confianza al 99% para 2/10',/95/)
})
test('Regresión no exacta, interpolación y extrapolación',()=>{
 valor('Calcula la pendiente por mínimos cuadrados de (1,2), (2,4), (3,5)',1.5)
 assert.match(valor('Regresión lineal de (1,2), (2,4), (3,5). Predice para x=4',20/3),/extrapolación/)
 assert.match(valor('Regresión lineal de (1,3),(2,5),(3,7), predice para x=2,5.',6),/dentro/)
 valor('Regresión lineal x=1,2,3 y=2,4,6 para x=4',8)
 valor('Predice y para x=4 con (1,3),(2,5),(3,7)',9)
 duda('Predice con regresión lineal de (1,3) y (2,5)',/valor de x/)
})
test('Generación independiente de rectas, duplicados y pequeñas diferencias',()=>{
 for(let a=-4;a<=4;a++)for(const b of [-5,-2,0,1,3]){
  const p=[-4,-1,0,0,2,7].map(x=>'('+x+','+(a+b*x)+')').join(', ')
  valor('Regresión lineal de '+p,b)
  valor('Regresión lineal de '+p+' para x=5',a+b*5)
 }
 valor('Regresión de (900000000.000001,2),(900000000.000002,4),(900000000.000003,6)',2e6)
})
test('Pearson, R², relación no lineal y covarianza',()=>{
 assert.match(valor('Calcula la correlación de Pearson entre x=[1,2,3] e y=[2,4,6]',1),/causalidad/)
 valor('Correlación de Pearson: [1,2,3] y [7,5,3]',-1)
 valor('R² de (1,2),(2,4),(3,5)',27/28)
 valor('Correlación de (1,3),(2,5),(3,4)',0.5)
 assert.match(valor('Correlación de Pearson de (-1,1), (0,0), (1,1)',0),/no lineal/)
 valor('Calcula la covarianza poblacional de (1,3),(2,5),(3,7)',4/3)
 valor('Covarianza muestral de (1,3),(2,5),(3,7)',2)
 duda('Covarianza de (1,3),(2,5),(3,7)',/población/)
})
test('Sin variación o sin suficientes pares evita inferencias falsas',()=>{
 assert.match(respuesta('Correlación de (2,3),(2,5)').respuesta,/no está definida/)
 assert.match(respuesta('Correlación de (1,4),(2,4)').respuesta,/no están definidos/)
 assert.match(valor('Regresión de (1,4),(2,4) para x=3',4),/dos puntos/)
 duda('Regresión lineal de (1,2)',/otro par/)
 duda('Correlación de Pearson entre x=[1,2,3] e y=[1,2]',/falta/)
 duda('Correlación de (1,2,3),(3,4,5)')
 duda('Regresión de (1,2), (2,5), 99')
})
test('Evaluación fuera de muestra con orden y dimensión de error',()=>{
 valor('Error cuadrático medio de reales [3,4,7] y predicciones [2,6,7]',5/3)
 valor('RMSE de observados [3,4,7] y predichos [2,6,7]',Math.sqrt(5/3))
 duda('RMSE de observados [3,4,7] y predichos [2,6]')
})
test('Distingue población objetivo, censo y corrección muestral',()=>{
 assert.match(respuesta('Probé 15 de 100 historias. ¿Es muestra o población?').respuesta,/100 casos.*15 seleccionados.*15 %/)
 assert.match(respuesta('Probé 100 de 100 historias. ¿Es muestra o población?').respuesta,/censo/)
 assert.match(respuesta('Compara varianza poblacional y muestral de 1,3,5').respuesta,/poblacional ≈ 2,666.*muestral ≈ 4/)
 duda('Compara varianza poblacional y muestral de 1',/otro dato/)
})
test('Controles de dominio y delegación de otras solicitudes',()=>{
 duda('Compara grupo A 11/10 y grupo B 7/10')
 duda('Tasa de aciertos 0/0')
 duda('Compara prueba 8/10 y control 7')
 duda('Correlación de Pearson de ['+'1,'.repeat(65)+'4] y [1,2]')
 delegar('2+3','media de 1,2,3','¿Qué porcentaje de 200 es 50?','varianza muestral de 2,4,6',
  '¿Qué es la regresión lineal?','Ayer acerté 6 de 8 preguntas','Dame una historia con 3 verbos',
  'No compares grupos A 8/10 y B 7/10','Repite la tasa de aciertos de 7/10','Predice nube con 3',
  'Calcula la presión con 4 kg','/aprende 1,2,3','Compara 8/10 y 7/8',
  null,false,[],{},1,'', '2'.repeat(861),'Pearson (1,2)\n(2,3)','Regresión de (1,2) + process.exit(1)')
})


test('Preguntas de auditoría en tono conversacional distinguen observación e inferencia',()=>{
 assert.match(valor('Controles 7/10, prueba 8/10. ¿Se puede afirmar que mejoró?',10),/no demuestran/)
 assert.match(valor('Franky, compara antes 11 de 15 y después 13 de 15, ¿es una mejora real o azar?',200/15),/significación/)
 assert.match(respuesta('¿Si evalúo 20 de mis 100 historias es muestra o población?').respuesta,/muestra/)
 valor('A 8/10 vs B 90/100',10)
 valor('Calcula el promedio ponderado de 10 y 20 con pesos 1 y 3',17.5)
 valor('Media ponderada de 80 con peso 2 y 60 con peso 1',220/3)
 valor('Regresión lineal de (1, 4), (2, 7), (3, 10) para x=4, ¿es fiable?',13)
 delegar('Promedio de 3/5 y 4/6','Compara 3 de 5 y 4 de 6')
})

