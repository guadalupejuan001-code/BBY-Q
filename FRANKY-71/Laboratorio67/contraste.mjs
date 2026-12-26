// Desde la raíz de la edición descomprimida. Un proceso y un HOME por conversación.
// node Laboratorio67/contraste.mjs codigo37/app/reverse.mjs /tmp/respuestas67.json
// node Laboratorio67/contraste.mjs ../FRANKY-66/codigo37/app/reverse.mjs /tmp/respuestas66.json
// El archivo resultante contiene las respuestas sin calificar. La rúbrica se aplica después, manualmente.
import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
const [entrada='codigo37/app/reverse.mjs',destino]=process.argv.slice(2)
const contenido=readFileSync(new URL('../Pruebas67/sellado.json',import.meta.url))
assert.equal(createHash('sha256').update(contenido).digest('hex'),'3bf63764913018297f4e198018fba560da33336a05823ae8d160a91fda638bd8')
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
