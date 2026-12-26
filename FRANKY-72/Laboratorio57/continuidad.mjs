// Desde FRANKY-57, con FRANKY-53, FRANKY-55 y FRANKY-56 en carpetas hermanas,
// node Laboratorio57/continuidad.mjs > Pruebas57/continuidad.json
// Las rutas de chat y los evaluadores originales se ejecutan sin modificarlos.
// El nombre v56 en la salida de los guiones heredados designa al candidato.
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'

const raiz=fileURLToPath(new URL('../',import.meta.url))
const app=join(raiz,'codigo37','app')
const lab=join(raiz,'Laboratorio56')
const referencia=join(raiz,'..','FRANKY-56','Pruebas56')
const sha=b=>createHash('sha256').update(b).digest('hex')
const programas={
 'continuidad-chat':'6cfe78acbca836f00a220e97d2b8a103443e4112a577168d0de16a699a1c5dea',
 continuidad55:'13f85529a5ede566afa5c4af3955dc63e37cd9e44edaed8e7acac78110f5b437',
 evaluar:'9f73129c6473dd34aa7bb752f3a61f2abaecfff6cd376e5c1a56faa85cb301b5'
}
const resultados56={
 'continuidad-chat':'b3dfe23225677cce503f702c105aec01d8fb7a20a177830d4aa4254903eddd3d',
 continuidad55:'b547f04a48349676c524d150374661334b6b2a567d27f2576620e47bb583f101',
 'reserva-final':'2a62b77da207452bc618974fd997e52ab36e177a51973bec6753b66c7ef3605b',
 'examen-final':'ceca824b62fcae1421cda5973f6aeb128005a2a0dd27cd1520fe4ebe5dd83b52',
 'control-final':'10234b106b3e91615a516046450170f7727be090b70b927a837b22e8ad848075'
}
const abrir=async(dir,id,ext,huella)=>{
 const archivo=join(dir,id+ext),datos=await readFile(archivo)
 assert.equal(sha(datos),huella,'Cambió la referencia '+archivo)
 return datos
}

async function huellaMotor(){
 const archivos=(await readdir(app,{recursive:true})).filter(f=>/\.(?:mjs|cjs|js|json)$/.test(f)).sort()
 const pares=[]
 for(const f of archivos)pares.push([f,sha(await readFile(join(app,f)))])
 return sha(JSON.stringify(pares))
}
const entrada=join(app,'reverse.mjs')
const motor57=sha(await readFile(entrada)),modulos57=await huellaMotor()
for(const [guion,huella] of Object.entries(programas))await abrir(lab,guion,'.mjs',huella)
const previa={}
for(const [nombre,huella] of Object.entries(resultados56)){
 previa[nombre]=JSON.parse(await abrir(referencia,nombre,'.json',huella))
}
const motor56=previa.continuidad55.motor56
for(const d of Object.values(previa))assert.equal(d.motor56??d.sha256Entrada,motor56)

async function ejecutar(guion,...argumentos){
 const ruta=join(lab,guion+'.mjs')
 let salida,codigo=0
 try{
  salida=(await promisify(execFile)(process.execPath,[ruta,...argumentos],
   {cwd:raiz,timeout:1200000,maxBuffer:16*1024*1024})).stdout
 }catch(err){
  // Los dos comparadores salen con código 1 al encontrar cualquier regresión.
  // Si el proceso fue interrumpido o faltó su informe, se conserva el error.
  if(err.code!==1||!err.stdout||guion==='evaluar')throw err
  salida=err.stdout
  codigo=1
 }
 const d=JSON.parse(salida)
 assert.equal(d.motor56??d.sha256Entrada,motor57)
 assert.equal(codigo,d.regresiones?.length?1:0)
 return d
}

function comparar(bloque,serie,antes,ahora){
 assert.equal(antes.length,ahora.length)
 return antes.map((a,i)=>{
  const b=ahora[i],id=[bloque,serie,a.id].join('/')
  for(const k of ['id','turnos','grupo','tipo','esperado','excluir','criterio']){
   assert.deepEqual(a[k],b[k],'Cambió '+k+' en '+id)
  }
  for(const c of [a,b])assert.equal(c.turnos.length,c.respuestas.length,id)
  const v56=a.v56??a.pasa,v57=b.v56??b.pasa
  assert.equal(typeof v56,'boolean',id)
  assert.equal(typeof v57,'boolean',id)
  const turnosDistintos=b.respuestas.flatMap((r,j)=>r===a.respuestas[j]?[]:[j+1])
  return {id,serie,grupo:a.grupo??a.tipo,turnos:a.turnos,criterio:a.criterio,esperado:a.esperado,
   excluir:a.excluir,v56,v57,respuestas56:a.respuestas,respuestas57:b.respuestas,
   turnosDistintos,cambioFinal:turnosDistintos.includes(a.turnos.length)}
 })
}

function cifras(casos){
 const ids=prueba=>casos.filter(prueba).map(c=>c.id)
 const regresiones=ids(c=>c.v56&&!c.v57),mejoras=ids(c=>!c.v56&&c.v57)
 const v56=ids(c=>c.v56).length,v57=ids(c=>c.v57).length
 assert.equal(v57,v56+mejoras.length-regresiones.length)
 assert.equal(casos.length,new Set(casos.map(c=>c.id)).size)
 return {total:casos.length,v56,v57,regresiones,mejoras,fallos57:ids(c=>!c.v57),
  aciertosConCambios:ids(c=>c.v56&&c.v57&&c.turnosDistintos.length),
  aciertosConCambioFinal:ids(c=>c.v56&&c.v57&&c.cambioFinal)}
}
function bloque(casos,total,aciertos){
 const resumen=cifras(casos)
 assert.equal(resumen.total,total)
 assert.equal(resumen.v56,aciertos)
 const series={}
 for(const s of new Set(casos.map(c=>c.serie)))series[s]=cifras(casos.filter(c=>c.serie===s))
 return {...resumen,series,casos}
}
async function historico(id,programa,total,aciertos){
 const antes=previa[programa],ahora=await ejecutar(programa)
 assert.deepEqual(Object.keys(antes.series),Object.keys(ahora.series))
 const casos=Object.entries(antes.series).flatMap(([s,a])=>{
  const b=ahora.series[s]
  assert.equal(a.huella??a.rubrica,b.huella??b.rubrica)
  return comparar(id,s,a.registros??a.casos,b.registros??b.casos)
 })
 const datos=bloque(casos,total,aciertos)
 assert.equal(datos.v57,ahora.v56)
 return datos
}
async function lenguaje(){
 const casos=[]
 for(const serie of ['reserva','examen','control']){
  const antes=previa[serie+'-final'],ahora=await ejecutar('evaluar',serie,entrada)
  assert.equal(antes.sha256Casos,ahora.sha256Casos)
  const filas=comparar('lenguaje',serie,antes.casos,ahora.casos)
  assert.equal(ahora.resumen.aciertos,cifras(filas).v57)
  casos.push(...filas)
 }
 return bloque(casos,76,76)
}
const [historial,perspectivas,verbos]=await Promise.all([
 historico('historial','continuidad-chat',168,144),
 historico('perspectivas','continuidad55',120,120),
 lenguaje()
])
assert.equal(await huellaMotor(),modulos57,'Los módulos cambiaron mientras se ejecutaban las pruebas')
const bloques={historial,perspectivas,lenguaje:verbos}
const conjunto=Object.values(bloques).flatMap(b=>b.casos)
const resumen=cifras(conjunto)
assert.equal(resumen.total,364)
assert.equal(resumen.v56,340)
console.log(JSON.stringify({
 metodo:'Comparación con los informes originales de FRANKY 56. Los guiones de la 56 ejecutan el chat de la 57 en procesos nuevos con perfiles temporales. Cada diálogo se puntúa con su rúbrica original. Los turnos se numeran desde uno. Se resaltan las variaciones literales en respuestas que siguen aprobando para su revisión. Un cambio de redacción no resta puntos.',
 node:process.version,motor56,motor57,modulos57,programas,resultados56,...resumen,bloques
},null,2))
if(resumen.regresiones.length){
 console.error('Regresiones frente a la edición 56 · '+resumen.regresiones.join(', '))
 process.exitCode=1
}
