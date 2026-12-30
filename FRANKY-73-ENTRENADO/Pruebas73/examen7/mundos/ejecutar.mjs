import {correr} from '../../../Laboratorio60/lotes.mjs'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import historias from './historias.mjs'
import {juzgar,correcto} from './juez.mjs'
const [version,rutaArg]=process.argv.slice(2)
if(!['A','B'].includes(version))throw Error('version')
const ruta=rutaArg||fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const turnos=historias.map(f=>[...f.turnos,'/evidencia72'])
const respuestas=await correr(ruta,turnos,{lote:32,paralelo:1})
if(respuestas.length!==historias.length)throw Error('historias')
const salida=historias.map((f,i)=>{
 const fila=respuestas[i]
 if(fila.length!==turnos[i].length)throw Error('turnos en '+f.id)
 const respuesta=fila.at(-2),motivo=juzgar(f,respuesta)
 let evidencia
 try{evidencia=JSON.parse(fila.at(-1))}catch{}
 const coincide=evidencia?.valor!=null&&evidencia?.texto?.trim()===respuesta.trim()
 return {...f,turnos:turnos[i],respuesta,acierto:correcto(motivo),motivo,confianza:coincide?evidencia.confianza??null:null,confianzaOriginal:coincide?evidencia.confianzaOriginal??null:null}
})
writeFileSync(version+'.json',JSON.stringify(salida,null,2)+'\n')
