// Proyectar un hueco de la pregunta sobre una proposición. Se comparan
// predicados y argumentos antes de mirar los posibles valores del hueco.
// Las palabras nuevas se pueden alinear literalmente aunque no tengan lema.
import {articulo,grupo,copula,esColor,numero} from './semlexico72.mjs'
import {texto,hay,oraciones,informes,clave} from './creenciasBase73.mjs'
import {recursosRelato72 as api} from './relato72.mjs'
const {leer}=api
const nexo=grupo('de del en por para a hacia con al bajo sobre desde hasta entre tras junto como')
const funcion=grupo('que cual quien cuando cuanto cuantos cuantas donde como es son esta estan era eran ha han hay tengo tiene tienen he voy va van vamos y o e pero se me te nos os le les lo yo muy mas ya actualmente ahora ahi alli hoy aqui solo solamente tambien mismo misma unica unico todas todos todo toda unicamente')
const veto=grupo('antes segun cree creeis crees piensa creia supongo cuanto significan significa si podria pasaria no excepto salvo nunca sin tus tu te ustedes usted ejemplo cada nadie mejor peor mayor menor total quedan queda quedaron quedaria necesito puedo debo')
const incierto=grupo('tampoco ni ignoro desconozco tal parece seria nadie nunca quizas quiza sospecho imagino probablemente supongo segun creia pensaba')
const impropio=grupo('algo alguien cualquiera alguno alguna algun unos unas nadie otro otros otra otras uno una ninguno ninguna varios varias bastantes muchos pocas muchas pocos lugar sitio cosa cosas persona personas pie')
const fecha={
 dia:grupo('lunes martes miercoles jueves viernes sabado domingo'),
 mes:grupo('enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre')
}
const auxiliar=grupo('haber ser tener estar ir')
const propio=x=>x&&/^\p{Lu}/u.test(x.t)
const lexico=x=>x&&!funcion.has(x.k)&&!articulo.has(x.k)&&!nexo.has(x.k)&&!x.k.endsWith('mente')
const nominal=(x,xs)=>articulo.has(xs[xs.indexOf(x)-1]?.k)
const verbo=(x,xs)=>x?.v&&!nominal(x,xs)&&!auxiliar.has(x.v)
const participio=t=>/(?:ad|id|it|ch|st)[oa]s?$/.test(t.k)?t.k.replace(/[oa]s?$/,''):null
const mismo=(a,b)=>a.k===b.k||a.raiz===b.raiz||participio(a)&&participio(a)===participio(b)||a.v&&a.v===b.v&&
 !(a.forma?.persona&&b.forma?.persona&&a.forma.persona!==b.forma.persona&&
   (a.forma.numero===b.forma.numero||a.forma.numero==='singular'&&a.forma.persona===1))
const indirecto=grupo('dime recuerdas recuerdame sabes quisiera saber puedes decirme decir decirnos recordar recordarme por favor')
const atributo=grupo('color material nombre numero dia mes año')
export function consulta73(s){
 let q=leer(s)
 if(q.length<2||q.length>24)return null
 while(indirecto.has(q[0]?.k)&&!(q[0]?.k==='por'&&q[1]?.k!=='favor'))q=q.slice(1)
 if(hay(q,veto)||q.some(t=>t.n!==null||informes.has(t.k)))return null
 const pre=q[0]?.k!=='como'&&nexo.has(q[0]?.k)?q[0].k:''
 if(pre&&!['de','en','con','a'].includes(pre))return null
 const [modo,...resto]=q.slice(+!!pre)
 if(!modo||!resto.length)return null
 const xs=resto.filter(lexico)
 let campo,clase
 if(modo.k==='quien'&&!pre)clase='persona'
 else if(['cuantos','cuantas'].includes(modo.k))clase='cantidad'
 else if(modo.k==='cuando')clase='fecha'
 else if(modo.k==='como'&&resto.some(t=>t.v==='llamar'))clase='nombre'
 else if(['que','cual'].includes(modo.k)){
  const t=xs[0]
  if(!t)return null
  if(t.k==='hora')return null
  if(atributo.has(t.k)||(pre||!verbo(t,resto))&&resto[0]===t&&(xs.length>1||pre)){
   campo=xs.shift()
   clase=atributo.has(campo.k)?campo.k:pre?'complemento':'objeto'
  }else if(resto[0]?.k==='es'&&modo.k==='cual')clase='atributo'
  else if(t.v&&resto[0]===t&&!pre)clase='objeto'
 }
 if(!clase||clase==='objeto'&&!xs.length)return null
 if(clase==='dia'&&xs[0]?.k==='semana')xs.shift()
 if(clase==='nombre'){
  const k=xs.findIndex(x=>x.v==='llamar')
  if(k>=0)xs.splice(k,1)
 }
 const pred=xs.find(t=>verbo(t,resto))??(['persona','objeto'].includes(clase)&&resto.includes(xs[0])&&
   !articulo.has(resto[resto.indexOf(xs[0])-1]?.k)?xs[0]:null)
 if(!xs.length&&!(campo&&clase==='complemento'&&resto.some(t=>t.v==='tener')))return null
 return {q,xs,pred,clase,campo,pre}
}
const enlaces=grupo('pero y o e porque aunque mientras como')
const aproximacion=grupo('unos unas aproximadamente casi mas menos sobre entre hasta')
const locucion=grupo('unicamente solo enteramente totalmente plenamente completamente integramente solamente exclusivamente ya')
const validos=xs=>xs.length&&xs.length<=4&&!hay(xs,impropio)&&!hay(xs,enlaces)
function tramo(xs,inicio,limite,admitirVerbo=false){
 let i=inicio
 while(i<limite&&(articulo.has(xs[i].k)||locucion.has(xs[i].k)))i++
 let fin=i
 while(fin<limite&&lexico(xs[fin])&&!enlaces.has(xs[fin].k)&&
   (admitirVerbo||!verbo(xs[fin],xs)||propio(xs[fin])))fin++
 const ret=xs.slice(i,fin)
 return validos(ret)?ret:null
}
function cardinal(xs,i){
 const [n,tam]=numero(xs.slice(i,i+7).map(t=>t.k))
 return n===null?null:xs.slice(i,i+tam)
}
function unico(xs){
 const v=xs.filter(Boolean)
 return v.length===1?v[0]:null
}
function extraer(p,xs,rel,apoyos){
 const {clase,campo,pre}=p
 const idx=xs.findIndex(t=>campo&&mismo(campo,t))
 const c=xs.findIndex(t=>copula.has(t.k))
 const dato=t=>!apoyos.includes(t)&&t!==xs[idx]
 const basta=vs=>vs?.length&&vs.every(dato)?vs:null
 const despues=(i,admitir=false)=>basta(tramo(xs,i,xs.length,admitir))
 const fechaEn=(t,k)=>fecha[k]?.has(t.k)||k==='año'&&/^\d{4}$/.test(t.k)
 if(clase==='fecha'||fecha[clase]||clase==='año'){
  return unico(xs.filter(t=>dato(t)&&(clase==='fecha'?fechaEn(t,'dia')||fechaEn(t,'mes'):fechaEn(t,clase))).map(t=>[t]))
 }
 if(clase==='cantidad'){
  if(xs.some(t=>t.k==='cada'))return null
  const j=xs.indexOf(apoyos[0])
  for(let i=Math.max(0,j-7);i<j;i++){
   const n=cardinal(xs,i)
   if(n&&n.length+i===j&&!hay(xs.slice(Math.max(0,i-2),i),aproximacion))return n
  }
  return null
 }
 if(clase==='numero'){
  if(c<0&&idx<0)return null
  const j=Math.max(c,idx,xs.indexOf(apoyos[0]))+1
  const i=j+Number(articulo.has(xs[j]?.k))
  return cardinal(xs,i)
 }
 if(clase==='nombre'){
  const k=xs.findIndex(x=>x.v==='llamar'||x.k==='llamado'||x.k==='llamada')
  const pos=k>=0?k:c
  if(pos<0)return null
  const v=despues(pos+1)
  if(v&&v.every(propio))return v
  if(pos>0&&xs.slice(0,pos).every(t=>propio(t)&&dato(t)))return xs.slice(0,pos)
  return null
 }
 if(clase==='persona'){
  if(rel<0)return null
  const personas=xs.filter((t,i)=>dato(t)&&propio(t)&&lexico(t)&&
   (i<rel&&!nexo.has(xs[i-1]?.k)||i===rel+1))
  return unico(personas.map(t=>[t]))
 }
 if(clase==='color'){
  return c<0?null:unico(xs.slice(c+1).filter(t=>dato(t)&&esColor(t)).map(t=>[t]))
 }
 if(clase==='atributo')return c>0?despues(c+1,true):null
 if(clase==='objeto'){
  if(idx>=0&&idx<c&&xs.slice(idx+1,c).every(t=>!lexico(t)||apoyos.includes(t)))return despues(c+1,true)
  if(rel<0)return null
  const inicio=idx===rel+1?idx+1:rel+1
  const i=inicio+Number(xs[inicio]?.k==='de')
  return despues(i,true)
 }
 const enlace=pre||(clase==='material'?'de':'')
 if(!enlace)return null
 const valores=[]
 for(let i=0;i<xs.length;i++){
  if(xs[i].k!==enlace)continue
  if(enlace==='de'&&(i<=c||c<0||xs.slice(c+1,i).some(t=>lexico(t)&&!['hecho','hecha','hechas','hechos','fabricado','fabricada'].includes(t.k))))continue
  const v=tramo(xs,i+1,xs.length,true)
  if(!v||v.some(t=>apoyos.includes(t)))continue
  if(v.includes(xs[idx])){
   if(v.length===1)continue
   valores.push(v)
  }else if(idx<0&&(enlace==='de'?!propio(v[0]):rel>=0||propio(v[0])))valores.push(v)
 }
 return unico(valores)
}

// Una corrección es una operación acotada al turno y al dato alineado.
// Se mantiene el origen textual incluso cuando la marca ocupa otra frase.
function correccion(f){
 const palabras=leer(f.s)
 return /^(?:no[ ,]|perd[oó]n|disculpa|rectifico|corrijo)/iu.test(f.s)||
  palabras.some(t=>['equivoque','confundi','rectifico','corrijo','correccion','retiro','rectificacion'].includes(t.k))||
  /\b(?:mejor dicho|en realidad|quise decir|queria decir|me referia|lei mal|dije mal)\b/.test(clave(palabras))
}
export function alinear73(p,filas){
 const es=oraciones(filas,leer,true)
 if(!es?.length)return []
 // Un saldo tras una operación ya no es el cardinal leído al principio.
 if(p.clase==='cantidad'&&es.some(d=>d.xs.some(t=>t.n!==null)&&
    d.xs.some(t=>['sumar','restar','perder','gastar','ceder','regalar','recibir','ganar','comprar','vender','dar','añadir','quitar','entrar','salir','retirar','romper','desaparecer'].includes(t.v))))return []
 const datos=[]
 const {xs:q,clase,campo,pred}=p
 for(const d of es){
  if(d.previa||d.xs.length>40||hay(d.xs,incierto))continue
  let xs=d.xs.filter(t=>t.k!=='no')
  if(xs.some((x,i)=>['y','o','e'].includes(x.k)&&
   !(xs[i-1]?.n!==null&&xs[i+1]?.n!==null)))continue
  const j=xs.findIndex((t,i)=>i>0&&['insiste','sostiene','asevera','asegura','certifica','mantiene','explica'].includes(t.k))
  if(j>0&&['que','en'].includes(xs[j+1]?.k)){
   const k=j+1+Number(xs[j+1].k==='en')
   if(xs[k]?.k==='que'){d.fuente=texto(xs.slice(0,j));xs=xs.slice(k+1)}
  }
  const apoyos=q.map(t=>xs.find(x=>t.k===x.k)??xs.find(x=>mismo(t,x)))
  const faltan=q.filter((t,i)=>!apoyos[i])
  // El encuadre y la fuente pueden especificar de qué se habla, pero
  // nunca aportan el valor de respuesta ni el predicado.
  const marco=leer(d.fuente||d.f.s.split(',')[0])
  const marcoValido=d.fuente||d.f.s.includes(',')&&marco[0]?.k==='en'
  const anterior=datos.at(-1)
  const cerca=anterior&&d.f.i===anterior.f.i+1
  const enmienda=d.enmienda??filas.find(f=>f.i===d.f.i&&f.j<=d.f.j&&correccion(f))
  if(cerca&&enmienda&&!d.fuente&&!anterior.fuente&&faltan.length===q.length&&
     ['dia','mes','año','color','numero','nombre','material'].includes(clase)&&
     xs.length<=5&&xs[0]?.v==='ser'&&es[es.indexOf(d)-1]?.f===anterior.f){
   // Reponer el sujeto únicamente en una rectificación adyacente de
   // atributo tipado, validando de nuevo el complemento.
   const vs=extraer(p,xs,-1,[])
   if(vs?.length&&vs.at(-1)===xs.at(-1))datos.push({...d,enmienda,valor:texto(vs),elipsis:true})
   continue
  }
  const pos=pred?xs.indexOf(apoyos[q.indexOf(pred)]):-1
  const tacito=pos>=0&&xs.slice(0,pos).every(t=>!lexico(t))
  const especifica=campo&&xs.some(t=>t.k===campo.k)
  const deictico=xs.some(t=>['mismo','misma','ese','esa'].includes(t.k))
  // Si sólo se conserva el núcleo de un nombre compuesto, un complemento
  // distinto impide que se aplique la elipsis.
  const abreviado=apoyos.some(t=>t&&t!==xs[pos]&&
   !['de','del'].includes(xs[xs.indexOf(t)+1]?.k))
  if(!apoyos.length&&!especifica)continue
  if(faltan.some(t=>{
   if(t===pred)return !(cerca&&deictico&&especifica&&abreviado)
   if(marcoValido&&marco.some(x=>mismo(t,x))&&
      (apoyos.some(Boolean)||xs[0]?.k==='se'||copula.has(xs[0]?.k)))return false
   if(!cerca||!d.fuente||!anterior.fuente||propio(t))return true
   return !(tacito&&faltan.length===1&&!abreviado||abreviado&&(deictico||pos>=0&&
     ['de','del'].includes(p.q[p.q.indexOf(t)-1]?.k)))
  }))continue
  if(p.q.some(x=>['mi','mis'].includes(x.k))&&
   (xs.some(t=>['su','sus','tu','tus'].includes(t.k))||apoyos.some(t=>t&&
    ['de','del'].includes(xs[xs.indexOf(t)+1]?.k)&&!p.q.some(a=>a.k==='de'||a.k==='del')&&
    xs.slice(xs.indexOf(t)+1).some(x=>x.k==='mi'||x.k==='mis'))))continue
  if(clase==='cantidad'&&p.q.some(t=>t.k==='tengo')&&!xs.some(t=>t.k==='tengo'))continue
  const rel=pos
  const tramo=extraer(p,xs,rel,apoyos)
  if(!tramo?.length||tramo.length>5||!tramo.every(t=>!apoyos.includes(t)))continue
  const valor=texto(tramo)
  if(d.fuente&&d.fuente.length>120)continue
  datos.push({...d,enmienda,valor,elipsis:!!faltan.length,implicito:clase==='objeto'&&campo&&!especifica})
 }
 return datos
}
