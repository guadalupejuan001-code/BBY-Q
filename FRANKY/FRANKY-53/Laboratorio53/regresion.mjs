import {planes53} from '../codigo37/app/planes53.mjs'
import {createHash} from 'node:crypto'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const baterias={}
for(const nombre of ['reserva','segunda','tercera']){
 const url=new URL('./'+nombre+'.mjs',import.meta.url)
 const {evaluarPlanes}=await import(url)
 const r=evaluarPlanes(planes53)
 assert.equal(r.planes.errores,0)
 assert.equal(r.planes.correctos,r.planes.total)
 assert.equal(r.ajenos.correctos,r.ajenos.total)
 baterias[nombre]={huella:createHash('sha256').update(await readFile(url)).digest('hex'),...r}
}
console.log(JSON.stringify(baterias,null,2))
