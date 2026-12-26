// Desde la raíz de la edición descomprimida. Un proceso y un HOME por conversación.
// node Laboratorio68/contraste.mjs codigo37/app/reverse.mjs /tmp/resultado-reserva68.json
// node Laboratorio68/contraste.mjs ../FRANKY-67/codigo37/app/reverse.mjs /tmp/resultado-reserva67.json
// El archivo resultante contiene las respuestas sin calificar. La rúbrica se aplica después, manualmente.
import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [entrada='codigo37/app/reverse.mjs',destino]=process.argv.slice(2)
const contenido=readFileSync(new URL('../Pruebas68/reserva.json',import.meta.url))
assert.equal(createHash('sha256').update(contenido).digest('hex'),'7e49dd8b71de86c1f0386727110df94a88de48c8e99f98764e3141d8e713f677')
const banco=JSON.parse(contenido)
assert.equal(banco.length,40)
const salidas=await correr(entrada,banco.map(c=>c.turnos),{lote:1,paralelo:3})
const resultado=banco.map((c,i)=>{
 const respuestas=salidas[i]
 assert.equal(respuestas.length,c.turnos.length)
 assert.ok(respuestas.every(s=>typeof s==='string'))
 return {...c,respuestas}
})
const registro=JSON.stringify(resultado,null,2)+'\n'
if(destino)writeFileSync(destino,registro,{flag:'wx',mode:0o600})
else process.stdout.write(registro)
