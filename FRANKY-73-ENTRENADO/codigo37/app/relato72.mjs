import {denominaciones73} from './denominaciones73.mjs'
import {proyeccion73} from './proyeccion73.mjs'
import {motivo73,laguna73} from './lagunas73.mjs'
import {cantidades73} from './cantidades73.mjs'
import {dialogoEntrenado73} from './dialogoEntrenado73.mjs'
import {creencias73} from './creencias73.mjs'
import {mundos73} from './mundos73.mjs'
import {categorias72} from './categorias72.mjs'
import {restricciones72} from './restricciones72.mjs'
import {referentes72} from './referentes72.mjs'
import {medidas72} from './medidas72.mjs'
import {participantes72} from './participantes72.mjs'
// Memoria de trabajo. El contenido de los turnos no se vuelca al perfil.
// El analizador conserva la grafía de cada valor y las posiciones de sus
// premisas. Las preguntas se evalúan sin incorporarlas como nuevos hechos.
import {analizarVerbo56} from './verbos56.mjs'
import {cantidad56} from './numero56.mjs'
import {normal59,raiz59} from './indice59.mjs'
import {resultado} from './semrespuesta72.mjs'
import {acciones72} from './acciones72.mjs'
import {magnitudes72} from './magnitudes72.mjs'
import {conjuntos72} from './conjuntos72.mjs'
import {razonarSerie72} from './secuencia72.mjs'

const grupo=s=>new Set(s.split(' '))
const gramatica=grupo('al el la los las les le mi mis tu tus sus su de del una un unos unas a por para en se que cual donde cuanto quien quienes y o e me te lo ella ellos estoy esta estas es son eso este esas ese esa estos otros otra otro otras vez cada todo todos toda todas si cuando con sin entonces como ahora aqui alli hay ya he ha han hemos tengo tiene tienen hoy solo mas menos tras sobre hasta primero luego despues dentro fuera pero segun da caso pasa seria muy')
const negaciones=grupo('sin nunca tampoco ni no')
const nexos=grupo('si cuando siempre')
const coordinan=grupo('y e pero mientras sino')
const noAfirmar=grupo('quizas quiza podria ignoro posiblemente parece sospecho imagina deseo quiero creia cree pensaba supongo dicen dijo duda tal seria fuera fuese ejemplo supongamos hubiera habria')
const interrogativos=grupo('como donde adonde que cual cuales quien quienes cuanto cuanta cuantos cuantas cuando')
const auxiliares=grupo('haber estar ser tener')
const introductores=grupo('si cuando con sin')
const ordinal=grupo('primer primero ultimo segunda segundo primera ultima')
function palabra(t){
 const k=normal59(t)
 const v=analizarVerbo56(t)[0]
 const raiz=k.length===4&&k.endsWith('s')?k.slice(0,-1):raiz59(k)
 let lema=v?.lema??(k.length>3&&['ar','er','ir'].includes(k.slice(-2))?k:null)
 if(!lema&&k.length>6&&k.endsWith('iendo'))lema=k.slice(0,-5)+'er'
 if(!lema&&k.length>5&&k.endsWith('ando'))lema=k.slice(0,-4)+'ar'
 return {t,k,v:lema&&normal59(lema),forma:v,raiz,n:cantidad56(k)}
}
function leer(s){
 return (s.normalize('NFC').match(/[\p{L}\d]+(?:[-_][\p{L}\d]+)*/gu)??[]).slice(0,96).map(palabra)
}
const contiene=(xs,g)=>xs.some(x=>g.has(x.k))
const util=x=>!gramatica.has(x.k)&&!negaciones.has(x.k)&&!ordinal.has(x.k)
const igual=(x,y)=>x.k===y.k||x.raiz===y.raiz||x.v&&x.v===y.v
const distintos=xs=>[...new Set(xs)]
const tema=(a,b)=>a.filter(x=>(util(x)||['haber','tener'].includes(x.v))&&b.some(y=>igual(x,y))).length
const enlaces=grupo('significa equivalen equivale representa indica simboliza traduce implica corresponde da')
const general=grupo('hacer corresponder significar significan obtener resultar')
const cuestionGenerica=q=>q.some(x=>general.has(x.v)||enlaces.has(x.k))
const prueba=(filas,metodo,valor,confianza=.65)=>resultado('hipotesis',valor,String(valor)+'.',
 filas.map(f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo})),confianza)
const separar=(xs,pred)=>{
 const r=[[]]
 for(const x of xs)if(pred(x))r.push([])
 else r.at(-1).push(x)
 return r.filter(x=>x.length)
}
function oraciones(filas){
 const partes=[]
 for(const f of filas){
  for(const s of f.s.split(/[,;:]/)){
   const xs=leer(s)
   if(!xs.length)continue
   const piezas=separar(xs,x=>coordinan.has(x.k))
   // Una enumeración es un solo dato. Dos predicados son proposiciones.
   for(const a of piezas.length>1&&piezas.every(p=>p.length>=2)?piezas:[xs]){
    partes.push({f,xs:a})
   }
  }
 }
 return partes
}
function variable(xs,otra){
 // Dos filas paralelas definen una columna variable cuando, al quitar
 // las palabras comunes de ambos extremos, solo queda una etiqueta.
 let i=0,j=0
 while(i<xs.length&&i<otra.length&&xs[i].k===otra[i].k)i++
 while(j<xs.length-i&&j<otra.length-i&&xs.at(-1-j).k===otra.at(-1-j).k)j++
 const comun=xs.slice(0,i).concat(xs.slice(xs.length-j))
 const v=xs.slice(i,xs.length-j).filter(x=>util(x)||x.n!==null)
 return {v,comun}
}
function cuadros(partes){
 const tablas=[]
 for(let i=0;i<partes.length;i++){
  const a=partes[i]
  if(contiene(a.xs,noAfirmar)||contiene(a.xs,negaciones))continue
  for(const b of partes.slice(i+1,i+5)){
   if(b.f.i>a.f.i+1||contiene(b.xs,noAfirmar)||contiene(b.xs,negaciones))continue
   // Alineación por predicado o por enlace léxico repetido entre columnas.
   let mejor=null
   for(let u=1;u<a.xs.length-1;u++){
    const pivote=a.xs[u]
    if(!pivote.v&&!util(pivote))continue
    if(pivote.n!==null)continue
    let v=b.xs.findIndex((x,j)=>j>0&&j<b.xs.length-1&&igual(x,pivote))
    let elipsis=false
    if(v<0&&a.f===b.f&&pivote.v){
     // Elisión del verbo entre sintagmas con idéntico régimen preposicional.
     const pre=a.xs[u+1]
     if(['a','en','con','por','hacia'].includes(pre.k)){
      v=b.xs.findIndex((x,j)=>j>0&&j<b.xs.length-1&&pre.k===x.k)
      elipsis=true
     }
    }
    if(v<0)continue
    const iz=a.xs.slice(0,u),der=a.xs.slice(u+1),izb=b.xs.slice(0,v),derb=b.xs.slice(v+Number(!elipsis))
    const [s,t,o,p]=[variable(iz,izb),variable(izb,iz),variable(der,derb),variable(derb,der)]
    // Se puede omitir un encuadre locativo al comienzo de la primera fila.
    if(s.v.length>1&&iz[0]?.k==='en'&&t.v.length===1)s.v=[s.v.at(-1)]
    if(elipsis&&t.v.length===1&&s.v.length>=1)s.v=s.v.slice(-1)
    if([s,t,o,p].some(a=>a.v.length!==1))continue
    const [x,y,l,r]=[s,t,o,p].map(a=>a.v[0])
    if(distintos([x.k,y.k,l.k,r.k]).length<3||x.k===y.k||l.k===r.k)continue
    if([x,y].some(v=>v.n!==null)&&[...iz,...izb].some(t=>['hasta','menos','mas','mayor','menor'].includes(t.k)))continue
    const pred=[pivote,...s.comun,...o.comun]
    const peso=Number(!!pivote.v)*3+pred.length
    if(mejor&&mejor.peso>=peso)continue
    mejor={peso,pred,pivote,pares:[[x,l],[y,r]],pruebas:[a.f,b.f],i:b.f.i,
      dirigida:contiene(a.xs,introductores)||contiene(b.xs,introductores)}
   }
   if(mejor)tablas.push(mejor)
  }
 }
 return tablas
}
function consultarTablas(partes,q){
 const tablas=cuadros(partes)
 if(!tablas.length||tablas.length>16)return null
 let presupuesto=256,agotado=false
 const resultados=[],vistas=new Set(tablas.flatMap(t=>t.pruebas))
 for(const t of tablas){
  const afin=tema(t.pred,q)
  const pistas=partes.filter(p=>!vistas.has(p.f)&&!contiene(p.xs,noAfirmar)&&
    !contiene(p.xs,negaciones)&&p.f.i>=t.i)
  for(const [x,y] of t.pares){
   const enQ=a=>q.some(z=>z.k===a.k)
   if(afin&&enQ(x)!==enQ(y)&&(!t.dirigida||enQ(x))){
    resultados.push({valor:enQ(x)?y:x,peso:10+afin,pruebas:t.pruebas})
   }
   const hechos=pistas.filter(p=>p.xs.some(z=>z.k===x.k)&&!p.xs.some(z=>['cerrar','rechazar','excluir','evitar','descartar','prohibir'].includes(z.v)))
   if(!hechos.length)continue
   const paso=(valor,camino,uso)=>{
    if(--presupuesto<0){agotado=true;return}
    const sigue=tablas.filter(v=>!uso.includes(v)&&v.pares.some(([a])=>a.k===valor.k))
    const ultima=uso.at(-1)
    const ajuste=tema(ultima.pred,q)+Number(enlaces.has(ultima.pivote.k)&&cuestionGenerica(q))
    if(ajuste||!sigue.length&&uso.length>1&&tema(q,hechos[0].xs)){
     resultados.push({valor,peso:ajuste*3+uso.length,pruebas:[...camino,...hechos.map(e=>e.f)]})
    }
    if(uso.length>=4)return
    for(const z of sigue)for(const [a,b] of z.pares)if(a.k===valor.k)
     paso(b,[...camino,...z.pruebas],[...uso,z])
   }
   paso(y,t.pruebas,[t])
   if(agotado)return null
  }
 }
 return proyectar(resultados,'columnas paralelas')
}
function proyectar(xs,tipo){
 if(!xs.length)return null
 const max=Math.max(...xs.map(x=>x.peso))
 const finales=xs.filter(x=>x.peso===max)
 const valores=distintos(finales.map(x=>x.valor.k))
 if(valores.length!==1)return null
 return prueba(distintos(finales[0].pruebas),tipo,finales[0].valor.t)
}

// Reglas condicionales con hechos firmados. Se conserva el sujeto de cada
// observación para no combinar atributos de entidades distintas.
function implicaciones(filas,q){
 const reglas=[],observaciones=[]
 for(const f of filas){
  const seg=f.s.split(/[,;:]/u).map(leer).filter(xs=>xs.length)
  for(let j=0;j<seg.length;j++){
   const a=seg[j]
   if(contiene(a,noAfirmar))continue
   const partes=separar(a,x=>coordinan.has(x.k))
   for(const xs of partes.length>1&&partes.every(v=>contiene(v,introductores))?partes:[a]){
    const i=xs.findIndex(x=>nexos.has(x.k))
    const cond=i>=0?i:xs.findIndex(x=>x.k==='sin'||x.k==='con')
    const con=cond>=0&&i<0
    if(con&&cond>0){observaciones.push({xs,f});continue}
    const universal=['todo','toda','todos','todas','cada'].includes(xs[0]?.k)
    let antecedente,efecto
    const clase=xs[0]?.k==='los'||xs[0]?.k==='las'
    if(cond<0&&clase&&xs[2]?.v&&xs[2]?.forma?.numero==='plural'&&xs.length>3&&!contiene(xs,negaciones)){
     antecedente=[xs[1]];efecto=xs.slice(2)
    }
    if(cond>0&&!con){
     antecedente=xs.slice(cond+1);efecto=xs.slice(0,cond)
    }else if(cond>=0||universal){
     const inicio=universal?1:cond+1
     const e=xs.findIndex((x,k)=>k>inicio&&x.k==='entonces')
     const verbos=xs.map((x,k)=>k>=inicio&&x.v?k:-1).filter(k=>k>=0)
     if(cond===0&&seg[j+1]&&e<0&&!contiene(seg[j+1],nexos)&&!con){
      antecedente=xs.slice(inicio);efecto=seg[++j]
     }else{
      let m=e>=0?e:universal||con?verbos.find(k=>k>inicio):verbos[1]
      if(!m&&cond===0&&seg[j+1]&&con){antecedente=xs.slice(inicio);efecto=seg[++j]}
      else if(m>inicio){antecedente=xs.slice(inicio,m);efecto=xs.slice(m)}
     }
    }
    if(!antecedente||!efecto){
     observaciones.push({xs,f})
     continue
    }
    if(antecedente.some(x=>x.n>1)||efecto.some(x=>['siguiente','anterior','primero','ultimo'].includes(x.k)))continue
    const claves=antecedente.filter(x=>util(x)&&!auxiliares.has(x.v)&&!['algo','persona','alguien','objeto'].includes(x.k))
    const pred=efecto.findIndex(x=>x.v)
    const los=efecto.slice(pred+1).filter(util)
    const valor=q.some(x=>x.k.startsWith('cuant'))?efecto.find(x=>x.n!==null):
     los.at(-1)??efecto.find(x=>util(x))
    if(!claves.length||claves.length>4||!valor||contiene(efecto,negaciones))continue
    reglas.push({claves,efecto,valor,neg:xs[cond]?.k==='sin'||contiene(antecedente,negaciones),f})
   }
  }
 }
 if(!reglas.length||reglas.length>20)return null
 const propuestas=[]
 for(const {xs,f} of observaciones){
  const base=xs.filter(util)
  if(!base.length||contiene(xs,nexos))continue
  const afirmacion=base.map(x=>({x,neg:contiene(xs,negaciones),pasos:[]}))
  const usadas=new Set()
  for(let vuelta=0;vuelta<4;vuelta++){
   const previas=afirmacion.slice()
   for(const regla of reglas){
    if(usadas.has(regla)||regla.f===f)continue
    const {claves,neg,valor}=regla
    const motivos=claves.map(c=>previas.find(p=>p.neg===neg&&igual(c,p.x)))
    // Un enunciado y su negación no deben convertirse en confirmación.
    if(observaciones.some(o=>o.f!==f&&contiene(o.xs,negaciones)!==neg&&
      claves.every(c=>o.xs.some(x=>igual(c,x)))&&base.filter(x=>!x.v&&/^\p{Lu}/u.test(x.t)).every(b=>o.xs.some(x=>x.k===b.k))))continue
    if(!motivos.every(Boolean))continue
    const pasos=distintos([...motivos.flatMap(p=>p.pasos),regla])
    usadas.add(regla)
    const derivadas=regla.efecto.filter(util)
    afirmacion.push(...derivadas.map(x=>({x,neg:false,pasos})))
    // La pregunta debe escoger el predicado de salida, no solo el tema.
    const coincidencia=tema(regla.efecto,q)
    if(!coincidencia&&reglas.some(r=>tema(r.efecto,q)))continue
    if(!coincidencia&&!tema(base,q))continue
    if(q.some(x=>igual(x,valor)))continue
    const nombres=q.filter((x,i)=>i>0&&util(x)&&/^\p{Lu}/u.test(x.t))
    if(nombres.some(n=>!base.some(b=>igual(n,b))&&!regla.efecto.some(b=>igual(n,b))))continue
    if(!coincidencia&&q.some(x=>x.v&&!auxiliares.has(x.v)&&!general.has(x.v)))continue
    if(regla.efecto.some(x=>x.k==='desde')&&!q.some(x=>x.k==='desde'))continue
    propuestas.push({valor,peso:coincidencia*3+pasos.length+tema(base,q)*4,pruebas:[...pasos.map(r=>r.f),f]})
   }
  }
 }
 return proyectar(propuestas,'implicación local')
}

// Una excepción restringe una generalización. Solo se puede aplicar el valor
// por defecto si consta la negación de la excepción para ese mismo sujeto.
function excepciones(filas,q){
 const excepcion=grupo('excepto salvo')
 const candidatas=[]
 for(const f of filas){
  const xs=leer(f.s),j=xs.findIndex(x=>excepcion.has(x.k))
  if(j<2||contiene(xs,noAfirmar))continue
  const general=xs.slice(0,j),especial=xs.slice(j+1)
  const i=general.findIndex(x=>x.v&&!auxiliares.has(x.v))
  if(i<1||i===general.length-1||!tema(general,q))continue
  const p=especial.findIndex(x=>igual(x,general[i]))
  if(p<2||p===especial.length-1)continue
  const filtro=especial.slice(0,p).filter(x=>util(x)&&!auxiliares.has(x.v))
  const clase=general.slice(0,i).filter(util).at(-1)
  const rasgos=filtro.filter(x=>!igual(x,clase??{}))
  if(!clase||!rasgos.length||rasgos.length>3)continue
  const individuos=filas.filter(e=>e!==f).map(e=>({f:e,xs:leer(e.s)})).filter(e=>!contiene(e.xs,noAfirmar))
  for(const a of individuos){
   const sujeto=a.xs.find((x,i)=>util(x)&&(!x.v||i===0&&/^\p{Lu}/u.test(x.t)&&a.xs[1]?.v))
   if(!sujeto||!q.some(x=>x.k===sujeto.k)||!a.xs.some(x=>igual(x,clase))||contiene(a.xs,negaciones))continue
   for(const b of individuos){
    if(!b.xs.some(x=>x.k===sujeto.k)||!rasgos.every(x=>b.xs.some(y=>igual(x,y))))continue
    const cumple=contiene(b.xs,negaciones)===contiene(especial.slice(0,p),negaciones)
    candidatas.push({valor:(cumple?especial:general).at(-1),pruebas:[f,a.f,b.f],peso:1})
   }
  }
 }
 return proyectar(candidatas,'restricción de una regla general')
}

function separarPregunta(q){
 const i=q.indexOf('¿')
 if(i>0&&/^si\s/iu.test(q.trimStart())&&q.slice(0,i).trimEnd().endsWith(',')&&!/[.!?]/u.test(q.slice(0,i)))return ['',q]
 if(i>=0)return [q.slice(0,i),q.slice(i+1)]
 if(q.endsWith('?')){
  const j=Math.max(q.lastIndexOf('.'),q.lastIndexOf(';'))
  return [q.slice(0,j+1),q.slice(j+1)]
 }
 return [q,'']
}
export const recursosRelato72=Object.freeze({leer,prueba,igual,tema})
// Una pregunta elíptica puede reutilizar la relación solicitada en la
// pregunta inmediatamente anterior. La pregunta nunca afirma un hecho.
function reponer(q,previa,filas){
 if(!previa||q[0]?.k!=='y'||q.length<2||q.length>3||contiene(q,interrogativos))return q
 const ultimo=q.at(-1)
 const nombre=t=>/^\p{Lu}/u.test(t.t)&&!gramatica.has(t.k)&&!interrogativos.has(t.k)
 const reemplazos=previa.filter(nombre)
 if(reemplazos.length!==1)return q
 const anterior=reemplazos[0]
 const sujetos=new Map()
 for(const {s} of filas){
  const xs=leer(s)
  for(const [i,x] of xs.entries()){
   if(!nombre(x))continue
   if(i>0||xs[i+1]?.v||['e','y'].includes(xs[i+1]?.k))sujetos.set(x.k,x)
  }
 }
 if(!sujetos.has(anterior.k))return q
 let nuevo=sujetos.get(ultimo.k)
 if(!nuevo&&['el','ella'].includes(ultimo.k)&&sujetos.size===2){
  nuevo=[...sujetos.values()].find(x=>x.k!==anterior.k)
  if(ultimo.k==='ella'&&nuevo.k.endsWith('o')||ultimo.k==='el'&&nuevo.k.endsWith('a'))return q
 }
 return nuevo?previa.map(x=>x===anterior?nuevo:x):q
}
export function crearRelato72(){
 let filas=[],i=0,anterior=null
 function borrar(){filas=[];i=0;anterior=null}
 function turno(texto){
  const previa=anterior
  anterior=null
  if(texto.length>1200||/[\p{C}]/u.test(texto))return null
  const [nuevas,pregunta]=separarPregunta(texto)
  const frases=nuevas.split(/[.!?]/u).map(x=>x.trim()).filter(Boolean)
  if(frases.some(s=>s.split(/[,;:]/u).length>64))return null
  if(frases.length){
   i++
   filas.push(...frases.map((s,j)=>({s,i,j:j+1})))
   filas=filas.filter(f=>f.i>i-12).slice(-24)
  }
  if(!pregunta||!filas.length)return null
  const literal=leer(pregunta)
  const q=frases.length?literal:reponer(literal,previa,filas)
  const mundo=mundos73(filas,q,recursosRelato72)
  if(mundo)return mundo
  const dialogo=dialogoEntrenado73(filas,q,recursosRelato72,frases.length?null:previa)
  if(dialogo?.decisivo||dialogo&&literal[0]?.k==='y'){
   if(q===literal&&contiene(q,interrogativos))anterior=q
   return dialogo
  }
  if(contiene(q,negaciones)||contiene(q,noAfirmar))return null
  if(!contiene(q,interrogativos))return conjuntos72(filas,q,recursosRelato72)
  if(q===literal)anterior=q
  const partes=oraciones(filas)
  if(partes.length>64)return null
  // Las asociaciones de vocabulario tienen su propio diario reversible.
  if(q.some(x=>x.v==='significar'||x.k==='significa'||x.k==='significan'))return null
  let marco=creencias73(filas,q,recursosRelato72)??
   restricciones72(filas,q,recursosRelato72)??
   categorias72(filas,q,recursosRelato72)??
   cantidades73(filas,q,recursosRelato72)??
   medidas72(filas,q,recursosRelato72)??
   referentes72(filas,q,recursosRelato72)
  if(marco?.evidencia[0]?.metodo==='ubicación vigente'){
   const otra=participantes72(filas,q,recursosRelato72)
   const turno=r=>Math.max(...r.evidencia.map(e=>e.turno))
   if(otra?.evidencia.length&&otra.evidencia[0].metodo==='ubicación del objeto'&&
      (turno(otra)>turno(marco)||turno(otra)===turno(marco)&&
       normal59(String(marco.valor)).startsWith(normal59(String(otra.valor))+' ')))marco=otra
  }
  if(marco?.evidencia.length)return Object.freeze({...marco,contextual:true})
  if(dialogo?.valor!=null)return dialogo
  const causa=motivo73(filas,q,recursosRelato72)
  if(causa)return causa
  const accion=acciones72(filas,q,recursosRelato72)
  if(accion)return accion
  // Las equivalencias cuantificadas son propiedad del inventario 57.
  // Para conservar correcciones y respuestas de seguimiento, se le cede
  // también la pregunta sobre datos que ya recibió en otro turno.
  if(q.some(x=>x.k.startsWith('cuant'))&&(
    q.some(x=>x.n!==null||x.k==='cada')||
    partes.some(({xs})=>xs.some(x=>x.k==='cada')&&xs.some(x=>x.n!==null))))return magnitudes72(filas,q,recursosRelato72)
  if(partes.some(p=>p.xs.some(x=>x.k==='excepto'||x.k==='salvo')))return excepciones(filas,q)
  const resuelta=razonarSerie72(filas,q,recursosRelato72)??
      magnitudes72(filas,q,recursosRelato72)??
      conjuntos72(filas,q,recursosRelato72)??
      implicaciones(filas,q)??consultarTablas(partes,q)??
      participantes72(filas,q,recursosRelato72)??
      denominaciones73(filas,q,recursosRelato72)??
      proyeccion73(filas,q,recursosRelato72)
  if(resuelta)return resuelta
  if(dialogo)return dialogo
  const parcial=laguna73(filas,q,recursosRelato72)
  return parcial?Object.freeze({...parcial,secundaria:true}):null
 }
 return {turno,borrar}
}
