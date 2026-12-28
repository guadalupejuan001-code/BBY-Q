// Las alternativas y los nombres se extraen del relato. El verbo de la
// pregunta ancla el suceso y nunca aporta una premisa.
import {leer,hay,con,nombre,claves,respuesta,sinIdentificar} from './baseEventoContextual73.mjs'
import {articulo} from './semlexico72.mjs'

const duda=/^(?:no|nunca|tampoco|quizas?|puede|podria|si|supongo|parece|acaso|creo|imagino|talvez)$/
const corte=/^(?:en|a|por|para|sobre|dentro|con|sin|bajo|ya|luego|antes|despues|pero|y|o|que|cuando|al|desde|ayer|hoy|aqui|alli|estaban|estan|eran|fueron)$/
const objeto=/^(?:lo|la|los|las)$/
const indefinido=/^(?:un[oa]|algun[oa]) de (?:l[oa]s |es[oa]s |amb[oa]s )?(?:dos |ell[oa]s|amb[oa]s|\S+)/
const opciones=par=>par.map(x=>x.texto).join(' o ')
const enlace=(q,t)=>q.some(x=>x.v===t.v)&&!articulo.has(t.k)&&!/^(?:ser|haber|estar|ir|poder|deber|querer|tener|que|cual|como|quien|se|me|te|le|lo|en|de|a|para|con|por|y|al|del)$/.test(t.v)
function nominal(xs){
 const art=articulo.has(xs[0]?.k)?xs[0].k:null
 if(art)xs=xs.slice(1)
 const fin=xs.findIndex(x=>corte.test(x.k))
 if(fin!==-1)xs=xs.slice(0,fin)
 if(!xs.length||xs.length>4||sinIdentificar.test(xs[0].k)||xs[0].n!==null)return null
 const {raiz}=xs[0]
 const plural=art?art.endsWith('s'):xs[0].k!==raiz
 const femenino=/^(?:la|una|esta|esa|aquella)s?$/.test(art)?true:
  /^(?:el|los|un|unos|este|ese|aquel)$/.test(art)?false:
  /(?:a|cion|sion|dad|tud|umbre)$/.test(raiz)?true:raiz.endsWith('o')?false:null
 return {texto:xs.map(x=>x.t).join(' '),plural,femenino}
}
function parNominal(xs){
 const y=xs.findIndex(t=>/^(?:y|e|o|u)$/.test(t.k))
 if(y<1||y+1===xs.length)return null
 const antes=xs.slice(0,y),d=antes.findLastIndex(t=>articulo.has(t.k))
 const a=nominal(antes.slice(d<0?-1:d)),b=nominal(xs.slice(y+1))
 if(!a||!b||a.texto===b.texto||!articulo.has(xs[y+1].k)&&d>=0&&nombre(xs[y+1]))return null
 return [a,b]
}
function concordancia(q,fs){
 for(let i=fs.length-1;i>0;i--){
  const f=fs[i],xs=f.xs
  if(hay(xs,duda))continue
  for(const [j,t] of xs.entries()){
   const enclitico=t.k.match(/^(.+[aei]r)(?:se|me|te|nos)?(l[ao]s?)$/)
   if((!enlace(q,t)||!t.forma&&t.v===t.k)&&!(enclitico&&q.some(x=>x.v===enclitico[1])))continue
   let previo=xs[j-1]
   if(previo?.v==='haber')previo=xs[j-2]
   const pron=enclitico?.[2]??(objeto.test(previo?.k)?previo.k:null)
   if(!pron&&!indefinido.test(claves(xs.slice(j+1))))continue
   // Distinguir actores cuando la pregunta explicita un nombre propio.
   if(q.slice(1).some(x=>nombre(x)&&!con(xs,x.k)))continue
   for(const anterior of fs.slice(0,i).reverse()){
    if(hay(anterior.xs,duda))continue
    const par=parNominal(anterior.xs)
    if(!par)continue
    const posibles=pron?par.filter(x=>x.plural===pron.endsWith('s')&&
      (x.femenino===null||x.femenino===pron.includes('a'))):par
    const valor=posibles.length===1?posibles[0].texto:null
    return respuesta([anterior,f],'Concordancia de género y número del objeto directo',valor,
     valor?'':'¿Cuál fue el objeto de la acción, '+opciones(par)+'?')
   }
  }
 }
 return null
}

// En una coordinación, el verbo puede faltar a partir del segundo sujeto.
// Se conserva el dueño de cada valor para no elegir por mera proximidad.
function paralelo(q,fs){
 const mapa=new Map()
 for(const f of fs){
  const xs=f.xs
  if(hay(xs,duda))continue
  const mismo=xs.findIndex((x,i)=>/^(?:mism[oa]s?|igual)$/.test(x.k)&&/^(?:que|a)$/.test(xs[i+1]?.k))
  if(mismo>=0){
   if(!mapa.size)continue
   const ref=xs[mismo+2],actor=xs.slice(0,mismo).find(t=>nombre(t)&&!t.forma)
   if(actor&&!con(q,actor.k)&&!con(xs,'yo'))continue
   const punto=mapa.get(ref?.k)
   const premisas=punto?punto.fs:[...mapa.values()].flatMap(x=>x.fs)
   const pregunta=punto?'':'¿A quién se refiere la comparación, a '+[...mapa.values()].map(x=>x.nombre).join(' o a ')+'?'
   return respuesta([...premisas,f],'Referencia a una elección anterior',punto?.valor,pregunta)
  }
  const grupos=f.s.split(/\s*(?:,|;|\s+[ye]\s+)\s*/iu).map(leer)
  let verbo=null
  for(const g of grupos){
   const i=g.findIndex(x=>enlace(q,x)&&!nombre(x)&&x.k!=='que'&&(x.forma||x.v!==x.k||x.k.endsWith('r')))
   if(i>=0)verbo=g[i].v
   if(!verbo)continue
   const sujeto=i>=0?g.slice(0,i).findLast(nombre):g[0]
   if(!nombre(sujeto))continue
   const elegido=nominal(g.slice(i>=0?i+1:1))
   if(!elegido)continue
   mapa.set(sujeto.k,{nombre:sujeto.t,valor:elegido.texto,fs:[f]})
  }
 }
 if(mapa.size>=2){
  const consultado=q.filter(t=>mapa.has(t.k))
  if(consultado.length===1){
   const item=mapa.get(consultado[0].k)
   return respuesta(item.fs,'Verbo compartido por dos sujetos',item.valor)
  }
 }
 return null
}

export function referenciaGramatical73(pregunta,filas){
 const q=leer(pregunta)
 if(!hay(q,/^(?:que|cual|cuales|quien|como)$/)||hay(q,duda)||!filas.length)return null
 const fs=filas.slice(-24).map(f=>({...f,xs:leer(f.s)}))
 if(con(q,'quien')||con(q,'como'))return papeles(q,fs)??identidad(q,fs)
 if(hay(q,/^(?:que|cual|cuales)$/)&&!hay(q,/^(?:como|quien|donde|cuando|cuanto)$/)){
  return paralelo(q,fs)??concordancia(q,fs)??propiedadExclusiva(q,fs)
 }
 return null
}

// El complemento solo se puede deducir si se declararon explícitamente
// los dos sentidos del mismo acto y el reparto «uno ... otro».
function papeles(q,fs){
 if(!con(q,'quien')||!con(q,'me'))return null
 const verbo=q.find(t=>t.forma&&enlace(q,t))?.v
 if(!verbo)return null
 for(const [i,f] of fs.entries()){
  const xs=f.xs
  if(!hay(xs,/^un[oa]$/)||!hay(xs,/^otr[oa]$/)||hay(xs,duda)||
     !xs.some((x,k)=>x.v===verbo&&xs[k-1]?.k==='me')||
     !xs.some(x=>x.v===verbo&&x.forma?.persona===1))continue
  for(const origen of fs.slice(0,i).reverse()){
   const ts=origen.xs,y=ts.findIndex(x=>x.k==='y')
   if(y<1)continue
   const par=[ts[y-1],ts[y+1]?.k==='con'?ts[y+2]:ts[y+1]]
   if(!par.every(nombre)||par[0].k===par[1].k)continue
   const evidencia=[origen,f],resultado=new Set()
   for(const detalle of fs.slice(i+1)){
    const ds=detalle.xs
    if(hay(ds,duda))continue
    const quien=par.filter(t=>con(ds,t.k))
    if(quien.length!==1)continue
    const emisor=ds.some((x,j)=>x.v===verbo&&ds[j-1]?.k==='me')
    const receptor=ds.some(x=>x.v===verbo&&x.forma?.persona===1||
      x.k.replace(/l[oa]s?$/,'')===verbo&&con(ds,'yo'))
    if(emisor===receptor)continue
    resultado.add(emisor?quien[0]:par.find(t=>t!==quien[0]))
    evidencia.push(detalle)
   }
   const valor=resultado.size===1?[...resultado][0].t:null
   return respuesta(evidencia,'Papeles opuestos de dos participantes',valor,
     valor?'':'¿Quién inició el contacto contigo, '+par.map(t=>t.t).join(' o ')+'?')
  }
 }
 return null
}

// «Mi X se llama Y» y «la X es de Y» asocian un selector con una
// persona. Una segunda premisa debe seleccionar ese rasgo en el acto.
function identidad(q,fs){
 const posesion=claves(q).includes('de quien')
 if(!posesion&&!(con(q,'como')&&q.some(t=>t.v==='llamar'))&&!con(q,'quien'))return null
 const mapa=new Map()
 for(const f of fs){
  const xs=f.xs
  let declara=false
  for(let j=0;j+4<xs.length;j++){
   if(!articulo.has(xs[j].k)||!nombre(xs[j+4]))continue
   const [rasgo,a,b,persona]=xs.slice(j+1,j+5)
   if(posesion?a.v!=='ser'||b.k!=='de':a.k!=='se'||b.v!=='llamar')continue
   if(hay(xs,duda))continue
   mapa.set(rasgo.k,{rasgo,persona,f})
   declara=true
  }
  if(declara||mapa.size!==2)continue
  const pero=xs.findIndex(x=>x.k==='pero'),tramo=pero<0?xs:xs.slice(0,pero)
  if(hay(tramo,duda))continue
  const coincide=tramo.some(t=>t.v!=='llamar'&&enlace(q,t)&&(t.forma||t.v!==t.k))
  const contexto=tramo.some(t=>t.k.length>=4&&con(q,t.k)&&!articulo.has(t.k))
  if(!coincide&&(posesion||!contexto))continue
  const items=[...mapa.values()],seleccion=items.filter(item=>con(tramo,item.rasgo.k))
  if(!seleccion.length&&!hay(tramo,/^un[oa]$/))continue
  const valor=seleccion.length===1?seleccion[0].persona.t:null
  return respuesta([...items.map(x=>x.f),f],'Selección por rasgo de identidad',valor,
   valor?'':'¿A cuál te refieres, '+items.map(x=>'«'+x.rasgo.t+'»').join(' o ')+'?')
 }
 return null
}

// La negación solo permite elegir por descarte cuando la propiedad es
// exclusiva y la oferta consta de dos elementos identificables.
function propiedadExclusiva(q,fs){
 const eleccion=t=>/^(?:pedir|elegir|querer|preferir|escoger|solicitar|tomar)$/.test(t.v)
 if(!q.some(eleccion))return null
 for(const [i,oferta] of fs.entries()){
  const xs=oferta.xs
  if(!hay(xs,/^(?:hay|tenemos|tengo|ofrecen)$/)||hay(xs,duda)||xs.filter(t=>t.k==='y').length!==1||oferta.s.includes(','))continue
  const par=parNominal(xs)
  if(!par)continue
  for(const [j,regla] of fs.entries()){
   if(j<=i||!hay(regla.xs,/^unic[ao]$/)||hay(regla.xs,duda))continue
   const atributo=regla.xs.findIndex(t=>/^(?:tener|llevar|contener|incluir)$/.test(t.v))
   const propiedad=regla.xs[atributo+1]
   if(atributo<0||!propiedad||articulo.has(propiedad.k))continue
   const sujeto=par.filter(x=>con(regla.xs,leer(x.texto)[0].k))
   if(sujeto.length!==1)continue
   for(const pedido of fs.slice(j+1).reverse()){
    const ts=pedido.xs,relativo=ts.findIndex((t,k)=>t.k==='que'&&articulo.has(ts[k-1]?.k))
    if(relativo<1||!ts.some(eleccion)||hay(ts.slice(0,relativo),duda))continue
    if(q.slice(1).some(t=>nombre(t)&&!con(ts,t.k)))continue
    const parte=ts.slice(relativo+1)
    const cumple=parte.some(t=>/^(?:tener|llevar|contener|incluir)$/.test(t.v))&&con(parte,propiedad.k)
    const opcion=con(parte,'no')?par.find(x=>x!==sujeto[0]):sujeto[0]
    const r=respuesta([oferta,regla,pedido],'Selección por propiedad exclusiva',cumple?opcion.texto:null,
     cumple?'':'¿Cuál de las opciones prefiere, '+opciones(par)+'?')
    if(cumple)r.texto=(opcion.femenino?'La ':'El ')+opcion.texto+'.'
    return r
   }
  }
 }
 return null
}
