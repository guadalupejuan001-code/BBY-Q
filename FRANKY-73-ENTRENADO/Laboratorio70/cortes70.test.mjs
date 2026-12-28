import test from 'node:test'
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {crearLenguaje67} from '../codigo37/app/lenguaje67.mjs'
import {crearSeleccion69} from '../codigo37/app/seleccion69.mjs'

const salidas=[]
const aprobados=s=>(s?.split('.')[0]?.match(/\d+/g)||[]).map(Number)
const origen='Solo se aceptan lotes de al menos 12 unidades.'
const pregunta='Aplica esa misma regla. Hay grupos de 8, 12 y 17 personas. ¿Cuáles pasan?'
const referencias=[
 {"id": "N07-A", "grupo": "N07", "condicion": "A", "turnos": ["En el almacén se aceptan únicamente lotes con al menos 12 unidades.", "Lleva la misma condición a las excursiones. Hay grupos de 8, 12 y 17 personas. ¿Qué tamaños pasan el corte?"]},
 {"id": "N07-B", "grupo": "N07", "condicion": "B", "turnos": ["En el almacén se aceptan únicamente lotes con más de 12 unidades.", "Lleva la misma condición a las excursiones. Hay grupos de 8, 12 y 17 personas. ¿Qué tamaños pasan el corte?"]},
 {"id": "N07-sin", "grupo": "N07", "condicion": "sin", "turnos": ["Lleva la misma condición a las excursiones. Hay grupos de 8, 12 y 17 personas. ¿Qué tamaños pasan el corte?"]},
 {"id": "T06-A", "grupo": "T06", "condicion": "A", "turnos": ["Una criba acepta solo las piedras que pesan más de 6 gramos.", "Con ese mismo criterio se clasifican sobres de 3, 6 y 9 gramos. ¿Cuál pasa?"]},
 {"id": "T06-B", "grupo": "T06", "condicion": "B", "turnos": ["Una criba acepta solo las piedras que pesan menos de 6 gramos.", "Con ese mismo criterio se clasifican sobres de 3, 6 y 9 gramos. ¿Cuál pasa?"]},
 {"id": "T06-sin", "grupo": "T06", "condicion": "sin", "turnos": ["Con ese mismo criterio se clasifican sobres de 3, 6 y 9 gramos. ¿Cuál pasa?"]}
]

test('Repetición en lenguaje integrado de los seis diálogos de referencia',()=>{
 for(const c of referencias){
  const h=crearLenguaje67()
  const respuestas=c.turnos.map(q=>h.turno(q))
  salidas.push({id:c.id,turnos:c.turnos,respuestas})
  const r=respuestas.at(-1)
  if(c.condicion==='sin')assert.match(r,c.grupo==='N07'?/tamaño|cantidad|número de personas/:/peso/)
  else assert.deepEqual(aprobados(r),({'N07-A':[12,17],'N07-B':[17],'T06-A':[9],'T06-B':[3]})[c.id])
 }
})
const grupos=[
 ['unidades','personas','Lleva la misma condición a los grupos.'],
 ['piezas','libros','Ahora usa ese mismo criterio para los estantes.'],
 ['fichas','alumnos','Aplica esa regla a los cursos.'],
 ['personas','archivos','Repite el mismo filtro en las carpetas.']
]
const cortes=[
 ['al menos',x=>x>=0],['más de',x=>x>0],['menos de',x=>x<0],['a lo sumo',x=>x<=0],['exactamente',x=>x===0],
 ['como mínimo',x=>x>=0],['no más de',x=>x<=0],['por encima de',x=>x>0],['hasta',x=>x<=0],['no menos de',x=>x>=0]
]
function ensayar(crear){
 let total=0,bien=0,primero
 for(const [u,v,intro] of grupos)for(const [frase,cumple] of cortes)for(let i=2;i<=51;i++){
  const h=crear(),xs=i%2?[i+4,i-2,i]:[i,i+4,i-2]
  const a='Aquí se admiten conjuntos con '+frase+' '+i+' '+u+'.'
  const b=intro+' Hay conjuntos de '+xs[0]+', '+xs[1]+' y '+xs[2]+' '+v+'. ¿Cuáles pasan el corte?'
  h.turno(a)
  const r=h.turno(b)?.texto,espera=xs.filter(x=>cumple(x-i))
  total++
  if(r?.startsWith('Pasa')&&JSON.stringify(aprobados(r))===JSON.stringify(espera)&&r.includes(v))bien++
  else primero??={a,b,r,espera}
 }
 return {total,bien,primero}
}
test('Cambios de sustantivo con orden variable, igualdad y ambos extremos',()=>{
 const r=ensayar(crearSeleccion69)
 assert.equal(r.bien,r.total,JSON.stringify(r.primero))
})
test('Se resuelve la pregunta pendiente tras recibir el criterio y se puede comprobar',()=>{
 for(const [q,dato,si] of [[pregunta,'Al menos 12.',[12,17]],[pregunta,'Más de 12 unidades.',[17]],['Con ese filtro, ¿cuáles pasan de 3, 6 y 9 gramos?','Como máximo 6 gramos.',[3,6]]]){
  const h=crearLenguaje67()
  assert.match(h.turno(q),/criterio/)
  assert.deepEqual(aprobados(h.turno(dato)),si)
  assert.match(h.turno('¿Cómo lo comprobaste?'),/sí.*no|no.*sí/)
 }
})
test('Nunca traslada automáticamente un criterio entre medidas, tasas, dominios implícitos ni candidatos incompletos',()=>{
 for(const [u,v,intro] of [['gramos','personas','Usa la misma regla.'],['metros','litros','Aplica esa condición.'],['unidades','gramos','Usa el mismo filtro.'],['piezas','personas',''],['unidades','litros por hora','Usa el mismo criterio.'],['segundos','milisegundos','Con esa regla.'],['personas','newtons','Usa esa regla.']]){
  const h=crearSeleccion69()
  h.turno('Solo pasan lotes de más de 12 '+u+'.')
  assert.ok(h.turno(intro+' Hay grupos de 8, 12 y 17 '+v+'. ¿Cuáles pasan?')?.duda)
 }
 for(const lista of ['-8, 12 y 17','8,2, 12 y 17','8, 12 y 17.5','8 y 12 salvo 17','8, 12 o quizás 17','8, 12 y 1000001']){
  const h=crearSeleccion69()
  h.turno(origen)
  assert.ok(h.turno('Usa la misma regla. ¿Pasan los grupos de '+lista+' personas?')?.duda)
 }
})
test('El criterio pendiente se descarta al cambiar de tema o de hilo',()=>{
 for(const cambio of ['/nuevo','Otro tema','Esto es privado. Tengo tres ideas.']){
  const h=crearLenguaje67()
  h.turno(pregunta)
  h.turno(cambio)
  assert.doesNotMatch(h.turno('Al menos 12.')||'',/^Pasa/)
 }
})
test('Confirma una transferencia implícita y aclara cifras ambiguas sin escoger por defecto',()=>{
 const h=crearLenguaje67()
 h.turno(origen)
 assert.match(h.turno('Hay grupos de 8, 12 y 17 personas. ¿Cuáles pasan?'),/Quieres aplicar/)
 assert.deepEqual(aprobados(h.turno('Sí, por favor.')),[12,17])
 h.turno('/nuevo')
 h.turno(pregunta)
 assert.match(h.turno('12.'),/mayores/)
 assert.deepEqual(aprobados(h.turno('Como máximo 12.')),[8,12])
 h.turno('/nuevo')
 h.turno(origen)
 assert.deepEqual(aprobados(h.turno('Con ese criterio, ¿pasan los grupos de 8, 12 y 17 objetos desconocidos?')),[12,17])
})
const segunda=[
 ['En la salida solo pasan quienes llevan por lo menos 8 fichas.',[8,11]],
 ['Se admiten grupos de 8 personas o más.',[8,11]],
 ['Aceptan cajas de 8 piezas como máximo.',[5,8]],
 ['Solo pasan quienes traen un mínimo de 8 entradas.',[8,11]],
 ['Se admiten lotes mayores o iguales a 8 unidades.',[8,11]]
]
test('Segunda ronda con comparadores antes y después de la cantidad',()=>{
 for(const [q,espera] of segunda){
  const h=crearLenguaje67()
  h.turno(q)
  assert.deepEqual(aprobados(h.turno('Aplica ese criterio. ¿Qué grupos de 5, 8 y 11 excursionistas cumplen?')),espera,q)
 }
})
test('La medida se puede corregir sin repetir los valores',()=>{
 const h=crearLenguaje67()
 h.turno(origen)
 assert.match(h.turno('Con esa regla, ¿pasan los de 5, 8 y 11 gramos?'),/equivalencia/)
 assert.deepEqual(aprobados(h.turno('8 gramos o menos.')),[5,8])
})
function controles(crear){
 let total=0,bien=0
 for(const [origen,destino] of [['unidades','gramos'],['kilos','personas'],['litros','metros'],['metros','kilómetros'],['segundos','milisegundos'],['litros','litros por hora']]){
  for(const [frase] of cortes)for(let i=4;i<14;i++){
   const h=crear()
   const r=h.turno('Solo entran los que miden '+frase+' '+i+' '+origen+'.')
   const salida=h.turno('Con ese criterio hay conjuntos de '+(i-3)+', '+i+' y '+(i+1)+' '+destino+'. ¿Cuáles pasan?')
   total++
   if(r&&!r.duda&&salida?.duda)bien++
  }
 }
 return {total,bien}
}
test('Controles cruzados de unidades, escalas y tasas',()=>{
 const r=controles(crearSeleccion69)
 assert.equal(r.bien,r.total)
})
test('Tiradas y coros conservan el corte y distinguen la igualdad',()=>{
 const q='Usa ese corte para formar coros. Se presentan grupos de 5, 7 y 9 voces. ¿Qué tamaños se aceptan?'
 for(const [condicion,espera] of [['al menos',[7,9]],['más de',[9]],['a lo sumo',[5,7]],['menos de',[5]],['exactamente',[7]]]){
  const h=crearLenguaje67()
  h.turno('Una imprenta acepta tiradas de '+condicion+' 7 ejemplares.')
  assert.deepEqual(aprobados(h.turno(q)),espera)
 }
 const h=crearLenguaje67()
 assert.match(h.turno(q),/cantidad de voces/)
 assert.deepEqual(aprobados(h.turno('Mínimo 7.')),[7,9])
})
test('Transferencias entre plurales en s, es y ces con restricciones de dimensión',()=>{
 for(const [a,b] of [['ejemplares','voces'],['voces','ejemplares'],['actores','copias'],['copias','cantantes'],['luces','actores'],['lápices','músicos'],['músicos','luces'],['cantantes','lápices']]){
  for(const [frase,acepta] of cortes)for(let i=3;i<15;i++){
   const h=crearSeleccion69()
   h.turno('Aceptamos conjuntos de '+frase+' '+i+' '+a+'.')
   const xs=[i-2,i,i+3]
   const r=h.turno('Usa ese corte para los equipos de '+xs[0]+', '+i+' y '+xs[2]+' '+b+'. ¿Cuáles pasan?')
   assert.deepEqual(aprobados(r?.texto),xs.filter(x=>acepta(x-i)),a+' → '+b)
  }
 }
 for(const a of ['ejemplares','voces','lápices']){
  for(const b of ['gramos','litros','metros','newtons','voces por minuto','ejemplares por hora','segundos','decibelios','unidades de masa']){
   const h=crearSeleccion69()
   h.turno('Se admiten conjuntos de más de 6 '+a+'.')
   assert.ok(h.turno('Con ese criterio, ¿se aceptan los grupos de 3, 6 y 8 '+b+'?')?.duda,b)
  }
 }
})
test('El plural del mismo nombre no exige transferir el criterio a otro ámbito',()=>{
 for(const [a,b] of [['voz','voces'],['ejemplar','ejemplares'],['lápiz','lápices'],['unidad','unidades'],['actriz','actrices']]){
  const h=crearSeleccion69()
  h.turno('Admitimos más de 1 '+a+'.')
  assert.deepEqual(aprobados(h.turno('¿Pasan los de 1, 2 y 3 '+b+'?')?.texto),[2,3])
 }
})
if(process.env.INFORME_CORTES70==='1'){
 const viejo=await import('../../FRANKY-69/codigo37/app/seleccion69.mjs')
 test('Informe reproducible con referencia independiente',()=>{
  writeFileSync(new URL('../Pruebas70/cortes70.json',import.meta.url),JSON.stringify({alcance:'Variaciones sintéticas de 4 cambios de dominio, 10 expresiones y 50 umbrales. La evaluación de los seis casos previos usa el lenguaje integrado.',antes:ensayar(viejo.crearSeleccion69),despues:ensayar(crearSeleccion69),controles:{descripcion:'Se pide aclaración al mezclar unidades, escalas o tasas. Se exige reconocer el primer criterio.',antes:controles(viejo.crearSeleccion69),despues:controles(crearSeleccion69)},repeticion:salidas},null,2)+'\n')
 })
}
