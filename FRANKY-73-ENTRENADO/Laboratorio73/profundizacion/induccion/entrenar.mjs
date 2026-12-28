// Se calibra el margen de evidencia de una familia sólo si el sintetizador
// anterior se agotó. No escribe en el perfil ni lee los pesos de esta etapa.
import {writeFileSync} from 'node:fs'
import {tablas} from './tablas.mjs'
import {candidatas73} from '../../../codigo37/app/motorDescubrimiento73.mjs'
process.env.FRANKY_SIN_DESCUBRIMIENTO='1'
delete process.env.FRANKY_SIN_SINTESIS
delete process.env.FRANKY_SINTESIS_UNIFORME
const {inducir73,inferir73,ejecutar73}=await import('../../../codigo37/app/programas73.mjs')
export function ampliar(m){
 const {n,filas,revisadas}=m
 if(m.estado!=='sin ajuste')return m
 const pasa=p=>filas.every(f=>ejecutar73(p,f)===f[n])
 const aplicar=(op,a,b)=>ejecutar73(b===undefined?[op,0]:[op,0,1],[a,b])
 const r=candidatas73(n,filas,pasa,aplicar,24000-revisadas)
 return {...m,...r,revisadas:revisadas+r.extra}
}
function entrenar(){
 const registro={},pesos={}
 let generadas=0,propuestas=0
 for(const {ajuste,pruebas} of tablas(true)){
  generadas++
  const m=ampliar(inducir73(ajuste))
  if(!m.familia)continue
  propuestas++
  const r=registro[m.familia]??=Array.from({length:6},()=>({tablas:0,aciertos:0,errores:0,abstenciones:0}))
  const v=r[Math.min(r.length-1,m.margen)]
  v.tablas++
  for(const f of pruebas){
   const y=inferir73(m,f.slice(0,-1)).valor
   v[y===null?'abstenciones':y===f.at(-1)?'aciertos':'errores']++
  }
 }
 // Una respuesta numérica falsa cuesta tres aciertos. En caso de empate
 // se escoge el umbral menor. No se distribuyen tablas ni identificadores.
 for(const [k,r] of Object.entries(registro)){
  const u=r.map((_,i)=>r.slice(i).reduce((a,v)=>a+v.aciertos-3*v.errores,0))
  const minimo=u.indexOf(Math.max(...u))
  const fiabilidad=r.map(v=>(v.aciertos+1)/(v.aciertos+v.errores+2))
  pesos[k]={minimo,fiabilidad}
 }
 if(process.argv[2])writeFileSync(process.argv[2],JSON.stringify(pesos,null,1)+'\n')
 console.log(JSON.stringify({generadas,propuestas,registro,pesos},null,1))
}
if(import.meta.main)entrenar()
