import test from 'node:test'
import assert from 'node:assert/strict'
import {accion53,indice53,cierre53} from '../app/lexico53.mjs'

test('53 · reduce flexiones, artículos y clíticos conservando objeto y destinatario',()=>{
 for(const forma of ['Escribo una canción para Inés','escribiré la canción para Inés','escribí canción para Inés','haber escrito la canción para Inés','escrita la canción para Inés','escriba la canción para Inés']){
  assert.deepEqual(accion53(forma),{verbo:'escribir',objetos:['cancion','ines'],lema:'escribir cancion ines'},forma)
 }
 assert.deepEqual(accion53('el pañuelo azul'),{verbo:'',objetos:['pañuelo','azul'],lema:'pañuelo azul'})
 assert.deepEqual(accion53('ponérselo a Raúl'),{verbo:'poner',objetos:['raul'],lema:'poner raul'})
 assert.deepEqual(accion53('la entrega del té'),{verbo:'entregar',objetos:['te'],lema:'entregar te'})
 assert.deepEqual(accion53('a la estación'),{verbo:'',objetos:['estacion'],lema:'estacion'})
})

test('53 · la referencia concuerda con un único paso, sin prioridad por posición',()=>{
 const xs=Object.freeze(['escribo la carta','cierro el sobre','firmar la carta','cierro la ventana','cierro el candado'])
 for(const [q,i] of [['escribirla',0],['cerrar el sobre',1],['el sobre',1],['la carta',-1],['escribirlo',-1],['la firma',2],
 ['cerrarla',3],['cerrarlo',-1],['cerrar',-1],['el cierre de la ventana',3],['cortar la carta',-1],['escribir la ventana',-1]]){
  assert.equal(indice53(q,xs),i,q)
  assert.equal(indice53(q,xs.toReversed()),i<0?-1:xs.length-1-i,q)
 }
 assert.equal(indice53('abrir la puerta',['abrir la puerta','abro la puerta']),-1)
 assert.equal(indice53('medir el radio',['medir el diámetro','mover el radio']),-1)
 assert.equal(indice53('cortar el hilo',['recortar el hilo']),-1)
 assert.equal(indice53('escribir a Ana',['escribir a Ana','escribir a Anabel']),0)
 assert.equal(indice53('escribir a Ana',['escribir a Anabel']),-1)
})

test('53 · referencias nominales, de lugar y verbos generalizados',()=>{
 const xs=['compro naranjas','ensayar','reservaré un turno','ir al puerto','ir al museo','sirvo té','lijar la viga','llamar a Leo','leer']
 for(const [q,i] of [['la compra de naranjas',0],['ensayar antes',1],['la reserva',2],['la visita al puerto',3],
 ['el museo',4],['servir el té',5],['lijo la viga',6],['el lijado de la viga',6],['la llamada a Leo',7],['la lectura',8]]){
  assert.equal(indice53(q,xs),i,q)
 }
 assert.equal(indice53('la compra de peras',xs),-1)
 assert.equal(indice53('la visita',xs),-1)
 assert.equal(indice53('la reserva',['reservar el turno','reservar la mesa']),-1)
})

test('53 · la confirmación exige una forma de pasado o un estado resultante',()=>{
 const xs=Object.freeze(['elijo las plantas','retocarlas','pongo la mesa','seco los vasos','los guardo',
  'correr','visitar el museo','terminar la maqueta','lavarme las manos','ir al banco','mandárselo a Lola','mandárselo a Luis'])
 for(const [q,i] of [['Ya elegi las plantas',0],['¡Ya las retoqué!',1],['La mesa ya está puesta.',2],['Ya puse la mesa',2],
 ['Ya quedó puesta la mesa',2],['Ya tengo la mesa puesta',2],['Ya sequé los vasos',3],['Ya los guardé',4],
 ['He terminado de correr',5],['Acabo de correr',5],['Visité el museo',6],['La maqueta está lista',7],['Ya me lavé las manos',8],
 ['Ya fui al banco',9],['Ya se lo mandé a Lola',10],['Ya se lo he mandado a Luis',11],['Ya se lo mandé',-1]]){
  assert.equal(cierre53(q,xs),i,q)
 }
 assert.equal(cierre53('Ya hice una de las llamadas',['llamar a Alba','llamar a Noé']),-1)
 assert.equal(cierre53('Ya la terminé',['coser la bolsa','lavar la bolsa']),-1)
 assert.equal(cierre53('La bolsa ya está lista',['coser la bolsa','lavar la bolsa']),-1)
})

test('53 · cambios ortográficos, familias irregulares y verbos fuera del inventario',()=>{
 for(const [v,forma] of Object.entries({apagar:'apagué',organizar:'organicé',averiguar:'averigüé',construir:'construí',leer:'leí',traer:'traje',
   proponer:'propuse',mantener:'mantuve',rehacer:'rehice',traducir:'traduje',venir:'vine',volver:'volví',alisar:'alisé',lijar:'lijé'})){
  assert.equal(cierre53('Ya '+forma,[v]),0,v)
  assert.equal(cierre53('Ya he '+forma,[v]),null,v)
 }
 for(const [v,forma] of Object.entries({devolver:'devuelto',abrir:'abierto',rehacer:'rehecho',imprimir:'impreso',
   traducir:'traducido',alisar:'alisado',proponer:'propuesto'})){
  assert.equal(cierre53('Ya he '+forma,[v]),0,v)
 }
})

test('53 · preguntas, hipótesis, intenciones y citas no cierran acciones',()=>{
 const xs=Object.freeze(['abrir la caja','hacer la compra','preparar café'])
 for(const q of ['Ya no abrí la caja','Todavía no he abierto la caja','¿Ya abrí la caja?','Ya abrí la caja?',
  'Si ya abrí la caja','Quizá abrí la caja','Cuando haya abierto la caja','Me parece que está abierta la caja',
  'Ya voy a abrir la caja','Ya abriré la caja','Ya he intentado abrir la caja','Ya decidí abrir la caja','Quiero abrir la caja',
  'Ya casi abrí la caja','Nunca abrí la caja','Dijo «Ya abrí la caja»','Ya abrí la caja. No la cierres',
  'Ya abrí la caja pero no pude','Ya abrí la caja y preparé café','Ya abrí la caja\nNo hagas nada','Prepare café',
  'prepare café','Ya he abrí la caja','Hola','Ya '.repeat(600),null,{},123]){
  assert.equal(cierre53(q,xs),null,String(q).slice(0,60))
 }
 assert.equal(cierre53('Preparé café',xs),2)
 assert.equal(cierre53('Ya abrí la caja roja',xs),-1)
 assert.equal(indice53({},xs),-1)
 assert.equal(indice53('la caja',null),-1)
})

test('53 · separa nombres de participios, pronombres y formas de primera persona',()=>{
 assert.deepEqual(accion53('la comida'),{verbo:'',objetos:['comida'],lema:'comida'})
 assert.equal(accion53('me visto').verbo,'vestir')
 assert.equal(accion53('la he visto').verbo,'ver')
 assert.equal(accion53('se ha escrito la nota').verbo,'escribir')
 assert.equal(cierre53('Ya se han revisado las notas',['escribir las notas','revisar las notas']),1)
 assert.equal(accion53('Confirmé la fecha').verbo,'confirmar')
 assert.equal(accion53('Conduzco el coche').verbo,'conducir')
})

test('53 · combinaciones generadas mantienen identidad, ambigüedad y negación',()=>{
 const formas={
  mostrar:'muestro mostraré mostré mostrado',ver:'veo veré vi visto',revisar:'reviso revisaré revisé revisado',
  elegir:'elijo elegiré elegí elegido',guardar:'guardo guardaré guardé guardado',traer:'traigo traeré traje traído',
  colocar:'coloco colocaré coloqué colocado',devolver:'devuelvo devolveré devolví devuelto',hacer:'hago haré hice hecho'
 }
 const verbos=Object.keys(formas)
 for(const [i,v] of verbos.entries()){
  const [presente,futuro,pasado,participio]=formas[v].split(' ')
  const otro=verbos[(i+1)%verbos.length]
  for(const objeto of ['el cartel','la tarjeta','los cuadros','las piezas']){
   const xs=Object.freeze([presente+' '+objeto,otro+' '+objeto,v+' un dibujo'])
   assert.equal(indice53(objeto,xs),-1)
   assert.equal(indice53(v,xs),-1)
   assert.equal(indice53(futuro+' '+objeto,xs),0)
   assert.equal(cierre53('Ya '+pasado+' '+objeto,xs),0)
   assert.equal(cierre53('He '+participio+' '+objeto,xs),0)
   assert.equal(cierre53('Ya '+pasado+' un dibujo',xs),2)
   for(const q of ['Ya no '+pasado,'Ya '+futuro,'Tal vez '+pasado,'¿Ya '+pasado,'Si ya '+pasado,'Quiero '+v]){
    assert.equal(cierre53(q+' '+objeto,xs),null,q)
   }
  }
 }
})
