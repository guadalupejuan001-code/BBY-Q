// Con FRANKY-53, FRANKY-55, FRANKY-56 y FRANKY-57 en carpetas hermanas.
// Desde FRANKY-58, node Laboratorio58/continuidad.mjs > Pruebas58/continuidad.json
// Se usa el chat local mediante los guiones originales, con un proceso y un
// perfil temporal por conversación. Las referencias no se envían al motor.
import assert from 'node:assert/strict'
import {execFile} from 'node:child_process'
import {createHash} from 'node:crypto'
import {readdir,readFile} from 'node:fs/promises'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {promisify} from 'node:util'

const raiz=fileURLToPath(new URL('../',import.meta.url))
const app=join(raiz,'codigo37','app'),entrada=join(app,'reverse.mjs')
const lab=join(raiz,'Laboratorio57'),referencia=join(raiz,'..','FRANKY-57','Pruebas57')
const sha=b=>createHash('sha256').update(b).digest('hex')
const programas={
 continuidad:'2d45d38ce3efd4e84b3a5fdbf0a63a01cfc2e3d7c4a51c0de6ea4f0e042a1b01',
 evaluar:'d0116be65c65ef98acd830fb92e96e1242622948f6fa0cbad021fff7e5743105',
 charla:'11febac2f0ae7e25cc4352d43d7c10f59479a219eb3b4f79be0ed0f6aa229e6d'
}
const resultados57={
 continuidad:'1c7b0b2e226887b6fcf076980e1039df347602f988b2b4151e9cfa303182a19f',
 'ineditas-final':'aa4df44842e171b4ea86ce6106686606b1e2d2f7220451a498053c822ffa012d',
 'transferencia-final':'29717dd75be3d72b8b5fd5e2fb4f6b9047319000434b0ab3fa9f1df878e66155',
 'control-final':'a09d3a162be23ce68b7022dece5da3a87dd1d58adb7064306cd0e2a08172a889',
 charla:'bb233766dbcb6c8755cf76712aa5d52f2f1c9ec80e068660bc5a023a93719d72'
}
async function verificar(archivo,huella){
 const datos=await readFile(archivo)
 assert.equal(sha(datos),huella,'Cambió la referencia '+archivo)
 return datos
}
async function motor(){
 const archivos=(await readdir(app,{recursive:true})).filter(f=>/\.(?:mjs|cjs|js|json)$/.test(f)).sort()
 const pares=[]
 for(const f of archivos)pares.push([f,sha(await readFile(join(app,f)))])
 return {entrada:sha(await readFile(entrada)),modulos:sha(JSON.stringify(pares)),archivos:pares.length}
}
const inicio=await motor(),previa={}
for(const [k,h] of Object.entries(programas))await verificar(join(lab,k+'.mjs'),h)
for(const [k,h] of Object.entries(resultados57))previa[k]=JSON.parse(await verificar(join(referencia,k+'.json'),h))
const motor57=previa.continuidad.motor57
for(const d of Object.values(previa))assert.equal(d.motor57??d.sha256Entrada,motor57)

async function ejecutar(nombre,...args){
 let salida,codigo=0
 try{
  salida=(await promisify(execFile)(process.execPath,[join(lab,nombre+'.mjs'),...args],{
   cwd:raiz,timeout:1200000,maxBuffer:16*1024*1024
  })).stdout
 }catch(error){
  if(error.code!==1||!error.stdout||nombre==='evaluar')throw error
  // Un retroceso respecto de la 56 produce informe completo y salida 1.
  // Esta campaña vuelve a puntuar cada registro respecto de la 57.
  salida=error.stdout
  codigo=1
 }
 const d=JSON.parse(salida)
 assert.equal(d.motor57??d.sha256Entrada,inicio.entrada,'Se ejecutó otro motor en '+nombre)
 if(nombre==='continuidad')assert.equal(d.modulos57,inicio.modulos)
 assert.equal(codigo,d.regresiones?.length?1:0)
 return d
}
const series=['ineditas','transferencia','control']
async function novedades(){
 const resultados={}
 for(const s of series)resultados[s]=await ejecutar('evaluar',s,entrada)
 return resultados
}
const [historico,nuevas,conversacion]=await Promise.all([ejecutar('continuidad'),novedades(),ejecutar('charla')])
const fin=await motor()
assert.deepEqual(fin,inicio,'Los módulos cambiaron durante la ejecución')
function revisar(a,b,prefijo=''){
 const id=prefijo+a.id
 for(const k of ['id','serie','grupo','turnos','criterio','esperado','excluir'])assert.deepEqual(a[k],b[k],id+' · '+k)
 const v57=a.v57??a.pasa,v58=b.v57??b.pasa
 const respuestas57=a.respuestas57??a.respuestas,respuestas58=b.respuestas57??b.respuestas
 assert.equal(typeof v57,'boolean',id)
 assert.equal(typeof v58,'boolean',id)
 for(const r of [respuestas57,respuestas58])assert.equal(r.length,a.turnos.length,id)
 const turnosDistintos=respuestas58.flatMap((v,i)=>v!==respuestas57[i]?[i+1]:[])
 return {id,serie:a.serie??prefijo.split('/')[1],grupo:a.grupo,turnos:a.turnos,
   criterio:a.criterio,esperado:a.esperado,excluir:a.excluir,v57,v58,respuestas57,respuestas58,
   turnosDistintos,cambioFinal:turnosDistintos.includes(a.turnos.length)}
}
function cifras(filas){
 const ids=fn=>filas.filter(fn).map(r=>r.id)
 const v57=ids(r=>r.v57).length,v58=ids(r=>r.v58).length
 const regresiones=ids(r=>r.v57&&!r.v58),mejoras=ids(r=>!r.v57&&r.v58)
 assert.equal(v58,v57+mejoras.length-regresiones.length)
 assert.equal(filas.length,new Set(ids(()=>true)).size)
 return {total:filas.length,v57,v58,regresiones,mejoras,fallos58:ids(r=>!r.v58),
  conCambios:ids(r=>r.turnosDistintos.length),
  aciertosConCambios:ids(r=>r.v57&&r.v58&&r.turnosDistintos.length),
  aciertosConCambioFinal:ids(r=>r.v57&&r.v58&&r.cambioFinal)}
}
function agrupar(casos,clave){
 return Object.fromEntries([...new Set(casos.map(c=>c[clave]))].map(s=>[s,cifras(casos.filter(c=>c[clave]===s))]))
}
function bloque(casos,total,v57){
 const datos=cifras(casos)
 assert.equal(datos.total,total)
 assert.equal(datos.v57,v57)
 return {...datos,series:agrupar(casos,'serie'),casos}
}
const bloques={}
for(const [nombre,antes] of Object.entries(previa.continuidad.bloques)){
 const ahora=historico.bloques[nombre]
 assert.equal(antes.casos.length,ahora.casos.length)
 const filas=antes.casos.map((a,i)=>revisar(a,ahora.casos[i]))
 bloques[nombre]=bloque(filas,antes.total,antes.v57)
 assert.equal(bloques[nombre].v58,ahora.v57)
}
const historicos=Object.values(bloques).flatMap(b=>b.casos)
const resumen=cifras(historicos)
assert.equal(resumen.total,364)
assert.equal(resumen.v57,340)
assert.equal(resumen.v58,historico.v57)
const incorporados=series.flatMap(s=>{
 const antes=previa[s+'-final'],ahora=nuevas[s]
 assert.equal(antes.sha256Casos,ahora.sha256Casos)
 assert.equal(antes.casos.length,ahora.casos.length)
 const filas=antes.casos.map((a,i)=>revisar(a,ahora.casos[i],'series57/'+s+'/'))
 assert.equal(cifras(filas).v58,ahora.resumen.aciertos)
 return filas
})
const series57=bloque(incorporados,58,58)
// El protocolo de charla ejecuta 37 diálogos. Solo las 39 preguntas cruzadas
// tienen rúbrica. Conservar cada conversación una sola vez, incluso sin puntuación.
assert.equal(previa.charla.huellaCasos,conversacion.huellaCasos)
assert.equal(previa.charla.casos.length,conversacion.casos.length)
const sondeos=[]
const dialogos=previa.charla.casos.map((c,i)=>{
 const d=conversacion.casos[i]
 assert.equal(d.id,c.id)
 assert.equal(c.turnos.length,d.turnos.length)
 const turnos=c.turnos.map((t,j)=>{
  const u=d.turnos[j]
  for(const k of ['q','tipo','id','esperado','expected','excluir'])assert.deepEqual(t[k],u[k],c.id+' · '+k)
  const cambio=t.a57!==u.a57,par={q:t.q,a57:t.a57,a58:u.a57,cambio}
  if(!t.tipo)return par
  assert(['T31','T32','T33'].includes(c.id)&&j>0)
  assert.equal(typeof u.v57,'boolean')
  const datos={id:t.id,tipo:t.tipo,esperado:t.esperado,expected:t.expected,excluir:t.excluir,v57:t.v57,v58:u.v57}
  sondeos.push({...datos,cambioFinal:cambio,turnosDistintos:cambio?[j+1]:[]})
  return {...par,...datos}
 })
 return {id:c.id,titulo:c.titulo,turnos,turnosDistintos:turnos.flatMap((t,j)=>t.cambio?[j+1]:[])}
})
const cruzadas={...cifras(sondeos),porTipo:agrupar(sondeos,'tipo'),
 dialogos:dialogos.length,turnos:dialogos.reduce((n,d)=>n+d.turnos.length,0),
 dialogosConCambios:dialogos.filter(c=>c.turnosDistintos.length).map(c=>c.id),casos:dialogos}
assert.equal(cruzadas.total,39)
assert.equal(cruzadas.v57,39)
assert.equal(cruzadas.v58,conversacion.v57)
assert.equal(cruzadas.turnos,226)
const regresiones=[...resumen.regresiones,...series57.regresiones,...cruzadas.regresiones]
console.log(JSON.stringify({
 metodo:'Cada conversación se ejecutó por el chat local en un perfil temporal independiente. Se conservan las rúbricas de cada edición, los turnos originales y las respuestas de ambos motores. Los cambios de redacción por sí solos no rebajan la puntuación. Las 39 preguntas cruzadas se cuentan aparte de los 364 y los 58 diálogos. En charla, A a T30 solo se comparan de forma literal. Una regresión en cualquiera de las tres evaluaciones produce código de salida 1.',
 node:process.version,programas,resultados57,motor57,motor58:inicio.entrada,modulos57:previa.continuidad.modulos57,modulos58:inicio.modulos,
 huellas:{inicio,fin},regresiones,mejoras:[...resumen.mejoras,...series57.mejoras,...cruzadas.mejoras],
 historico:{...resumen,bloques},series57,cruzadas
},null,2))
if(regresiones.length){
 console.error('Regresiones frente a FRANKY 57 · '+regresiones.join(', '))
 process.exitCode=1
}
