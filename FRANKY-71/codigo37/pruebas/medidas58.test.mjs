import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretarMedidas58} from '../app/medidas58.mjs'
const consulta=(intercambios,q)=>interpretarMedidas58(q,{intercambios:Object.freeze(intercambios)})
function verificar(xs,q,valor){
 const candidatas=consulta(xs,q)
 assert.equal(candidatas.length,1,q)
 const a=candidatas[0]
 assert.equal(a.verificado,true)
 assert.equal(a.tipo,'medida')
 assert(a.fuentes.length>=2)
 assert.equal(Number(a.clave.split('/').at(-1)),valor)
 assert.match(a.respuesta,new RegExp('^'+valor+' '))
}
test('El pedido sigue la relación explícita aun si la cantidad aparece antes de la regla',()=>{
 const d=['Ayer encargué siete canastas de peras.','En cada canasta vienen seis peras.']
 verificar(d,'¿Cuántas peras encargué?',42)
 verificar(d.slice().reverse(),'¿Cuántas peras encargué?',42)
 assert.deepEqual(consulta(d,'¿Cuántas manzanas encargué?'),[])
 assert.deepEqual(consulta([...d,'En cada canasta vienen ocho peras.'],'¿Cuántas peras encargué?'),[])
})
test('El material servido se descuenta de la cantidad inicial en unidades compatibles',()=>{
 const d=['He llenado una botella con dos litros de jugo.','He servido tres copas de 120 mililitros cada una.']
 verificar(d,'¿Cuántos mililitros de jugo me quedan?',1640)
 assert.deepEqual(consulta(d,'¿Cuántos mililitros de agua me quedan?'),[])
 assert.deepEqual(consulta(d,'¿Cuántos gramos de jugo me quedan?'),[])
 assert.deepEqual(consulta([d[0],'He servido tres copas de 120 mililitros.'],'¿Cuántos mililitros de jugo me quedan?'),[])
})
test('La longitud de cada corte es distinta del número de cortes',()=>{
 const d=['Compré cuatro metros de cable.','Corté seis tramos de 50 centímetros cada uno.']
 verificar(d,'¿Cuántos centímetros de cable sobran?',100)
 verificar(d,'¿Cuántos metros de cable quedan?',1)
 assert.deepEqual(consulta(d,'¿Cuántos centímetros de tela sobran?'),[])
 assert.match(consulta([d[0],'Corté cinco tramos de 1 metro cada uno.'],'¿Cuántos metros de cable sobran?')[0].duda,/superan/)
})
test('Se agregan masas del mismo material sin redondeo de medias unidades',()=>{
 const d=['He traído seis cajas de harina de 250 gramos cada una.','Agregué medio kilo de harina.']
 verificar(d,'¿Cuántos kilos de harina hay en total?',2)
 verificar(d,'¿Cuántos gramos de harina hay en total?',2000)
 assert.deepEqual(consulta([d[0],'Agregué medio kilo de sal.'],'¿Cuántos kilos de harina hay en total?'),[])
})
test('Se reparten piezas en recipientes anidados solo si se expresa la igualdad',()=>{
 const d=['Hay cuatro bancas con tres niños en cada banca.','Quiero repartir 48 canicas por igual entre todos los niños.']
 verificar(d,'¿Cuántas canicas le doy a cada niño?',4)
 assert.deepEqual(consulta([d[0],'Quiero repartir 48 canicas entre los niños.'],'¿Cuántas canicas le doy a cada niño?'),[])
 assert.match(consulta([d[0],d[1].replace('48','49')],'¿Cuántas canicas le doy a cada niño?')[0].duda,/enteras/)
})
test('Duración reservada menos preparación previa y reparto por igual',()=>{
 const d=['Tenemos dos horas y media.','Vamos a dedicar treinta minutos a practicar.','Repartiremos el resto por igual entre seis tareas.']
 verificar(d,'¿Cuántos minutos puedo dedicar a cada tarea?',20)
 assert.deepEqual(consulta(d,'¿Cuántos minutos puedo dedicar a cada grupo?'),[])
})
test('Precio por pieza, importe entregado y moneda coherente',()=>{
 const d=['Pedí tres boletos a ocho pesos cada uno.','Compré dos postres a cinco pesos cada uno.','Pagué con un billete de 100 pesos.']
 verificar(d,'¿Cuántos pesos me dieron de cambio?',66)
 assert.deepEqual(consulta(d,'¿Cuántos euros me dieron de cambio?'),[])
 assert.deepEqual(consulta([d[0],d[1].replace('pesos','euros'),d[2]],'¿Cuántos pesos me dieron de cambio?'),[])
})
test('Una pareja representa dos piezas solo si se conoce el contenido del par',()=>{
 const d=['Han llegado dos lotes de guantes.','Cada lote contiene cinco cajas. Cada caja lleva tres pares de guantes.']
 verificar(d,'¿Cuántos guantes han llegado?',60)
 assert.deepEqual(consulta([d[0],d[1].replace('guantes','zapatos')],'¿Cuántos guantes han llegado?'),[])
 assert.deepEqual(consulta(['¿Han llegado dos lotes de guantes?',d[1]],'¿Cuántos guantes han llegado?'),[])
})
