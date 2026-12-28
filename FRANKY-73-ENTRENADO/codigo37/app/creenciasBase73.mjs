// Lectura efímera de versiones. La fuente y la frase de rectificación se
// conservan por separado. El orden de llegada por sí solo no decide la verdad.
import {grupo} from './semlexico72.mjs'
import {resultado} from './semrespuesta72.mjs'
import {normal59} from './indice59.mjs'

export const texto=xs=>xs.map(x=>x.t).join(' ')
export const clave=xs=>xs.map(x=>x.k).join(' ')
export const hay=(xs,g)=>xs.some(x=>g.has(x.k))
export const unicos=xs=>[...new Set(xs)]

export const informes=grupo('afirma aseguran asegura aseguro afirman afirmo sostiene sostienen dice dijo dicen indica indico indican anuncia anuncian confirma informa informo informan cuenta relata anoto consta señala señalan recoge pone figura declara muestra registra registran')
const incierto=grupo('si quiza quizas probablemente posiblemente acaso podria puede tal parece supongamos imagina imagino imaginate dudo sospecho sospecha cree creo creia crei creyo creen piensa pienso pensaba pensaban supongo supone opina deseo quiero ejemplo salvo excepto siempre nunca tampoco ni jamas')
const prefijo=grupo('segun conforme')
const marca=/^(?:(?:no )?perdon(?:a|ad)?|(?:lo )?(?:rectifico|corrijo)|correccion|rectificacion|(?:me )?(?:equivoque|confundi)|meti la pata|(?:lo )?(?:dije|lei|conte|recordaba|escribi|anote|entendi|puse|copie) (?:mal|al reves)|en realidad|mejor dicho|quise decir|(?:el |la )?(?:dato correcto|respuesta correcta) es)(?: |$)/
function preparacion(a){
 const m=clave(a).match(marca)
 return m?m[0].trim().split(' ').length:0
}
const encuadre=grupo('ahora actualmente hoy ya')
export function oraciones(filas,leer,dialogo=false){
 const salida=[]
 let enmienda
 for(const f of filas){
  if(f.s.length>1200)return null
  const trozos=f.s.split(/[;]|,(?!\d|\s*sino\b)|:(?!\d)/iu).map(leer).filter(a=>a.length)
  // Para el lector entrenado, una adversativa inicia otra versión.
  // No partir enumeraciones ni citas en el lector histórico.
  if(dialogo){
   for(let i=0;i<trozos.length;i++){
    const j=trozos[i].findIndex(x=>x.k==='pero')
    if(j>=0&&j<trozos[i].length-1){
     const a=trozos[i]
     trozos.splice(i,1,...(j?[a.slice(0,j)]:[]),a.slice(j+1))
    }
   }
  }
  const todo=trozos.flat()
  if(todo.length>=96||todo.some(t=>t.t.length>64)||salida.length+trozos.length>64)return null
  // No extraer como hecho la segunda mitad de una prótasis ni una cita dudosa.
  if(hay(todo,incierto)){enmienda=null;continue}
  let fuente=''
  for(let i=0;i<trozos.length;i++){
   let xs=trozos[i]
   if(dialogo){
    const pos=xs.findIndex((x,k)=>k>0&&['rectifica','corrige'].includes(x.k))
    if(pos>0&&pos<5&&!xs.slice(0,pos).some(t=>t.k==='no')){
     enmienda=f
     fuente=texto(xs.slice(0,pos))
     xs=xs.slice(pos+1)
     if(['que','dice','aclara'].includes(xs[0]?.k))xs=xs.slice(1)
     if(!xs.length)continue
    }
    const fin=xs.findIndex((x,k)=>k>=3&&x.k==='segun')
    if(fin>0&&!fuente&&xs.length>fin+1){
     fuente=texto(xs.slice(fin+1))
     xs=xs.slice(0,fin)
    }
   }
   const n=preparacion(xs)
   if(n){
    enmienda=f
    xs=xs.slice(n)
    if(!xs.length||['al','con','de','en'].includes(xs[0].k)||!xs.some(x=>x.forma)&&['el','la','los','las'].includes(xs[0].k))continue
   }
   if(enmienda&&f.i>enmienda.i+1)enmienda=null
   const j=xs.findIndex((x,k)=>informes.has(x.k)&&xs[k+1]?.k==='que')
   if(j>0){
    if(xs.slice(0,j).some(x=>x.k==='no'))continue
    fuente=texto(xs.slice(0,j))
    xs=xs.slice(j+2)
    if(dialogo){
     const m=preparacion(xs)
     if(m){enmienda=f;xs=xs.slice(m)}
    }
   }else if(i+1<trozos.length&&(prefijo.has(xs[0].k)||informes.has(xs.at(-1).k)||
     xs[0].k==='en'&&!xs.some(x=>x.forma))){
    fuente=texto(dialogo&&informes.has(xs.at(-1).k)?xs.slice(0,-1):xs)
    continue
   }else if(prefijo.has(xs[0].k)&&xs.length>3){
    const fin=['el','la','un','una'].includes(xs[1].k)?3:2
    fuente=texto(xs.slice(0,fin));xs=xs.slice(fin)
   }
   if(!xs.length)continue
   const actual=hay(xs,encuadre)
   const previa=xs.some(x=>['ayer','antes','inicialmente','anteriormente'].includes(x.k))
   const simultaneo=clave(xs).match(/^(?:en (?:este|ese|el) (?:mismo )?(?:momento|instante)|al mismo tiempo) /)
   if(simultaneo)xs=xs.slice(simultaneo[0].trim().split(' ').length)
   xs=xs.filter(t=>!encuadre.has(t.k))
   // Una negación local bloquea el valor que niega. «No X sino Y» sí
   // proporciona un reemplazo, pero solo si se recupera el mismo predicado.
   const corte=xs.findIndex(t=>t.k==='sino')
   if(corte>0&&xs.some(t=>t.k==='no')){
    const antes=xs.slice(0,corte),no=antes.findIndex(t=>t.k==='no')
    const v=antes.findIndex((t,i)=>i>no&&t.forma&&t.k!=='se')
    if(v<0)continue
    xs=[...antes.slice(0,v+1).filter(t=>t.k!=='no'),...xs.slice(corte+1)]
    enmienda=f
   }
   const neg=xs.some(t=>t.k==='no')
   if(xs.length)salida.push({xs,f,fuente,actual,previa,neg,enmienda})
   enmienda=null
   fuente=''
  }
 }
 return salida
}

function pruebas(datos,metodo){
 const e=new Map()
 for(const d of datos){
  for(const f of [d.enmienda,d.f]){
   if(!f)continue
   const papel=f===d.f?metodo:'rectificación explícita'
   const p={turno:f.i,clausula:f.j,contenido:f.s,metodo:papel}
   if(d.fuente&&d.f===f)p.fuente=d.fuente
   if(d.enmienda&&d.f===f)p.correccion=true
   if(d.neg&&d.f===f)p.negado=true
   e.set(f,Object.freeze(p))
  }
 }
 return [...e.values()].sort((a,b)=>a.turno-b.turno||a.clausula-b.clausula)
}
export function emitir(estado,valor,frase,datos,metodo,firme=false,pregunta=''){
 const evidencia=pruebas(datos,metodo)
 if(!evidencia.length)return null
 const r=resultado(estado,valor,frase,evidencia,valor===null?0:estado==='conocido'?.88:.67,pregunta)
 return firme?Object.freeze({...r,decisivo:true}):r
}
export function falta(datos,pregunta,decisivo=false){
 return emitir('desconocido',null,pregunta,datos,'variable pendiente',decisivo,pregunta)
}
export function ambiguedad(datos,pregunta){
 return emitir('ambiguo',null,pregunta,datos,'referentes compatibles',false,pregunta)
}

// Llamar únicamente con observaciones de un mismo sujeto, relación y ámbito.
// Una fuente no corrige a otra. Una rectificación directa del interlocutor
// sí sustituye las versiones previas. Una negación sola nunca da un valor.
export function resolver(datos,tema,pregunta,apoyos=[]){
 let activos=[]
 for(const d of datos){
  if(d.enmienda)activos=activos.filter(x=>d.fuente&&d.fuente!==x.fuente||d.neg&&normal59(d.valor)!==normal59(x.valor))
  if(d.actual&&!d.fuente&&!d.neg)activos=activos.filter(x=>x.fuente||x.actual)
  activos.push(d)
 }
 const positivos=activos.filter(d=>!d.neg)
 const valores=new Map(positivos.map(d=>[d.id??normal59(d.valor),d.valor]))
 const cuestionado=activos.find(d=>d.neg&&valores.has(d.id??normal59(d.valor)))
 const todos=[...apoyos,...datos]
 if(valores.size>1||cuestionado){
  const opciones=cuestionado?'Se afirma y se niega «'+cuestionado.valor+'».':
   'Aparecen '+[...valores.values()].map(v=>'«'+v+'»').join(' y ')+'.'
  const p=cuestionado?'¿Puedes confirmar o descartar ese dato?':'¿Cuál de las versiones es correcta?'
  return {duda:emitir('contradiccion',null,'Hay versiones incompatibles sobre '+tema+'. '+opciones+' '+p,todos,'contraste de versiones',true,p)}
 }
 const directo=positivos.find(d=>!d.fuente)
 const fila=directo??positivos[0]
 const rectificado=activos.some(d=>d.enmienda&&!d.fuente)
 if(!fila)return {duda:falta(todos,pregunta,rectificado)}
 return {fila,valor:fila.valor,datos:todos,rectificado,atribuido:!directo}
}
export function concluir(r,metodo,firme=false){
 if(r.duda!==undefined)return r.duda
 const prefijo=r.atribuido?(/^(?:según|conforme|en) /iu.test(r.fila.fuente)?r.fila.fuente:'Según '+r.fila.fuente)+', ':''
 return emitir(r.atribuido?'hipotesis':'conocido',r.valor,prefijo+r.valor+'.',r.datos,metodo,
  !r.atribuido&&(r.rectificado||firme))
}
