// Comprobación de desarrollo. No modifica los pesos y no es una prueba ciega.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'
import {performance} from 'node:perf_hooks'
import {leer} from './corpus.mjs'
import {acto73,puntosActos73} from '../../../codigo37/app/actosCharla73.mjs'

const ruta=p=>new URL(p,import.meta.url)
const huella=p=>createHash('sha256').update(readFileSync(ruta(p))).digest('hex')
const pesos='../../../codigo37/app/pesosCharla73.json'
const bytes=readFileSync(ruta(pesos))
const modelo=JSON.parse(bytes)
const ajuste=leer('entrenamiento'),desarrollo=leer('desarrollo')
const vistas=new Set(ajuste.map(d=>d.clave))
assert.equal(huella('entrenamiento.txt'),modelo.corpus,'Reentrenar tras modificar el corpus')
assert.equal(modelo.ejemplos,ajuste.length)
assert.equal(modelo.clases[0],'otro')
assert(bytes.length<1800000)
for(const x of desarrollo)assert(!vistas.has(x.clave),'Solapamiento con ajuste')
const pred=desarrollo.map(({q,tipo:real,antes})=>{
 const r=acto73(q,antes)
 const {acto,cobertura}=puntosActos73(q,antes,modelo)
 const orden=[{tipo:r.tipo,confianza:r.confianza},...r.alternativas]
 assert.equal(r.tipo,cobertura?acto:'otro')
 assert.deepEqual(new Set(orden.map(a=>a.tipo)),new Set(modelo.clases))
 assert(orden.every((a,i)=>a.confianza>=0&&a.confianza<=1&&(!i||a.confianza<=orden[i-1].confianza)))
 assert(Math.abs(orden.reduce((s,a)=>s+a.confianza,0)-1)<1e-9)
 return {q,antes,real,tipo:r.tipo,ok:r.tipo===real,confianza:r.confianza,
  perdida:-Math.log(orden.find(a=>a.tipo===real).confianza)}
})
for(const q of ['','???','\u0000','x'.repeat(10000)]){
 const r=acto73(q,'tarea')
 assert.equal(r.tipo,'otro')
 assert(Math.abs(r.confianza-1/modelo.clases.length)<1e-9)
}
const contar=(xs,f)=>xs.filter(f).length
const red=x=>Number(x.toFixed(5))
const porClase={}
let macro=0
for(const c of modelo.clases){
 const n=contar(pred,x=>x.real===c)
 const asignados=contar(pred,x=>x.tipo===c)
 const aciertos=contar(pred,x=>x.real===c&&x.ok)
 const f1=2*aciertos/(n+asignados)
 macro+=f1/modelo.clases.length
 porClase[c]={ajuste:contar(ajuste,x=>x.tipo===c),n,asignados,aciertos,f1:red(f1)}
}
const resumen=xs=>({n:xs.length,aciertos:contar(xs,x=>x.ok),exactitud:red(contar(xs,x=>x.ok)/xs.length),
 confianzaMedia:red(xs.reduce((a,x)=>a+x.confianza,0)/xs.length)})
const informe={
 uso:'Desarrollo propio, sin prueba externa ni conversación humana observada.',
 modelo:{base:modelo.base,huella:huella(pesos),bytes:bytes.length,rasgos:modelo.pesos.length,
  calibracion:modelo.calibracion,ajuste:modelo.ejemplos,huellaAjuste:modelo.corpus,
  pliegues:modelo.pliegues,cruzada:modelo.cruzada},
 desarrollo:{huella:huella('desarrollo.txt'),...resumen(pred),f1Macro:red(macro),
  perdidaLogaritmica:red(pred.reduce((a,x)=>a+x.perdida,0)/pred.length),
  conPrevio:resumen(pred.filter(x=>x.antes!=='inicio')),
  sinPrevio:resumen(pred.filter(x=>x.antes==='inicio')),
  porUmbral:[.5,.7,.85].map(umbral=>({umbral,...resumen(pred.filter(x=>x.confianza>=umbral))})),
  porClase,errores:pred.filter(x=>!x.ok).map(({q,antes,real,tipo,confianza})=>({q,antes,real,tipo,confianza:red(confianza)}))}
}
writeFileSync(ruta('../../../Pruebas73/charla/actos/desarrollo.json'),JSON.stringify(informe,null,2)+'\n')
console.log(JSON.stringify(informe,null,2))
if(process.argv.includes('--tiempo')){
 const muestras=[]
 for(let i=0;i<20;i++)for(const {q,antes} of desarrollo){
  const t=performance.now()
  acto73(q,antes)
  muestras.push(performance.now()-t)
 }
 muestras.sort((a,b)=>a-b)
 console.log({node:process.version,arquitectura:process.arch,n:muestras.length,
  mediana_ms:muestras[Math.floor(muestras.length*.5)],p95_ms:muestras[Math.floor(muestras.length*.95)]})
}
