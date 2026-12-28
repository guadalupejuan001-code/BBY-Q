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
export function crearConversacion73(){
 let filas=[],i=0,anterior=null
 function borrar(){filas=[];i=0;anterior=null}
 function turno(s,local,grafo){
  if(process.env.FRANKY_SIN_CONVERSACION==='1'){borrar();return null}
  const previa=anterior
  anterior=null
  if(s.length>1200||/[\p{C}]/u.test(s)||s.split(/[¿]/u).length>2||s.split(/[?]/u).length>2)return null
  let corte=s.indexOf('¿')
  if(corte<0&&s.endsWith('?'))corte=Math.max(s.lastIndexOf('.'),s.lastIndexOf(';'))+1
  if(corte<0&&/^(?:qu[ée]|cu[aá]l|qui[eé]n|cu[aá]nt[oa]s|c[oó]mo|cu[aá]ndo|(?:en|con|de|a) qu[ée]|dime|recu[eé]rdame|puedes decirme)\b/iu.test(s))corte=0
  const entrada=corte<0?s:s.slice(0,corte)
  const frases=entrada.split(/[.!;]/u).map(x=>x.trim()).filter(Boolean)
  if(frases.length&&!/[?¿]/u.test(entrada)){
   i++
   filas.push(...frases.map((s,j)=>({s,i,j:j+1})))
   filas=filas.filter(f=>f.i>i-12).slice(-24)
  }
  if(corte<0||!filas.length||corte>0&&/[,]\s*$/.test(entrada))return null
  const pregunta=s.slice(corte)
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
 return {borrar,turno}
}
