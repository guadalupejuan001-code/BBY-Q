// Ejecutar desde cualquier directorio con Node 18+. El desarrollo se lee
// y mide aparte en comprobar.mjs. No interviene en este ajuste.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {azar30} from '../../../codigo37/app/ejercicios30.mjs'
import {rasgos24,vector24} from '../../../codigo37/app/modelo24.mjs'
import {puntosActos73,probabilidades73} from '../../../codigo37/app/actosCharla73.mjs'
import {leer} from './corpus.mjs'

const datos=leer('entrenamiento')
const clases=[...new Set(['otro',...datos.map(d=>d.tipo)])]
const semilla=732401,epocas=16,margen=.65,paso=.18,pliegues=5
function barajar(lista,r){
 for(let i=lista.length-1;i>0;i--){
  const j=r(i+1)
  ;[lista[i],lista[j]]=[lista[j],lista[i]]
 }
}

// Perceptrón multiclase con el mismo criterio de actualización que
// entrenar63. Se usan los vectores normalizados y el formato del modelo24
// porque las siete salidas e índices de modelo63 están fijos en su módulo.
function ajustar(xs){
 const indice=Object.create(null)
 let n=0
 for(const {q,antes} of xs)for(const k of rasgos24(q,antes).keys())indice[k]??=n++
 const filas=xs.map(({q,antes,tipo})=>({v:vector24(q,antes,indice).v,y:clases.indexOf(tipo)}))
 const r=azar30(semilla),k=clases.length
 const w=new Float64Array(n*k),media=new Float64Array(n*k),s=new Float64Array(k)
 const ajustes=[]
 for(let e=0;e<epocas;e++){
  let cambios=0
  barajar(filas,r)
  for(const {v,y} of filas){
   s.fill(0)
   for(const [i,x] of v)for(let j=0;j<k;j++)s[j]+=x*w[i*k+j]
   let rival=y===0?1:0
   for(let j=0;j<k;j++)if(j!==y&&s[j]>s[rival])rival=j
   if(s[y]-s[rival]>=margen)continue
   for(const [i,x] of v){
    w[i*k+y]+=paso*x
    w[i*k+rival]-=paso*x
   }
   cambios++
  }
  ajustes.push(cambios)
  // Promediar al cierre de cada época amortigua el efecto del orden.
  for(let i=0;i<media.length;i++)media[i]+=w[i]
 }
 const pesos=Array.from({length:n},(_,i)=>{
  const pares=[]
  for(let j=0;j<k;j++){
   const p=Math.round(media[i*k+j]*10000/epocas)
   if(p)pares.push([j,p])
  }
  return pares
 })
 return {clases,indice,pesos,ajustes}
}

// Cada turno aporta una observación al calibrador. En cada pliegue se
// reconstruyen tanto el índice como los pesos sin observar esos turnos.
const r=azar30(semilla+1)
for(const tipo of clases){
 const grupo=datos.filter(d=>d.tipo===tipo)
 barajar(grupo,r)
 grupo.forEach((d,i)=>d.pliegue=i%pliegues)
}
const pred=[]
for(let i=0;i<pliegues;i++){
 const b=ajustar(datos.filter(d=>d.pliegue!==i))
 for(const {q,antes,tipo,pliegue} of datos){
  if(pliegue!==i)continue
  const {acto,m,cobertura}=puntosActos73(q,antes,b)
  pred.push({m,cobertura,y:clases.indexOf(tipo),ok:tipo===(cobertura?acto:'otro')})
 }
}
let minima=Infinity,calibracion
for(const potencia of [.05,.1,.15,.2,.25,.3,.4,.5,.65,.8,1]){
 for(let escala=3;escala<=13;escala+=.25){
  let suma=0
  for(const {m,cobertura,y} of pred){
   const factor=escala*cobertura**potencia
   let z=0
   for(let j=0;j<m.length;j++)z+=Math.exp((m[j]-m[y])*factor)
   suma+=Math.log(z)
  }
  if(suma<minima){
   minima=suma
   calibracion={escala,potencia}
  }
 }
}
const pr=pred.map(({m,cobertura,y,ok})=>{
 const p=probabilidades73(m,cobertura,calibracion)
 return {confianza:Math.max(...p),ok}
})
const cruzada=[0,.5,.7,.85].map(umbral=>{
 const con=pr.filter(o=>o.confianza>=umbral)
 return {umbral,n:con.length,aciertos:con.filter(o=>o.ok).length}
})
const corpus=createHash('sha256').update(readFileSync(new URL('entrenamiento.txt',import.meta.url))).digest('hex')
const b=ajustar(datos)
const modelo={version:1,base:'modelo24',corpus,semilla,epocas,margen,paso,pliegues,
 ejemplos:datos.length,cruzada,calibracion,...b}
const json=JSON.stringify(modelo)+'\n'
if(Buffer.byteLength(json)>1800000)throw Error('Pesos demasiado grandes para la entrega móvil')
const destino=new URL('../../../codigo37/app/pesosCharla73.json',import.meta.url)
if(process.argv.includes('--verificar')){
 if(readFileSync(destino,'utf8')!==json)throw Error('Los pesos no se reproducen')
 console.log('Pesos reproducidos byte por byte')
}else writeFileSync(destino,json)
console.log({ejemplos:datos.length,cruzada,rasgos:b.pesos.length,
 ajustes:b.ajustes,calibracion,bytes:Buffer.byteLength(json)})
