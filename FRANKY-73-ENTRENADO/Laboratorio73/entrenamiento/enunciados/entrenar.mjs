import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {temas,exclusiones,contexto} from './corpus.mjs'
import {curso73} from '../../../codigo37/app/cursoEntrenado73.mjs'
import {leerEnunciado73} from '../../../codigo37/app/resolverEnunciado73.mjs'

const semilla=730917
let estado=semilla
const azar=n=>Math.floor(((estado=(Math.imul(estado,1664525)+1013904223)>>>0)/2**32)*n)
const tomar=xs=>xs[azar(xs.length)]
function barajar(xs){
 for(let i=xs.length-1;i>0;i--){const j=azar(i+1);[xs[i],xs[j]]=[xs[j],xs[i]]}
 return xs
}
const hash=createHash('sha256')
const modelo={version:'enunciados73-v2',temas:{},vocabulario:{},exclusiones}
const objetivos=new Map()
const redondear=n=>Number(n.toFixed(4))
const n=640
const todos=new Set()
for(const [id,{objetivos:preguntas,supuesto,campos,intercambiables}] of Object.entries(temas)){
 const {entradas,unidad}=curso73(id)
 if(entradas.length!==campos.length)throw Error(id)
 const cuentas=campos.map(()=>new Map())
 const frecuencias=new Map()
 for(let i=0;i<n;i++){
  const objetivo=tomar(preguntas)
  const frase=tomar(['Calcula ','Halla ','Dime ','Determina ','¿Cuál es ','¿'])+objetivo+'?'
  const orden=barajar(campos.map((_,j)=>j))
  const escala=tomar(['cm','mm','m','km'])
  const datos=orden.map(j=>{
   let parte=tomar(campos[j].ejemplos).replace('@',String(1+azar(199)))
   if(campos[j].unidad==='lado'){
    parte=parte.replace(/\b(?:mm|cm|metros|m)\b/,escala)
    if(!new RegExp('\\b'+escala+'\\b').test(parte))parte+=' '+escala
   }
   return parte
  })
  const hechos=datos.join(tomar([' y ',', ','; ','. ',' con ',' ']))
  const texto=azar(2)?hechos+'. '+frase:frase+' '+hechos
  if(todos.has(texto)){i--;continue}
  todos.add(texto)
  hash.update(JSON.stringify([id,texto,orden,objetivo])+'\n')
  const lectura=leerEnunciado73(texto)
  if(lectura.datos.length!==orden.length)throw Error(texto)
  for(const k of leerEnunciado73(objetivo).claves)frecuencias.set(k,(frecuencias.get(k)??0)+1)
  for(const [j,fragmento] of datos.entries()){
   const [d]=leerEnunciado73(fragmento).datos
   const cuenta=cuentas[orden[j]]
   for(const [k,p] of d.rasgos)cuenta.set(k,(cuenta.get(k)??0)+p)
  }
 }
 for(const [k,f] of frecuencias){
  if(!objetivos.has(k))objetivos.set(k,{})
  objetivos.get(k)[id]=f
 }
 // Contraste de cada término local con su aparición en los otros papeles.
 const indicios=cuentas.map((c,j)=>{
  const pesos={}
  for(const [k,f] of c){
   const rival=Math.max(...cuentas.map((r,l)=>l===j?0:r.get(k)??0))
   if(f>=8&&f>rival*1.4)pesos[k]=redondear((f-rival)/(f+6))
  }
  return pesos
 })
 modelo.temas[id]={entradas,unidad,contexto:contexto.filter(k=>frecuencias.has(k)),unidades:campos.map(c=>c.unidad),intercambiables,supuesto,indicios}
}
// Los objetivos se puntúan por frecuencia saturada y frecuencia inversa
// de clase. Los pares contiguos son más específicos que sus componentes.
for(const [k,f] of objetivos){
 const peso=(k.includes(' ')?1.35:1)/Math.sqrt(Object.keys(f).length)
 modelo.vocabulario[k]=Object.fromEntries(Object.entries(f).map(([id,v])=>[id,redondear(peso*v/(v+4))]))
}
const ruta=s=>new URL(s,import.meta.url)
const salida=ruta('../../../codigo37/app/datos/enunciados73.json')
writeFileSync(salida,JSON.stringify(modelo,null,1)+'\n')
const informe={semilla,porTema:n,temas:Object.keys(temas).length,distintos:todos.size,rasgosObjetivo:objetivos.size,
 shaCorpus:hash.digest('hex'),shaModelo:createHash('sha256').update(readFileSync(salida)).digest('hex')}
writeFileSync(ruta('../../../Pruebas73/entrenamiento/enunciados/ajuste.json'),JSON.stringify(informe,null,1)+'\n')
console.log(informe)
