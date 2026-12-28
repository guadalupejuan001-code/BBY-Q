// El portador y el lugar se actualizan al consumir cada evento. Si el
// destino queda indeterminado, se invalida el anterior sin reemplazarlo
// por una mención posterior que no sea un movimiento.
import {partes,hay,con,claves,unico,nombre,tiempo,det,incierto,sinIdentificar,respuesta} from './baseEventoContextual73.mjs'
import {descarte} from './descarteEventoContextual73.mjs'

const tener=/^(?:tener|conservar|poseer|guardar|llevar|custodiar|recibir|sostener|recoger|tomar|coger|agarrar)$/
const entrega=/^(?:dar|pasar|prestar|entregar|regalar|ceder|vender|devolver|mandar|enviar|llevar|transferir|confiar)$/
const baja=/^(?:perder|dejar|abandonar|tirar|soltar|extraviar|romper)$/
const mover=/^(?:mover|cambiar|trasladar|guardar|colocar|ubicar|depositar|poner|dejar|llevar|transportar|meter|esconder|introducir|traer|sacar|retirar|pasar|desplazar|ir|volver|llegar|viajar|entrar|salir|regresar)$/
const pronombre=/^(?:lo|la|los|las)$/
const negativo=/^(?:no|nunca|tampoco|ni)$/
const rectifica=/^(?:ahora|luego|despues|actualmente|entonces|finalmente|corrijo|rectifico|perdon|hoy)$/
const identificador=ts=>ts.filter(t=>!det.test(t.k)&&!tiempo.test(t.k)&&!/^(?:ya|solo|me|le|se|lo|yo|el|ella|a|al|de|del|por|favor)$/.test(t.k))
function referencia(xs){
 const a=identificador(xs)
 if(!a.length||a.length>5||hay(a,sinIdentificar)||hay(a,/^(?:y|o|donde|alli|aqui|mismo|misma|sitio|lugar|persona|mano|manos)$/))return null
 return {k:claves(a),t:xs.slice(+det.test(xs[0]?.k)).filter(t=>!tiempo.test(t.k)).map(t=>t.t).join(' ')}
}
function transferir(q,fs){
 if(!con(q,'quien')||!q.some(t=>tener.test(t.v))||hay(q,/^(?:cuando|antes|al|principio|inicialmente|ayer|si|mas|menos|mayor|menor)$/))return null
 const id=q.findIndex(t=>tener.test(t.v))
 const objeto=identificador(q.slice(id+1))
 if(!objeto.length)return null
 const ancla=xs=>objeto.every(t=>con(xs,t.k))
 const historia=[]
 let titular=null,conflicto=false,anterior=null,otraReferencia=null
 for(const f of fs){
  if(hay(f.xs,incierto))continue
  for(const xs of partes(f)){
   const i=xs.findIndex(t=>tener.test(t.v)||entrega.test(t.v)||baja.test(t.v)||
    /^(?:empezar|comenzar|iniciar|quedar)$/.test(t.v)&&con(xs,'con'))
   if(i<0)continue
   const antes=xs.slice(0,i),v=xs[i].v
   const j=xs.findIndex((t,j)=>j!==i&&/^(?:a|al)$/.test(t.k))
   const origen=antes.filter((t,k)=>nombre(t)&&(j<0||k!==j+1)&&!objeto.some(x=>x.k===t.k)&&t.v!=='haber')
   const directo=ancla(xs)
   const elipsis=historia.length&&pronombre.test(antes.at(-1)?.k)||historia.length&&pronombre.test(antes.at(-2)?.k)&&antes.at(-1).v==='haber'
   if(!directo&&!elipsis){
    if(historia.length&&!hay(xs,negativo)&&origen[0]?.k===titular?.k&&identificador(xs.slice(i+1)).length)otraReferencia=f
    continue
   }
   if(directo)otraReferencia=null
   if(elipsis&&!directo&&otraReferencia&&entrega.test(v)){
    return respuesta([...historia,otraReferencia,f],'Referencia ambigua en una entrega',null,'¿Qué objeto se entregó a continuación?')
   }
   if(!directo&&origen.length&&titular&&origen[0].k!==titular.k)continue
   if(hay(xs,negativo)){
    if(directo&&origen.length===1&&origen[0].k===titular?.k&&v==='tener'){
     titular=null
     historia.push(f)
    }
    continue
   }
   if(origen.length>1)return null
   const transfiere=entrega.test(v)&&(v!=='llevar'||j>=0)
   if(!directo&&!transfiere&&!baja.test(v)&&!tener.test(v))continue
   if(!transfiere&&!origen.length&&!baja.test(v))continue
   const dado=origen[0]
   if(!directo&&anterior&&!dado&&anterior!==titular?.k&&v!=='devolver')return null
   historia.push(f)
   if(transfiere){
    const destino=xs[j+1]
    if(dado&&titular&&dado.k!==titular.k){conflicto=true;continue}
    anterior=titular?.k??dado?.k
    titular=j>=0&&nombre(destino)&&!hay(xs,/^(?:o|u)$/)?destino:null
   }else if(baja.test(v)){
    anterior=null
    titular=null
   }else{
    if(titular&&dado.k!==titular.k&&v!=='recibir'&&!hay(f.xs,rectifica))conflicto=true
    if(hay(f.xs,rectifica))conflicto=false
    titular=dado
    anterior=null
   }
  }
 }
 if(!historia.length)return null
 const texto=q.slice(id+1).filter(t=>!tiempo.test(t.k)).map(t=>t.t).join(' ')
 const pedir=conflicto?'¿Cuál es el dato correcto sobre quién tiene '+texto+'?':
  '¿Quién recibió '+texto+' en el último cambio de manos?'
 return respuesta(historia,'Seguimiento del portador de '+texto,conflicto?null:titular?.t??null,titular&&!conflicto?'':pedir,conflicto)
}
function relacionLocal(xs){
 let i=xs.findLastIndex(t=>/^(?:en|junto|sobre|dentro|debajo|encima|bajo|hacia|hasta|a|al)$/.test(t.k))
 const salida=i<1&&xs.some(t=>/^(?:retirar|sacar|salir|mover|trasladar)$/.test(t.v))
 if(salida){
  i=xs.findIndex(t=>/^(?:de|del|desde)$/.test(t.k))
  if(i<0)i=xs.length
 }
 if(i<1)return null
 const lugar=salida?null:referencia(xs.slice(i+1))
 const j=xs.findIndex((t,j)=>j<i&&(mover.test(t.v)||/^(?:tener|haber|estar|quedar|encontrar|hallar|seguir)$/.test(t.v)))
 const movimiento=j>=0&&mover.test(xs[j].v)
 const fin=/^(?:junto|dentro|debajo|encima)$/.test(xs[i-1]?.k)?i-1:i
 const desde=xs.findIndex((t,k)=>k>j&&k<fin&&/^(?:de|del|desde)$/.test(t.k)&&movimiento&&/^(?:a|al|hasta|hacia)$/.test(xs[i].k))
 const objeto=xs.slice(j+1,desde>0?desde:fin)
 const sujeto=xs.slice(0,j)
 const auto=j>=0&&/^(?:ir|volver|llegar|viajar|entrar|salir|regresar)$/.test(xs[j].v)
 const nombreObjeto=j<0?objeto:auto||!identificador(objeto).length?sujeto:objeto
 const elipsis=j>=0&&movimiento&&!auto&&!identificador(objeto).length&&sujeto.some(t=>pronombre.test(t.k))
 const entidad=elipsis?null:referencia(nombreObjeto)
 return {entidad,lugar,movimiento,elipsis,verbo:j>=0,marcado:hay(xs,rectifica)}
}
function localizar(q,fs){
 const inversa=hay(q,/^(?:que|cual|quien)$/)&&q.some(t=>/^(?:haber|estar|quedar|encontrar)$/.test(t.v))&&con(q,'en')&&!con(q,'donde')
 if(!inversa&&!con(q,'donde')||hay(q,/^(?:si|antes|ayer|principio|inicialmente|hacia|cuando|dentro|material|idioma|ciudad|isla|pais|color|rumbo)$/))return null
 const consulta=inversa?referencia(q.slice(q.findLastIndex(t=>t.k==='en')+1)):
  referencia(q.slice(q.findLastIndex(t=>/^(?:estar|tener|quedar|encontrar|guardar|poner|dejar|hallar)$/.test(t.v))+1))
 if(!consulta)return null
 const mapa=new Map()
 let ultimo=null,modificaciones=0
 for(const f of fs){
  const {xs}=f
  const intercambio=xs.some(t=>/^(?:intercambiar|permutar)$/.test(t.v)||/^(?:intercambi|permut)(?:e|o|aron|amos|an|a)$/.test(t.k))||
   xs.some(t=>t.v==='cambiar')&&hay(xs,/^(?:sitio|lugar|posicion|puestos|otra|otro)$/)
  const cambio=xs.some(t=>mover.test(t.v))
  if(intercambio&&mapa.size>=2&&!hay(xs,negativo)&&!hay(xs,incierto)){
   let par=[...mapa.values()].filter(d=>con(xs,d.entidad.k))
   if(!par.length&&mapa.size===2&&(hay(xs,/^(?:dos|ambos|ambas|entre|otro|otra|los|las)$/)||inversa&&q.some(t=>xs.some(x=>x.raiz===t.raiz))))par=[...mapa.values()]
   if(par.length!==2)return null
   const [a,b]=par
   const antiguo=a.lugar
   a.lugar=b.lugar
   b.lugar=antiguo
   a.usados=b.usados=unico([...a.usados,...b.usados,f])
   modificaciones++
   continue
  }
  if(cambio&&mapa.size&&(hay(xs,/^(?:ignoro|desconozco|nadie|alguien)$/)||/\bno (?:se|sabemos|recuerdo)\b/.test(claves(xs)))&&
   !hay(xs,/^(?:en|hacia|hasta|al)$/)){
   for(const d of mapa.values()){
    d.lugar=null
    d.usados.push(f)
   }
   modificaciones++
   continue
  }
  if(hay(xs,incierto)||hay(xs,negativo))continue
  const piezas=partes(f)
  let coordinada=false
  for(const ts of piezas){
   const r=relacionLocal(ts)
   if(!r||!r.verbo&&!coordinada)continue
   const entidad=r.entidad??(r.elipsis?ultimo:null)
   if(!entidad)continue
   const anterior=mapa.get(entidad.k)
   if(anterior&&!r.marcado&&!r.movimiento&&anterior.lugar?.k!==r.lugar?.k)anterior.conflicto=true
   const usados=anterior?[...anterior.usados,f]:[f]
   mapa.set(entidad.k,{entidad,lugar:r.lugar,usados,conflicto:!r.movimiento&&!r.marcado&&anterior?.conflicto})
   ultimo=entidad
   coordinada=true
   if(r.movimiento||anterior)modificaciones++
  }
 }
 if(!mapa.size)return null
 if(inversa){
  if(mapa.size<2||!modificaciones&&!fs.some(f=>con(f.xs,'donde')&&f.xs.some(t=>t.v==='dejar')))return null
  const resultados=[...mapa.values()].filter(d=>d.lugar?.k===consulta.k)
  if(resultados.length===1&&!resultados[0].conflicto)return respuesta(resultados[0].usados,'Consulta inversa del lugar actual',resultados[0].entidad.t)
  if(resultados.length>1||![...mapa.values()].some(d=>!d.lugar))return null
  return respuesta([...mapa.values()].flatMap(d=>d.usados),'Cambio sin destino conocido',null,'¿Qué quedó en '+q.slice(q.findLastIndex(t=>t.k==='en')+1).map(t=>t.t).join(' ')+' después del último movimiento?')
 }
 let d=mapa.get(consulta.k)
 if(!d||!modificaciones&&!d.conflicto)return null
 const usados=[],vistos=new Set()
 while(d){
  usados.push(...d.usados)
  const ciclo=vistos.has(d.entidad.k)
  if(ciclo||d.conflicto||!d.lugar)return respuesta(usados,'Ubicaciones sucesivas',null,'¿Dónde quedó «'+d.entidad.t+'» tras el último cambio?',!!d.conflicto||ciclo)
  vistos.add(d.entidad.k)
  if(!mapa.has(d.lugar.k))return respuesta(usados,'Ubicaciones sucesivas de '+consulta.t,d.lugar.t)
  d=mapa.get(d.lugar.k)
 }
 return null
}
export function lugar(q,fs){
 if(con(q,'si'))return null
 return transferir(q,fs)??descarte(q,fs)??localizar(q,fs)
}
