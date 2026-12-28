// Contrastar una afirmación contra regularidades aprendidas por registro.
// Nunca se bloquea una habilidad por discrepancias con una muestra pequeña.
import {readFileSync} from 'node:fs'
import {resolveId,run,codes} from './genesis13.mjs'
import {ejecutar73} from './programas73.mjs'
import {limite72} from './criterio26.mjs'
const tipo=v=>v===null?'null':Array.isArray(v)?'lista':typeof v
export function describir73(xs,nivel=0){
 const tipos=[...new Set(xs.map(tipo))].sort()
 const r={tipos}
 if(!xs.length||tipos.length>1||nivel>3)return r
 if(tipos[0]==='object'){
  r.campos=Object.fromEntries(Object.keys(xs[0]).filter(k=>xs.every(x=>Object.hasOwn(x,k))).sort()
   .map(k=>[k,describir73(xs.map(x=>x[k]),nivel+1)]))
 }else if(tipos[0]==='lista'){
  const valores=xs.flat()
  if(xs.every(x=>x.length===xs[0].length))r.longitud=xs[0].length
  if(valores.length)r.elementos=describir73(valores,nivel+1)
 }
 return r
}
function comprobar(v,esquema,ruta,fallos){
 if(fallos.length>=8)return
 if(!esquema.tipos.includes(tipo(v))){fallos.push({ruta,esperado:esquema.tipos});return}
 if(esquema.campos)for(const [k,c] of Object.entries(esquema.campos)){
  if(fallos.length>=8)break
  if(!Object.hasOwn(v,k))fallos.push({ruta:ruta+'.'+k,falta:true})
  else comprobar(v[k],c,ruta+'.'+k,fallos)
 }
 if(esquema.longitud!==undefined&&v.length!==esquema.longitud)fallos.push({ruta,longitud:esquema.longitud})
 if(esquema.elementos)for(let i=0;i<v.length&&fallos.length<8;i++)comprobar(v[i],esquema.elementos,ruta+'['+i+']',fallos)
}
export function auditarContrato73(m,x,y,conSalida=true){
 const entrada=[],salida=[],coincidencias=[]
 comprobar(x,m.entrada,'entrada',entrada)
 if(conSalida){
  comprobar(y,m.salida,'salida',salida)
  if(!entrada.length&&!salida.length)for(const {campos,resultado,programas} of m.relaciones){
   const xs=campos.map(k=>x[k])
   if(!xs.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<=1e6))continue
   const val=[...new Set(programas.map(p=>ejecutar73(p,xs)))]
   if(val.length!==1||val[0]===null)continue
   const real=resultado===null?y:y[resultado]
   const ruta=resultado===null?'salida':'salida.'+resultado
   if(real===val[0])coincidencias.push(ruta)
   else salida.push({ruta,esperado:val[0],campos,programas})
  }
 }
 return {estado:entrada.length?'entrada atípica':salida.length?'salida atípica':coincidencias.length?'coincidencia numérica':'forma compatible',
  entrada,salida,coincidencias,observaciones:m.n,alcance:'Comparación empírica. La compatibilidad por sí sola no demuestra que la respuesta sea correcta.'}
}
let banco
export function verificar73(id,paquete){
 const registro=resolveId(id)
 if(!registro||!Object.hasOwn(codes,id.toUpperCase()))throw Error('Usa el identificador público de la habilidad.')
 banco??=JSON.parse(readFileSync(new URL('./datos/contratos73.json',import.meta.url)))
 const m=banco[registro]
 if(!m)throw Error('Sin modelo previo para ese registro.')
 if(!paquete||!Object.hasOwn(paquete,'entrada'))throw Error('Usa {"entrada":…} o añade "salida" para contrastar tu propia propuesta.')
 const x=paquete.entrada
 if(Object.hasOwn(paquete,'salida'))return auditarContrato73(m,x,paquete.salida)
 const anterior=auditarContrato73(m,x,null,false)
 try{
  const limite=limite72(registro,x)
  if(limite)return {...anterior,motivo:limite,sinResultado:true}
  const respuesta=run(registro,x)
  if(respuesta.status!=='answer')return {...anterior,sinResultado:true,faltan:respuesta.missing,motivo:respuesta.why}
  return {...auditarContrato73(m,x,respuesta.value),valor:respuesta.value}
 }catch{return {...anterior,sinResultado:true,motivo:'La habilidad no admite esta entrada.'}}
}
