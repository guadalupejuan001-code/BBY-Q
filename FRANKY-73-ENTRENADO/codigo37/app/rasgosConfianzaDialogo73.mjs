// La inferencia y el laboratorio usan esta misma representación numérica.
// Ninguna palabra, identidad de método, familia o solución entra en el vector.
import {normal59,terminos59} from './indice59.mjs'
import {grupo,negacion,correccion,mental,copula,articulo,ubicacion,cuantificadores} from './semlexico72.mjs'

const interrogativos=grupo('quien quienes adonde donde cuando como cuanto cuanta cuantos cuantas que cual cuales')
const personas=grupo('quien quienes')
const enlaces=grupo('de del con para sobre que cuyo cuya')
const indefinidos=grupo('otro otra otros otras alguien algo alguno alguna algunos algunas cualquiera uno una distinto distinta diferentes')
const conjetura=grupo('parece quizas quiza acaso posiblemente podria puede podrian pudiera probable seria serian todavia')
const anafora=grupo('ese esa aquel aquella mismo misma esto eso aquello el ella ellos ellas se lo le les')
const cambio=grupo('cambio cambiamos cambiaron cambiara cambiar equivocado equivoque confundi error rectifico enmienda errata')
const palabras=s=>normal59(s).split(' ').filter(Boolean)
const alguna=(xs,...grupos)=>xs.some(x=>grupos.some(g=>g.has(x)))
const contiene=(s,v)=>v.length>0&&(' '+s+' ').includes(' '+v+' ')
const cantidad=xs=>Math.log1p(xs.length)
const comun=(a,b)=>a.filter(k=>b.has(k)).length/(a.length||1)

export function rasgosConfianza73(pregunta,filas,r){
 const q=normal59(pregunta),v=normal59(r.valor)
 const consulta=terminos59(q).filter(x=>!interrogativos.has(x))
 const vs=palabras(v),e=Array.isArray(r.evidencia)?r.evidencia:[]
 const citas=new Set(e.map(x=>normal59(x?.contenido)).filter(Boolean))
 const datos=filas.map(f=>{
  const s=normal59(f.s),ks=palabras(s)
  const cita=citas.has(s)||e.some(x=>x?.turno===f.i&&x.clausula===f.j)
  return {s,ks,cita,aparece:contiene(s,v),temas:new Set(terminos59(s))}
 })
 const sustento=datos.filter(x=>x.aparece)
 const citadas=datos.filter(x=>x.cita)
 const trasCita=datos.slice(datos.findLastIndex(x=>x.cita||!citadas.length&&x.aparece)+1)
 const posteriores=trasCita.flatMap(x=>x.ks)
 const voces=datos.flatMap(x=>x.ks)
 const apoyo=sustento.flatMap(x=>x.ks)
 const alcance=ds=>comun(consulta,new Set(ds.flatMap(x=>[...x.temas])))
 const directa=ds=>Math.max(0,...ds.map(d=>comun(consulta,d.temas)))
 const pideSujeto=alguna(palabras(q),personas)
 const columnas=Array.isArray(r.regla)?r.regla:[]
 const posicion=columnas.findIndex(xs=>Array.isArray(xs)&&xs.some(t=>normal59(t)===v))
 const mayuscula=/^\p{Lu}/u.test(String(r.valor))
 const sinContenido=vs.length>0&&vs.every(x=>alguna([x],copula,articulo,ubicacion,interrogativos,anafora))
 const conector=sustento.some(x=>contiene(x.s,v+' de')||contiene(x.s,v+' del'))
 return {
  original:r.confianza,
  columnas:+!!columnas.length,
  primeraColumna:+(posicion===0),
  longitudPregunta:cantidad(palabras(q)),
  nexos:cantidad(palabras(q).filter(x=>enlaces.has(x))),
  sinAncla:1-alcance(datos),
  conocido:+(r.estado==='conocido'),
  decisivo:+!!r.decisivo,
  pasos:Math.log1p(Number.isFinite(r.pasos)&&r.pasos>0?r.pasos:0),
  citas:cantidad(e),
  cobertura:citadas.length/(datos.length||1),
  sinLocalizar:+!citadas.length,
  apoyoCitado:+citadas.some(x=>x.aparece),
  repeticiones:cantidad(sustento),
  terminaClausula:+sustento.some(x=>x.s===v||x.s.endsWith(' '+v)),
  conComplemento:+conector,
  ecoPregunta:+contiene(q,v),
  funcional:+sinContenido,
  indefinido:+alguna(vs,indefinidos),
  longitudValor:cantidad(vs),
  mayuscula:+mayuscula,
  sujetoMinuscula:+(pideSujeto&&!mayuscula),
  amplitud:cantidad(datos),
  longitud:cantidad(voces),
  alcance:alcance(citadas),
  directo:directa(sustento),
  sinCitar:directa(datos.filter(x=>!x.cita)),
  focoPosterior:alcance(trasCita),
  posteriores:cantidad(trasCita),
  retomaPosterior:+alguna(posteriores,anafora),
  indefinidoPosterior:+alguna(posteriores,indefinidos),
  revisionPosterior:+alguna(posteriores,negacion,correccion,cambio),
  versionesPosteriores:+alguna(posteriores,mental,conjetura),
  negacion:+alguna(apoyo,negacion),
  atribucion:+alguna(apoyo,mental,conjetura),
  cuantificador:+alguna(apoyo,cuantificadores)
 }
}

export function probabilidad73(x,{sesgo,pesos}){
 let z=sesgo
 for(const [k,w] of Object.entries(pesos))z+=x[k]*w
 return 1/(1+Math.exp(-z))
}
