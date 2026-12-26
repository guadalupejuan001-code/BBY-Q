// node Laboratorio57/charla.mjs > Pruebas57/charla.json
// Cada proceso solo recibe las frases del diálogo. Las respuestas de referencia
// y la rúbrica se usan en este proceso después de leer la salida del chat.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'

const sha=b=>createHash('sha256').update(b).digest('hex')
const entrada=fileURLToPath(new URL('../codigo37/app/reverse.mjs', import.meta.url))
const motor=sha(await readFile(entrada))
const datos=await readFile(new URL('./charla.json', import.meta.url))
const huellaCasos=sha(datos)
assert.equal(huellaCasos,'801430f03c4a299db150ca4130979f17cff4ae530f843f38c0f5346b73d33a95','Cambió la referencia de charla')
const base=JSON.parse(datos)
assert.deepEqual(base.map(c=>c.id),['A','B','C','D',...Array.from({length:33},(_,i)=>'T'+(i+1))])
assert.equal(new Set(base.slice(-3).map(c=>JSON.stringify(c.turnos.slice(1).map(t=>t.q)))).size,1)
const separar='data:text/javascript,'+encodeURIComponent(
 "const out=console.log.bind(console);console.log=(...a)=>out(JSON.stringify(a.join(' ')))")
const normal=s=>' '+s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
 .replace(/[^\p{L}0-9]+/gu,' ').trim()+' '
function calificar(texto,t){
 const n=normal(texto)
 const contiene=frase=>n.includes(normal(frase))
 return t.expected.some(contiene)&&!t.excluir.some(contiene)
}
async function hablar({id,turnos}){
 const home=await mkdtemp(join(tmpdir(),'franky57-charla-'))
 try{
  const env={HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,
   OPENCODE_DB:'',LANG:'C.UTF-8',REVERSE_DISTRO:'local'}
  const salida=await new Promise((ok,fallo)=>{
   const hijo=spawn(process.execPath,['--import',separar,entrada,'--chat'],{cwd:home,env,timeout:90000})
   let out='',err=''
   hijo.stdout.setEncoding('utf8').on('data',s=>{out+=s})
   hijo.stderr.setEncoding('utf8').on('data',s=>{err+=s})
   hijo.on('error',fallo)
   hijo.stdin.on('error',fallo)
   hijo.on('close',code=>code===0?ok(out):fallo(Error('Chat interrumpido en '+id+' '+err.slice(-500))))
   hijo.stdin.end([...turnos.map(t=>t.q),'/salir',''].join('\n'))
  })
  const lineas=salida.trimEnd().split('\n').map(x=>JSON.parse(x))
  const inicio=lineas.findIndex(s=>s.includes('¿Qué me cuentas?'))
  assert(inicio>=0&&lineas.at(-1).includes('Cerré FRANKY'),'Sesión inesperada en '+id)
  const respuestas=lineas.slice(inicio+1,-1)
  assert.equal(respuestas.length,turnos.length,'Turnos incompletos en '+id)
  return respuestas
 }finally{await rm(home,{recursive:true,force:true})}
}

function comparar(c,respuestas){
 const turnos=c.turnos.map((t,i)=>{
  const fila={q:t.q,a56:t.a,a57:respuestas[i],cambio:respuestas[i]!==t.a}
  const calificado=['T31','T32','T33'].includes(c.id)&&i>0
  assert.equal(!!t.expected,calificado)
  if(!calificado)return fila
  const v56=calificar(t.a,t),v57=calificar(fila.a57,t)
  // Se verifica que las expresiones acepten y rechacen en la 56 exactamente
  // los mismos casos que su auditoría original de respuestas literales.
  const original=t.tipo.startsWith('Persona por')&&[3,6,9].includes(i)
   ?t.a.startsWith('No lo sé.'):t.a.replace(/\.+$/u,'')===t.esperado
  assert.equal(v56,original,c.id+'/'+(i+1))
  return {...fila,id:c.id+'/'+(i+1),tipo:t.tipo,esperado:t.esperado,expected:t.expected,excluir:t.excluir,v56,v57}
 })
 return {id:c.id,titulo:c.titulo,turnos,turnosDistintos:turnos.flatMap((t,i)=>t.cambio?[i+1]:[])}
}

function resumen(filas){
 const ids=f=>filas.filter(f).map(t=>t.id)
 return {total:filas.length,v56:ids(t=>t.v56).length,v57:ids(t=>t.v57).length,
  mejoras:ids(t=>!t.v56&&t.v57),regresiones:ids(t=>t.v56&&!t.v57),fallos57:ids(t=>!t.v57)}
}
const casos=[]
let cursor=0
async function trabajador(){
 while(cursor<base.length){
  const i=cursor++
  casos[i]=comparar(base[i],await hablar(base[i]))
 }
}
await Promise.all([trabajador(),trabajador(),trabajador()])
assert.equal(sha(await readFile(entrada)),motor,'Cambió la entrada del chat durante la prueba')
const turnos=casos.flatMap(c=>c.turnos),sondeos=turnos.filter(t=>t.tipo)
const porTipo=Object.fromEntries([...new Set(sondeos.map(t=>t.tipo))].map(tipo=>[tipo,resumen(sondeos.filter(t=>t.tipo===tipo))]))
const total=resumen(sondeos)
assert.equal(turnos.length,226)
assert.equal(total.total,39)
assert.equal(total.v56,21)
assert.deepEqual(Object.values(porTipo).map(t=>[t.total,t.v56]),[[9,9],[9,0],[9,0],[6,6],[6,6]])
console.log(JSON.stringify({
 metodo:'Se reproduce cada conversación en un proceso y perfil nuevos. Se conservan los 226 intercambios literales de la edición 56 junto a los de la 57. Solo se puntúan las 39 preguntas de T31 a T33. Se exige una alternativa completa de expected sin términos de excluir, ignorando mayúsculas y tildes. El número tras la barra incluye el relato inicial como turno 1. Los demás turnos quedan para revisión cualitativa y un cambio de texto no implica mejora.',
 node:process.version,motor57:motor,huellaCasos,dialogos:casos.length,turnos:turnos.length,
 turnosDistintos:turnos.filter(t=>t.cambio).length,...total,porTipo,casos
},null,2))
if(total.regresiones.length){
 console.error('Regresiones en los sondeos · '+total.regresiones.join(', '))
 process.exitCode=1
}
