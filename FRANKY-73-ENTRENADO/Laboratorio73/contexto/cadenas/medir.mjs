// Desarrollo sobre un examen ya abierto. No se ejecuta la aplicación completa.
import {readFileSync} from 'node:fs'
import {cadenaContextual73} from '../../../codigo37/app/razonarCadenaContextual73.mjs'

const leer=nombre=>JSON.parse(readFileSync(new URL('../../../Pruebas73/examen3/transferencia/'+nombre+'.json',import.meta.url),'utf8'))
const historias=leer('historias'),oraculos=leer('oraculos')
const normal=s=>s.normalize('NFC').trim().toLowerCase()
const detalle=historias.map(({caso,turnos},i)=>{
 const filas=turnos.slice(0,-1).map((s,k)=>({s:s.replace(/\.$/u,''),i:k+1,j:1}))
 const r=cadenaContextual73(turnos.at(-1),filas)
 const {nivel,tipo,esperado}=oraculos[i]
 if(oraculos[i].caso!==caso)throw Error('Orden de ejemplos incompatible')
 const correcto=r?esperado?!!r.valor&&normal(r.valor)===normal(esperado):
   r.valor===null&&r.estado===(tipo==='conflicto'?'contradiccion':'desconocido')&&/¿.+\?$/u.test(r.texto):false
 return {caso,nivel,tipo,correcto,estado:r?.estado??'fuera',decisivo:r?.decisivo??false,texto:r?.texto,turnos:r?.evidencia.map(x=>x.turno)}
})
const resumir=xs=>({n:xs.length,fuera:xs.filter(x=>x.estado==='fuera').length,correctos:xs.filter(x=>x.correcto).length,erroresDecisivos:xs.filter(x=>!x.correcto&&x.decisivo).length})
const resumen={total:resumir(detalle)}
for(const n of ['directo','compuesto','falta','conflicto']){
 resumen[n]=resumir(detalle.filter(x=>x.tipo===n||x.tipo==='afirmación'&&x.nivel===n))
}
console.log(JSON.stringify({resumen,detalle},null,2))
