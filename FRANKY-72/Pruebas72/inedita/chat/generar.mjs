import panel from './panel.mjs'
import { writeFileSync } from 'node:fs'
import { evaluar } from './evaluar.mjs'
import assert from 'node:assert/strict'
for (const [i,h] of panel.entries()) {
 const gemela=panel[i^1]
 assert.equal(h.turnos.at(-1),gemela.turnos.at(-1))
 assert.equal(h.turnos.filter((t,j)=>t!==gemela.turnos[j]).length,1)
 for (const x of h.aciertos) {
   assert.equal(evaluar(h,x),'acierto')
   assert.equal(evaluar(h,'Es '+x+' porque así se indicó.'),'acierto')
   for (const ejemplo of ['No es '+x+'.','¿Es '+x+'?','No sé si es '+x+'.',x+' o '+h.contrastes[0]]) assert.notEqual(evaluar(h,ejemplo),'acierto')
 }
 for (const x of h.contrastes) assert.notEqual(evaluar(h,'Es '+x+'.'),'acierto')
}
writeFileSync(new URL('datos.json',import.meta.url),JSON.stringify(panel,null,2)+'\n')
