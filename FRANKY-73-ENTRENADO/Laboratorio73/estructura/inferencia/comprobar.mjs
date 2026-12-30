import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {inferenciaRelacional73} from '../../../codigo37/app/resolverInferenciaRelacional73.mjs'
import {historias} from './generar.mjs'

const semilla=732801,repeticiones=16
const informe={semilla,repeticiones,historias:0,aciertos:0,porTipo:{},porLongitud:{},errores:[]}
const hash=createHash('sha256')
function contar(mapa,k,ok){
 const v=mapa[k]??={casos:0,aciertos:0}
 v.casos++
 v.aciertos+=Number(ok)
}
for(const h of historias(semilla,repeticiones)){
 const r=inferenciaRelacional73(h.q,h.filas,null)
 const evidencia=r?.evidencia??[]
 const respalda=evidencia.length>0&&evidencia.every(x=>h.filas.some(f=>
  f.i===x.turno&&f.j===x.clausula&&f.s===x.contenido))
 const exacta=h.valor==null||h.prueba.length===evidencia.length&&
  h.prueba.every(s=>evidencia.some(e=>e.contenido===s))
 const ok=r?.valor===h.valor&&r?.estado===h.estado&&respalda&&exacta&&
  (h.valor!=null||!!r?.pregunta&&r.confianza===0)
 hash.update(JSON.stringify([h,r])+'\n')
 contar(informe.porTipo,h.tipo,ok)
 contar(informe.porLongitud,h.d,ok)
 informe.historias++
 informe.aciertos+=Number(ok)
 if(!ok&&informe.errores.length<4)informe.errores.push({h,r})
}
informe.sha256EntradaYResultado=hash.digest('hex')
const json=JSON.stringify(informe,null,2)+'\n'
if(process.argv.includes('--guardar')){
 const destino=new URL('../../../Pruebas73/estructura/inferencia/desarrollo.json',import.meta.url)
 writeFileSync(destino,json)
}
process.stdout.write(json)
if(informe.historias!==informe.aciertos)process.exitCode=1
