import test from 'node:test'
import assert from 'node:assert/strict'
import {interpretar45} from '../app/habla45.mjs'

function verificar(frase,...esperadas){
 const r=interpretar45(frase)
 assert.deepEqual(r?.notas,esperadas.map(([tipo,valor])=>({tipo,valor})),frase)
 assert(Number.isFinite(r.confianza)&&r.confianza>=0&&r.confianza<=1)
 assert(r.motivo.length)
 assert.equal(!!r.bloquear,!esperadas.length)
}

test('Habla · separar las seis funciones no depende de su orden',()=>{
 const piezas=[
  ['llevo dos horas esperando el paquete','observacion','llevo dos horas esperando el paquete'],
  ['me da pena preguntar otra vez','sensacion','pena preguntar otra vez'],
  ['se me hace que perdieron la dirección','hipotesis','perdieron la dirección'],
  ['capaz y sigue en el almacén','alternativa','sigue en el almacén'],
  ['se me antoja ir en persona','impulso','ir en persona'],
  ['me propongo llegar a un acuerdo','intencion','llegar a un acuerdo']
 ]
 const nexos=[' y ',', aunque ','. ',' pero ','; ',', ']
 let comprobadas=0
 function combinar(elegidas,libres){
  if(libres.length){
   for(const fila of libres)combinar([...elegidas,fila],libres.filter(x=>x!==fila))
   return
  }
  const s=elegidas.map(([texto],j)=>(j?nexos[(j+comprobadas)%nexos.length]:'')+texto).join('')
  verificar(s,...elegidas.map(([,tipo,valor])=>[tipo,valor]))
  comprobadas++
 }
 combinar([],piezas)
 assert.equal(comprobadas,720)
})
test('Habla · cantidades, coordinación y hechos negativos conservan su alcance',()=>{
 verificar('Medí 5,25 cm en la base y 4,1 cm arriba. El sensor marca −3.5 °C.',
  ['observacion','5,25 cm en la base y 4,1 cm arriba'],['observacion','El sensor marca −3.5 °C'])
 verificar('Vi que no llegó la beca y siento miedo y alivio',
  ['observacion','no llegó la beca'],['sensacion','miedo y alivio'])
 verificar('Pz yo creo que no me ha visto, pero capaz y hay otra fila.',
  ['hipotesis','no me ha visto'],['alternativa','hay otra fila'])
 verificar('Observé que no llamó porque quería evitarme.',
  ['observacion','no llamó'],['hipotesis','quería evitarme'])
 verificar('El mensajero tardó 8 minutos porque quería molestarme.',
  ['observacion','El mensajero tardó 8 minutos'],['hipotesis','quería molestarme'])
 verificar('Vi que la editora quiso excluirnos.', ['hipotesis','la editora quiso excluirnos'])
 verificar('Se retrasó el envío, creo yo.', ['hipotesis','Se retrasó el envío'])
 verificar('Entender el resultado es mi meta.', ['intencion','Entender el resultado'])
})
test('Habla · sensaciones, dudas y deseos expresados en primera persona',()=>{
 verificar('La neta me da cosa preguntar, pero sí quiero entender',
  ['sensacion','cosa preguntar'],['intencion','entender'])
 verificar('Aunque quiero hablar con calma, traigo ganas de colgar.',
  ['intencion','hablar con calma'],['impulso','colgar'])
 verificar('Se me enchinó la piel al recordar el concierto.', ['sensacion','Se me enchinó la piel al recordar el concierto'])
 verificar('Traigo los puños apretados y la espalda tensa.', ['sensacion','los puños apretados y la espalda tensa'])
 verificar('Siento que no quiere hablar conmigo.', ['hipotesis','no quiere hablar conmigo'])
 verificar('No me ha contestado desde anoche y ya me sudan las manos.',
  ['observacion','No me ha contestado desde anoche'],['sensacion','ya me sudan las manos'])
})
test('Habla · preguntas, otras voces, condiciones y negaciones no generan notas parciales',()=>{
 const riesgos=['No es que quiera irme','Mi primo quiere llamar','Ella se siente cansada','Si me da miedo, salgo',
  '¿Me siento solo?','Él dice que quiero volver','Me dijeron que siento celos','No me dan ganas de protestar',
  'Me escribió «quiero hablar»','Nunca dije que me asustara','No se me antoja volver',
  'El sensor lleva 15 segundos inmóvil porque me odia','Igual a seis kilos','Dame la razón']
 for(const r of riesgos){
  verificar(r)
  verificar('Oí dos golpes, pero '+r)
  verificar(r+'. Quiero llamar')
 }
})
test('Habla · límites, controles, entradas neutras y repetición',()=>{
 for(const s of ['/loto','hola','nada por ahora',''])assert.equal(interpretar45(s),null)
 for(const s of ['Vi luz\u0000azul','Siento '+'x'.repeat(321),'A'.repeat(1201),'Quiero…','Vi tres luces. Otra frase inconclusa.'])verificar(s)
 verificar('Vi luz y vi luz',['observacion','luz'])
 const repetida='Pz, yo creo que sigue cargando'
 const r=interpretar45(repetida)
 r.notas[0].valor='otro dato'
 verificar(repetida,['hipotesis','sigue cargando'])
})
test('Habla · 363 combinaciones de negación, predicado y posición se excluyen completas',()=>{
 const marcas=['me siento bien','quiero salir','se me antoja hablar','me da pena','siento tristeza','pienso que me odia','estoy nerviosa','me dan ganas de irme','creo que se molestó','siento que no me quiere','observé que no contestó']
 const negativas=['no','ni siquiera','ya no','nunca','jamás','tampoco','pz yo no','la verdad no','yo nunca','por ahora no','no es cierto que']
 for(const marca of marcas)for(const neg of negativas)for(const antes of ['', 'Vi luz, pero ', 'Oí una llamada y '])verificar(antes+neg+' '+marca)
})

import {loto43} from '../app/loto43.mjs'
test('Loto · una intención ajena no se vuelve observación por cambiar de tiempo verbal',()=>{
 for(const verbo of ['intentaba','intentaron','intentaría','pretendía','pensaban','trataba de','deseaba','planeaban','decidió']){
  const l=loto43()
  l.turno('/loto abrir')
  l.turno('Noté que mis vecinos '+verbo+' cambiar el horario')
  const notas=l.turno('/loto')
  assert.match(notas,/Interpretación pendiente/,verbo)
  assert.doesNotMatch(notas,/Lo que observaste/,verbo)
 }
})
test('Loto · las peticiones de no anotar se respetan incluso con una corrección',()=>{
 const l=loto43()
 l.turno('/loto abrir')
 l.turno('Observé el reloj')
 const inicio=l.turno('/loto')
 for(const x of ['Sin apuntarlo, vi que llegó','Quiero volver pero no anotes nada','Corrijo, observé un gato, no lo guardes','Me da pena, esto queda entre nosotros']){
  l.turno(x)
  assert.equal(l.turno('/loto'),inicio)
 }
})
