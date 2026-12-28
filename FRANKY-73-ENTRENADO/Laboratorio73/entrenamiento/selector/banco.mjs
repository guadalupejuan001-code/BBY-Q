import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import assert from 'node:assert/strict'
import {cards,codes,titles} from '../../../codigo37/app/genesis13.mjs'
import {palabras,firma,rasgos,normalizar,preparar} from '../../../codigo37/app/modeloSelector73.mjs'

export const leer=nombre=>readFileSync(new URL(nombre,import.meta.url),'utf8')
export const lineas=nombre=>leer(nombre).trim().split(/\r?\n/)
export const pares=nombre=>lineas(nombre).map(l=>[l.split(' ')[0],l.slice(l.indexOf(' ')+1)])
export const hash=v=>createHash('sha256').update(v).digest('hex')
export const destino=nombre=>new URL('../../../Pruebas73/entrenamiento/selector/'+nombre,import.meta.url)
export const archivo=new URL('../../../codigo37/app/datos/selector73.json',import.meta.url)
export const inventario=lineas('../../../Pruebas73/auditoria/habilidades.jsonl').map(s=>{
  const {id,titulo,registro,descriptor,otrosIds}=JSON.parse(s)
  assert.equal(codes[id],registro); assert.equal(titulo,titles[id])
  assert(cards[registro].run)
  return {id,titulo,registro,descriptor,otrosIds}
})
const referencia=JSON.parse(leer('../../../codigo37/pruebas/referencia.json'))
export const porRegistro=new Map()
export const clave=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?
  Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v)
const contar=new Map()
for(const {registro} of inventario){
  if(porRegistro.has(registro))continue
  const validas=new Map()
  for(const [x,[s]] of referencia[registro])if(s==='answer')validas.set(clave(x),x)
  porRegistro.set(registro,{validas})
  for(const k of validas.keys())contar.set(k,(contar.get(k)||0)+1)
}
export const reservados=new Set()
// La misma entrada, incluida una permutación de las claves del objeto, nunca
// alimenta el ajuste de otra etiqueta. La unidad de separación es el registro.
for(const {validas} of porRegistro.values()){
  const k=[...validas.keys()].reverse().find(k=>contar.get(k)===1)
  if(k)reservados.add(k)
}
// Cinco registros solo tienen controles compartidos. Se reserva la misma
// entrada globalmente en todos los registros que la contienen.
for(const {validas} of porRegistro.values()){
  if(![...validas.keys()].some(k=>reservados.has(k)))reservados.add([...validas.keys()].at(-1))
}
for(const [r,obj] of porRegistro){
  const {validas}=obj
  obj.ajuste=[...validas].filter(([k])=>!reservados.has(k)).map(([,x])=>x)
  obj.reserva=[...validas].filter(([k])=>reservados.has(k)).map(([,x])=>x)
  assert(obj.ajuste.length&&obj.reserva.length,r)
}
assert.equal(inventario.length,1065); assert.equal(porRegistro.size,1050)
export const preguntas=pares('preguntas.txt')
for(const [id] of preguntas)assert(inventario.some(t=>t.id===id))
function bloques({id,titulo,registro},manual){
  const c=cards[registro], m=c.run.program?.fields?c.run.program:c.run
  const {ajuste}=porRegistro.get(registro)
  const textos=ajuste.filter(x=>typeof x==='string')
  const comunes=textos.length>1?palabras(textos[0]).filter(t=>textos.every(s=>palabras(s).includes(t))):[]
  const campos=Array.isArray(m.fields)?m.fields:Object.keys(m.fields||{})
  const claves=ajuste.flatMap(x=>x&&typeof x==='object'&&!Array.isArray(x)?Object.keys(x):[])
  const dominio=[c.domain,c.scope].filter(s=>s&&s!==titulo&&s!=='numeric'&&!s.includes('con estas opciones')).join(' ')
  const libre=manual?preguntas.filter(([k])=>k===id).map(([,p])=>p):[]
  return [titulo,dominio,[...campos,...claves,...(m.names||[]),...comunes].join(' '),libre.join(' ')].map(palabras)
}
export function construir(manual=true){
  const terminos=new Map(), formas=new Map(), fuentes=[]
  const fichas=inventario.map((fila,i)=>{
    const {registro,id,titulo,otrosIds:alias}=fila
    const grupos=bloques(fila,manual)
    const ajuste=porRegistro.get(registro).ajuste, c=cards[registro]
    const firmas=[...new Set(ajuste.map(firma))]
    if(c.rep==='binding'&&Array.isArray(ajuste[0])&&c.run.fields.length===ajuste[0].length)
      firmas.push(firma(Object.fromEntries(c.run.fields.map((campo,j)=>[campo,ajuste[0][j]]))))
    fuentes.push({grupos,firmas})
    for(const k of firmas){
      if(!formas.has(k))formas.set(k,[])
      formas.get(k).push(i)
    }
    const pesos=new Map()
    grupos.forEach((tokens,b)=>tokens.forEach(t=>{
      for(const [k] of rasgos(t))pesos.set(k,(pesos.get(k)||0)|(1<<b))
    }))
    for(const [k,mascara] of pesos){
      if(!terminos.has(k))terminos.set(k,[])
      terminos.get(k).push(i,mascara)
    }
    return {id,titulo,registro,alias,tamanos:grupos.map(g=>g.length),longitud:Math.max(1,new Set(grupos.flat()).size)}
  })
  const datos={version:1,fichas,terminos:[...terminos],formas:[...formas]}
  return {fuentes,datos,m:preparar(datos)}
}
