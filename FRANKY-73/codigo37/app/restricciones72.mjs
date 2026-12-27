// Interpretar restricciones del hilo sin imponer un orden por mención.
// El conjunto de órdenes compatibles se explora por prefijos factibles.
import {resultado} from './semrespuesta72.mjs'
const grupo=s=>new Set(s.split(' '))
const hay=(xs,g)=>xs.some(x=>g.has(x.k))
const sinNombre=grupo('la los las el un una con de del entre a al en ayer luego hoy despues antes primero mañana quedo solo solamente somos hay corrieron llegaron participaron cuando quien cual que como estaba estan cada ya si por para no mi aqui todos todas esta este orden mas tambien durante su ademas se pues tenia finalmente son fui y según segun ellos ellas nadie pero ahora tengo al otro otra vi eramos acabo viene vino')
const direcciones=grupo('derecha derecho izquierda izquierdo')
const vecindad=grupo('lado contigua contiguo inmediata inmediato junto alado adyacente vecino vecina')
const anterior=grupo('antes delante precede precedio antecede izquierda izquierdo')
const posterior=grupo('despues detras sigue siguio derecha derecho')
const duda=grupo('quizas podria parece creo quiza podria si supongo tal')
const orden=grupo('carrera concurso fila orden turno hilera cola podio meta puesto lugar posicion asientos sentados sentadas llegaron clasificacion llegaron clasificados lista')
const fin=grupo('final extremo punta borde')
const ordinales=['primer','segund','tercer','cuart','quint','sext','septim','octav','noven','decim']
const ordinal=x=>x.k.startsWith('ultim')?-2:ordinales.findIndex(t=>x.k===t||x.k===t+'a'||x.k===t+'o')
const nombre=x=>!sinNombre.has(x.k)&&!orden.has(x.k)&&ordinal(x)===-1&&/^\p{Lu}\p{Ll}+/u.test(x.t)
function preguntar(filas,texto,estado='ambiguo'){
 return resultado(estado,null,texto,filas.map(f=>({turno:f.i,clausula:f.j,contenido:f.s})),0,texto)
}
function buscarOrden(filas,q,{leer,prueba}){
 if(!hay(q,grupo('quien cual que quienes')))return null
 const rango=q.map(ordinal).find(i=>i!==-1)
 const lateral=hay(q,direcciones),vecino=hay(q,vecindad)
 const dir=hay(q,anterior)?-1:hay(q,posterior)?1:0
 if(rango===undefined&&!vecino&&!lateral&&!dir)return null
 if(hay(q,grupo('hora mes ano año dias semanas vez veces minuto color altura alto alta bajos baja')))return null
 const datos=filas.map(f=>({f,xs:leer(f.s)}))
 const corpus=datos.flatMap(o=>o.xs)
 if(!hay(corpus,orden)&&!hay(corpus,anterior)&&!hay(corpus,posterior))return null
 if(hay(corpus,duda)||datos.some(({xs})=>hay(xs,grupo('no nunca'))&&!xs.some(x=>x.raiz==='empate')))return null
 const nombres=new Map(),arcos=[],fijos=[],grupos=[]
 let declaracion=false
 for(const {xs} of datos){
  const lista=xs.filter(nombre)
  const ids=lista.map(t=>t.k)
  for(const t of lista)nombres.set(t.k,t.t)
  if(!ids.length)continue
  if(ids.length>=2&&hay(xs,orden)&&!hay(xs,anterior)&&!hay(xs,posterior))declaracion=true
  const iz=xs.findIndex(x=>x.k==='izquierda'),de=xs.findIndex(x=>x.k==='derecha')
  if(ids.length>=2&&((iz>=0&&de>=0)||hay(xs,grupo('orden secuencia sucesion'))&&!hay(xs,anterior)&&!hay(xs,posterior))){
   if(new Set(ids).size!==ids.length)continue
   if(de>=0&&iz>=0&&de<iz)ids.reverse()
   for(let i=1;i<ids.length;i++)arcos.push([ids[i-1],ids[i]])
   declaracion=true
   continue
  }
  for(let i=0;i<xs.length;i++){
   const t=xs[i]
   const a=xs.slice(0,i).filter(nombre).at(-1),b=xs.slice(i+1).find(nombre)
   const sitio=ordinal(t)
   if(a&&sitio!==-1){fijos.push([a.k,sitio]);continue}
   const inv=posterior.has(t.k)
   if(!inv&&!anterior.has(t.k))continue
   if(!a)continue
   if(!b&&(hay(xs,fin)||fijos.length&&['derecho','izquierdo'].includes(t.k)&&xs[i-1]?.k==='el')){fijos.push([a.k,inv?-2:0]);continue}
   if(!b&&hay(xs,grupo('demas resto otros otras todos todas'))){grupos.push([a.k,inv]);continue}
   if(!b||b.k===a.k)continue
   arcos.push(inv?[b.k,a.k]:[a.k,b.k])
  }
 }
 const ids=[...nombres.keys()],n=ids.length
 if(n<2||n>10||!declaracion&&!arcos.length&&!grupos.length)return null
 for(const [a,inv] of grupos)for(const b of ids)if(a!==b)arcos.push(inv?[b,a]:[a,b])
 const objetivo=q.filter(nombre).map(t=>t.k)
 if(objetivo.some(o=>!nombres.has(o)))return null
 if(rango===undefined&&objetivo.length!==1)return null
 if(rango!==undefined&&objetivo.length)return null
 if(hay(q,grupo('cuantas cuantos edad'))||!arcos.length&&!fijos.length&&!vecino&&!lateral)return null
 const indice=new Map(ids.map((k,i)=>[k,i]))
 const previo=Array(n).fill(0)
 for(const [a,b] of arcos)previo[indice.get(b)]|=1<<indice.get(a)
 const lugar=rango===-2?n-1:rango
 if(lugar>=n)return null
 const puesto=Array(n).fill(-1)
 for(const [id,r] of fijos){
  const p=r===-2?n-1:r,j=indice.get(id)
  if(p>=n)return null
  if(puesto[j]!==-1&&puesto[j]!==p)return preguntar(filas,'Dos posiciones incompatibles para '+nombres.get(id)+'. ¿Cuál debo corregir?','contradiccion')
  puesto[j]=p
 }
 // Estados de subconjuntos. Se retienen todas las aristas que pueden
 // pertenecer a una extensión completa, no sólo un recorrido arbitrario.
 const finMascara=(1<<n)-1
 const factibles=new Map()
 function continuar(mask,nivel){
  if(mask===finMascara)return true
  if(factibles.has(mask))return !!factibles.get(mask).length
  const posibles=[]
  for(let j=0;j<n;j++){
   if(mask&(1<<j)||previo[j]&~mask||puesto[j]!==-1&&puesto[j]!==nivel)continue
   if(continuar(mask|(1<<j),nivel+1))posibles.push(j)
  }
  factibles.set(mask,posibles)
  return !!posibles.length
 }
 if(!continuar(0,0))return preguntar(filas,'El orden descrito es incompatible. ¿Qué posición o comparación debo revisar?','contradiccion')
 const resultados=new Set()
 let vacio=false
 for(const [mask,siguientes] of factibles){
  if(!siguientes.length)continue
  if(lugar!==undefined){
   let cantidad=0
   for(let m=mask;m;m&=m-1)cantidad++
   if(cantidad===lugar)for(const i of siguientes)resultados.add(ids[i])
   continue
  }
  for(const i of siguientes){
   const nuevo=mask|(1<<i),actual=ids[i]
   if(actual===objetivo[0]&&(dir<0&&!mask||dir>0&&nuevo===finMascara))vacio=true
   for(const j of factibles.get(nuevo)??[]){
    if(dir>=0&&actual===objetivo[0])resultados.add(ids[j])
    if(dir<=0&&ids[j]===objetivo[0])resultados.add(actual)
   }
  }
 }
 if(!vacio&&resultados.size===1)return prueba(filas,'posición común a todos los órdenes admisibles',nombres.get([...resultados][0]),.78)
 if(!resultados.size)return null
 const faltan=[...resultados].map(i=>nombres.get(i)).join(', ')
 return preguntar(filas,'No hay una posición única. ¿Qué orden ocupan '+faltan+(vacio?' y '+nombres.get(objetivo[0]):'')+'?')
}
export function restricciones72(filas,q,api){
 return buscarOrden(filas,q,api)??alternativas(filas,q,api)
}

// Distingue las condiciones que activan cada alternativa del suceso que
// constituye la observación. No aplicar la negación por ausencia de prueba.
const condicional=grupo('si cuando')
const frecuencias=grupo('dias noches turnos veces jornadas ocasiones periodos momentos temporadas')
const vacias=grupo('a al de del desde para en el un la las los unas una unos con si que su mi es esta estan se no nunca entonces')
const incertidumbre=grupo('quizas quiza imagino imagina parece supongo podria puede cree piensa sabe si posiblemente')
const fechas=grupo('hoy ayer mañana anoche')
function alternativas(filas,q,{leer,prueba,igual}){
 if(!hay(q,grupo('que cual como adonde donde quien'))||q.some(x=>x.k==='si'))return null
 const reglas=[],observaciones=[],agentes=new Set()
 let verbo=null
 for(const f of filas){
  const partes=f.s.split(/\s+(?:y|e|pero|sino)\s+|;/iu)
  for(const p of partes){
   const xs=leer(p)
   const i=xs.findIndex(x=>condicional.has(x.k))
   const t=xs.findIndex((x,i)=>i>0&&frecuencias.has(x.k)&&['los','las','cada'].includes(xs[i-1].k))
   let condicion,efecto
   if(i===0&&p.includes(',')){
    const j=p.indexOf(',')
    condicion=leer(p.slice(0,j)).slice(1)
    efecto=leer(p.slice(j+1))
   }else if(i>0&&xs[i].k==='si'){
    condicion=xs.slice(i+1);efecto=xs.slice(0,i)
   }else if(t>1){
    condicion=xs.slice(t+1);efecto=xs.slice(0,t-1)
   }else{
    if(!hay(xs,incertidumbre))observaciones.push({f,xs})
    continue
   }
   if(hay(efecto,grupo('no sin nunca salvo excepto'))||hay(condicion,incertidumbre))return null
   const relevantes=condicion.filter(x=>!vacias.has(x.k))
   const j=efecto.findIndex(x=>x.v&&x.forma)
   if(j!==-1){
    if(verbo&&verbo!==efecto[j].v)return null
    verbo=efecto[j].v
    for(const x of efecto.slice(0,j))if(nombre(x))agentes.add(x.k)
   }
   const complemento=efecto.slice(j+1).filter(x=>!vacias.has(x.k))
   if(!relevantes.length||relevantes.length>3||complemento.length!==1)return null
   reglas.push({f,condicion,relevantes,valor:complemento[0],neg:hay(condicion,grupo('nunca no'))})
  }
 }
 if(reglas.length<2||reglas.length>8||!verbo||agentes.size>1)return null
 const consulta=q.filter(nombre)
 if(consulta.some(x=>!agentes.has(x.k)))return null
 if(!q.some(x=>x.v===verbo)&&!consulta.length)return null
 if(new Set(reglas.map(r=>r.valor.k)).size<2)return null
 const votos=[]
 const lapso=q.find(t=>fechas.has(t.k))
 for(const {xs,f} of observaciones){
  if(lapso&&xs.some(t=>fechas.has(t.k)&&t.k!==lapso.k))continue
  for(const r of reglas){
   const sujetos=xs.filter(nombre)
   if(sujetos.some(t=>!agentes.has(t.k)&&!r.relevantes.some(z=>igual(t,z))))continue
   if(r.neg!==hay(xs,grupo('no nunca')))continue
   if(r.relevantes.every(y=>xs.some(x=>igual(x,y))))votos.push({r,f})
  }
 }
 const pruebas=[...new Set([...reglas.map(r=>r.f),...votos.map(v=>v.f)])]
 const candidatos=new Map(votos.map(v=>[v.r.valor.k,v.r.valor]))
 if(candidatos.size===1)return prueba(pruebas,'alternativa con premisa explícita',[...candidatos.values()][0].t,.71)
 const condiciones=[...new Set(reglas.map(r=>r.condicion.map(x=>x.t).join(' ')))]
 const aclarar=condiciones.map(s=>'«'+s+'»').join(' o ')
 return preguntar(pruebas,'Falta determinar la condición. ¿Se cumple '+aclarar+'?')
}
