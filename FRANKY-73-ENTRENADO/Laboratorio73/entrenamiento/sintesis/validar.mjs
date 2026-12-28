// Se aísla cada brazo para no compartir caché ni elegir pesos con los controles.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {fileURLToPath,pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import {generador73} from './ejercicios.mjs'

const semilla=60732743,porAridad=600
const archivo=new URL('../../../codigo37/app/programas73.mjs',import.meta.url)
const hash=b=>createHash('sha256').update(b).digest('hex')
const originalSHA256='93029fdd3a94aea3f692ca312a88349391bcff3a15e1a58459b67da9209bf1c9'
const nombre=process.argv[2]
if(nombre==='--brazo'){
 const ruta=process.argv[3]?pathToFileURL(process.argv[3]):archivo
 if(process.argv[3])assert.equal(hash(readFileSync(ruta)),originalSHA256)
 const {inducir73,inferir73,sondear73}=await import(ruta)
 const crear=generador73(semilla),claves={},huella=createHash('sha256'),unicas=new Set()
 const mediciones={},datos={},huellaModelos=createHash('sha256')
 function datosDeTabla(n,libre=false,cantidad=16){
  const {filas,clave}=crear(n,false,libre,cantidad)
  const id=JSON.stringify(filas)
  assert.ok(!unicas.has(id));unicas.add(id)
  huella.update(id)
  return {filas,clave}
 }
 function anotar(k,modelo,control){
  const m=mediciones[k]??={tablas:0,conHipotesis:0,unicas:0,revisadasMax:0,correctas:0,errores:0,abstenciones:0,completas:0}
  const n=modelo.n
  m.tablas++
  m.conHipotesis+=Number(!!modelo.reglas.length)
  m.unicas+=Number(modelo.reglas.length===1)
  m.revisadasMax=Math.max(m.revisadasMax,modelo.revisadas??0)
  huellaModelos.update(JSON.stringify(modelo))
  let aciertos=0
  for(const f of control){
   const p=inferir73(modelo,f.slice(0,n))
   huellaModelos.update(JSON.stringify(p))
   const bien=p.valor===f[n]
   if(bien){m.correctas++;aciertos++}
   else if(p.valor===null)m.abstenciones++
   else m.errores++
   datos[k]=(datos[k]??'')+(bien?'A':p.valor===null?'-':'E')
  }
  if(aciertos===control.length)m.completas++
 }
 function activo(inicial,candidatas){
  let m=inicial
  const n=m.n,entradas=candidatas.map(f=>f.slice(0,n))
  for(let i=0;i<3;i++){
   const x=sondear73(m,entradas).x
   const observacion=candidatas[entradas.indexOf(x)]
   assert.ok(observacion)
   m=inducir73([...m.filas,observacion])
  }
  return m
 }
 for(const libre of [false,true])for(const n of [1,2,3,4]){
  const k=(libre?'uniformes':'dominios')+n
  const tipos=new Set()
  for(let i=0;i<porAridad;i++){
   const {filas,clave}=datosDeTabla(n,libre)
   tipos.add(clave)
   const inicial=inducir73(filas.slice(0,3)),control=filas.slice(12)
   anotar(k+'/tres',inicial,control)
   anotar(k+'/seis',inducir73(filas.slice(0,6)),control)
   anotar(k+'/activo',activo(inicial,filas.slice(3,12)),control)
  }
  claves[k]=tipos.size
 }
 // Fuente y destino usan filas disjuntas, con etiquetas opuestas. No se
 // filtran tareas en función de que el origen se haya podido identificar.
 let transferibles=0
 for(let i=0;i<porAridad;i++){
  const {filas}=datosDeTabla(4,false,26)
  const fuente=inducir73(filas.slice(0,8))
  const pruebas=filas.slice(8,12)
  const util=fuente.reglas.length===1&&new Set(pruebas.map(f=>f[4])).size>1&&
   pruebas.every(f=>inferir73(fuente,f.slice(0,4)).valor===f[4])
  if(util)transferibles++
  const biblioteca=util?[{aridad:4,nombre:'origen',programa:fuente.reglas[0]}]:[]
  const destino=filas.slice(16).map(f=>[...f.slice(0,4),-f[4]])
  const ajuste=destino.slice(0,6),control=destino.slice(6)
  anotar('sinFuente',inducir73(ajuste),control)
  anotar('conFuente',inducir73(ajuste,biblioteca),control)
 }
 console.log(JSON.stringify({mediciones,datos,claves,tablas:unicas.size,transferibles,
  huella:huella.digest('hex'),modelosSHA256:huellaModelos.digest('hex')}))
}else{
 function ejecutar(modo,ruta){
  const args=[fileURLToPath(import.meta.url),'--brazo']
  if(ruta)args.push(ruta)
  return JSON.parse(execFileSync(process.execPath,args,{encoding:'utf8',maxBuffer:16000000,env:{
   ...process.env,FRANKY_SIN_SINTESIS:modo==='sin'?'1':'0',FRANKY_SINTESIS_UNIFORME:modo==='uniforme'?'1':'0'
  }}))
 }
 function diferencias(antes,ahora){
  assert.equal(antes.length,ahora.length)
  let mejoras=0,regresiones=0,erroresNuevos=0,erroresEvitados=0
  for(let j=0;j<antes.length;j++){
   if(antes[j]!=='A'&&ahora[j]==='A')mejoras++
   if(antes[j]==='A'&&ahora[j]!=='A')regresiones++
   if(antes[j]!=='E'&&ahora[j]==='E')erroresNuevos++
   if(antes[j]==='E'&&ahora[j]!=='E')erroresEvitados++
  }
  return {mejoras,regresiones,erroresNuevos,erroresEvitados}
 }
 const sin=ejecutar('sin')
 let cotejo=null
 if(nombre){
  assert.equal(hash(readFileSync(nombre)),originalSHA256)
  const inicial=ejecutar('original',nombre)
  assert.deepEqual(inicial,sin)
  cotejo={originalSHA256,identicoAlDesactivado:true}
 }
 const uniforme=ejecutar('uniforme'),entrenado=ejecutar('entrenado')
 const brazos={sin,uniforme,entrenado}
 const controles={},resultados={}
 for(const [k,v] of Object.entries(brazos)){
  assert.equal(v.huella,sin.huella)
  controles[k]={fuentesTransferibles:v.transferibles,modelosSHA256:v.modelosSHA256}
 }
 for(const k of Object.keys(sin.mediciones)){
  const m={}
  for(const [b,v] of Object.entries(brazos))m[b]=v.mediciones[k]
  m.frenteASin=diferencias(sin.datos[k],entrenado.datos[k])
  m.frenteAUniforme=diferencias(uniforme.datos[k],entrenado.datos[k])
  resultados[k]=m
 }
 const totales={}
 for(const serie of ['dominios','uniformes'])for(const protocolo of ['tres','seis','activo']){
  const total=totales[serie+'/'+protocolo]={}
  for(let n=1;n<=4;n++){
   const fila=resultados[serie+n+'/'+protocolo]
   for(const [k,campos] of Object.entries(fila)){
    const s=total[k]??={}
    for(const [a,v] of Object.entries(campos))s[a]=a==='revisadasMax'?Math.max(s[a]??0,v):(s[a]??0)+v
   }
  }
  for(const b of Object.keys(brazos)){
   const s=total[b]
   s.cobertura=s.correctas+s.errores
   assert.equal(s.cobertura+s.abstenciones,porAridad*4*4)
  }
 }
 const transferencia=diferencias(entrenado.datos.sinFuente,entrenado.datos.conFuente)
 console.log(JSON.stringify({semilla,porAridad,tablas:sin.tablas,ternas:sin.claves,datosSHA256:sin.huella,
  pesosSHA256:hash(readFileSync(new URL('./datos/sintesis73.json',archivo))),cotejo,controles,transferencia,totales,resultados},null,1))
}
