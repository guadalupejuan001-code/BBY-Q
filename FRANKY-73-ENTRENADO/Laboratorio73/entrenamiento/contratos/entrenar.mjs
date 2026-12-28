import {describir73} from '../../../codigo37/app/contratos73.mjs'
import {porRegistro,clave,reservados} from '../selector/banco.mjs'
import {run} from '../../../codigo37/app/genesis13.mjs'
import {inducir73} from '../../../codigo37/app/programas73.mjs'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const mutaciones=process.argv[3]!=='simple'
const tabla={},h=createHash('sha256')
const resumen={n:0,registros:0,numericos:0,relaciones:0}
const comprende=x=>Number.isSafeInteger(x)&&Math.abs(x)<=1e6
const diversos=xs=>new Set(xs).size>=3
function descubrir(xs,ys){
 if(xs.length<5||!xs.every(x=>x&&typeof x==='object'))return []
 const campos=Object.keys(xs[0]).filter(k=>xs.every(x=>Object.hasOwn(x,k)&&comprende(x[k]))&&diversos(xs.map(x=>x[k]))).sort()
 if(!campos.length||campos.length>4)return []
 const resultados=ys.every(y=>y&&typeof y==='object')?Object.keys(ys[0]).sort():[null]
 return resultados.flatMap(resultado=>{
  const vs=resultado===null?ys:ys.map(y=>y[resultado])
  if(!vs.every(y=>Number.isSafeInteger(y)&&Math.abs(y)<=1e12)||!diversos(vs))return []
  const filas=xs.map((x,i)=>[...campos.map(k=>x[k]),vs[i]])
  if(new Set(filas.map(f=>f.slice(0,-1).join())).size<5)return []
  const m=inducir73(filas)
  return m.reglas.length&&m.reglas.length<=12?[{campos,resultado,programas:m.reglas}]:[]
 })
}
// Intervenir con entradas de entrenamiento para separar campos correlacionados
// de campos necesarios. La reserva se excluye incluso después de enmascarar.
function explorar(id,xs,m){
 const campos=m.entrada.campos
 if(!campos)return
 const vistas=new Set()
 for(const x of xs.slice(0,4))for(const k of Object.keys(campos)){
  const v=structuredClone(x)
  delete v[k]
  const llave=clave(v)
  if(reservados.has(llave)||vistas.has(llave))continue
  vistas.add(llave)
  resumen.intervenciones=(resumen.intervenciones??0)+1
  let util=false
  try{util=run(id,v).status==='answer'}catch{}
  h.update(JSON.stringify([id,llave,util]))
  if(util){
   resumen.opcionales=(resumen.opcionales??0)+1
   delete campos[k]
  }
 }
}
for(const [id,{ajuste:xs}] of porRegistro){
 const ys=xs.map(x=>{const r=run(id,structuredClone(x));if(r.status!=='answer')throw Error(id);return r.value})
 h.update(JSON.stringify([id,xs,ys]))
 const relaciones=descubrir(xs,ys)
 tabla[id]={n:xs.length,entrada:describir73(xs),salida:describir73(ys),relaciones}
 if(mutaciones)explorar(id,xs,tabla[id])
 resumen.n+=xs.length;resumen.registros++;resumen.numericos+=Number(relaciones.length>0);resumen.relaciones+=relaciones.length
}
writeFileSync(process.argv[2],JSON.stringify(tabla)+'\n')
console.log(JSON.stringify({...resumen,huella:h.digest('hex')},null,1))
