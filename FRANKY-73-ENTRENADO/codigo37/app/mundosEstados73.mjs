import {lemas56} from './verbos56.mjs'
const infinitivos=new Set(lemas56())
// Las transiciones se indexan por el par (evento, estado de partida).
// Cada paso consume UN evento aun cuando el destino tiene otra salida.
const alguno=(xs,re)=>xs.some(t=>re.test(t.k))
const unir=xs=>xs.map(t=>t.t).join(' ')
const unica=a=>new Set(a).size===1
const articulo=/^(?:el|la|los|las|un|una|del|al|de|en|a|desde|hasta|hacia|su|mi|se|yo)$/
const sinArt=xs=>xs.filter(t=>!articulo.test(t.k))
const movimiento=/^(?:(?:pasa|va|salta|cambia|avanza|mueve|convierte|transforma|vuelve|llega)n?)$/
const activacion=/^(?:cuando|si|tras|al)$/
const situacion=/^(?:empieza|empiezo|arranca|parto|parte|inicio|inicia|inicial|comienza|comienzo|estoy|esta|soy|es|inicialmente)$/
const duda=/^(?:no|nunca|quizas|puede|podria|quiza|seria|o|tampoco|alguien)$/
const separar=(s,leer)=>s.split(/[,;:]|\s+(?:y|luego|después)\s+/iu).map(leer).filter(a=>a.length)

function paso(xs){
 // «de A a B», «quien está en A pasa a B», «A se convierte en B».
 const j=xs.findIndex((t,i)=>i>0&&movimiento.test(t.k))
 const k=xs.findIndex((t,i)=>i>0&&/^(?:a|al|hacia|hasta)$/.test(t.k)||i>j&&j>=1&&t.k==='en')
 if(k<1)return null
 const de=xs.findLastIndex((t,i)=>i<k&&/^(?:desde|de|del|en)$/.test(t.k))
 if(de<0&&j<1)return null
 const a=sinArt(xs.slice(de+1,j>de?j:k)),b=sinArt(xs.slice(k+1))
 if(a.length!==1||b.length!==1)return null
 return {a:a[0],b:b[0]}
}
function evento(xs){
 return sinArt(xs).filter(t=>!['que','cada','vez','veces','luego','despues','otra','seguidas','seguidos','solo','sola'].includes(t.k)&&t.n===null)
}
function veces(xs){
 const j=xs.findIndex(x=>x.k==='vez'||x.k==='veces')
 const ns=xs.filter((t,i)=>t.n!==null&&(!['un','una'].includes(t.k)||i===j-1||xs[i+1]?.k==='sola'))
 if(ns.length>1||j>=0&&!ns.length)return null
 const n=ns[0]?.n??1
 return Number.isSafeInteger(n)&&n>=0&&n<=128?n:null
}
function calendario(c){
 const {fs,q,leer,concluir}=c
 if(!alguno(q,/^(?:dia|mañana|ayer|anteayer|anterior|siguiente)$/)||!alguno(q,/^(?:que|cual)$/))return null
 const ciclo=fs.filter(f=>/\b(?:ciclic[oa]s?|ciclos?|repite[n]?|circular)\b/.test(f.texto))
 if(!ciclo.length||ciclo.some(f=>alguno(f.xs,duda)))return null
 const listas=[]
 for(const f of fs){
  const partes=separar(f.s.split(':').at(-1),leer)
  if(partes.length<3)continue
  const l=partes.map(a=>a.filter(t=>!['otra','vez','nuevamente','nuevo','de'].includes(t.k)))
  if(l.some(a=>a.length!==1))continue
  const orden=l.flat()
  if(orden[0].k===orden.at(-1).k)orden.pop()
  if(new Set(orden.map(t=>t.k)).size!==orden.length)return null
  listas.push({f,orden})
 }
 if(listas.length!==1)return null
 const {f,orden}=listas[0]
 const nombreDia=xs=>xs.find(t=>orden.some(a=>a.k===t.k))
 const bases=fs.filter(g=>g!==f&&alguno(g.xs,/^hoy$/)&&nombreDia(g.xs))
 if(bases.length!==1||alguno(bases[0].xs,duda))return null
 const base=bases[0],i=orden.findIndex(t=>t.k===nombreDia(base.xs).k)
 let n=alguno(q,/^(?:mañana|siguiente)$/)?(alguno(q,/^pasado$/)?2:1):
  alguno(q,/^(?:ayer|anterior)$/)?-1:alguno(q,/^anteayer$/)?-2:null
 const num=q.find((x,i)=>x.n!==null&&q[i+1]?.raiz==='dia')?.n
 if(num!==undefined&&alguno(q,/^(?:dentro|despues|antes|hace)$/))n=alguno(q,/^(?:antes|hace)$/)?-num:num
 if(n===null||!Number.isSafeInteger(n)||Math.abs(n)>10000)return null
 const v=orden[((i+n)%orden.length+orden.length)%orden.length]
 return concluir([...ciclo,f,base],'ciclo de '+orden.length+' estados, desplazamiento '+n,v.t)
}
export function simular(c){
 const {fs,q,supuesto,leer,igual,concluir,pedir,elegir}=c
 if(alguno(q,/^(?:no|antes|cree|piensa|inicialmente|principio)$/))return null
 if(!supuesto.length){
  const r=calendario(c)
  if(r)return r
 }
 if(!alguno(q,/^(?:que|cual|donde|adonde)$/)||!alguno(q,/^(?:donde|adonde|posicion|estado|lugar|sitio|casilla|color|fase|sala)$/))return null
 const arcos=[],resto=[]
 for(const f of fs){
  const partes=separar(f.s,leer)
  let senal=null
  for(const xs of partes){
   const i=xs.findIndex(t=>activacion.test(t.k))
   if(i===0&&!paso(xs)){
    senal=evento(xs.slice(1))
    if(alguno(xs,duda)||senal.length>4||xs.some(x=>x.n>1))senal=null
    continue
   }
   const p=paso(xs)
   if(p&&senal?.length&&!alguno(xs,duda))arcos.push({...p,senal,f})
   else resto.push({f,xs})
  }
 }
 if(!arcos.length||arcos.length>32)return null
 const estados=new Set(arcos.flatMap(r=>[r.a.k,r.b.k]))
 const bases=[]
 for(const [i,{f,xs}] of resto.entries()){
  const j=xs.findIndex(t=>situacion.test(t.k))
  if(j<0||alguno(xs,duda))continue
  const lugares=xs.slice(j+1).filter(t=>estados.has(t.k))
  if(lugares.length!==1)continue
  const sujeto=sinArt(xs.slice(0,j)).filter(t=>!['principio','comienzo','ahora','inicialmente'].includes(t.k)).at(-1)
  if(sujeto&&!q.some(t=>t.k===sujeto.k))continue
  bases.push({i,f,sujeto,lugar:lugares[0]})
 }
 if(bases.length!==1)return null
 const base=bases[0],usados=[base.f],ruta=[base.lugar.t]
 const instrucciones=resto.slice(base.i+1)
 if(supuesto.length)instrucciones.push({xs:supuesto})
 let lugar=base.lugar
 for(const {xs,f} of instrucciones){
  const clave=evento(xs)
  const reglas=arcos.filter(r=>r.senal.length===clave.length&&r.senal.every((x,i)=>igual(x,clave[i])))
  if(!reglas.length){
   if(!f||alguno(xs,duda)||xs.some(t=>estados.has(t.k))||arcos.some(r=>r.senal.some(x=>xs.some(t=>igual(x,t)))))return null
   continue
  }
  const n=veces(xs)
  if(n===null||ruta.length+n>257||/-\s*\d/u.test(f?.s??''))return null
  if(f)usados.push(f)
  for(let i=0;i<n;i++){
   const posibles=reglas.filter(r=>r.a.k===lugar.k)
   if(!posibles.length)return pedir(usados,'¿Qué ocurre desde '+lugar.t+' al repetirse '+unir(clave)+'?')
   if(!unica(posibles.map(r=>r.b.k)))return elegir([...usados,...posibles.map(p=>p.f)],'¿Cuál es el destino desde '+lugar.t+'?')
   usados.push(posibles[0].f)
   lugar=posibles[0].b
   ruta.push(lugar.t)
  }
 }
 if(ruta.length===1)return null
 return concluir(usados,(supuesto.length?'simulación hipotética':'transiciones')+' · '+ruta.join(' → '),lugar.t,!!base.sujeto)
}

const expresa=/^(?:significa|representa|indica|simboliza|equivale|anuncia|ordena|designa|traduce)$/
const emitir=/^(?:decir|gritar|oir|escuchar|leer|escribir|ver|mostrar|dar|recibir|sonar|pronunciar|aparecer|emitir)$/
const codigos=/^(?:señal|señales|codigo|clave|mensaje|palabra|simbolo|signo|voz|idioma|contraseña)$/
function entradas(f,leer){
 const tabla=[]
 for(const xs of separar(f.s,leer)){
  if(alguno(xs,duda))continue
  const j=xs.findIndex((t,i)=>expresa.test(t.k)||t.k==='quiere'&&xs[i+1]?.k==='decir')
  if(j>0){
   const clave=xs[j-1],valor=sinArt(xs.slice(j+(xs[j].k==='quiere'?2:1)))
   if(valor.length===1&&clave.n===null)tabla.push({clave,valor:valor[0],f})
  }
  // Un propósito seguido de un acto verbal también define una señal.
  const i=xs.findLastIndex(t=>['gritar','decir','pronunciar'].includes(t.v))
  if(xs[0].k==='para'&&i>1&&i===xs.length-2){
   const v=xs[i-1]
   const raiz=v.k.replace(/[ae]n$/,'')
   const posibles=(v.k.endsWith('en')?['ar']:['er','ir']).map(s=>raiz+s).filter(t=>infinitivos.has(t))
   const accion=v.forma?.lema??v.v??(posibles.length===1?posibles[0]:null)
   if(accion)tabla.push({clave:xs.at(-1),valor:{...v,t:accion},f})
  }
 }
 return tabla
}
export function traducir(c){
 const {fs,q,supuesto,leer,concluir,elegir,pedir}=c
 if(!alguno(q,/^(?:que|cual|como)$/)||alguno(q,/^(?:no|por|cuantos|cuantas|color|donde|significa)$/))return null
 const tablas=fs.flatMap(f=>entradas(f,leer))
 if(!tablas.length||tablas.length>24)return null
 const lex=new Set(tablas.map(t=>t.clave.k))
 const orden=fs.filter(f=>/\b(?:derecha a izquierda|orden inverso|al reves)\b/.test(f.texto))
 const senales=fs.filter(f=>alguno(f.xs,codigos))
 const definida=senales.length||tablas.length>=2||tablas.some(t=>/\b(?:significa|quiere decir)\b/.test(t.f.texto))
 if(!definida)return null
 const indice=q.findIndex(t=>['primer','primera','ultimo','ultima','segunda','segundo'].includes(t.k))
 if(indice>=0&&!alguno(q,codigos))return null
 if(indice<0&&!q.some(t=>t.k==='pidiendo'||['hacer','pedir','anunciar','traducir','ordenar','indicar','decir','representar','significar','comunicar','entender','expresar'].includes(t.v)||expresa.test(t.k)))return null
 const ocasiones=supuesto.length?[{xs:supuesto}]:fs.filter(f=>!tablas.some(r=>r.f===f))
 const dichos=[]
 for(const f of ocasiones){
  const {xs}=f
  const i=xs.findIndex(t=>emitir.test(t.v))
  if(i<0||alguno(xs,duda)||alguno(xs,/^(?:si|cuando|quiere|desea|tal|quizas)$/))continue
  const secuencia=xs.slice(i+1).filter(t=>lex.has(t.k))
  if(secuencia.length)dichos.push({f,secuencia})
  else if(supuesto.length&&senales.length&&i===xs.length-2)return pedir([...senales,...tablas.map(t=>t.f)],'¿Qué significa la señal '+xs.at(-1).t+'?')
 }
 if(dichos.length!==1)return null
 const {f,secuencia}=dichos[0]
 const ajeno=q.some((t,i)=>i>0&&/^\p{Lu}/u.test(t.t)&&!f.xs.some(x=>t.k===x.k))
 if(ajeno)return null
 if(secuencia.length>1){
  if(indice<0||f.xs.slice(-secuencia.length).some((t,i)=>t!==secuencia[i]))return null
  if(orden.length)secuencia.reverse()
 }
 const pos=indice===-1?0:q[indice].k.startsWith('ult')?-1:q[indice].k.startsWith('seg')?1:0
 const clave=secuencia.at(pos)
 if(!clave)return null
 const definiciones=tablas.filter(t=>t.clave.k===clave.k)
 const usados=[...definiciones.map(r=>r.f),...orden,...(f.s?[f]:[])]
 if(!unica(definiciones.map(t=>t.valor.k)))return elegir(usados,'¿Qué significado de '+clave.t+' se aplica aquí?')
 return concluir(usados,'interpretación local de '+clave.t+(orden.length?' en orden inverso':''),definiciones[0].valor.t)
}
