// Consulta efímera. Las hipótesis estadísticas solo segmentan el enunciado.
// La decisión requiere igualdad de entidad, sentido, relación y fuente.
import {resultado} from './semrespuesta72.mjs'
import {oraciones,unicos} from './creenciasBase73.mjs'
import {analizarDialogo73,preguntaDialogo73,nombreFuente} from './lecturaDialogo73.mjs'
import {movimiento,intercambio} from './semlexico72.mjs'

function hechos(partes,leer){
 const datos=[]
 let ultimo=null
 for(const d of partes){
  const anterior=ultimo
  ultimo=null
  if(d.previa)continue
  const fuente=d.fuente?nombreFuente(leer(d.fuente)):null
  if(d.fuente&&!fuente)continue
  let xs=d.xs.filter(t=>t.k!=='no')
  let a=analizarDialogo73(xs)
  // Una corrección elíptica también se vuelve a analizar. Nunca se rellena
  // un argumento a partir de la pregunta o de un emisor distinto.
  if(!a&&anterior&&d.enmienda&&!d.neg&&!anterior.neg&&!fuente&&!anterior.fuente&&
     d.f.i<=anterior.f.i+1&&xs.length>0&&xs.length<=4){
   const prev=anterior.xs,valor=anterior.v.tokens
   if(prev.at(-1)===valor.at(-1)){
    // Alinear con el complemento más próximo al valor. Una preposición
    // anterior del nombre compuesto sigue formando parte de la entidad.
    const limite=prev.indexOf(valor[0])
    const corte=prev.slice(0,limite).map(t=>t.k).lastIndexOf(xs[0].k)
    const propuesta=[...prev.slice(0,corte>0?corte:limite),...xs]
    const combinado=analizarDialogo73(propuesta)
    if(combinado?.rel===anterior.rel&&combinado.s.id===anterior.s.id&&
       combinado.v.tokens.every(t=>xs.includes(t))){
     a=combinado
     xs=propuesta
    }
   }
  }
  if(!a)continue
  ultimo={...d,xs,fuente,...a}
  datos.push(ultimo)
 }
 return datos
}

// Revisar el dato completo antes de invertir la consulta. Si cambia la
// propietaria de un objeto, la antigua tampoco puede recuperarlo por la
// consulta inversa. Una fuente solo puede retirar sus propias afirmaciones.
function revisar(datos){
 let activas=[]
 for(const d of datos){
  if(d.enmienda){
   activas=activas.filter(a=>a.s.id!==d.s.id||a.rel!==d.rel||
    d.fuente&&a.fuente?.id!==d.fuente.id||d.neg&&a.v.id!==d.v.id)
  }
  activas.push(d)
 }
 return activas
}

const metodos={p:'pertenencia',c:'color',m:'material',n:'nombre',l:'ubicación'}
function presentar(p,datos,estado,valor,frase,pregunta='',decisivo=false){
 const evidencia=[]
 for(const d of datos){
  if(d.enmienda&&d.enmienda!==d.f)evidencia.push(Object.freeze({
   turno:d.enmienda.i,clausula:d.enmienda.j,contenido:d.enmienda.s,metodo:'rectificación explícita'}))
  const e={turno:d.f.i,clausula:d.f.j,contenido:d.f.s,metodo:'etiquetado estadístico de diálogo',
   entidad:d.s.texto,relacion:metodos[d.rel]??d.rel,valor:d.v.texto,minimo:d.minimo}
  if(d.fuente)e.fuente=d.fuente.texto
  if(d.neg)e.negado=true
  if(d.enmienda)e.correccion=true
  evidencia.push(Object.freeze(e))
 }
 const minimo=Math.min(p.minimo,...datos.map(d=>d.minimo))
 const confianza=valor===null?0:Math.min(estado==='hipotesis'?.67:.88,minimo)
 const r=resultado(estado,valor,frase,evidencia,confianza,pregunta)
 return Object.freeze({...r,dialogo:true,minimoConsulta:p.minimo,decisivo})
}

const exclusivo=p=>p.argumento==='s'&&!p.rel.startsWith('verbo/')
function elegir(p,datos){
 const arg=p.argumento,res=arg==='s'?'v':'s'
 const referencia=p[arg].id
 const ancladas=datos.filter(d=>d[arg].id===referencia)
 const candidatas=ancladas.filter(d=>d.rel===p.rel)
 const conFuente=candidatas.filter(d=>!p.fuente||p.fuente.id===d.fuente?.id)
 const asunto=p[arg].texto
 const falta=(apoyos,firme)=>{
  const pregunta=p.atribucion?'¿Quién comunicó ese dato sobre «'+asunto+'»?':
   p.tipo==='p'&&!p.fuente&&arg==='s'?'¿A quién pertenece «'+asunto+'»?':
   '¿Puedes precisar '+(p.fuente?'qué indicó '+p.fuente.texto:'ese dato')+' sobre «'+asunto+'»?'
  return presentar(p,apoyos,'desconocido',null,'No consta esa información. '+pregunta,pregunta,firme)
 }
 if(!conFuente.length){
  if(p.fuente&&candidatas.length)return falta(candidatas,true)
  if(ancladas.length&&p.tipo==='p'&&!p.atribucion)return falta(ancladas,ancladas.some(d=>d.tipo==='m'))
  return null
 }
 // Una consulta inversa debe considerar correcciones que ya no contengan
 // el nombre consultado. Mantener también esas premisas en la evidencia.
 const ambitos=new Set(conFuente.map(d=>d.s.id))
 const relevantes=datos.filter(d=>d.rel===p.rel&&ambitos.has(d.s.id)&&(!p.fuente||p.fuente.id===d.fuente?.id))
 const vigentes=revisar(relevantes)
 const coinciden=vigentes.filter(d=>d[arg].id===referencia)
 const positivas=coinciden.filter(d=>!d.neg)
 const negadas=coinciden.filter(d=>d.neg)
 const enmienda=relevantes.some(d=>d.enmienda)
 if(p.atribucion){
  const emisores=positivas.filter(d=>d.v.id===p.v.id&&d.fuente)
  const fuentes=unicos(emisores.map(d=>d.fuente.id))
  if(!fuentes.length)return falta(relevantes,true)
  const valor=fuentes.map(id=>emisores.find(d=>d.fuente.id===id).fuente.texto).join(' y ')
  return presentar(p,relevantes,'conocido',valor,valor+'.','',true)
 }
 const disputa=positivas.find(d=>negadas.some(e=>e[res].id===d[res].id))
 const opciones=new Map(positivas.map(d=>[d[res].id,d[res].texto]))
 const inversa=arg==='v'&&p.tipo==='p'&&positivas.some(d=>vigentes.some(e=>e.s.id===d.s.id&&!e.neg&&e.v.id!==d.v.id))
 if(disputa||opciones.size>1&&exclusivo(p)||inversa){
  const datos=inversa?vigentes:coinciden
  const versiones=unicos(datos.map(d=>(d.fuente?d.fuente.texto+' ':'')+(d.neg?'niega ':d.fuente||disputa?'afirma ':'')+'«'+d[inversa?'v':res].texto+'»'))
  const pregunta='¿Qué versión es correcta?'
  return presentar(p,relevantes,'contradiccion',null,'Hay versiones incompatibles sobre «'+asunto+'». '+versiones.join(' y ')+'. '+pregunta,pregunta,true)
 }
 if(!opciones.size)return falta(relevantes,true)
 if(opciones.size>1){
  const pregunta='¿Te refieres a '+[...opciones.values()].map(x=>'«'+x+'»').join(' o ')+'?'
  return presentar(p,relevantes,'ambiguo',null,pregunta,pregunta,!!p.fuente)
 }
 const elegido=positivas.find(d=>!d.fuente)??positivas[0]
 const valor=elegido[res].texto
 const fuente=elegido.fuente
 const inicio=fuente?'Según '+fuente.texto+', ':''
 return presentar(p,relevantes,fuente?'hipotesis':'conocido',valor,inicio+valor+'.','',!!fuente||enmienda||p.tipo==='p')
}

export function dialogoEntrenado73(filas,q,{leer},anterior=null){
 if(process.env.FRANKY_SIN_DIALOGO==='1'||!filas.length||filas.length>24)return null
 let p=preguntaDialogo73(q)
 if(!p&&anterior&&q[0]?.k==='y'&&q.length>=2&&q.length<=7){
  const antes=preguntaDialogo73(anterior)
  if(!antes||antes.atribucion||antes.fuente)return null
  const tokens=antes[antes.argumento].tokens
  const inicio=anterior.indexOf(tokens[0]),fin=anterior.indexOf(tokens.at(-1))
  const i=inicio>0&&['el','la','los','las'].includes(anterior[inicio-1].k)?inicio-1:inicio
  const proxima=[...anterior.slice(0,i),...q.slice(1),...anterior.slice(fin+1)]
  p=preguntaDialogo73(proxima)
  if(p?.rel!==antes.rel||p.argumento!==antes.argumento)return null
 }
 if(!p)return null
 const partes=oraciones(filas,leer,true)
 if(!partes?.length)return null
 // No convertir una escena dinámica, un préstamo o un traslado en una
 // colección de atributos estáticos. Los resuelve el lector de eventos.
 if(partes.some(d=>d.xs.some(t=>movimiento.has(t.k)||intercambio.has(t.k))))return null
 const datos=hechos(partes,leer)
 return datos.length?elegir(p,datos):null
}
