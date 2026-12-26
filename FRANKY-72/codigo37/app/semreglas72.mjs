// Intérpretes de relaciones entre hechos. Se comparte la misma evidencia de
// la historia para las preguntas temporales, lógicas y contrafactuales.
import {grupo,pos,hay,igual,numero,articulo,sinInicio,ordinales,causa,negacion,posesion,copula,propiedad} from './semlexico72.mjs'
import {resultado,falta,binario,ambiguo} from './semrespuesta72.mjs'

const salir=grupo('sale saldra salio parte partira arranca despega cierra empieza inicia comienza vence llega abre')
const demora=grupo('tarda tardo tardara demora dura durara necesita requiere')
const unidad=grupo('minutos minuto min horas hora h')
const llegar=grupo('alcanzo alcanzara alcanza alcanzaremos llego llegara llegamos llegaria llegariamos llegare llegaran tiempo tarde puntual perderia pierdo')
const necesario=grupo('requiere exige necesita exigen requieren necesitan necesito obligatorio indispensable necesario necesaria requisito')
const suficiente=grupo('basta bastan suficiente alcanza')
const acceso=grupo('puede pueden podria podra permitido permite')
const valorHora=x=>x==='media'?30:x==='cuarto'?15:numero([x])[0]
function reloj(xs){
 const [hora,i]=numero(xs)
 if(hora===null||hora>23)return null
 if(![':', 'y','menos'].includes(xs[i]))return hora*60
 const min=valorHora(xs[i+1])
 if(min===null||min>=60)return null
 return (hora*60+(xs[i]==='menos'?-min:min)+1440)%1440
}
function minutos(xs){
 const [n,j]=numero(xs)
 if(n===null||n>100000||!unidad.has(xs[j]))return null
 if(xs[j][0]!=='h')return n
 return n*60+(xs[j+1]==='y'?valorHora(xs[j+2])??0:0)
}
function temporal(c){
 const {xs,h,frase,escribir}=c
 if(hay(xs,negacion))return null
 const a=xs.findIndex((x,i)=>['la','las'].includes(x)&&['a','es','son','desde','hasta'].includes(xs[i-1]))
 if(a>0){
  const n=reloj(xs.slice(a+1))
  if(n==null)return null
  const i=pos(xs,salir)
  if(i>0&&i<a){
   const evento=frase(xs.slice(0,i))
   if(!evento)return null
   h.meta=evento
   return escribir(evento,'hora',String(n))
  }
  if(a===1||a===2&&xs[0]==='ahora')return escribir('ahora','hora',String(n))
 }
 const i=pos(xs,demora)
 if(i>0&&i<=4&&!hay(xs,grupo('y del para recorrido camino trayecto'))){
  const n=minutos(xs.slice(i+1)),evento=frase(xs.slice(0,i))
  if(n!==null&&evento){
   h.reloj=evento
   return escribir(evento,'duracion',String(n))
  }
 }
 return null
}
function plazo(c){
 const {xs,h,consulta,aristas}=c
 if(!hay(xs,llegar)||!hay(xs,salir)&&!h.meta&&!h.reloj)return null
 const elegir=(r,ultimo)=>{
  const datos=aristas('' ,Infinity,r).filter(f=>f.sujeto!=='ahora')
  const mencionados=datos.filter(x=>xs.includes(x.sujeto.toLowerCase()))
  const opciones=mencionados.length?mencionados:datos
  if(opciones.length>1)return ambiguo(opciones,'¿A cuál de los eventos te refieres?')
  const nombre=opciones[0]?.sujeto||ultimo
  return nombre?consulta(nombre,r):null
 }
 const datos=[consulta('ahora','hora'),elegir('hora',h.meta),elegir('duracion',h.reloj)]
 const pendientes=['¿Qué hora es ahora?','¿Cuál es la hora límite?','¿Cuánto dura el trayecto?']
 const problema=datos.findIndex(x=>x?.estado!=='conocido'||!Number.isFinite(+x.valor))
 if(problema>=0)return datos[problema]?.estado==='contradiccion'||datos[problema]?.estado==='ambiguo'?datos[problema]:falta(pendientes[problema])
 const [ahora,limite,duracion]=datos.map(x=>+x.valor),margen=limite-ahora-duracion
 const texto=(margen<0?'Llegarías tarde por '+(-margen):'Quedan '+margen)+' minutos si sales ahora y el límite es el mismo día.'
 return binario(margen>=0,texto,datos.flatMap(x=>x.evidencia))
}

const topologias=grupo('serie paralelo')
const cerrado=grupo('cerrado cerrada cerrados cerradas conduce conducira funciona circula pasara pasa encendera enciende fluye')
function puerta(c){
 const {xs,h,escribir,frase}=c
 const i=pos(xs,topologias)
 if(i>=2&&xs[i-1]==='en'&&!hay(xs,negacion)){
  const inicio=sinInicio(xs.slice(0,i-1),grupo('hay tengo tenemos son'))
  const [n,j]=numero(inicio)
  if(n===null||n<1||n>32)return null
  const sujeto=frase(inicio.slice(j))
  if(!sujeto)return null
  h.circulo=sujeto
  escribir(sujeto,'cantidad',String(n))
  return escribir(sujeto,'modo',xs[i])
 }
 if(!h.circulo)return null
 const indice=xs.find(x=>ordinales.includes(x)||['otro','otra','ultimo','ultima'].includes(x))
 if(!indice)return null
 const n=Number(c.consulta(h.circulo,'cantidad').valor)
 const k=ordinales.includes(indice)?ordinales.indexOf(indice):indice.startsWith('otr')&&n!==2?-1:n-1
 const estado=propiedad([xs.at(-1)])[1]
 if(!['abierto','cerrado'].includes(estado)||k<0||k>=n)return null
 const conduce=(estado==='cerrado')!==hay(xs,negacion)
 return escribir(h.circulo+' '+k,'estado circuito',conduce?'cerrado':'abierto')
}
function evaluarPuerta(c){
 const {xs,h,consulta}=c
 if(!hay(xs,cerrado)||hay(xs,negacion))return null
 if(!h.circulo){
  if(hay(xs,grupo('corriente circuito electricidad'))&&hay(xs,grupo('camino ruta circula pasa')))return falta('¿Cómo están conectados los componentes y cuáles conducen?')
  return null
 }
 const n=consulta(h.circulo,'cantidad'),modo=consulta(h.circulo,'modo')
 if(n.estado!=='conocido'||modo.estado!=='conocido'||!Number.isInteger(+n.valor)||+n.valor>32||+n.valor<1)return falta('¿Cuál es la configuración?')
 const estados=Array.from({length:+n.valor},(_,i)=>consulta(h.circulo+' '+i,'estado circuito'))
 const serie=modo.valor==='serie',decide=estados.find(x=>x.valor===(serie?'abierto':'cerrado'))
 const e=[...n.evidencia,...modo.evidencia,...(decide?[decide]:estados).flatMap(x=>x.evidencia)]
 if(decide)return binario(!serie,'En '+modo.valor+' basta un componente '+decide.valor+' para decidirlo.',e)
 const conflicto=estados.find(x=>x.estado==='contradiccion')
 if(conflicto)return conflicto
 if(estados.some(x=>x.estado!=='conocido'))return falta('¿Cuál es el estado de los componentes restantes?',e)
 return binario(serie,'En '+modo.valor+' todos los componentes están '+(serie?'cerrados.':'abiertos.'),e)
}

function condicion(c){
 const {xs,h,escribir,frase}=c
 if(xs[0]!=='para'||hay(xs,negacion))return null
 const nec=pos(xs,necesario),suf=pos(xs,suficiente)
 const i=Math.max(nec,suf)
 if(i<2||i>6||xs.slice(1,i).some(x=>numero([x])[0]!==null))return null
 const accion=frase(xs.slice(1,i).filter(x=>!['se','es',','].includes(x)))
 const objeto=frase(sinInicio(xs.slice(i+1),grupo('con que tener usar llevar')))
 if(!accion||!objeto||hay(xs,grupo('o y')))return null
 h.accion=accion;h.requisito=objeto
 return escribir(accion,nec!==-1?'necesita':'basta',objeto)
}
function cumple(c){
 const {xs,h,consulta,frase,aristas}=c
 const i=pos(xs,acceso)
 if(i<0||hay(xs,negacion))return null
 const reglas=aristas().filter(x=>x.positivo&&['necesita','basta'].includes(x.relacion)&&xs.includes(x.sujeto.toLowerCase()))
 if(!reglas.length){
  if(i===0&&xs.length===3&&xs[1].endsWith('r')&&!articulo.has(xs[2]))return falta('¿Qué requisitos se aplican y cuáles cumple '+frase(xs.slice(2))+'?')
  return null
 }
 const sujeto=i>0?frase(xs.slice(0,i)):frase(xs.slice(i+1).filter(x=>!igual(x,reglas[0].sujeto)))||h.persona
 if(!sujeto)return falta('¿Quién quiere '+reglas[0].sujeto+'?')
 const pruebas=reglas.map(f=>({f,d:consulta(sujeto,'tiene',f.objeto)}))
 const veto=pruebas.find(({f,d})=>f.relacion==='necesita'&&d.valor===false)
 const pase=pruebas.find(({f,d})=>f.relacion==='basta'&&d.valor===true)
 const e=pruebas.flatMap(({f,d})=>[f,...d.evidencia])
 const disputa=pruebas.find(({d})=>d.estado==='contradiccion')
 if(disputa)return disputa.d
 if(veto&&pase)return resultado('contradiccion',null,'Hay reglas incompatibles para '+sujeto+'.',e)
 if(veto)return binario(false,'A '+sujeto+' le falta '+veto.f.objeto+', un requisito necesario.',e)
 if(pase)return binario(true,sujeto+' tiene '+pase.f.objeto+', una condición suficiente.',e)
 const p=pruebas.find(({d})=>d.valor===null)
 return falta(p?'¿Tiene '+sujeto+' '+p.f.objeto+'?':'¿Qué otras condiciones son necesarias o suficientes?',e)
}
function recurso(c){
 const {xs,h,escribir,frase}=c
 const i=pos(xs,posesion)
 if(i<1||i>4||['que','para'].includes(xs[0])||hay(xs,grupo('y o')))return null
 const persona=frase(xs.slice(0,i).filter(x=>!negacion.has(x)))
 const obj=sinInicio(xs.slice(i+1),grupo('ninguno ninguna ningun de'))
 const [n,j]=numero(obj)
 const k=obj.indexOf('de',j+1)
 const dueno=k>0&&k===obj.length-2&&/^\p{Lu}/u.test(c.nombre(obj[k+1]))?c.nombre(obj[k+1]):''
 const objeto=frase(obj.slice(j,dueno?k:undefined))||h.requisito
 if(!persona||!objeto||obj.length>5)return null
 h.persona=persona
 const tiene=!hay(xs,negacion)&&xs[i]!=='carece'&&n!==0
 if(dueno&&tiene)escribir(objeto,'titular',dueno,{fuente:'posesivo'})
 return escribir(persona,'tiene',objeto,{positivo:tiene})
}

const evento=xs=>sinInicio(xs,grupo('si hay hubiera habria ocurriese ocurre ocurriera ocurriria sucediera sucederia se activa activara activo dado que entonces el la un una no sin')).join(' ')
function enlace(c){
 const {xs,frase,escribir}=c
 const i=pos(xs,causa)
 if(i>0&&i<xs.length-1&&!(xs[0]==='para'||xs[0]==='si'||xs[0]==='como')){
  const a=frase(xs.slice(0,i).filter(x=>!negacion.has(x)))
  const b=frase(sinInicio(xs.slice(i+1),grupo('a que')))
  if(a&&b&&xs.length<=10)return escribir(a,necesario.has(xs[i])?'necesita':xs[i]==='implica'?'implica':'causa',b,{positivo:!hay(xs,negacion)})
 }
 const j=xs.includes('entonces')?xs.indexOf('entonces'):xs.indexOf(',')
 if(xs[0]==='si'&&j>1&&j<xs.length-1&&!hay(xs,negacion)){
  const a=evento(xs.slice(1,j).filter(x=>x!==',')),b=evento(xs.slice(j+1))
  if(a&&b)return escribir(a,'implica',b)
 }
 return null
}
function prediccion(c){
 const {xs,aristas,predecir}=c
 const causas=aristas().filter(x=>x.positivo&&['causa','implica'].includes(x.relacion))
 if(!causas.length)return null
 const i=xs.indexOf('si')
 let a,b
 if(i===0){
  const j=xs.indexOf(',')
  if(j<2)return null
  a=xs.slice(1,j);b=xs.slice(j+1)
 }else if(i>0){
  a=xs.slice(i+1);b=xs.slice(0,i).filter(x=>x!==',')
 }else return null
 const k=evento(a),meta=evento(b)
 if(!k||!meta||hay(b,negacion))return null
 const op=hay(a,negacion)?{ausentes:[k]}:{presentes:[k]}
 return predecir(meta,op)
}
export function registroRegla(c){
 return temporal(c)??puerta(c)??condicion(c)??enlace(c)??recurso(c)
}
export function preguntaRegla(c){
 return plazo(c)??evaluarPuerta(c)??cumple(c)??prediccion(c)
}
