import {correr} from '../Laboratorio60/lotes.mjs'
import fs from 'node:fs'
const a=JSON.parse(fs.readFileSync('Laboratorio71/anteriores.json'))
const salida=await correr('codigo37/app/reverse.mjs',a.map(x=>x.turnos),{lote:60})
fs.writeFileSync('conocidos.json',JSON.stringify(salida,null,2))
console.log(salida.map(x=>x.at(-1)))
