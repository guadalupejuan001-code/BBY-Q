// Una URL pública y perfiles temporales. Ninguna sesión del usuario, cookie o contenido personal.
import {crearTrabajo61} from '../codigo37/app/trabajo61.mjs'
import {solicitarLab61} from './transporte-lab.mjs'
import {mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import assert from 'node:assert/strict'
import {huella61} from '../codigo37/app/metodo61.mjs'
const raiz=mkdtempSync(join(tmpdir(),'portada61-'))
const datos={nota:'La consulta directa y la prueba con proxy están separadas. El adaptador de laboratorio no se instala. Sin consultas públicas de Google.',directa:[],laboratorio:[]}
async function ciclo(canal,transporte){
 const p={},x=crearTrabajo61({raiz,solicitar:transporte})
 const pregunta=async q=>{
   const respuesta=await x.turno(q,{perfil:p})
   assert.equal(typeof respuesta,'string')
   // Solo publicar el estado y los recibos. No redistribuir el documento.
   const observacion = q.startsWith('Abre ')?respuesta.split('«')[0]:q.includes('enlaces')?'Enlaces enumerados · '+respuesta.split('\n').filter(s=>/^\d+\./.test(s)).length:q.startsWith('Busca')?'Coincidencia de texto · '+/Hallé/.test(respuesta):respuesta
   datos[canal].push({q,respuesta:observacion})
   return respuesta
 }
 const resultado=await pregunta('Abre https://chatgpt.com/')
 if(resultado.startsWith('No completé')){await pregunta('¿Qué falló?');return false}
 await pregunta('¿Qué enlaces hay?')
 await pregunta('¿Cómo lo sabes?')
 await pregunta('Descarga la página como '+canal+'.txt')
 await pregunta('¿Dónde la guardaste?')

 const b=readFileSync(join(raiz,'mesa',canal+'.txt'))
 assert(datos[canal].at(-1).respuesta.includes(huella61(b)))
 const recorte=await pregunta('Busca aquí ChatGPT')
 assert.match(recorte,/ChatGPT/i)
 return true
}
try{
 datos.directaOK=await ciclo('directa')
 datos.proxyOK=await ciclo('laboratorio',solicitarLab61)
 writeFileSync(process.argv[2]||'Pruebas61/publica.json',JSON.stringify(datos,null,2)+'\n')
 console.log(datos.directa[0].respuesta.slice(0,200),datos.laboratorio[0].respuesta.slice(0,200),datos.proxyOK)
}finally{rmSync(raiz,{recursive:true,force:true})}
