// Descripción del lector aislado en el panel ya abierto para desarrollo.
// No cambia las fuentes, los oráculos ni los resultados históricos.
import {readFileSync} from 'node:fs'
import {escenaLibre73} from '../../../codigo37/app/leerEscenaLibre73.mjs'
const normal=s=>String(s??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().trim()
const leer=s=>JSON.parse(readFileSync(new URL('../../../Pruebas73/examen3/contexto/'+s+'.json',import.meta.url)))
const oraculos=new Map(leer('oraculos').map(x=>[x.caso,x]))
const total={objetivas:0,correctas:0,erroneas:0,incompletas:0,aclara:0,inventa:0,abstieneSinPregunta:0,fueraDeAlcance:0}
const detalle=[]
for(const {caso,turnos} of leer('entradas')){
 const filas=turnos.slice(0,-1).flatMap((t,i)=>t.split(/[.!;]/u).map(s=>s.trim()).filter(Boolean).map((s,j)=>({s,i:i+1,j:j+1})))
 const r=escenaLibre73(turnos.at(-1),filas)
 const o=oraculos.get(caso)
 const incompleta=o.objetivo===null
 total[incompleta?'incompletas':'objetivas']++
 let resultado='fueraDeAlcance'
 if(r){
  if(incompleta)resultado=r.valor!=null?'inventa':new RegExp(o.foco,'u').test(normal(r.pregunta))?'aclara':'abstieneSinPregunta'
  else resultado=new RegExp('^(?:'+o.respuestas[o.objetivo]+')$','u').test(normal(r.valor))?'correctas':'erroneas'
 }
 total[resultado]++
 detalle.push({caso,resultado,texto:r?.texto??null,apoyos:r?.evidencia.map(x=>[x.turno,x.clausula])??[]})
}
console.log(JSON.stringify({panel:'examen3/contexto (abierto para desarrollo)',total,detalle},null,2))
