// En un genitivo anidado se resuelve antes el argumento más interno.
// Para la ubicación se conservan las etiquetas de cada contenedor.
// No hay búsqueda por la respuesta, sólo por el origen y la relación.
import {leer,respuesta,incierto,hay,det,nombre} from './baseEventoContextual73.mjs'
const de=k=>k==='de'||k==='del'
const ruido=t=>det.test(t.k)||/^(?:unic[oa]s?|sol[oa]|actual|cada|ahora|actualmente|exactamente)$/.test(t.k)
const depurar=ts=>{
 let i=0
 while(ts[i]&&ruido(ts[i]))i++
 return ts.slice(i)
}
function clave(ts){
 const a=depurar(ts)
 const r=[]
 for(const t of a){
  if(ruido(t))continue
  r.push(de(t.k)?'de':t.k)
 }
 return r.join(' ')
}
const superficie=ts=>depurar(ts).map(t=>t.t).join(' ')
const variable=ts=>hay(ts,/^(?:lo|algo|otros?|otras?|aun|distint[oa]|nuev[oa]|alguien|desconocid[oa]|pendiente|dos|varios|uno|una|ambos|alguno|nadie|que|o)$/)
const rasgo=t=>t&&/^(?:es|era|son|fue|sera|llama|llaman)$/.test(t.k)
function relacion(ts,f,aristas){
 const i=ts.findIndex(rasgo)
 if(i<2)return
 let izq=depurar(ts.slice(0,i)),der=depurar(ts.slice(i+1))
 if(izq.at(-1)?.k==='se')izq=izq.slice(0,-1)
 if(der.at(-1)?.k==='ahora')der=der.slice(0,-1)
 const k=izq.findIndex(t=>de(t.k))
 if(k<=0||k>3||k===izq.length-1||!der.length||der.length>5)return
 if(hay(der,/^(?:que|cuando|donde|pero|y|ni)$/))return
 const etiqueta=clave(izq.slice(0,k)),desde=depurar(izq.slice(k+1))
 const cambio=hay(ts,/^(?:ahora|actualmente|nuevo|nueva|corrijo|rectifico)$/)
 const vacio=variable(der)
 aristas.push({etiqueta,desde:clave(desde),destino:vacio?null:der,f,cambio})
}
function contencion(ts,f,aristas){
 const i=ts.findIndex(t=>t.k==='en'||t.k==='dentro')
 if(i<2)return
 const verbo=ts.findIndex(t=>/^(?:estar|guardar|quedar|encontrar|hallar|situar|localizar|ir|viajar|permanecer|vivir|residir|ubicar|alojar|reposar)$/.test(t.v))
 if(verbo<1||verbo>i||i-verbo>3)return
 const origen=depurar(ts.slice(0,verbo-(ts[verbo-1]?.k==='se'?1:0)))
 const destino=depurar(ts.slice(i+(de(ts[i+1]?.k)?2:1)))
 if(!origen.length||!destino.length||origen.length>6||destino.length>6||hay(destino,/^(?:que|donde|pero|y)$/))return
 aristas.push({desde:clave(origen),destino:variable(destino)?null:destino,f,cambio:hay(ts,/^(?:ahora|actualmente|corrijo|rectifico)$/)})
}
// Una subordinada de relativo nombra un enlace orientado. El verbo y
// las clases de origen y destino se obtienen de la declaración.
function relativo(ts,f,aristas){
 const a=depurar(ts),i=a.findIndex(t=>de(t.k))
 const j=a.findIndex((t,k)=>k>i+2&&t.k==='en')
 if(i<1||j<0||!a[j+1]||rasgo(a[j-1]))return
 const destino=depurar(a.slice(j+1))
 const desde=clave(a.slice(i+1,j-1))
 if(!destino.length||!desde||variable(destino))return
 const etiqueta=[destino[0].k,'donde',a[j-1].k,clave(a.slice(0,i))].join(' ')
 aristas.push({desde,etiqueta,destino,f})
}
const contexto=filas=>{
 const aristas=[]
 for(const f of filas){
  let nexo=null,clase=null
  for(const s of f.s.split(/,\s*|\s+(?:y|pero)\s+/iu)){
   let ts=leer(s)
   if(ts.length>26||ts.length<3||hay(ts,incierto)||hay(ts,/^(?:cuando|cada|todos|ninguna?|no|ni|nunca|seria|antes|siempre|sin|mentira)$/))continue
   let loc=ts.findIndex(t=>t.k==='en')
   if(loc>1){
    const verbo=ts.findIndex(t=>/^(?:estar|guardar|quedar|hallar|vivir|viajar)$/.test(t.v))
    if(verbo>0&&verbo<loc)nexo=ts.slice(verbo,loc)
    else if(de(depurar(ts)[1]?.k)&&loc>=4&&!nombre(ts[loc-1]))nexo=[ts[loc-1]]
    if(de(ts[1]?.k)&&clase&&loc>2&&depurar(ts).length===ts.length-1){ts=[ts[0],clase,...ts.slice(1)];loc++}
    const sust=depurar(ts)
    if(de(sust[1]?.k))clase=sust[0]
    if(verbo<0&&nexo&&!ts.slice(0,loc).some(t=>t.forma&&!nombre(t)))ts=[...ts.slice(0,loc),...nexo,...ts.slice(loc)]
   }else nexo=null
   relativo(ts,f,aristas)
   relacion(ts,f,aristas)
   contencion(ts,f,aristas)
  }
 }
 return aristas
}
function opciones(aristas,desde,etiqueta){
 const hs=aristas.filter(h=>h.etiqueta===etiqueta&&h.desde===desde)
 const j=hs.findLastIndex(h=>h.cambio)
 return j>0?hs.slice(j):hs
}
const distintos=hs=>new Set(hs.map(h=>h.destino?clave(h.destino):null))
function localizar(q,aristas){
 const i=q.findIndex(t=>t.k==='que')
 if(i<1||q[i-1].k!=='en'||!q[i+1])return null
 const j=q.findIndex((t,k)=>k>i+1&&/^(?:estar|quedar|encontrar|hallar|viajar|ir|vivir)$/.test(t.v))
 if(j<0||j>i+4)return null
 const campo=depurar(q.slice(i+1,j).filter(t=>t.k!=='se'))
 if(!campo.length||hay(campo,/^(?:lugar|sitio|posicion|momento|fecha|idioma|orden)$/))return null
 let nodo=depurar(q.slice(j+1))
 const vistos=new Set(),usados=[]
 while(nodo.length&&usados.length<16){
  const desde=clave(nodo)
  if(vistos.has(desde))return null
  vistos.add(desde)
  const hs=opciones(aristas,desde)
  usados.push(...hs)
  const obs=usados.map(h=>h.f)
  if(!hs.length||distintos(hs).size>1||!hs[0].destino){
   if(obs.length<2&&!hs.length||!obs.length)return null
   const pregunta='¿En qué '+superficie(campo)+' se encuentra «'+superficie(nodo)+'»?'
   return respuesta(obs,'Contención sin destino único',null,pregunta,distintos(hs).size>1)
  }
  nodo=hs[0].destino
  if(nodo[0]?.raiz!==campo[0].raiz)continue
  let nombre=nodo.slice(1)
  if(de(nombre[0]?.k))nombre=nombre.slice(1)
  if(!nombre.length||usados.length<2)return null
  return respuesta(obs,'Contención transitiva con tipo de destino',superficie(nombre))
 }
 return null
}
// La relación exterior puede tener varios modificadores. Se prueban
// cortes en las preposiciones, sin pasar de seis relaciones.
function encadenar(q,aristas){
 const k=q.findIndex(t=>rasgo(t)||t.k==='tiene')
 if(k<0||!hay(q.slice(0,k),/^(?:quien|que|cual|como)$/))return null
 const a=depurar(q.slice(k+1))
 const cortes=a.flatMap((t,i)=>de(t.k)?[i]:[])
 if(cortes.length<2||cortes.length>6)return null
 const buscar=(ts,n=0)=>{
  if(n>=6)return null
  const i=ts.findIndex(t=>de(t.k))
  if(i<0)return {entidad:ts,camino:[]}
  const etiqueta=clave(ts.slice(0,i)),fuente=depurar(ts.slice(i+1))
  if(!fuente.length||!etiqueta)return null
  const directo=opciones(aristas,clave(fuente),etiqueta)
  const parte=directo.length?{entidad:fuente,camino:[]}:buscar(fuente,n+1)
  if(!parte?.entidad)return parte
  let sujeto=clave(parte.entidad)
  let hs=opciones(aristas,sujeto,etiqueta)
  // Los nombres propios pueden llevar un sustantivo de clase en una
  // manifestación y no en otra. Sólo admitir una única clase candidata.
  if(!hs.length&&parte.entidad.length===1&&nombre(parte.entidad[0])){
   const opciones=aristas.filter(h=>h.etiqueta===etiqueta&&h.desde.endsWith(' '+sujeto))
   if(new Set(opciones.map(h=>h.desde)).size===1)hs=opciones
  }
  const camino=[...parte.camino,...hs],incompatible=distintos(hs).size>1
  if(!hs.length||incompatible||!hs[0].destino)return {camino,incompatible,solicitud:
   '¿Qué dato corresponde a «'+etiqueta+'» de «'+superficie(parte.entidad)+'»?'}
  return {camino,entidad:hs[0].destino,nivel:(parte.nivel??0)+1}
 }
 const r=buscar(a)
 if(!r?.camino.length||r.entidad&&r.nivel<2)return null
 if(!r.entidad&&!r.incompatible&&r.camino.length<2&&!aristas.some(h=>h.etiqueta===clave(a.slice(0,cortes[0]))))return null
 return respuesta(r.camino.map(h=>h.f),'Composición de relaciones nominales',
  r.entidad?superficie(r.entidad):null,r.solicitud,r.incompatible)
}
export function vinculosRelato73(pregunta,filas){
 if(!filas.length||pregunta.length>350)return null
 const q=leer(pregunta)
 if(q.length>36||!q.some(t=>de(t.k)||t.k==='en')||hay(q,incierto)||hay(q,/^(?:antes|no|nunca|ni|originalmente)$/))return null
 const aristas=contexto(filas)
 if(!aristas.length)return null
 return localizar(q,aristas)??encadenar(q,aristas)
}
