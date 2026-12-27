import {fileURLToPath,pathToFileURL} from 'node:url'
import {readFileSync,writeFileSync,appendFileSync} from 'node:fs'
const [lado,ruta]=process.argv.slice(2)
if(!(lado==='A'&&ruta||lado==='B'&&!ruta))throw Error('Uso: node ejecutar.mjs B | A ruta')
const url=ruta?pathToFileURL(ruta):new URL('../../../codigo37/app/induccion72.mjs',import.meta.url)
const {inducir72,predecir72,transferir72,sugerir72,actualizar72}=await import(url)
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const {bloques,retos}=JSON.parse(readFileSync('reserva.json'))
const archivo=lado+'.jsonl'
writeFileSync(archivo,'')
const guardar=o=>appendFileSync(archivo,JSON.stringify(o)+'\n')
function intentar(fn){
  try{return fn()}catch(e){return {error:String(e).split(process.cwd()).join('.')}}
}
const pre=(m,x)=>intentar(()=>{
  if(m?.error)return m
  const {estado,valor,confianza,pregunta,motivo}=predecir72(m,x)
  return {estado,valor,confianza,pregunta,motivo}
})
const entrenar=xs=>inducir72(structuredClone(xs))
for(const b of bloques){
  const fila={id:b.id}
  for(const brazo of ['transferencia','solo','distractor']){
    const m=intentar(()=>brazo==='solo'?entrenar(b.destino):
      transferir72(entrenar(b[brazo==='distractor'?'distractor':'origen']),structuredClone(b.destino)))
    fila[brazo]=b.preguntas.map(([x])=>pre(m,x))
  }
  guardar(fila)
}
for(const {id,inicio,opciones} of retos){
  const m=intentar(()=>entrenar(inicio))
  const propuesta=intentar(()=>m?.error?m:sugerir72(m,opciones.map(([x])=>x)))
  const dato=opciones.find(([x])=>x===propuesta)
  const previas=opciones.map(([x])=>pre(m,x))
  const ramas=[]
  if(dato)for(const j of [1,2]){
    const n=intentar(()=>actualizar72(entrenar(inicio),dato[0],dato[j]))
    ramas.push(opciones.map(([x])=>x===propuesta?null:pre(n,x)))
  }
  guardar({id,propuesta,previas,ramas})
}
