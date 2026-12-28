// Un estado se identifica por su etiqueta local. Cada acción define una
// relación dirigida distinta. Sólo se consultan las aristas recorridas.
import {leer,hay,claves,unico,respuesta} from './baseEventoContextual73.mjs'
import {cantidad56} from './numero56.mjs'

const ordinales='primer segund tercer cuart quint sext septim octav noven decim'.split(' ')
function cantidad(xs,i){
 const ant=xs[i-1]
 if(!ant)return null
 const ord=ordinales.indexOf(ant.k.replace(/[oa]$/,''))
 if(ord>=0)return ord+1
 for(let j=Math.max(0,i-8);j<i;j++){
  const n=cantidad56(claves(xs.slice(j,i)))
  if(n!=null)return n
 }
 return null
}
const separa=s=>s.split(/\s*[,;]\s*|\s+(?:y|e)\s+/u).map(leer).filter(a=>a.length)
function unir(red,a,b,f,unica=false){
 if(!a||!b)return
 if(!red.has(a.k))red.set(a.k,[])
 red.get(a.k).push({b,f,unica})
}
function resolver(inicios,acciones,bases,foco){
 const usados=[...bases,...inicios.map(o=>o.f)].filter(Boolean)
 const metodo='Composición de transiciones del relato'
 const duda=(q,c=false)=>respuesta(usados,metodo,null,q,c)
 if(!inicios.length)return duda(foco)
 if(unico(inicios.map(o=>o.a.k)).length!==1)return duda(foco,true)
 let actual=inicios[0].a,pasos=0
 for(const {red,n,accion} of acciones){
  if(n==null||!Number.isSafeInteger(n))return duda('¿Cuántas veces se aplica «'+accion+'»?')
  const vistos=new Map()
  for(let i=0;i<n;i++){
   // Si volvemos al mismo estado, todos los pasos del período ya están probados.
   if(vistos.has(actual.k)){
    const periodo=i-vistos.get(actual.k)
    const salto=Math.floor((n-i)/periodo)*periodo
    pasos+=salto
    i+=salto
    if(i===n)break
   }
   vistos.set(actual.k,i)
   const opciones=red.get(actual.k)??[]
   if(!opciones.length){
    if(!usados.length&&red.size)usados.push(red.values().next().value[0].f)
    return duda('¿Qué sigue a «'+actual.t+'» al aplicar «'+accion+'»?')
   }
   usados.push(...opciones.map(o=>o.f))
   if(unico(opciones.map(o=>o.b.k)).length!==1){
    const destinos=unico(opciones.map(o=>o.b.t)).join(' o ')
    return duda('¿Cuál es el destino desde «'+actual.t+'», '+destinos+'?',opciones.some(o=>o.unica))
   }
   actual=opciones[0].b
   pasos++
  }
 }
 return respuesta(usados,metodo,actual.t,'',false,pasos)
}

const arranque=/^(?:empezar|comenzar|iniciar|partir|arrancar)$/
function iniciales(fs){
 const r=[]
 for(const f of fs){
  const xs=f.xs
  const i=xs.findIndex(x=>arranque.test(x.v)||/^(?:inicial|inicialmente|principio|partida|marcaba|mostraba|indicaba|señalaba)$/.test(x.k))
  if(i<0||i===xs.length-1||hay(xs,/^(?:cada|ciclo|tabla)$/))continue
  const a=xs.slice(i+1).findIndex(t=>t.k==='y')
  r.push({a:a<0?xs.at(-1):xs[i+a],f})
 }
 return r
}

// Una lista circular exige cierre declarado. Una tabla dirigida puede ser
// parcial y nunca se completa por analogía con las filas vecinas.
function repeticion(q,fs){
 const reglas=fs.filter(f=>f.s.includes(':')&&hay(f.xs,/^(?:ciclo|circular|ciclic[ao]|tabla|secuencia|orden|regla|mapa|transiciones)$/))
 if(reglas.length!==1)return null
 const f=reglas[0]
 const [cabecera,lista]=f.s.split(':')
 const partes=separa(lista.replace(/(?:->|→|⇒)/gu,' a ')),red=new Map()
 const campo=q[q.findIndex(t=>t.k==='que')+1]
 if(!campo||!fs.some(g=>g.xs.some(t=>t.raiz===campo.raiz))&&!/^(?:estado|posicion|resultado)$/.test(campo.k))return null
 if(partes.length<2)return null
 const ciclo=hay(leer(cabecera),/^(?:ciclo|circular|ciclic[ao])$/)
 const tabla=partes.every(a=>a.length>=3&&/^(?:a|en|hacia)$/.test(a.at(-2).k))
 let paso=1
 const bases=[f]
 if(tabla){
  for(const a of partes)unir(red,a[0],a.at(-1),f,true)
 }else{
  if(partes.slice(0,-1).some(a=>a.length!==1))return null
  const estados=partes.map(a=>a.at(-1))
  if(estados[0].k===estados.at(-1).k)estados.pop()
  else if(!ciclo)return null
  if(estados.length<2)return null
  for(let i=0;i<estados.length;i++)unir(red,estados[i],estados[(i+1)%estados.length],f,true)
 }
 const eventos=fs.filter(g=>hay(g.xs,/^cada$/)&&(g===f||g.xs.some(x=>/^(?:avanzar|retroceder|mover|saltar|cambiar|girar)$/.test(x.v))))
 if(!eventos.length&&!tabla){
  const avances=[]
  for(const g of fs){
   if(g===f)continue
   const i=g.xs.findIndex(t=>t.v==='avanzar'||t.v==='retroceder')
   if(i<0)continue
   const n=cantidad(g.xs,g.xs.length-1)
   if(n==null)continue
   avances.push({red,n:g.xs[i].v==='avanzar'?n:(red.size-n%red.size)%red.size,accion:g.xs[i].t})
   bases.push(g)
  }
  if(avances.length)return resolver(iniciales(fs),avances,bases,'¿Qué '+campo.t+' había al inicio?')
 }
 if(eventos.length!==1)return null
 const regla=eventos[0],xs=regla.xs
 const evento=xs[xs.findIndex(t=>t.k==='cada')+1]
 if(!evento)return null
 bases.push(regla)
 if(!tabla){
  const i=xs.findIndex(t=>/^(?:avanzar|retroceder|mover|saltar|girar)$/.test(t.v))
  const k=xs.findIndex((t,j)=>j>i&&t.n!=null)
  if(i<0||k<0)return respuesta(bases,'Avance en un ciclo',null,'¿Cuántas posiciones cambia por cada '+evento.t+'?')
  paso=xs[k].n
  if(xs[i].v==='retroceder')paso=(red.size-paso%red.size)%red.size
 }
 const veces=[]
 for(const g of [...fs,{xs:q}]){
  if(bases.includes(g))continue
  for(const [i,t] of g.xs.entries()){
   if(t.raiz!==evento.raiz)continue
   const n=cantidad(g.xs,i)
   if(n!=null){veces.push(n);if(g.s)bases.push(g)}
  }
 }
 const n=veces.length===1?veces[0]*paso:null
 return resolver(iniciales(fs),[{red,n,accion:evento.t}],bases,'¿Qué '+campo.t+' había al inicio, antes del primer cambio?')
}

function recorrido(q,fs){
 const traspaso=hay(q,/^quien$/)&&q.some(t=>/^(?:tener|recibir|quedar|poseer)$/.test(t.v))
 const ruta=hay(q,/^(?:donde|adonde|destino)$/)&&q.some(t=>/^(?:recorrer|cruzar|seguir|atravesar)$/.test(t.v))
 if(!traspaso&&!ruta)return null
 const i=q.findIndex((t,j)=>cantidad(q,j)!=null&&(ruta||/^(?:pase|entrega|relevo|traspaso|envio|transferencia)$/.test(t.raiz)))
 if(i<0)return null
 const red=new Map(),inicios=[],bases=[]
 const inicio=q.findIndex((t,j)=>/^(?:desde|de|en)$/.test(t.k)&&(t.k==='desde'||arranque.test(q[j-1]?.v)||q[j-1]?.v==='salir'))
 if(inicio>=0&&q[inicio+1])inicios.push({a:q[inicio+1]})
 for(const f of fs){
  const xs=f.xs
  if(traspaso&&hay(xs,/^cada$/)&&/\b(?:un[ao]? sol[oa]|unic[oa])\b/.test(claves(xs))){bases.push(f);continue}
  if(traspaso&&arranque.test(xs[1]?.v)&&xs[2]?.k==='con')inicios.push({a:xs[0],f})
  for(const a of separa(f.s)){
   const unica=hay(a,/^unic[oa]$/)
   if(traspaso){
    const j=a.findIndex(t=>/^(?:pasar|entregar|transferir|enviar|ceder|dar)$/.test(t.v))
    const k=a.findIndex((t,l)=>l>j&&t.k==='a')
    if(j>0&&k===a.length-2)unir(red,a[0],a[k+1],f)
   }else if(a.some(t=>t.raiz===q[i].raiz)){
    const j=a.findIndex(t=>/^(?:de|desde)$/.test(t.k))
    const k=a.findLastIndex(t=>/^(?:a|hacia|hasta)$/.test(t.k))
    if(j>=0&&k>j+1&&k===a.length-2)unir(red,a[j+1],a[k+1],f,unica)
   }
  }
 }
 if(!red.size)return null
 if(bases.length)for(const opciones of red.values())for(const o of opciones)o.unica=true
 return resolver(inicios,[{red,n:cantidad(q,i),accion:q[i].t}],bases,traspaso?'¿Quién tenía el objeto al inicio?':'¿Desde dónde se inicia el recorrido?')
}

const raizAccion=t=>t.v.replace(/se$/,'').replace(/(?:ar|er|ir|a|e)$/,'')
function transformaciones(q,fs){
 const reglas=new Map(),bases=[],acciones=[],sujetos=new Set()
 for(const f of fs){
  const xs=f.xs
  if(xs[0]?.k!=='al'||!xs[1]||!f.s.includes(','))continue
  const clave=raizAccion(xs[1])
  const red=reglas.get(clave)??new Map()
  for(const a of separa(f.s.slice(f.s.indexOf(',')+1))){
   const i=a.findIndex(t=>/^(?:volver|cambiar|transformar|convertir|pasar|quedar)$/.test(t.v))
   const j=a[i-1]?.k==='se'?i-2:i-1
   if(j>=0&&i<a.length-1){
    unir(red,a[j],a.at(-1),f,true)
    if(j>0)sujetos.add(a[j-1].k)
   }
  }
  if(red.size)reglas.set(clave,red)
 }
 if(!reglas.size||sujetos.size&&!q.some(t=>sujetos.has(t.k)))return null
 const campo=q[q.findIndex(t=>t.k==='que')+1]
 const foco=campo&&/^(?:color|estado|forma|aspecto|textura|tamaño|valor)$/.test(campo.k)?campo.t:'estado'
 for(const f of fs){
  if(!hay(f.xs,/^(?:primero|luego|despues|finalmente|continuacion)$/)||f.xs[0]?.k==='al')continue
  for(const a of separa(f.s)){
   if(a.every(t=>/^(?:primero|luego|despues|finalmente|continuacion|a)$/.test(t.k)))continue
   const t=a.find(t=>reglas.has(raizAccion(t)))
   if(!t)return respuesta([f],'Orden de las transformaciones',null,'¿Qué regla se aplica en «'+a.map(t=>t.t).join(' ')+'»?')
   acciones.push({red:reglas.get(raizAccion(t)),n:1,accion:t.t})
   bases.push(f)
  }
 }
 const inicios=iniciales(fs)
 if(!acciones.length){
  if(!inicios.length)return null
  const fuentes=[...reglas.values()].map(red=>red.values().next().value[0].f)
  return respuesta([...fuentes,...inicios.map(o=>o.f)],'Orden de las transformaciones',null,'¿Qué acciones se aplicaron y en qué orden?')
 }
 if(!inicios.length)for(const red of reglas.values())bases.push(red.values().next().value[0].f)
 return resolver(inicios,acciones,bases,'¿Qué '+foco+' tenía al inicio, antes de la primera transformación?')
}

export function transicionesRelato73(pregunta,filas){
 if(typeof pregunta!=='string'||pregunta.length>360||!Array.isArray(filas)||!filas.length||filas.length>24)return null
 if(filas.some(f=>typeof f?.s!=='string'||f.s.length>520||/[¿?]/.test(f.s)))return null
 const q=leer(pregunta)
 const cautela=/^(?:no|nunca|cree|creia|piensa|imagina|quizas?|podria|dice|dijo|parece|supone|ignoro|excepto|corrijo|rectifico)$/
 if(hay(q,cautela)||!hay(q,/^(?:que|quien|donde|adonde|cual)$/))return null
 if(!hay(q,/^(?:quien|donde|adonde|destino)$/)&&!filas.some(f=>f.s.includes(':')||/^al /iu.test(f.s)))return null
 const fs=filas.map(f=>({...f,xs:leer(f.s)}))
 if(fs.some(f=>hay(f.xs,cautela)||hay(f.xs,/^(?:si|talvez|posiblemente|probablemente)$/)))return null
 const r=recorrido(q,fs)
 if(r)return r
 if(!q.some(t=>/^(?:marcar|indicar|señalar|quedar|terminar|acabar|mostrar|resultar|estar)$/.test(t.v)))return null
 return repeticion(q,fs)??transformaciones(q,fs)
}
