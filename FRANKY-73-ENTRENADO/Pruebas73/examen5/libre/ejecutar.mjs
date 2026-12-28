import {correr} from '../../../Laboratorio60/lotes.mjs'
import {casos,evaluar} from './evaluar.mjs'
import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import assert from 'node:assert/strict'
const [, ,version,base]=process.argv
assert.ok(version==='B'||version==='A'&&base&&isAbsolute(base))
const ruta=version==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):base
const respuestas=await correr(ruta,casos.map(c=>c.turnos),{lote:40,paralelo:1})
assert.equal(respuestas.length,casos.length)
const datos=casos.map((c,i)=>{
 const r=respuestas[i]
 assert.equal(r.length,3)
 assert.ok(r.every(v=>typeof v==='string'))
 return {...c,respuestas:r,...evaluar(c,r.at(-1))}
})
for(const [nombre,grupo] of [['salidas',datos],['fallos',datos.filter(x=>!x.acierto)]]){
 writeFileSync(new URL(nombre+'-'+version+'.json',import.meta.url),JSON.stringify(grupo,null,2)+'\n')
}
console.log(version,datos.filter(x=>x.acierto).length,datos.length)
