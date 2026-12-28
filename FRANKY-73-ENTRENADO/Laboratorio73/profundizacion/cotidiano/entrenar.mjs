import {createHash} from 'node:crypto'
import {writeFileSync} from 'node:fs'
import {corpus,preparar} from './corpus.mjs'
import {proponerCotidiano73,resolverCotidiano73} from '../../../codigo37/app/lectorCotidiano73.mjs'
const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const generar=(n,s)=>[...new Map([...corpus(n,s)].map(x=>[JSON.stringify(x),x])).values()]
const ajuste=generar(220,730161),vistas=new Set(ajuste.map(x=>JSON.stringify(x)))
const control=generar(60,821404).filter(x=>!vistas.has(JSON.stringify(x)))
const proponer=x=>proponerCotidiano73(x.pregunta,preparar(x),x.previa)
const ids=new Map(),muestras=[]
function indice(k){if(!ids.has(k))ids.set(k,ids.size);return ids.get(k)}
let sinPropuesta=0
for(const x of ajuste){
 const cs=proponer(x)?.lista??[]
 if(x.valor&&!cs.some(c=>c.valor===x.valor))sinPropuesta++
 for(const c of cs)muestras.push([c.rasgos.map(indice),Number(x.valor===c.valor&&c.esValida)])
}
const w=new Float64Array(ids.size)
let semilla=54175
for(let epoca=0;epoca<22;epoca++){
 const tasa=.11/(1+epoca*.25)
 for(let i=muestras.length-1;i>0;i--){
  const j=((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)%(i+1))
  ;[muestras[i],muestras[j]]=[muestras[j],muestras[i]]
 }
 for(const [rasgos,y] of muestras){
  let s=0
  for(const k of rasgos)s+=w[k]
  const error=y-1/(1+Math.exp(-s))
  for(const k of rasgos)w[k]+=tasa*(error-0.000025*w[k])
 }
}
const pesos=Object.fromEntries(Array.from(ids,([k,i])=>[k,Number(w[i].toFixed(7))]))
const validacion=control.map(x=>[x,proponer(x)])
function medir(m){
 let bien=0,mal=0,rechazo=0,omision=0
 for(const [x,p] of validacion){
  const v=resolverCotidiano73(p,m)?.valor??null
  if(v===null)x.valor===null?rechazo++:omision++
  else v===x.valor?bien++:mal++
 }
 return {bien,mal,rechazo,omision,utilidad:bien-4*mal}
}
let mejor
for(const umbral of [1,.25,0,-.5,1.5,2,3])for(const margen of [2,1,3]){
 const m={pesos,umbral,margen,firme:Math.max(1,umbral)+.5},r=medir(m)
 if(!mejor||r.utilidad>mejor.r.utilidad)mejor={m,r}
}
const modelo={version:1,corpus:huella(ajuste),...mejor.m}
const informe={modelo:huella(modelo),corpus:modelo.corpus,ajuste:ajuste.length,negativos:ajuste.filter(x=>!x.valor).length,
 sinPropuesta,fragmentos:muestras.length,positivos:muestras.filter(x=>x[1]).length,rasgos:ids.size,
 desarrollo:{huella:huella(control),n:control.length,...mejor.r},sinPesos:medir({...modelo,pesos:Object.fromEntries(Object.keys(pesos).map(k=>[k,0])),umbral:0})}
const guardar=(p,x)=>writeFileSync(new URL(p,import.meta.url),JSON.stringify(x,null,2)+'\n')
guardar('../../../codigo37/app/datos/cotidiano73.json',modelo)
guardar('../../../Pruebas73/profundizacion/cotidiano/ajuste.json',informe)
console.log(informe)
