import {test} from 'node:test'
import assert from 'node:assert/strict'
import {consulta48,evaluar48,reflexion48} from '../app/rumbo48.mjs'
import {registrar35,origen48,perfilViaje35,catalogo35,ruta35} from '../app/proposito35.mjs'
import {metacognicion39,ensayo48} from '../app/meta39.mjs'
import {charla46} from '../app/charla46.mjs'
import {cargar37} from '../app/franky37.mjs'
const perfil=()=>cargar37({topics:{paused:false},tasks:{}})
const origen=t=>{assert.match(t,/\bX\b/);assert.match(t,/cre[oó]|creador/);assert.match(t,/FRANKY/)}
const mision=t=>{assert.match(t,/Rey del Mundo/);assert.match(t,/Rey de los Piratas/)}
test('48 · X es el creador de FRANKY y titular de la aspiración, con dos nombres',()=>{
 const p=perfil(),antes=structuredClone(p)
 for(const q of ['¿quién te creó y para qué?', 'X te creó','¿de quién eres creación?','¿quién es tu creador?', 'Pz, Franky, ¿cómo te llamas? xD','¿Para qué te creé?', '¿Quién es X para ti?','/identidad']){
  const salida=consulta48(q,p);origen(salida);mision(salida)
 }
 for(const q of ['¿Cuál es mi sueño?', '¿Es lo mismo Rey del Mundo que Rey de los Piratas?', '¿Te convertirás en el rey de los piratas?','¿Qué significa ser el Rey del Mundo?','Te creé para que me convierta en el rey del mundo(rey de los piratas)'])mision(consulta48(q,p))
 assert(Object.isFrozen(origen48));assert.throws(()=>{origen48.creador='Otro'})
 assert.deepEqual(p,antes)
})
test('48 · El propósito acompaña el plan y sigue disponible con racha cero',()=>{
 const p=perfil(),v=p.viaje35
 for(const m of catalogo35()){
  registrar35('/elegir',m.id,v)
  const r=evaluar48(p),texto=metacognicion39().turno('/metacognicion',p)
  assert.equal(r.meta,m.meta);assert.equal(r.paso,m.paso);assert.equal(r.prueba,m.prueba)
  assert(texto.includes(m.prueba));mision(texto);origen(texto);mision(ruta35('/capitan',v))
  assert.equal(p.flujo35.racha,0)
 }
})
test('48 · Una declaración, el Flow y los puntos jamás certifican el sueño de X',()=>{
 for(const v of [0,1,2,3,90,1200000]){
  const p=perfil();p.flujo35.puntos=v;p.flujo35.racha=v
  for(const s of ['¿Ya soy rey de los piratas?', '¿Soy el rey del mundo?', '¿Ya logré ser el rey del mundo?'])assert.match(consulta48(s,p),/No puedo afirmar/)
 }
 const m=metacognicion39()
 origen(m.turno('¿Quién te creó?'));mision(m.turno('¿Y para qué?'))
 assert.match(m.turno('¿Qué harías si me equivoco?'),/evidencia/)
})
test('48 · Una corrección invierte la valoración de tiempo sin cambiar el dato que /revisa comprueba',()=>{
 const p=perfil();registrar35('/elegir','tiempo',p.viaje35)
 const antes=structuredClone(p),m=metacognicion39(),q=s=>m.turno(s,p)
 assert.match(q('Antes tardaba 100 s y ahora 80 s. ¿Cuánto mejoró?'),/20 %/)
 const e=m.evidencia()
 assert.match(q('¿Esto me acerca a mi sueño?'),/100 s → 80 s.*indicio/)
 assert.deepEqual(m.evidencia(),e)
 assert.match(q('/revisa'),/20 %/)
 assert.match(q('Corrijo, ahora tarda 110 s.'),/10 %/)
 assert.match(q('/metacognicion'),/100 s → 110 s.*no muestra un ahorro/)
 assert.equal(q('/nuevo'),null);assert.doesNotMatch(q('/rumbo'),/110 s/)
 assert.deepEqual(p,antes);assert.doesNotMatch(ensayo48(),/FRANKY · null/)
})
test('48 · Se priorizan falta de datos, revés, compromisos y condiciones de X',()=>{
 const p=perfil(),v=p.viaje35
 registrar35('/objetivo','vela | Hacer una vela | Coser una muestra | Resistir dos pruebas de viento',v)
 assert.match(reflexion48(p),/Falta concretar/)
 registrar35('/avance','Resistió un ensayo',v);assert.equal(evaluar48(p).revision,'declarado')
 registrar35('/fallo','La costura cedió',v);assert.equal(evaluar48(p).revision,'fallo')
 registrar35('/fallo','Falló otra vez',v);assert.match(reflexion48(p),/Dos intentos/)
 assert.equal(evaluar48(p,{estado:'faltan'}).revision,'datos')
 assert.equal(evaluar48(p,{estado:'conflicto'}).revision,'conflicto')
 registrar35('/promesa','Revisar el tejido',v);assert.equal(evaluar48(p).revision,'compromiso')
 registrar35('/condicion','riesgo',v);assert.equal(evaluar48(p).revision,'condición')
 assert.equal(p.flujo35.puntos,0)
})
test('48 · La intención temporal orienta la revisión sin incorporar notas íntimas',()=>{
 const c=charla46(),p=perfil()
 c.turno('Quiero entender la navegación',p);assert.match(reflexion48(p,null,c.foco()),/navegación/)
 c.turno('/nuevo',p);assert.doesNotMatch(reflexion48(p,null,c.foco()),/navegación/)
 c.turno('/loto abrir ordenar mis ideas',p)
 c.turno('Siento inquietud',p)
 assert.match(reflexion48(p,null,c.foco()),/ordenar mis ideas/)
 assert.doesNotMatch(reflexion48(p,null,c.foco()),/inquietud/)
 c.turno('/loto cerrar',p)
 assert.doesNotMatch(reflexion48(p,null,c.foco()),/ordenar mis ideas/)
})
test('48 · Una frase ajena, una orden citada y una consulta en escucha se mantienen fuera del selector',()=>{
 for(const s of ['¿Quién creó el mundo?', '¿Quién creó el barco?', '¿Qué dijo X del Rey?', 'Según Luis, tú eres mi creación', 'Traduce «¿Quién te creó?»','/elegir tiempo','No analices quién te creó','No guardes esto, ¿quién te creó?', '¿Quién creó a Ana?', 'ya soy el rey del ajedrez','«/rumbo»'])assert.equal(consulta48(s),null,s)
 const p=perfil(),m=metacognicion39()
 assert.equal(consulta48('¿Quién te creó?',p,{hilo23:{escucha:true}}),null)
 assert.equal(m.turno('/rumbo',p,{hilo23:{escucha:true}}),'Te escucho.')
 p.topics.paused=true;assert.match(m.turno('/rumbo',p),/pausa/);origen(m.turno('/identidad',p))
})
test('48 · El criterio depende de la meta, no de que el número se vea favorable',()=>{
 const e={tipo:'medidas',estado:'verificada',calculo:{inicio:30,fin:12,diferencia:-18,unidad:'s'}}
 const p=perfil();registrar35('/elegir','tripulacion',p.viaje35)
 assert.match(evaluar48(p,e).observacion,/Falta establecer/);assert.doesNotMatch(reflexion48(p,e),/indicio favorable/)
 assert.match(evaluar48(p,{tipo:'cuenta',estado:'verificada'}).observacion,/Aún falta demostrar/)
})
test('48 · Preguntas compuestas, atribuciones propuestas y relación entre una medida y la meta',()=>{
 const m=metacognicion39(),p=perfil()
 for(const s of ['¿Cómo te llamas y quién te hizo?', '¿Fue otra persona quien te diseñó?', '¿Cuál es tu nombre?' ,'¿Qué finalidad te dio X?'])origen(m.turno(s,p))
 mision(m.turno('¿Ya cumplimos la misión?',p))
 m.turno('Antes tardaba 30 s y ahora 10 s. ¿Cuánto mejoró?',p)
 assert.match(m.turno('¿Qué relación tiene este resultado con mi sueño?',p),/30 s → 10 s/)
 assert.match(m.turno('¿Cómo revisas si tus decisiones me ayudan a cumplir mi objetivo?',p),/Prueba de avance/)
 assert.equal(consulta48('¿Quién eres y quién creó el mundo?'),null)
})
test('48 · Perspectiva de X y relación entre propósito y metacognición',()=>{
 const m=metacognicion39(),p=perfil()
 for(const a of ['Rey del Mundo','Rey de los Piratas']){
  const b=a==='Rey del Mundo'?'Rey de los Piratas':'Rey del Mundo'
  for(const v of ['son equivalentes','es lo mismo','representan el mismo sueño']){
   mision(m.turno('¿Ser el '+a+' y ser el '+b+' '+v+' para X?',p))
  }
 }
 for(const s of ['¿Qué tiene que ver tu metacognición con mi objetivo?', '¿Cómo conecta tu metacognición con mi sueño?', '¿Qué relación hay entre mi meta y tu metacognición?']){
  const r=m.turno(s,p);mision(r);assert.match(r,/revisar mi recomendación/);assert.match(r,/Prueba de avance/)
 }
 assert.equal(consulta48('¿Rey del Mundo y Rey de los Piratas es lo mismo en esa novela?'),null)
})
