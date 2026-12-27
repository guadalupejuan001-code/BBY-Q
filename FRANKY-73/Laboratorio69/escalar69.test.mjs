import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearEscala69} from '../codigo37/app/escalar69.mjs'

const directa='Las calorías son directamente proporcionales a la masa.'
const fija='La fábrica usa una cantidad fija al abrir y una adicional por cada tanda.'
const rota='Al aumentar las vueltas cambia el trayecto. Ya no se mantiene la misma proporción.'
const probar=(...lineas)=>{
 const entorno=crearEscala69()
 let r
 for(const q of lineas)r=entorno.turno(q)
 return r
}
test('Una observación no distingue por sí sola cuatro modelos de escala',()=>{
 const ensayos=[
  ['Con el mismo modelo, 4 envíos cuestan 40 monedas. ¿Cuánto costarán 7 envíos?', '70 monedas'],
  ['Traslada la idea a una película. Si cuatro minutos de video ocupan veinte MB, ¿cuántos MB ocuparán ocho minutos?', '40 MB'],
  ['Con esa misma lógica, 5 folletos requieren 12 hojas. ¿Cuántas hojas necesito para 15 folletos?', '36 hojas'],
  ['Aplica el principio a otro taller. Para 3 piezas usamos 10 litros. ¿Cuántos litros para 5 piezas?', '50/3 litros']
 ]
 for(const [q,valor] of ensayos){
  const r=probar(directa,q)
  assert.ok(r?.texto.includes(valor),q+' → '+r?.texto)
  assert.match(r.texto,/Si se mantiene/)
  assert.equal(r.fuente,directa)
  assert.match(probar(fija,q).texto,/fijo.*por/)
  assert.match(probar(rota,q).texto,/No puedo garantizar.*relación nueva/)
  assert.match(probar(q).texto,/falta el modelo/)
 }
})
test('Retoma el modelo faltante, conserva la unidad y separa la parte fija de la tasa local',()=>{
 const q='Traslada la idea. Tres pases cuestan 15 pesos. ¿Cuánto costarán siete pases?'
 assert.match(probar(q,directa).texto,/35 pesos/)
 assert.match(probar(fija,q,'La cuota fija es de 6 pesos.').texto,/27 pesos/)
 assert.match(probar('Hay un precio fijo por unidad.',q).texto,/35 pesos/)
 assert.equal(probar(fija,q,'La cuota fija es de 5 dólares.'),null)
 assert.equal(probar(fija,q,'/nuevo','La cuota fija es de 6 pesos.'),null)
 assert.match(probar(fija,q,'La cuota fija es de 28 pesos.').texto,/al menos/)
 assert.match(probar('Al inicio se pagan 99 euros de costo fijo y se añade el precio unitario.',q).texto,/Necesito la parte fija/)
})
test('512 casos generados con y sin término fijo. Se reconstituye el total conocido antes de predecir',()=>{
 for(let i=0;i<512;i++){
  const a=i%23+2,b=(11*i)%19+1,f=(17*i)%13+1,z=i%29+28
  const linea='Con ese mismo modelo, '+a+' cajas cuestan '+(a*b+f)+' pesos. ¿Cuánto costarán '+z+' cajas?'
  assert.match(probar(fija,linea).texto,/Necesito/)
  const r=probar(fija,linea,'El cargo fijo es '+f+' pesos.')
  assert.ok(r.texto.includes('corresponden '+(z*b+f)+' pesos.'),r.texto)
  const directaLocal='Traslada el modelo. Si '+a+' paquetes pesan '+(a*b)+' kilos, ¿cuánto pesan '+z+' paquetes?'
  assert.ok(probar(directa,directaLocal).texto.includes('corresponden '+(z*b)+' kilos.'))
  assert.match(probar(rota,directaLocal).texto,/No puedo garantizar/)
 }
})
test('Delega las proporciones explícitas de la 68 y no mezcla productos ni unidades binarias',()=>{
 for(const q of [
  'Aplica la misma proporción a una imprenta. Si 4 folletos llevan 12 hojas, ¿cuántas hojas necesito para 9 folletos iguales?',
  'Pasa esa idea a mi celular. Si 6 fotos del mismo tamaño ocupan 24 MB, ¿cuánto ocupan 12 fotos así?',
  'Aplica esto. Si 3 minutos ocupan 20 MB, ¿cuántos Mb ocuparán 8 minutos?',
  'Si tres vasos cuestan 9 euros, ¿cuánto cuestan dos mesas?',
  'Corrijo, 6 viajes cuestan 22 pesos. ¿Cuánto cuestan 7 viajes?',
  'No registres esto. Si 2 envíos cuestan 15 pesos, ¿cuánto cuestan 6 envíos?',
  'Si 2,5 panes cuestan 3 euros, ¿cuánto costarán seis panes?',
  '¿Cómo llegaste a ese resultado?'
 ])assert.equal(probar(directa,q),null,q)
})
