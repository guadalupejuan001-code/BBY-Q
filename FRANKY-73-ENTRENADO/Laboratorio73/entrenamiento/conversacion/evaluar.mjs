import {panel} from './validacion.mjs'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
import {normal59} from '../../../codigo37/app/indice59.mjs'
import {mkdirSync,writeFileSync} from 'node:fs'
const dir=new URL('../../../Pruebas73/entrenamiento/conversacion/',import.meta.url)
const previo=process.env.FRANKY_SIN_CONVERSACION
async function ejecutar(c,activo){
 process.env.FRANKY_SIN_CONVERSACION=activo?'0':'1'
 const m=crearGenesis72({},()=>{throw Error('Guardado inesperado')})
 let texto
 for(const s of c.turnos)texto=await m.turno(s)
 const d=m.detalle()
 const evidencia=!!d?.evidencia?.length
 const correcto=c.valor===null?d?.valor==null:
  Array.isArray(c.valor)?evidencia&&d.estado==='contradiccion'&&d.valor===null&&
    c.valor.every(v=>normal59(texto).includes(normal59(v))):
  evidencia&&normal59(d.valor)===normal59(c.valor)&&!texto.includes('?')
 return {correcto,texto,estado:d?.estado??null,lectura:!!d?.conversacion}
}
const filas=[]
try{
 for(const c of panel)filas.push({...c,sin:await ejecutar(c,false),con:await ejecutar(c,true)})
}finally{
 if(previo===undefined)delete process.env.FRANKY_SIN_CONVERSACION
 else process.env.FRANKY_SIN_CONVERSACION=previo
}
function resumir(xs){
 const n=f=>xs.filter(f).length
 return {n:xs.length,sin:n(f=>f.sin.correcto),con:n(f=>f.con.correcto),
  mejoras:n(f=>!f.sin.correcto&&f.con.correcto),retrocesos:n(f=>f.sin.correcto&&!f.con.correcto),
  intervenciones:n(f=>f.con.lectura)}
}
const resumen={total:resumir(filas),grupos:Object.fromEntries([...new Set(filas.map(f=>f.grupo))].map(k=>[k,resumir(filas.filter(f=>f.grupo===k))]))}
mkdirSync(dir,{recursive:true})
writeFileSync(new URL('validacion.json',dir),JSON.stringify({...resumen,filas},null,2)+'\n')
console.log(resumen)
for(const f of filas)if(!f.con.correcto)console.log(f.turnos,f.con.texto)
