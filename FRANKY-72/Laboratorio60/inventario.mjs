// Acceso al catálogo por identificador. Verifica identidad y título, nunca dominio.
import {correr} from './lotes.mjs'
import {listado60,inventario60} from '../codigo37/app/rutas60.mjs'
import {normal59} from '../codigo37/app/indice59.mjs'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const entrada=process.argv[2]||'codigo37/app/reverse.mjs'
const etiquetas=listado60()
const grupos=etiquetas.map(f=>['¿Qué hace la habilidad '+f.id+'?'])
const salidas=await correr(entrada,grupos,{lote:72,paralelo:3})
const cifras={}
let ok=0
for(const [j,z] of etiquetas.entries()){
 const r=salidas[j][0]
 const k=z.tipo==='especialidad'?'especialidades':z.id.startsWith('IR-')?'inversa':'generales'
 const m=cifras[k]??={etiquetas:0,identificadas:0}
 m.etiquetas++
 z.recuperada=normal59(r).includes(normal59(z.titulo))&&(' '+normal59(r)+' ').includes(' '+normal59(z.id)+' ')
 if(z.recuperada){m.identificadas++;ok++}
 z.salidaSHA256=createHash('sha256').update(r).digest('hex')
}
const resumen={identificadas:ok,total:etiquetas.length,cifras}
console.error(JSON.stringify(resumen))
console.log(JSON.stringify({motor:createHash('sha256').update(readFileSync(entrada)).digest('hex'),inventario:inventario60(),resumen,etiquetas},null,1))
