// Composición de dos asociaciones de cantidades con reglas de clase externas.
// El oráculo únicamente calcula los productos de los factores elegidos al azar.
import {correr} from './lotes.mjs'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const motor=process.argv[3]||'codigo37/app/reverse.mjs'
const semilla=Number(process.argv[2]||608975)
let x=semilla
const azar=n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor((x/4294967296)*n)}
const palabras=['saru','lemo','tobo','lira','mapa','tuki','reno','vima','lape','tela','leno','vara']
const sufijos=['lo','no','po','to','mo','co','fo','vo','zo','bo']
const nombre=()=>palabras[azar(palabras.length)]+sufijos[azar(sufijos.length)]
const muestras=[]
for(let k=0;k<36;k++){
 const todos=new Set()
 while(todos.size<5)todos.add(nombre())
 const [a,b,c,d,e]=todos
 const r=2+azar(9),t=2+azar(11),n=2+azar(8),u=n+1+azar(6),y=t+1+azar(5)
 const clases=['Todos los '+a+'s son '+b+'s.']
 if(k%2)clases.push('Todos los '+b+'s son '+e+'s.')
 const lecciones=['Cada '+(k%2?e:b)+' tiene '+r+' '+c+'s.','Cada '+c+' contiene '+t+' '+d+'s.']
 const consulta='¿Cuántos '+d+'s hay en '+n+' '+a+'s?'
 const orden=k%3?clases.concat(lecciones):lecciones.concat(clases)
 const turnos=[...orden,consulta,k%3===1?'¿Y en '+u+' '+a+'s?':'¿Y en '+u+'?',
  'Corrijo, cada '+c+' contiene '+y+' '+d+'s.',consulta,'Si vendo 2 '+d+'s, ¿cuántos me quedan?']
 const control=[...lecciones,consulta]
 muestras.push({id:'G'+(k+1),a,b,c,d,n,u,r,t,y,clases:clases.length,turnos,control,objetivos:[n*r*t,u*r*t,n*r*y,n*r*y-2]})
}
const huella=createHash('sha256').update(JSON.stringify(muestras)).digest('hex')
const todas=await correr(motor,muestras.flatMap(c=>[c.control,c.turnos]),{lote:12,paralelo:2})
const resumen={casos:muestras.length,completos:0,inicial:0,seguimiento:0,correccion:0,resta:0,aciertosControl:0,total:4*muestras.length}
for(const [j,c] of muestras.entries()){
 c.sinClase=todas[j*2];c.respuestas=todas[j*2+1]
 const numero=s=>{const m=s.match(new RegExp('^(?:Quedan )?(\\d+) '+c.d+'s\\b','iu'));return m?+m[1]:null}
 c.valores=[-5,-4,-2,-1].map(k=>numero(c.respuestas.at(k)))
 c.aciertos=c.valores.map((z,i)=>z===c.objetivos[i])
 resumen.completos+=Number(c.aciertos.every(Boolean))
 for(const [k,f] of ['inicial','seguimiento','correccion','resta'].entries())resumen[f]+=Number(c.aciertos[k])
 resumen.aciertosControl+=Number(numero(c.sinClase.at(-1))===c.objetivos[0])
}
console.error(resumen)
console.log(JSON.stringify({motor:createHash('sha256').update(readFileSync(motor)).digest('hex'),semilla,huella,resumen,casos:muestras},null,1))
