// Inducción de caminos etiquetados. Ningún nombre de entidad forma parte de
// una hipótesis. Un contraejemplo explícito puede eliminar una ruta completa.
import {crearSemantica72} from './semantica72.mjs'
const clave=s=>s.trim().toLowerCase().normalize('NFC').replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
const etiqueta=s=>typeof s==='string'&&s.trim()&&s.length<=120&&!/[\p{C}]/u.test(s)
function comprobar(ok,t){if(!ok)throw Error(t)}
export function verificarEjemplos72(pares){
 comprobar(Array.isArray(pares)&&pares.length>1&&pares.length<=24&&pares.every(a=>Array.isArray(a)&&
   (a.length===2||a.length===3&&typeof a[2]==='boolean')&&etiqueta(a[0])&&etiqueta(a[1])),
   'Da entre 2 y 24 pares de nombres. El tercer elemento opcional es un booleano.')
 const si=pares.filter(x=>x[2]!==false)
 comprobar(new Set(si.map(a=>clave(a[0]))).size>=2,'Necesito al menos dos ejemplos positivos con orígenes distintos.')
}
function caminos(g,s,presupuesto){
 const m=new Map(),copia=crearSemantica72()
 copia.cargar(g.exportar())
 for(const f of copia.vigentes()){
  if(!f.positivo||copia.consulta(f.sujeto,f.relacion,f.objeto).valor!==true)continue
  const a=clave(f.sujeto),b=clave(f.objeto)
  for(const [origen,fin,direccion,texto] of [[a,b,1,f.objeto],[b,a,-1,f.sujeto]]){
   if(!m.has(origen))m.set(origen,[])
   m.get(origen).push({fin,paso:[f.relacion,direccion],texto,evidencia:f.id})
  }
 }
 const inicio=clave(s),abiertos=[{nodo:inicio,visitados:[inicio],via:[],ids:[]}],salidas=new Map()
 for(const {nodo,visitados,via,ids} of abiertos){
  if(via.length>=4)continue
  for(const e of m.get(nodo)??[]){
   comprobar(--presupuesto.n>=0,'La búsqueda superó 12.000 expansiones. Se conserva la incertidumbre.')
   if(visitados.includes(e.fin))continue
   const ruta=[...via,e.paso],k=JSON.stringify(ruta),prueba=[...ids,e.evidencia]
   if(!salidas.has(k))salidas.set(k,new Map())
   salidas.get(k).set(e.fin,{valor:e.texto,ids:prueba})
   abiertos.push({nodo:e.fin,visitados:[...visitados,e.fin],via:ruta,ids:prueba})
  }
 }
 return salidas
}
export function abstraer72(g,pares){
 verificarEjemplos72(pares)
 const vistos=new Map(),limite={n:12000},pos=pares.filter(x=>x[2]!==false),neg=pares.filter(x=>x[2]===false)
 let comunes
 for(const [s,o] of pos){
  const a=clave(s),b=clave(o)
  if(!vistos.has(a))vistos.set(a,caminos(g,a,limite))
  const rutas=vistos.get(a)
  comunes=(comunes??[...rutas.keys()]).filter(k=>rutas.get(k)?.has(b))
 }
 const refutadas=[]
 for(const [s,o] of neg){
  const a=clave(s),b=clave(o)
  if(!vistos.has(a))vistos.set(a,caminos(g,a,limite))
  const rutas=vistos.get(a)
  const malas=comunes.filter(k=>rutas.get(k)?.has(b))
  for(const k of malas)refutadas.push({ruta:JSON.parse(k),contraejemplo:[s,o]})
  comunes=comunes.filter(k=>!malas.includes(k))
 }
 comprobar(comunes.length<=64,'Demasiadas relaciones compatibles. Hace falta otro ejemplo.')
 return {estado:comunes.length?'hipotesis':'sin ajuste',rutas:comunes.map(k=>JSON.parse(k)),refutadas,
  soporte:new Set(pos.map(x=>clave(x[0]))).size}
}
export function proyectar72(modelo,g,s){
 comprobar(etiqueta(s),'Se requiere una entidad.')
 const rutas=caminos(g,s,{n:12000}),soluciones=new Map(),prueba=[]
 let faltan=0
 for(const via of modelo.rutas){
  const r=rutas.get(JSON.stringify(via))
  if(!r){faltan++;continue}
  for(const [o,v] of r){
   soluciones.set(o,v.valor)
   prueba.push({via,...v})
  }
 }
 const n=soluciones.size
 if(n!==1||faltan)return {estado:n>1?'ambiguo':'desconocido',valor:null,confianza:0,evidencia:prueba,
   pregunta:n>1?'¿Qué ejemplo distingue las salidas propuestas?':'¿Qué vínculos faltan en la historia de destino?'}
 return {estado:'hipotesis',valor:[...soluciones.values()][0],confianza:Math.min(.75,.4+.05*modelo.soporte),evidencia:prueba}
}
export function relacion72(d,k,g,s){
 const r=d?.relaciones?.find(v=>v.nombre===k),h=d?.historias?.find(v=>v.nombre===r?.historia)
 comprobar(r&&h,'Falta el aprendizaje relacional.')
 const origen=crearSemantica72()
 origen.cargar(h.grafo)
 const modelo=abstraer72(origen,r.pares)
 return s===undefined?modelo:proyectar72(modelo,g,s)
}
