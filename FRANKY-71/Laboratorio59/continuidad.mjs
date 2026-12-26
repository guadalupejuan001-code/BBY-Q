// Desde FRANKY-59 con las ediciones completas 53, 55, 56 y 57 como hermanas:
// node Laboratorio59/continuidad.mjs [--base ../FRANKY-58] [--nombre continuidad]
// --verificar valida las referencias y la contabilidad sin ejecutar el chat ni escribir.
// Los guiones de 58 conservan su nombre de campo v58 al probar el candidato.
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
import {mkdir,readFile,readdir,writeFile} from 'node:fs/promises'
import {join,resolve} from 'node:path'
import {fileURLToPath} from 'node:url'
import {parseArgs,promisify} from 'node:util'

const raiz=fileURLToPath(new URL('../',import.meta.url))
const {values:op}=parseArgs({options:{
 base:{type:'string',default:join(raiz,'..','FRANKY-58')},
 nombre:{type:'string',default:'continuidad'},verificar:{type:'boolean'}
}})
assert(/^[a-zA-Z0-9][a-zA-Z0-9_-]*$/.test(op.nombre),'Usa un nombre simple sin extensión')
const base=resolve(op.base),lab=join(raiz,'Laboratorio58'),lab58=join(base,'Laboratorio58')
const entrada=join(raiz,'codigo37/app/reverse.mjs')
const sha=b=>createHash('sha256').update(b).digest('hex')
const series=['anterior','reserva','final','externo','cierre']
const guion=s=>['externo','cierre'].includes(s)?'../Pruebas58/'+s:s
const programas={
 continuidad:'02c27be52488ee69166b9c7eba73929658c77ae3e49d37b75da68064d1f5def2',
 evaluar:'bba2fc579bc3990a68ddf817c8f3874a8bec626eab3ad330980fccd4ee11422b',
 variaciones:'1b067c6a68d958a98de1204b0660f36b074c4ee56d4179950f9cdae5df30979b'
}
const resultados58={
 continuidad:'ca784161e99821af0733a155a46cc63cba16fa4ccf92144b423d75397f4c8c73',
 anterior:'d4661a8ead2cbfb25c0d8564f1ee3eee9fc65f9926260be86aabbead9242c8ff',
 reserva:'787d3d11254234a728f692046ccfdd2feb26c4ed0210477309a3485974fa3fe6',
 final:'93b6636a4063825854d29030e948131bf04606bc64117661b0b6954d2ca12cb2',
 externo:'f6e358fb94a624bd9f5650261e4e9b1d5c533c2c0364cd3d406a4a58b3f1192a',
 cierre:'d88633d64aebb47814e516035c14d15310dafd23dbb0994cde3be34e2fb88f5c',
 variaciones:'4e89be4f0b197ad20211679ce107186ac70cfd329383952ac853d0bd92b5acc2'
}
const programa=k=>join(k==='continuidad'?lab:lab58,k+'.mjs')
async function verificar(archivo,huella){
 const b=await readFile(archivo)
 assert.equal(sha(b),huella,'Cambió la referencia '+archivo)
 return b
}
async function motor(dir){
 const app=join(dir,'codigo37/app'),modulos=[],variaciones=createHash('sha256')
 const archivos=(await readdir(app,{recursive:true})).filter(f=>/\.(mjs|cjs|js|json)$/.test(f)).sort()
 for(const f of archivos){
  const h=sha(await readFile(join(app,f)))
  modulos.push([f,h])
  if(f.endsWith('.mjs')&&!f.includes('/'))variaciones.update(f+'\0'+h+'\n')
 }
 return {entrada:sha(await readFile(join(app,'reverse.mjs'))),modulos:sha(JSON.stringify(modulos)),
  variaciones:variaciones.digest('hex'),archivos:archivos.length}
}
const antes={}
for(const [k,h] of Object.entries(programas))await verificar(programa(k),h)
for(const [k,h] of Object.entries(resultados58)){
 const nombre=k==='continuidad'?k:k+'-58'
 antes[k]=JSON.parse(await verificar(join(base,'Pruebas58',nombre+'.json'),h))
}
for(const s of series)await verificar(join(lab58,guion(s)+'.json'),antes[s].sha256Casos)
const original=await motor(base)
function validar(d,m){
 assert.equal(d.continuidad.motor58,m.entrada)
 assert.equal(d.continuidad.modulos58,m.modulos)
 for(const s of series){
  assert.equal(d[s].sha256Entrada,m.entrada)
  assert.equal(d[s].sha256Casos,antes[s].sha256Casos)
 }
 assert.equal(d.variaciones.huellaGuiones,antes.variaciones.huellaGuiones)
 assert.equal(d.variaciones.huellaEvaluador,programas.variaciones)
 assert.equal(d.variaciones.huellaMotor,m.variaciones)
}
validar(antes,original)

async function ejecutar(k,...args){
 let salida,codigo=0
 try{
  salida=(await promisify(execFile)(process.execPath,[programa(k),...args],
   {cwd:raiz,timeout:1800000,maxBuffer:16*1024*1024})).stdout
 }catch(e){
  // El guion heredado devuelve 1 si detecta pérdidas frente a la edición 57.
  if(k!=='continuidad'||e.code!==1||!e.stdout)throw e
  salida=e.stdout
  codigo=1
 }
 const datos=JSON.parse(salida)
 assert.equal(codigo,datos.regresiones?.length?1:0)
 return datos
}
async function repetir(){
 const d={}
 async function practicar(){
  for(const s of series)d[s]=await ejecutar('evaluar',guion(s),entrada)
 }
 ;[d.continuidad,d.variaciones]=await Promise.all([
  ejecutar('continuidad'),ejecutar('variaciones',entrada),practicar()
 ])
 return d
}
function cifras(filas){
 const ids=fn=>filas.filter(fn).map(c=>c.id)
 const total=filas.length,v58=ids(c=>c.v58).length,v59=ids(c=>c.v59).length
 const regresiones=ids(c=>c.v58&&!c.v59),mejoras=ids(c=>!c.v58&&c.v59)
 assert.equal(new Set(filas.map(c=>c.id)).size,total)
 assert(filas.every(c=>c.id&&typeof c.v58==='boolean'&&typeof c.v59==='boolean'))
 assert.equal(v59,v58+mejoras.length-regresiones.length)
 return {total,v58,v59,regresiones,mejoras,fallos59:ids(c=>!c.v59)}
}
function cambios(filas){
 return {...cifras(filas),conCambios:filas.filter(c=>c.turnosDistintos.length).map(c=>c.id),
  aciertosConCambioFinal:filas.filter(c=>c.cambioFinal&&c.v58&&c.v59).map(c=>c.id)}
}
function comparar(a,b){
 const {v58=a.pasa,respuestas58=a.respuestas}=a
 const {v58:v59=b.pasa,respuestas58:respuestas59=b.respuestas}=b
 const datos={}
 for(const k of ['id','serie','grupo','turnos','criterio','esperado','excluir','intermedios']){
  assert.deepEqual(a[k],b[k],a.id+' · '+k)
  if(a[k]!==undefined)datos[k]=a[k]
 }
 for(const k of ['evidencia','conflictos','controles'])if(a[k]){
  datos[k+'58']=a[k]
  datos[k+'59']=b[k]
 }
 for(const r of [respuestas58,respuestas59]){
  assert.equal(r.length,a.turnos.length,a.id)
  assert(r.every(x=>typeof x==='string'),a.id)
 }
 const turnosDistintos=respuestas59.flatMap((r,i)=>r===respuestas58[i]?[]:[i+1])
 return {...datos,v58,v59,respuestas58,respuestas59,turnosDistintos,cambioFinal:turnosDistintos.includes(a.turnos.length)}
}
function bloque(a,b){
 assert.equal(a.casos.length,b.casos.length)
 const casos=a.casos.map((c,i)=>comparar(c,b.casos[i]))
 const d=cambios(casos)
 for(const [r,v] of [[a,d.v58],[b,d.v59]]){
  assert.equal(r.v58??r.resumen.casos?.aciertos??r.resumen.aciertos,v)
 }
 return {...d,casos}
}
// Las charlas contienen 226 respuestas. Solo 39 preguntas tienen rúbrica.
function charla(a,b){
 const preguntas=[]
 assert.equal(a.casos.length,b.casos.length)
 const casos=a.casos.map(({id,titulo,turnos},i)=>{
  const c=b.casos[i]
  assert.deepEqual([c.id,c.titulo,c.turnos.length],[id,titulo,turnos.length])
  const pares=turnos.map((t,j)=>{
   const u=c.turnos[j]
   const {a57,a58,v57,v58,cambio,...datos}=t
   for(const k of Object.keys(datos))assert.deepEqual(datos[k],u[k],id+' · '+k)
   const par={...datos,a58,a59:u.a58,cambio:a58!==u.a58}
   if(t.tipo){
    Object.assign(par,{v58,v59:u.v58})
    preguntas.push({...par,turnosDistintos:par.cambio?[j+1]:[],cambioFinal:par.cambio})
   }
   return par
  })
  return {id,titulo,turnos:pares,turnosDistintos:pares.flatMap((p,j)=>p.cambio?[j+1]:[])}
 })
 const d=cambios(preguntas)
 assert.deepEqual([d.total,d.v58,d.v59],[39,a.v58,b.v58])
 const cruzadas={...d,dialogosConCambios:casos.filter(c=>c.turnosDistintos.length).map(c=>c.id),casos}
 return {cruzadas,preguntas}
}
function dobles(a,b){
 assert.equal(a.parejas.length,b.parejas.length)
 const casos=a.parejas.map(({pasa,estado,...p},i)=>{
  const {pasa:v59,estado:estado59,...q}=b.parejas[i]
  assert.deepEqual(p,q)
  return {...p,v58:pasa,v59,estado58:estado,estado59}
 })
 const d=cifras(casos)
 assert.deepEqual([d.total,d.v58,d.v59],[24,24,b.resumen.parejas.aciertos])
 return {...d,casos}
}
function compararTodo(ahora){
 const a=antes.continuidad,b=ahora.continuidad
 const bloques={}
 for(const [k,v] of Object.entries(a.historico.bloques))bloques[k]=bloque(v,b.historico.bloques[k])
 bloques.series57=bloque(a.series57,b.series57)
 const {cruzadas,preguntas}=charla(a.cruzadas,b.cruzadas)
 const previos=Object.values(bloques).flatMap(x=>x.casos)
 const historico={...cambios([...previos,...preguntas]),bloques,cruzadas}
 const cinco=Object.fromEntries(series.map(s=>[s,bloque(antes[s],ahora[s])]))
 const practica=Object.values(cinco).flatMap(x=>x.casos)
 const series58={...cambios(practica),bloques:cinco}
 const variaciones=bloque(antes.variaciones,ahora.variaciones)
 variaciones.parejas=dobles(antes.variaciones,ahora.variaciones)
 const sesiones=[...previos,...cruzadas.casos,...practica,...variaciones.casos]
 const turnos=sesiones.reduce((n,c)=>n+c.turnos.length,0)
 const turnosDistintos=sesiones.reduce((n,c)=>n+c.turnosDistintos.length,0)
 const total=cambios([...previos,...preguntas,...practica,...variaciones.casos])
 assert.deepEqual([historico.total,historico.v58,series58.total,series58.v58,variaciones.total,variaciones.v58],
  [461,437,152,127,48,48])
 assert.deepEqual([sesiones.length,turnos,total.total,total.v58],[659,2239,661,612])
 return {...total,dialogos:sesiones.length,turnos,turnosDistintos,historico,series58,variaciones}
}
// Un archivo nuevo por ejecución distinta. Conserva los informes anteriores.
async function guardar(informe){
 const dir=join(raiz,'Pruebas59/previas')
 await mkdir(dir,{recursive:true})
 const json=JSON.stringify(informe,null,2)+'\n'
 for(let i=1;;i++){
  const archivo=join(dir,op.nombre+(i===1?'':'-'+i)+'.json')
  try{await writeFile(archivo,json,{flag:'wx'})}
  catch(e){
   if(e.code!=='EEXIST')throw e
   if(await readFile(archivo,'utf8')!==json)continue
  }
  return archivo
 }
}
if(op.verificar){
 const d=compararTodo(antes)
 assert.equal(d.turnosDistintos,0)
 console.log('Referencias de 58 verificadas · '+d.dialogos+' sesiones · '+d.turnos+' turnos · '+d.v58+'/'+d.total+' controles')
}else{
 const inicio=await motor(raiz)
 const ahora=await repetir()
 const fin=await motor(raiz)
 assert.deepEqual(inicio,fin,'El motor cambió durante la ejecución')
 validar(ahora,inicio)
 const d=compararTodo(ahora)
 const archivo=await guardar({
  metodo:'Chat local con un perfil vacío por conversación y las rúbricas de la edición 58. Los turnos se numeran desde uno. Se comparan los textos de las 659 conversaciones. Los 661 controles reúnen 422 diálogos anteriores, 39 preguntas cruzadas, 152 diálogos de las cinco series de 58 y 48 variaciones. Las 24 parejas requieren dos aciertos y se informan por separado. Un cambio literal por sí solo no afecta a la puntuación.',
  node:process.version,programas,resultados58,motor58:original.entrada,modulos58:original.modulos,
  motor59:inicio.entrada,modulos59:inicio.modulos,huellas:{original,inicio,fin},...d
 })
 const resumen=({total,v58,v59})=>({total,v58,v59})
 console.log(JSON.stringify({archivo,...resumen(d),regresiones:d.regresiones,mejoras:d.mejoras,
  turnosDistintos:d.turnosDistintos,historico:resumen(d.historico),series58:resumen(d.series58),
  variaciones:resumen(d.variaciones),parejas:resumen(d.variaciones.parejas)}))
 if(d.regresiones.length)process.exitCode=1
}
