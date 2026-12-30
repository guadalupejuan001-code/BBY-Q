import {motorInferencia73} from './motorInferenciaRelacional73.mjs'
import {compilarInferencia73,consultaInferencia73} from './leerInferenciaRelacional73.mjs'
import {normal59} from './indice59.mjs'
import {conjugar56} from './verbos56.mjs'
import {color62} from './regla62.mjs'

const dudoso=/^(?:algo|alguien|cosa|persona|objeto|uno|otr[oa]|otros|varios|alguno|unic[oa]|desconocid[oa]|nada|nadie|mismo|misma|cualquier)$/u
const etiqueta=(x,b)=>b.etiquetas.get(x)??b.rotulosConsulta?.get(x)??x
function descripcion(h,b){
 const nombre=k=>k.startsWith('?')?'alguien':etiqueta(k,b)
 if(h.p==='@en')return 'en '+nombre(h.o)
 const [lema,...prep]=h.p.split(' ')
 const singular=conjugar56(lema,'presente',3,'singular')
 const v=h.p==='ser'&&h.v==='son'?'es':singular&&!h.reflexivo&&lema!=='ser'?[singular,...prep].join(' '):h.v
 const o=h.p==='ser'&&normal59(nombre(h.o))!==h.o?h.o:nombre(h.o)
 return [nombre(h.s),h.neg?'no':'',v,o].filter(Boolean).join(' ')
}
function proyectar(k,campo,b){
 if(!k||k.startsWith('?')||k==='@'||dudoso.test(k)||campo===k)return null
 const forma=etiqueta(k,b)
 if(campo&&k.startsWith(campo+' ')){
  return forma.split(' ').slice(campo.split(' ').length).join(' ').replace(/^(?:de |del |de la )/iu,'')||null
 }
 return forma
}
function resultado(pruebas,valor,pregunta='',conflicto=false){
 const filas=new Map()
 function agregar(f,metodo){
  if(!f)return
  const {i,j,s}=f
  filas.set(i+'|'+j,{turno:i,clausula:j,contenido:s,metodo})
 }
 for(const h of pruebas){
  if(h.ancla&&!filas.has(h.ancla.i+'|'+h.ancla.j))agregar(h.ancla,'antecedente de la elipsis')
  agregar(h.f,h.si?'regla con argumentos ligados':'hecho del relato')
 }
 const evidencia=[...filas.values()]
 const pasos=evidencia.length
 const estado=valor?'hipotesis':conflicto?'contradiccion':'desconocido'
 const texto=valor?valor+'.':(conflicto?'Hay datos incompatibles. ':'Falta información. ')+pregunta
 return {valor,estado,texto,confianza:valor?0.76:0,evidencia,pasos,decisivo:true,...(pregunta?{pregunta}:{})}
}
export function inferenciaRelacional73(pregunta,filas,previa=null){
 if(typeof pregunta!=='string'||pregunta.length>360||!Array.isArray(filas)||!filas.length||filas.length>24||
   filas.some(f=>!f||typeof f.s!=='string'||f.s.length>520||/[¿?]/u.test(f.s)))return null
 const base=compilarInferencia73(filas)
 if(!base)return null
 const consultas=consultaInferencia73(pregunta,base,typeof previa==='string'&&previa.length<=360?previa:null)
 if(!consultas||!base.reglas.length&&!consultas.some(q=>q.relativa))return null
 const motor=motorInferencia73(base)
 if(!motor)return null
 const aciertos=[],dudas=[]
 for(const q of consultas){
  const r=motor(q.metas)
  if(!r)continue
  if(r.agotado)return null
  if(r.conflicto){
   const a=descripcion({...r.conflicto,neg:false},base)
   const alternativa=r.rival.o===r.conflicto.o?'su negación':'«'+descripcion(r.rival,base)+'»'
   return resultado(r.pruebas,null,'¿Es cierta la afirmación «'+a+'» o '+alternativa+'?',true)
  }
  if(r.falta){dudas.push(r);continue}
  for(const {m,bases} of r.soluciones){
   if(bases.at(-1)?.clase)continue
   const k=m.get('?valor')
   if(!k||q.exigir&&!k.startsWith(q.campo+' '))continue
   const valor=proyectar(k,q.campo,base)
   if(q.atributo==='material'&&!k.startsWith(q.campo+' de '))continue
   if((q.campo==='color'||q.atributo==='color')&&!k.startsWith('color ')&&!color62(valor))continue
   if(valor)aciertos.push({valor,bases,derivado:q.relativa||bases.some(h=>h.si)})
  }
 }
 if(aciertos.length&&!aciertos.some(a=>a.derivado))return null
 if(aciertos.length&&!base.ambigua){
  const opciones=new Map(aciertos.map(x=>[normal59(x.valor),x.valor]))
  if(opciones.size!==1)return resultado(aciertos.flatMap(x=>x.bases),null,
   '¿Cuál de las alternativas se aplica, '+[...opciones.values()].slice(0,4).map(x=>'«'+x+'»').join(' o ')+'?')
  return resultado(aciertos[0].bases,aciertos[0].valor)
 }
 if(dudas.length){
  const {falta,pruebas,opuesto}=dudas[0]
  const d=descripcion(falta,base)
  if(base.ambigua)pruebas.push({f:base.ambigua})
  const pregunta=opuesto?'¿Qué regla se aplica cuando no se cumple «'+d+'»?':'¿Se cumple la condición «'+d+'»?'
  return resultado(pruebas,null,pregunta)
 }
 if(base.ambigua&&aciertos.length)return resultado([...aciertos[0].bases,{f:base.ambigua}],null,'¿Qué alternativa confirma la condición inicial?')
 return null
}
