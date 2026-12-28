import {writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {isAbsolute} from 'node:path'
import {correr} from '../../../Laboratorio60/lotes.mjs'
import {E,O,puntuar,controles} from './evaluar.mjs'
const [v,base]=process.argv.slice(2)
if(!(v==='A'&&base&&isAbsolute(base)||v==='B'&&!base))throw Error('B o A <ruta absoluta>')
controles()
const script=v==='B'?fileURLToPath(new URL('../../../codigo37/app/reverse.mjs',import.meta.url)):base
const y=await correr(script,E,{lote:40,paralelo:1})
if(y.length!==E.length||y.some((fila,i)=>fila.length!==E[i].length||fila.some(x=>typeof x!=='string')))throw Error('Forma inesperada')
const notas=O.map((o,i)=>puntuar(y,i))
const fallos=notas.flatMap((n,i)=>Object.values(n).includes(false)?[{...n,respuestas:[y[3*i].at(-1),y[3*i+1].at(-1),y[3*i+2].at(-3),y[3*i+2].at(-1)]}]:[])
for(const [k,z] of Object.entries({salidas:y,notas,fallos}))writeFileSync(k+v+'.json',JSON.stringify(z,null,2)+'\n')
console.log(v,notas.length)
