import {test} from 'node:test'
import assert from 'node:assert/strict'
import {catalogo59,crearCiencias59} from '../app/ciencias59.mjs'
import {crearEstudio59} from '../app/estudio59.mjs'
import {crearPalabras59} from '../app/palabras59.mjs'
import {resolverDimensiones59 as unidades} from '../app/dimensiones59.mjs'

function sesion(perfil={},save=()=>{}){
 const motor=crearCiencias59()
 motor.validar(perfil.aprendiz59)
 return {motor,perfil,decir:q=>motor.turno(q,{perfil,save})}
}
test('Catálogo unificado, fuentes, expresiones e integridad de cada conexión',()=>{
 const i=catalogo59()
 assert.equal(i.porId.size,490)
 assert.equal(i.titulos.size,468)
 assert.equal([...i.porId.values()].filter(f=>f.legado).length,102)
 for(const f of i.porId.values()){
  assert.equal(new URL(f.fuente).protocol,'https:',f.nombre)
  assert.ok(i.vecinos(f).length,f.nombre)
  for(const destino of f.conexiones)assert.ok(i.porNombre(destino),f.nombre+' → '+destino)
  for(const v of i.vecinos(f))assert.ok(i.grafo.get(v.id).has(f.id))
 }
 assert.ok(i.relaciones>=37)
 assert.ok(i.expresiones>=2000)
})
test('El nombre de cada tema recupera la ficha principal por el diálogo',()=>{
 const i=catalogo59()
 for(const [,[f]] of i.titulos){
  const r=sesion().decir('¿Qué es '+f.nombre+'?')
  assert.ok(r?.includes(f.explicacion.slice(0,25)),f.nombre+' → '+r?.slice(0,120))
 }
})
test('No toma el control del diálogo por homónimos, negaciones de registro u órdenes',()=>{
 const {decir}=sesion()
 for(const q of ['¿Qué queda pendiente?', '¿Quién lava los platos?', 'Me das la razón?', '¿Tienes una estrella en tu dibujo?', 'Quiero contarte algo.', '/salir', 'Sin registrar, explica el átomo.'])assert.equal(decir(q),null,q)
})
test('Dos datos ambiguos no se reemplazan por posición, se respetan las demás condiciones',()=>{
 const {decir}=sesion()
 assert.match(decir('Calcula la energía cinética de 8 kg a 4 m/s.'),/64 J/)
 assert.match(decir('¿Y con 6 m/s?'),/144 J/)
 assert.match(decir('¿Y si cambio 8 kg por 4 kg?'),/72 J/)
 assert.match(decir('¿Y si duplico la velocidad?'),/por 4/)
 assert.match(decir('/fuente59'),/https:/)
 assert.match(decir('Una masa de 4 kg pasa de 2 a 10 m/s en 4 s. ¿Cuál es la fuerza neta media?'),/8 N/)
 assert.match(decir('¿Y con 15 m/s?'),/qué cantidad/)
})
test('Las condiciones y los ejemplos de un tema no se atribuyen a la conversación siguiente',()=>{
 const {decir,motor}=sesion()
 assert.match(decir('Explícame la selección natural'),/selección natural/i)
 assert.ok(decir('Dame un ejemplo.').length>15)
 assert.match(decir('¿Y cuándo falla?'),/./)
 motor.borrar()
 assert.equal(decir('Dame un ejemplo.'),null)
 assert.match(decir('/fuente59'),/Primero/)
})
test('Corregir el nombre de una magnitud recompone el cálculo y sirve en otras cantidades',()=>{
 const {decir,perfil,motor}=sesion()
 assert.match(decir('¿Cuánta marola tiene un objeto de 4 kg a 5 m/s?'),/qué concepto/)
 assert.match(decir('/huecos59'),/marola/)
 assert.match(decir('Me refería a la energía cinética.'),/50 J/)
 assert.doesNotMatch(decir('/huecos59'),/marola/)
 assert.match(decir('Calcula la marola para 2 kg a 3 m/s.'),/9 J/)
 assert.match(decir('¿Y con 6 m/s?'),/36 J/)
 assert.equal(perfil.aprendiz59,undefined)
 decir('/guardar59');motor.borrar()
 const {decir:otra}=sesion(JSON.parse(JSON.stringify(perfil)))
 assert.match(otra('Calcula la marola para 10 kg a 2 m/s'),/20 J/)
 assert.match(otra('/olvidar59 marola'),/Retiré/)
 assert.match(otra('Calcula la marola para 10 kg a 2 m/s'),/qué concepto/)
})
test('La asociación privada activa un método, sin mezclar otras enseñanzas no guardadas',()=>{
 const {decir,perfil}=sesion()
 assert.match(decir('Cuando diga empujón del barco me refiero a fuerza neta.'),/Relacioné/)
 assert.match(decir('¿Cuánto empujón del barco necesito para acelerar 7 kg a 3 m/s²?'),/21 N/)
 assert.match(decir('Recuerda que cuando diga archipiélago azul me refiero a mitosis.'),/Guardé/)
 assert.equal(perfil.aprendiz59.asociaciones.length,1)
 assert.match(decir('/red59'),/conexiones/)
 assert.match(sesion(perfil).decir('¿Qué es archipiélago azul?'),/mitosis/)
 assert.equal(sesion(perfil).decir('¿Qué es el empujón del barco?'),null)
})
test('Si falla el guardado no cambia el perfil. Una lección adulterada no se ejecuta',()=>{
 const {decir,perfil}=sesion({},()=>{throw Error('disco lleno')})
 decir('/aprender59 motor celeste = energía cinética')
 assert.throws(()=>decir('/guardar59'),/disco lleno/)
 assert.equal(perfil.aprendiz59,undefined)
 const e=crearEstudio59(catalogo59())
 assert.throws(()=>e.validar({version:1,asociaciones:[{target:'f.no-existe',ws:['motor'],wrong:''}],reglas:[]}))
})
test('Predicciones previas al dato, fallo registrado e invalidación tras recargar',()=>{
 const {decir,perfil}=sesion()
 assert.match(decir('Aprende la regla brisa: 1→4, 2→7, 3→10'),/predigo 13/)
 assert.match(decir('Para 1 da 4'),/ya estaba/)
 assert.match(decir('Para 8 da 25'),/No había anunciado/)
 assert.match(decir('Para 4 da 13'),/predigo 16/)
 assert.match(decir('/guardar59'),/necesita dos/)
 assert.match(decir('Para 5 da 16'),/2 controles/)
 assert.match(decir('/guardar59'),/1 regla comprobada/)
 const {decir:otra}=sesion(perfil)
 assert.match(otra('Calcula brisa con 9'),/28/)
 assert.match(otra('Para 9 da 29'),/Suspendí/)
 assert.match(sesion(perfil).decir('Calcula brisa con 10'),/suspendida/)
 const alterada=structuredClone(perfil)
 alterada.aprendiz59.reglas[0].controles[0][1]++
 assert.throws(()=>sesion(alterada))
 assert.match(otra('/olvidar59 todo confirmar'),/Retiré/)
 assert.equal(perfil.aprendiz59,undefined)
})
test('Dimensiones compatibles, incompatibles e insuficientes',()=>{
 for(const [a,b] of [['fuerza','masa × aceleración'],['potencia','energía / tiempo'],['presión','fuerza / área'],['frecuencia','1 / periodo'],['energía','masa × velocidad^2 / 2'],['voltaje','corriente * resistencia']]){
  assert.match(unidades('Comprueba dimensiones de '+a+' = '+b).respuesta,/coinciden/)
 }
 assert.match(unidades('¿Cuadran las unidades de fuerza = masa × velocidad?').respuesta,/incompatibles/)
 assert.match(unidades('Deduce por dimensiones la energía con masa y velocidad').respuesta,/masa · velocidad²/)
 assert.match(unidades('Deduce por dimensiones el periodo del péndulo con masa, longitud y gravedad').respuesta,/Exponente cero para masa/)
 assert.match(unidades('Deduce por dimensiones la fuerza con velocidad y distancia').duda,/no cuadran/)
 assert.match(unidades('Deduce por dimensiones el tiempo con longitud, altura y rapidez').duda,/varias/)
})
test('Señalar una respuesta en un reto no entrena la memoria personal',()=>{
 const {decir,perfil}=sesion()
 const pregunta=decir('/reto59 química')
 assert.match(pregunta,/Química/)
 const ficha=[...catalogo59().porId.values()].find(f=>pregunta.includes(f.explicacion))
 assert.ok(ficha)
 assert.match(decir('/respuesta59 '+ficha.nombre),/Coincide/)
 assert.match(decir('/huecos59'),/1 respuestas correctas/)
 assert.equal(perfil.aprendiz59,undefined)
})
test('Los verbos regulares inventados toman las formas del verbo que ya conocía',()=>{
 for(const [inventado,destino,pasado,futuro] of [['lumar','guardar','guardaron','guardarán'],['dubrar','hacer','hicieron','harán'],['tralicar','poner','pusieron','pondrán']]){
  const x=crearPalabras59()
  x.turno('Para mí '+inventado+' significa '+destino+'.')
  assert.ok(x.turno('¿Qué significa '+inventado.slice(0,-2)+'aron?')?.directa.includes(pasado))
  assert.ok(x.turno('¿Qué significa '+inventado+'án?')?.directa.includes(futuro))
  x.borrar()
  assert.equal(x.turno('¿Qué significa '+inventado+'án?'),null)
 }
})
test('Singular, plural y ámbitos distintos para la misma expresión inventada',()=>{
 const e=crearPalabras59()
 e.turno('Mi primo inventó la palabra truna para decir lápiz.')
 assert.match(e.turno('¿Qué significa trunas?').apoyo,/lápices/)
 e.turno('En mi taller, tanco significa cuaderno.')
 e.turno('En mi casa, tanco significa silla.')
 assert.match(e.turno('¿Qué significa tanco?').directa,/lugar/)
 assert.match(e.turno('¿Qué significa tanco en mi taller?').directa,/cuaderno/)
})

