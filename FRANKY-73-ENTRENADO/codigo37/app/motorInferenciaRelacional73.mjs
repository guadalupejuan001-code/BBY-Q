// Cierre de cláusulas de Horn sin funciones. Las dos polaridades se almacenan
// por separado. La falta de una prueba nunca satisface una negación.
import {opuesta62,propiedad62} from './regla62.mjs'

const variable=x=>x.startsWith('?')
const firma=h=>[h.p,+!!h.neg,h.s,h.o].join('|')
const campos=['s','o']
const ligar=(x,m)=>variable(x)?m.get(x)??x:x
function aplicar(h,m){
 return {...h,s:ligar(h.s,m),o:ligar(h.o,m)}
}
function unir(p,h,m){
 if(p.p!==h.p||!!p.neg!==!!h.neg)return null
 const r=new Map(m)
 for(const c of campos){
  const v=ligar(p[c],r)
  if(v===h[c])continue
  if(!variable(v))return null
  r.set(v,h[c])
 }
 return r
}
function prueba(xs){
 const vistos=new Set()
 function sumar(x){
  if(vistos.has(x))return
  for(const a of x.bases??[])sumar(a)
  if(x.origen&&!x.clase)sumar(x.origen)
  vistos.add(x)
 }
 xs.forEach(sumar)
 return [...vistos]
}

// Hacer la unión de las condiciones conservando todas las asignaciones
// compatibles. En el diagnóstico, las condiciones fallidas quedan pendientes
// hasta que las posteriores hayan ligado las variables que comparten.
export function motorInferencia73({hechos,reglas}){
 const indice=new Map(), hechosPorClave=new Map()
 const limite={}
 let saldo=50000
 function gastar(){
  if(--saldo<0)throw limite
 }
 function poner(h){
  const id=firma(h)
  if(hechosPorClave.has(id))return false
  if(hechosPorClave.size>=640)throw limite
  hechosPorClave.set(id,h)
  if(!indice.has(h.p))indice.set(h.p,[])
  indice.get(h.p).push(h)
  return true
 }
 function buscar(ps,m=new Map(),parcial=false){
  let filas=[{m,bases:[],faltan:[]}]
  for(const p of ps){
   const siguientes=[]
   for(const fila of filas){
    gastar()
    let acierto=false
    for(const h of indice.get(p.p)??[]){
     gastar()
     const ligaduras=unir(p,h,fila.m)
     if(!ligaduras)continue
     acierto=true
     siguientes.push({m:ligaduras,bases:[...fila.bases,h],faltan:fila.faltan})
    }
    if(parcial&&!acierto)siguientes.push({...fila,faltan:[...fila.faltan,p]})
   }
   filas=siguientes
   if(!filas.length)break
  }
  return filas
 }
 function coincidir(meta,r){
  if(meta.p!==r.p||!!meta.neg!==!!r.neg)return null
  const m=new Map()
  for(const c of campos){
   if(variable(meta[c]))continue
   const t=ligar(r[c],m)
   if(t===meta[c])continue
   if(!variable(t))return null
   m.set(t,meta[c])
  }
  return m
 }
 function opuesto(p){
  const directo=hechosPorClave.get(firma({...p,neg:!p.neg}))
  if(directo||p.p!=='ser'||p.clase||p.neg||variable(p.o))return directo
  // Dos estados incompatibles afectan sólo a las pruebas que dependen de
  // ese individuo y de esa propiedad.
  const estado=propiedad62(p.o)
  return indice.get('ser')?.find(h=>{
   if(h.s!==p.s||h.neg||h.clase||h.o===p.o)return false
   const otro=propiedad62(h.o)
   return estado!==otro&&opuesta62(estado,otro)
  })
 }
 function diagnosticar(meta,bases,vistos=new Set()){
  if(vistos.size>=16)return []
  const opciones=[]
  for(const r of reglas){
   gastar()
   const m=coincidir(meta,r)
   if(!m||vistos.has(r))continue
   for(const fila of buscar(r.si,m,true)){
    if(!fila.faltan.length)continue
    const xs=[...bases,...fila.bases,r]
    for(const p of fila.faltan){
     const falta=aplicar(p,fila.m),a=opuesto(falta)
     const previas=a?[]:diagnosticar(falta,xs,new Set([...vistos,r]))
     if(previas.length)opciones.push(...previas)
     else opciones.push({falta,opuesto:a,bases:a?[...xs,a]:xs})
    }
   }
  }
  return opciones
 }
 try{
  if(reglas.length>100)return null
  for(const h of hechos)poner(h)
  for(let ronda=0;;ronda++){
   if(ronda>=32)return null
   let cambio=false
   for(const r of reglas){
    for(const {m,bases} of buscar(r.si)){
     const h=aplicar(r,m)
     if(r.origen)h.origen=aplicar(r.origen,m)
     if(variable(h.s)||variable(h.o))continue
     if(poner({...h,bases}))cambio=true
    }
   }
   if(!cambio)break
  }
 }catch(e){if(e===limite)return null;throw e}
 return function consultar(metas){
  try{
   const filas=buscar(metas)
   if(filas.length){
    const soluciones=filas.map(({m,bases})=>({m,bases:prueba(bases)}))
    const conflicto=soluciones.flatMap(t=>t.bases).find(opuesto)
    if(conflicto){
     const rival=opuesto(conflicto)
     const camino=soluciones.find(t=>t.bases.includes(conflicto))
     return {conflicto,rival,pruebas:prueba([...camino.bases,rival])}
    }
    return {soluciones}
   }
   const dudas=[]
   for(const {faltan,m,bases} of buscar(metas,new Map(),true)){
    for(const meta of faltan){
     const p=aplicar(meta,m)
     const d=diagnosticar(p,bases)
     if(d.length)dudas.push(...d)
     else if(bases.length)dudas.push({falta:p,bases})
    }
   }
   for(const d of dudas){
    const f=d.falta
    d.peso=4*d.bases.filter(a=>!a.si||a.bases).length+d.bases.length-
      2*(+variable(f.s)+ +variable(f.o))-(d.opuesto?12:0)
   }
   dudas.sort((a,b)=>b.peso-a.peso)
   if(!dudas.length)return null
   const d=dudas[0]
   return {falta:d.falta,opuesto:d.opuesto,pruebas:prueba(d.bases)}
  }catch(e){if(e===limite)return {agotado:true};throw e}
 }
}
