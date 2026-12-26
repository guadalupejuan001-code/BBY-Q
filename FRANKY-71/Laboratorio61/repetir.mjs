import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync as read,writeFileSync as escribir} from 'node:fs'
const lista=JSON.parse(read(process.argv[2]||'Laboratorio61/sondeo.json'))
const r=await correr(process.argv[4]||'codigo37/app/reverse.mjs',lista.map(z=>z.turnos),{lote:1,paralelo:3})
const casos=lista.map((c,i)=>({...c,respuestas:r[i]}))
escribir(process.argv[3]||'Pruebas61/repaso.json',JSON.stringify({casos},null,2)+'\n')
for(const c of casos)console.log(c.id,c.respuestas.at(-1).slice(0,245))
