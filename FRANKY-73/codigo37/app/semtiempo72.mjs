// Las horas son minutos desde medianoche. Una duración puede enlazarse
// con un evento explícito o con el único trayecto activo en el discurso.
import {grupo,hay,pos,igual,verbo,numero,copula,articulo,mental,negacion} from './semlexico72.mjs'
import {resultado,ambiguo} from './semrespuesta72.mjs'
import {expresar,sinDato} from './semconsulta72.mjs'
import {normal59} from './indice59.mjs'

const inicios=grupo('salir partir arrancar despegar zarpar empezar iniciar comenzar abrir entrar embarcar')
const fines=grupo('llegar terminar acabar finalizar cerrar vencer aterrizar')
const durativos=grupo('durar tardar demorar necesitar requerir')
const unidad=grupo('hora horas h minuto minutos min')
const trayectos=grupo('trayecto viaje recorrido camino ruta desplazamiento funcion sesion')
const semana='lunes martes miércoles jueves viernes sábado domingo'.split(' ')
const dias=semana.map(normal59)
const relativas=new Map([['anteayer',-2],['ayer',-1],['hoy',0],['mañana',1]])
const marcas=grupo('a desde hasta sobre')
const ignorar=new Set([...mental,...negacion,...grupo('si mientras aunque segun que quizas o cada')])
const aceptable=x=>x&&x.length<100
const mostrar=n=>Math.floor(n/60)+':'+String(n%60).padStart(2,'0')
const minutos=x=>x[0]==='media'?30:x[0]==='cuarto'?15:numero(x)[0]
function reloj(xs){
 let [hora,i]=numero(xs)
 if(hora===null||hora>23)return null
 let min=0
 if([':', 'y','menos'].includes(xs[i])){
  min=minutos(xs.slice(i+1))
  if(min===null||min>=60)return null
  if(xs[i]==='menos')min=-min
 }
 if(hora<=12){
  if(hay(xs,grupo('tarde noche'))&&hora!==12)hora+=12
  if(hora===12&&hay(xs,grupo('mañana madrugada noche')))hora=0
 }
 return (hora*60+min+1440)%1440
}
function duracion(xs){
 if(xs[0]==='media'&&xs[1]==='hora')return 30
 let [n,i]=numero(xs)
 if(n===null||n>100000||!unidad.has(xs[i]))return null
 if(xs[i][0]!=='h')return n
 const extra=xs[i+1]==='y'?minutos(xs.slice(i+2)):0
 return extra===null||extra>=60?null:n*60+extra
}
function momento(xs){
 const i=xs.findIndex(x=>relativas.has(x))
 if(i<0)return null
 return xs[i]==='mañana'&&xs[i-1]==='pasado'?2:relativas.get(xs[i])
}
function rastro(c,s,r){
 return c.hechos.filter(f=>!f.perspectiva&&f.relacion===r&&igual(f.sujeto,s))
}
// Una actualización abreviada conserva los complementos de la cita previa
// si hay una sola expansión. Un nombre nuevo no sustituye al más parecido.
function evento(c,s){
 const n=normal59(s)
 const posibles=c.aristas('',Infinity,'dia').filter(f=>normal59(f.sujeto).startsWith(n+' '))
 const grupos=new Set(posibles.map(f=>f.sujeto))
 if(!c.filas(s,'dia').length&&grupos.size===1)return [...grupos][0]
 return s
}
function fecha(c,xs,d){
 const hoy=momento(c.original)
 if(hoy!==null&&xs.every(x=>copula.has(x)||articulo.has(x)||dias.includes(x)||relativas.has(x)||x==='pasado')){
  return c.escribir('hoy','semana',semana[(d-hoy+7)%7],{fuente:c.original.map(c.nombre).join(' ').slice(0,220)})
 }
 const k=xs.indexOf(dias[d]),i=pos(xs,copula)
 let s
 if(i>0&&i<k&&k===xs.length-1&&!xs.includes(','))s=c.frase(xs.slice(0,i))
 else if(xs.includes('ir')||xs.some(x=>verbo(x,c.nombre)?.lema==='ir')){
  const j=pos(xs,grupo('al a hacia'))
  if(j>=0&&j<k-1)s=c.frase(xs.slice(j+1,xs[k-1]==='el'?k-1:k))
 }else if(c.h.meta&&hay(xs,grupo('hueco adelantan adelantaron posponen pospusieron aplazan aplazaron pasan pasaron cambiaron reprogramaron'))){
  s=c.h.meta
 }
 if(!aceptable(s))return
 const e=evento(c,s)
 c.h.meta=c.h.sujeto=e
 return c.escribir(e,'dia',semana[d],{fuente:s,tiempo:c.tiempo+(xs.includes('hueco')?1:0)})
}

export function registrarTiempo(c){
 const {xs,escribir,frase,h}=c
 if(hay(xs,ignorar)||xs.length>28)return
 const d=xs.find(x=>dias.includes(x))
 if(d)return fecha(c,xs,dias.indexOf(d))
 const a=xs.findIndex((x,i)=>['la','las'].includes(x)&&(marcas.has(xs[i-1])||['es','son'].includes(xs[i-1])))
 if(a>0){
  const n=reloj(xs.slice(a+1))
  if(n===null)return
  if(a===1&&['es','son'].includes(xs[0]))return escribir('ahora','hora',String(n))
  const i=xs.findIndex(x=>inicios.has(verbo(x,c.nombre)?.lema)||fines.has(verbo(x,c.nombre)?.lema))
  if(i<0)return
  const v=verbo(xs[i],c.nombre)
  const s=i<a?(i?frase(xs.slice(0,i)):v.lema):frase(xs.slice(i+1))||v.lema
  if(!aceptable(s))return
  const r=fines.has(v.lema)?'hora fin':'hora'
  if(r==='hora')h.meta=s
  return escribir(s,r,String(n),{fuente:v.lema})
 }
 const i=xs.findIndex(x=>durativos.has(verbo(x,c.nombre)?.lema))
 if(i<0||i>7)return
 const n=duracion(xs.slice(i+1).map(x=>normal59(c.nombre(x))))
 let s=frase(xs.slice(0,i))||h.meta
 if(n===null||!aceptable(s))return
 if(trayectos.has(normal59(s))&&h.meta&&c.filas(h.meta,'hora').length){
  const eventos=new Set(c.aristas('',Infinity,'hora').filter(f=>f.positivo&&f.sujeto!=='ahora').map(f=>normal59(f.sujeto)))
  if(eventos.size===1)s=h.meta
 }
 h.reloj=s
 return escribir(s,'duracion',String(n),{fuente:frase(xs.slice(0,i))||s})
}

function respuesta(c,v,e,forma=String(v)){
 return expresar(c,resultado('conocido',v,'',e,.85),forma)
}
function agenda(c){
 const {xs,consulta}=c
 const m=momento(xs)
 if(m!==null&&c.filas('hoy','semana').length){
  const base=consulta('hoy','semana')
  if(base.estado!=='conocido')return base
  const i=semana.indexOf(base.valor)
  if(i!==-1)return respuesta(c,semana[(i+m+7)%7],base.evidencia)
 }
 const e=c.aristas('',Infinity,'dia')
 if(!e.length)return
 const palabras=xs.map(x=>normal59(c.nombre(x)))
 const con=palabras.indexOf('con')
 if(con>=0&&palabras[con+1]&&!e.some(f=>normal59(f.sujeto).split(' ').includes(palabras[con+1])))return sinDato(c)
 const puntaje=f=>normal59(f.sujeto).split(' ').filter(x=>!articulo.has(x)&&!['con','para','de','del'].includes(x)&&palabras.includes(x)).length
 const max=Math.max(...e.map(puntaje))
 if(!max)return
 const candidatos=e.filter(f=>puntaje(f)===max)
 if(new Set(candidatos.map(f=>normal59(f.sujeto))).size!==1)return ambiguo(candidatos,'¿De qué evento se trata?')
 const s=candidatos[0].sujeto,historia=rastro(c,s,'dia')
 const tiempos=[...new Set(historia.map(f=>f.tiempo))].sort((a,b)=>b-a)
 const antes=hay(xs,grupo('antes originalmente principio inicialmente'))
 if(antes&&tiempos.length<2)return sinDato(c)
 const r=consulta(s,'dia',null,{tiempo:tiempos[antes?1:0]})
 if(r.estado!=='conocido')return r
 return respuesta(c,r.valor,historia)
}
function horas(c){
 const {xs,aristas,consulta}=c
 const fin=xs.some(x=>fines.has(verbo(x,c.nombre)?.lema))
 const i=xs.findIndex(x=>fines.has(verbo(x,c.nombre)?.lema)||inicios.has(verbo(x,c.nombre)?.lema))
 if(i<0)return
 const s=c.frase(xs.slice(i+1))
 const filas=aristas('',Infinity,'hora').filter(f=>f.sujeto!=='ahora')
 const finales=aristas('',Infinity,'hora fin')
 const nombres=new Set([...filas,...finales].map(f=>f.sujeto))
 if(!nombres.size)return
 if(!s&&nombres.size>1)return ambiguo([...filas,...finales],'¿De qué evento se trata?')
 const evento=s||[...nombres][0]
 const dato=consulta(evento,fin?'hora fin':'hora')
 if(dato.estado==='conocido')return Number.isSafeInteger(+dato.valor)?respuesta(c,dato.valor,dato.evidencia,mostrar(+dato.valor)):sinDato(c,dato.evidencia)
 if(!fin||dato.estado!=='desconocido')return expresar(c,dato)
 const inicio=consulta(evento,'hora'),dur=consulta(evento,'duracion')
 for(const x of [inicio,dur])if(x.estado!=='conocido')return expresar(c,x)
 const n=+inicio.valor+Number(dur.valor)
 if(!Number.isSafeInteger(n)||n<0)return sinDato(c)
 return respuesta(c,String(n%1440),[...inicio.evidencia,...dur.evidencia],mostrar(n%1440)+(n>=1440?' (+'+Math.floor(n/1440)+' d)':''))
}
export function preguntarTiempo(c){
 const {xs,aristas}=c
 if(hay(xs,mental)||xs.includes('segun')||xs.includes('si')||hay(xs,negacion))return
 if(xs.includes('dia')||xs.includes('cuando')||xs.includes('semana')){
  const r=agenda(c)
  if(r)return r
 }
 if(xs.includes('hora')||xs.includes('cuando'))return horas(c)
 if(xs.includes('cuanto')&&xs.some(x=>verbo(x,c.nombre)?.lema==='esperar')){
  const e=aristas('',Infinity,'hora').filter(f=>f.positivo&&f.sujeto!=='ahora')
  if(e.length!==2||igual(e[0].sujeto,e[1].sujeto))return
  let n=+e[1].objeto-Number(e[0].objeto)
  if(n<0&&n>=-720&&+e[0].objeto>=720&&+e[1].objeto<720)n+=720
  if(Number.isSafeInteger(n)&&n>=0)return respuesta(c,String(n),e,n+(n===1?' minuto':' minutos'))
 }
}
