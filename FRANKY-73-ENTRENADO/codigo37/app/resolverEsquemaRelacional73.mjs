import {esquema,normal} from './leerEsquemaRelacional73.mjs'

// Una arista sólo admite hechos del mismo predicado y conserva sus propias
// pruebas. No se permite sustituir una unión fallida por mera coaparición.
const quita=s=>s.replace(/^(?:(?:a|de|en|el|la|las|los|un|una|tambien|solo|ambas|tanto|su) )+/,'')
const verbo=s=>s.replace(/\b(?:el|la|una?|su|solo|tambien|ambas) /g,'').replace(/\s+/g,' ').trim()
const objeto=(s,t)=>{
 s=quita(s).replace(/ (?:como|al mismo|a el mismo|durante|desde) .+$/,'')
 if(s.startsWith(t+' '))s=quita(s.slice(t.length+1))
 if(s.startsWith(t+'s '))s=quita(s.slice(t.length+2))
 if(!s||s===t||s.includes(' ')||/^(?:cada|una?|todos?|otra?|ese|esa|algo|alguien|nadie|ningun[oa]?)$/.test(s))return null
 return s
}
function valores(s,t){
 if(s.startsWith('tanto '))s=s.slice(6).replace(' como ',' y ')
 const xs=s.replace(/^amb[oa]s \S+, /,'').split(' y ').map(x=>objeto(x,t))
 return xs.every(Boolean)?xs:[]
}
function hechos(e,filas,excluidas){
 const lista=[]
 const a=e.inv?e.b:e.a,b=e.inv?e.a:e.b
 const activo=e.v.split(' ')[0]
 const agente=activo.replace(/[aoe]$/,'')
 let atributo='',anterior=null
 for(const f of filas){
  if(excluidas.has(f))continue
  let s=normal(f.s)
  if(/\b(?:no|nunca|sin|si|cada|quizas|podria|deberia|parece|cree|posible|tal vez|nadie)\b/.test(s))continue
  const agrega=(sujeto,complemento,apoyo)=>{
   for(const x of valores(sujeto,a))for(const y of valores(complemento,b))
    lista.push({x:e.inv?y:x,y:e.inv?x:y,f,apoyo})
  }
  s=s.replace(/ (?:tambien|solo|ambas) /g,' ').replace(/ ambos (?!\S+,)/g,' ')
  if(e.v==='@'||e.v==='tiene'){
   for(const parte of s.split(/ y (?=(?:el|la) (?:\S+ )?de )/)){
    const m=parte.match(/^(?:el|la) (?:(.+?) )?de (.+?) (?:es|se llama|se denomina) (.+)$/)
    if(m){
     if(m[1]){atributo=m[1];anterior=f}
     if(atributo.split(' ')[0]===b)agrega(m[2],m[3],anterior)
    }
    const k=parte.match(/^(.+?) (?:tiene|posee|lleva|contiene) (.+)$/)
    if(k&&(e.v==='tiene'&&parte.includes(' tiene ')||quita(k[2]).startsWith(b+' ')))agrega(k[1],k[2])
   }
   continue
  }
  // El locativo puede preceder al verbo o acompañarlo como complemento.
  const loc=e.v.match(/^(\S+) (en|de)$/)
  if(loc){
   const punto=s.match(/^de (.+?) llamad[oa] (\S+) (\S+) (.+)$/)
   if(punto&&punto[3]===activo&&loc[2]==='de')agrega(punto[4],punto[2])
   const [,v,p]=loc
   const partes=s.split(/(?:,| y) (?=(?:en|de) )/)
   let recuperable=false
   for(const parte of partes){
    const m=parte.match(new RegExp('^'+p+' (.+?) '+v+' (.+)$'))
    if(m){agrega(m[2],m[1]);recuperable=true}
    else if(recuperable){
     const n=parte.match(/^(?:de|en) (.+?) ((?:el|la) .+)$/)
     if(n)agrega(n[2],n[1])
    }
   }
   const m=s.match(new RegExp('^(.+?) (?:se )?'+v+' '+p+' (.+)$'))
   if(m)agrega(m[1],m[2])
  }
  // Las pasivas y los pronombres de objeto invierten los argumentos.
  const pasiva=s.match(/^(.+?) (?:fue|es|esta) (\S+)[ai]d[oa] por (.+)$/)
  if(pasiva&&pasiva[2]===agente)agrega(pasiva[3],pasiva[1])
  const inversa=s.match(new RegExp('^(.+?) (?:lo|la|los|las) '+activo+' (.+)$'))
  if(inversa)agrega(inversa[2],inversa[1])
  const nominal=s.match(/^(.+?) esta bajo (?:el|la) (\S+) de (.+)$/)
  if(nominal&&nominal[2]===activo)agrega(nominal[3],nominal[1])
  const agenteDe=s.match(/^(?:el|la) (\S+) de (.+?) es (.+)$/)
  if(agenteDe&&agenteDe[1].replace(/[oa]$/,'')===agente)agrega(agenteDe[3],agenteDe[2])
  // Una transferencia admite dos perspectivas (dador/receptor).
  const transferencia=e.v.match(/^(?:confia|entrega|envia|da|manda) (\S+)$/)
  if(transferencia){
   const m=s.match(/^(.+?) recibe (?:el|la) (\S+) de (.+)$/)
   if(m&&m[2]===transferencia[1])agrega(m[3],m[1])
  }

  const directa=s.match(new RegExp('^(.+?) (?:se )?'+activo+'n? (.+)$'))
  if(directa&&!loc){
   let cola=directa[2]
   const frase=verbo(cola)
   const fija=e.v.slice(activo.length).trim()
   if(!fija||frase.startsWith(fija+' ')){
    if(fija)cola=frase.slice(fija.length+1)
    agrega(directa[1],cola)
   }
  }
 }
 return lista
}
export function resolverEsquemaRelacional73(q,filas,previa=null){
 if(!q||q.length>512||!filas?.length||filas.length>24||filas.some(f=>!f.s||f.s.length>1200))return null
 if(previa&&/^y (?:el|la)? ?de /i.test(q))q=previa.replace(/ de(?:l)? .+$/i,' de '+q.split(/ de /i).at(-1))
 const regla=esquema(q,filas)
 if(!regla)return null
 const {camino,inicio,unidad,distinto}=regla
 const pruebas=new Set([regla.f,...camino.map(e=>e.f)])
 const excluidas=new Set(pruebas)
 const formas=new Map()
 for(const f of filas)for(const palabra of f.s.match(/[\p{L}\d]+/gu)??[])formas.set(normal(palabra),palabra)
 let actual=inicio,paso
 const responde=(estado,valor=null)=>{
  const foco=formas.get(actual)??actual
  const relacion=paso.v==='@'?(paso.inv?paso.a:paso.b):paso.v
  const campo=paso.b==='quien'?'persona':paso.b
  const pregunta=valor?null:'¿Puedes precisar qué '+campo+' corresponde a «'+foco+'» por la relación «'+relacion+'»?'

  const texto=valor?valor+'.':(estado==='desconocido'?'Me falta información. ':'Hay datos incompatibles. ')+pregunta
  const evidencia=[...pruebas].map(f=>({contenido:f.s,turno:f.i,clausula:f.j,metodo:'composición de roles declarados'}))
  return {estado,valor,confianza:valor ? .68 : 0,texto,pregunta,evidencia,decisivo:true,pasos:camino.length}
 }
 for(let i=0;i<camino.length;i++){
  const e=camino[i]
  paso=e
  // El objeto transportado puede no tener nombre propio. En tal caso
  // la preposición liga directamente el origen al receptor.
  const siguiente=camino[i+1]
  if(e.v==='@'&&siguiente?.inv&&siguiente.v==='recibe'){
   const entregas=[]
   for(const f of filas){
    const m=normal(f.s).match(/^(?:el|la) (\S+) de (.+?) (?:va a|llega a|se envia a|se entrega a) (.+)$/)
    if(m&&m[1]===e.b&&objeto(m[2],e.a)===actual){
     const y=objeto(m[3],siguiente.b)
     if(y)entregas.push({f,y})
    }
   }
   if(entregas.length){
    paso=siguiente
    for(const h of entregas)pruebas.add(h.f)
    if(new Set(entregas.map(h=>h.y)).size>1){
     if(unidad)pruebas.add(unidad)
     return responde(unidad?'contradiccion':'desconocido')
    }
    actual=entregas[0].y
    i++
    continue
   }
  }
  const posibles=hechos(e,filas,excluidas).filter(h=>h.x===actual&&!(distinto&&e.inv&&h.y===inicio))
  for(const h of posibles){
   pruebas.add(h.f)
   if(h.apoyo)pruebas.add(h.apoyo)
  }
  const opciones=new Set(posibles.map(h=>h.y))
  if(!opciones.size)return responde('desconocido')
  if(opciones.size>1){
   if(unidad||e.limite)pruebas.add(unidad||e.limite)
   return responde((unidad||e.limite||e.unico)&&!(distinto&&e.inv)?'contradiccion':'desconocido')
  }
  actual=opciones.values().next().value
 }
 return formas.has(actual)?responde('hipotesis',formas.get(actual)):responde('desconocido')
}
