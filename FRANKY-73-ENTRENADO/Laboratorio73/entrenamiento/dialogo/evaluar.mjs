import {casos} from './validacion.mjs'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
import {normal59} from '../../../codigo37/app/indice59.mjs'
import {createHash} from 'node:crypto'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
const dir=new URL('../../../Pruebas73/entrenamiento/dialogo/',import.meta.url)
const modelo=new URL('../../../codigo37/app/datos/dialogoEntrenado73.json',import.meta.url)
const huella=x=>createHash('sha256').update(x).digest('hex')
function cumple(c,r,texto){
 if(!r||!texto||!r.evidencia?.length)return false
 if(c.conflicto)return r.estado==='contradiccion'&&r.valor===null&&c.conflicto.every(s=>normal59(texto).includes(normal59(s)))
 if(c.valor===null)return r.valor===null&&r.estado==='desconocido'&&texto.includes('?')
 if(!['conocido','hipotesis'].includes(r.estado)||normal59(r.valor)!==normal59(c.valor))return false
 if(c.fuente)return r.estado==='hipotesis'&&normal59(texto).includes(normal59(c.fuente))
 return true
}
async function pasada(c,activo){
 process.env.FRANKY_SIN_DIALOGO=activo?'0':'1'
 const motor=crearGenesis72({},()=>{throw Error('El diálogo no debe guardarse')})
 let texto
 for(const t of c.turnos)texto=await motor.turno(t)
 const r=motor.detalle()
 return {correcto:cumple(c,r,texto),texto,estado:r?.estado??null,valor:r?.valor??null,dialogo:!!r?.dialogo}
}
const filas=[]
for(const c of casos){
 const sin=await pasada(c,false),con=await pasada(c,true)
 filas.push({...c,sin,con})
}
const resumir=xs=>({
 n:xs.length,sin:xs.filter(f=>f.sin.correcto).length,con:xs.filter(f=>f.con.correcto).length,
 mejoras:xs.filter(f=>!f.sin.correcto&&f.con.correcto).length,retrocesos:xs.filter(f=>f.sin.correcto&&!f.con.correcto).length,
 respondidasPorModelo:xs.filter(f=>f.con.dialogo).length
})
const resumen={modelo:huella(readFileSync(modelo)),casos:huella(JSON.stringify(casos)),total:resumir(filas),
 grupos:Object.fromEntries([...new Set(casos.map(c=>c.grupo))].map(g=>[g,resumir(filas.filter(f=>f.grupo===g))]))}
mkdirSync(dir,{recursive:true})
writeFileSync(new URL('validacion.json',dir),JSON.stringify({...resumen,filas},null,2)+'\n')
console.log(JSON.stringify(resumen,null,2))
