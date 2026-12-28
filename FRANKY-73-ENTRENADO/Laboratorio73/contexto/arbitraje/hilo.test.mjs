import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
const hilo=()=>crearGenesis72({},()=>assert.fail('Los huecos no se guardan en el perfil'))
async function correr(g,...ss){
 for(const s of ss)await g.turno(s)
 return g.detalle()
}
test('Elipsis con dos roles intercambiables y un atributo fuera del vocabulario',async()=>{
 const g=hilo()
 const q='¿Qué nuno tiene Batel?'
 assert.equal((await correr(g,'El nuno de Batel es Marfil.','El nuno de Bador es Índigo.',q)).valor,'Marfil')
 assert.equal((await correr(g,'¿Y el de Bador?')).valor,'Índigo')
})
test('Se separan atributo, portador y tiempo de la corrección',async()=>{
 const g=hilo()
 const q='¿Qué lirco tiene Yetu?'
 const a=await correr(g,'El lirco de Yetu es Nol.','El lirco de Later es Zor.','El zulo de Yetu es Ris.',q)
 assert.equal(a.valor,'Nol')
 assert.deepEqual(a.evidencia.map(e=>e.turno),[1])
 assert.equal((await correr(g,'El lirco de Yetu es Ruz.',q)).estado,'contradiccion')
 assert.equal((await correr(g,'Ahora el lirco de Yetu es Pex.',q)).valor,'Pex')
})
test('Se pide el día retirado y se usa la contestación en su contexto',async()=>{
 const g=hilo(),q='¿Qué día es el taller?'
 const falta=await correr(g,'El taller era el lunes.','Cambiaron el día del taller.',q)
 assert.equal(falta.valor,null)
 assert.match(falta.texto,/¿.*día.*taller/u)
 const r=await correr(g,'El viernes.','¿Y ahora?')
 assert.equal(r.valor,'viernes')
 assert.equal(r.evidencia.at(-1).contenido,'El viernes')
 assert.equal(JSON.parse(await g.turno('/evidencia72')).evidencia.at(-1).consulta,q)
 assert.equal((await correr(g,'El taller será el domingo.',q)).valor,'domingo')
})
test('Un cambio de hora no cancela el día',async()=>{
 const r=await correr(hilo(),'La cita será el lunes.','Han cambiado la hora, falta confirmar.','¿Qué día es la cita?')
 assert.equal(r.valor,'lunes')
})
test('Corregir un rasgo no cancela el de otro referente',async()=>{
 const q='¿Qué día es la reunión?'
 const r=await correr(hilo(),'La reunión es el lunes.','La cena es el jueves.','Se cambió el día de la cena.',q)
 assert.equal(r.valor,'lunes')
})
test('Negativas e hipótesis no rellenan el dato ausente',async()=>{
 for(const respuesta of ['No sé.','Quizá el jueves.','Puede que el domingo.','Muchas gracias.','¿El sábado?']){
  const g=hilo(),q='¿Qué día es el taller?'
  const r=await correr(g,'El taller era el lunes.','Cambiaron el día del taller.',q,respuesta,q)
  assert.equal(r?.valor??null,null,respuesta)
 }
})
test('Se olvidan los huecos completados al cerrar, borrar, pausar o agotar la ventana',async()=>{
 for(const orden of [['/nuevo'],['/contexto45 borrar'],['/pausa'],Array(13).fill('El verano es caluroso.')]){
  const g=hilo(),q='¿Qué día es el taller?'
  await correr(g,'El taller era el lunes.','Cambiaron el día del taller.',q,'El viernes.')
  assert.equal((await correr(g,q)).valor,'viernes')
  assert.notEqual((await correr(g,...orden,q))?.valor,'viernes',orden[0])
 }
})
test('La afirmación que precede a una duda no desaparece',async()=>{
 const r=await correr(hilo(),'Mi agenda queda en casa.','Alguien la cambió de sitio, no sé dónde.','¿Dónde está mi agenda?')
 assert.equal(r.valor,null)
 assert.match(r.texto,/¿.*agenda/u)
})
test('Se distingue una conjunción temporal de una petición sin interrogantes',async()=>{
 const g=hilo()
 const r=await correr(g,'Cuando hay viento y el río baja, se iza la bandera amarilla.','Hay viento en Yabe.','El río baja.','¿Qué bandera se iza en Yabe?')
 assert.equal(r.valor,'amarilla')
 assert.equal(new Set(r.evidencia.map(e=>e.turno)).size,3)
})
test('Se normaliza el comienzo informal sin cambiar las entidades',async()=>{
 const r=await correr(hilo(),'La bufanda es roja.','Oye, ¿me puedes decir de qué color es la bufanda, porfa?')
 assert.equal(r.valor,'roja')
})
test('Una aclaración no convierte un desacuerdo en hecho cierto',async()=>{
 const g=hilo(),q='¿Qué zarrio tiene Nuse?'
 const r=await correr(g,'El zarrio de Nuse es Tur.','El zarrio de Nuse es Mal.',q,'Taro.',q)
 assert.equal(r.estado,'contradiccion')
 assert.equal(r.confianza,0)
})
test('Una consulta sobre otro portador no hereda automáticamente el valor',async()=>{
 const g=hilo(),q='¿Qué nido tiene Sara?'
 await correr(g,'El nido de Sara es otro.',q,'Piedra.')
 assert.notEqual((await correr(g,'¿Qué nido tiene Lua?'))?.valor,'Piedra')
})
test('El extremo global no contesta una comparación entre otros dos participantes',async()=>{
 const g=hilo()
 const a=await correr(g,'Rosalía llegó antes que Ramón.','Rosalía llegó antes que Malena.','¿Quién llegó antes, Ramón o Malena?')
 assert.equal(a.estado,'desconocido')
 assert.match(a.texto,/¿.*Ramón.*Malena/u)
 assert.equal((await correr(g,'Malena llegó después de Ramón.','¿Quién llegó después, Ramón o Malena?')).valor,'Malena')
})
test('Un retiro sin el nombre no basta para reactivar el dato viejo',async()=>{
 const r=await correr(hilo(),'El péndulo es azul.','Me he confundido, no sé de qué color es.','¿De qué color es el péndulo?')
 assert.equal(r.valor,null)
 assert.match(r.pregunta,/color/)
})
test('Una alusión parcial no descarta una eliminación ya demostrada',async()=>{
 const g=hilo()
 const r=await correr(g,'En la plaza ofrecen dos menús.','El menú Coral lleva fideos y el menú Vela, patatas.','Han tachado el de los fideos.','Voy a pedir el único que queda. ¿Cómo se llama el menú?')
 assert.equal(r.valor,'Vela')
})
