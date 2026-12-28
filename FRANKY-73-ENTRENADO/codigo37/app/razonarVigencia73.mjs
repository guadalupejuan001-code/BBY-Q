// Las observaciones y las rectificaciones se vuelven a proyectar en cada
// pregunta. La memoria permanente y los otros lectores no se modifican.
import {emitir} from './creenciasBase73.mjs'
import {
 grupo,articulo,esColor,hay,texto,clave,leer,dias,meses,util,claves,igual,comun,identidad,nombre,
 informa,verbo,separarVoz,declaraciones,rasgos
} from './lecturaVigencia73.mjs'

const encuentro=grupo('ver quedar encontrarse encontrar reunirse reunir citar coincidir')
const roles=grupo('responsable titular titularidad encargado encargada persona representante suplente')
const clase=grupo('que cual cuando donde adonde como quien')
const antes=grupo('inicial inicialmente antes originalmente original primero primera principio previo previa anteriormente')
const omitir=grupo('ultima ultimo nueva nuevo version dato fuente informacion informe actual correccion rectificacion corregido corregida final dias dia mes cuando fecha hora color material nombre persona autor autora lugar sitio ciudad donde direccion estado quien precio cuesta cuanto')
const inciertos=grupo('otro otra alguien algo alguno alguna ninguno ninguna desconocido desconocida lugar sitio persona alli aqui mismo misma eso esto aquel aquella varios varias cualquiera tampoco')
const prep=grupo('por a al para hasta en con como desde hacia de del sobre bajo')
const lugar=grupo('en hasta hacia bajo sobre junto por desde al a para')
const reportar=grupo('segun indica marca menciona publica comunica apunta señala informa anuncia dice dijo preve consta figura recoge propone recomienda sugiere pide prefiere asegura')
const incompatibilidad=/\b(?:contradic\w*|contradicen|discrep\w*|desacuerdo|conflicto|incompatibles?|se oponen|difieren|no coinciden)\b/
const concordancia=/\b(?:coincid\w*|concuerd\w*|cuadran?|compatibles?|acuerdo|lo mismo|la misma|igual|amb\w+ .*ciert\w*|consistentes?)\b/
const indefinido=t=>inciertos.has(t.k)||t.k==='o'
const unico=a=>a.length===1?a[0]:null
const distinta=(a,b)=>a.length&&b.length&&!comun(a,b).length
const cubre=(a,b)=>a.length&&comun(a,b).length===a.length
function consulta(pregunta){
 const a=leer(pregunta)
 if(!a.length||a.length>42||a.some(t=>t.t.length>64)||hay(a,grupo('si seria hipoteticamente pasaria suponiendo crees creia'))||
   /\b(?:por que (?!\w+ se )|como sabes|que pasaria|en caso de)\b/.test(clave(a)))return null
 let {xs,fuente}=separarVoz(a,pregunta)
 const para=xs.findIndex((t,i)=>t.k==='para'&&i>0&&i>=xs.length-4)
 if(para>=0&&!fuente.length&&!hay(xs,reportar)){
  fuente=xs.slice(para+1)
  xs=xs.slice(0,para)
 }
 const modo=xs.find(t=>clase.has(t.k))?.k
 const enunciado=clave(xs)
 let tipo='objeto'
 if(modo==='quien')tipo='persona'
 else if(hay(xs,grupo('dia fecha mes hora'))||modo==='cuando')tipo='fecha'
 else if(hay(xs,grupo('color colores')))tipo='color'
 else if(hay(xs,grupo('donde adonde sitio lugar ciudad destino direccion ubicacion origen'))||/\ben que (?!mes)/.test(enunciado))tipo='lugar'
 else if(modo==='como'&&!xs.some(t=>t.v==='llamar'))tipo='modo'
 else if(hay(xs,grupo('estado')))tipo='estado'
 else if(hay(xs,grupo('material tela madera metal tejido composicion')))tipo='material'
 const id=claves(fuente).filter(t=>!omitir.has(t.k))
 const tema=claves(xs).filter(t=>!omitir.has(t.k)&&(!informa(t)||articulo.has(xs[xs.indexOf(t)-1]?.k)||xs[xs.indexOf(t)-1]?.k==='del')&&!reportar.has(t.k))
 const anterior=hay(a,antes)
 const atribucion=modo==='quien'&&informa(xs[xs.indexOf(xs.find(t=>t.k==='quien'))+1])
 return {a,xs,enunciado,tema,tipo,modo,id,fuente,anterior,atribucion}
}
function falta(ds,p='¿Puedes precisar el dato vigente?',firme=true){
 return emitir('desconocido',null,'No consta ese dato. '+p,ds,'versión pendiente',firme,p)
}
function presentar(ds,valor,fuente='',revisado=false,firme=true){
 const prefijo=fuente?'Según '+fuente+', ':revisado?'Con el cambio, ':''
 return emitir(fuente?'hipotesis':'conocido',valor,prefijo+valor+'.',ds,
  revisado?'sustitución del dato anterior':fuente?'atribución de la versión':'argumento de la acción',firme)
}
function nombreFuente(d){
 return d.fuente.replace(/^(El|La|Los|Las|Un|Una|En) /u,t=>t.toLowerCase()).replace(/^en /u,'').replace(/^mi /iu,'tu ')
}
function conflicto(ds){
 const ejemplos=ds.slice(-2).map(d=>'«'+d.f.s+'»').join(' y ')
 return emitir('contradiccion',null,'Hay versiones incompatibles. '+ejemplos+'.',ds,'contraste por fuente y atributo',true)
}
function contraste(q,ds){
 const inversa=incompatibilidad.test(q.enunciado)
 const pregunta=inversa||concordancia.test(q.enunciado)
 if(ds.length<2||!pregunta&&ds.filter(d=>d.fuente).length<2||q.id.length||q.atribucion||q.anterior)return null
 const activos=[]
 for(const d of ds){
  if(d.incierta||d.cancelada)continue
  for(const r of rasgos(d)){
   if(activos.length>96)return null
   // Rechazar la sustitución entre dos voces distintas y entre objetos
   // que compartan el sustantivo pero tengan modificadores incompatibles.
   if(d.revisa){
    for(let i=activos.length-1;i>=0;i--){
     const x=activos[i]
     if(x.eje===r.eje&&identidad(x.d.src)===identidad(d.src)&&comun(x.anclas,r.anclas).length)activos.splice(i,1)
    }
   }
   activos.push(r)
  }
 }
 const pares=[]
 for(let j=1;j<activos.length;j++){
  const r=activos[j]
  for(const x of activos.slice(0,j)){
   const a=x.d,b=r.d
   if(a===b||r.eje!==x.eje||distinta(a.tiempo,b.tiempo))continue
   const inter=comun(x.anclas,r.anclas)
   if(!inter.length)continue
   const difA=x.anclas.filter(t=>!inter.includes(t)),difB=r.anclas.filter(t=>!comun([t],inter).length)
   if(distinta(difA.filter(nombre),difB.filter(nombre))||distinta(difA.filter(esColor),difB.filter(esColor)))continue
   if(!pregunta){
    if(!comun(q.tema,inter).length||!a.fuente||!b.fuente)continue
    if(q.tipo==='color'&&x.eje!=='color'||q.tipo==='lugar'&&x.eje!=='lugar'||q.tipo==='fecha'&&!['día','mes'].includes(x.eje))continue
    if(q.tipo==='estado'&&typeof x.eje!=='number'||q.tipo==='material'&&x.eje!=='de')continue
    if(!['color','lugar','fecha','estado','material'].includes(q.tipo))continue
   }
   const mismos=x.valor===r.valor
   if(!mismos&&(r.neg||x.neg))continue
   if(!mismos&&['de','lugar'].includes(r.eje)&&!pregunta)continue
   if(!mismos&&r.eje==='de'&&!inter.some(t=>q.tema.some(u=>igual(t,u))))continue
   pares.push({a,b,igual:mismos&&x.neg===r.neg,peso:comun(q.tema,[...inter,...a.xs,...b.xs]).length})
  }
 }
 const max=Math.max(...pares.map(p=>p.peso))
 const relevantes=pares.filter(p=>p.peso===max)
 if(!relevantes.length)return null
 const p=relevantes.find(t=>!t.igual)??relevantes[0]
 if(!p.igual)return conflicto([p.a,p.b])
 if(!pregunta||relevantes.some(t=>t.a!==p.a||t.b!==p.b))return null
 return emitir('conocido',!inversa,'Coinciden en ese dato. '+[p.a,p.b].map(d=>'«'+d.f.s+'»').join(' y ')+'.',[p.a,p.b],'acuerdo en un atributo',true)
}

function fecha(q,xs){
 if(q.xs.some(t=>t.k==='hora')){
  const i=xs.findIndex((t,j)=>t.n!==null&&['las','la','a'].includes(xs[j-1]?.k))
  if(i<0)return null
  return texto(xs.slice(i,xs[i+1]?.n!==null?i+2:i+1)).replace(' ',':')
 }
 let fechas=xs.filter(t=>dias.has(t.k)||meses.has(t.k))
 if(q.xs.some(t=>t.k==='mes'))fechas=fechas.filter(t=>meses.has(t.k))
 if(q.xs.some(t=>t.k==='dia'))fechas=fechas.filter(t=>dias.has(t.k))
 if(fechas.length>1){
  const i=xs.findIndex(t=>['al','a','hasta','para'].includes(t.k))
  if(i>0)fechas=fechas.filter(t=>xs.indexOf(t)>i)
 }
 return unico(fechas)?.t??null
}
const limite=grupo('pero porque aunque ya mientras sino excepto segun cuando para luego hoy mañana ahora ayer originalmente finalmente')
function frase(xs){
 const a=[...xs]
 // Los sustantivos homógrafos de preposiciones conservan el artículo.
 if(xs.length===2&&articulo.has(xs[0].k)&&prep.has(xs[1].k))return xs[1].t
 while(a.length&&(!util(a[0])||a[0].k==='uno')&&a[0].k!=='este')a.shift()
 const fin=a.findIndex((t,i)=>i&&limite.has(t.k))
 if(fin>0)a.length=fin
 while(a.length&&!util(a.at(-1))&&a.at(-1).k!=='este')a.pop()
 if(!a.length||a.length>6||a.some(indefinido)||hay(a,grupo('y ni no que')))return null
 return texto(a)
}
function extraer(q,d,xs,revisado=false){
 if(!xs.length)return null
 if(q.tipo==='fecha')return fecha(q,xs)
 if(q.tipo==='color')return unico(xs.filter((t,i)=>esColor(t)&&i>xs.indexOf(d.pred)))?.t??null
 const pos=xs.indexOf(d.pred)
 const cola=pos>=0?xs.slice(pos+1):xs
 const ancla=t=>q.tema.some(u=>igual(t,u))
 const campo=xs.findIndex(t=>ancla(t)&&!informa(t)&&t!==d.pred)
 const k=xs.findLastIndex((t,i)=>i<xs.length-1&&prep.has(t.k))
 if(q.tipo==='persona'){
  const candidatos=xs.filter(t=>nombre(t)&&t!==d.pred&&!ancla(t)&&!d.src.includes(t))
  if(candidatos.length===1)return candidatos[0].t
  if(pos>0&&xs[pos+1]?.k!=='de')return frase(xs.slice(0,pos))
  if(k>=0&&['a','de','por'].includes(xs[k].k))return frase(xs.slice(k+1))
  return null
 }
 if(q.tipo==='lugar'||q.tipo==='modo'){
  if(q.xs.some(t=>t.k==='destino')){
   const destino=xs.findIndex(t=>t.k==='destino')
   if(destino>=0&&pos>=destino&&cola.length)return frase(cola)
   if(destino>=0&&destino+1<xs.length)return frase(xs.slice(destino+1))
  }
  if(q.tipo==='lugar'&&campo>=0&&xs[campo+1]&&ancla(xs[campo])&&(xs[campo+1].n!==null||xs[campo+1].k==='este'))return texto(xs.slice(campo,campo+2))
  if(k>=0&&(lugar.has(xs[k].k)||xs[k].k==='con'&&q.tipo==='modo'||['de','del'].includes(xs[k].k)&&q.xs[0]?.k==='de')){
   const valor=frase(xs.slice(k+1))
   return valor==='este'?texto(xs.slice(k)):valor
  }
  if(revisado&&cola.length<=3&&!cola.some(ancla))return frase(cola)
  return null
 }
 if(q.tipo==='material'&&!['de','del'].includes(xs[k]?.k)&&!revisado)return null
 if(q.tipo==='estado'&&!rasgos(d).some(r=>typeof r.eje==='number'))return null
 if(k>=0&&['como','por'].includes(xs[k].k)||revisado&&k>=0&&['a','al','en','hasta'].includes(xs[k].k)&&!ancla(xs[k+1]))return frase(xs.slice(k+1))
 if(campo>=0&&campo>pos&&campo+1<xs.length&&xs[campo+1]?.k!=='para'){
  const valor=frase(xs.slice(campo+1))
  if(valor)return valor
 }
 const j=xs.findLastIndex((t,i)=>(ancla(t)||informa(t))&&verbo(t,xs,i)&&!articulo.has(xs[i-1]?.k))
 let complemento=j>=0?xs.slice(j+1):cola
 while(complemento.length>1&&complemento[0].v&&/^(?:ir|ser|haber)$/.test(complemento[0].v))complemento=complemento.slice(1)
 if(complemento[0]?.k==='a'&&ancla(complemento[1]??{}))complemento=complemento.slice(2)
 if(complemento.length>=3&&complemento[0].v&&complemento[1].k==='en')complemento=complemento.slice(2)
 return frase(complemento)
}
function fuenteSolicitada(q,ds){
 if(q.id.length)return {id:q.id,explicita:true}
 const ids=ds.map(d=>claves(d.src)).filter(a=>a.length&&comun(a,q.tema).length)
 const fuentes=[...new Set(ids.map(identidad))]
 if(fuentes.length===1)return {id:ids[0],explicita:false}
 return null
}
function voces(q,ds){
 if(q.atribucion){
  const i=q.xs.findIndex(informa)
  const clavesDato=claves(q.xs.slice(i+1))
  if(!clavesDato.length||q.xs.some(t=>t.k==='no'))return null
  const lista=ds.filter(d=>d.fuente&&!d.directa&&!d.incierta&&!d.neg&&cubre(clavesDato,d.xs))
  const nombres=[...new Set(lista.map(nombreFuente))]
  if(!nombres.length||ds.some(d=>d.revisa))return null
  return emitir('conocido',nombres.join(' y '),nombres.join(' y ')+'.',lista,'atribución inversa',true)
 }
 const voz=fuenteSolicitada(q,ds)
 if(!voz)return null
 if(!voz.explicita&&!hay(q.xs,reportar)&&!q.xs.some(informa)&&
    !ds.some(d=>d.directa&&d.pred&&comun([d.pred],q.xs).length&&['objeto','material','lugar'].includes(q.tipo)))return null
 const coincide=d=>cubre(voz.id,d.src)
 const deVoz=ds.filter(coincide)
 if(!deVoz.length){
  if(voz.explicita&&ds.some(d=>d.fuente&&comun(q.tema,d.xs).length))return falta(ds,'¿Qué dijo '+texto(q.fuente)+'?',true)
  return null
 }
 const tema=q.tema.filter(t=>!voz.id.includes(t)&&!comun([t],voz.id).length)
 const candidatos=[]
 for(const d of deVoz){
  if(d.directa&&!voz.explicita&&d.xs.some(t=>t.k==='cuando'||t.k==='si'||t.k==='y'))continue
  const afin=comun(tema,d.xs)
  const reporta=hay(q.xs,reportar)||q.xs.some(informa)
  const elipsis=['es','son','esta','estan','sera','seran','era','lo','la'].includes(d.xs[0]?.k)||d.xs.some((t,i)=>t.k==='lo'||t.k==='la'&&i===d.v-1)
  const antecedentes=elipsis?ds.slice(0,ds.indexOf(d)).filter(u=>comun(tema,u.xs).length):[]
  if(d.incierta||d.cancelada||d.neg||!afin.length&&tema.length&&!(reporta||antecedentes.length===1))continue
  const valor=extraer(q,d,d.revisa?d.recorte:d.xs,d.revisa)
  if(valor)candidatos.push({valor,d,peso:afin.length,antecedentes:afin.length?[]:antecedentes})
 }
 if(!candidatos.length)return null
 const max=Math.max(...candidatos.map(c=>c.peso))
 const mejores=candidatos.filter(c=>c.peso===max||c.d.revisa)
 const ultima=mejores.findLast(c=>c.d.revisa)
 const elegida=q.anterior?mejores[0]:ultima??mejores[0]
 if(!q.anterior&&!ultima&&new Set(mejores.map(c=>c.valor)).size>1)return falta(mejores.map(c=>c.d),'¿Cuál de las versiones de esa fuente buscas?')
 return presentar([...elegida.antecedentes,...mejores.map(c=>c.d)],elegida.valor,nombreFuente(elegida.d),!!ultima)
}
function revisar(q,ds){
 const actuales=ds.filter(d=>d.revisa)
 if(!actuales.length)return null
 // Se exige al menos un argumento compartido con la consulta. Elipsis
 // solo en cláusulas vecinas, o con referencia nominal inequívoca.
 const candidatos=[]
 for(const d of actuales){
  const j=ds.indexOf(d)
  const mismaVoz=t=>!d.fuente||identidad(d.src)===identidad(t.src)||cubre(q.id,t.src)&&cubre(q.id,d.original)
  const previo=ds.slice(0,j).filter(t=>!t.cancelada&&comun(q.tema,t.original).length&&mismaVoz(t))
  const base=previo.at(-1)
  const tema=comun(q.tema,d.original)
  const nueva=ds[j+1]
  const siguiente=nueva&&nueva.f.i===d.f.i&&!nueva.revisa&&!nueva.incierta&&
   (nueva.actual||['es','son','sera','esta','queda'].includes(nueva.xs[0]?.k)||comun(q.tema,nueva.xs).length)
  const tramo=siguiente?nueva:d
  const apoyo=base??ds[j-1]
  if(!apoyo&&!tema.length)continue
  if(q.id.length&&d.fuente&&!cubre(q.id,d.src)&&!comun(q.id,d.original).length&&!comun(q.id,apoyo?.original??[]).length)continue
  if(q.id.length&&!q.id.every(t=>[apoyo,d,tramo].some(a=>a&&comun([t],[...a.original,...a.src]).length)))continue
  if(!tema.length&&!base&&!comun(q.tema,tramo.xs).length&&!(q.tipo==='lugar'&&q.xs.some(t=>encuentro.has(t.v))&&apoyo?.xs.some(t=>encuentro.has(t.v))))continue
  if(!tema.length&&base&&d.f.i-base.f.i>1&&!comun(q.tema,tramo.xs).length)continue
  const ligado=tema.length||comun(q.tema,tramo.xs).length
  if(base&&!ligado&&j>0){
   const contiguo=ds[j-1]
   // Un verbo compartido no identifica dos sujetos diferentes.
   const nominal=q.tema.filter(t=>!t.v||articulo.has(q.xs[q.xs.indexOf(t)-1]?.k))
   const omitidos=nominal.filter(t=>!comun([t],base.original).length)
   if(omitidos.length&&ds.slice(0,j-1).some(e=>comun(omitidos,e.original).length))continue
   if(nominal.length&&contiguo!==base&&!comun(nominal,contiguo.original).length)continue
  }
  if(!tema.length&&!siguiente&&base){
   // Una frase con un complemento nominal propio no hereda el del
   // turno previo. Por ejemplo, puede haber cambiado otra reserva.
   const corte=d.recorte.findIndex(t=>['a','al','para','por','hasta','en'].includes(t.k))
   const argumento=claves(corte<0?[]:d.recorte.slice(0,corte)).filter(t=>!omitir.has(t.k)&&!(q.tipo==='persona'&&roles.has(t.k)))
   if(argumento.length&&!comun(argumento,base.original).length&&!d.incierta&&!d.cancelada)continue
   const inmediato=ds[j-1]
   if(inmediato!==base&&!comun(claves(inmediato.original),base.original).length)continue
  }
  const datos=[...new Set([apoyo,d,tramo].filter(Boolean))]
  const antes=apoyo&&extraer(q,apoyo,apoyo.xs)
  const xs=tramo.recorte
  if(d.incierta||d.cancelada||tramo.neg){
   if(!d.operador&&!ligado&&q.tipo==='objeto')continue
   if(antes&&(tema.length||d.f.i-apoyo.f.i<=1))candidatos.push({datos,antes,valor:null,d})
   continue
  }
  // El complemento del verbo de cambio no siempre nombra un valor.
  // Al trasladar algo, por ejemplo, hace falta expresar el destino.
  const reparacion=/^(?:corr|rectifi|perdon|enmi)/.test(d.operador?.k??'')
  if(q.tipo==='lugar'){
   const direccion=xs.findLast(t=>lugar.has(t.k))
   if(!direccion&&!reparacion&&!siguiente&&!ligado)continue
   if(direccion?.k==='desde'&&q.xs[0].k!=='de')continue
   if(xs.some(t=>dias.has(t.k)||meses.has(t.k))&&!xs.some(t=>['en','al','por'].includes(t.k)))continue
  }
  if(q.tipo==='objeto'){
   const esNombre=q.xs.some(t=>t.v==='llamar'||t.k==='titulo'||t.k==='nombre')
   const nombra=a=>a.some(t=>t.v==='llamar'||t.k==='titulo'||t.k==='nombre')
   if(esNombre&&!nombra(xs)&&!(reparacion&&base&&nombra(base.original)))continue
   const predicados=q.tema.filter(t=>t.v&&!articulo.has(q.xs[q.xs.indexOf(t)-1]?.k))
   if(predicados.length&&!comun(predicados,xs).length&&!(reparacion&&base&&comun(predicados,base.original).length))continue
   if(hay(q.xs,grupo('con de por'))&&hay(xs,grupo('hasta desde'))&&!comun(q.tema,xs).length)continue
  }
  const valor=extraer(q,tramo,xs,true)
  if(!valor||valor===texto(d.recorte)&&!tema.length&&!base)continue
  if(q.tipo==='lugar'&&/^(?:cosas?|sitio|otro|otra|nuevo|nueva)$/.test(valor.toLowerCase()))continue
  if(!tema.length&&!antes&&(!base||!ligado&&!d.operador))continue
  if(!tema.length&&!siguiente&&q.tipo==='fecha'&&previo.length>1&&previo.some(t=>!comun(claves(t.original),base.original).length))continue
  candidatos.push({datos,antes,valor,d})
 }
 const c=q.anterior?candidatos[0]:candidatos.at(-1)
 if(!c)return null
 if(q.anterior)return c.antes?presentar(c.datos,c.antes):null
 if(!c.valor)return falta(c.datos)
 const ajena=ds.find(d=>d.fuente&&!d.revisa&&!c.datos.includes(d)&&comun(q.tema,d.xs).length&&identidad(d.src)!==identidad(c.d.src))
 if(ajena&&!q.id.length&&c.d.fuente)return null
 return presentar(c.datos,c.valor,'',true)
}

export function vigencia73(pregunta,filas){
 if(typeof pregunta!=='string'||pregunta.length>1200||!Array.isArray(filas)||!filas.length||filas.length>24)return null
 const q=consulta(pregunta)
 if(!q)return null
 const ds=declaraciones(filas)
 if(!ds?.length)return null
 const acuerdo=contraste(q,ds)
 if(acuerdo)return acuerdo
 if(!q.modo||hay(q.xs,grupo('no nunca tampoco')))return null
 if(q.id.length&&ds.some(d=>cubre(q.id,d.src)&&!d.directa))return voces(q,ds)??revisar(q,ds)
 return revisar(q,ds)??voces(q,ds)
}
