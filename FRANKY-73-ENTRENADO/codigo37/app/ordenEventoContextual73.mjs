import {extremosOrden73} from './ordenParcial73.mjs'
// Un orden es una familia de permutaciones. La consulta solo recibe un
// valor si todas las permutaciones compatibles dan la misma respuesta.
import {leer,hay,con,claves,nombre,unico,incierto,det,tiempo,respuesta} from './baseEventoContextual73.mjs'
import {ordinales} from './semlexico72.mjs'

function puesto(t){
 if(!t)return null
 if(/^ultim[oa]$/.test(t.k))return -1
 if(/^penultim[oa]$/.test(t.k))return -2
 if(t.k==='primer')return 0
 if(t.k==='tercer')return 2
 const j=ordinales.indexOf(t.k.replace(/a$/,'o'))
 return j<0?null:j
}
const ordinal=t=>puesto(t)!==null
// Una dimensión y su sentido. Los adjetivos sin antónimo conocido se
// comparan únicamente con su propia forma.
const escalas=new Map()
for(const [eje,mas,menos] of [
 ['altura','alto alta altos altas altura','bajo baja bajos bajas'],
 ['edad','mayor viejo vieja edad','menor joven'],
 ['peso','pesado pesada peso','ligero ligera liviano liviana'],
 ['velocidad','rapido rapida veloz velocidad','lento lenta'],
 ['tamaño','grande tamaño','pequeño pequeña'],
 ['longitud','largo larga longitud','corto corta']
]){
 for(const w of mas.split(' '))escalas.set(w,{eje,signo:1})
 for(const w of menos.split(' '))escalas.set(w,{eje,signo:-1})
}
function comparativo(xs){
 const i=xs.findIndex(t=>/^(?:mas|menos|mayor|menor)$/.test(t.k))
 if(i<0)return null
 const t=/^(?:mas|menos)$/.test(xs[i].k)?xs[i+1]:xs[i]
 if(!t||t.n!==null||/^(?:que|de|del|a|al)$/.test(t.k))return null
 const {eje,signo}=escalas.get(t.k)??{eje:t.k,signo:1}
 return {eje,signo:signo*(xs[i].k==='menos'?-1:1),i}
}
const temporal=/^(?:antes|despues|detras|delante|precede|antecede|sigue|anterior|posterior)$/
const verboOrden=/^(?:salir|entrar|ir|partir|pasar|quedar|terminar|llegar|venir|correr|leer|ser|estar|empezar|cerrar|abrir|iniciar|encabezar|participar|acabar|seguir)$/
const nexo=/^(?:de|del|que|a|al|en|justo|inmediatamente|mucho|muy|se|le|tambien|unicamente|solo)$/
function etiqueta(xs){
 const ts=xs.filter(t=>!det.test(t.k)&&!nexo.test(t.k)&&!tiempo.test(t.k)&&(!verboOrden.test(t.v)||nombre(t)))
 if(!ts.length||ts.length>4||hay(ts,/^(?:o|y|otros?|otras?|todos?|todas?|cada|demas|uno|una|alguien|alguno|alguna)$/))return null
 return ts.at(-1)
}
function relacion(xs){
 let c=comparativo(xs),i,j,eje,signo
 if(c){
  ;({i,eje,signo}=c)
  j=xs.findIndex((t,k)=>k>i&&t.k==='que')
  if(j<0)return null
 }else{
  i=xs.findIndex(t=>temporal.test(t.k)||t.v==='superar')
  if(i<=0)return null
  j=i
  eje='orden'
  signo=/^(?:despues|detras|sigue|posterior)$/.test(xs[i].k)?-1:1
  if(xs[i].v==='superar'){
   const k=xs.findIndex((t,k)=>k>i&&escalas.has(t.k))
   if(k<0)return null
   j=k
   eje=escalas.get(xs[k].k).eje
  }
 }
 const a=etiqueta(xs.slice(0,i)),cola=xs.slice(j+1),resto=hay(cola,/^(?:otros|otras|demas)$/)
 const b=resto?null:etiqueta(cola)
 if(!a||!b&&!resto)return null
 return {a,b,signo,eje,adyacente:hay(xs,/^(?:justo|inmediatamente)$/)}
}
function lista(f){
 const {xs}=f
 const n=xs.find(t=>t.n>=2&&t.n<=12)?.n
 if(!hay(xs,/^(?:y|e)$/)||hay(xs,/^(?:o|no|ni)$/))return null
 const segmentos=f.s.split(/\s*(?:[,;:]|\s+[ye]\s+)\s*/iu).filter(Boolean).map(leer)
 if(segmentos.length<2)return null
 const miembros=(n?segmentos.slice(-n):segmentos).map(ts=>etiqueta(ts.slice(-1)))
 if(n&&n!==miembros.length||miembros.some(t=>!t||t.n!==null)||unico(miembros.map(t=>t.k)).length!==miembros.length)return null
 if(!n&&!hay(xs,/^(?:solo|solamente|unicamente|hay|son|somos|estan|participan|unicos|unicas)$/))return null
 return {miembros,f}
}
// Los estados parciales se agrupan por conjunto de participantes usados y
// último elemento. Se evalúan 2^n subconjuntos en vez de n! permutaciones.
function posibles(ids,aristas,fijos,pos){
 const n=ids.length,fin=(1<<n)-1
 const previos=ids.map(()=>0),juntos=ids.map(()=>0),dominio=ids.map(()=>fin)
 const bit=k=>1<<ids.indexOf(k)
 for(const [a,b,adyacente] of aristas){
  previos[ids.indexOf(b)]|=bit(a)
  if(adyacente)juntos[ids.indexOf(b)]|=bit(a)
 }
 for(const [k,p,neg] of fijos){
  const i=p<0?n+p:p
  if(i<0||i>=n)return []
  dominio[i]&=neg?~bit(k):bit(k)
 }
 const memoria=new Map()
 function colocar(usados,anterior,i){
  if(usados===fin)return fin
  const clave=usados*(1<<n)+anterior
  if(memoria.has(clave))return memoria.get(clave)
  let salida=0
  for(let libres=dominio[i]&~usados;libres;libres&=libres-1){
   const b=libres&-libres,j=31-Math.clz32(b)
   if((previos[j]&usados)!==previos[j]||juntos[j]&&juntos[j]!==anterior)continue
   const resto=colocar(usados|b,b,i+1)
   if(resto)salida|=i===pos?b:resto
  }
  memoria.set(clave,salida)
  return salida
 }
 const aceptados=colocar(0,0,0)
 return ids.filter((k,i)=>aceptados&(1<<i))
}
function reglaPosicion(q,fs){
 for(const f of fs){
  const {xs}=f,i=xs.findIndex(ordinal)
  if(i<1||!con(xs,'que')||hay(xs,incierto)||con(xs,'no'))continue
  const j=xs.findIndex((t,k)=>k>i&&q.some(u=>u.v===t.v)&&!det.test(t.k)&&!nexo.test(t.k))
  if(j<0)continue
  const cola=xs.slice(j+1).filter(t=>!det.test(t.k))
  if(cola.length!==1||!xs.slice(0,i).some(t=>!det.test(t.k)&&t.k!=='que'&&con(q,t.k)))continue
  return {f,p:puesto(xs[i]),valor:cola[0].t}
 }
 return null
}
export function orden(q,fs){
 const c=comparativo(q),atributo=reglaPosicion(q,fs)
 const inicio=q.some(t=>/^(?:empezar|comenzar|iniciar|abrir|encabezar)$/.test(t.v))
 const fin=q.some(t=>/^(?:cerrar|terminar|acabar)$/.test(t.v))
 const relativo=q.find(t=>/^(?:antes|despues|delante|detras)$/.test(t.k))
 const primero=relativo&&/^(?:antes|delante)$/.test(relativo.k)
 const limite=relativo&&(con(q,'quien')||con(q,'cual'))&&(con(q,'o')||con(q,'entre'))?(primero?0:-1):null
 const meta=atributo?.p??puesto(q.find(ordinal))??limite??(c?c.signo===1?0:-1:inicio?0:fin?-1:null)
 if(meta===null||!hay(q,/^(?:que|quien|cual|como)$/)||con(q,'si'))return null
 const eje=c?.eje??'orden'
 const accion=q.find(t=>t.forma&&verboOrden.test(t.v)&&!/^(?:ser|estar|quedar|ir)$/.test(t.v))
 if(!atributo&&!c&&!inicio&&!fin&&accion&&!fs.some(f=>f.xs.some(t=>t.v===accion.v)))return null
 const relaciones=[],fijos=[],fsUsadas=[],nombres=new Map()
 if(atributo)fsUsadas.push(atributo.f)
 for(const f of fs){
  const {xs}=f
  if(f===atributo?.f||hay(xs,incierto))continue
  const r=relacion(xs)
  if(r?.eje===eje&&!con(xs,'no')){
   relaciones.push(r)
   fsUsadas.push(f)
   nombres.set(r.a.k,r.a.t)
   if(r.b)nombres.set(r.b.k,r.b.t)
  }
  if(c||r||con(xs,'que'))continue
  const ord=xs.find(ordinal),verbo=xs.find(t=>t.forma&&verboOrden.test(t.v))
  if(!verbo)continue
  const p=puesto(ord)??(/^(?:cerrar|acabar)$/.test(verbo.v)?-1:/^(?:abrir|encabezar|iniciar)$/.test(verbo.v)?0:null)
  if(p===null)continue
  const quien=xs.filter(nombre)
  if(quien.length!==1)continue
  nombres.set(quien[0].k,quien[0].t)
  fsUsadas.push(f)
  fijos.push([quien[0].k,p,con(xs,'no')])
 }
 const listas=fs.map(lista).filter(Boolean).filter(({miembros,f})=>
  miembros.some(t=>nombres.has(t.k))||atributo&&miembros.some(t=>con(q,t.k))||
  !c&&!nombres.size&&f.xs.some(t=>con(q,t.k)&&!det.test(t.k)&&!nexo.test(t.k)&&!tiempo.test(t.k)&&t.k!=='y'))
 if(listas.length>1)return null
 const grupo=listas[0]
 if(!grupo&&(!relaciones.length||relaciones.some(r=>!r.b)))return null
 if(grupo){
  if([...nombres].some(([k])=>!grupo.miembros.some(t=>t.k===k)))return null
  if(!relaciones.length&&!fijos.length&&!atributo&&!inicio&&!fin)return null
  fsUsadas.push(grupo.f)
  for(const t of grupo.miembros)nombres.set(t.k,t.t)
 }
 const ids=[...nombres.keys()]
 if(ids.length<2||ids.length>24||meta>=ids.length||meta< -ids.length)return null
 const objetivo=ids.filter(k=>con(q,k))
 if(limite!==null&&objetivo.length<2)return null
 if(atributo&&objetivo.length!==1||!atributo&&objetivo.length===1)return null
 if(c&&q.some(t=>t.n>=2&&t.n!==ids.length))return null
 const aristas=relaciones.flatMap(r=>(r.b?[r.b.k]:ids.filter(k=>k!==r.a.k))
  .map(b=>r.signo>0?[r.a.k,b,r.adyacente]:[b,r.a.k,r.adyacente]))
 // Una pregunta por un subconjunto pide su extremo relativo. Sin
 // comparar a todos los candidatos entre sí, se comprueba qué candidatos
 // podrían adelantarse a los demás en alguna extensión válida del orden.
 const simple=(meta===0||meta===-1)&&!fijos.length&&aristas.every(a=>!a[2])
 if(!simple&&ids.length>10)return null
 let resultados=simple?extremosOrden73(ids,aristas,objetivo.length>1?objetivo:ids,meta===0):
  posibles(ids,aristas,fijos,meta<0?ids.length+meta:meta)
 if(!simple&&(c||limite!==null||meta===0||meta===-1)&&objetivo.length>1&&resultados.length){
  resultados=objetivo.filter(a=>{
   const extras=objetivo.filter(b=>a!==b).map(b=>meta===0?[a,b]:[b,a])
   return posibles(ids,[...aristas,...extras],fijos,0).length>0
  })
 }
 if(c&&!objetivo.length){
  const sustantivo=q[c.i-1]
  if(sustantivo&&!det.test(sustantivo.k)&&!sustantivo.forma&&
    !/^(?:quien|cual|que|el|la|son|es)$/.test(sustantivo.k)&&
    !fs.some(f=>f.xs.some(t=>t.raiz===sustantivo.raiz))&&!grupo)return null
 }
 const metodo='Restricciones de '+eje+' y posición solicitada'
 if(!resultados.length)return respuesta(fsUsadas,metodo,null,'¿Qué dato del orden hay que corregir?',true)
 if(resultados.length!==1||atributo&&resultados[0]!==objetivo[0]){
  const opciones=new Intl.ListFormat('es').format(resultados.map(k=>nombres.get(k)))
  const pedir=c?'¿Cómo se comparan '+opciones+' en cuanto a '+eje+'?':
   atributo?'¿Puedes indicar el orden para saber qué posición corresponde a «'+nombres.get(objetivo[0])+'»?':
   '¿Qué orden siguen '+opciones+'?'
  return respuesta(fsUsadas,metodo,null,pedir)
 }
 return respuesta(fsUsadas,metodo,atributo?.valor??nombres.get(resultados[0]))
}
