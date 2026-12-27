// Lectura local de propiedades y de sus versiones. Cada interpretación
// proyecta una sola variable sobre una entidad antes de comparar valores.
import {eventos73} from './creenciasEventos73.mjs'
import {cuentas73} from './creenciasCuentas73.mjs'
import {grupo,esColor,negacion,mental,percepcion,movimiento,opuesto} from './semlexico72.mjs'
import {oraciones,clave,texto,hay,unicos,resolver,concluir,falta,ambiguedad} from './creenciasBase73.mjs'

const perspectivas=new Set([...mental,...percepcion,...negacion,...grupo('segun si antes ayer mañana anteriormente cuando seria podia podria crees dijeron piensan regla significa significaban causaria porque excepto salvo suponiendo parecio recuerdo acordaba propiedad propiedades')])
const funcionales=grupo('el la los las un una unos unas ese esa este esta aquel aquella mismo misma unico unica solo sola')
const relativos=grupo('a de del al en por para con como cual cuales quien donde que yo me te se mi mis tu su es son esta tiene fue era estaba hecho hecha fabricado fabricada ahora color llamo llama llamado llamadas tipo clase')
const desconocidos=grupo('uno una algun alguna cualquiera alguien nadie algo ninguno ninguna otro otra varios varias desconocido desconocida indeterminado indeterminada alguno alguna distinto distinta diferentes igual mismo misma o')
const lazos=grupo('de del para al en con')
const materiales=grupo('metal material tejido tela composicion')
const atributos=grupo('color material metal tejido tela forma nombre apodo raza clase tipo estado idioma lengua')
const personal=new Map([['nacer','nacimiento'],['vivir','residencia'],['residir','residencia'],['trabajar','trabajo']])
const voces=grupo('es son esta estan llama vivo vive nacio naci reside resido trabaja trabajo')
const temporal=grupo('antes ayer entonces previamente anteriormente originalmente inicialmente')
const retractar=grupo('pintar teñir cambiar sustituir borrar quitar perder retirar sacar mover llevar trasladar pasar')
const hablar=grupo('habla hablan hablado hablada habladas hablados oye oyen escuchan escucha doblada doblado')
const interrogador=grupo('como cual que quien donde')
const nombre=t=>t&&/^\p{Lu}/u.test(t.t)&&!funcionales.has(t.k)&&!relativos.has(t.k)
const sinInicio=(xs,g)=>{const i=xs.findIndex(t=>!g.has(t.k));return i<0?[]:xs.slice(i)}
const sinDet=xs=>sinInicio(xs,funcionales)
const sujeto=xs=>sinDet(xs.filter(t=>!['no','se'].includes(t.k)))
const forma=xs=>clave(xs.filter(t=>!funcionales.has(t.k)))
const mismo=(a,b)=>forma(a)===forma(b)
const legible=xs=>texto(xs).replace(/^mi /i,'tu ').replace(/^mis /i,'tus ')
const sinDuda=xs=>xs.length&&xs.length<10&&!hay(xs,desconocidos)&&!xs.some(t=>['que','y','pero','no','ni','si'].includes(t.k))
const respuesta=xs=>sinDuda(xs)?texto(xs):null

// Los determinantes no forman parte del identificador, sí el posesivo
// y los complementos. «La cámara de Ava» y «mi cámara» no se fusionan.
function designacion(xs){
 const a=sujeto(xs)
 return a.length>0&&a.length<10&&!a.some(t=>['quien','que','cual','otra','otro','o','y','ella','ellos','lo','eso'].includes(t.k))?a:null
}
function peticion(q){
 const i=q.findIndex(t=>atributos.has(t.k))
 const lugar=q.find(t=>personal.has(t.v))
 const llamada=q.some(t=>t.v==='llamar')
 const loc=q.some(t=>t.k==='donde')||q[0]?.k==='en'&&['que','cual'].includes(q[1]?.k)
 const hecho=q.some(t=>['hecho','hecha','fabricado','fabricada'].includes(t.k))
 let rel
 if(lugar&&loc&&!q.some(t=>['pais','provincia','calle','barrio','continente','año'].includes(t.k)))rel=personal.get(lugar.v)
 else if(llamada)rel='nombre'
 else if(i>=0)rel=q[i].k
 else if(hecho)rel='material'
 else if(loc&&q.some(t=>['esta','encuentra','halla'].includes(t.k)))rel='ubicación'
 // Una relación nominal puede ser nueva. Su valor solo se acepta si la
 // misma relación se expresó como nombre con un complemento explícito.
 else if(q[0]?.k==='cual'&&q[1]?.k==='es'&&q[4]&&['de','del'].includes(q[4].k))rel='@'+q[3].k
 else return null
 if(materiales.has(rel))rel='material'
 if(['lengua','idioma'].includes(rel))rel='idioma'
 const verbal=q.findIndex(t=>voces.has(t.k)||t===lugar||['tiene','encuentra','halla','soy','llaman','llamo','son'].includes(t.k))
 let a
 if(verbal>=0){
  a=q.slice(verbal+1)
  a=sinInicio(a,grupo('hecho hecha fabricado fabricada de del'))
  if(a[0]?.k==='el'||a[0]?.k==='la'){
   if(a[1]&&(atributos.has(a[1].k)||'@'+a[1].k===rel)&&['de','del'].includes(a[2]?.k))a=a.slice(3)
  }
  if(!a.length&&lugar?.forma?.persona===1)a=[{k:'yo',t:'yo',raiz:'yo'}]
 }else if(i>=0&&['de','del'].includes(q[i+1]?.k))a=q.slice(i+2)
 if(!a||q.some(t=>['favorito','favorita','preferido','preferida','primero','primera','ultimo','ultima'].includes(t.k)))return null
 a=designacion(a.filter(t=>!['ahora','actualmente','hoy'].includes(t.k)))
 if(!a)return null
 const filtro=rel==='ubicación'?q.slice(1,verbal).find(t=>!funcionales.has(t.k)&&!relativos.has(t.k)&&t.n===null):null
 const etiqueta=i>=0?q[i].t.toLowerCase():rel.slice(rel.startsWith('@')?1:0)
 return {rel,a,filtro,etiqueta}
}

function lectura(d,p){
 const xs=d.xs
 const j=xs.findIndex((t,i)=>i>0&&(voces.has(t.k)||personal.has(t.v))&&t.t!=='esta')
 if(j<1||d.previa||hay(xs.slice(0,j),temporal)||xs.some(t=>t.k==='sin'))return null
 let a=designacion(xs.slice(0,j)),b=xs.slice(j+1),v=xs[j]
 if(!a||!b.length)return null
 const n=b.findIndex(x=>['desde','durante','aunque','pero'].includes(x.k))
 if(n>=0)b=b.slice(0,n)
 let rel
 if(v.v==='llamar'&&xs[j-1]?.k==='se')rel='nombre'
 else if(personal.has(v.v)&&b[0]?.k==='en'){
  rel=personal.get(v.v);b=sinDet(b.slice(1))
 }else if(['es','esta'].includes(v.k)){
  if((atributos.has(a[0]?.k)||p.rel==='@'+a[0]?.k)&&['de','del'].includes(a[1]?.k)){
   rel=atributos.has(a[0].k)?a[0].k:'@'+a[0].k
   a=sinDet(a.slice(2))
   if(materiales.has(rel))rel='material'
   if(rel==='lengua')rel='idioma'
   if(!a.length)return null
  }else if(hay(b,hablar)&&b.some(t=>t.k==='en')){
   rel='idioma';b=b.slice(b.findIndex(t=>t.k==='en')+1)
  }else if(b[0]?.k==='en'||v.k==='esta'&&['guardada','guardado','situado','situada','ubicada','ubicado'].includes(b[0]?.k)&&b[1]?.k==='en'){
   rel='ubicación';b=sinDet(b.slice(b[0].k==='en'?1:2))
  }else if(['hecho','hecha','fabricado','fabricada'].includes(b[0]?.k)&&b[1]?.k==='de'||b[0]?.k==='de'){
   b=b.slice(b[0].k==='de'?1:2)
   if(b[0]?.k==='color'){rel='color';b=b.slice(1)}
   else if(!nombre(b[0])&&!funcionales.has(b[0]?.k))rel='material'
  }else if(esColor(b[0]))rel='color'
  else if(['un','una'].includes(b[0]?.k)){rel='clase';b=b.slice(1)}
  else if(opuesto(b[0]?.k))rel='estado'
 }
 if(!rel)return null
 if(['clase','material'].includes(rel)&&b[1]?.k==='de'&&b[2]?.k==='pura'&&b[3]?.k==='raza')b=b.slice(0,1)
 if(rel==='material'&&['puro','pura'].includes(b.at(-1)?.k))b=b.slice(0,-1)
 if(['color','estado','nombre','material','clase'].includes(rel)&&b.length>3)return null
 const valor=respuesta(b)
 return valor?{...d,a,rel,b,valor,prefijo:xs.slice(0,j),verbo:v}:null
}

// Solo se completa una rectificación elíptica si conserva el predicado
// anterior y este tenía un único sujeto explícito.
function extraer(partes,p){
 const hechos=[]
 let anterior
 for(const d of partes){
  let h=lectura(d,p)
  if(!h&&anterior&&d.enmienda&&!d.fuente&&!anterior.fuente&&!anterior.neg){
   const xs=d.xs
   let repetido=xs[0]?.k===anterior.verbo.k||xs[0]?.k==='se'&&xs[1]?.k===anterior.verbo.k
   if(!repetido&&xs.length===1&&anterior.rel==='color'&&esColor(xs[0]))repetido=true
   if(repetido){
    const nuevo=xs[0].k==='se'?xs.slice(1):xs.length===1?[anterior.verbo,...xs]:xs
    const candidato=lectura({...d,xs:[...anterior.prefijo,...nuevo]},p)
    if(candidato?.rel===anterior.rel)h=candidato
   }
  }
  if(h)hechos.push(h)
  anterior=h
 }
 return hechos
}

function formular(rel,a,filtro,etiqueta){
 const s=legible(a)
 if(rel==='nacimiento')return '¿En qué ciudad nació '+s+'?'
 if(rel==='ubicación')return filtro?'¿Dónde está «'+s+'» entre los posibles lugares ('+filtro.t+')?':'¿Dónde está «'+s+'»?'
 if(rel==='nombre')return '¿Cuál es el nombre de «'+s+'»?'
 if(rel==='material')return '¿De qué material está hecho el objeto «'+s+'»?'
 if(rel==='color'||rel==='raza')return '¿De qué '+rel+' es «'+s+'»?'
 return '¿Qué '+etiqueta+' corresponde a «'+s+'»?'
}

function menciona(d,a){
 const sujetos=a.filter(t=>!funcionales.has(t.k)&&!lazos.has(t.k))
 return sujetos.length&&sujetos.every(t=>d.xs.some(u=>u.k===t.k))
}
function propiedad(c,p){
 const {rel,etiqueta,filtro}=p
 let {a}=p
 const {partes,hechos,leer}=c
 const apoyos=[]
 // Un parentesco de dos pasos se descompone en dos consultas del mismo
 // índice. Nunca se usa una dirección en disputa para completar la ruta.
 if(rel==='nombre'&&['abuelo','abuela'].includes(a[0].k)&&/^(?:patern|matern)[ao]$/.test(a[1]?.k)&&a[2]?.k==='de'){
  const origen=leer(a[1].k[0]==='m'?'madre de':'padre de').concat(a.slice(3))
  const enlaces=hechos.filter(d=>d.rel==='nombre'&&mismo(d.a,origen))
  if(!enlaces.length)return null
  const intermedio=resolver(enlaces,'el nombre de '+texto(origen),formular('nombre',origen))
  if(!intermedio.fila)return intermedio.duda
  if(intermedio.atribuido)return null
  apoyos.push(...enlaces)
  a=leer(a[0].k==='abuela'?'madre de':'padre de').concat(intermedio.fila.b)
 }
 const alias=hechos.filter(d=>d.rel==='nombre'&&mismo(d.a,a))
 const opciones=[a]
 if(rel!=='nombre'&&alias.length){
  const r=resolver(alias,'el nombre de '+texto(a),formular('nombre',a))
  if(!r.fila)return r.duda
  if(!r.atribuido){opciones.push(r.fila.b);apoyos.push(...alias)}
 }
 const afines=d=>d.rel===rel||['tipo','raza'].includes(rel)&&d.rel==='clase'
 const referencias=partes.filter(d=>opciones.some(s=>menciona(d,s)))
 const candidatas=hechos.filter(d=>afines(d)&&opciones.some(s=>mismo(d.a,s)))
 // Dos sujetos que solo comparten el núcleo piden desambiguación, aun si
 // ambos tienen el mismo atributo. No se inventa una única identidad.
 if(!candidatas.length&&a.length===1){
  const cercanas=hechos.filter(d=>afines(d)&&d.a[0].k===a[0].k&&d.a.length>1&&!d.neg)
  const distintos=unicos(cercanas.map(d=>forma(d.a)))
  if(distintos.length>1){
   const opciones=distintos.map(k=>'«'+legible(cercanas.find(d=>forma(d.a)===k).a)+'»')
   return ambiguedad(cercanas,'¿Te refieres a '+opciones.join(' o ')+'?')
  }
 }
 if(!candidatas.length&&!referencias.length&&!apoyos.length)return null
 const pregunta=formular(rel,a,filtro,etiqueta)
 const articulo=['raza','clase','forma','ubicación','residencia','lengua'].includes(etiqueta)?'la ':'el '
 const tema=articulo+etiqueta+' de «'+legible(a)+'»'
 // El lector de escenas se ocupa de movimientos y del cambio de color.
 // Una propiedad obsoleta nunca debe imponerse a la escena nueva.
 if(['ubicación','color'].includes(rel)&&partes.some(d=>d.xs.some(t=>retractar.has(t.v)||rel==='ubicación'&&movimiento.has(t.k)))){
  if(rel==='ubicación'||candidatas.length)return null
 }
 if(filtro&&candidatas.some(d=>!d.b.some(t=>t.raiz===filtro.raiz)))return null
 if(!candidatas.length){
  if(rel.startsWith('@')||['estado','tipo','clase','residencia','trabajo'].includes(rel))return null
  if(referencias.some(d=>d.neg||d.fuente||d.xs.some(t=>t.k==='que'||t.k==='y')))return null
  if(rel==='ubicación'&&(!filtro||!referencias.some(d=>d.xs.some(t=>t.raiz===filtro.raiz)&&hay(d.xs,desconocidos))))return null
  if(rel==='color'&&!referencias.some(d=>d.xs.some(t=>t.k==='unica'||t.k==='unico'||t.k==='sola'||t.k==='solo')))return null
  if(rel==='nombre'&&!apoyos.length&&a.length>1)return null
  return falta([...apoyos,...referencias],pregunta,!!apoyos.length)
 }
 if(rel==='ubicación'&&candidatas.length===1&&!filtro&&candidatas.every(d=>!d.fuente&&!d.enmienda&&d.b.length===1))return null
 const r=resolver(candidatas,tema,pregunta,apoyos)
 return concluir(r,'atributo vigente por sujeto y relación',!!apoyos.length||rel==='ubicación'&&!!filtro)
}
export function creencias73(filas,q,api){
 if(!filas.length||filas.length>24||!q.length||q.length>48||hay(q,perspectivas)||q.some(t=>t.t.length>64))return null
 const partes=oraciones(filas,api.leer)
 if(!partes?.length)return null
 if(q.some(t=>t.k.startsWith('cuant')))return cuentas73(partes,q)
 const evento=eventos73(partes,q)
 if(evento)return evento
 const p=peticion(q)
 if(!p||!hay(q,interrogador))return null
 return propiedad({partes,hechos:extraer(partes,p),leer:api.leer},p)
}
