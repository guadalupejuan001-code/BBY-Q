// Observaciones locales con papeles independientes del orden de mención.
// Una cantidad indefinida conserva su unidad y su fuente, nunca vale cero.
import {cantidad56,sustantivo56} from './numero56.mjs'
import {lemas56,participio56,conjugar56} from './verbos56.mjs'
import {normal59} from './indice59.mjs'
import {resultado} from './semrespuesta72.mjs'
import {magnitudes72} from './magnitudes72.mjs'

const grupo=s=>new Set(s.split(' '))
const hay=(xs,g)=>xs.some(x=>g.has(x.k))
const verbo=(xs,g)=>xs.some(x=>g.has(x.v))
const riesgo=grupo('nunca ni tampoco quizas quiza tal si puede podria aproximadamente casi excepto salvo supongo creo imagina o parece probablemente rondan alrededor')
const desconocida=grupo('algunas algunos varios varias unos unas bastantes muchos muchas pocos pocas')
const cardinal=grupo('cuantas cuantos cuanto cuanta')
const nexos=grupo('a al del en entre por con de para desde sin mas menos cada el la los las que y')
const participios=new Map(lemas56().map(v=>[normal59(participio56(v)),normal59(v)]))
function compactar(xs){
 const r=[]
 for(let i=0;i<xs.length;i++){
  let x=xs[i]
  if(x.n!==null||x.k==='ciento'){
   let j=i+1
   while(j<xs.length&&j-i<9&&(xs[j].n!==null||['ciento','y'].includes(xs[j].k)))j++
   for(;j>i+1;j--){
    const t=xs.slice(i,j).map(a=>a.t).join(' '),n=cantidad56(t)
    if(n!==null){x={...x,t,k:normal59(t),n};i=j-1;break}
   }
   if(xs[i+1]?.raiz==='docena'&&xs[i+2]?.k==='de'){
    x={...x,n:x.n*12}
    i+=2
   }
  }else if(desconocida.has(x.k)){
   x={...x,indef:true}
   if(cardinal.has(xs[i+1]?.k))i++
  }else if(r.at(-1)?.v==='haber'&&participios.has(x.k)){
   x={...x,v:participios.get(x.k),forma:r.pop().forma}
  }
  // Verbos regulares ausentes del vocabulario de la versión 56.
  if(!x.v){
   const m=x.k.match(/^(asign|adjudic)(?:a|aron|aran|ara|an|ado)$/u)
   if(m)x={...x,v:m[1]+'ar'}
   else if(/^correspond(?:e|en|io|ieron|era|eran|ia|ian|ido)$/u.test(x.k))x={...x,v:'corresponder'}
  }
  r.push(x)
 }
 return r
}
const cuantifica=x=>x.n!==null||x.indef
const nombre=x=>x&&!cuantifica(x)&&!nexos.has(x.k)&&!x.forma
const determinante=grupo('los las estos estas esos esas mis nuestras nuestros sus')
function cantidad(xs,i){
 let j=i+1
 if(xs[j]?.k==='de'&&determinante.has(xs[j+1]?.k))j+=2
 const u=nombre(xs[j])?xs[j]:null
 return {i,n:xs[i].n,u}
}
function observaciones(filas,leer,neutros){
 const es=[]
 for(const f of filas){
  if(/\d[,.]\d|[-−+]\d|\d%/u.test(f.s))return null
  for(const s of f.s.replace(/(\d):(?=\d)/gu,'$1 h ').split(/[,;]/u)){
   const tokens=leer(s)
   if(tokens.length>=96||hay(tokens,riesgo))return null
   const xs=compactar(tokens)
   let desde=0
   for(let j=0;j<=xs.length;j++){
    if(j<xs.length&&(!['y','pero','luego'].includes(xs[j].k)||xs[j].k==='y'&&
     (xs[j+1]?.n!=null||['media','cuarto'].includes(xs[j+1]?.k))))continue
    let a=xs.slice(desde,j)
    desde=j+1
    const neg=a.findIndex(x=>x.k==='sin'||x.k==='no')
    if(neg>=0){
     // Solo es neutra una exclusión explícita del ajuste que se está midiendo.
     const fin=a.slice(neg+1).filter(x=>!['que','hay','hubo','ningun','ninguna','ninguno'].includes(x.k))
     if(fin.length!==1||!neutros.has(fin[0].raiz)&&!neutros.has(fin[0].v))return null
     a=a.slice(0,neg)
    }
    if(!a.length)continue
    const ns=a.flatMap((x,i)=>cuantifica(x)&&a[i-1]?.k!=='cada'?[cantidad(a,i)]:[])
    es.push({xs:a,f,ns,orden:es.length})
    if(es.length>64||ns.some(z=>z.n!==null&&!Number.isSafeInteger(z.n)))return null
   }
  }
 }
 return es
}
const fuentes=es=>[...new Set(es.map(e=>e.f))].sort((a,b)=>a.i-b.i||a.j-b.j)
function pedir(es,texto){
 const evidencia=fuentes(es).map(f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo:'dato pendiente'}))
 return resultado('ambiguo',null,texto,evidencia,0,texto)
}
function cuantas(u){
 const x=u&&sustantivo56(u.t)
 return x?(x.genero==='f'?'Cuántas ':'Cuántos ')+x.plural:'Cuántas unidades'
}
const preguntaUnidad=q=>{
 const x=q[q.findIndex(x=>cardinal.has(x.k))+1]
 return nombre(x)&&!['me','nos','le','les','yo','dinero'].includes(x.k)?x:null
}
const compra=grupo('comprar pedir adquirir encargar reservar necesitar llevar querer')
const comercial=grupo('pagar costar valer gastar abonar')
const divisas=grupo('euro dolar libra yen sol peso franco real')
const tarifas=grupo('costar valer')
const ajustes=grupo('descuento rebaja impuesto recargo oferta promocion comision envio')
function precio(es,q,api){
 const tasas=[],pedidos=[]
 for(const e of es){
  const {xs,ns}=e
  if(xs.some(x=>ajustes.has(x.raiz)))return null
  const j=xs.findIndex(x=>tarifas.has(x.v))
  if(j>=0){
   const k=xs.findIndex(x=>x.k==='cada'),p=ns.filter(x=>divisas.has(x.u?.raiz))
   if(p.length!==1)return null
   const producto=k>=0?xs[k+1]:xs[0]?.n===1?xs[1]:null
   if(!producto||producto.n!==null&&producto.n!==1||ns.some(n=>n!==p[0]&&n.n!==1))return null
   const sujeto=k>j&&nombre(xs[j-1])?xs[j-1]:null
   tasas.push({...e,...p[0],producto:producto.n===1?sujeto:producto})
  }else if(verbo(xs,compra)){
   if(ns.length!==1||!ns[0].u||divisas.has(ns[0].u.raiz))return null
   pedidos.push({...e,...ns[0]})
  }
 }
 if(tasas.length!==1||pedidos.length!==1||hay(q,grupo('cada unidad unitario')))return null
 const [a]=tasas,[b]=pedidos,u=preguntaUnidad(q)
 if(a.producto&&a.producto.raiz!==b.u.raiz||u&&u.raiz!==a.u.raiz)return null
 if(q.some(x=>x.n!==null&&x.n!==b.n))return null
 const pedido=b.xs.find(x=>compra.has(x.v)||x.v==='ir')
 if(pedido?.forma?.persona!==1&&!b.xs.some(x=>/^\p{Lu}/u.test(x.t)&&q.some(y=>x.k===y.k)))return null
 if(q.some(x=>nombre(x)&&!cardinal.has(x.k)&&!['me','nos','total','dinero','todo','juntos','juntas'].includes(x.k)&&
     x.raiz!==a.u.raiz&&x.raiz!==b.u.raiz&&!b.xs.some(y=>x.k===y.k)))return null
 if(b.n===null)return pedir([a,b],'¿'+cuantas(b.u)+' quieres comprar?')
 if(a.n===null)return pedir([a,b],'¿Cuánto cuesta cada unidad?')
 const valor=a.n*b.n
 if(!Number.isSafeInteger(valor))return null
 const moneda=sustantivo56(a.u.t)
 const unidad=valor===1?moneda?.singular:moneda?.plural
 const r=api.prueba(fuentes([a,b]),'precio por unidad multiplicado por cantidad',valor,.79)
 return unidad?resultado(r.estado,valor,valor+' '+unidad+'.',r.evidencia,r.confianza):r
}

const distribuir=grupo('repartir dividir compartir distribuir')
const igualar=grupo('igual iguales equitativamente equitativas equitativos uniformemente')
const total=grupo('tener llevar traer haber comprar reunir juntar preparar conseguir')
const porPersona=grupo('tocar corresponder recibir obtener')
const parte=grupo('tocar corresponder recibir obtener dar quedar llevar')
function reparto(es,q,api){
 if(!verbo(q,parte)||!hay(q,grupo('cada me le nos persona parte'))||hay(q,grupo('total juntos juntas')))return null
 const actos=es.filter(e=>verbo(e.xs,distribuir))
 if(actos.length!==1)return null
 const [acto]=actos
 if(!hay(acto.xs,igualar))return null
 const totales=[],grupos=[]
 for(const e of es){
  for(const n of e.ns){
   const pre=e.xs[n.i-1]
   if(pre?.k==='entre'||pre?.v==='ser'&&pre.forma?.numero==='plural')grupos.push({...e,...n})
   else if(n.u&&(e===acto||verbo(e.xs,total)))totales.push({...e,...n})
   else return null
  }
 }
 if(totales.length>1||grupos.length>1)return null
 const [t]=totales,[g]=grupos,u=preguntaUnidad(q)
 if(!t)return g?pedir([acto,g],u?'¿'+cuantas(u)+' se repartieron en total?':'¿Qué cantidad se repartió en total?'):null
 if(u&&u.raiz!==t.u.raiz)return null
 const usadas=[acto,t,...grupos]
 if(g?.n==null)return pedir(usadas,'¿Entre cuántas personas se hizo el reparto?')
 if(t.n===null)return pedir(usadas,'¿'+cuantas(t.u)+' se repartieron en total?')
 if(!g.n||t.n%g.n)return null
 return api.prueba(fuentes(usadas),'total dividido entre participantes por igual',t.n/g.n,.78)
}

const base=grupo('tener llevar poseer contar')
const entrada=grupo('recibir comprar añadir recuperar obtener ganar conseguir recoger')
const salida=grupo('dar gastar regalar entregar perder vender donar prestar enviar mandar repartir comer consumir sacar')
const resto=grupo('quedar conservar tener sobrar restar llevar')
const ajeno=grupo('tarjeta transferencia efectivo credito debito cada mitad doble tercio')
const preliminares=grupo('yo esta ayer hoy mañana tarde noche principio inicialmente antes luego despues ahora entonces al empezar me le les lo la las los nos')

function saldo(es,q,api){
 if(verbo(q,compra)&&!verbo(q,grupo('llevar'))||!verbo(q,resto)||!q.some(x=>x.k==='me'||x.forma?.persona===1&&x.forma.numero==='singular'))return null
 const estados=[],cambios=[]
 for(const e of es){
  if(hay(e.xs,ajeno))return null
  const verbos=e.xs.filter(x=>base.has(x.v)||entrada.has(x.v)||salida.has(x.v))
  if(!verbos.length){if(e.ns.length)return null;continue}
  const [v]=verbos
  if(verbos.length!==1||e.ns.length!==1||v.forma?.numero!=='singular'||v.forma.persona!==1||
     e.xs.indexOf(v)>=e.ns[0].i||e.xs.some(x=>x.v==='querer'))return null
  if(e.xs.slice(0,e.xs.indexOf(v)).some(x=>!preliminares.has(x.k)))return null
  if(e.xs.some(x=>x.k==='menos'||x.k==='mas'&&e.xs.indexOf(x)<e.ns[0].i))return null
  const a={...e,...e.ns[0],v}
  if(base.has(v.v))estados.push(a)
  else cambios.push(a)
 }
 if(estados.length!==1||!cambios.length)return null
 const [a]=estados,u=preguntaUnidad(q)
 if(!a.u||u&&u.raiz!==a.u.raiz||divisas.has(a.u.raiz)||hay(q,grupo('dinero efectivo antes inicialmente')))return null
 if(cambios.some(c=>c.u&&c.u.raiz!==a.u.raiz))return null
 if(cambios.some(c=>c.orden<a.orden)&&a.v.forma.modo!=='imperfecto'&&!hay(a.xs,anterior))return null
 const usadas=[a,...cambios]
 if(a.n===null)return pedir(usadas,'¿'+cuantas(a.u)+' tenías al principio?')
 let n=a.n
 for(const c of cambios){
  if(c.n===null){
   const accion=conjugar56(c.v.v,'pasado',2,'singular')
   return accion?pedir(usadas,'¿'+cuantas(a.u)+' '+accion+'?'):null
  }
  n+=c.n*(salida.has(c.v.v)?-1:1)
  if(!Number.isSafeInteger(n)||n<0)return null
 }
 return api.prueba(fuentes(usadas),'cantidad inicial y movimientos de '+a.u.raiz,n,.76)
}

const inicio=grupo('empezar comenzar iniciar abrir partir salir arrancar')
const final=grupo('terminar acabar finalizar concluir cerrar llegar')
const duracion=grupo('durar tardar demorar')
const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
const cambiosHora=grupo('adelantar atrasar retrasar posponer aplazar retraso demora pausa descanso interrupcion')
const referencia=grupo('inicio comienzo principio salida partida apertura')
const terminacion=grupo('final fin cierre llegada')
const omitir=grupo('a al que en hora cual cuando el la las los del de dia semana mi me se nos ahora hoy vamos')
function extremo(xs){
 const a=verbo(xs,inicio)||hay(xs,referencia),b=verbo(xs,final)||hay(xs,terminacion)
 return a===b?null:a?'inicio':'final'
}
function etiquetas(xs){
 return xs.filter((x,i)=>!omitir.has(x.k)&&(!x.forma||i===xs.length-1&&['el','la','mi','al'].includes(xs[i-1]?.k))&&
  x.n===null&&!referencia.has(x.k)&&!terminacion.has(x.k))
}
// Las operaciones de semana y reloj siguen a cargo de magnitudes72.
// Solo se reordenan sus dos argumentos. La justificación conserva la fuente original.
function convertir(a,b,q,api,prefijo=''){
 const filas=[a,b].map((e,i)=>({...e.f,s:(i?prefijo:'')+e.xs.map(x=>x.t).join(' ')}))
 return magnitudes72(filas,q,{...api,prueba:(_,metodo,valor,c)=>api.prueba(fuentes([a,b]),metodo,valor,c)})
}
function sujeto(xs){
 const i=xs.findIndex(x=>inicio.has(x.v)||final.has(x.v)||duracion.has(x.v)||x.v==='ser')
 const sujeto=xs.slice(0,i<0?0:i).find(x=>!omitir.has(x.k)&&!preliminares.has(x.k)&&x.n===null)
 if(sujeto)return sujeto
 const j=xs.findIndex((x,k)=>x.k==='de'&&['hora','minuto'].includes(xs[k-1]?.raiz))
 return j>=0?xs[j+1]:null
}
function hora(es,q,api){
 const objetivo=extremo(q)
 if(!objetivo)return null
 const instantes=[],intervalos=[]
 for(const e of es){
  const {xs}=e
  if(xs.some(x=>cambiosHora.has(x.raiz)||cambiosHora.has(x.v)))return null
  const i=xs.findIndex((x,j)=>x.n!==null&&(['la','las'].includes(xs[j-1]?.k)||xs[j+1]?.k==='h'&&xs[j+2]?.n!=null))
  if(i>=0){
   if(!extremo(xs)||xs[i].n>23||xs.some(x=>['hora','minuto'].includes(x.raiz)))return null
   if(xs[i+1]?.k==='h'&&(xs[i+2]?.n==null||xs[i+2].n>59))return null
   instantes.push(e)
  }else if(xs.some(x=>['hora','minuto','min','h'].includes(x.raiz))){
   if(!verbo(xs,duracion)&&!verbo(xs,grupo('ser'))&&!hay(xs,grupo('duracion durante')))return null
   intervalos.push(e)
  }else if(verbo(xs,duracion)||e.ns.length||extremo(xs))return null
 }
 if(instantes.length>1||intervalos.length>1)return null
 const [a]=instantes,[b]=intervalos
 if(!a&&!b)return null
 if(etiquetas(q).some(x=>![a,b].some(e=>e?.xs.some(y=>y.raiz===x.raiz))))return null
 if(!a)return pedir(intervalos,objetivo==='final'?'¿A qué hora empieza la actividad?':'¿A qué hora termina la actividad?')
 if(extremo(a.xs)===objetivo)return null
 if(!b)return pedir([a],'¿Cuánto tiempo dura la actividad?')
 const sa=sujeto(a.xs),sb=sujeto(b.xs)
 if(sa&&sb&&sa.raiz!==sb.raiz)return null
 if(b.xs.some(x=>x.indef))return pedir([a,b],'¿Cuánto tiempo dura exactamente?')
 return convertir(a,b,q,api,verbo(b.xs,duracion)?'':'Dura ')
}
const direccion=grupo('despues antes posterior anterior tarde siguiente previo')
function dia(es,q,api){
 const fechas=es.filter(e=>hay(e.xs,dias))
 const deltas=es.filter(e=>hay(e.xs,direccion)&&e.xs.some(x=>['dia','semana'].includes(x.raiz)))
 if(fechas.length>1||deltas.length!==1)return null
 const [a]=fechas,[b]=deltas
 const objeto=etiquetas(q)
 if(objeto.some(x=>!b.xs.some(y=>y.raiz===x.raiz)))return null
 if(!objeto.length&&q.some(x=>x.v&&!['ser','caer'].includes(x.v)&&!b.xs.some(y=>y.v===x.v)))return null
 if(!a){
  const r=extremo(b.xs)
  if(!r)return null
  return pedir([b],r==='inicio'?'¿Qué día empieza la actividad de referencia?':'¿Qué día termina la actividad de referencia?')
 }
 if(a===b||!extremo(a.xs)||extremo(a.xs)!==extremo(b.xs)||extremo(q)===extremo(a.xs))return null
 return convertir(a,b,q,api)
}

const actual=grupo('ahora actualmente actual nuevo nueva hoy desde')
const anterior=grupo('antes anteriormente anterior primero primera original')
const distinto=grupo('otro otra diferente distinto distinta nuevo nueva')
const asignar=grupo('asignar adjudicar dar corresponder tocar usar ocupar tener cambiar recibir')
const personal=grupo('yo mi me')
const marca=grupo('numero codigo identificador dorsal')
function identificador(es,q,api){
 if(!hay(q,personal)&&!q.some(x=>x.forma?.persona===1))return null
 const etiquetasQ=etiquetas(q).filter(x=>!marca.has(x.k)&&!actual.has(x.k)&&!anterior.has(x.k))
 if(etiquetasQ.length>1||!etiquetasQ.length&&!hay(q,marca))return null
 const estados=[]
 let cambio=false,explicito=false
 for(const e of es){
  const {xs}=e
  if(verbo(xs,grupo('cambiar'))||hay(xs,grupo('cambio sustitucion')))cambio=true
  if(!hay(xs,personal)&&!xs.some(x=>x.forma?.persona===1))continue
  const numero=xs.findIndex(x=>marca.has(x.k))
  const accion=verbo(xs,asignar)
  if(numero<0&&!accion)continue
  const ns=e.ns.filter(n=>!['un','una'].includes(xs[n.i].k))
  if(ns.length>1||ns.length&&ns[0].u&&!['desde','ahora','antes','actualmente','hoy'].includes(ns[0].u.k))return null
  if(!ns.length&&!hay(xs,distinto))continue
  if(numero>=0||ns.length&&etiquetasQ.some(x=>xs[ns[0].i-1]?.raiz===x.raiz))explicito=true
  const previo=hay(xs,anterior)||!hay(xs,actual)&&xs.some(x=>x.forma?.modo==='imperfecto')
  const j=numero>=0?numero:ns[0]?.i
  const recurso=nombre(xs[j-1])?xs[j-1]:xs.find((x,k)=>nombre(x)&&['mi','otra','otro'].includes(xs[k-1]?.k))
  estados.push({...e,previo,n:ns[0]?.n??null,recurso})
 }
 if(!explicito||estados.length!==2||etiquetasQ.some(x=>!estados.some(e=>e.xs.some(y=>x.raiz===y.raiz))))return null
 const recursos=new Set(estados.map(e=>e.recurso?.raiz).filter(Boolean))
 if(recursos.size>1)return null
 const pasados=estados.filter(e=>e.previo)
 if(pasados.length>1||!pasados.length&&!cambio&&!hay(estados[1].xs,actual))return null
 const antes=pasados[0]??estados[0],despues=estados.find(e=>e!==antes)
 const elegido=hay(q,anterior)?antes:despues
 if(elegido.n===null)return pedir(estados,elegido===antes?'¿Qué número tenías antes?':'¿Qué número te asignaron ahora?')
 return api.prueba(fuentes(estados),'identificador asignado según su vigencia',elegido.n,.75)
}

const pausas=grupo('pausa descanso interrupcion')
const sinResto=grupo('dejar sobrar sobre sobrante')
const vacio=new Set()
export function medidas72(filas,pregunta,api){
 if(!filas.length||filas.length>24||pregunta.length>=96||hay(pregunta,riesgo))return null
 const q=compactar(pregunta)
 let resolver,neutros=vacio
 if(hay(q,cardinal)){
  if(verbo(q,comercial)){resolver=precio;neutros=ajustes}
  else if(verbo(q,parte)&&(verbo(q,porPersona)||hay(q,grupo('cada')))){
   resolver=reparto;neutros=sinResto
  }else if(verbo(q,resto))resolver=saldo
 }else if(hay(q,grupo('hora cuando'))&&extremo(q)){resolver=hora;neutros=pausas}
 else if(hay(q,grupo('dia semana')))resolver=dia
 else if(hay(q,grupo('que cual'))&&(hay(q,marca)||hay(q,actual)||hay(q,anterior)))resolver=identificador
 if(!resolver||hay(q,grupo('no sin'))||resolver!==precio&&q.some((x,i)=>x.n!==null&&q[i-1]?.k!=='cada'))return null
 const es=observaciones(filas,api.leer,neutros)
 if(!es?.length)return null
 const conocidos=new Set(es.flatMap(e=>e.xs.map(x=>x.raiz)))
 if(q.some((x,i)=>i&&/^\p{Lu}/u.test(x.t)&&!x.v&&x.n===null&&!conocidos.has(x.raiz)))return null
 return resolver(es,q,api)
}
