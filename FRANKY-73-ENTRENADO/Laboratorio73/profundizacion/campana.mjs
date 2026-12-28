import {caso73,cuotas} from '../universos.mjs'
import {createHash} from 'node:crypto'
import {readFileSync,writeFileSync,mkdirSync,renameSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {Worker,workerData,isMainThread} from 'node:worker_threads'
import {gzipSync} from 'node:zlib'
const [dir,semilla='872391',panel,indice]=process.argv.slice(2)
const base=JSON.parse(readFileSync(new URL('../../codigo37/app/datos/decisiones73.json',import.meta.url)))
const leer=k=>readFileSync(new URL(k,import.meta.url))
const dependencias=['./campana.mjs','../universos.mjs',...['programas73.mjs','motorDescubrimiento73.mjs','datos/descubrimiento73.json','secuencias73.mjs','causas73.mjs','esquemas73.mjs','estrategias73.mjs','datos/decisiones73.json','datos/sintesis73.json','gramaticaSintesis73.mjs','modeloSintesis73.mjs','cursoEntrenado73.mjs','mecanismos73.mjs','semantica72.mjs','planes72.mjs','genesis13.mjs'].map(f=>'../../codigo37/app/'+f)]
const hash=()=>createHash('sha256')
const firma=dependencias.reduce((h,k)=>h.update(leer(k)),hash()).digest('hex')
function guardar(ruta,datos){
 const tmp=ruta+'.tmp'
 writeFileSync(tmp,Buffer.isBuffer(datos)?datos:JSON.stringify(datos,null,1)+'\n')
 renameSync(tmp,ruta)
}
function trabajo({dir,seed,f}){
 const file=join(dir,f+'.json'),cuota=cuotas[f]
 if(existsSync(file)){
  const previo=JSON.parse(readFileSync(file))
  if(previo.firma!==firma||previo.seed!==seed||previo.cuota!==cuota)throw Error('Campaña distinta. Selecciona un directorio nuevo.')
  if(previo.completo&&hash().update(readFileSync(join(dir,f+'.indices.gz'))).digest('hex')===previo.lista)return
 }
 const vistos=new Set(),traza=hash(),fallos=[]
 const x={f,seed,firma,cuota,completo:false,n:0,bien:0,omitidos:0,excepciones:0,errAlta:0,variantes:{},muestras:[]}
 if(f==='metaaprendizaje')x.comparacion={base:0,aprendida:0,consultas:0,metodos:{}}
 for(let i=0;x.n<cuota;i++){
  if(i>cuota*3)throw Error('Diversidad insuficiente.')
  let r
  try{r=caso73(f,i,seed,base)}catch(e){r={entrada:['excepción',i],tipo:'excepción',real:String(e),ok:false};x.excepciones++}
  const entrada=JSON.stringify(r.entrada)
  const k=hash().update(entrada).digest().readBigUInt64LE()
  if(vistos.has(k)){x.omitidos++;continue}
  vistos.add(k)
  traza.update(JSON.stringify([i,entrada,r.esperado,r.real])+'\n')
  x.n++
  const grupo=x.variantes[r.tipo]??={n:0,bien:0}
  grupo.n++
  if(r.ok){grupo.bien++;x.bien++}
  else{
   fallos.push(i)
   if(r.confianza>=.8)x.errAlta++
   if(x.muestras.length<8)x.muestras.push({i,...r})
  }
  if(x.comparacion&&r.metodo){
   const t=x.comparacion;t.consultas+=3;t.base+=r.alternativa;t.aprendida+=r.aciertos
   t.metodos[r.metodo]=(t.metodos[r.metodo]??0)+1
  }
  if(x.n%100000===0)guardar(file,x)
 }
 const datos=gzipSync(JSON.stringify(fallos))
 guardar(join(dir,f+'.indices.gz'),datos)
 x.lista=hash().update(datos).digest('hex')
 x.huella=traza.digest('hex')
 x.completo=true
 guardar(file,x)
 console.log(f,x.bien+'/'+x.n,'duplicados',x.omitidos,'excepciones',x.excepciones)
}
if(!isMainThread)trabajo(workerData)
else{
 if(!dir||!Number.isSafeInteger(+semilla)||panel&&!Object.hasOwn(cuotas,panel))throw Error('Uso: node Laboratorio73/profundizacion/campana.mjs carpeta [semilla [familia [índice]]]')
 if(indice!==undefined)console.log(JSON.stringify(caso73(panel,+indice,+semilla,base),null,2))
 else{
  mkdirSync(dir,{recursive:true})
  const familias=panel?[panel]:Object.keys(cuotas),cola=[...familias]
  async function ejecutar(){
   while(cola.length){
    const f=cola.shift()
    await new Promise((ok,fail)=>{
     const w=new Worker(new URL(import.meta.url),{workerData:{dir,seed:+semilla,f}})
     w.on('error',fail);w.on('exit',n=>n?fail(Error('Fallo '+f)):ok())
    })
   }
  }
  await Promise.all(Array.from({length:3},ejecutar))
  if(!panel){
   const bloques=familias.map(f=>JSON.parse(readFileSync(join(dir,f+'.json'))))
   const total=Object.fromEntries(['n','bien','omitidos','excepciones','errAlta'].map(k=>[k,bloques.reduce((a,b)=>a+b[k],0)]))
   guardar(join(dir,'resumen.json'),{total,semilla:+semilla,firma,bloques:bloques.map(({f,n,bien,huella,comparacion})=>({f,n,bien,huella,comparacion}))})
   console.log(JSON.stringify(total))
  }
 }
}
