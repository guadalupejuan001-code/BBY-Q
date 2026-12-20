// La etiqueta, las salidas de las sondas y el examen quedan en el evaluador.
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {spawn} from 'node:child_process'
import {mkdtemp,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {elegir54,clases,normal54} from '../codigo37/app/criterio54.mjs'
import {inferir54} from '../codigo37/app/inferir54.mjs'
const url=s=>new URL(s,import.meta.url)
const leer=s=>JSON.parse(readFileSync(url(s),'utf8'))
const huella=s=>createHash('sha256').update(readFileSync(url(s))).digest('hex')
const motor=fileURLToPath(url('../codigo37/app/reverse.mjs'))
const practica=new Set(leer('ejemplos.json').map(x=>normal54(x.texto)))
const separar='data:text/javascript,'+encodeURIComponent("const out=console.log.bind(console);console.log=(...a)=>out(JSON.stringify(a.join(' ')))")
async function chat(texto){
 const home=await mkdtemp(join(tmpdir(),'milthon-'))
 try{
  const salida=await new Promise((ok,falla)=>{
   const c=spawn(process.execPath,['--import',separar,motor,'--chat'],{cwd:home,timeout:60000,
    env:{HOME:home,XDG_DATA_HOME:join(home,'datos'),PATH:process.env.PATH,OPENCODE_DB:'',LANG:'C.UTF-8'}})
   let out='',err=''
   c.stdout.setEncoding('utf8').on('data',s=>out+=s)
   c.stderr.setEncoding('utf8').on('data',s=>err+=s)
   c.on('error',falla);c.stdin.on('error',falla)
   c.on('close',n=>n===0?ok(out):falla(Error(err.slice(-400))))
   c.stdin.end(texto+'\n/salir\n')
  })
  const r=salida.trimEnd().split('\n').map(x=>JSON.parse(x))
  assert(r.at(-1).includes('Cerré FRANKY')&&r.at(-3).includes('¿Qué me cuentas?'))
  return r.at(-2).match(/^(?:Va, X 😆 )?Milthon · ([a-z]+)\n/)?.[1]??'pasar'
 }finally{await rm(home,{recursive:true,force:true})}
}
async function dialogos(file){
 const casos=leer(file)
 const registros=[]
 let pos=0
 async function trabajador(){
  while(pos<casos.length){
   const i=pos++,{id,texto,accion}=casos[i]
   assert(!practica.has(normal54(texto))&&clases.includes(accion)&&!/[\n\r]/.test(texto))
   const seleccion=elegir54(texto).accion
   registros[i]={id,esperado:accion,seleccion,chat:await chat(texto)}
  }
 }
 await Promise.all(Array.from({length:3},trabajador))
 const metricas=xs=>({total:xs.length,selector:xs.filter(r=>r.esperado===r.seleccion).length,
  chat:xs.filter(r=>r.esperado===r.chat).length,
  intervencionesIndebidas:xs.filter(r=>r.esperado==='pasar'&&r.chat!=='pasar').length,
  omisiones:xs.filter(r=>r.esperado!=='pasar'&&r.chat==='pasar').length})
 return {sha256:huella(file),...metricas(registros),porClase:Object.fromEntries(clases.map(a=>[a,metricas(registros.filter(r=>r.esperado===a))])),registros}
}
function evaluarCaso(c){
 const ajuste=structuredClone(c.ajuste),opciones=c.sondas.map(x=>x[0])
 const identificadores=[...ajuste,...c.sondas,...c.examen].map(([x])=>JSON.stringify(x))
 assert.equal(new Set(identificadores).size,identificadores.length)
 let r=inferir54(ajuste,opciones),n=0
 while(r.sonda){
  assert(++n<=opciones.length)
  const dato=c.sondas.find(([x])=>JSON.stringify(x)===JSON.stringify(r.sonda))
  assert(dato)
  ajuste.push(dato)
  r=inferir54(ajuste,opciones)
 }
 // No hay actualización de la hipótesis a partir de los controles.
 const correctos=c.examen.filter(([x,y])=>r.predecir(x)===y).length
 return {id:c.id,familia:c.clase,sondas:n,formula:r.formula,candidatas:r.candidatas,correctos,total:c.examen.length}
}
function numeros(){
 const f='evaluacion/maquinas.json',registros=leer(f).map(evaluarCaso)
 const cuenta=k=>registros.reduce((a,b)=>a+b[k],0)
 return {sha256:huella(f),total:registros.length,completos:registros.filter(x=>x.total===x.correctos).length,
  abstenciones:registros.filter(x=>x.formula===null).length,sondas:cuenta('sondas'),aciertos:cuenta('correctos'),controles:cuenta('total'),registros}
}
const serie=process.argv[2]??'conocida'
assert(['numeros','conocida','independiente'].includes(serie))
const resultado=serie==='numeros'?numeros():await dialogos('evaluacion/'+(serie==='conocida'?'dialogos':'independiente')+'.json')
console.log(JSON.stringify({serie,pesos:huella('../codigo37/app/datos/milthon54.json'),...resultado},null,2))
