// El lenguaje de expresiones se amplía sólo si no se encontró una ruta
// elemental. Los programas hacen referencia a posiciones, nunca a nombres
// de los ejemplos. Cada operador es equivariante al renombrar entidades.
const bit=i=>1<<i
const exacto=x=>x!==0&&(x&(x-1))===0
const indice=x=>31-Math.clz32(x)
function lista(x){
 const a=[]
 for(let t=x;t;t&=t-1)a.push(indice(t&-t))
 return a
}
function vecinos(g,t,i){
 return g.mapa.get(t.rol)?.[+t.inverso][i]??0
}
function capas(g,t,inicio){
 let onda=inicio,vistos=0
 const niveles=[]
 while(onda){
  niveles.push(onda)
  vistos|=onda
  let nueva=0
  for(let z=onda;z;z&=z-1)nueva|=vecinos(g,t,indice(z&-z))
  onda=nueva&~vistos
 }
 return niveles
}
const invertir=t=>({...t,inverso:!t.inverso})
function posicion(g,t,x,y,modo){
 const avance=capas(g,t,x),longitud=avance.findIndex(v=>v&y)
 if(longitud<2)return 0
 const vuelta=capas(g,invertir(t),y)
 const h=modo==='mitad'?longitud/2:modo==='primero'?1:longitud-1
 if(!Number.isInteger(h))return 0
 // Cualquier camino mínimo que pase por un vértice de esta capa
 // debe recorrer exactamente longitud-h pasos desde allí hasta y.
 return avance[h]&vuelta[longitud-h]
}
function contar(x){
 let n=0
 for(;x;x&=x-1)n++
 return n
}
export function aplicarOperador73(g,p){
 const [t,u]=p.pasos
 if(!p.pasos.every(t=>g.mapa.has(t.rol)))return 0
 const x=g.origen[p.origen],y=g.origen[p.origen^1]
 const i=indice(x),c=vecinos(g,t,i)
 switch(p.operador){
  case 'trayecto':return posicion(g,t,x,y,p.modo)
  case 'condicion':{
   const a=!!(vecinos(g,u,i)&y)
   return a!==p.negada?c:vecinos(g,t,indice(y))
  }
  case 'seleccion':{
   if(!c)return 0
   const ids=lista(c)
   const magnitudes=ids.map(j=>{
    const v=vecinos(g,u,j)
    if(p.medida==='alcance')return contar(capas(g,u,bit(j)).reduce((s,z)=>s|z,0))-1
    if(p.medida==='reciprocos')return contar(v&vecinos(g,invertir(u),j))
    return contar(v)
   })
   const min=Math.min(...magnitudes),max=Math.max(...magnitudes)
   let r=0
   for(let j=0;j<ids.length;j++){
    const n=magnitudes[j]
    if(p.modo==='min'?n===min:p.modo==='max'?n===max:p.modo==='unico'?magnitudes.indexOf(n)===magnitudes.lastIndexOf(n):n%2===p.resto)r|=bit(ids[j])
   }
   return r
  }
  default:return 0
 }
}
export function evidenciaOperador73(g,p){
 const salida=[]
 for(const rol of new Set(p.pasos.map(t=>t.rol))){
  const tabla=g.mapa.get(rol)?.[0]
  if(!tabla)continue
  for(const [i,a] of g.nombres.entries())for(const j of lista(tabla[i]))salida.push([a,rol,g.nombres[j]])
 }
 return salida
}
// Encuentro de prefijos y sufijos por su acción conjunta en todos
// los ejemplos. Sólo se usan tramos funcionales en cada sentido.
function dosFrentes(gs,pasos,aridad,aceptar,contar){
 const base=gs.map(g=>g.meta)
 let izq=Array.from({length:aridad},(_,origen)=>({origen,xs:gs.map(g=>g.origen[origen]),ruta:[]}))
 let der=[{xs:base,ruta:[]}]
 const ampliar=(frente,atras)=>{
  const nuevos=[]
  for(const v of frente)for(const paso of pasos){
   contar()
   const xs=[]
   for(let j=0;j<gs.length;j++){
    const w=vecinos(gs[j],paso,indice(v.xs[j]))
    if(!exacto(w))break
    xs.push(w)
   }
   if(xs.length!==gs.length)continue
   if(nuevos.length>=12000)throw limite
   nuevos.push({origen:v.origen,xs,ruta:atras?[invertir(paso),...v.ruta]:[...v.ruta,paso]})
  }
  return nuevos
 }
 for(let longitud=1;longitud<=10;longitud++){
  if(longitud%2)izq=ampliar(izq,false)
  else der=ampliar(der,true)
  if(!izq.length||!der.length)return
  const porFirma=new Map()
  for(const d of der){
   const k=d.xs.join(',')
   if(!porFirma.has(k))porFirma.set(k,[])
   porFirma.get(k).push(d)
  }
  let hallado=false
  for(const a of izq){
   const xs=porFirma.get(a.xs.join(','))
   if(!xs)continue
   for(const b of xs){
    contar()
    const p={origen:a.origen,pasos:[...a.ruta,...b.ruta]}
    if(!gs.every(g=>{
     let x=g.origen[p.origen]
     for(const t of p.pasos){
      x=vecinos(g,t,indice(x))
      if(!exacto(x))return false
     }
     return x===g.meta
    }))continue
    aceptar(p)
    hallado=true
   }
  }
  if(hallado)return
 }
}
const limite=Symbol()
export function descubrirOperador73(gs,anterior){
 if(gs.length<3||!['sin_regla','presupuesto'].includes(anterior.estado))return anterior
 const roles=[...gs[0].mapa.keys()].filter(r=>gs.every(g=>g.mapa.has(r))).sort()
 const pasos=roles.flatMap(rol=>[false,true].map(inverso=>({rol,inverso})))
 const aridad=gs[0].origen.length,programas=[]
 let examinadas=anterior.examinadas
 function contar(){if(++examinadas>160000)throw limite}
 function aceptar(p){
  if(programas.length===128)throw limite
  programas.push([p])
 }
 function probar(p){
  contar()
  if(gs.every(g=>aplicarOperador73(g,p)===g.meta))aceptar(p)
 }
 try{
  for(let origen=0;origen<aridad;origen++)for(const t of pasos){
   if(aridad===2){
    for(const modo of ['primero','mitad','ultimo'])probar({origen,pasos:[t],operador:'trayecto',modo})
    for(const u of pasos){
     // Las dos ramas deben observarse. Una condición sin variación no
     // justifica extrapolar un comportamiento para la rama ausente.
     const ramas=gs.map(g=>!!(vecinos(g,u,indice(g.origen[origen]))&g.origen[origen^1]))
     if(ramas.some(Boolean)&&!ramas.every(Boolean))for(const negada of [false,true])
      probar({origen,pasos:[t,u],operador:'condicion',negada})
    }
   }
   if(!gs.every(g=>vecinos(g,t,indice(g.origen[origen]))&g.meta))continue
   if(gs.filter(g=>!exacto(vecinos(g,t,indice(g.origen[origen])))).length<2)continue
   for(const u of pasos)for(const medida of ['grado','alcance','reciprocos']){
    for(const modo of ['min','max','unico','paridad'])for(const resto of modo==='paridad'?[0,1]:[null])
     probar({origen,pasos:[t,u],operador:'seleccion',medida,modo,resto})
   }
  }
  if(!programas.length)dosFrentes(gs,pasos,aridad,aceptar,contar)
 }catch(e){
  if(e!==limite)throw e
  return {estado:'presupuesto',programas:[],examinadas,motivo:'No se pudo agotar la búsqueda de estructuras alternativas.'}
 }
 if(!programas.length)return {...anterior,examinadas}
 const coste=Math.min(...programas.map(([p])=>p.operador?3:p.pasos.length))
 return {estado:programas.length>1?'ambiguo':'hipotesis',aridad,ejemplos:gs.length,programas,coste,ampliada:true,examinadas}
}
