import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync as read,writeFileSync} from 'node:fs'
const nombres=['frontera-repaso','reserva-final','salida60',...['reservada','charlas','ineditas','variaciones','cierre'].map(k=>'previas/'+k)]
const lista=nombres.flatMap(n=>JSON.parse(read('Pruebas60/'+n+'.json')).casos)
const r=await correr('codigo37/app/reverse.mjs',lista.map(z=>z.turnos),{lote:24,paralelo:4})
const cambios=[]
let total=0,distintos=0
for(const [j,c] of lista.entries()){
 total+=c.turnos.length
 const distintas=c.respuestas.filter((v,i)=>r[j][i]!==v.replaceAll('FRANKY 60','FRANKY 67').replace('edición 60','edición 67'))
 distintos+=distintas.length
 if(distintas.length)cambios.push({...c,nuevo:r[j]})
}
writeFileSync(process.argv[2]||'Pruebas67/regreso.json',JSON.stringify({nombres,casos:lista.length,total,distintos,cambios},null,2))
console.log(lista.length,total,distintos,cambios.slice(0,15).map(z=>z.id))
