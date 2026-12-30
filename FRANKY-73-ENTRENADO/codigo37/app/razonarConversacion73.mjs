import {directa73,separarPeticion73} from './marcoPragmatico73.mjs'
import {criterioContexto73} from './criterioContexto73.mjs'
import {eleccionDialogo73} from './eleccionDialogo73.mjs'
import {discordancia73} from './discordancia73.mjs'
import {ordenContexto73} from './ordenContexto73.mjs'
import {enlacesMundo73} from './enlacesMundo73.mjs'
import {indirecta73,peticion73,ejemplosNumericos73} from './peticiones73.mjs'
import {vigencia73} from './razonarVigencia73.mjs'
import {cotidiano73} from './lectorCotidiano73.mjs'
import {contrastes73} from './contrastes73.mjs'
import {porDemostracion73} from './secuencias73.mjs'
import {extraerRespuesta73} from './extraccionAprendida73.mjs'
// El estado de esta vía sólo vive en la sesión. Se pueden reconstruir
// los pasos a partir de las declaraciones visibles en /evidencia72.
import {resolver,concluir,texto} from './creenciasBase73.mjs'
import {consulta73,alinear73} from './lecturaConversacion73.mjs'
import {recursosRelato72 as api} from './relato72.mjs'
import {normal59} from './indice59.mjs'

function resolverPregunta(p,filas){
 const datos=alinear73(p,filas)
 if(!datos.length)return null
 const tema='«'+texto(p.q)+'»'
 const r=resolver(datos,tema,'¿Puedes confirmar el dato sobre '+tema+'?')
 const respuesta=concluir(r,'concordancia de la pregunta con los argumentos')
 // Un complemento directo sin la clase nombrada en la pregunta es una
 // propuesta del relato. La sintaxis no certifica esa clasificación.
 if(r.fila?.implicito&&!r.atribuido)return {...respuesta,estado:'hipotesis',confianza:.6,
  texto:'Por el contexto, '+r.valor+'.',conversacion:true,revisado:r.rectificado&&datos.length>1}
 return {...respuesta,conversacion:true,revisado:r.rectificado&&datos.length>1}
}
// La pregunta de seguimiento sustituye una sola entidad. Nunca se toma
// como afirmación. Sin un alineamiento único se descarta la proyección.
function continuar(anterior,s,filas){
 const xs=api.leer(s)
 if(!anterior||xs[0]?.k!=='y'||xs.length<2||xs.length>4)return null
 const alternativas=[]
 for(const t of anterior.xs){
  if(t===anterior.pred||t.v)continue
  const q=anterior.q,i=q.indexOf(t)
  const j=['el','la','los','las','mi','mis'].includes(q[i-1]?.k)?i-1:i
  const p=consulta73(texto([...q.slice(0,j),...xs.slice(1),...q.slice(i+1)]))
  if(!p||p.clase!==anterior.clase||p.pred?.k!==anterior.pred?.k)continue
  const r=resolverPregunta(p,filas)
  if(r)alternativas.push({p,r})
 }
 return alternativas.length===1?alternativas[0]:null
}
// Mantener la interfaz del lector aislado. Genesis activa el arbitraje global
// con los resultados del grafo y del relato en cada turno.
export function crearConversacion73({integrar=false}={}){
 const criterio=criterioContexto73()
 let filas=[],i=0,anterior=null,ultima=null
 function borrar(){criterio.borrar();filas=[];i=0;anterior=ultima=null}
 function turno(s,local,grafo,especial=false){
  if(process.env.FRANKY_SIN_CONVERSACION==='1'){borrar();return null}
  const previa=anterior
  const anteriorTexto=ultima,profundo=integrar&&process.env.FRANKY_SIN_PROFUNDIZACION!=='1'
  const contexto=profundo&&process.env.FRANKY_SIN_CONTEXTO!=='1'
  anterior=ultima=null
  if(s.length>1200||/[\p{C}]/u.test(s)||s.split(/[¿]/u).length>2||s.split(/[?]/u).length>2)return null
  let corte=s.indexOf('¿')
  if(corte<0&&s.endsWith('?'))corte=Math.max(s.lastIndexOf('.'),s.lastIndexOf(';'))+1
  if(corte<0&&/^(?:qu[ée]|cu[aá]l|qui[eé]n|cu[aá]nt[oa]s|c[oó]mo|cu[aá]ndo|(?:en|con|de|a) qu[ée]|dime|recu[eé]rdame|puedes decirme)\b/iu.test(s))corte=0
  // Un nexo relativo o condicional al principio de una afirmación
  // no la convierte en pregunta. Conservamos las consultas sin signos.
  if(contexto&&corte===0&&!/[?¿]/u.test(s)&&/^(?:cuando|como|quien)\s/iu.test(s)&&
    (s.includes(',')||s.endsWith('.')))corte=-1
  const simple=contexto&&filas.length&&corte<0?directa73(s,true):null
  let implicita=simple?{pregunta:simple,entrada:''}:profundo&&corte<0&&filas.length?indirecta73(s):null
  if(contexto)implicita=separarPeticion73(s,implicita)
  let entrada=implicita?.entrada??(corte<0?s:s.slice(0,corte))
  if(implicita)corte=0
  if(profundo&&corte>0){
   // Las muletillas que abren una pregunta no son hechos del mundo.
   const inicio=entrada.search(/[^.!;]*$/u),parte=entrada.slice(inicio).trim()
   const claves=normal59(parte).split(' ').filter(Boolean)
   if((['segun','para'].includes(claves[0])&&claves.length>=2&&claves.length<=5||
     contexto&&claves[0]==='si')&&parte.endsWith(',')){
    entrada=entrada.slice(0,inicio)
    corte=inicio
   }else if(claves.length&&claves.every(x=>apertura.has(x)))entrada=entrada.slice(0,inicio)
   else entrada=entrada.replace(/[,:]\s*$/u,'')
  }
  const frases=entrada.split(/[.!;]/u).map(x=>x.trim()).filter(Boolean)
  if(frases.length&&!/[?¿]/u.test(entrada)){
   i++
   filas.push(...frases.map((s,j)=>({s,i,j:j+1})))
   filas=filas.filter(f=>f.i>i-12).slice(-24)
   if(contexto){
    const aclarada=criterio.observar(filas,frases)
    if(aclarada&&corte<0&&!especial)return aclarada
   }
  }
  if(corte<0||!filas.length||corte>0&&/[,]\s*$/.test(entrada))return null
  const interrogacion=s.indexOf('?',corte)
  const extraida=implicita?.pregunta??s.slice(corte,profundo&&interrogacion>=0?interrogacion+1:undefined)
  const pregunta=contexto?directa73(extraida)??extraida:extraida
  const seguimiento=frases.length?null:anteriorTexto
  ultima=pregunta
  if(!profundo||reservar(normal59(pregunta).split(' '),filas))return legado(pregunta,frases,previa,local,grafo)
  const combinar=r=>contexto?criterio.resolver({pregunta,filas,previa:seguimiento,legado:r,local,grafo,especial}):r
  if(especial){
   // Si un turno mezcla reglas y su propia pregunta se protege el
   // planificador e inventario, conservando la inferencia de relaciones.
   if(frases.length>=2&&sigueRegla(pregunta,entrada)){
    const r=discordancia73(pregunta,filas)??relaciones(pregunta,filas)??contrastes73(pregunta,filas)
    if(r?.decisivo)return {...combinar(r),conversacion:true}
   }
   const r=legado(pregunta,frases,previa,local,grafo)
   if(!frases.length||!sigueRegla(pregunta,entrada))return r
   return combinar(r)
  }
  const nuevo=combinar(acordar(pregunta,filas,seguimiento,local,grafo,legado(pregunta,frases,previa,local,grafo),!!implicita))
  return nuevo?Object.freeze({...nuevo,conversacion:true}):null
 }
 function legado(pregunta,frases,previa,local,grafo){
  const p=consulta73(pregunta)
  const paso=p?{p,r:resolverPregunta(p,filas)}:frases.length?null:continuar(previa,pregunta,filas)
  if(!paso)return extraerRespuesta73(pregunta,filas,[local,grafo])
  anterior=paso.p
  const r=paso.r
  if(!r)return extraerRespuesta73(pregunta,filas,[local,grafo])
  // Sólo una revisión explícita o varias versiones simultáneas justifican
  // reconsiderar un resultado con evidencia de un lector especializado.
  const previos=[local,grafo].filter(Boolean)
  if(previos.some(x=>x.estado==='contradiccion')&&!r.revisado)return null
  if(previos.some(x=>x.decisivo&&x.estado==='desconocido'))return null
  if(previos.some(x=>x.valor!==null&&normal59(x.valor)===normal59(r.valor)))return null
  if(previos.some(x=>x.estado!=='desconocido')&&!r.revisado&&r.estado!=='contradiccion')return null
  return Object.freeze(r)
 }
 return {borrar,turno,contexto:()=>({pregunta:ultima,filas})}
}

const apertura=new Set('ahora entonces bueno a ver dime oye por favor pues vale mira asi que y al final o sea en fin con eso todo esto una duda pregunta recuerdame sabes puedes decirme me dirias tu'.split(' '))
function reservar(xs,filas){
 // La planificación, las asociaciones personales y la atribución
 // afectiva mantienen su memoria transaccional propia.
 if(xs.includes('sentir')||xs.includes('siento')||xs.includes('significado'))return true
 const plan=xs.some(x=>['puedo','paralelo','tarea','falta','termino','debo','siguiente'].includes(x))
 return plan&&filas.some(f=>{
  const ks=normal59(f.s).split(' ')
  return ks.includes('para')&&ks.some(k=>['necesito','debo','quiero'].includes(k))
 })
}
function sigueRegla(q,entrada){
 const ks=normal59(q).split(' ')
 return !ks.some(k=>['significa','significan','cantidad','cuantos','cuantas','total','motivo'].includes(k))&&
  normal59(entrada).split(' ').some(k=>['cada','todos','todas','cuando','si','ningun','cualquier'].includes(k))
}
function relaciones(q,filas){
 return ordenContexto73(q,filas)??enlacesMundo73(q,filas)
}
function acordar(q,filas,previa,local,grafo,antigua,implicita){
 const demostracion=ejemplosNumericos73(q,filas)??porDemostracion73(q,filas)
 if(demostracion)return demostracion
 const desacuerdo=discordancia73(q,filas)
 if(desacuerdo?.decisivo)return desacuerdo
 const anteriores=[local,grafo,antigua].filter(Boolean)
 const fuertes=anteriores.filter(r=>r.estado==='conocido'||r.decisivo)
 if(grafo?.estado==='conocido'&&grafo.evidencia?.some(e=>e.corregir)&&!antigua?.revisado&&!normal59(q).split(' ').includes('segun'))return antigua
 const eleccion=eleccionDialogo73(q,filas)
 if(eleccion?.decisivo&&eleccion.valor!=null&&!anteriores.some(r=>r.estado==='contradiccion'))return eleccion
 const version=process.env.FRANKY_SIN_VIGENCIA==='1'?null:vigencia73(q,filas)
 if(version?.decisivo){
  if(version.valor!=null&&anteriores.some(x=>x.decisivo&&x.valor===version.valor))return antigua
  if(version.valor&&normal59(q).split(' ').includes(normal59(version.valor))){
   const inferida=relaciones(q,filas)
   if(inferida?.decisivo)return inferida
   if(eleccion?.decisivo)return eleccion
  }
  return version
 }
 if(eleccion?.decisivo&&!anteriores.some(r=>r.estado==='contradiccion'))return eleccion
 if(anteriores.some(x=>x.estado==='contradiccion'))return antigua
 const explicada=peticion73(q,filas,implicita)
 if(explicada)return explicada
 const inferida=relaciones(q,filas)
 if(inferida?.decisivo)return inferida
 const habitual=cotidiano73(q,filas,previa)
 if(habitual?.decisivo&&habitual.actualizado)return habitual
 const paralelo=process.env.FRANKY_SIN_CONTRASTES==='1'?null:contrastes73(q,filas)
 if(paralelo?.decisivo){
  if(paralelo.valor!=null&&fuertes.some(r=>r.valor===paralelo.valor))return antigua
  if(paralelo.valor!=null&&fuertes.some(r=>r.decisivo&&r.valor!=null)&&!paralelo.evidencia.some(e=>e.turno>1))return antigua
  return paralelo
 }
 if(fuertes.some(r=>r.decisivo||r.estado==='conocido'&&r.valor!=null))return antigua
 if(habitual?.decisivo)return habitual
 if(antigua?.revisado)return antigua
 return version??eleccion??paralelo??antigua??habitual??inferida
}
