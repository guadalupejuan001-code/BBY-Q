import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const v=process.argv[2]||'68'
const motor=process.argv[3]||(v==='67'?'../FRANKY-67/codigo37/app/reverse.mjs':'codigo37/app/reverse.mjs')
const leer=k=>JSON.parse(readFileSync(k+'.json'))
const banco=['repaso1-67','repaso2-67','reserva3-67'].flatMap(k=>leer('Pruebas67/'+k).map((c,i)=>({...c,grupo:k,id:i+1})))
const controles=leer('Laboratorio68/consultas').map((turnos,i)=>({id:i+1,grupo:'control',turnos}))
const g=[...controles,...(v!=='67'?banco:[])]
const rs=await correr(motor,g.map(x=>x.turnos),{lote:14,paralelo:2})
const datos=g.map((c,i)=>({...c,nuevas:rs[i]}))
writeFileSync('Pruebas68/repaso'+v+'.json',JSON.stringify(datos,null,2))
for(const x of datos)if(x.nuevas.at(-1)!==x.respuestas?.at(-1))console.log(x.grupo,x.id,x.acierto===false?'fallo':x.acierto?'antes bien':' ',x.nuevas.at(-1).slice(0,100).replaceAll('\n',' '))
