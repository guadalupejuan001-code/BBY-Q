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
 const home=mkdtempSync(join(tmpdir(),'criterio58-'))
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

import {evaluar58} from '../app/interpretar58.mjs'
test('58 · no elegir por orden ni contar dos veces la misma lectura',()=>{
 const opcion={tipo:'relato',clave:'rojo',fuentes:['la luz es roja'],criterios:['color'],verificado:true,respuesta:'roja'}
 const otra={...opcion,clave:'verde',respuesta:'verde',fuentes:['la luz es verde']}
 assert.equal(evaluar58([{...opcion,fuentes:[]},{...otra,verificado:false}]),null)
 assert.equal(evaluar58([opcion,opcion]).respuesta,'roja')
 assert.equal(evaluar58([opcion,otra]).duda,evaluar58([otra,opcion]).duda)
 assert.equal(evaluar58([opcion,otra,{duda:'dato sin confirmar',bloquear:true}]).duda,'dato sin confirmar')
})
test('58 · un supuesto modifica una sola relación de una cadena y no se memoriza',t=>{
 const {chat}=sesion(t)
 const s=chat('Recuerda que cada caja tiene dos bolsas.','Recuerda que cada bolsa contiene tres fichas.',
  'Si cada bolsa tuviera seis fichas, ¿cuántas fichas hay en cinco cajas?','/criterio58',
  '¿Cuántas fichas hay en cinco cajas?')
 assert.match(s,/60 fichas[\s\S]*Supuesto para bolsa[\s\S]*30 fichas para 5 cajas/)
 assert.match(chat('¿Cuántas fichas hay en cinco cajas?'),/30 fichas para 5 cajas/)
})
test('58 · dos planes requieren aclaración, incluso con totales iguales',t=>{
 const {chat}=sesion(t)
 const s=chat('Cada mesa lleva cuatro patas.','Cada banco lleva dos patas.',
  'Quiero armar dos mesas y cuatro bancos.','¿Cuántas patas necesito?','/criterio58','Las mesas.')
 assert.match(s,/mesa o banco[\s\S]*2 interpretaciones con respaldo[\s\S]*8 patas para 2 mesas/)
 assert.doesNotMatch(s,/Milthon · construir/)
})
test('58 · una contradicción pendiente se aplica a su relación específica',t=>{
 const {chat}=sesion(t)
 const s=chat('Cada caja tiene dos bolsas.','Cada bolsa tiene tres fichas.','Cada bolsa tiene dos aros.',
  'Uso siete fichas por bolsa.','/mapa','¿Cuántos aros hay en tres cajas?',
  '¿Cuántas fichas hay en tres cajas?','Siete.','¿Cuántas fichas hay en tres cajas?')
 assert.match(s,/¿Cuál vale\?[\s\S]*12 aros[\s\S]*¿Cuál vale\?[\s\S]*42 fichas/)
 assert.doesNotMatch(s,/18 fichas/)
})
test('58 · no completar un total con unidades desconocidas o con otra variedad',t=>{
 const {chat}=sesion(t)
 const s=chat('Cada caja tiene dos fichas.','¿Cuántas fichas hay en tres cajas y cuatro bolsas en total?',
  'En cada jarra de leche hay cinco vasos.','¿Cuántos vasos hay en tres jarras de agua?',
  '¿Cuántos vasos hay en dos jarras de leche?')
 assert.doesNotMatch(s,/6 fichas|15 vasos/)
 assert.match(s,/Me falta relacionar[\s\S]*Me falta una regla[\s\S]*10 vasos/)
})
test('58 · se separan dos insumos sin cortar cardinales con y',t=>{
 const {chat}=sesion(t)
 const s=chat('Cada cometa necesita treinta y dos varillas.','Cada cometa necesita un metro de hilo.',
  '¿Cuántas varillas necesito para dos cometas?','¿Cuántos metros de hilo necesito para dos cometas?')
 assert.match(s,/64 varillas[\s\S]*2 metros de hilo/)
})
test('58 · un hilo nuevo elimina planes, pistas e hipótesis locales',t=>{
 const {chat}=sesion(t)
 const s=chat('Cada tarro tiene seis monedas.','Quiero preparar tres tarros.','¿Cuántas monedas necesito?',
  '/nuevo','/criterio58','¿Cuántas monedas necesito?')
 assert.match(s,/18 monedas[\s\S]*Hilo nuevo[\s\S]*no dejó una interpretación/)
 assert.doesNotMatch(s.split('Hilo nuevo').at(-1),/18 monedas|6 monedas|tres tarros/)
})
test('58 · desconocer lo que vio otra persona no abre un escenario hipotético',t=>{
 const {chat}=sesion(t)
 const s=chat('Luisa vio el sombrero en la repisa.','Pedro metió el sombrero en el baúl.',
  'No se sabe si Luisa vio a Pedro mover el sombrero.','¿Dónde está de verdad el sombrero?')
 assert.match(s,/está en el baúl\.\s+Cerré FRANKY/)
})
test('58 · recuperar la cantidad mencionada antes de aprender las relaciones',t=>{
 const {chat}=sesion(t)
 const a=chat('Ayer compré cuatro carpetas.','Cada carpeta contiene tres sobres.',
 'Cada sobre lleva cinco estampas.','¿Cuántas estampas compré en total?','/criterio58')
 assert.match(a,/60 estampas/)
 assert.match(a,/cuatro carpetas|4 carpetas/)
})
test('58 · diez enlaces, un cambio intermedio y una vuelta a la cantidad real',t=>{
 const {chat}=sesion(t)
 const nombres='torre planta sala mesa bandeja caja bolsa cartera funda ficha gema'.split(' ')
 const sentencias=nombres.slice(0,-1).map((n,i)=>'Cada '+n+' tiene dos '+nombres[i+1]+'s.')
 const consulta='¿Cuántas gemas hay en tres torres?'
 const a=chat(...sentencias,consulta,'Si cada caja tuviera cinco bolsas, ¿cuántas gemas habría en tres torres?',consulta)
 assert.match(a,/3072 gemas[\s\S]*7680 gemas[\s\S]*3072 gemas/)
})
test('58 · una corrección sin sujeto desplaza la ubicación anterior',t=>{
 const {chat}=sesion(t)
 const s=chat('Las botas están en el armario.','Perdón, me equivoqué. Están en el patio.','¿Dónde están las botas?')
 assert.match(s,/en el patio\.\s+Cerré FRANKY/)
})
test('58 · un retiro desde un recipiente único cambia el saldo y conserva el cálculo en sus pistas',t=>{
 const {chat}=sesion(t)
 const s=chat('Traía 52 pesos en la cartera.','De ahí saqué ocho pesos para un café.','¿Cuántos pesos quedaron en la cartera?','/criterio58')
 assert.match(s,/44 pesos\.[\s\S]*52 − 8 = 44/)
})
