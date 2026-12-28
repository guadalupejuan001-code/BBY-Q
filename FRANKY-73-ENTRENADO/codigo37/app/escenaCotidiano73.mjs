// Cada cláusula tiene su propio predicado y sus propios argumentos. El índice
// se reconstruye a partir de las frases del hilo. No se conserva entre llamadas.
import {normal59,raiz59} from './indice59.mjs'
import {analizarVerbo56,lemas56,participio56,gerundio56} from './verbos56.mjs'
import {grupo,esColor} from './semlexico72.mjs'
import {cantidad56} from './numero56.mjs'

const formas=new Map()
for(const v of lemas56())for(const s of [v,participio56(v),gerundio56(v)])if(s)formas.set(normal59(s),normal59(v))
const det=grupo('un una unos unas el la los las mi mis su sus tu tus ese esa este estos estas esos esas aquel aquella otro otra')
const cliticos=grupo('se me le les nos te lo la los las')
const conectores=grupo('a al ante bajo con de del desde en hacia hasta para por sobre tras entre junto dentro fuera debajo encima detras frente')
const vacias=grupo('ahora luego despues entonces ya aun tambien solo porfavor actualmente finalmente precisamente justo apenas aqui alli tampoco simplemente todavia nuevamente enseguida y e pero mientras pues o bien primero nuevo nueva')
const dia=grupo('lunes martes miercoles jueves viernes sabado domingo ayer hoy mañana anoche pasado anteayer')
const mes=grupo('enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre')
const tonos=grupo('violeta turquesa lila burdeos celeste gris granate morado rosa beige mostaza')
const lugar=grupo('en sobre debajo encima dentro fuera bajo detras frente junto entre')
const traslado=grupo('dejar poner meter guardar esconder llevar traer colocar trasladar mudar mover depositar cambiar pasar transportar devolver sacar retirar perder recoger enviar mandar')
const da=grupo('dar entregar llevar enviar mandar prestar pasar regalar devolver ofrecer vender donar pedir mostrar enseñar recomendar servir proporcionar contar traer')
const noAfirmado=grupo('quiza quizas parece pareciera puede podria pensaba imagino suponia supongo supongamos imagina imaginate ojala pensabamos queria probablemente posiblemente acaso hubiese hubiera habria seria niego ignoro desconozco nadie alguien')
const ambiguas=grupo('si salvo excepto cada nunca tampoco ni segun creo creia cree penso piensa corrige corrijo rectifico rectifica perdon')
const fuente=grupo('decir afirmar declarar indicar informar confirmar explicar mencionar anunciar sostener asegurar negar contar')
const fisicos=grupo('ser estar quedar tener permanecer seguir encontrar hallar haber')
const intrans=grupo('venir llegar salir entrar volver partir pasar acudir dormir sentarse trabajar vivir viajar correr cantar bailar')
const equivalencias=[
 'gustar encantar preferir adorar apetecer','comprar adquirir','preparar elaborar cocinar','guardar almacenar depositar',
 'enviar mandar remitir','dar entregar','viajar ir dirigirse','habitar vivir residir','escoger elegir seleccionar',
 'costar valer','reunir quedar ver','recoger buscar','reparar arreglar','traer llevar','comenzar empezar iniciar',
 'terminar acabar finalizar','partir salir','trabajar laborar','beber tomar','pedir solicitar','usar utilizar','obtener conseguir'
]
// Conjugar de forma regular sólo los infinitivos del vocabulario funcional
// que no figuran en el analizador de la edición 56.
const regulares=new Map()
for(const lema of new Set([...traslado,...da,...intrans,...equivalencias.flatMap(x=>x.split(' '))])){
 if(formas.has(lema)||!lema.endsWith('ar'))continue
 formas.set(lema,lema)
 const raiz=lema.slice(0,-2)
 formas.set(raiz+'ado',lema)
 for(const [final,persona] of [['o',1],['a',3],['amos',1],['an',3],['é',1],['ó',3],['aron',3],['aba',3],['aban',3]]){
  regulares.set(raiz+final,{lema,persona})
 }
}
const familia=new Map(equivalencias.flatMap((s,i)=>s.split(' ').map(x=>[x,i])))
export const afin=(a,b)=>a===b||familia.has(a)&&familia.get(a)===familia.get(b)
export const unico=a=>{const m=new Map(a.map(x=>[x.id,x]));return m.size===1?[...m.values()][0]:null}
const color=x=>x&&(tonos.has(x.raiz)||esColor(x))
const propio=x=>x&&/^\p{Lu}/u.test(x.t)
const pronombre=x=>x&&(x.k==='ella'||x.t.toLowerCase()==='él')
export function leer(s){
 const palabras=s.normalize('NFC').match(/[\p{L}\d]+(?:[-_][\p{L}\d]+)*|,/gu)??[]
 if(palabras.length>80)return []
 return palabras.map((t,i)=>{
  const k=normal59(t)||',',forma=analizarVerbo56(t)[0]??regulares.get(t.toLowerCase())
  const nominal=conectores.has(k)&&det.has(normal59(palabras[i-1]))
  return {t,k,nominal,raiz:raiz59(k),v:normal59(forma?.lema)||formas.get(k),persona:forma?.persona,n:cantidad56(k)}
 })
}
const esFecha=x=>dia.has(x?.k)||mes.has(x?.k)
export function nucleo(xs){
 for(let i=0;i<xs.length;i++){
  const x=xs[i],p=xs[i-1],z=xs[i+1]
  if(!x.v||x.k==='se'||x.k==='como'||x.k==='para'||esFecha(x)||vacias.has(x.k))continue
  if(propio(x)&&i>0&&!p?.v&&!cliticos.has(p?.k)&&!vacias.has(p?.k)&&p?.k!==',')continue
  if(propio(x)&&!i&&propio(z)&&xs[i+2]?.persona===3)continue
  if(propio(x)&&!i&&z?.v&&!det.has(z.k)&&x.persona!==1&&!(x.v==='haber'||x.v==='estar'))continue
  if(det.has(p?.k)&&!pronombre(p)&&!(cliticos.has(p.k)&&(x.v==='haber'||x.persona===1||x.persona===3&&(!z?.v||z.k==='para'))))continue
  if(det.has(p?.k)&&z?.v&&z.k!=='para'&&!['haber','estar','ir'].includes(x.v))continue
  if(conectores.has(p?.k)&&!p.nominal&&!formas.has(x.k))continue
  if(p?.k==='al'&&!x.persona&&xs.slice(i+1).some(z=>z.persona))continue
  let j=i
  if(['haber','estar','poder','querer','deber','ir','acabar','volver','tener'].includes(x.v)){
   let d=i+1
   if(['a','de','que'].includes(z?.k))d++
   if(formas.has(xs[d]?.k))j=d
  }
  return {i,j,v:xs[j].v,persona:x.persona}
 }
 return null
}
const limpio=xs=>xs.filter(x=>!vacias.has(x.k)&&x.k!==',')
const borde=x=>det.has(x?.k)||cliticos.has(x?.k)&&x?.t.toLowerCase()!=='té'||x?.k==='de'||x?.k==='del'||x?.k==='a'||x?.k==='al'
const genero=x=>/as?$/.test(x)?'f':/os?$/.test(x)?'m':null
function campo(xs,f){
 xs=limpio(xs)
 const art=xs[0]?.k
 while(borde(xs[0])&&!pronombre(xs[0]))xs.shift()
 while(borde(xs.at(-1))&&!pronombre(xs.at(-1)))xs.pop()
 if(!xs.length||xs.length>7)return null
 const ks=xs.filter(x=>!det.has(x.k)&&(!conectores.has(x.k)||xs.length===1)).map(x=>x.raiz)
 if(!ks.length)return null
 const id=ks.join(' ')
 const gen=['una','la','las','unas','otra'].includes(art)?'f':['un','el','los','unos','otro'].includes(art)?'m':genero(xs[0].k)
 return {id,xs,ks,gen,deictico:['ese','esa','esos','esas'].includes(art),valor:xs.map(x=>x.t).join(' '),propio:!!propio(xs[0]),mi:['mi','mis'].includes(art),f}
}
function agregar(d,r,xs){
 const a=campo(xs,d.f)
 if(!a)return
 if(!d.args[r])d.args[r]=a
 else if(d.args[r].id!==a.id)d.incompleto=true
}
function separar(xs){
 const r=[[]]
 for(const t of xs)if(['y','e','pero','mientras'].includes(t.k))r.push([])
 else r.at(-1).push(t)
 return r.filter(x=>x.length)
}
function extraerTiempos(xs,d){
 const r=[]
 for(let i=0;i<xs.length;i++){
  const t=xs[i]
  if(esFecha(t)){
   agregar(d,mes.has(t.k)?'mes':'dia',[t])
   while(det.has(r.at(-1)?.k))r.pop()
   if(['para','en','el','de','a'].includes(r.at(-1)?.k))r.pop()
  }else if(t.n!==null&&['las','la'].includes(r.at(-1)?.k)&&['a','desde','hasta'].includes(r.at(-2)?.k)){
   agregar(d,'hora',[t]);r.splice(-2)
  }else r.push(t)
 }
 return r
}
function complemento(d,xs,base){
 const {v}=d
 let r=base,b=[]
 const emitir=()=>{
  if(!b.length)return
  let tipo=r
  if(r==='objeto'&&v==='llamar')tipo='nombre'
  if(r==='objeto'&&v==='ser'&&b.at(-1)?.n!=null)tipo='numero'
  if(r==='objeto'&&['ser','estar','volver','quedar','pintar','seguir'].includes(v)&&color(b.at(-1)))tipo='color'
  if(tipo==='color')b=b.slice(-1)
  if(tipo==='a')tipo=da.has(v)&&(!['enviar','mandar','llevar','traer','pasar','devolver'].includes(v)||d.dativo)?'receptor':'destino'
  if(tipo==='de')tipo=v==='ser'?'material':'origen'
  if(tipo==='para'&&da.has(v))tipo='receptor'
  if(tipo==='material'&&propio(b.find(x=>!borde(x))))tipo='titular'
  agregar(d,tipo,b)
  b=[]
 }
 for(let i=0;i<xs.length;i++){
  const t=xs[i],k=t.k
  if(k===','||vacias.has(k))continue
  if(conectores.has(k)&&!t.nominal){
   if(['de','del'].includes(k)&&(b.length&&!['salir','venir','llegar','recibir','partir','pintar'].includes(v)||!b.length&&r==='sitio')){b.push(t);continue}
   if(k==='a'&&!b.length&&r==='sitio')continue
   emitir()
   r=lugar.has(k)?'sitio':k==='al'?'a':k==='del'?'de':k==='desde'?'origen':['hacia','hasta'].includes(k)?'destino':k
  }else b.push(t)
 }
 emitir()
}
function elipsis(xs,ant){
 if(!ant||xs.length<2)return null
 const corte=xs.findIndex(x=>x.k===',')
 if(corte>0)return {i:corte,j:corte,v:ant.v,persona:ant.persona}
 if(esFecha(xs.at(-1)))return {i:xs.length-1,j:xs.length-2,v:ant.v,persona:ant.persona}
 if(['a','en'].includes(xs[0].k)){
  const inicio=det.has(xs[1]?.k)?3:2
  if(inicio<xs.length)return {i:inicio,j:inicio-1,v:ant.v,persona:ant.persona}
 }
 const k=xs.findIndex((x,j)=>j>0&&['en','con','al','sobre','hacia','a'].includes(x.k))
 if(k>0&&ant.args.sujeto&&ant.args.sitio&&!ant.args.objeto)return {i:k,j:k-1,v:ant.v,persona:ant.persona}
 if(k>0&&ant.args.objeto&&(ant.args.sitio||ant.args.destino||ant.args.con))return {i:0,j:-1,v:ant.v,persona:ant.persona}
 if(k>0||xs[0].k==='a'||xs[0].k==='en')return null
 if(xs[0].k==='la'||xs[0].k==='el'){
  const i=xs.findIndex((x,j)=>j>1&&['de','del','en'].includes(x.k))
  if(i>0)return {i,j:i-1,v:ant.v,persona:ant.persona}
 }
 if(xs.length>=2&&propio(xs[0]))return {i:1,j:0,v:ant.v,persona:ant.persona}
 return null
}
function analizar(xs,f,anterior,datos){
 const verbo=nucleo(xs)
 const n=verbo??elipsis(xs,anterior)
 if(!n)return null
 const {i,j,v,persona}=n
 const d={v,persona,f,args:{},elipsis:!verbo,apoyos:[],dativo:xs.some(x=>['le','les'].includes(x.k))}
 const a=d.args
 if(!verbo)d.apoyos.push(anterior.f)
 let iz=limpio(extraerTiempos(xs.slice(0,i),d)),der=limpio(extraerTiempos(xs.slice(j+1),d))
 const cl=[]
 while(cliticos.has(iz.at(-1)?.k))cl.unshift(iz.pop())
 if(iz[0]?.k==='al'&&(iz[1]?.k==='final'||iz[1]?.v))iz=iz.slice(2)
 if(['de','por','para'].includes(iz[0]?.k))iz=[]
 if(iz.length&&!iz[0].nominal&&['en','sobre','dentro','bajo'].includes(iz[0].k)){
  const pos=xs.slice(0,i).findLastIndex(x=>x.k===',')
  if(pos>=0&&pos<i-1)iz=limpio(xs.slice(pos+1,i)).filter(x=>!cl.includes(x))
  else {if(!der.some(x=>lugar.has(x.k)))complemento(d,iz,'sitio');iz=[]}
 }
 if(iz.length){
  const r=['a','al'].includes(iz[0].k)&&da.has(v)?'receptor':'sujeto'
  agregar(d,r,iz)
 }
 if(a.sujeto&&pronombre(a.sujeto.xs[0])){
  const g=xs[0]?.k==='ella'?'f':'m'
  const prev=unico(datos.slice(-4).flatMap(x=>[x.args.sujeto,x.args.receptor]).filter(x=>x?.gen===g))
  if(!prev)return null
  a.sujeto=prev;d.apoyos.push(prev.f)
 }
 if(a.sujeto&&d.persona===1&&a.sujeto.id!=='yo'&&a.sujeto.propio)d.persona=3
 const cli=cl.find(x=>['lo','la','los','las'].includes(x.k))
 if(cli){
  const g=cli.k.startsWith('la')?'f':'m'
  const plural=cli.k.endsWith('s')
  const prev=datos.slice(-4).reverse().map(x=>x.args.objeto??(fisicos.has(x.v)?x.args.sujeto:null)).filter(x=>x&&(!x.gen||x.gen===g)&&x.xs[0].k.endsWith('s')===plural)
  if(prev.length&&unico(prev)){a.objeto=prev[0];d.apoyos.push(prev[0].f)}
  else d.sinObjeto=true
 }
 if(!a.sujeto&&anterior?.args.sujeto&&persona!==1&&i===0&&verbo&&!intrans.has(v)){
  a.sujeto=anterior.args.sujeto;d.apoyos.push(anterior.f)
 }
 if(!a.sujeto&&persona!==1&&der.length&&!conectores.has(der[0].k)&&
   (intrans.has(v)||cli||propio(der[0])&&der.length===1&&v!=='haber'&&v!=='llamar')){
  complemento(d,der,'sujeto')
 }else complemento(d,der,'objeto')
 if(a.objeto&&a.objeto.xs.length===1&&a.objeto.xs[0].n!==null&&der.some(x=>x.k==='de'))d.sinObjeto=true
 if(a.objeto&&['pintar','teñir'].includes(v)&&a.origen&&color(a.origen.xs.at(-1))){
  a.color=a.origen;delete a.origen
 }
 if(a.material&&color(a.material.xs.at(-1))&&a.material.ks[0]==='color'){a.color=campo(a.material.xs.slice(-1),f);delete a.material}
 // Una variante de color hereda el núcleo compartido de la otra.
 if(!verbo&&anterior){
  for(const r of Object.keys(a)){
   const b=anterior.args[r],actual=a[r]
   if(b?.ks.length>1&&actual.ks.length===1&&color(actual.xs[0])&&color(b.xs.at(-1))){
    actual.ks=[...b.ks.slice(0,-1),...actual.ks]
    actual.id=actual.ks.join(' ')
   }
  }
 }
 if(d.incompleto||!Object.keys(a).length)return null
 return d
}
export function entidad(d){
 return traslado.has(d.v)||d.v==='haber'||d.v==='tener'||d.v==='pintar'?d.args.objeto:d.args.sujeto
}
export const posicion=d=>!!(d.args.sitio||d.args.destino)&&(fisicos.has(d.v)||traslado.has(d.v)||intrans.has(d.v))
const perdida=grupo('perder desaparecer retirar sacar mover cambiar trasladar llevar guardar poner meter quitar esconder')
function revisar(datos,d){
 const a=entidad(d)
 if(!a)return
 for(const otra of datos){
  if(entidad(otra)?.id!==a.id)continue
  const mudanza=posicion(otra)&&(traslado.has(d.v)||perdida.has(d.v)||posicion(d)&&d.actual)
  const atributo=otra.args.color&&d.args.color&&d.v==='pintar'
  if(mudanza||atributo){
   otra.retirada=d
   d.actualizado=true
   d.apoyos.push(otra.f)
  }
 }
}
function invertir(datos,f){
 const referencia=leer(f.s).map(t=>t.raiz)
 const disponibles=datos.filter(x=>!x.retirada&&entidad(x))
 const nombradas=disponibles.filter(x=>entidad(x).ks.some(k=>referencia.includes(k)))
 if(nombradas.length&&nombradas.length!==2)return
 const [b,a]=nombradas.length?nombradas:disponibles.slice(-2)
 if(!a||!b||entidad(a).id===entidad(b).id)return
 const opciones=['sitio','destino','color','objeto','dia','hora','con','material','nombre','numero']
 const r=opciones.find(r=>a.args[r]&&b.args[r]&&a.args[r].id!==b.args[r].id)
 if(!r||!(afin(a.v,b.v)||posicion(a)&&posicion(b)))return
 if(r==='objeto'&&entidad(a)===a.args.objeto)return
 ;[a.args[r],b.args[r]]=[b.args[r],a.args[r]]
 for(const d of [a,b]){
  d.actualizado=true
  d.apoyos.push(a.f,b.f,f)
 }
}
export function escena(filas){
 const datos=[],focos=[],dudas=[]
 for(const f of filas){
  const linea=normal59(f.s),xs=leer(f.s)
  if(!xs.length)return null
  if(xs.some(x=>ambiguas.has(x.k))||xs.some(x=>fuente.has(x.v))&&xs.some(x=>x.k==='que'))return null
  if(/\b(?:no (?:se|sabemos|recuerdo|conozco|sabe|han dicho|me han dicho|me dijeron)|sin (?:decir(?:me|nos|le)?|saber|especificar)|nadie sabe|perdio|perdi|desconozco|ignoro|desconocid[oa]|sin rastro)\b/u.test(linea))dudas.push(f)
  if(/\b(?:intercambi\w+|permut\w+|viceversa|al reves)\b/u.test(linea)){
   if(!xs.some(x=>x.k==='no'))invertir(datos,f)
   continue
  }
  let anterior=null
  for(let trozo of separar(xs)){
   const fin=trozo.findIndex(x=>x.k==='sin')
   if(fin>1&&dudas.includes(f))trozo=trozo.slice(0,fin)
   if(trozo.some(x=>noAfirmado.has(x.k)||x.k==='no'||x.k==='o'||x.k==='sin'||x.k==='cuando')){
    // La negación o la hipótesis de un predicado ya observado puede
    // invalidarlo. Dejar la decisión al lector de versiones.
    const v=nucleo(trozo)?.v
    if(v&&datos.some(d=>d.v===v&&Object.values(d.args).some(a=>trozo.some(t=>a.ks.includes(t.raiz)))))return null
    anterior=null;continue
   }
   if(trozo.some(x=>['elegir','escoger','seleccionar','hablar','referir','visitar','llevar','tomar','agarrar','querer','quedar','preferir','optar'].includes(x.v)))focos.push({xs:trozo,f})
   if(trozo.some((x,i)=>x.v==='ir'&&trozo[i+1]?.k==='a'&&formas.has(trozo[i+2]?.k)))focos.push({xs:trozo,f})
   const d=analizar(trozo,f,anterior,datos)
   if(!d){anterior=null;continue}
   if(d.args.color&&d.v==='volver'&&(!d.args.sujeto||d.args.sujeto.xs.some(x=>conectores.has(x.k))))return null
   if(d.args.sitio?.deictico){
    const anterior=datos.at(-1),destino=anterior?.args.destino
    if(destino&&['ir','llegar','acercar','venir','pasar','trasladar'].includes(anterior.v)){
     d.args.sitio=destino
     d.apoyos.push(anterior.f)
    }else d.sinObjeto=true
   }
   if(d.args.sitio&&['sitio','lugar','parte'].includes(d.args.sitio.id)&&trozo.some(x=>x.k==='su'))continue
   d.actual=trozo.some(x=>['ahora','luego','despues','actualmente','finalmente'].includes(x.k))
   revisar(datos,d)
   datos.push(d)
   anterior=d
   if(datos.length>48)return null
  }
 }
 return {datos,focos,dudas}
}
export const esUtil=x=>!det.has(x.k)&&(!conectores.has(x.k)||x.nominal)&&!cliticos.has(x.k)&&!vacias.has(x.k)&&x.k!==','
