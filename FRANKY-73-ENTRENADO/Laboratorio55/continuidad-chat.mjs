// Requiere las ediciones 53 y 55 en carpetas hermanas.
// node Laboratorio55/continuidad-chat.mjs > Pruebas55/continuidad-chat.json
import assert from 'node:assert/strict'
import {execFile,spawn} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,mkdtemp,readFile,rm,symlink,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {promisify} from 'node:util'

const actual=fileURLToPath(new URL('../',import.meta.url))
const anterior=fileURLToPath(new URL('../../FRANKY-53/',import.meta.url))
const motor=join(actual,'codigo37/app/reverse.mjs')
const sha=b=>createHash('sha256').update(b).digest('hex')
const programas=['conocido','reserva53','historias','final53','encuentros']
const referencias=[
 'e361d14767ff3476fa0f57031a2123a56d1610a0b38dbc78dc70c411b37462cc',
 '665d4370266d36f9a3cf88444be86ef58dbfbfb0af1fcff196a68b81d324b85c',
 '36fa6ac2d7375c385ebe367ba833e5dbf3371b8c9fd8f694bc2f9105e8c8b7e9',
 'd345f0c651635b219dca12286e7a455e90a86970c90767ea03c58b507d0f5258',
 'cb7942a9d6a13b582cca76c78d5660a422e733ef595ba9b5d8a197a89b50b465'
]
const entorno=home=>({HOME:home,XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:'',
 REVERSE_DISTRO:'local',PATH:process.env.PATH,LANG:'C.UTF-8'})
const separar='data:text/javascript,'+encodeURIComponent(
 "const out=console.log.bind(console);console.log=(...a)=>out(JSON.stringify(a.join(' ')))")

// Igual que el laboratorio original, un proceso por diálogo y un perfil vacío.
async function conversar(fila){
 const home=await mkdtemp(join(tmpdir(),'franky54-chat-'))
 try{
  const salida=await new Promise((ok,fallo)=>{
   const hijo=spawn(process.execPath,['--import',separar,motor,'--chat'],
     {cwd:home,env:entorno(home),timeout:60000})
   let out='',err=''
   hijo.stdout.setEncoding('utf8').on('data',s=>{out+=s})
   hijo.stderr.setEncoding('utf8').on('data',s=>{err+=s})
   hijo.on('error',fallo)
   hijo.stdin.on('error',fallo)
   hijo.on('close',code=>code===0?ok(out):fallo(Error('Error de chat en '+fila.id+' '+err.slice(-300))))
   hijo.stdin.end([...fila.turnos,'/salir',''].join('\n'))
  })
  const lineas=salida.trimEnd().split('\n').map(s=>JSON.parse(s))
  const inicio=lineas.findIndex(s=>s.includes('¿Qué me cuentas?'))
  assert(inicio>=0&&lineas.at(-1).includes('Cerré FRANKY'),'Diálogo incompleto '+fila.id)
  const respuestas=lineas.slice(inicio+1,-1)
  assert.equal(respuestas.length,fila.turnos.length,'Desfase de turnos '+fila.id)
  return respuestas
 }finally{await rm(home,{recursive:true,force:true})}
}

async function planes(archivo,base){
 const {evaluarPlanes}=await import(pathToFileURL(archivo))
 const filas=base.v53.registros
 let cursor=0
 const respuestas=[]
 async function trabajador(){
  while(cursor<filas.length){
   const indice=cursor++
   respuestas[indice]=await conversar(filas[indice])
  }
 }
 await Promise.all(Array.from({length:4},trabajador))
 // La rúbrica original incluye controles exclusivos del módulo. Para la
 // comparación del chat solo puntuamos los diálogos ya medidos en Pruebas53.
 let i=0
 const medido=evaluarPlanes(()=>{
  const indice=i++,fila=filas[indice]
  let j=0
  return {turno(q){
   if(!fila)return null
   assert.equal(q,fila.turnos[j])
   return {texto:respuestas[indice][j++]}
  }}
 })
 assert.equal(medido.planes.errores,0)
 assert.equal(medido.planes.total,filas.length)
 const nuevas=medido.registros.filter(r=>r.grupo!=='ajeno')
 assert.equal(nuevas.length,filas.length)
 return nuevas.map((r,k)=>{
  const antes=filas[k]
  assert.equal(r.id,antes.id)
  assert.deepEqual(r.turnos,antes.turnos)
  assert.deepEqual(r.salidas,respuestas[k])
  return {id:r.id,antes,despues:r}
 })
}

async function encuentros(programa,base){
 // El protocolo ejecutable original tiene dos rutas fijas. La primera se
 // vincula al candidato 54 y la segunda al 53 real como control adicional.
 // Se compara el candidato con los resultados de 53 guardados en el ZIP.
 const dir=await mkdtemp(join(tmpdir(),'franky54-protocolo-'))
 try{
  const lab=join(dir,'FRANKY-53','Laboratorio53')
  const archivo=join(lab,'encuentros.mjs')
  await mkdir(lab,{recursive:true})
  await writeFile(archivo,programa)
  await symlink(actual,join(dir,'FRANKY-52'),'dir')
  await symlink(join(anterior,'codigo37'),join(lab,'..','codigo37'),'dir')
  const {stdout}=await promisify(execFile)(process.execPath,[archivo],
    {cwd:dir,env:entorno(dir),timeout:600000,maxBuffer:4*1024*1024})
  const medido=JSON.parse(stdout)
  assert.equal(medido.huella,base.huella)
  assert.equal(medido.huellaCasos,base.huellaCasos)
  assert.equal(medido.registros.length,base.registros.length)
  return medido.registros.map((r,k)=>{
   const fila=base.registros[k]
   assert.equal(r.grupo,fila.grupo)
   assert.equal(r.n,fila.n)
   assert.deepEqual(r.turnos,fila.turnos)
   assert.equal(r.v53.pasa,fila.v53.pasa,'La referencia 53 cambió de puntuación')
   return {id:'E'+String(k+1).padStart(2,'0'),
    antes:{pasa:fila.v53.pasa,salidas:fila.v53.respuestas},
    despues:{pasa:r.v52.pasa,salidas:r.v52.respuestas}}
  })
 }finally{await rm(dir,{recursive:true,force:true})}
}

function resumen(filas){
 const ids=fn=>filas.filter(fn).map(f=>f.id)
 const cambios=[]
 for(const {id,antes,despues} of filas){
  assert.equal(antes.salidas.length,despues.salidas.length)
  const turnos=antes.salidas.flatMap((s,i)=>s!==despues.salidas[i]?[i+1]:[])
  if(turnos.length)cambios.push({id,turnos})
 }
 return {total:filas.length,v53:ids(f=>f.antes.pasa).length,v55:ids(f=>f.despues.pasa).length,
  mejoras:ids(f=>!f.antes.pasa&&f.despues.pasa),regresiones:ids(f=>f.antes.pasa&&!f.despues.pasa),
  fallos55:ids(f=>!f.despues.pasa),diferencias:cambios}
}

const series={}
for(const [i,nombre] of programas.entries()){
 const datos=await readFile(join(anterior,'Pruebas53',nombre+'.json'))
 assert.equal(sha(datos),referencias[i],'La referencia cambió en '+nombre)
 const base=JSON.parse(datos)
 const archivo=join(anterior,'Laboratorio53',nombre+'.mjs')
 const programa=await readFile(archivo)
 assert.equal(sha(programa),base.huella,'La rúbrica cambió en '+nombre)
 const filas=nombre==='encuentros'?await encuentros(programa,base):await planes(archivo,base)
 series[nombre]={huella:base.huella,...resumen(filas)}
 assert.equal(series[nombre].v53,base.v53?.resumen.correctos??base.resumen.v53)
}
const suma=campo=>Object.values(series).reduce((n,s)=>n+s[campo],0)
const total=suma('total')
assert.equal(total,168)
console.log(JSON.stringify({
 metodo:'Chat real con perfil nuevo por diálogo. Comparación con las rúbricas y registros originales de la edición 53. E01 a E24 corresponden al orden de encuentros. Los turnos se cuentan desde uno.',
 motor55:sha(await readFile(motor)),total,v53:suma('v53'),v55:suma('v55'),series
},null,2))
