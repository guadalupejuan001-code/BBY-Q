// Consulta sobre las observaciones del hilo. No se usa el último valor del
// atributo sin comprobar a qué referente pertenece.
import {leer,nucleo,afin} from './escenaCotidiano73.mjs'
import {grupo,articulo} from './semlexico72.mjs'
import {observar,tema,clase,preferencia,frase,clave,locativo,publico,manufactura} from './analizarEscenaLibre73.mjs'

const interroga=grupo('quien que como cuando donde adonde cual')
const externos=grupo('primero segundo tercero anterior siguiente ultimo mayor menor salvo excepto segun nunca antes queda quedan otro otra dijiste crees creer supone cree piensa pensaria cree sabe supo dijo ejemplo significa pasaria deberia ni tampoco')
const movimiento=grupo('mover llevar guardar poner colocar dejar quitar sacar meter retirar trasladar mudar traer perder desaparecer cambiar salir')
const repintado=grupo('pintar teñir volver cambiar pasar llevar')
const simple=grupo('ser estar haber tener quedar encontrar hallar seguir guardar poner dejar meter colocar esconder llevar')
const ignorar=grupo('yo tu ella el ellos ellas mismo misma muy exactamente mas al hoy ahora aun todavia realmente pues favor entonces porfa')
const yo=leer('yo')
const referido=xs=>tema(xs).filter(t=>!ignorar.has(t.k))
const mismas=(a,b)=>a&&b&&a.raiz===b.raiz
const cubre=(a,b)=>a.every(t=>b.some(x=>mismas(t,x)))
const predicado=t=>t?.v&&!['se','como','para','junto'].includes(t.k)
const denominacion=t=>['llamar','decir','apodar','denominar'].includes(t.v)||/^(?:apod|denomin|bautiz)/.test(t.k)
const forma=x=>x?.k.replace(/(?:ar|er|ir|as?|os?)$/,'')
function consulta(s,previa){
 const xs=leer(s)
 if(xs.length>36||!xs.length)return null
 const inicio=xs.findIndex(t=>interroga.has(t.k))
 if(inicio<0){
  if(xs[0].k!=='y'||typeof previa!=='string'||previa.length>500||xs.length>7)return null
  const p=consulta(previa,null),foco=referido(xs.slice(1))
  if(!p||!p.foco.length||!foco.length||foco.some(x=>externos.has(x.k)))return null
  return {...p,foco,expresion:frase(foco),propio:false,seguimiento:true}
 }
 const modo=xs[inicio].k,prep=xs[inicio-1]?.k
 const resto=xs.slice(inicio+1)
 if(resto.slice(-4).map(x=>x.k).join(' ')==='a dia de hoy')resto.splice(-4)
 if(resto.slice(-2).map(x=>x.k).join(' ')==='al final')resto.splice(-2)
 if(!resto.length||prep==='por'||resto.some(x=>externos.has(x.k))||xs.some(t=>['si','no'].includes(t.k)))return null
 const sub=resto.findIndex(x=>x.k==='que')
 const base=sub>=0?resto.slice(0,sub):resto
 const pred=base.findIndex((x,i)=>predicado(x)&&!articulo.has(base[i-1]?.k)&&!publico(x)&&!clase(x))
 const n=pred>=0?nucleo(base.slice(pred)):null
 const verbo=n?base[pred+n.j]:null
 const v=verbo?.v
 const atributo=base.find((t,i)=>i<4&&clase(t))
 const gusto=base.find(preferencia)
 const nombre=base.find(denominacion)
 const cualidad=clase(atributo)
 const primera=base.some(x=>x.k==='me'||x.k==='mi'||x.k==='yo')||n?.persona===1
 let tipo,categoria=[],relativa
 if((v==='dedicar'||v==='trabajar')&&prep==='a'||v==='trabajar'&&prep==='de')tipo='oficio'
 else if(gusto){
  tipo='gusto'
  if(modo==='que'&&gusto!==base[0]&&referido(base.slice(0,1)).length&&!base[0]?.v)categoria=[base[0]]
 }else if(modo==='como'&&nombre)tipo=nombre.v==='llamar'&&base.some(x=>['se','me'].includes(x.k))?'nombre':'apodo'
 else if(modo==='como')return null
 else if(modo==='quien'){
  if(prep==='de'||prep==='para'||prep==='con')return null
  tipo=v==='ser'?'nombre':'agente'
 }else if(modo==='cuando')tipo='dia'
 else if(modo==='donde'||modo==='adonde'||cualidad==='lugar'&&prep==='en')tipo=locativo(v)
 else if(cualidad)tipo=cualidad
 else if(prep==='de'&&base.some(manufactura))tipo='material'
 else if(prep==='de'&&base.some(t=>/^[a-zñ]{3,}(?:ar|er|ir)$/.test(t.k))){
  tipo='eleccion'
  relativa=base.find(t=>/^[a-zñ]{3,}(?:ar|er|ir)$/.test(t.k))
 }else if(modo==='que'&&!prep&&v&&!simple.has(v))tipo='objeto'
 else return null
 if((tipo==='agente'||tipo==='objeto')&&(!v||simple.has(v)))return null
 if(sub>=0&&!['idioma','nombre','color','material'].includes(tipo))return null
 const excluidos=[nombre,atributo,gusto,relativa,...categoria]
 if(tipo==='material')excluidos.push(base.find(manufactura))
 if(n)excluidos.push(...base.slice(pred+n.i,pred+n.j+1))
 let foco=referido(base.filter(t=>!excluidos.includes(t)))
 if(tipo==='gusto'){
  if(primera&&modo!=='quien')foco=yo
  else if(!categoria.length&&gusto!==base[0]&&base[0]?.k!=='a'&&base.some(x=>x.k==='de')){
   const i=base.findIndex(x=>x.k==='de')
   categoria=referido(base.slice(0,i).filter(t=>!excluidos.includes(t)))
   foco=referido(base.slice(i+1).filter(t=>!excluidos.includes(t)))
  }
 }
 if(tipo==='gusto'&&atributo&&!categoria.length)categoria=[atributo]
 if(tipo==='dia'&&verbo&&!simple.has(v)&&!foco.length)foco=[verbo]
 if(!foco.length&&primera&&['lugar','nombre','oficio','objeto'].includes(tipo))foco=yo
 if(!foco.length&&sub<0&&tipo!=='agente')return null
 const i=base.indexOf(foco[0]),j=base.indexOf(foco.at(-1))
 const expresion=i>=0&&j>=i&&j-i<7?frase(base.slice(i,j+1)):frase(foco)
 return {tipo,foco,categoria,v,modo,expresion,complemento:frase(base.slice(pred+(n?.j??0)+1)),propio:base.some(x=>x.k==='mi'||x.k==='mis'),verbo,sub:sub>=0?resto.slice(sub+1):null,relativa,primera,
  superlativo:base.some(t=>t.k==='mas'||t.raiz==='favorito'||t.raiz==='favorita')}
}
function sirve(d,q){
 if(d.tipo!==q.tipo||q.propio&&!d.propio&&d.sujeto.length>q.foco.length)return false
 if(['agente','objeto'].includes(q.tipo))return afin(q.v,d.v)
 if(q.tipo==='lugar'&&q.v&&!simple.has(q.v))return afin(q.v,d.v)
 if(q.tipo==='gusto'&&q.categoria.length)return cubre(q.categoria,d.categoria??[])
 return true
}
// Si el referente de la pregunta tiene complemento, exige el mismo núcleo
// y comprueba los modificadores. Un posesivo o una relativa puede requerir
// una segunda declaración, que pasa a formar parte de la evidencia.
function anclar(d,q,fuentes){
 const a=q.foco,b=d.sujeto
 if(!a.length)return q.tipo==='agente'?[]:null
 if(q.tipo==='dia'&&q.v&&!simple.has(q.v)&&a.length===1&&b[0]?.v===q.v)return []
 if(!mismas(a[0],b[0]))return null
 if(cubre(a,b))return []
 if(b.length>1||a.length!==2||publico(a[1]))return null
 const apoyo=fuentes.filter(k=>k.f.i<=d.f.i&&k.xs.some(x=>mismas(x,a[1])))
 return apoyo.length===1?[apoyo[0].f]:null
}
function seleccionado(e,q,datos){
 const verbos=q.sub.filter(predicado).map(x=>x.v)
 const elegidos=e.focos.filter(x=>verbos.some(v=>afin(v,x.v))&&(!q.sub.some(x=>x.persona===1)||clave(x.autor)==='yo'))
 const elegido=elegidos.at(-1)
 if(!elegido)return []
 return datos.filter(d=>elegido.vago||cubre(elegido.xs,d.sujeto)).map(d=>({...d,extra:[elegido.f],valor:elegido.vago?[]:d.valor}))
}
function comprobarEleccion(q,datos,fuentes){
 if(!q.relativa)return datos
 // Relacionar la base nominal del objeto elegido con el infinitivo.
 const raiz=forma(q.relativa)
 if(raiz.length<4)return []
 const dominio=fuentes.find(f=>f.xs.some(t=>forma(t)===raiz||t.raiz===raiz))
 if(!dominio)return []
 return datos.filter(d=>!d.valor.length||fuentes.some(f=>f.f.i<=d.f.i&&cubre(d.valor,f.xs))).map(d=>({...d,extra:[dominio.f,...(d.extra??[])]}))
}
function combinar(datos){
 const retiradas=[],vigentes=[]
 for(const d of datos){
  const equivalente=x=>clave(x.sujeto)===clave(d.sujeto)||
   (d.actual&&mismas(x.sujeto[0],d.sujeto[0])&&d.sujeto.length===1&&new Set(datos.map(a=>clave(a.sujeto)).filter(k=>k!==clave(d.sujeto))).size<=1)
  if(d.historico&&vigentes.some(x=>equivalente(x)&&!x.historico))continue
  for(let i=vigentes.length-1;i>=0;i--){
   const x=vigentes[i]
   if(!equivalente(x))continue
   if(d.negado&&(d.valor.length&&clave(x.valor)!==clave(d.valor)))continue
   if(d.negado||d.actual||x.historico&&!d.historico||x.negado||!x.valor.length||clave(x.valor)===clave(d.valor)){
    retiradas.push(...vigentes.splice(i,1))
   }
  }
  if(d.negado&&d.valor.length&&vigentes.some(equivalente))continue
  vigentes.push(d)
 }
 return {retiradas,vigentes}
}
function evidencia(datos){
 const filas=datos.flatMap(d=>[d.f,d.apoyo,...(d.extra??[])]).filter(Boolean)
 return [...new Set(filas)].sort((a,b)=>a.i-b.i||a.j-b.j).map(f=>({
  turno:f.i,clausula:f.j,contenido:f.s,metodo:'referente y atributo',relacion:datos[0].tipo
 }))
}
function aclarar(q){
 const asunto=q.expresion,ref=asunto&&asunto!=='yo'?' de «'+asunto+'»':''
 const attrs={nombre:'el nombre',apodo:'el apodo actual',lugar:'el último lugar confirmado',destino:'el destino',origen:'el origen',
  material:'el material',color:'el color exacto',dia:'el día correcto',mes:'el mes',oficio:'la profesión',idioma:'el idioma',eleccion:'la opción elegida'}
 if(q.tipo==='agente')return '¿Puedes confirmar quién '+q.verbo.t+(asunto?' '+q.complemento:'')+'?'
 if(q.tipo==='dia'&&q.verbo&&!simple.has(q.v))return '¿Puedes confirmar qué día '+q.verbo.t+'?'
 if(q.tipo==='idioma'&&q.sub)return '¿Puedes precisar el idioma de la opción elegida?'
 if(q.tipo==='objeto')return '¿Puedes precisar el objeto de la acción'+ref+'?'
 if(q.tipo==='gusto'&&q.categoria.length)return '¿Puedes indicar qué '+frase(q.categoria)+' prefiere'+(asunto==='yo'?'s':' '+asunto)+'?'
 if(q.tipo==='gusto')return '¿Puedes indicar cuál es la opción preferida'+ref+'?'
 if(q.tipo==='eleccion')return '¿Puedes precisar qué opción eligió '+asunto+' para '+q.relativa.t+'se?'
 return '¿Puedes precisar '+attrs[q.tipo]+ref+'?'
}
export function escenaLibre73(pregunta,filas,previa=null){
 if(typeof pregunta!=='string'||pregunta.length>500||!Array.isArray(filas)||!filas.length||filas.length>24||
  filas.some(f=>typeof f?.s!=='string'||f.s.length>1200))return null
 const q=consulta(pregunta,previa)
 if(!q)return null
 const e=observar(filas)
 if(!e)return null
 const {fuentes}=e
 let datos=e.datos.filter(d=>sirve(d,q))
 if(q.tipo==='gusto'&&q.modo==='quien')datos=datos.filter(x=>x.valor.length&&clave(x.sujeto)!=='yo').map(d=>({...d,sujeto:tema(d.valor),valor:d.sujeto}))
 if(q.tipo==='nombre'&&!datos.some(d=>anclar(d,q,fuentes))){
  // Un apodo identifica a su portador en sentido inverso. El nombre
  // propio, si se ha declarado, conserva prioridad sobre el apodo.
  datos=e.datos.filter(d=>d.tipo==='apodo'&&d.valor.length&&!d.negado).flatMap(d=>{
   if(q.modo==='quien'&&publico(d.sujeto[0]))return [{...d,sujeto:d.valor,valor:d.sujeto}]
   return d.v==='llamar'?[d]:[]
  })
 }
 let relevantes=q.sub?seleccionado(e,q,datos):datos.flatMap(d=>{
  const extra=anclar(d,q,fuentes)
  return extra?[{...d,extra}]:[]
 })
 if(q.tipo==='eleccion')relevantes=comprobarEleccion(q,relevantes,fuentes)
 if(!relevantes.length){
  if(q.tipo!=='nombre'||q.sub||q.modo!=='como'||q.foco.length!==1)return null
  const nombres=fuentes.filter(z=>z.xs.filter((t,i)=>i>0&&publico(t)&&!articulo.has(t.k)).length>=2)
  if(!nombres.length)return null
  const peticion=aclarar(q)
  return {estado:'desconocido',valor:null,pregunta:peticion,texto:'Me falta información. '+peticion,
   confianza:0,decisivo:false,evidencia:evidencia(nombres.map(z=>({f:z.f,tipo:q.tipo})))}
 }
 if(q.superlativo&&relevantes.some(x=>x.preferido))relevantes=relevantes.filter(x=>x.preferido)
 const {retiradas,vigentes}=combinar(relevantes)
 const pruebas=evidencia([...retiradas,...vigentes])
 const posibles=vigentes.filter(x=>!x.negado&&x.valor.length)
 const distintos=new Set(posibles.map(x=>clave(x.valor)))
 const unico=distintos.size===1&&vigentes.length===posibles.length
 if(!unico){
  const contradiccion=distintos.size>1&&new Set(posibles.map(x=>clave(x.sujeto))).size===1&&
   ['color','material','dia','mes','lugar','nombre','destino','apodo'].includes(q.tipo)
  const peticion=aclarar(q)
  return {valor:null,estado:contradiccion?'contradiccion':'desconocido',pregunta:peticion,
   texto:(contradiccion?'Hay datos incompatibles. No sé cuál es válido. ':'Me falta información. ')+peticion,
   confianza:0,decisivo:true,evidencia:pruebas}
 }
 const d=posibles.at(-1)
 // Una acción posterior puede deshacer un atributo sin volver a
 // nombrarlo. La lectura de traslados y cambios tiene prioridad entonces.
 if(q.tipo==='lugar'||q.tipo==='color'){
  const cambio=q.tipo==='lugar'?movimiento:repintado
  for(const z of fuentes.slice(filas.indexOf(d.f)+1)){
   if(z.xs[0]?.k==='no')continue
   if(!z.xs.some(t=>cambio.has(t.v)||/^(?:intercambi|permut|reves)/.test(t.k)))continue
   const efectos=e.datos.filter(x=>x.f===z.f&&x.tipo===q.tipo)
   if(!efectos.length||efectos.some(x=>mismas(x.sujeto[0],d.sujeto[0])||clave(x.sujeto)==='yo'))return null
  }
 }
 const valor=frase(d.valor)
 return {valor,estado:'hipotesis',texto:valor+'.',confianza:.84,decisivo:true,evidencia:pruebas,pasos:pruebas.length}
}
