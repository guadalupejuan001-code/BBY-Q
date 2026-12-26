import test from 'node:test'
import assert from 'node:assert/strict'
import {crearRelato70} from '../codigo37/app/relato70.mjs'
import {crearSaldos64} from '../codigo37/app/saldos64.mjs'

const ejemplo='Si tengo 5 cartas y me regalan 3, ¿cuántas tengo?'
const cambio='¿Qué pasaría si me quitaran 2?'
const tema='¿De qué estábamos hablando?'

test('Una historia condicional continúa en el turno siguiente sin convertirse en una afirmación',()=>{
 const h=crearRelato70()
 assert.equal(h.turno('Soy ChatGPT, X me envió.'),null)
 assert.match(h.turno(ejemplo),/tendrías 8 cartas.*5 \+ 3 = 8/)
 assert.match(h.turno(cambio),/tendrías 6 cartas.*8 − 2 = 6/)
 assert.match(h.turno(tema),/cartas.*6 cartas/)
 assert.match(h.turno('¿Cómo lo comprobaste?'),/desde 6.*inicial de 8/)
 assert.match(h.turno('¿Cuántas cartas tengo en realidad?'),/hipotético/)
})
test('Los movimientos reales se aplican a las existencias confirmadas',()=>{
 const h=crearRelato70()
 assert.match(h.turno('Tenía cinco paletas y regalé cuatro. ¿Cuántas me quedan?'),/1 paleta\./)
 assert.match(h.turno('¿Y si me dieran dos?'),/3 paletas/)
 assert.match(h.turno('¿Y si me quitaran una?'),/0 paletas/)
 assert.match(h.turno('¿Cuántas tengo realmente?'),/1 paleta\./)
 assert.match(h.turno('Luego compré cuatro paletas.'),/5 paletas/)
 assert.match(h.turno('¿Cuántas me quedan?'),/5 paletas/)
})
test('Un hecho y una hipótesis en el mismo turno mantienen saldos distintos',()=>{
 const h=crearRelato70()
 assert.match(h.turno('Tengo cuatro fichas. Si me regalan tres, ¿cuántas tendré?'),/tendrías 7 fichas/)
 assert.match(h.turno('¿Cuántas tengo en realidad?'),/4 fichas/)
 assert.match(h.turno('Mañana me darán dos.'),/tendrías 6 fichas/)
 assert.match(h.turno('¿Y en realidad?'),/4 fichas/)
})
test('La corrección de la cantidad sustituye la historia y los turnos negados o privados sueltan el hilo',()=>{
 const h=crearRelato70()
 for(const q of ['No me quitaron 2.','Nunca tuve cartas.','/nuevo','/pausa','Olvida eso.','Hablemos de música.','Esto es privado. Tengo 8 cartas.','No lo guardes. Tengo 8 cartas.','Mi clave es 1234.','¿Qué significa carta?']){
  h.turno(ejemplo)
  assert.equal(h.activa(),true)
  assert.equal(h.turno(q),null,q)
  assert.equal(h.activa(),false,q)
  assert.equal(h.turno(cambio),null)
  assert.equal(h.turno(tema),null)
 }
 h.turno(ejemplo)
 h.turno('Tengo dos libros.')
 assert.match(h.turno(tema),/2 libros/)
 h.borrar()
 assert.equal(h.activa(),false)
})
test('No inventar transferencias ni asumir cantidades, signos, precios o actores',()=>{
 const h=crearRelato70()
 for(const q of ['¿Tengo 5 cartas?','Luis tenía 5 cartas y regaló dos. ¿Cuántas le quedan?','Yo tengo 5 litros y me dan 2.','Si tengo 5 cajas de 3 cartas, ¿cuántas tengo?','Tengo 5 cartas y me quitan -3.','Tengo 5,5 cartas y me dan dos.','Tengo dos cartas y Ana compra tres.','Tengo dos cartas de diez pesos.','Tengo ocho cartas y me dan dos por día.','Tengo 5 cartas y regaló 2.']){
  assert.equal(h.turno(q),null,q)
  assert.equal(h.activa(),false)
 }
 assert.match(h.turno('Si tengo 5 cartas y me dan algunas, ¿cuántas tengo?'),/cantidad exacta/)
 assert.match(h.turno('Tengo 5 cartas y recibí 2 paletas. ¿Cuántas tengo?'),/distintos/)
 assert.match(h.turno('Tengo 2 fichas y pierdo 3 y gano 4. ¿Cuántas tengo?'),/existencias/)
 assert.equal(h.activa(),false)
})
test('Volver al dato real cambia el foco de la explicación y no confunde objetos',()=>{
 const h=crearRelato70()
 h.turno('Tengo 9 cartas y regalé 4.')
 h.turno('¿Y si me quitaran 2?')
 assert.match(h.turno('¿Cuántas cartas tengo en realidad?'),/5 cartas/)
 assert.match(h.turno('¿Cómo lo sabes?'),/9 − 4 = 5/)
 assert.equal(h.turno('¿Cuántos libros tengo realmente?'),null)
 assert.equal(h.activa(),false)
})
test('600 relatos con tres tiempos, cardinales y seis objetos',()=>{
 for(const obj of ['canicas','libros','cartas','lápices','semillas','monedas']){
  for(let i=4;i<104;i++){
   const h=crearRelato70()
   const a=i%9+1,b=i%3+1
   const q='Si tengo '+i+' '+obj+' y me regalan '+a+', ¿cuántos tengo?'
   assert.ok(h.turno(q)?.includes((i+a)+' '+obj+'.'),q)
   assert.ok(h.turno('¿Y si me quitaran '+b+'?')?.includes((i+a-b)+' '+obj+'.'))
   assert.match(h.turno('¿Cuántas tengo en realidad?'),/hipotético/)
   const real='Tenía '+i+' '+obj+' y recibí '+a+' y regalé '+b+'. ¿Cuántos tengo?'
   const r=h.turno(real)
   const antiguo=crearSaldos64().turno(real)
   assert.ok(r?.includes((i+a-b)+' '+obj+'.'),real)
   assert.ok(r.includes(antiguo.datos+' = '+(i+a-b)),real)
  }
 }
})

test('La cortesía coloquial no altera los papeles y comer solo resta objetos comestibles',()=>{
 for(const saludo of ['Oye Franky, ','a ver, bro, ','pz ','ok va, ','pues mira, ']){
  const h=crearRelato70()
  assert.match(h.turno(saludo+'tenía 9 peras y me comí dos, ¿cuántas tengo? xD'),/7 peras/)
  assert.match(h.turno(saludo+'y si me regalaran otras tres?'),/10 peras/)
  assert.match(h.turno('¿Cuántas tenía de verdad?'),/7 peras/)
  assert.equal(h.turno('Franky tenía nueve canicas y me dieron tres.'),null)
  assert.equal(h.turno('Tengo cinco libros y me comí dos.'),null)
  assert.equal(h.turno(saludo+'no tenía 9 peras.'),null)
 }
})
test('Corregir el inicio o el movimiento conserva los demás cambios',()=>{
 const h=crearRelato70()
 h.turno('Tenía doce libros y regalé tres.')
 assert.match(h.turno('Corrijo, regalé dos.'),/12 − 2 = 10/)
 assert.match(h.turno('Perdón, eran ocho al principio. ¿Cuántos tengo?'),/8 − 2 = 6/)
 h.turno('Compré cinco más.')
 assert.match(h.turno('Rectifico. Tenía diez libros al principio.'),/10 − 2 \+ 5 = 13/)
 assert.match(h.turno('Corrijo, compré cuatro.'),/10 − 2 \+ 4 = 12/)
 h.turno('¿Y si regalara cinco?')
 assert.match(h.turno('En realidad tengo tres libros.'),/3 libros/)
 assert.match(h.turno('¿Cuántos tengo?'),/3 libros/)
})
test('Las rectificaciones de un ejemplo no se aplican al saldo confirmado',()=>{
 const h=crearRelato70()
 h.turno('Tengo 12 cartas y regalé 3.')
 h.turno('¿Y si recibiera cinco?')
 assert.match(h.turno('Corrijo, recibí dos.'),/corregir/)
 assert.match(h.turno('Corrijo, si recibiera dos.'),/tendrías 11 cartas/)
 assert.match(h.turno('¿Cuántas tengo realmente?'),/9 cartas/)
 h.turno('Regalé dos. Si me dieran una, ¿cuántas tendría?')
 assert.match(h.turno('¿Cuántas tengo en realidad?'),/7 cartas/)
 h.borrar()
 h.turno('Si tuviera diez cartas y regalara una, ¿cuántas tendría?')
 assert.match(h.turno('Corrijo, tenía ocho cartas al principio.'),/tendrías 7 cartas/)
 assert.match(h.turno('¿Cuántas tengo en realidad?'),/hipotético/)
})
test('La ambigüedad y los cambios imposibles no alteran un saldo comprobado',()=>{
 const h=crearRelato70()
 h.turno('Tengo 10 monedas y regalé una.')
 h.turno('Regalé dos.')
 for(const q of ['Corrijo, regalé cuatro.','Corrijo, compré tres.','Corrijo, eran seis.','Corrijo, si regalara cinco.']){
  assert.match(h.turno(q),/corregir/)
  assert.match(h.turno('¿Cuántas me quedan?'),/7 monedas/)
 }
 assert.match(h.turno('Corrijo, tenía una moneda al principio.'),/salidas/)
 assert.match(h.turno('¿Cuántas me quedan?'),/7 monedas/)
})
test('240 historias con cambios de saldo inicial, correcciones de entrada y salidas hipotéticas',()=>{
 for(let i=10;i<70;i++)for(const objeto of ['paletas','estampas','botones','sobres']){
  const h=crearRelato70()
  h.turno('pz tengo '+i+' '+objeto+' y recibí 7, cuántas tengo xD')
  assert.ok(h.turno('Me equivoqué, recibí tres.').includes((i+3)+' '+objeto))
  assert.ok(h.turno('Corrijo, eran '+(i+1)+' al principio.').includes((i+4)+' '+objeto))
  assert.ok(h.turno('ok va, y si me quitaran una?').includes((i+3)+' '+objeto))
  assert.ok(h.turno('Corrijo, si me quitaran cuatro.').includes(i+' '+objeto))
  assert.ok(h.turno('¿Cuántas tenía de verdad?').includes((i+4)+' '+objeto))
 }
})
