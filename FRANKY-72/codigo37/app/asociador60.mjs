// Memoria de conceptos. La primera pasada construye el índice con los nombres
// y las explicaciones. La segunda se interroga con los ejemplos de las fichas
// y añade señales con su ID de origen. Los límites son un campo de control.
// Los términos con muchos sentidos pesan menos. Ninguna predicción entrena a otra.
import {normal59 as norm,terminos59,area59} from './indice59.mjs'
const inertes=new Set('trata refiere concepto fenomeno nombre describe describen descrito pista pista idea termino palabra conoce conocido identificar identificas identifico cientifico ciencia llamaria asunto usando dadas dato acerca forma parte cosa tipo posible ejemplo nombre deduce adivina nombra indicio corresponde corresponderia relaciona relacionado forma llama esto dice conocido trata trata significa interpretas refiere llamo mejor encaja cual dirias explica siguiente situacion'.split(' '))
const filtrar=s=>terminos59(s).filter(t=>!inertes.has(t)&&t.length>=3)
const distintos=xs=>[...new Set(xs)]
const claves=s=>filtrar(s).slice(0,60)
const ignorable=/^(?:un[ao]?|l[ao]s?|el|mi|su|unos|unas|al|del|de) /
const sinArt=s=>s.replace(ignorable,'')
const definido=s=>s.replace(/^(?:(?:oye|y|ahora|a ver|entonces|pero|bro|pz|me puedes decir|puedes decirme|me dices|dime|explica|explicame|quiero saber|cual es el significado de|cual es la definicion de) )+/,'')
const temaDirecto=s=>sinArt(s.replace(/ (?:porfa|por favor|en pocas palabras|en palabras simples|con tus palabras|facil|para principiantes|en pocas palabras|con un ejemplo|en detalle|a fondo|a grandes rasgos|paso a paso|brevemente|en palabras sencillas|xd)$/,''))
export function objeto60(i,q){
 const n=norm(q)
 if(n.length>320||/\b(?:en mi (?:cuento|historia|idioma|relato)|inventa|historia de|cuando digo|para mi|recuerda|segun el relato|conjuga|y ademas|despues de|diferencia entre)\b/.test(n))return null
 const m=definido(n).match(/^(.*?)(?:^| )(?:que (?:es|son|seria|significa|significan|se entiende por)|que se conoce como|que sabes de|que sabes sobre|como se define|a que se refiere|podrias explicar|definicion de|describe|define|hablame de|explicame) (.+)$/)
 if(!m)return null
 const marco=m[1]
 if(marco&&!/^(?:(?:en|bajo|con|segun|sobre|dentro de|dentro del|desde|del|estoy estudiando|hablemos de|pensando en|estudiando|para|a proposito de|retomando|volviendo a|cuando hablamos de|una duda de|respecto a|ahora en|pregunta de|de|por|una pregunta sobre|vamos con|hablando de|y en) |(?:en |con )?palabras|de forma sencilla|de manera simple|a ver|bueno|oye|y |a todo esto|ahora|entonces|en general)/.test(marco))return null
 const area=marco.split(' ').map(area59).filter(Boolean).at(-1)
 const literal=i.exactos(m[2]).some(f=>norm(f.nombre)===m[2])
 const candidato=literal?m[2]:temaDirecto(m[2])
 const grupo=i.exactos(candidato)
 if(!grupo.length)return null
 const exactos=grupo.filter(f=>norm(f.nombre)===candidato)
 const lista=exactos.length?exactos:grupo
 const f=(area&&lista.find(f=>f.area===area))||lista[0]
 if(!exactos.length&&(!marco||!area&&lista.length>1))return null
 return {f,marco}
}
export function destino60(i,s){
 const limpio=temaDirecto(norm(s))
 return i.exactos(limpio).find(f=>norm(f.nombre)===limpio)||i.porNombre(limpio)
}
function construir(i){
 const temas=new Map(), indice=new Map(), nombres=new Map()
 const agregar=(d,frase,valor)=>{
  for(const t of claves(frase)){
   if(!indice.has(t))indice.set(t,new Map())
   const v=indice.get(t)
   v.set(d,Math.max(v.get(d)||0,valor))
  }
 }
 for(const f of i.porId.values()){
  const titulo=norm(f.nombre)
  if(!temas.has(titulo))temas.set(titulo,{f,alternas:[]})
  const d=temas.get(titulo)
  nombres.set(f.id,d)
  d.alternas.push(f)
  agregar(d,f.nombre,1.48)
  for(const a of f.alias)agregar(d,a,1.18)
  agregar(d,f.explicacion,1)
 }
 const N=temas.size
 function inferir(q,{area,ancla,omitirTitulo=false}={}){
  const ts=distinctTerms(q)
  const r=new Map()
  let total=0,conocidas=0
  for(const t of ts){
   const ds=indice.get(t)
   if(!ds)continue
   const idf=Math.log(1+(N-ds.size+.5)/(ds.size+.5))
   total+=idf
   conocidas++
   for(const [d,v] of ds){
    const x=r.get(d)||{d,f:d.f,base:0,peso:0,pistas:[]}
    x.base+=idf;x.peso+=idf*(omitirTitulo?Math.min(1,v):v)
    x.pistas.push([t,idf]);r.set(d,x)
   }
  }
  for(const x of r.values()){
   x.cobertura=x.base/total
   x.peso*=.42+.58*x.cobertura
   if(area===x.f.area)x.peso*=1.12
   if(ancla&&i.vecinos(ancla).some(v=>nombres.get(v.id)===x.d))x.peso*=1.14
   x.pistas=x.pistas.sort((a,b)=>b[1]-a[1]).map(([t])=>t)
  }
  const [a,b]=[...r.values()].sort((l,r)=>r.peso-l.peso).slice(0,2)
  if(!a)return null
  const cubiertas=a.pistas.length,fraccion=cubiertas/Math.max(1,ts.length)
  const margen=a.peso/(b?.peso||.00001)
  // No se fuerza un ganador por una sola palabra ni por contexto en solitario.
  const fuerte=conocidas>=2&&cubiertas>=2&&fraccion>=.38&&a.cobertura>=.55&&margen>=1.28&&
   (cubiertas>=3||margen>=1.8&&a.cobertura>.78&&ts.length<=4)
  return {f:a.f,otra:b?.f,coinciden:a.pistas,cobertura:a.cobertura,fraccion,margen,fuerte}
 }
 function distinctTerms(q){return Array.isArray(q)?distintos(q):claves(q)}
 const forma=s=>new Set(claves(s))
 const ejercicios=[]
 for(const f of i.porId.values()){
  const quitar=forma(f.nombre)
  const datos=campo=>claves(f[campo]).filter(t=>!quitar.has(t))
  ejercicios.push({f,pistas:datos('ejemplo'),control:datos('limite')})
 }
 function cotejar(campo){
  let propuestas=0,correctas=0,utiles=0
  for(const ex of ejercicios){
   if(ex[campo].length<2)continue
   utiles++
   const r=inferir(ex[campo],{omitirTitulo:true})
   if(r?.fuerte){propuestas++;if(nombres.get(r.f.id)===nombres.get(ex.f.id))correctas++}
  }
  return {utiles,propuestas,correctas}
 }
 // El identificador de la ficha es evidencia externa al clasificador. Los
 // términos nuevos proceden del ejemplo documentado, nunca de la sugerencia.
 const antes={ejemplos:cotejar('pistas'),limites:cotejar('control')}
 for(const {f,pistas} of ejercicios){
  const d=nombres.get(f.id)
  for(const t of pistas){
   if(!indice.has(t))indice.set(t,new Map())
   const v=indice.get(t);v.set(d,Math.max(v.get(d)||0,.76))
  }
 }
 const despues={ejemplos:cotejar('pistas'),limites:cotejar('control')}
 // Sólo tras puntuar la transferencia se amplía el índice a las limitaciones.
 // Los aciertos de la última pasada se cuentan como acceso al contenido leído.
 for(const {f,control} of ejercicios){
  const d=nombres.get(f.id)
  for(const t of control){
   if(!indice.has(t))indice.set(t,new Map())
   const v=indice.get(t);v.set(d,Math.max(v.get(d)||0,.66))
  }
 }
 const completo={ejemplos:cotejar('pistas'),limites:cotejar('control')}
 const lexicos=new Set([...i.porId.values()].flatMap(f=>norm([f.nombre,f.explicacion,f.ejemplo,f.limite].join(' ')).split(' ')))
 return {inferir,publica:s=>lexicos.has(s),repaso:{antes,despues,completo,vocabulario:indice.size,titulos:N,fichas:nombres.size}}
}
const memoria=new WeakMap()
export function asociador60(i){
 if(!memoria.has(i))memoria.set(i,construir(i))
 return memoria.get(i)
}
export function pistasExplicitas60(n){
 return /^(?:(?:oye|a ver|bro|pz|entonces|dime|identifica|averigua|reconoce|adivina|y) )*(?:que (?:concepto|fenomeno|principio|tema|idea|ley|termino|proceso) (?:describen|definen|identifican|unifica|explican|se deduce|se infiere|reconoces|evocan|sugieren|relacionas|relaciona|es|encaja|asocias)|a que (?:tema|concepto|idea|termino|principio) (?:corresponden|apuntan|pertenecen|se refieren)|(?:con |segun )?(?:las siguientes |estas |mis )?(?:pistas|indicios|palabras clave|palabras|palabras sueltas|rasgos|caracteristicas))\b/.test(n)
}
export function identificar60(i,q,previa){
 const n=norm(q)
 const pistas=pistasExplicitas60(n)
 if(pistas)return asociador60(i).inferir(q.replace(/^.{1,108}?[?:]/u,''),{omitirTitulo:true})
 if(n.length>520||/\b(?:calcula|determina el valor|resuelve|historia|personaje|mi nombre|para mi|me dijiste|segun yo|conjuga)\b/.test(n))return null
 const expreso=/\b(?:de que (?:concepto|fenomeno|proceso|principio|ley|efecto|concepto cientifico|teoria|tema|termino) (?:estoy hablando|se trata|hablo|hablamos|es)|que (?:concepto|principio|efecto|nombre|ley|proceso|fenomeno|termino|idea|teoria|tema|cambio de estado)|identifica (?:el |la )?(?:concepto|fenomeno|proceso)|como se (?:conoce|denomina|llama)|como llamarias|como se le (?:dice|llama)|que estoy describiendo|a que (?:concepto|tema) (?:me refiero|corresponde)|adivina (?:que|el concepto)|que nombre recibe|que seria esto|que es esto|que es aquello)\b/.test(n)
 if(!expreso)return null
 const r=asociador60(i).inferir(n,{ancla:/^(?:y|entonces|tambien) /.test(n)?previa?.f:null})
 if(!r?.fuerte||r.coinciden.length<3&&r.margen<2)return null
 return r
}
