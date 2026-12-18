// Desde FRANKY-53, junto a su carpeta hermana FRANKY-52.
// node Laboratorio53/chat.mjs reserva53 > Pruebas53/reserva53.json
// Se separa cada respuesta en la salida, sin intervenir en su generación.
import {mkdtemp,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,dirname,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const hash=x=>createHash('sha256').update(x).digest('hex')
const archivo=fileURLToPath(import.meta.url)
const raiz=resolve(dirname(archivo),'../..')
const separar='data:text/javascript,'+encodeURIComponent("const out=console.log.bind(console);console.log=(...a)=>out(JSON.stringify(a.join(' ')))")
async function evaluar(v,caso){
 const hogar=await mkdtemp(join(tmpdir(),'franky-encuentros-'))
 try{
  const ruta=join(raiz,'FRANKY-'+v,'codigo37/app/reverse.mjs')
  const env={HOME:hogar,XDG_DATA_HOME:join(hogar,'datos'),OPENCODE_DB:'',REVERSE_DISTRO:'local',PATH:process.env.PATH,LANG:'C.UTF-8'}
  const salida=await new Promise((ok,falla)=>{
   const hijo=spawn(process.execPath,['--import',separar,ruta,'--chat'],{cwd:hogar,env,timeout:60000})
   let out='',err=''
   hijo.on('error',falla)
   hijo.stdout.setEncoding('utf8').on('data',s=>{out+=s})
   hijo.stderr.setEncoding('utf8').on('data',s=>{err+=s})
   hijo.on('close',codigo=>codigo===0?ok(out):falla(Error('Falló el chat local. '+codigo+' '+err+' '+out.slice(-150))))
   hijo.stdin.end([...caso.turnos,'/salir',''].join('\n'))
  })
  const rr=salida.trimEnd().split('\n').map(x=>JSON.parse(x))
  const inicio=rr.findIndex(s=>s.includes('¿Qué me cuentas?'))
  assert(inicio>=0&&rr.at(-1).includes('Cerré FRANKY'),'Formato de diálogo inesperado')
  const respuestas=rr.slice(inicio+1,-1)
  assert.equal(respuestas.length,caso.turnos.length)
  return respuestas
 }finally{await rm(hogar,{recursive:true,force:true})}
}
const bateria=process.argv[2],archivoPrueba=bateria+'.mjs'
const esperado={final53:'2eeeb9cc9cb9c893e5717dabb681e0e3c4dc04293af255405123edcf18ce076f',conocido:'922fbb071db0175595e30a6592af8051b1feba367cdf0de30f0145735075a9f4',reserva53:'63dca9fddf04c70f905746dce345eb5b87687f4b9ccaa8b32d41949aa4304894',historias:'67c811ca9e3ee6f432a63e35d27f525f64843308e82c204004c36700317d9840'}
assert(Object.hasOwn(esperado,bateria))
const huella=hash(await readFile(new URL(archivoPrueba,import.meta.url)))
assert.equal(huella,esperado[bateria])
const {evaluarPlanes}=await import('./'+archivoPrueba)
const {planes53}=await import('../codigo37/app/planes53.mjs')
const {escena53}=await import('../codigo37/app/escena53.mjs')
const modulo=evaluarPlanes(bateria==='historias'?escena53:planes53)
const casos=evaluarPlanes(()=>({turno:()=>null})).registros
const filas=casos.slice(0,modulo.planes.total)
assert.equal(filas.length,bateria==='historias'?24:40)
assert.equal(filas.filter(f=>f.grupo==='ajeno').length,0)
let turno=0
async function trabajador(){
 while(turno<filas.length){
  const fila=filas[turno++]
  for(const v of [52,53])fila['v'+v]=await evaluar(v,fila)
 }
}
await Promise.all([trabajador(),trabajador(),trabajador()])
function chat(v){
 let i=0
 const medido=evaluarPlanes(()=>{
  const fila=casos[i++];let j=0
  return {turno:q=>{
   if(!fila['v'+v])return null
   assert.equal(fila.turnos[j],q)
   return {texto:fila['v'+v][j++]}
  }}
 })
 assert.equal(medido.planes.errores,0)
 return {resumen:medido.planes,registros:medido.registros.slice(0,modulo.planes.total)}
}
console.log(JSON.stringify({archivoPrueba,huella,modulo,entorno:'Node en Linux. Chat con un perfil nuevo por diálogo y edición. El módulo se califica también sobre consultas ajenas. Las columnas v52 y v53 evalúan las respuestas del chat, sin incluir controles ajenos.',v52:chat(52),v53:chat(53)},null,2))
