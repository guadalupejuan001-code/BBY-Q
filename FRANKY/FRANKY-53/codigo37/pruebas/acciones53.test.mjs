import test from 'node:test'
import assert from 'node:assert/strict'
import {acciones53} from '../app/acciones53.mjs'
import {indice53} from '../app/lexico53.mjs'

// El adaptador solo aporta focos y posiciones. La resolución semántica
// usa el mismo léxico que el diálogo real.
const textos=p=>p.pasos.map(x=>x.texto)
const api={
 resolver(p,t){
  if(t==='eso')return p.pasos.find(x=>x.id===p.foco)
  if(t==='lo último')return p.pasos.at(-1)
  const i=['lo primero','lo segundo','lo tercero'].indexOf(t)
  return p.pasos[i>=0?i:indice53(t,textos(p))]
 },
 describir:p=>textos(p).join(', '),
 siguiente(p){
  const x=p.pasos.find(x=>!x.hecho)
  p.foco=x?.id??null
  return x?'Te toca '+x.texto+'.':'Terminaste.'
 }
}
function nuevo(){
 const p={pasos:[],enlaces:[],meta:'',freno:'',foco:null,cambiado:null,carencia:false}
 const turno=t=>acciones53(t,p,api)
 return {p,turno}
}

test('Acciones 53 · marco temporal, elipsis de verbo y coordinación de objetos',()=>{
 for(const [frase,lista,sinOrden] of [
  ['El domingo quiero ir al lago, luego al puerto y por último a la plaza',['ir al lago','ir al puerto','ir a la plaza'],false],
  ['Para el viaje primero guardo ropa y luego compro comida',['guardo ropa','compro comida'],false],
  ['Quiero escribir a Irene y también a Omar',['escribir a Irene','escribir a Omar'],true],
  ['Hoy tengo dos recados, buscar un mapa y devolver una llave',['buscar un mapa','devolver una llave'],true],
  ['Voy a limpiar la sala, revisar el baño y abrir la puerta, en ese orden',['limpiar la sala','revisar el baño','abrir la puerta'],false],
  ['Mi plan es imprimir el cartel, firmarlo y luego pegarlo',['imprimir el cartel','firmarlo','pegarlo'],false],
  ['Primero comprar sal y harina, luego cocinar',['comprar sal y harina','cocinar'],false],
  ['Primero guardaré las fotos, luego pondré música y al final saldré',['guardar las fotos','poner música','salir'],false]
 ]){
  const {p,turno}=nuevo()
  assert.equal(turno(frase)?.evento,'verificada',frase)
  assert.deepEqual(textos(p),lista)
  assert.equal(p.sinOrden,sinOrden)
  assert.deepEqual(p.enlaces,[])
 }
})

test('Acciones 53 · inserta entre dos, amplía en ambos extremos y mueve sin cambiar las identidades',()=>{
 const {p,turno}=nuevo()
 turno('Primero ordenar las piezas y luego montar el motor')
 const ids=p.pasos.map(x=>x.id)
 turno('Entre esas dos cosas voy a revisar los cables')
 turno('Al final voy a probar el motor')
 turno('Al principio quiero abrir la caja')
 assert.deepEqual(textos(p),['abrir la caja','ordenar las piezas','revisar los cables','montar el motor','probar el motor'])
 assert.deepEqual([p.pasos[1].id,p.pasos[3].id],ids)
 assert.equal(turno('Pasa lo tercero al principio').evento,'correccion')
 assert.equal(turno('Pon lo segundo antes de lo primero').evento,'correccion')
 assert.equal(turno('Pon revisar los cables justo después de ordenar las piezas').evento,'correccion')
 assert.equal(turno('Pon probar el motor al final').evento,'correccion')
 assert.equal(turno('Invierte el orden').evento,'correccion')
 assert.deepEqual(textos(p),['probar el motor','montar el motor','revisar los cables','ordenar las piezas','abrir la caja'])
 assert.equal(new Set(p.pasos.map(x=>x.id)).size,5)
})

test('Acciones 53 · un reemplazo de objeto conserva el verbo y los requisitos',()=>{
 const {p,turno}=nuevo()
 turno('Quiero lavar la taza y guardar el vaso')
 p.enlaces.push([1,2])
 p.meta='guardar el vaso'
 assert.equal(turno('Mejor cambia la taza por una fuente').evento,'correccion')
 assert.equal(turno('Cambia el vaso por la jarra').evento,'correccion')
 assert.deepEqual(textos(p),['lavar una fuente','guardar la jarra'])
 assert.equal(p.meta,'guardar la jarra')
 assert.equal(p.cambiado,2)
 assert.equal(turno('En vez de lavar una fuente prefiero limpiar la bandeja').evento,'correccion')
 assert.deepEqual(textos(p),['limpiar la bandeja','guardar la jarra'])
 assert.deepEqual(p.enlaces,[[1,2]])
 const antes=structuredClone(p)
 for(const t of ['Invierte el orden','Pasa lo último al principio','Ya hice lo segundo']){
  assert.equal(turno(t)?.evento,'conflicto',t)
  assert.deepEqual(p,antes)
 }
})

test('Acciones 53 · varios cierres son atómicos y no acreditan una tarea repetida',()=>{
 const {p,turno}=nuevo()
 turno('Primero abro las cajas, después las cierro y por último guardo el papel')
 for(const t of ['Ya abrí las cajas y ya leí el libro','No abrí las cajas','Ya casi abrí las cajas','Mañana abriré las cajas','Si abrí las cajas, ¿qué sigue?']){
  const antes=structuredClone(p)
  turno(t)
  assert.deepEqual(p,antes,t)
 }
 const r=turno('Ya abrí las cajas y ya las cerré')
 assert.equal(r.evento,'verificada')
 assert.match(r.texto,/guardo el papel/)
 assert.deepEqual(p.pasos.map(x=>x.hecho),[true,true,false])
 assert.equal(turno('Ya hice lo primero').evento,null)
 assert.equal(turno('Cambia lo primero por beber agua').evento,'conflicto')
 assert.equal(turno('Guardé el papel').evento,'verificada')
 assert.ok(p.pasos.every(x=>x.hecho))
})

test('Acciones 53 · separa consultas, objetivos, hipótesis, ambigüedad y preferencias',()=>{
 const {p,turno}=nuevo()
 for(const t of ['Quiero estar tranquilo','Solo puedo bailar si suena la música','Antes de entrar tengo que pagar','Quiero hacer pan pero no tengo levadura','Pensemos juntos en el viaje','¿Cómo quedaría?','Qué toca ahora','Dime las tareas en orden','Quiero pagar y cobrar. No he decidido el orden.'])assert.equal(turno(t),null,t)
 turno('Tengo que doblar una manta y doblar una sábana')
 const antes=structuredClone(p)
 for(const t of ['Ya hice una de las dos','Cambia uno de los pasos por barrer','Mejor dejo una de esas cosas para más tarde','Cambia lo primero por doblar una sábana','Pon lo tercero antes de lo primero']){
  assert.equal(turno(t)?.evento,'duda',t)
  assert.deepEqual(p,antes)
 }
})

test('Acciones 53 · límite de ocho sin perder el plan al añadir un noveno',()=>{
 const {p,turno}=nuevo()
 const pasos=['leer','comer','regar','lavar','coser','cortar','pintar','dormir']
 assert.equal(turno('Primero '+pasos.join(', luego '))?.evento,'verificada')
 assert.deepEqual(textos(p),pasos)
 const antes=structuredClone(p)
 assert.equal(turno('Luego voy a escribir')?.evento,'faltan')
 assert.deepEqual(p,antes)
})

test('Acciones 53 · separa orden de mención, requisitos y ausencia de prioridad',()=>{
 const {p,turno}=nuevo()
 assert.equal(turno('Mi lista para hoy es harina, miel y cereales'),null)
 const res=turno('Para mañana tengo previsto leer el guion, preparar la sala y ensayar')
 assert.match(res.texto,/orden en que los mencionaste/)
 assert.equal(p.sinOrden,false)
 assert.deepEqual(p.enlaces,[])
 assert.deepEqual(textos(p),['leer el guion','preparar la sala','ensayar'])
 assert.equal(turno('Deja lo del guion para el final').evento,'correccion')
 assert.deepEqual(textos(p),['preparar la sala','ensayar','leer el guion'])
 const b=nuevo()
 b.turno('Tengo pendientes dos llamadas, una a Elsa y otra a Luis')
 assert.deepEqual(textos(b.p),['llamada a Elsa','llamada a Luis'])
 assert.equal(b.p.sinOrden,true)
})

test('Acciones 53 · intención, elipsis y corrección en dos frases',()=>{
 const {p,turno}=nuevo()
 turno('Esta noche pensaba pasar por la tienda y después por la plaza')
 assert.deepEqual(textos(p),['pasar por la tienda','pasar por la plaza'])
 turno('Hazlo al revés, la plaza primero')
 assert.deepEqual(textos(p),['pasar por la plaza','pasar por la tienda'])
 turno('Al final no voy a pasar por la tienda. En su lugar visitaré la feria')
 assert.deepEqual(textos(p),['pasar por la plaza','visitar la feria'])
 const b=nuevo()
 b.turno('Mi lista para mañana es secar la ropa, pintar el techo y hacer la cena')
 b.turno('Ya hice la cena y también sequé la ropa')
 assert.deepEqual(b.p.pasos.map(x=>x.hecho),[true,false,true])
})
