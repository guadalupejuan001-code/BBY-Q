// Selección con una opción de rechazo. Los candidatos son sintagmas de las
// declaraciones. Los parámetros no reciben nombres ni fechas concretas.
import {readFileSync} from 'node:fs'
import {grupo} from './semlexico72.mjs'
import {leer,nucleo,escena,afin,posicion,esUtil,unico} from './escenaCotidiano73.mjs'

const preguntas=grupo('quien cuando cual donde adonde como que')
const pre=grupo('con en a de desde hacia para por')
const local=grupo('lugar sitio ciudad pueblo pais zona direccion destino localidad espacio sala')
const palabras=grupo('quien cuando cual donde adonde como que ya ahora exactamente entonces pues favor final al realmente todavia alli yo tu ella ellas ellos misma mismo eso esto usted')
const tipo=grupo('material dia mes hora color numero nombre titulo fecha tono origen destino')
const ajeno=grupo('segun antes supuestamente si salvo excepto no cree creia crees piensa pensaba dijo dijeron afirma dice niega indico vio sabe sabes tu tus te vosotros usted ustedes pertenece posee significa equivale mayor menor primero ultimo siguiente anterior')
const generico=grupo('ser estar haber tener quedar encontrar hallar seguir')
const lugar=grupo('dejar guardar meter poner llevar traer colocar esconder trasladar mover depositar conservar')
const agentes=grupo('sujeto receptor')
const limpieza=grupo('de del a en para con me le la el lo las los se les')
const asunto=xs=>xs.filter(x=>esUtil(x)&&!palabras.has(x.k)&&!limpieza.has(x.k))
function pregunta(s){
 const todo=leer(s)
 if(todo.length<2||todo.length>32)return null
 const i=todo.findIndex(x=>preguntas.has(x.k))
 if(i<0||i>10)return null
 const antes=todo[i-1]?.k,p=pre.has(antes)?antes:'',modo=todo[i].k
 const xs=todo.slice(i+1)
 if(p==='por'||xs.some(x=>ajeno.has(x.k)||x.persona===2&&x.k!=='estas'))return null
 const n=nucleo(xs)
 const v=n?.v??''
 let clase=''
 const atributo=xs.slice(0,4).find(x=>tipo.has(x.k))
 const sitio=xs.slice(0,3).find(x=>local.has(x.k))
 if(modo==='quien')clase=p==='con'?'compañia':p==='a'||p==='para'?'receptor':p==='de'?'origen':'agente'
 else if(modo==='cuando')clase='fecha'
 else if(modo==='donde'||modo==='adonde'||sitio&&p)clase=p==='de'||p==='desde'?'origen':modo==='adonde'||p==='a'||p==='hacia'?'destino':'lugar'
 else if(modo==='como'&&v==='llamar')clase='nombre'
 else if(modo==='como')return null
 else if(atributo)clase=({titulo:'nombre',tono:'color'})[atributo.k]??atributo.k
 else if(p==='de'&&xs.some(x=>/^hech|^fabricad|^compuest/.test(x.k)))clase='material'
 else if(p==='con')clase='compañia'
 else if(p==='en')clase='lugar'
 else if(!p&&v)clase='objeto'
 if(clase==='receptor'&&afin(v,'gustar'))clase='agente'
 if(!clase||clase==='origen'&&modo==='quien'&&v==='ser')return null
 const subordinada=xs.some(x=>x.k==='que'&&x!==xs[0])
 const categoria=xs[0]&&n?.i===1&&!atributo&&!sitio&&esUtil(xs[0])&&['que','cual'].includes(modo)&&!xs[0].v?xs[0]:null
 const terminos=asunto(xs.filter((x,i)=>!(n&&i>=n.i&&i<=n.j)&&x!==atributo&&x!==categoria&&x!==sitio&&
  !/^hech[oa]s?$|^fabricad[oa]s?$|^compuest[oa]s?$/.test(x.k)&&!(x.k==='semana'&&clase==='dia')))
 const primera=n?.persona===1||xs.some(x=>x.k==='yo')
 const persona=xs.find(x=>x.t.toLowerCase()==='él'||x.k==='ella')
 const genero=persona?(persona.k==='ella'?'f':'m'):null
 const propia=xs.some(x=>x.k==='mi'||x.k==='mis')
 return {clase,v,terminos,primera,genero,propia,subordinada,categoria,indices:xs}
}
function seguir(s,anterior,datos){
 if(typeof anterior!=='string')return null
 const q=pregunta(anterior),xs=leer(s)
 if(!q||xs[0]?.k!=='y'||xs.length>7||!q.terminos.length)return null
 const zn=datos.filter(d=>d.v===q.v||afin(d.v,q.v)||generico.has(q.v)&&posicion(d))
 const elegibles=[]
 for(const d of zn)for(const [r,a] of Object.entries(d.args)){
  const usadas=q.terminos.filter(x=>a.ks.includes(x.raiz))
  if(usadas.length)elegibles.push({d,r,a,usadas})
 }
 const nuevo=asunto(xs.slice(1)),otro=xs.some(x=>['otra','otro'].includes(x.k))
 const g=xs.at(-1)?.k==='ella'?'f':xs.at(-1)?.t.toLowerCase()==='él'?'m':null
 const cambios=[]
 for(const {r,a,usadas,d} of elegibles){
  for(const z of zn){
   const b=z.args[r]
   if(!b||a.id===b.id||g&&(!agentes.has(r)||b.gen&&b.gen!==g))continue
   if(!otro&&!g&&(!nuevo.length||!nuevo.every(x=>b.ks.includes(x.raiz))))continue
   cambios.push({r,usadas,b,d})
  }
 }
 if(!cambios.length||new Set(cambios.map(c=>c.r+' '+c.b.id)).size!==1)return null
 const {usadas,b,d}=cambios[0]
 return {...q,terminos:q.terminos.filter(x=>!usadas.includes(x)).concat(asunto(b.xs)),seguimiento:true,previa:d.f,genero:null}
}
function compatibles(q,d){
 if(q.v===d.v)return 'literal'
 if(q.clase==='material'&&q.v==='hacer'&&d.args.material)return 'atributo'
 if(afin(q.v,d.v))return 'equivalente'
 if(q.v==='recibir'&&d.args.receptor||q.v==='entregar'&&d.v==='recibir')return 'inversa'
 if(q.clase==='lugar'&&(generico.has(q.v)||lugar.has(q.v))&&posicion(d))return 'ubicación'
 if(q.clase==='destino'&&d.args.destino&&['ir','llegar','viajar','dirigir','mandar','enviar','ser'].includes(q.v))return 'destino'
 if(q.clase==='origen'&&d.args.origen&&['venir','llegar','proceder','salir'].includes(q.v))return 'origen'
 if(q.clase==='objeto'&&q.v==='haber'&&posicion(d))return 'contenido'
 if(q.clase==='color'&&d.args.color&&generico.has(q.v))return 'atributo'
 if(!q.v||generico.has(q.v)&&['dia','fecha','mes','hora','nombre','numero','material'].includes(q.clase))return 'atributo'
 if(q.clase==='objeto'&&['beber','comer','tomar'].includes(q.v)&&d.args.con&&d.v==='haber')return 'contenido'
 return ''
}
function elegirFoco(e,q){
 if(q.terminos.length&&!q.subordinada||q.genero)return null
 for(const foco of e.focos.slice().reverse()){
  const ks=asunto(foco.xs).filter(x=>!x.v||['el','la','los','las'].includes(foco.xs[foco.xs.indexOf(x)-1]?.k)).map(x=>x.raiz)
  const opciones=e.datos.filter(d=>d.f.i<=foco.f.i&&d.f!==foco.f&&compatibles(q,d))
  const relevantes=opciones.filter(d=>Object.values(d.args).some(a=>ks.some(k=>a.ks.includes(k))))
  if(relevantes.length===1)return {d:relevantes[0],f:foco.f}
  if(relevantes.length>1)return null
 }
 return null
}
function candidatos(q,e){
 const lista=[],foco=elegirFoco(e,q)
 const relevantes=e.datos.filter(d=>compatibles(q,d))
 // «Hoy» puede ser el marco tácito de una intención en presente. Una
 // fecha expresa se conserva siempre como restricción.
 if(q.primera&&relevantes.length===1&&!relevantes[0].args.dia)q={...q,terminos:q.terminos.filter(x=>x.k!=='hoy')}
 const rolPronombre=q.clase==='agente'?'receptor':'sujeto'
 const pronombre=q.genero?unico(relevantes.map(d=>d.args[rolPronombre]).filter(x=>x&&x.gen===q.genero)):null
 for(const d of e.datos){
  const rel=compatibles(q,d),args=Object.entries(d.args)
  const cubre=t=>args.some(([r,a])=>{
   if(!a.ks.includes(t.raiz))return false
   const i=q.indices.indexOf(t)
   if(i<1)return true
   let j=i-1
   while(j>0&&['el','la','los','las','mi','mis','un','una'].includes(q.indices[j].k))j--
   const enlace=q.indices[j]?.k
   if(enlace==='con'&&d.args.con)return r==='con'
   if(enlace==='en'&&d.args.sitio)return r==='sitio'||r==='mes'
   if(['a','al','para'].includes(enlace)&&d.args.receptor)return r==='receptor'
   if(enlace==='de'&&rel==='inversa'&&i===1)return r==='sujeto'
   if(d.args.receptor&&r==='receptor'&&q.clase==='objeto'&&rel!=='inversa')return false
   return true
  })
  const anclas=q.terminos.filter(cubre)
  const faltan=q.terminos.length-anclas.length
  const resuelto=!!foco&&d===foco.d
  const genero=!q.genero||!!pronombre&&d.args[rolPronombre]?.id===pronombre.id
  const personal=!q.primera||d.persona===1||d.args.sujeto?.id==='yo'||resuelto&&rel==='contenido'
  const propiedad=!q.propia||!args.some(([,a])=>!a.mi&&a.ks.length>1&&a.xs.some(z=>['de','del'].includes(z.k))&&anclas.some(t=>a.ks[0]===t.raiz)&&!q.indices.some(x=>['de','del'].includes(x.k)))
  const tema=!faltan&&(q.terminos.length>0||q.genero||q.primera||!!rel&&!generico.has(q.v))||resuelto
  const valida=!!rel&&tema&&personal&&genero&&propiedad&&!d.retirada&&!d.sinObjeto&&(!foco||resuelto)
  for(const [rol,a] of args){
   let tipo=rol
   if(rel==='inversa'&&agentes.has(rol))tipo=rol==='sujeto'?'receptor':'sujeto'
   if(rel==='contenido'&&q.v!=='haber'){
    if(rol==='objeto')tipo='recipiente'
    if(rol==='con')tipo='objeto'
   }
   const solapa=anclas.some(t=>a.ks.includes(t.raiz))
   const rasgos=['constante','p/'+q.clase,'r/'+tipo,'pr/'+q.clase+'/'+tipo,'coincidencia/'+rel,
    'cobertura/'+(faltan?'parcial':anclas.length?'total':'sinAncla'),'solapa/'+solapa,'primera/'+personal,
    'vigente/'+!d.retirada,'propia/'+propiedad,'genero/'+genero,'foco/'+(foco?resuelto:'ninguno'),
    'tema/'+!!tema,'rel/'+!!rel,'persona/'+a.propio,'elipsis/'+d.elipsis]
   const apoyos=[d.f,...d.apoyos,a.f,resuelto?foco.f:null,q.previa,d.retirada?.f].filter(Boolean)
   lista.push({valor:a.valor,id:a.id,rol,tipo,d,rasgos,apoyos,esValida:valida&&!solapa,
    relacion:rel,coincide:anclas.length>0&&!faltan,retirada:d.retirada,solapa})
  }
 }
 return lista
}
export function proponerCotidiano73(s,filas,previa=null){
 if(typeof s!=='string'||s.length>500||!filas?.length||filas.length>24||filas.some(f=>f.s.length>1200))return null
 const directa=pregunta(s)
 if(!directa&&!(previa&&/^¿?y\b/iu.test(s)))return null
 const e=escena(filas)
 if(!e?.datos.length)return null
 const q=directa??seguir(s,previa,e.datos)
 if(!q)return null
 return {q,e,lista:candidatos(q,e)}
}
const unicas=xs=>[...new Set(xs)].sort((a,b)=>a.i-b.i||a.j-b.j)
function evidencia(xs,clase,rol){
 return unicas(xs).map(f=>({metodo:'selección de argumentos',turno:f.i,clausula:f.j,contenido:f.s,clase,rol}))
}
const asuntoDuda={lugar:'el último lugar confirmado',destino:'el destino',origen:'el punto de partida',nombre:'el nombre',agente:'quién realizó la acción',
 receptor:'quién recibió el objeto',compañia:'quién acompañó a esa persona',objeto:'a qué objeto te refieres',color:'el color',material:'el material',dia:'el día',fecha:'la fecha',mes:'el mes',hora:'la hora',numero:'el número'}
function falta(q,xs,decisivo){
 const pregunta='¿Puedes precisar '+(asuntoDuda[q.clase]??'ese dato')+'?'
 return {estado:'desconocido',valor:null,texto:'Me falta información. '+pregunta,pregunta,confianza:0,
  evidencia:evidencia(xs,q.clase,null),decisivo}
}
export function puntuarCotidiano73(lista,pesos){
 return lista.map(x=>({...x,puntos:x.rasgos.reduce((p,k)=>p+(pesos[k]??0),0)})).sort((a,b)=>b.puntos-a.puntos)
}
let modelo
export function resolverCotidiano73(propuesta,m){
 if(!propuesta)return null
 const {q,e,lista}=propuesta
 const orden=puntuarCotidiano73(lista,m.pesos)
 // Sin ejemplos de ese cruce de papeles no hay base para extrapolar.
 const posibles=orden.filter(c=>c.esValida&&c.puntos>=m.umbral&&Object.hasOwn(m.pesos,'pr/'+q.clase+'/'+c.tipo))
 const mejor=posibles[0]
 if(!mejor){
  const suprimida=orden.find(c=>c.coincide&&c.retirada&&q.clase==='lugar'&&['sitio','destino'].includes(c.rol))
  if(suprimida)return falta(q,suprimida.apoyos,true)
  const parciales=orden.filter(c=>c.relacion&&(c.coincide||c.puntos>0))
  return parciales.length?falta(q,parciales.flatMap(c=>c.apoyos),false):null
 }
 const rival=orden.find(c=>c.esValida&&c.id!==mejor.id&&(c.tipo===mejor.tipo||posibles.includes(c)))
 if(rival&&(mejor.puntos-rival.puntos<m.margen||rival.tipo===mejor.tipo))return falta(q,[...mejor.apoyos,...rival.apoyos],!!q.seguimiento)
 const dudas=e.dudas.filter(f=>f.i>=mejor.d.f.i&&f!==mejor.d.f)
 if(dudas.length){
  const vinculada=dudas.some(f=>leer(f.s).some(x=>q.terminos.some(z=>z.raiz===x.raiz))||e.datos.some(d=>d.f===f&&d.apoyos.includes(mejor.d.f)))
  if(vinculada||!q.terminos.length)return falta(q,[...mejor.apoyos,...dudas],vinculada)
 }
 const {valor,rol,apoyos,relacion}=mejor
 const firme=(mejor.puntos>=m.firme||q.seguimiento&&mejor.puntos>m.umbral)&&!q.categoria&&(mejor.coincide||q.primera||q.seguimiento||q.genero)&&!q.subordinada
 return {estado:firme?'conocido':'hipotesis',valor,texto:valor+'.',confianza:firme?.82:.57,evidencia:evidencia(apoyos,q.clase,rol),
  decisivo:!!firme,actualizado:!!mejor.d.actualizado,relacion}
}
export function cotidiano73(s,filas,previa=null){
 if(process.env.FRANKY_SIN_COTIDIANO==='1')return null
 const propuesta=proponerCotidiano73(s,filas,previa)
 if(!propuesta)return null
 modelo??=JSON.parse(readFileSync(new URL('./datos/cotidiano73.json',import.meta.url)))
 return resolverCotidiano73(propuesta,modelo)
}
