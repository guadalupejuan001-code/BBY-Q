import {correr} from '../../../Laboratorio60/lotes.mjs'
import {fileURLToPath} from 'node:url'
import {writeFileSync} from 'node:fs'
import {casos} from './guiones.mjs'
import {evaluar} from './oraculo.mjs'
const [version,ruta]=process.argv.slice(2)
if(!['A','B'].includes(version)||version==='A'&&!ruta)throw Error('Versión o ruta')
const motor=ruta??fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url))
const matriz=await correr(motor,casos.map(c=>[...c.turnos,'/evidencia72']),{lote:36,paralelo:1})
if(matriz.length!==casos.length)throw Error('Número de historias')
const filas=casos.map((c,i)=>{
 const {id,turnos,tipo,nombre}=c, row=matriz[i], respuesta=row[turnos.length-1], extra=row.at(-1)
 if(row.length!==turnos.length+1||typeof respuesta!=='string')throw Error(id+' longitud '+row.length)
 let dato
 try{dato=JSON.parse(extra)}catch{}
 const valido=dato?.valor!=null&&typeof dato.texto==='string'&&dato.texto.trim()===respuesta.trim()
 const motivo=evaluar(c,respuesta)
 return {id,turnos,respuesta,acierto:motivo==='bien',confianza:valido?dato.confianza??null:null,confianzaOriginal:valido?dato.confianzaOriginal??null:null,nombre,tipo,motivo,evidencia:extra}
})
writeFileSync(version+'.json',JSON.stringify(filas,null,2)+'\n',{flag:'wx'})
