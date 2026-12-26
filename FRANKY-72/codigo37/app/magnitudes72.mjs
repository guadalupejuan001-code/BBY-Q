// Cálculos locales sobre magnitudes. Las unidades, los sujetos de los
// horarios y las fuentes de cada operación proceden del hilo en curso.
import {cantidad56} from './numero56.mjs'
import {participio56} from './verbos56.mjs'
import {normal59} from './indice59.mjs'

const grupo=s=>new Set(s.split(' '))
const hay=(xs,g)=>xs.some(x=>g.has(x.k))
const verbo=(xs,g)=>xs.some(x=>g.has(x.v))
const unicos=xs=>[...new Set(xs)]
const modulo=(x,n)=>(x%n+n)%n
const riesgo=grupo('no tampoco nunca ni quizas quiza si puede podria aproximadamente casi unos unas varios varias algunas algunos excepto salvo supongo creo imagina o')
const preguntaN=grupo('cuanto cuanta cuantos cuantas')
const fechas=grupo('dia semana')
const relojes=grupo('hora cuando')
const comparar=grupo('antes despues primero primera ultimo ultima temprano tarde')
const semana='lunes martes miércoles jueves viernes sábado domingo'.split(' ')
const dias=semana.map(normal59)
const relativos=new Map([['anteayer',-2],['ayer',-1],['hoy',0],['mañana',1]])
const antes=grupo('adelantar anticipar antes adelanto anterior previo previa')
const despues=grupo('retrasar atrasar demorar aplazar posponer retraso retrasaron retrasado demora atraso aplazo aplazaron aplazado siguiente posterior despues tarde')
const duracion=grupo('durar tardar necesitar demorar transcurrir esperar durante dentro pasar')
const entradas=grupo('ganar comprar adquirir juntar recibir obtener conseguir recoger traer añadir recuperar cobrar')
const salidas=grupo('perder gastar pagar entregar mandar enviar regalar dar vender usar consumir comer sacar repartir prestar retirar donar devolver')
const saldos=grupo('haber tener llevar poseer contar empezar comenzar salir llegar reunir')
const resto=grupo('resto restantes restante demas sobrante sobrantes')
const pendiente=grupo('quedar tener conservar restar sobrar llevar')
const partes=grupo('dividir compartir repartir distribuir')
const aporte=grupo('aportar pagar poner contribuir abonar tocar corresponder')
const participios=new Map()
for(const v of [...entradas,...salidas,...saldos,...partes,...aporte,...antes,...despues,...duracion,'guardar','costar']){
 const p=participio56(v)
 if(p)participios.set(normal59(p),v)
}
function compactar(xs){
 const r=[]
 for(let i=0;i<xs.length;i++){
  let x=xs[i]
  if(x.n!==null||x.k==='ciento'){
   let j=i+1
   while(j<xs.length&&j-i<8&&(xs[j].n!==null||['y','ciento'].includes(xs[j].k)))j++
   for(;j>i+1;j--){
    const n=cantidad56(xs.slice(i,j).map(z=>z.k).join(' '))
    if(n!==null){x={...x,n};i=j-1;break}
   }
  }
  if(participios.has(x.k)&&r.at(-1)?.v==='haber'){
   const aux=r.pop()
   x={...x,v:participios.get(x.k),forma:aux.forma}
  }
  r.push(x)
 }
 return r
}
function eventos(filas,leer){
 const r=[]
 for(const f of filas){
  // Se conserva el separador horario, que el tokenizador general omite.
  if(/\d,\d|[-−]\d/u.test(f.s))return null
  for(const s of f.s.replace(/(\d):(?=\d)/gu,'$1 h ').split(/[,;]/u)){
   const xs=compactar(leer(s))
   if(xs.length>=96||hay(xs,riesgo))return null
   if(xs.some(x=>x.k==='sin')){
    if(xs.some(x=>x.n!==null))return null
    continue
   }
   let inicio=0
   for(let i=0;i<=xs.length;i++){
    if(i<xs.length&&!['y','pero','luego'].includes(xs[i].k))continue
    const sig=xs[i+1]
    if(sig&&(sig.n!==null||['media','cuarto'].includes(sig.k)))continue
    if(i>inicio)r.push({f,xs:xs.slice(inicio,i)})
    inicio=i+1
   }
   if(r.length>64)return null
  }
 }
 return r
}
const signo=xs=>{
 const a=xs.some(x=>antes.has(x.k)||antes.has(x.v))
 const b=xs.some(x=>despues.has(x.k)||despues.has(x.v))
 return a===b?0:a?-1:1
}
function relativo(xs){
 const i=xs.findIndex((x,j)=>relativos.has(x.k)&&!(x.k==='mañana'&&xs[j-1]?.k==='la'))
 if(i<0)return null
 return xs[i].k==='mañana'&&xs[i-1]?.k==='pasado'?2:relativos.get(xs[i].k)
}
function calendario(es,q,prueba){
 let fecha,hoy,referencia
 const fuentes=[]
 for(const {f,xs} of es){
  const ds=xs.filter(x=>dias.includes(x.k))
  const r=relativo(xs)
  if(ds.length){
   if(ds.length>1||fecha!==undefined)return null
   fecha=dias.indexOf(ds[0].k)
   if(r!==null&&xs.some(x=>x.v==='ser'||x.k==='fue'))hoy=modulo(fecha-r,7)
   fuentes.push(f)
  }else if(hoy!==undefined&&r!==null){
   referencia=r
   fuentes.push(f)
  }else if(fecha!==undefined){
   const i=xs.findIndex(x=>fechas.has(x.raiz))
   const d=signo(xs)
   if(i<0||!d)continue
   const n=xs[i-1]?.n??(hay(xs,grupo('anterior siguiente previo posterior'))?1:null)
   if(n===null||n>100000)return null
   fecha=modulo(fecha+d*n*(xs[i].raiz==='semana'?7:1),7)
   fuentes.push(f)
  }
 }
 if(fecha===undefined)return null
 if(hoy!==undefined){
  const r=relativo(q)??referencia
  if(r===undefined)return null
  fecha=modulo(hoy+r,7)
 }else if(fuentes.length<2)return null
 return prueba(unicos(fuentes),'desplazamiento en la semana',semana[fecha],.77)
}

const fraccion=x=>x?.k==='media'?30:x?.k==='cuarto'?15:x?.n
function hora(xs,i){
 const h=xs[i].n
 if(h>23)return null
 let m=0
 const marca=xs[i+1]?.k
 if(['y','menos','h'].includes(marca)){
  const n=fraccion(xs[i+2])
  if(n==null||n>59)return null
  m=marca==='menos'?-n:n
 }
 const periodo=xs.slice(i+1)
 if(h<12&&hay(periodo,grupo('tarde noche')))m+=720
 if(h===12&&hay(periodo,grupo('noche mañana')))m-=720
 return modulo(h*60+m,1440)
}
function intervalo(xs){
 let minutos=0
 for(const [i,x] of xs.entries()){
  const h=x.raiz==='hora'||x.k==='h'
  if(!h&&x.raiz!=='minuto'&&x.k!=='min')continue
  let n=xs[i-1]?.n
  if(h&&xs[i-1]?.k==='media')n=.5
  if(h&&xs[i-2]?.k==='cuarto')n=.25
  if(n==null||n>100000)return null
  minutos+=n*(h?60:1)
  if(h&&xs[i+1]?.k==='y'&&xs[i+2]?.n==null){
   const extra=fraccion(xs[i+2])
   if(extra==null)return null
   minutos+=extra
  }
 }
 return minutos||null
}
const omitir=grupo('el la los las un una al del de a en hasta desde para mi su me lo se es son ya hoy ahora')
const comienzo=grupo('empezar comenzar iniciar salir partir abrir')
const fin=grupo('llegar acabar terminar finalizar cerrar')
function horario(es,q,prueba){
 const tiempos=[]
 const fuentes=[]
 let cambios=0
 for(const {xs,f} of es){
  const i=xs.findIndex((x,j)=>x.n!==null&&(
   ['la','las'].includes(xs[j-1]?.k)||xs[j+1]?.k==='h'&&xs[j+2]?.n!=null))
  if(i>=0){
   const t=hora(xs,i)
   if(t===null)return null
   const sujeto=xs.slice(0,i).find(x=>!omitir.has(x.k)&&!x.v&&x.n===null)
   tiempos.push({t,sujeto,xs})
   fuentes.push(f)
  }
  const n=intervalo(i<0?xs:xs.slice(i+(xs[i+1]?.k==='h'?3:1)))
  if(n===null)continue
  const d=signo(i<0?xs:xs.slice(i+1).filter((x,j,a)=>!(x.k==='tarde'&&a[j-1]?.k==='la')))
  const dur=verbo(xs,duracion)||hay(xs,duracion)
  if(!d&&!dur)continue
  const candidatas=tiempos.length===1?tiempos:tiempos.filter(t=>xs.some(x=>x.k===t.sujeto?.k))
  if(candidatas.length!==1)return null
  const a=candidatas[0]
  const inversa=verbo(a.xs,fin)&&verbo(q,comienzo)
  if(!d&&(verbo(a.xs,comienzo)&&verbo(q,comienzo)||verbo(a.xs,fin)&&verbo(q,fin)))return null
  a.t+=n*(d||(inversa?-1:1))
  cambios++
  fuentes.push(f)
 }
 if(!tiempos.length)return null
 if(hay(q,preguntaN)&&tiempos.length===2&&hay(q,grupo('minutos tiempo horas'))){
  const delta=modulo(tiempos[1].t-tiempos[0].t,1440)
  if(hay(q,grupo('horas'))&&delta%60)return null
  return prueba(unicos(fuentes),'intervalo entre horas',hay(q,grupo('horas'))?delta/60:delta,.72)
 }
 if(tiempos.length>1&&hay(q,comparar)&&hay(q,grupo('cual quien'))){
  if(new Set(tiempos.map(t=>t.sujeto?.k)).size!==tiempos.length||tiempos.some(t=>!t.sujeto))return null
  const sentido=hay(q,grupo('despues ultimo ultima tarde'))?-1:1
  tiempos.sort((a,b)=>(a.t-b.t)*sentido)
  if(tiempos[0].t===tiempos[1].t)return null
  return prueba(unicos(fuentes),'comparación de horarios',tiempos[0].sujeto.t,.72)
 }
 if(!cambios||!hay(q,relojes)||hay(q,preguntaN))return null
 const candidatos=tiempos.length===1?tiempos:tiempos.filter(t=>q.some(x=>x.k===t.sujeto?.k))
 if(candidatos.length!==1)return null
 const t=modulo(candidatos[0].t,1440)
 return prueba(unicos(fuentes),'desplazamiento en minutos',Math.floor(t/60)+':'+String(t%60).padStart(2,'0'),.74)
}

const monedas=grupo('euro peso dolar libra sol yen franco real')
const efectivo=grupo('efectivo metalico billete billetes moneda monedas')
const otrosMedios=grupo('tarjeta transferencia credito debito')
const separar=grupo('en por con para al de a del entre mas menos cada')
const igualar=grupo('igual iguales equitativamente equitativas equitativos mismo misma')
const residuo=grupo('sobran sobra sobraron sobrantes resto sueltas sueltos')
function numeros(xs){
 return xs.flatMap((x,i)=>{
  if(x.n===null)return []
  const u=xs[i+1]
  const unidad=u&&!u.v&&!separar.has(u.k)&&u.n===null?u.raiz:null
  return [{n:x.n,i,unidad,prev:xs[i-1]}]
 })
}
function repartir(es,q,prueba){
 let total,divisor,lote
 const fuentes=[]
 let iguales=false
 for(const {f,xs} of es){
  const ns=numeros(xs)
  const cada=ns.find(x=>x.prev?.k==='cada')
  if(cada&&cada.unidad&&cada.n>1){
   if(lote)return null
   lote=cada
   fuentes.push(f)
   continue
  }
  if(hay(xs,igualar)&&(verbo(xs,aporte)||verbo(xs,partes)||hay(xs,grupo('partes todos todas')))){
   iguales=true
   fuentes.push(f)
  }
  for(const a of ns){
   if(a.prev?.v==='ser'&&a.prev.forma?.numero==='plural'&&!monedas.has(a.unidad)||a.prev?.k==='entre'){
    if(divisor!==undefined)return null
    divisor=a.n
   }else if(a.unidad&&(monedas.has(a.unidad)||verbo(xs,partes)||verbo(xs,saldos)||verbo(xs,entradas))){
    if(total)return null
    total=a
   }else continue
   fuentes.push(f)
  }
 }
 if(!total)return null
 const preguntaResto=hay(q,residuo)||verbo(q,grupo('devolver sobrar'))
 if(lote&&lote.unidad===total.unidad&&q.some(x=>x.raiz===lote.unidad)&&preguntaResto&&
    es.some(({xs})=>verbo(xs,grupo('repartir cambiar canjear agrupar distribuir dividir')))){
  return prueba(unicos(fuentes),'residuo de grupos completos',total.n%lote.n,.72)
 }
 if(!iguales||!divisor||lote||hay(q,grupo('total todos todas juntos juntas')))return null
 if(q[0]?.k==='cuantos'||q[0]?.k==='cuantas'){
  if(!q.some(x=>x.raiz===total.unidad))return null
 }
 if(preguntaResto)return prueba(unicos(fuentes),'residuo del reparto',total.n%divisor,.74)
 if(total.n%divisor||!verbo(q,aporte)&&!hay(q,grupo('cada persona parte')))return null
 if(q.some(x=>x.forma?.numero==='plural'&&aporte.has(x.v)))return null
 return prueba(unicos(fuentes),'reparto en partes iguales',total.n/divisor,.76)
}

function balance(es,q,prueba){
 const fondos=hay(q,grupo('efectivo metalico'))
 const fuentes=[]
 let saldo,unidad,guardado=false
 for(const {f,xs} of es){
  if(hay(xs,resto)&&xs.some(x=>x.v&&x.forma?.persona===1&&q.some(y=>y.v===x.v))){
   guardado=true
   fuentes.push(f)
   continue
  }
  const j=xs.findIndex(x=>entradas.has(x.v)||salidas.has(x.v)||saldos.has(x.v))
  if(j<0)continue
  const a=xs[j],cant=numeros(xs).filter(x=>x.i>j)
  const ns=cant.filter(x=>!fondos||!['billete','moneda'].includes(x.unidad)||cant.length===1)
  if(ns.length!==1||a.forma?.persona!==1||a.forma.numero!=='singular')return null
  const {n,unidad:u}=ns[0]
  if(saldo===undefined){
   if(!u||salidas.has(a.v)||fondos&&!monedas.has(u)||hay(xs,otrosMedios))return null
   if(hay(q,grupo('dinero'))&&!monedas.has(u))return null
   if(!fondos&&!q.some(x=>x.raiz===u)&&!hay(q,grupo('me yo dinero')))return null
   const piezas=cant.filter(x=>x.unidad==='billete'||x.unidad==='moneda')
   if(piezas.length>1)return null
   saldo=n*(piezas[0]?.n??1)
   unidad=u
  }else{
   if(u&&u!==unidad)return null
   if(!salidas.has(a.v)&&!entradas.has(a.v))return null
   if(monedas.has(unidad)&&a.v==='comprar')return null
   if(!hay(xs,otrosMedios))saldo+=n*(salidas.has(a.v)?-1:1)
   else if(!fondos||hay(xs,efectivo))return null
  }
  if(saldo<0||!Number.isSafeInteger(saldo))return null
  fuentes.push(f)
 }
 if(fuentes.length<2||!guardado&&!verbo(q,pendiente)&&!hay(q,residuo))return null
 if(!q.some(x=>x.forma?.persona===1||x.k==='me'||x.k==='yo'))return null
 if(!unidad)return null
 const k=q.findIndex(x=>preguntaN.has(x.k)),u=q[k+1]
 if(u&&!u.v&&!['me','dinero','yo'].includes(u.k)&&!efectivo.has(u.k)&&u.raiz!==unidad)return null
 return prueba(unicos(fuentes),fondos?'saldo en efectivo':'saldo de '+unidad,saldo,.72)
}
export function magnitudes72(filas,q,{leer,prueba}){
 if(!filas.length||filas.length>24||hay(q,riesgo))return null
 const cuenta=hay(q,preguntaN)
 if(!cuenta&&!hay(q,fechas)&&!hay(q,relojes)&&!hay(q,comparar))return null
 const es=eventos(filas,leer)
 if(!es)return null
 // Un nombre nuevo en la consulta impide extender la cuenta o el horario
 // de una entidad conocida a otra que no aparece en ninguna premisa.
 if(q.some((x,i)=>i>0&&/^\p{Lu}/u.test(x.t)&&!x.v&&x.n===null&&
    !es.some(e=>e.xs.some(y=>y.k===x.k))))return null
 if(!cuenta&&hay(q,fechas))return calendario(es,q,prueba)
 if(hay(q,relojes)||hay(q,comparar)||hay(q,grupo('tiempo minutos horas')))return horario(es,q,prueba)
 if(!cuenta)return null
 return repartir(es,q,prueba)??balance(es,q,prueba)
}
