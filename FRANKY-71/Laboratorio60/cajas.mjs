// Muestreo reproducible. Las respuestas y el nombre del método de origen se
// quedan en el evaluador. Dos listas finales son ajenas al ajuste por tarea.
import {paginas60} from '../codigo37/app/entrenamiento38.mjs'
import {computar29,rasgos29} from '../codigo37/app/formula29.mjs'
import {computar40} from '../codigo37/app/lenguaje40.mjs'
import {buscarBanco40} from '../codigo37/app/banco40.mjs'
import {correr} from './lotes.mjs'
import {createHash} from 'node:crypto'
const semilla=Number(process.argv[2]||602387)
const entrada=process.argv[3]||'codigo37/app/reverse.mjs'
let x=semilla
function azar(n){x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}
const nombres=['luma','canta','turba','timo','mara','nife','bello','virtu','denio','kinta','dorna','lluvia']
const muestra=[],ids=new Set()
function unicas(max,k){
 const s=new Set()
 while(s.size<k)s.add(azar(max))
 return s
}
function caso(fuente,id,calcular,prefijo=[]){
 const datos=[],salidas=new Set(),vistas=new Set()
 for(let j=0;datos.length<14&&j<160;j++){
  const a=Array.from({length:1+azar(8)},()=>azar(23)-10)
  if(vistas.has(JSON.stringify(a)))continue
  const y=calcular(a)
  if(!Number.isSafeInteger(y)||Math.abs(y)>1000000)continue
  vistas.add(JSON.stringify(a))
  if(datos.length===12&&salidas.size<2)break
  datos.push([a,y]);salidas.add(y)
 }
 if(datos.length!==14||ids.has(id))return
 ids.add(id)
 const pares=datos.slice(0,12).map(([a,y])=>JSON.stringify(a)+'→'+y)
 const prueba='Una caja devuelve '+pares.join(', ')+'. ¿Qué predices para '+JSON.stringify(datos[12][0])+'?'
 const otra='¿Y con '+JSON.stringify(datos[13][0])+'?'
 const turnos=[...prefijo,prueba,otra]
 if(prueba.length>900)throw Error('Caso demasiado largo')
 muestra.push({fuente,id,turnos,objetivos:datos.slice(12).map(t=>t[1])})
}
const sorteados=unicas(317976,36)
let j=0
for(const pagina of paginas60())for(const f of pagina){
 if(sorteados.has(j++)&&muestra.length<32)caso('banco38',f.id,z=>computar29(f.a,z))
}
for(const k of unicas(3868,24)){
 const id='B'+(k+1),a=buscarBanco40(id)
 caso('banco40',id,z=>computar40(a,z))
}
for(let k=0;k<24;k++){
 const nombre=nombres[k%nombres.length],m=73+azar(33),b=21+azar(36),f=v=>m*v+b
 const p=['Aprende la regla '+nombre+': 1→'+f(1)+', 2→'+f(2)+', 3→'+f(3),'Para 4 da '+f(4),'Para 5 da '+f(5)]
 caso('transferencia','rasgo-'+k,z=>f(rasgos29(z)[k]),p)
}
for(const c of muestra.filter(c=>c.fuente==='transferencia'))muestra.push({...c,id:'sin-'+c.id,turnos:c.turnos.slice(-2),fuente:'sinLeccion'})
const huella=createHash('sha256').update(JSON.stringify(muestra)).digest('hex')
const salidas=await correr(entrada,muestra.map(c=>c.turnos),{lote:4,paralelo:2})
const resumen={}
for(const [k,c] of muestra.entries()){
 c.respuestas=salidas[k]
 const valores=c.respuestas.slice(-2).map(s=>s.match(/^Predicción para \[.*?\] · (-?\d+)\./)?.[1]??null)
 c.valores=valores.map(v=>v===null?null:Number(v))
 c.correctas=c.valores.filter((v,j)=>v===c.objetivos[j]).length
 c.abstenciones=c.valores.filter(v=>v===null).length
 c.enlaza=c.respuestas.at(-1).includes('tu regla')
 const t=resumen[c.fuente]??={tareas:0,dobles:0,predicciones:0,correctas:0,errores:0,abstenciones:0,enlaza:0}
 t.tareas++;t.dobles+=Number(c.correctas===2);t.predicciones+=2
 t.correctas+=c.correctas;t.abstenciones+=c.abstenciones;t.errores+=2-c.abstenciones-c.correctas;t.enlaza+=Number(c.enlaza)
}
console.error(resumen)
console.log(JSON.stringify({semilla,huella,resumen,casos:muestra},null,1))
