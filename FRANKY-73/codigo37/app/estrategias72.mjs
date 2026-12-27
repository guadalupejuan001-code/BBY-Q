// Selección retrospectiva de la política de muestreo a partir de otros
// conceptos. Solo se usan mediciones ya reveladas de la memoria activa.
import {inducir72,predecir72,sugerir72} from './induccion72.mjs'

const metodos=['separar','vecindad','bordes']
export function elegirEntrada72(m,xs,metodo){
 if(!xs.length)return null
 if(metodo==='separar'||m.datos.length<4||m.datos.length>=8||m.origen)return sugerir72(m,xs)
 const orden=[...xs].sort((a,b)=>a-b)
 if(metodo==='bordes')return m.datos.length%2?orden.at(-1):orden[0]
 // Después de cuatro observaciones comunes, crecer desde el centro
 // da entradas consecutivas cuando la tabla tiene paso constante.
 const vistos=m.datos.map(p=>p[0])
 const centro=(Math.min(orden[0],...vistos)+Math.max(orden.at(-1),...vistos))/2
 return orden.sort((a,b)=>Math.abs(a-centro)-Math.abs(b-centro))[0]
}
function puntuar(datos){
 const mapa=new Map(datos),abscisas=datos.map(([x])=>x)
 // Cada cuarto punto queda separado de todos los selectores, incluidos
 // los empates. Los métodos reciben los mismos candidatos y presupuesto.
 const controles=abscisas.filter((_,i)=>i%4===1)
 const opciones=abscisas.filter((_,i)=>i%4!==1)
 const resultados={}
 for(const metodo of metodos){
  const xs=opciones.slice(),observadas=[]
  let modelo=inducir72([])
  while(observadas.length<8){
   const x=elegirEntrada72(modelo,xs,metodo)
   if(!xs.includes(x))throw Error('La política no seleccionó una observación disponible.')
   xs.splice(xs.indexOf(x),1)
   observadas.push([x,mapa.get(x)])
   modelo=inducir72(observadas)
  }
  let aciertos=0,errores=0
  for(const x of controles){
   const y=predecir72(modelo,x).valor
   if(y===mapa.get(x))aciertos++
   else if(y!==null)errores++
  }
  resultados[metodo]={entradas:observadas.map(v=>v[0]),aciertos,errores,puntos:aciertos-errores}
 }
 return {controles,resultados}
}
// Las primeras cuatro observaciones deben tener la misma forma, salvo
// un cambio de escala y origen en y. El selector jamás lee la tabla futura.
function compatible(orden,destino){
 if(!destino)return true
 const tabla=new Map(orden),d=destino.datos
 if(d.length<4||d.length>=8||destino.origen||new Set(d.map(p=>p[0])).size!==d.length||
    d.some(([x])=>!tabla.has(x)))return false
 const [x,y]=d[0],otro=d.find(([u,v])=>v!==y&&tabla.get(u)!==tabla.get(x))
 if(!otro)return false
 const [u,v]=otro,a=BigInt(tabla.get(u)-tabla.get(x)),b=BigInt(v-y)
 if(!d.every(([z,w])=>BigInt(w-y)*a===BigInt(tabla.get(z)-tabla.get(x))*b))return false
 return d.some(([z,w])=>BigInt(w-y)*BigInt(u-x)!==b*BigInt(z-x))
}
// Cache de cálculo por igualdad exacta de observaciones, nunca por nombre.
// La selección se recompone desde el perfil tras cerrar el proceso.
export function crearSelector72(){
 const cache=new Map()
 return function seleccionar(d,excluir){
  const ensayos=[],vistos=new Set(),destino=d.conceptos.find(c=>c.nombre===excluir)
  for(const c of d.conceptos.slice().reverse()){
   if(c.nombre===excluir||c.cadena||c.origen||c.datos.length<16)continue
   const orden=c.datos.slice().sort((a,b)=>a[0]-b[0])
   if(new Set(orden.map(v=>v[0])).size!==orden.length||!compatible(orden,destino))continue
   // Igual peso por concepto y máximo de ocho memorias distintas.
   const datos=Array.from({length:16},(_,i)=>orden[Math.round(i*(orden.length-1)/15)])
   const clave=JSON.stringify(datos)
   if(vistos.has(clave))continue
   vistos.add(clave)
   if(!cache.has(clave)){
    if(cache.size===8)cache.delete(cache.keys().next().value)
    cache.set(clave,puntuar(datos))
   }
   ensayos.push({nombre:c.nombre,...structuredClone(cache.get(clave))})
   if(ensayos.length===8)break
  }
  const tabla=metodos.map(metodo=>{
   let puntos=0,ganadas=0,perdidas=0
   for(const {resultados:r} of ensayos){
    const t=r[metodo].puntos-r.separar.puntos
    puntos+=t
    if(t>0)ganadas++
    if(t<0)perdidas++
   }
   return {metodo,puntos,ganadas,perdidas}
  })
  const aptas=tabla.filter(t=>t.puntos>=4&&t.ganadas-t.perdidas>=2).sort((a,b)=>b.puntos-a.puntos)
  const metodo=aptas[0]?.metodo??'separar'
  return {metodo,tabla,ensayos}
 }
}
