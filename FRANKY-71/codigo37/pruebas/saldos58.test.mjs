import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarSaldos58} from '../app/saldos58.mjs'
const consultar=(xs,q)=>interpretarSaldos58(q,{intercambios:Object.freeze(xs)})
function comprobar(xs,q,valor,cambio=false){
 const resultado=consultar(xs,q)
 assert.equal(resultado.length,1,q)
 const [r]=resultado
 assert.equal(r.tipo,'saldo')
 assert.equal(r.verificado,true)
 assert.equal(r.saldoCompleto,cambio)
 assert.equal(r.respuesta.split(' ')[0],String(valor))
 assert(r.fuentes.length>0)
 return r
}
test('Distingue el espacio disponible del contenido y del objeto de la pregunta',()=>{
 const xs=['En el barril caben once litros.','En la olla caben treinta y dos litros.']
 comprobar(xs,'¿Cuántos litros le caben a la olla?',32)
 assert.deepEqual(consultar(xs,'¿Cuántos litros le caben al vaso?'),[])
 assert.deepEqual(consultar(xs,'¿Cuántos litros tengo en la olla?'),[])
 assert.deepEqual(consultar([...xs,'En la olla caben dos litros.'],'¿Cuántos litros caben en la olla?'),[])
})
test('Reconoce longitud, precio y dirección de la diferencia',()=>{
 comprobar(['Mi cinta mide 18 metros.'],'¿De cuántos metros es mi cinta?',18)
 comprobar(['El cuaderno me salió en nueve euros.'],'¿Cuántos euros pagué por el cuaderno?',9)
 comprobar(['Mi manta mide 105 centímetros.','La tuya mide 115 centímetros.'],'¿Cuántos centímetros menos mide la mía?',10)
})
test('Calcula entradas y salidas y pide el dato ausente',()=>{
 const xs=['Traía doce kilos de avena.','Le di cuatro kilos a Julia.','Me regalaron 5 kilos.']
 const q='¿Cuántos kilos de avena me quedan?'
 comprobar(xs,q,13,true)
 assert.deepEqual(consultar(xs,'¿Cuántos kilos de sal me quedan?'),[])
 assert.equal(consultar([...xs,'Gasté varios kilos.'],q)[0]?.bloquear,true)
 assert.equal(consultar([...xs,'Traspasé dos kilos.'],q)[0]?.bloquear,true)
 assert.equal(consultar([...xs,'Vendí cien kilos.'],q)[0]?.bloquear,true)
})
test('Un precio de compra se descuenta del dinero y una compra de piezas suma piezas',()=>{
 comprobar(['Tenía 25 euros.','Me dieron seis euros.','Compré una revista de 2 euros.'],'¿Cuántos euros me quedaron?',29,true)
 comprobar(['Tengo diez cuentas.','Compré cinco cuentas.'],'¿Cuántas cuentas tengo?',15,true)
})
test('Se sustituye únicamente el último cambio compatible',()=>{
 const xs=['Preparé tres vasijas de sopa.','Cada vasija contiene seis litros.']
 const q='¿Cuántos litros me quedan?'
 comprobar(xs,'¿Cuántos litros tengo en total?',18)
 const ventas=[...xs,'Vendí siete litros.','Vendí cuatro litros.','Corrijo, vendí tres litros.']
 const r=comprobar(ventas,q,8,true)
 assert(!r.fuentes.includes(ventas[3]))
 assert(consultar([...ventas,'Perdón, compré dos litros.'],q)[0]?.bloquear)
})
test('Un supuesto no reemplaza el inventario declarado',()=>{
 const xs=['Tengo veinte pesos.','Imagina que gano seis pesos.','En ese juego gasto cuatro pesos.','Terminó el juego. En realidad me dieron tres pesos.']
 comprobar(xs,'¿Cuántos pesos tengo en realidad?',23,true)
 assert.deepEqual(consultar(xs,'Si gasto cinco pesos, ¿cuántos pesos me quedan?'),[])
})
test('No extrapola datos negativos, fraccionarios o fuera de rango',()=>{
 const q='¿Cuántas fichas tengo?'
 assert.deepEqual(consultar(['No tengo cinco fichas.','Me dieron doce fichas.'],q),[])
 assert(consultar(['Tengo cinco fichas.','Gasté 1,5 fichas.'],q)[0]?.bloquear)
 assert(consultar(['Tengo 9007199254740991 fichas.','Me dieron dos fichas.'],q)[0]?.bloquear)
})
test('Los poseedores y la clase de magnitud delimitan el recuerdo',()=>{
 const xs=['Tu cinta mide diez centímetros.']
 assert.deepEqual(consultar(xs,'¿De cuántos centímetros es mi cinta?'),[])
 assert.deepEqual(consultar(xs,'¿Cuántos centímetros pesa tu cinta?'),[])
 assert.match(comprobar(xs,'¿Cuántos centímetros mide tu cinta?',10).respuesta,/centímetros/)
})
test('Una salida sin cifra después de otra conocida evita repetir un saldo parcial',()=>{
 const xs=['Tenía 40 pesos.','Recibí 15 pesos.','Traspasé varios pesos.']
 assert(consultar(xs,'¿Cuántos pesos me quedan?')[0]?.bloquear)
})
