// Pruebas finitas por consulta, sin consultar el historial fuera de las filas
// recibidas. Las reglas no introducen individuos nuevos.
import {normal59 as n} from './indice59.mjs'
import {compilarCadena73,preguntaCadena73,proyectarCadena73,parteCadena73,informesCadena73} from './leerCadenaContextual73.mjs'

const unico=a=>[...new Set(a)]
const identidad=h=>[h.s,h.p,h.o,h.l,+h.neg].join('|')
const compatible=(a,b)=>!a||!b||a===b
const equivalente=(a,b)=>a.p===b.p||a.p==='con'&&['tener','llevar'].includes(b.p)
const misma=(a,b)=>a.s===b.s&&equivalente(a,b)&&a.o===b.o&&compatible(a.l,b.l)
const ligar=(a,s)=>a.s==='*'?{...a,s}:a
const aliases=new Set(['nombre','significado','unico'])
function referencias(hechos,s){
 const r=new Map([[s,[]]])
 const pendientes=[s]
 const enlaces=hechos.filter(h=>!h.neg&&aliases.has(h.p)&&h.o)
 const seguros=enlaces.filter(h=>!enlaces.some(k=>h.p===k.p&&
   (k.s===h.s&&k.o!==h.o||h.p==='nombre'&&k.s!==h.s&&k.o===h.o)))
 for(const actual of pendientes){
  for(const h of seguros){
   const directo=h.s===actual,inverso=h.o===actual&&h.p==='nombre'
   const prefijo=h.p==='significado'&&actual.startsWith(h.s+' de ')
   if(!directo&&!inverso&&!prefijo)continue
   const nuevo=inverso?h.s:h.o+actual.slice(h.s.length)
   if(r.has(nuevo)||r.size>=32||r.get(actual).includes(h))continue
   r.set(nuevo,[...r.get(actual),h])
   pendientes.push(nuevo)
  }
 }
 return r
}
function cierre({hechos,reglas}){
 const xs=[],vistos=new Set()
 const poner=h=>{
  const k=identidad(h)
  if(vistos.has(k))return
  vistos.add(k);xs.push(h)
 }
 for(const h of hechos)poner({...h,bases:[]})
 if(xs.length>420||reglas.length>160)return null
 const nombres=hechos.filter(x=>x.p==='nombre'&&!x.neg)
 // Cada nombre identifica a un referente solo si el enlace es inequívoco.
 const pares=nombres.filter(h=>!nombres.some(k=>k.s===h.s&&k.o!==h.o||k.s!==h.s&&k.o===h.o))
 const sujetos=unico([...hechos.map(h=>h.s),...pares.map(h=>h.o)].filter(Boolean))
 const opciones=[]
 for(const r of reglas){
  const lista=r.premisas.some(t=>t.s==='*')?sujetos:['']
  for(const s of lista)opciones.push({...ligar(r,s),premisas:r.premisas.map(p=>ligar(p,s))})
 }
 if(opciones.length>400)return null
 for(let k=0;k<=32;k++){
  const inicio=xs.length
  for(const h of pares)for(const x of xs){
   if(aliases.has(x.p)||!compatible(h.l,x.l)||!x.s)continue
   const s=x.s===h.s?h.o:x.s===h.o?h.s:''
   if(s)poner({...x,s,l:x.l||h.l,bases:[h,x]})
   if(xs.length>420)return null
  }
  for(const r of opciones){
   let ramas=[{l:r.l,bases:[]}]
   for(const p of r.premisas){
    const candidatos=xs.filter(x=>misma(p,x)&&p.neg===x.neg)
    const nuevas=new Map()
    for(const {l,bases} of ramas)for(const x of candidatos){
     if(compatible(l,x.l))nuevas.set(l||x.l,{l:l||x.l,bases:[...bases,x]})
    }
    ramas=[...nuevas.values()]
    if(!ramas.length)break
   }
   for(const b of ramas)poner({...r,...b})
   if(xs.length>420)return null
  }
  if(inicio===xs.length)return {xs,opciones}
 }
 return null
}
function prueba(hechos){
 const vistos=new Set()
 function sumar(x){
  if(vistos.has(x))return
  for(const a of x.bases??[])sumar(a)
  vistos.add(x)
 }
 for(const x of hechos)sumar(x)
 return [...vistos]
}
function respuesta(hechos,valor,estado='hipotesis',pregunta='',decisivo=true){
 const filas=new Map()
 for(const h of prueba(hechos)){
  if(h.ancla){
   const {i,j,s}=h.ancla
   filas.set(i+'|'+j,{turno:i,clausula:j,contenido:s,metodo:'antecedente del pronombre'})
  }
  const {i,j,s}=h.f
  const metodo=h.premisas?'regla del relato':aliases.has(h.p)?'referencia nominal':h.p==='en'?'localización':'premisa del relato'
  filas.set(i+'|'+j,{turno:i,clausula:j,contenido:s,metodo})
 }
 const evidencia=[...filas.values()]
 const pasos=evidencia.length
 const texto=valor?valor+'.':(estado==='contradiccion'?'Hay una contradicción. ':'Falta información. ')+pregunta
 return {estado,valor,evidencia,texto,pregunta,confianza:valor?(pasos>1?.87:.84):0,decisivo,pasos}
}
function consultas(xs,q){
 const refs=referencias(xs,q.s),r=[]
 for(const [s,camino] of refs)r.push({q:{...q,s},camino,visitados:[s]})
 if(q.p==='en'&&q.campo){
  for(const {q:a,camino,visitados} of r){
   for(const x of xs){
    if(x.neg||x.s!==a.s||x.p!=='en'||visitados.includes(x.o)||r.length>=64||camino.some(b=>b.p==='en'&&!compatible(b.l,x.l)))continue
    r.push({q:{...a,s:x.o},camino:[...camino,x],visitados:[...visitados,x.o]})
   }
  }
 }
 return r
}
function pendiente(r,xs,opciones,l,camino=[],vistos=new Set()){
 if(vistos.has(r)||vistos.size>=24)return null
 vistos.add(r)
 const bases=r.premisas.map(p=>xs.find(x=>misma(p,x)&&p.neg===x.neg&&compatible(l,x.l)))
 const pruebas=[...camino,r,...bases.filter(Boolean)]
 const p=r.premisas[bases.indexOf(undefined)]
 if(!p)return null
 const op=xs.find(x=>misma(p,x)&&p.neg!==x.neg&&compatible(l,x.l))
 if(op)return {p,op,pruebas:[...pruebas,op]}
 for(const previa of opciones){
  if(!misma(p,previa)||previa.neg!==p.neg||!compatible(l,previa.l))continue
  const causa=pendiente(previa,xs,opciones,l,pruebas,vistos)
  if(causa)return causa
 }
 return {p,pruebas}
}
function describir(p,etiquetas){
 const s=etiquetas.get(p.s)||p.s
 const obj=p.p==='tipo'?p.o:p.a.map(x=>x.t).join(' ')
 if(p.frase&&!/^un[a]? |^alguien |^algo /i.test(p.frase))return p.frase
 const v=p.verbo||(p.p==='tipo'?'es':p.p==='con'?'lleva':p.p)
 return [s,p.neg?'no':'',v,obj].filter(Boolean).join(' ')
}
function falta(xs,opciones,consultas,q,etiquetas){
 const sujeto=q.sujeto||q.s
 const evidencia=[]
 for(const {q:a,camino} of consultas){
  const pendientes=opciones.filter(h=>a.s===h.s&&proyectarCadena73(h,a)&&!h.neg&&compatible(q.l,h.l))
  for(const r of pendientes){
   const causa=pendiente(r,xs,opciones,q.l,camino)
   if(!causa)continue
   const {p,op,pruebas}=causa
   const dato=describir(p,etiquetas)
   const pregunta=op?'¿Qué otra regla se aplica al no cumplirse «'+dato+'»?':
    '¿Se cumple la condición «'+dato+'»'+(q.l?' en '+(q.sitio||q.l):'')+'?'
   return respuesta(pruebas,null,'desconocido',pregunta)
  }
  if(camino.length)evidencia.push(...camino)
 }
 const relacionados=xs.filter(x=>x.s===q.s&&q.s)
 if(q.p==='en'&&q.campo&&evidencia.length){
  const destino=evidencia.at(-1).a.map(x=>x.t).join(' ')
  return respuesta(evidencia,null,'desconocido','¿En qué '+q.campo+' se encuentra «'+destino+'»?')
 }
 if(q.p==='contener'&&evidencia.length)return respuesta(evidencia,null,'desconocido','¿Qué contiene «'+sujeto+'»?')
 if(q.p.startsWith('de ')&&evidencia.length)return respuesta(evidencia,null,'desconocido','¿De qué '+q.campo+' es '+q.p.slice(3)+' '+sujeto+'?')
 if(q.p.startsWith('campo ')&&(relacionados.length||evidencia.length)){
  const otros=xs.filter(x=>x.s!==q.s&&x.p===q.p)
  const decisivo=!!(relacionados.length&&(otros.length||relacionados.some(x=>x.p.startsWith('campo ')||x.p==='tipo'&&x.premisas)))
  return respuesta([...evidencia,...relacionados,...otros.slice(0,1)],null,'desconocido','¿Qué '+q.p.slice(6)+' tiene «'+sujeto+'»?',decisivo)
 }
 if(q.p==='significado'&&relacionados.length)return respuesta(relacionados,null,'desconocido','¿Qué significa «'+sujeto+'»'+(q.l?' en '+(q.sitio||q.l):'')+'?')
 return null
}

export function cadenaContextual73(pregunta,filas,previa=''){
 if(!Array.isArray(filas)||!filas.length||filas.length>24||typeof pregunta!=='string'||pregunta.length>360)return null
 let q=preguntaCadena73(pregunta)
 if(!q&&previa&&/^¿?y /i.test(pregunta)){
  const antes=preguntaCadena73(previa)
  if(antes?.sujeto&&previa.endsWith(antes.sujeto+'?')){
   const otro=pregunta.replace(/^¿?y /i,'')
   q=preguntaCadena73(previa.slice(0,-antes.sujeto.length-1)+otro)
  }
 }
 if(!q||filas.some(x=>!x||typeof x.s!=='string'||x.s.length>520))return null
 const conflicto=informesCadena73(filas,q)
 if(conflicto){
  const {marca,candidatos}=conflicto
  const lista=unico(candidatos.map(h=>'«'+h.a.map(x=>x.t).join(' ')+'»'))
  return respuesta([{f:marca},...candidatos],null,'contradiccion','¿Qué versión debo tomar para '+q.sujeto+', '+lista.join(' o ')+'?')
 }
 const base=compilarCadena73(filas)
 if(!base)return null
 const mundo=cierre(base)
 if(!mundo)return null
 const {xs,opciones}=mundo
 const preguntas=consultas(xs,q)
 if(q.inverso)preguntas.push({q:{...q,s:q.inverso,p:'tipo'},camino:[]})
 if(q.p.startsWith('campo ')){
  const parte=parteCadena73(q)
  if(parte)preguntas.push(...consultas(xs,parte))
 }
 const aciertos=[]
 for(const {q:a,camino} of preguntas){
  for(const x of xs){
   if(a.s===q.inverso&&(!x.frase||x.p!=='tipo')||x.s!==a.s||x.neg||!compatible(q.l,x.l)||camino.some(b=>b.p==='en'&&!compatible(b.l,x.l)))continue
   const valor=proyectarCadena73(x,a)
   if(valor)aciertos.push({valor,hechos:[...camino,x]})
  }
 }
 if(!aciertos.length)return falta(xs,opciones,preguntas,q,base.etiquetas)
 const pruebas=prueba(aciertos.flatMap(x=>x.hechos))
 const opuestos=xs.filter(x=>pruebas.some(a=>misma(a,x)&&a.neg!==x.neg))
 if(opuestos.length){
  const positivo=pruebas.find(a=>misma(a,opuestos[0])&&!a.neg)||opuestos[0]
  return respuesta([...pruebas,...opuestos],null,'contradiccion','¿Es correcta la afirmación «'+describir(positivo,base.etiquetas)+'» o su negación?')
 }
 if(unico(aciertos.map(x=>n(x.valor))).length!==1){
  const valores=unico(aciertos.map(x=>'«'+x.valor+'»'))
  return respuesta(pruebas,null,'desconocido','¿Cuál de estas opciones corresponde a '+(q.sujeto||q.campo)+', '+valores.join(' o ')+'?')
 }
 const {valor,hechos}=aciertos[0]
 return respuesta(hechos,valor,'hipotesis','',prueba(hechos).length>1||hechos.some(h=>h.ancla)||q.p==='significado')
}
