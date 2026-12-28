import {vigencia73} from '../../../codigo37/app/razonarVigencia73.mjs'
import {controles} from './controles.mjs'
const detalles=controles.map(([grupo,historia,pregunta,meta],index)=>{
 const filas=historia.split('.').map((s,j)=>({s:s.trim(),i:j+1,j:1})).filter(f=>f.s)
 const r=vigencia73(pregunta,filas)
 const correcta=meta==='-'?r===null:meta==='?'?r?.estado==='desconocido'&&r.valor===null&&r.decisivo:
  meta==='!'?r?.estado==='contradiccion'&&r.valor===null:meta==='='?r?.estado==='conocido'&&r.valor===!pregunta.includes('contradicen'):
  r?.valor===meta
 const trazable=r===null||r.evidencia.length>0&&r.evidencia.every(e=>filas.some(f=>e.turno===f.i&&e.clausula===f.j&&e.contenido===f.s))
 return {id:index+1,grupo,historia,pregunta,meta,correcta:!!correcta&&trazable,r}
})
const resumen={}
for(const d of detalles){
 const r=resumen[d.grupo]??={aciertos:0,total:0}
 r.total++
 if(d.correcta)r.aciertos++
}
if(process.argv.includes('--fallos')){
 for(const d of detalles.filter(d=>!d.correcta))console.log(d.id,d.pregunta,d.meta,d.r?.texto)
 console.log(resumen)
}else console.log(JSON.stringify({resumen,detalles},null,2))
