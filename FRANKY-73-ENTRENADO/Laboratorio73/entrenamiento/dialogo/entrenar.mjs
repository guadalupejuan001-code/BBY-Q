// Entrenamiento reproducible de regresión logística multinomial. Los pesos
// se generan desde cero y se publica la época con menor pérdida de desarrollo.
import {writeFileSync,mkdirSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {corpus} from './corpus.mjs'
import {etiquetas,rasgos,softmax,etiquetar} from '../../../codigo37/app/modeloDialogo73.mjs'

const dir=new URL('../../../Pruebas73/entrenamiento/dialogo/',import.meta.url)
const destino=new URL('../../../codigo37/app/datos/dialogoEntrenado73.json',import.meta.url)
const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const semilla=731993,epocas=12,tasa=.14
let estado=semilla
function mezclar(a){
 for(let i=a.length-1;i>0;i--){
  estado=(Math.imul(1664525,estado)+1013904223)>>>0
  const j=estado%(i+1)
  ;[a[i],a[j]]=[a[j],a[i]]
 }
}
const ajuste=corpus('ajuste'),desarrollo=corpus('desarrollo')
const id=f=>f.pregunta+' '+f.xs.map(t=>t.k).join(' ')
const vistas=new Set(ajuste.map(id))
if(desarrollo.some(f=>vistas.has(id(f))))throw Error('Repetición entre ajuste y desarrollo')
const pesos=new Map()
const vector=()=>new Float64Array(etiquetas.length)
function datos(a,crear=false){
 return a.flatMap(f=>rasgos(f.xs,f.pregunta).map((fs,i)=>{
  const w=[]
  for(const k of fs){
   if(crear&&!pesos.has(k))pesos.set(k,{valor:vector(),acum:vector()})
   if(pesos.has(k))w.push(pesos.get(k))
  }
  return {w,y:etiquetas.indexOf(f.ys[i])}
 }))
}
const entrenar=datos(ajuste,true),control=datos(desarrollo)
function recorrer(a,actualizar){
 let errores=0,perdida=0
 const p=vector()
 for(const {w,y} of a){
  p.fill(0)
  for(const {valor} of w)for(let j=0;j<p.length;j++)p[j]+=valor[j]
  softmax(p)
  if(p[y]!==Math.max(...p))errores++
  perdida-=Math.log(p[y])
  if(actualizar){
   p[y]-=1
   for(const {valor,acum} of w)for(let j=0;j<p.length;j++){
    acum[j]+=p[j]**2
    valor[j]-=tasa*p[j]/Math.sqrt(.01+acum[j])
   }
  }
 }
 return {errores,perdida:+(perdida/a.length).toFixed(8)}
}
const curva=[]
let modelo,mejor=Infinity
for(let i=1;i<=epocas;i++){
 mezclar(entrenar)
 const a=recorrer(entrenar,true),d=recorrer(control,false)
 curva.push({epoca:i,ajuste:a,desarrollo:d})
 if(d.perdida<mejor){
  mejor=d.perdida
  modelo={version:1,etiquetas,semilla,epoca:i,corpus:huella(ajuste),pesos:Object.fromEntries(
    [...pesos].map(([k,{valor}])=>[k,[...valor].map(x=>+x.toFixed(5))]))}
 }
}
const resumen=(a,t)=>({frases:a.length,tokens:t.length,sha256:huella(a)})
const desarrolloCompleto=desarrollo.filter(f=>etiquetar(modelo,f.xs,f.pregunta).datos.every((t,i)=>t.papel===f.ys[i])).length
const informe={semilla,tasa,ajuste:resumen(ajuste,entrenar),desarrollo:resumen(desarrollo,control),
 curva,seleccion:modelo.epoca,desarrolloCompleto,caracteristicas:pesos.size,modelo:huella(modelo)}
mkdirSync(dir,{recursive:true})
writeFileSync(destino,JSON.stringify(modelo)+'\n')
writeFileSync(new URL('ajuste.json',dir),JSON.stringify(informe,null,2)+'\n')
console.log(JSON.stringify(informe))
