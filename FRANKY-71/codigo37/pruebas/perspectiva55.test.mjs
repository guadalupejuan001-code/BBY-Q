import test from 'node:test'
import assert from 'node:assert/strict'
import {escena53,ensayo55} from '../app/escena53.mjs'
import {puente52} from '../app/puente52.mjs'
import {vacio52} from '../app/espejo52.mjs'

function historia(...frases){
 const e=escena53()
 const t=q=>{
  const r=e.turno(q)
  assert.ok(r,q)
  return r.texto
 }
 for(const s of frases)t(s)
 return t
}
test('La búsqueda cambia al presenciar un traslado, el hecho se mantiene',()=>{
 for(const vio of [true,false]){
  const t=historia('Eva guarda la pluma en la mesa. Luis la mueve al cajón. Eva '+(vio?'ve el cambio.':'no presencia el cambio y nadie le avisa.'))
  assert.match(t('¿Dónde buscará Eva la pluma?'),vio?/cajón/:/mesa/)
  assert.match(t('¿Dónde cree Eva que está la pluma?'),vio?/cajón/:/mesa/)
  assert.match(t('¿Dónde está la pluma ahora?'),/cajón/)
  assert.match(t('¿Dónde estaba antes?'),/mesa/)
 }
})
test('Mensaje falso dirigido, sin contaminar el relato ni a otro testigo',()=>{
 const t=historia('Eva guardó el documento en la caja. Luis lo puso en la repisa. Rita vio el cambio.',
  'Luis le dijo a Eva que el documento está en la bolsa.')
 assert.match(t('¿Dónde buscaría Eva el documento?'),/bolsa/)
 assert.match(t('¿Dónde cree Luis que está el documento?'),/repisa/)
 assert.match(t('¿Dónde cree Rita que está el documento?'),/repisa/)
 assert.doesNotMatch(t('/escena'),/bolsa/)
 assert.match(t('/perspectivas Eva'),/aviso de Luis/)
 assert.doesNotMatch(t('/perspectivas Eva'),/Rita/)
 t('Eva vio el documento en la repisa.')
 assert.match(t('¿Dónde cree Eva que está el documento?'),/repisa/)
})
test('Una ausencia y el regreso conservan el punto de vista anterior',()=>{
 const t=historia('Sara colocó el anillo en la bandeja.', 'Sara salió de la sala.', 'Iván lo movió al escritorio.', 'Sara volvió.')
 assert.match(t('¿Dónde lo buscará Sara?'),/bandeja/)
 t('Iván le avisó a Sara del cambio.')
 assert.match(t('¿Dónde cree Sara que está el anillo?'),/escritorio/)
})
test('Percepción indirecta con destinatario explícito y sin lugar comprobado',()=>{
 const t=historia('Rosa le dijo a Félix que el libro está en el sótano.')
 assert.match(t('¿Dónde cree Félix que está el libro?'),/sótano/)
 assert.doesNotMatch(t('/escena'),/sótano/)
 assert.match(t('¿Sabe Félix dónde está el libro?'),/falta/)
 t('El libro está en la sala.')
 assert.match(t('¿Dónde cree Félix que está el libro?'),/sótano/)
 assert.match(t('¿Dónde está el libro?'),/sala/)
})
test('Una creencia atribuida no se vuelve un hecho por repetirla',()=>{
 const t=historia('La cámara está en la bodega. Ruy cree que la cámara está en el baño.')
 assert.match(t('¿Dónde cree Ruy que está la cámara?'),/baño/)
 assert.match(t('¿Dónde está ahora la cámara?'),/bodega/)
 assert.match(t('¿Dónde cree Olga que está la cámara?'),/falta/)
 assert.match(t('¿Dónde cree Olga que Ruy piensa que está la cámara?'),/faltan/)
})
test('Un desconocido que no vio el cambio no recibe el lugar anterior',()=>{
 const t=historia('La carta está en la caja. La carta está en el cajón. Ana no vio el cambio.')
 assert.match(t('¿Dónde buscará Ana la carta?'),/falta/)
 assert.doesNotMatch(t('¿Dónde cree Ana que está la carta?'),/caja|cajón/)
})
test('Un mensaje distinto invalida una hipótesis sin cambiar la ubicación',()=>{
 const t=historia('Mila guardó las paletas en el congelador. Ada las puso en la bolsa. Mila no vio el traslado.')
 assert.match(t('¿Dónde las buscará Mila?'),/congelador/)
 t('Ada le contó a Mila que las paletas están en el carrito.')
 assert.match(t('Según Mila, ¿dónde están las paletas?'),/carrito/)
 assert.match(t('¿Dónde están las paletas?'),/bolsa/)
 t('Mila olvidó dónde están las paletas.')
 assert.match(t('¿Dónde buscará Mila las paletas?'),/falta/)
})
test('Un objeto dentro de otro solo sigue al recipiente en la versión de quien vio el traslado',()=>{
 const t=historia('Alba pone la joya en la caja. Alba pone la caja en el cajón. Mar pone la caja en la bolsa. Alba no vio el traslado.')
 assert.match(t('¿Dónde está la joya?'),/caja.*bolsa/)
 assert.match(t('¿Dónde cree Alba que está la joya?'),/caja.*cajón/)
 assert.doesNotMatch(t('¿Dónde cree Alba que está la joya?'),/bolsa/)
})
test('Una versión incierta no reemplaza una observación',()=>{
 const t=escena53().turno
 t('Enzo guardó la libreta en el armario.')
 for(const f of ['Si Ana mueve la libreta a la cama, ¿qué pasaría?', 'No guardes esto, Enzo vio el cambio.', 'Ana dijo que la libreta está en la cama.', 'Tal vez Enzo vio la libreta en la cama.','Ana le dijo a Enzo que mi contraseña está en la cama.'])assert.equal(t(f),null,f)
 assert.match(t('¿Dónde cree Enzo que está la libreta?').texto,/armario/)
})
test('Dos objetos similares requieren aclarar el color',()=>{
 const t=historia('Andrés guardó la llave verde en la cocina. Iris guardó la llave roja en el bolso.')
 assert.match(t('¿Dónde buscará Andrés la llave?'),/varias|exactamente/)
 assert.match(t('¿Dónde buscará Andrés la llave verde?'),/cocina/)
})
test('Se conserva la pregunta pendiente por falta de información sin perder los hechos anteriores',()=>{
 const t=historia('La vela está en la caja. ¿Dónde buscará Zoe la vela?')
 assert.match(t('¿Dónde está la vela?'),/caja/)
 assert.match(t('¿Dónde buscará Zoe la vela?'),/falta/)
})
test('Rectificación de un hecho y de una observación',()=>{
 const t=historia('Nora puso la lámpara en el pasillo. Sara la movió al salón. Nora vio el cambio.')
 t('Corrección, la lámpara está en la cocina.')
 assert.match(t('¿Dónde cree Nora que está la lámpara?'),/cocina/)
 t('Nora no vio el cambio.')
 assert.match(t('¿Dónde cree Nora que está la lámpara?'),/pasillo/)
 assert.match(t('¿Dónde está la lámpara?'),/cocina/)
})
test('Dos sesiones no intercambian personas. La demostración no interfiere',()=>{
 const a=historia('Tania dejó la llave en la biblioteca.'),b=historia()
 assert.match(ensayo55(),/cajón/)
 assert.match(a('/perspectivas'),/Tania/)
 assert.doesNotMatch(b('/perspectivas'),/Tania/)
 a('/escena borrar')
 assert.doesNotMatch(a('/perspectivas'),/Tania|biblioteca/)
})
test('Se respetan la pausa, los datos personales y el reinicio en el puente del chat',()=>{
 const puente=puente52({paso(){}}),p={topics:{},contraste52:vacio52()},loto={pausado:()=>false,abierto:()=>false}
 const t=q=>puente.turno(q,p,{},loto,()=>{})
 for(const fin of ['/pausa','/nuevo','/reiniciar-temas confirmar','/escena borrar','cambiemos de tema','solo escucha']){
  t('Beatriz guardó el silbato en el almacén.')
  assert.match(t('/perspectivas Beatriz'),/almacén/)
  t(fin)
  assert.doesNotMatch(t('/perspectivas'),/almacén|Beatriz/)
  assert.doesNotMatch(JSON.stringify(p),/almacén|Beatriz|silbato/)
 }
})
test('La observación desconocida es diferente de la ausencia confirmada',()=>{
 const t=historia('Nicolás guardó la cinta en la bolsa. Nuria la movió al armario. No se sabe si Nicolás vio el traslado.')
 assert.match(t('¿Dónde buscará Nicolás la cinta?'),/falta.*Nicolás/)
 assert.doesNotMatch(t('¿Dónde cree Nicolás que está la cinta?'),/bolsa|armario/)
 t('Nicolás no vio el cambio.')
 assert.match(t('¿Dónde buscará Nicolás la cinta?'),/bolsa/)
 t('Nicolás vio la cinta en el armario.')
 assert.match(t('¿Dónde buscará Nicolás la cinta?'),/armario/)
})
test('Una referencia retrospectiva no sustituye una observación posterior',()=>{
 const t=historia('Sonia guardó la agenda en la caja. Noah la dejó en el taller. Rita la llevó al despacho.')
 t('Sonia vio el segundo traslado.')
 t('Sonia vio el primer traslado.')
 assert.match(t('¿Dónde cree Sonia que está la agenda?'),/despacho/)
 assert.match(t('¿Dónde creía Sonia que estaba la agenda antes?'),/taller/)
 assert.match(t('¿Dónde está la agenda en realidad?'),/despacho/)
 assert.match(t('Sonia vio el tercer traslado.'),/falta/)
})
test('Una persona puede rechazar explícitamente la información de otra',()=>{
 const t=historia('Lara metió el cepillo en el cajón. Ciro lo pasó al estante. Lara no vio el cambio.',
  'Ciro le dijo a Lara por teléfono que el cepillo está en el bote.')
 assert.match(t('¿Dónde cree Lara que está el cepillo?'),/bote/)
 t('Lara no le creyó a Ciro.')
 assert.match(t('¿Dónde buscará Lara el cepillo?'),/cajón/)
 assert.match(t('¿Dónde está el cepillo de verdad?'),/estante/)
})
test('Un cambio presenciado solo puede apuntar al autor y al objeto correctos',()=>{
 const t=historia('Pía dejó el abrigo en la silla. Leo lo pasó al sillón.')
 assert.match(t('Pía vio a Eva mover el abrigo.'),/falta/)
 assert.match(t('¿Dónde buscaría Pía el abrigo?'),/silla/)
 t('Pía vio a Leo mover el abrigo.')
 assert.match(t('¿Dónde buscaría Pía el abrigo?'),/sillón/)
})
test('Mencionar el canal de una conversación no permite introducir números ni datos privados',()=>{
 const t=escena53().turno
 t('Nuria guarda el caramelo en la caja.')
 for(const q of ['Lía le dijo a Nuria por teléfono que su teléfono está en el cajón.', 'Lía le dijo a Nuria por teléfono que la clave está en la bolsa.', 'Lía le dijo a Nuria por teléfono que su número es 555555555.'])assert.equal(t(q),null)
 assert.match(t('/perspectivas Nuria').texto,/caja/)
})
test('Aviso pendiente hasta su lectura, sin alterar el hecho',()=>{
 const t=historia('Oriol guarda la libreta en el estante. Laura pasa la libreta del estante a la caja.',
  'Laura le envía un mensaje a Oriol diciendo que la libreta está en el cajón.','Oriol no lee el mensaje.')
 assert.match(t('¿Dónde buscará Oriol la libreta cuando vuelva?'),/estante/)
 t('Oriol lee el mensaje.')
 assert.match(t('Al volver, ¿dónde buscará Oriol la libreta primero?'),/cajón/)
 assert.match(t('¿Dónde está la libreta ahora?'),/caja/)
 assert.equal(t('/escena').split('\\n').length,1)
})
test('Dos testigos iniciales conservan perspectivas independientes',()=>{
 const t=historia('Lucía y Bruno ven un disco en la sala. Bruno lo guarda en la caja sin que Lucía lo vea.')
 assert.match(t('¿Dónde cree Lucía que está el disco?'),/sala/)
 assert.match(t('¿Dónde cree Bruno que está el disco?'),/caja/)
 assert.doesNotMatch(t('/escena'),/sin que/)
})
test('Las órdenes para reordenar un plan no se interpretan como traslados físicos',()=>{
 const t=escena53().turno
 for(const q of ['Pasa la visita al principio.', 'Pasa el entrenamiento al final.', 'Mueve el desayuno al primer lugar.'])assert.equal(t(q),null,q)
 assert.match(t('Julia pasó el mapa al cajón.').texto,/cajón/)
})
