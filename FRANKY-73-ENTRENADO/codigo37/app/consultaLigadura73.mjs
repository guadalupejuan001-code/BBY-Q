// Unificar los argumentos de la pregunta con los de una declaración.
// No se infiere la identidad por el primer nombre ni por la cercanía.
import {leer} from './baseEventoContextual73.mjs'
import {transferencia,cambioDireccion,seleccionPorAccion} from './rolesLigadura73.mjs'
import {articulo,grupo,esColor} from './semlexico72.mjs'
import {clave,nucleo,contenido,forma,limpio,indefinido,predicado,propio,tiempo,dias,meses} from './analizarLigadura73.mjs'

const ser=grupo('ser estar')
const atrib=grupo('ser estar tener llevar llamar usar valer')
const lugares=grupo('donde adonde sitio lugar ciudad poblacion pais localidad pueblo zona barrio')
const materiales=grupo('metal material madera tejido tela sustancia mineral')
const evento=grupo('guardar poner dejar meter llevar esconder colocar depositar trasladar mover traer encontrar')
const posesion=grupo('dueño dueña propietario propietaria')
const pronombre=grupo('yo tu el ella ellos ellas nosotros nosotras ustedes alguien quien eso esto ese esa')
const gen=grupo('persona alguien algo alguna alguno mujer hombre lugar ciudad pais comida bebida material fruta fecha nombre dato objeto animal valor color instrumento dia semana mes metal cosa cliente opcion fuente destino vehiculo sitio regalo herramienta producto alternativa horario direccion plato ingrediente elemento articulo pieza protagonista responsable categoria informacion')
const preguntas=grupo('quien cual que como cuando donde adonde')
const reserva=grupo('antes despues dice piensa cree sabe dijo habria podria sabe sabia segun significa si cuantos cuantas cuanto cuanta mayor menor primera primero ultima ultimo falta ningun pasa paso cuandoquiera supondrias suponer pasaria mas menos siempre nunca solo no')
const con=(xs,k)=>xs.some(t=>t.k===k)
const contiene=(xs,ys)=>ys.every(t=>con(xs,t.k))
const verbo=(xs,i)=>predicado(xs,i)&&!preguntas.has(xs[i].k)
const palabra=(xs,k)=>xs.findIndex(t=>t.k===k)
const esAux=t=>/^(?:ha|he|han|hemos|has)$/.test(t?.k)
const iguales=(a,b)=>!!nucleo(a)&&nucleo(a)===nucleo(b)
const nominal=xs=>contenido(xs).filter(t=>!/^(?:semanal|diario|actual|vigente|finalmente|finales|definitivo|definitiva|exacta|exacto|debe|aqui|alli|ahora)$/.test(t.k))
function inicio(xs,i){
 const fin=xs.findIndex((t,j)=>j>=i&&/^(?:por|para|con|en|a|al|desde|hasta|pero|porque|durante|sin|tras|como|que|y|e)$/.test(t.k))
 return xs.slice(i,fin<0?xs.length:fin)
}
export function consultaLigadura73(pregunta,previa){
 let xs=leer(pregunta)
 if(previa&&/^(?:y |entonces )?(?:ahora|al final|finalmente)$/.test(clave(xs)))xs=leer(previa)
 if(xs.length<2||xs.length>23||xs.some((t,i)=>reserva.has(t.k)&&!(t.k==='falta'&&xs[i-1]?.k==='que')))return null
 const i=xs.findIndex(t=>preguntas.has(t.k))
 if(i<0||i>5||xs.slice(i+1).some(t=>t.k==='quien'||t.k==='cuando'))return null
 xs=xs.slice(Math.max(0,i-1))
 const j=xs.findIndex(t=>preguntas.has(t.k)),prep=xs[j-1]?.k,inter=xs[j].k
 // Preguntar por la causa requiere enlazar dos proposiciones. Una
 // relación de atributo del sujeto no aporta la explicación solicitada.
 if(inter==='que'&&prep==='por')return null
 let p=xs.findIndex((t,i)=>i>j&&verbo(xs,i))
 if(p===j+1&&/^(?:entrega|prueba|viaje|trabajo|visita|comida|pedido)$/.test(xs[p].k)&&xs.slice(p+1).some((t,i)=>verbo(xs,i+p+1)))p=xs.findIndex((t,i)=>i>p&&verbo(xs,i))
 if(p<0)return null
 const primera=xs[p].forma?.persona===1&&!ser.has(xs[p].v)
 const pos=esAux(xs[p])?p+1:p
 if(pos>=xs.length)return null
 const v=xs[pos].v
 let arg=xs.slice(pos+1)
 if(arg.at(-2)?.k==='que'&&/^(?:buscar|querer|necesitar)$/.test(arg.at(-1)?.v))arg=arg.slice(0,-2)
 if(clave(arg).endsWith('al final'))arg=arg.slice(0,-2)
 const atributo=nominal(xs.slice(j+1,p))
 let clase=atributo[0]?.k
 let tipo='objeto'
 if(inter==='quien'&&prep==='de')tipo='dueño'
 else if(inter==='quien'&&prep==='a')tipo='receptor'
 else if(inter==='quien'||inter==='cual'&&prep!=='de'&&xs[j+1]?.k==='de')tipo='actor'
 else if(inter==='como'&&v==='llamar'||clase==='nombre')tipo='nombre'
 else if(inter==='como')return null
 else if(lugares.has(inter)||lugares.has(clase))tipo='lugar'
 else if(inter==='cuando'||clase==='dia'||clase==='fecha')tipo='dia'
 else if(clase==='mes')tipo='mes'
 else if(clase==='color'||clase==='tono')tipo='color'
 else if(materiales.has(clase))tipo='material'
 else if(inter==='cual'&&ser.has(v)||inter==='que'&&ser.has(v)&&!clase){
  tipo='atributo'
  if(lugares.has(nominal(arg)[0]?.k)&&arg[2]?.k==='de'&&nominal(arg).length>2)arg=arg.slice(3)
  clase=nominal(arg)[0]?.k
 }
 else if(prep==='a'||prep==='en'||prep==='de')tipo='complemento'
 // Primera persona y denominación personal consultan el vocabulario
 // del hablante. La tabla de personajes sólo cubre nombres en la escena.
 if(tipo==='nombre'&&primera)return null
 if(tipo==='objeto'&&!clase&&prep==='a')tipo='complemento'
 if(tipo==='objeto'&&clase&&atrib.has(v)&&!primera)tipo='atributo'
 if(tipo==='actor'&&ser.has(v)&&!con(arg,'al'))tipo='identidad'
 if(/^(?:dia|mes|color|material|nombre|identidad|lugar|atributo)$/.test(tipo)&&!nominal(arg).length&&!primera)return null
 if(tipo==='atributo'&&(!clase||/^(?:cual|que|mas|mismo|misma|mejor|primera|orden|relacion|significado)$/.test(clase)))return null
 if(tipo==='objeto'&&ser.has(v)||tipo==='actor'&&!arg.length||arg.filter(t=>t.k==='de'||t.k==='del').length>2)return null
 return {tipo,clase,inter,prep,primera,v,arg,xs,atributo}
}
function sujetoIgual(a,b,permiteCorto=false){
 const x=nominal(a),y=nominal(b)
 if(!x.length||!y.length)return false
 if((con(a,'mi')&&con(b,'tu'))||(con(b,'mi')&&con(a,'tu')))return false
 if(clave(x)===clave(y))return true
 if(y.every(propio)&&x.some(propio)&&clave(x.filter(propio))===clave(y))return true
 if(permiteCorto&&x.length>y.length&&clave(x.slice(0,y.length))===clave(y)&&!x.slice(y.length).some(propio)&&!y.some(propio))return true
 return false
}
function alias(q,rs){
 const ids=[]
 for(const r of rs){
  if(r.dudosa||r.negada||r.retira||r.v?.v!=='llamar'&&!ser.has(r.v?.v))continue
  if(sujetoIgual(q.arg,r.sujeto)&&r.objeto.every(propio)&&r.objeto.length)ids.push({r,id:r.objeto})
  else if(sujetoIgual(q.arg,r.objeto)&&r.sujeto.every(propio)&&r.sujeto.length)ids.push({r,id:r.sujeto})
 }
 // El apellido resuelve un nombre parcial sólo si amplía ese mismo nombre.
 return ids.filter(a=>!ids.some(b=>b.id.length>a.id.length&&clave(b.id.slice(0,a.id.length))===clave(a.id)))
}
function ubicacion(r){
 const i=r.objeto.findIndex(t=>/^(?:a|al|en|por|hacia|dentro|bajo|sobre|detras|debajo)$/.test(t.k))
 if(i<0)return null
 const x=r.objeto.slice(i),lugar=/^(?:debajo|detras|dentro|bajo|sobre)$/.test(x[0].k)?x:limpio(x)
 return {objeto:r.objeto.slice(0,i),lugar,prep:x[0].k}
}
function seleccion(q,rs){
 const cortes=q.arg.findIndex(t=>/^(?:del|de|en|que)$/.test(t.k))
 if(cortes<0)return null
 const base=q.arg.slice(0,cortes),lugar=nominal(q.arg.slice(cortes+1))
 if(!lugar.length||!base.length)return null
 for(const r of rs.slice().reverse()){
  if(r.dudosa||r.negada||r.retira)continue
  const u=ubicacion(r)
  if(!u)continue
  if(evento.has(r.v?.v)&&iguales(lugar,u.lugar)&&nominal(u.objeto)[0]?.raiz===nominal(base)[0]?.raiz)return {f:r.f,id:u.objeto}
  const dato=ser.has(r.v?.v)?r.sujeto:u.objeto
  if((evento.has(r.v?.v)||ser.has(r.v?.v))&&iguales(lugar.slice(1),dato)&&
    /^(?:contiene|guarda|lleva)$/.test(lugar[0].k)&&con(u.lugar,nominal(base)[0]?.k))return {f:r.f,id:u.lugar}
 }
 return null
}
function coincide(q,r,ctx){
 if(sujetoIgual(q.arg,r.sujeto))return []
 const a=ctx.alias.find(({id})=>iguales(id,r.sujeto))
 if(a)return [a.r.f]
 if(ctx.sel&&iguales(ctx.sel.id,r.sujeto)&&!indefinido(ctx.sel.id))return [ctx.sel.f]
 if(!r.sujeto.length&&ctx.ultimo&&r.v?.v===ctx.ultimo.v?.v&&
   (sujetoIgual(q.arg,ctx.ultimo.objeto)||r.atributo&&sujetoIgual(q.arg,ctx.ultimo.sujeto)))return [ctx.ultimo.f]
 if(r.sujeto[0]?.k==='su'&&ctx.ultimo&&q.arg.length>2&&nominal(q.arg)[0]?.k===r.sujeto[1]?.k&&
    iguales(nominal(q.arg).slice(1),ctx.ultimo.objeto))return [ctx.ultimo.f]
 return null
}
function resultado(xs,extra=[],seguro=false){
 return {xs,extra,seguro}
}
function atributo(q,r,ctx){
 const {tipo,clase,arg}=q,{objeto:o,sujeto:s,v}=r
 const libre=ser.has(v?.v)
 const corresponde=coincide(q,r,ctx)
 const nombre=nominal(arg),suj=nominal(s)
 const n=nombre[0]?.k
 if(tipo==='identidad'||tipo==='nombre'){
  if(corresponde&&(libre||v?.v==='llamar')&&o.length&&o.every(propio))return resultado(o,corresponde,true)
  if(libre&&(iguales(suj.slice(1),arg)&&suj[0]?.k==='nombre'||iguales(arg,o)&&s.length&&s.every(propio)))return resultado(suj[0]?.k==='nombre'?o:s)
 }
 if(tipo==='dueño'){
  if(libre&&corresponde&&o[0]?.k==='de')return resultado(limpio(o),corresponde,true)
  if(libre&&posesion.has(nominal(o)[0]?.k)&&iguales(arg,nominal(o).slice(1)))return resultado(s)
 }
 if(tipo==='color'&&ctx.sel&&ctx.sel.f===r.f){
  const color=ctx.sel.id.find(esColor)
  if(color)return resultado([color])
 }
 if(tipo==='atributo'||tipo==='material'||tipo==='color'){
  const campo=clase??tipo
  if(libre&&suj[0]?.k===campo&&iguales(suj.slice(1),arg))return resultado(limpio(o),[],true)
  if(corresponde&&/^(?:tener|usar|llevar|ser|estar)$/.test(v?.v)&&nominal(o)[0]?.k===campo){
   const valor=o.slice(palabra(o,campo)+1)
   if(valor.length)return resultado(limpio(valor),corresponde,true)
  }
  if(tipo==='atributo'&&r.atributo&&!v&&con(o,'como')&&o.at(-1).k===campo)return resultado(limpio(o.slice(0,palabra(o,'como'))))
  if(tipo==='atributo'&&r.atributo&&!v&&ctx.ultimo?.atributo&&con(ctx.ultimo.objeto,'como')&&ctx.ultimo.objeto.at(-1).k===campo&&o.every(propio))return resultado(o,[ctx.ultimo.f])
  if(tipo==='atributo'&&r.atributo&&!v&&nominal(o)[0]?.k===campo)return resultado(limpio(o.slice(palabra(o,campo)+1)))
  if(!libre)return null
  if(tipo==='atributo'&&corresponde&&n===campo)return resultado(limpio(o),corresponde,true)
  if(tipo==='atributo'&&suj.length===1&&suj[0].k===campo&&n===campo&&ctx.unico(suj))return resultado(limpio(o))
  if(tipo==='color'&&corresponde&&o.some(esColor)&&!con(o,'de'))return resultado(limpio(o),corresponde,true)
  if(tipo==='material'&&corresponde&&o[0]?.k==='de'&&!propio(o[1]))return resultado(limpio(o),corresponde,true)
 }
 if(tipo==='dia'||tipo==='mes'){
  const marcas=o.filter(t=>(tipo==='mes'?meses:dias).has(t.k))
  if(!marcas.length)return null
  const sujeto=r.atributo&&!v?o.slice(0,o.indexOf(marcas[0])):s
  if(r.atributo&&!v&&indefinido(o))return null
  const coincideEvento=sujetoIgual(arg,sujeto,true)||!nominal(sujeto).length&&ctx.ultimo&&
    (sujetoIgual(arg,ctx.ultimo.sujeto,true)||!ctx.ultimo.v&&contiene(ctx.ultimo.objeto,nombre))
  if((corresponde||coincideEvento)&&(libre||r.atributo&&!v||q.v===v?.v||/^(?:celebrar|ocurrir|caer|empezar|tener)$/.test(v?.v))){
   return resultado(marcas,corresponde??(nominal(sujeto).length?[]:[ctx.ultimo.f]))
  }
 }
 return null
}
function lugar(q,r,ctx){
 const {arg,v,clase}=q
 const u=ubicacion(r)
 const accion=r.v?.v===v||ser.has(v)&&ser.has(r.v?.v)
 let extra=coincide(q,r,ctx)
 if(!accion&&v!=='tener'&&!(v==='quedar'&&evento.has(r.v?.v)))return null
 if(!u&&ser.has(v)&&extra&&r.objeto.every(propio))return resultado(r.objeto,extra)
 if(!u||u.prep==='por')return null
 if(!extra&&q.primera&&r.primera&&(iguales(arg,u.objeto)||!nominal(arg).length&&!nominal(r.sujeto).length))extra=[]
 if(!extra&&q.primera&&r.primera&&!u.objeto.length&&r.actualiza&&ctx.ultimoLugar)extra=[ctx.ultimoLugar.f]
 if(!extra&&(v==='tener'||v==='quedar')&&evento.has(r.v?.v)&&iguales(arg,u.objeto))extra=[]
 if(!extra)return null
 let xs=u.lugar
 if(xs[0]?.k==='ser'&&xs[1]?.k==='a')xs=xs.slice(2)
 if(clase==='ciudad'&&con(xs,'de')&&xs.at(-1)&&propio(xs.at(-1)))xs=xs.slice(palabra(xs,'de')+1)
 if(clase==='ciudad'&&!xs.some(propio))return null
 ctx.ultimoLugar=r
 return {...resultado(xs,extra,accion&&extra.length===0),cambio:v==='quedar'&&evento.has(r.v?.v)&&!r.origen.length}
}
function puente(q,r,ctx){
 if(!r.objeto.length||!r.sujeto.length||!r.sujeto.every(propio))return null
 for(const b of ctx.rs.slice().reverse()){
  if(b.dudosa||b.negada||b.retira||!iguales(q.arg,b.sujeto))continue
  const u=ubicacion(b)
  if(!u||indefinido(u.lugar)||!iguales(r.objeto,u.lugar))continue
  if(u.prep==='por'&&b.v?.v==='ir'&&/^(?:llevar|cubrir|atender|gestionar|recorrer|hacer)$/.test(q.v))return resultado(r.sujeto,[b.f])
 }
 return null
}
function actor(q,r,ctx){
 const {arg}=q
 const {sujeto:s,objeto:o}=r
 if(ser.has(q.v)&&r.atributo&&!r.v&&o.length>1&&propio(o[0])&&con(arg,o[1].k)&&con(arg,o[2]?.k))return resultado([o[0]])
 if(q.v!==r.v?.v)return null
 if(q.tipo==='receptor'){
  const i=o.findIndex(t=>t.k==='a'||t.k==='al')
  if(i>=0&&iguales([...s,...o.slice(0,i)],arg))return resultado(o.slice(i+1))
  return null
 }
 if(iguales(o,arg)&&nucleo(s)==='quien'&&ctx.ultimo?.f===r.f&&ctx.ultimo.xs.every(propio))return resultado(ctx.ultimo.xs)
 if(iguales(o,arg)&&s.length)return resultado(s,[],true)
 if(iguales(s,arg)&&o.every(propio)&&o.length&&r.xs.some((t,i)=>/^(?:la|lo|las|los)$/.test(t.k)&&r.xs[i+1]===r.v))return resultado(o)
 const dia=arg.find(t=>dias.has(t.k))
 if(dia&&con(s,dia.k)&&o.length&&o.every(propio)&&nucleo(s)===dia.k)return resultado(o)
 if(dia&&nucleo(s)==='dia'&&ctx.ultimo&&con(ctx.ultimo.ts,dia.k)&&o.length&&o.every(propio))return resultado(o,[ctx.ultimo.f])
 if(iguales([...s,...o.slice(0,-1)],arg)&&propio(o.at(-1)))return resultado(o.slice(-1))
 return puente(q,r,ctx)
}
function objeto(q,r,ctx){
 const {arg,v,clase}=q,{sujeto:s,objeto:o}=r
 if(q.tipo==='complemento'&&clase&&ser.has(r.v?.v)&&nominal(s)[0]?.k===clase&&contiene(s,nominal(arg)))return resultado(limpio(o))
 if(r.v?.v!==v&&!(v==='beber'&&r.v?.v==='tomar'))return null
 const i=o.findIndex(t=>/^(?:a|en|al|para|por|con|de|desde|hacia)$/.test(t.k))
 const contexto=i<0?s:[...s,...o.slice(i)]
 const extra=coincide(q,r,ctx)
 if(q.tipo==='complemento'){
  if(extra&&i>=0&&o[i].k===q.prep)return resultado(limpio(o.slice(i)),extra)
  return null
 }
 const circunstancia=i>=0&&iguales(o.slice(i),arg)&&/^(?:en|a|al|por|para|con)$/.test(arg[0]?.k)
 if(!extra&&!circunstancia&&!iguales(contexto,arg)&&!(q.primera&&r.primera&&(!arg.length||!nominal(contexto).length)))return null
 if(q.primera&&r.v?.forma?.persona===3&&r.sujeto.length)return null
 let xs=inicio(o,0)
 if(!xs.length)return null
 if(xs[0].k==='su'&&s.length&&s.every(propio)&&nucleo(xs)===clase){
  let base='',fuente=null
  for(const a of ctx.rs){
   if(a.retira||a.negada||a.dudosa||!ser.has(a.v?.v))continue
   const n=nominal(a.sujeto)
   if(n.length>1&&n.at(-1)&&propio(n.at(-1))){base=n[0].k;fuente=a.f}
   if(base===clase&&iguales(n.slice(n[0]?.k===base?1:0),s))return resultado(limpio(a.objeto),[fuente,a.f])
  }
 }
 if(clase&&nucleo(xs)===clase)return resultado([])
 if(i===-1&&con(xs,'y'))return null
 return resultado(limpio(xs),extra??[],!!extra&&v===r.v?.v&&!r.paralela)
}
export function proyectarLigadura73(q,rs){
 const ctx={alias:alias(q,rs),sel:seleccion(q,rs),rs,ultimo:null,
  unico:s=>!rs.some(r=>nominal(r.sujeto)[0]?.k===s[0].k&&nominal(r.sujeto).length>s.length)}
 const salida=[]
 for(const r of rs){
  let d=null
  if(!r.retira){
   d=transferencia(q,r)??cambioDireccion(q,r,ctx)??seleccionPorAccion(q,r,ctx)
   if(!d){
    if(q.tipo==='actor'||q.tipo==='receptor')d=actor(q,r,ctx)
    else if(q.tipo==='objeto'||q.tipo==='complemento')d=objeto(q,r,ctx)
    else if(q.tipo==='lugar')d=lugar(q,r,ctx)
    else d=atributo(q,r,ctx)
   }
  }
  if(d){
   const {xs}=d,posible=xs.length>0&&xs.length<=5&&!indefinido(xs)&&
    !pronombre.has(nucleo(xs))&&!gen.has(nucleo(xs))&&!xs.some(t=>t.k==='y'||t.k==='o'||t.k==='que')&&
    !xs.every(t=>con(q.xs,t.k))&&!(q.tipo==='actor'&&(tiempo(xs[0])||!xs.some(propio)))&&
    !((q.tipo==='dia'||q.tipo==='mes')&&xs.length>1)
   salida.push({...d,r,valor:posible?forma(xs):null})
  }else salida.push({r})
  if(!r.retira&&!r.dudosa&&!r.negada)ctx.ultimo=r
 }
 return {salida,alias:ctx.alias,sel:ctx.sel}
}
