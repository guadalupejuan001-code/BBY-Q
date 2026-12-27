import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

// Probar el chat completo detecta si algún intérprete se adelanta a la memoria.
// Cada llamada a chat reinicia el proceso con el mismo perfil desechable.
function sesion(t){
 const home=mkdtempSync(join(tmpdir(),'asociaciones57-'))
 t.after(()=>rmSync(home,{recursive:true,force:true}))
 const bin=fileURLToPath(new URL('../app/reverse.mjs',import.meta.url))
 const perfil=()=>JSON.parse(readFileSync(join(home,'REVERSE/memoria/aprendizaje.json'),'utf8'))
 function chat(...turnos){
  const r=spawnSync(process.execPath,[bin,'--chat'],{
   cwd:home,env:{HOME:home,PATH:process.env.PATH,XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:'',REVERSE_DISTRO:'local'},
   input:[...turnos,'/salir',''].join('\n'),encoding:'utf8',timeout:30000
  })
  assert.equal(r.status,0,r.stderr)
  assert.doesNotMatch(r.stdout,/TypeError|ReferenceError|undefined|\[object Object\]/)
  return r.stdout
 }
 return {chat,perfil}
}

test('57 · una regla aprendida cambia al corregir y se conserva solo bajo petición',t=>{
 const {chat,perfil}=sesion(t)
 const a=chat('Un zalmo es un marco con cuatro tablas.','¿Qué son los zalmos?',
  '¿Cuántas tablas necesito para hacer tres zalmos?','¿Y si fueran cinco?','¿Cómo lo sabes?',
  'Juega con esa idea.','Corrijo, cada zalmo tiene seis tablas.','¿Cuántas tablas tienen tres zalmos?',
  'Deshaz la última corrección.','¿Cuántas tablas tienen tres zalmos?')
 assert.match(a,/un marco con cuatro tablas[\s\S]*12 tablas[\s\S]*20 tablas[\s\S]*5 × 4 = 20[\s\S]*ejemplos hipotéticos[\s\S]*18 tablas[\s\S]*Restauré[\s\S]*12 tablas/u)
 assert.equal(perfil().asociaciones24.length,0)
 assert.doesNotMatch(chat('¿Qué son los zalmos?'),/cuatro tablas/)
 chat('Recuerda que un zalmo es un marco con cuatro tablas.')
 assert.match(chat('¿Cuántas tablas tienen tres zalmos?'),/12 tablas/)
 chat('Ayer Ana compró cinco plumas.','Olvida zalmo.','Deshaz la última corrección.')
 assert.doesNotMatch(chat('¿Qué guardaste?','¿Cuántas tablas tienen tres zalmos?'),/12 tablas|cuatro tablas/)
})
test('57 · composición, búsqueda inversa y límites de una relación',t=>{
 const {chat}=sesion(t)
 const a=chat('Cada estuche contiene dos tubos.','Cada tubo tiene cuatro bolitas.',
  '¿Cuántas bolitas hay en cinco estuches?','¿Cómo lo sabes?',
  'Con 43 bolitas, ¿cuántos estuches puedo armar?',
  'Cada tubo tiene seis bolitas.','¿Cuántas bolitas hay en cinco estuches?',
  'Corrijo, cada tubo tiene cuatro bolitas.','¿Cuántas bolitas hay en cinco estuches?',
  '¿Cuántas monedas hay en cinco estuches?')
 // Desde la 58 se necesita resolver el conflicto antes de reanudar el cálculo.
 assert.match(a,/¿Cuál vale\?\s+Tengo dos valores incompatibles/)
 assert.match(a,/40 bolitas[\s\S]*5 × 2 × 4 = 40[\s\S]*5 estuches y quedan 3 bolitas[\s\S]*¿Cuál vale[\s\S]*40 bolitas[\s\S]*Me falta saber/u)
 assert.match(chat('Un migo es un carro con dos remos.','¿Cómo le llamo a un carro con dos remos?'),/Le llamas «migo»/)
})
test('57 · la herencia del mapa y los supuestos consultan el mismo historial',t=>{
 const {chat}=sesion(t)
 const a=chat('/historia activar','Duna es un tipo de base.','Base tiene la propiedad tres luces.',
  '¿Qué hereda Duna?','¿Cuántas luces tienen dos dunas?','/historia deshacer','/mapa')
 assert.match(a,/Propiedades de Duna · tres luces[\s\S]*6 luces/u)
 const b=chat('¿Cuántas luces tienen dos dunas?')
 assert.doesNotMatch(b,/6 luces/)
 const c=chat('Taller depende de Bomba. Bomba depende de Red.','Red está operativa.',
 '¿Qué pasaría si falla Red?','/mapa')
 assert.match(c,/bloqueo para Taller[\s\S]*Red funciona/u)
})
test('57 · consulta sin enseñar, privacidad, cambio de hilo y ciclos',t=>{
 const {chat,perfil}=sesion(t)
 const a=chat('Cada torre tiene tres bloques.','Cada bloque tiene dos torres.',
 '¿Cuántos anillos tienen cuatro torres?','/nuevo','¿Cuántos bloques tienen dos torres?',
 '/pausa','Recuerda que cada muro tiene cinco vigas.','/reanuda','No guardes que cada aro tiene seis focos.',
 '¿Qué guardaste?')
 assert.match(a,/circular/)
 assert.doesNotMatch(a,/6 bloques para/)
 assert.equal(perfil().asociaciones24.length,0)
 assert.equal(perfil().dialogo23.length,0)
})
test('57 · un motivo, una reacción y una hipótesis tienen evidencias diferentes',t=>{
 const {chat}=sesion(t)
 const a=chat('Mi tío se regresó por mí. Eso me hizo sentir mejor.','¿Quién se regresó por mí?',
  '¿Qué me hizo sentir mejor?','Olvida la historia.','¿Qué me hizo sentir mejor?')
 assert.match(a,/Tu tío[\s\S]*Lo vinculaste con esto[\s\S]*Olvidé/)
 assert.doesNotMatch(a.split('Olvidé').at(-1),/tío/)
 const b=chat('Tengo 30 cuadernos y gasto 4 cuadernos al mes. ¿Cuántos meses me alcanza?',
  'Tengo 20 litros y gasto 2 metros al día. ¿Cuántos días me alcanza?')
 assert.match(b,/7 meses[\s\S]*2 cuadernos[\s\S]*unidades son distintas/u)
})

test('57 · recuperar una palabra de plural ambiguo y aplicar su valor al inventario',t=>{
 const {chat}=sesion(t)
 const a=chat('Cada vure vale cinco cromos.','Acabo de ganar cuatro vures.',
  '¿Cuántos cromos valen mis vures en total?','¿Y si fueran seis?',
  '¿Cuántos cromos valen mis vures en total?','/nuevo','¿Cuántos cromos valen cuatro vures?')
 assert.match(a,/20 cromos para 4 vures[\s\S]*30 cromos para 6 vures[\s\S]*20 cromos para 4 vures/)
 assert.doesNotMatch(a.split('Hilo nuevo').at(-1),/20 cromos/)
})
test('57 · un motivo distinto para cada hecho, y ningún recuerdo tras borrar',t=>{
 const {chat}=sesion(t)
 const a=chat('Yo estaba alegre porque terminé mi maqueta.',
  'Yo estaba triste porque perdí mi mochila.','¿Por qué estaba alegre?',
  'Olvida la historia.','¿Por qué estaba triste?')
 assert.match(a,/fue porque terminé mi maqueta/)
 assert.doesNotMatch(a.split('Olvidé').at(-1),/perdí mi mochila/)
})
