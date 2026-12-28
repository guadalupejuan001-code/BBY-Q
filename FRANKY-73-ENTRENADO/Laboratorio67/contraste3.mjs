// Desde la raíz de la edición descomprimida. Un proceso y un HOME por conversación.
// node Laboratorio67/contraste3.mjs codigo37/app/reverse.mjs /tmp/reserva3-67.json
// node Laboratorio67/contraste3.mjs ../FRANKY-66/codigo37/app/reverse.mjs /tmp/reserva3-66.json
// El archivo resultante contiene las respuestas sin calificar. La rúbrica se aplica después, manualmente.
import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [entrada='codigo37/app/reverse.mjs',destino]=process.argv.slice(2)
const contenido=readFileSync(new URL('../Pruebas67/reserva3.json',import.meta.url))
assert.equal(createHash('sha256').update(contenido).digest('hex'),'d9feb058892ad67fdc06eb3f9a31c5dadf53550c88f45636de0fa37a98c9caa4')
const banco=JSON.parse(contenido)
assert.equal(banco.length,30)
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
