import {readFileSync,writeFileSync} from 'node:fs'
import historias from './historias.mjs'
import {juzgar,correcto} from './juez.mjs'
function leer(v){
 const datos=JSON.parse(readFileSync(v+'.json'))
 if(datos.length!==historias.length||datos.some((d,i)=>d.id!==historias[i].id||d.acierto!==correcto(juzgar(historias[i],d.respuesta))))throw Error('desajuste')
 return datos
}
function contar(datos){
 const preguntas=datos.filter(x=>x.esperado!==null), controles=datos.filter(x=>x.esperado===null)
 const familias=Array.from(new Set(datos.map(d=>d.clave))).map(c=>datos.filter(d=>d.clave===c))
 const bien=a=>a.filter(d=>d.acierto).length
 const pares=familias.filter(f=>f[0].acierto&&f[1].acierto)
 return {preguntas:preguntas.length,aciertos:bien(preguntas),errores:preguntas.length-bien(preguntas),controles:controles.length,controlesCorrectos:bien(controles),erroresControl:controles.length-bien(controles),familias:familias.length,pares:pares.length,trios:pares.filter(f=>f[2].acierto).length,aciertosTotales:bien(datos),erroresTotales:datos.length-bien(datos),conConfianza:datos.filter(d=>d.confianza!==null).length}
}
function resumen(datos){
 return {...contar(datos),porProfundidad:Object.fromEntries([2,3,4,5].map(p=>[p,contar(datos.filter(x=>x.profundidad===p))]))}
}
const a=leer('A'),b=leer('B')
const comparacion={A:resumen(a),B:resumen(b),mejoras:b.filter((d,i)=>d.acierto&&!a[i].acierto).map(d=>d.id),retrocesos:a.filter((d,i)=>d.acierto&&!b[i].acierto).map(d=>d.id)}
writeFileSync('comparacion.json',JSON.stringify(comparacion,null,2)+'\n')
console.log(JSON.stringify(comparacion))
