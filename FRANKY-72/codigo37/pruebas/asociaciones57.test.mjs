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

test('57 · corrige, conserva, recupera y retira un hábito sin añadirlo al relato',t=>{
 const {chat,perfil}=sesion(t)
 const r=chat('Antes de comer tengo que pagar.','Ayer Teo cosió un botón.',
  'Cuando estoy tenso me ayuda escribir.','Ahora prefiero dibujar.',
  '¿Qué me ayuda cuando estoy tenso?','Guarda mis asociaciones.','/tiempos','/plan53')
 assert.match(r,/Corregido.*dibujar/)
 assert.match(r,/te ayuda dibujar/)
 assert.match(r,/Conservé 1 asociación/)
 assert.match(r,/pasado · coser .*Teo/)
 assert.equal(r.match(/1\. pagar/g)?.length,2)
 assert.doesNotMatch(r,/· (?:preferir|guardar|olvidar) ·/)
 assert.deepEqual(perfil().asociaciones24.map(d=>[d.tipo,d.v]),[['habito','dibujar']])
 const s=chat('Hoy Rita prepara dos bocetos.','¿Qué guardaste?','¿Qué me ayuda cuando estoy tenso?',
  'Olvida mis asociaciones.','/tiempos')
 assert.match(s,/Te sirve dibujar/)
 assert.match(s,/te ayuda dibujar/)
 assert.match(s,/Borré las asociaciones/)
 assert.doesNotMatch(s,/Rita olvida|· olvidar ·/)
 assert.deepEqual(perfil().asociaciones24,[])
 assert.doesNotMatch(chat('¿Qué guardaste?','¿Qué me ayuda cuando estoy tenso?'),/dibujar|escribir/)
})

test('57 · une un significado con un hábito, explica la relación y permite rechazarla',t=>{
 const {chat,perfil}=sesion(t)
 const r=chat('Anoche Mara tejió un gorro.','Cuando estoy nervioso me ayuda ordenar los lápices.',
  'En casa estar en órbita significa estar nervioso.','Hoy estoy en órbita.',
  '¿Cómo lo sabes?','No era eso.','/tiempos')
 assert.match(r,/Por «estar en órbita».*estar nervioso.*ordenar los lápices/)
 assert.match(r,/Relacioné.*órbita.*nervioso.*lápices/)
 assert.match(r,/retiro esa interpretación/)
 assert.match(r,/pasado · tejer .*Mara/)
 assert.doesNotMatch(r,/· estar ·/)
 assert.deepEqual(perfil().asociaciones24,[])
})

test('57 · un solo resultado favorable queda como indicio temporal',t=>{
 const {chat,perfil}=sesion(t)
 const r=chat('Ayer Ada escribió un poema.','Ayer estaba cansado.',
  'Salí a nadar y se me pasó.','Hoy estoy agotado.','¿Cómo lo sabes?',
  'Guarda mis asociaciones.','/tiempos')
 assert.match(r,/una vez te sirvió nadar/)
 assert.match(r,/Me dijiste «Salí a nadar y se me pasó»/)
 assert.match(r,/experiencia aislada/)
 assert.doesNotMatch(r,/· (?:salir|estar|guardar) ·/)
 assert.deepEqual(perfil().asociaciones24,[])
 assert.doesNotMatch(chat('Hoy estoy agotado.'),/nadar/)
})

test('57 · distingue la definición de un objeto de su posesión y revierte solo el significado',t=>{
 const {chat,perfil}=sesion(t)
 const r=chat('Para mí, ñula significa faro.','Ayer Teo cosió un botón.',
  'Corrijo, ñula es una vela.','¿Qué significa ñula?','Deshaz la última corrección.',
  'Guarda mis asociaciones.','Ahora tengo una ñula.','Olvida ñula.','/tiempos')
 assert.match(r,/Para ti, «ñula».*una vela/)
 assert.match(r,/Restauré «ñula» como faro/)
 assert.match(r,/Quité esa asociación/)
 assert.match(r,/presente · tener .*ñula/)
 assert.doesNotMatch(r,/· (?:guardar|olvidar|deshacer) ·/)
 assert.deepEqual(perfil().asociaciones24,[])
})
