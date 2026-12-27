import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {crearTrabajo61} from '../codigo37/app/trabajo61.mjs'
import {calcular61,variacion61,supuesto61,convertirResultado61} from '../codigo37/app/cotejo61.mjs'
import {crearMedidas59} from '../codigo37/app/medidas59.mjs'

const tren=calcular61('120 km 2 h','Calcula la rapidez')
const variar=(texto,base=tren)=>supuesto61(base,variacion61(base,texto)).resultado
test('El incremento se convierte a la escala de la lectura y se distingue del valor final',()=>{
 assert.equal(variar('¿Y si el tiempo aumenta en 3 h?'),24)
 assert.equal(variar('¿Y si el tiempo aumenta a 3 h?'),40)
 assert.equal(variar('¿Qué pasa si el tiempo disminuye en 30 min?'),80)
 assert.equal(variar('¿Y si aumento la distancia en 500 m?'),60.25)
 assert.equal(variar('¿Y si el tiempo se reduce a la mitad?'),120)
 assert.equal(variar('¿Y si el tiempo aumenta al doble?'),30)
 assert.equal(tren.resultado,60)
})
test('El porcentaje cambia una entrada, incluso en relaciones inversas o no lineales',()=>{
 assert.equal(variar('¿Y con un 25 % más de tiempo?'),48)
 assert.equal(variar('¿Qué pasaría si el tiempo baja un 25 por ciento?'),80)
 const energia=calcular61('Masa 2 kg. Velocidad 4 m/s.','Calcula la energía cinética')
 assert.equal(variar('¿Y si la velocidad sube un 12,5 %?',energia),20.25)
 const onda=calcular61('Rapidez de onda 150 m/s. Longitud de onda 5 m.','Calcula la frecuencia')
 assert.equal(variar('¿Y si la rapidez de onda aumenta en 10 m/s?',onda),32)
})
test('No se inventa el sentido de un cambio, signo, unidad ni dos variaciones',()=>{
 for(const q of ['el tiempo aumenta en 5 kg','el tiempo aumenta a 1 h','el tiempo cambia en 1 h','el tiempo disminuye en 2 h',
 'el tiempo disminuye en 1 h y la distancia aumenta en 30 km','el tiempo aumenta en 1 h y 3 min','el tiempo aumenta en -1 h',
 'el tiempo no aumenta un 50 %','la distancia disminuye un 105 %','el tiempo aumenta en 12','el tiempo aumenta al 50 %','el tiempo aumenta a la mitad']){
  assert.throws(()=>variar('¿Y si '+q+'?'),undefined,q)
 }
 assert.throws(()=>convertirResultado61(tren,null,'Y en kg'))
})
test('El exponente no es un nuevo operando y la escala SI respeta mayúsculas',()=>{
 for(const u of ['m/s²','m/s2','m/s^2'])assert.equal(calcular61('3 kg 6 N','Halla la aceleración en '+u).resultado,2)
 assert.equal(calcular61('3 mA 2 kΩ','Halla el voltaje en mV').resultado,6000)
 for(const s of ['3 MA 2 kΩ','3 ma 2 kΩ'])assert.throws(()=>calcular61(s,'Calcula el voltaje'))
 for(const q of ['Halla la aceleración en m/s^2 con 2 kg','Halla la aceleración en m/s^4'])assert.throws(()=>calcular61('3 kg 6 N',q))
 assert.throws(()=>calcular61('3 A 2 Ω','Calcula el voltaje en MV'))
})
test('La conversión del saldo conserva la cuenta exacta y se corta al cambiar de hilo',()=>{
 for(const bloqueo of ['¿Y en litros?','Otra cosa.','¿Y en Mg?','/nuevo']){
  const {turno}=crearMedidas59()
  turno('Tengo 8 kilogramos.');turno('Gasté 425 gramos.')
  assert.equal(turno('¿Cuántos gramos tengo?'),'7575 gramos.')
  assert.equal(turno('¿Y en kilogramos?'),'7,575 kilogramos.')
  assert.equal(turno('Dímelo en miligramos.'),'7575000 miligramos.')
  assert.equal(turno(bloqueo),null)
  assert.equal(turno('¿Y en kilogramos?'),null)
 }
})
test('En la mesa, el resultado elegido y su supuesto no se intercambian al convertir',async t=>{
 const raiz=mkdtempSync(join(tmpdir(),'medidas-caso-'))
 t.after(()=>rmSync(raiz,{recursive:true,force:true}))
 const mesa=crearTrabajo61({raiz,solicitar:async()=>{throw Error('Sin red')}})
 const q=(s,pausa=false)=>mesa.turno(s,{perfil:{},pausa})
 await q('Crea ruta.txt con "Distancia 180 km. Tiempo 2 h."')
 await q('Lee ruta.txt')
 assert.match(await q('Calcula la rapidez en km/h'),/90 km\/h/)
 assert.match(await q('¿Y si el tiempo aumenta en 30 min?'),/72 km\/h/)
 assert.match(await q('¿Y en metros por segundo?'),/supuesto.*20 m\/s/)
 assert.match(await q('¿Y en la original?'),/90 km\/h/)
 assert.match(await q('¿Y en m/s?'),/25 m\/s/)
 assert.match(await q('¿Qué datos usaste en el supuesto?'),/2.5 h/)
 assert.match(await q('¿Y en m/s?'),/20 m\/s/)
 assert.equal(await q('¿Y en m/s?',true),null)
 assert.equal(await q('¿Y en m/s?'),null)
})
