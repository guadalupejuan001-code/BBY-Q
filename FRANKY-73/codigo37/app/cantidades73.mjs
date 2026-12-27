// Una medida conserva su posición, su unidad y la fila que la presentó.
// Los papeles (capacidad, consumo, tarifa, etc.) dependen de la relación.
import {cantidad56,sustantivo56} from './numero56.mjs'
import {grupo} from './semlexico72.mjs'
import {emitir,falta,unicos} from './creenciasBase73.mjs'

const tiene=(xs,g)=>xs.some(x=>g.has(x.k)||g.has(x.raiz)||g.has(x.v))
const cuantia=grupo('cuanto cuanta cuantos cuantas cantidad')
const inespecifico=grupo('algunos algunas varias varios unos unas muchos muchas pocos pocas bastantes')
const nexo=grupo('a al el la unos unas los las de del entre desde en tras para por si cada y e con sin antes despues menos mas ahora ya que me le les nos lo se son somos seremos')
const riesgo=grupo('quizas quiza casi aproximadamente alrededor supongo creo segun excepto salvo tampoco ni nunca podria parece imagina rectifico corrijo correccion equivoque o')
const nominal=x=>x&&x.n===null&&!x.indef&&!x.forma&&!nexo.has(x.k)&&!cuantia.has(x.k)
const pregunta=q=>q[q.findIndex(x=>cuantia.has(x.k))+1]
const dato=(es,n,metodo,u='')=>{
 if(!Number.isSafeInteger(n)||n<0)return null
 const nombre=u&&sustantivo56(u.t)
 const unidad=nombre?(n===1?nombre.singular:nombre.plural):u?.t
 return emitir('conocido',n,n+(unidad?' '+unidad:'')+'.',es,metodo,true)
}
const pedir=(es,p)=>falta(es,p,true)
const escala=new Map([['doble',2],['triple',3],['cuadruple',4],['quintuple',5],['mitad',.5]])
function compactar(xs){
 const r=[]
 for(let i=0;i<xs.length;i++){
  let x=xs[i]
  if(x.n!==null||x.k==='ciento'){
   let j=i+1
   while(j<xs.length&&j-i<9&&(xs[j].n!==null||['y','ciento'].includes(xs[j].k)))j++
   for(;j>i+1;j--){
    const n=cantidad56(xs.slice(i,j).map(t=>t.k).join(' '))
    if(n!==null){x={...x,n};i=j-1;break}
   }
  }else if(inespecifico.has(x.k)){
   x={...x,indef:true}
   if(cuantia.has(xs[i+1]?.k))i++
  }
  if(xs[i+1]?.raiz==='docena'&&xs[i+2]?.k==='de'&&(x.n!==null||x.k==='media')){
   x={...x,n:12*(x.n??.5)}
   i+=2
  }
  r.push(x)
 }
 return r
}
function observaciones(filas,leer){
 const es=[]
 for(const f of filas){
  if(f.s.length>1200||/\d[.,/]\d|[-−+]\s*\d|%/u.test(f.s))return null
  const ts=leer(f.s.replace(/(\d):(?=\d)/gu,'$1 h '))
  if(ts.length>=96||tiene(ts,riesgo)||ts.some(t=>t.k==='si'||t.t.length>64))return null
  const xs=compactar(ts),ns=[]
  for(let i=0;i<xs.length;i++){
   const x=xs[i]
   if(x.n===null&&!x.indef||xs[i-1]?.k==='cada'&&x.n===1)continue
   if(x.n!==null&&!Number.isSafeInteger(x.n))return null
   const u=nominal(xs[i+1])?xs[i+1]:null
   ns.push({n:x.n,u,i,pre:xs[i-1]?.k})
  }
  if(xs.some(t=>t.k==='no')){
   if(ns.length||!tiene(xs,grupo('sobre sobrar sobrante')))return null
   continue
  }
  if(xs.some((x,i)=>x.k==='sin'&&!['pausa','descanso','interrupcion','descuento','recargo'].includes(xs[i+1]?.raiz)))return null
  es.push({f,xs,ns})
 }
 return es
}

const longitud=grupo('metro centimetro kilometro decimetro milimetro pie yarda m cm mm km')
const ejes=[grupo('largo longitud base'),grupo('ancho anchura alto altura fondo perpendicular')]
function superficie(es,q){
 const formas=es.filter(e=>tiene(e.xs,grupo('rectangulo rectangular')))
 if(formas.length!==1)return null
 const ente=q.find((x,i)=>nominal(x)&&['del','la','el','mi'].includes(q[i-1]?.k)&&!['area','superficie'].includes(x.k))
 if(ente&&!es.some(e=>e.xs.some(x=>x.raiz===ente.raiz)))return null
 const lados=[]
 for(const e of es){
  const {xs,ns}=e
  let anterior=-1
  for(const [j,a] of ns.entries()){
   if(a.u&&!longitud.has(a.u.raiz))continue
   const hasta=ns[j+1]?.i??xs.length
   const nexo=xs.findIndex((x,i)=>i>a.i&&i<hasta&&['y','por'].includes(x.k))
   const tramo=xs.slice(anterior+1,nexo<0?hasta:nexo)
   anterior=nexo<0?a.i:nexo
   const eje=ejes.findIndex(g=>tiene(tramo,g))
   if(!a.u&&eje<0&&ns.length!==2)continue
   if(tiene(tramo,grupo('cuadrado perimetro diagonal')))return null
   lados.push({...a,e,eje})
  }
 }
 if(!lados.length||lados.length>2||lados.length===2&&lados[0].eje>=0&&lados[1].eje===lados[0].eje)return null
 const unidades=unicos(lados.map(a=>a.u?.raiz).filter(Boolean))
 if(unidades.length!==1||q.some(t=>longitud.has(t.raiz)&&t.raiz!==unidades[0]))return null
 const usadas=[...formas,...lados.map(a=>a.e)]
 const conocidos=lados.filter(a=>a.n!==null)
 if(conocidos.length<2)return pedir(usadas,conocidos[0]?.eje===1?'¿Cuánto mide el largo del rectángulo?':'¿Cuánto mide el otro lado del rectángulo?')
 const n=lados[0].n*lados[1].n
 if(!Number.isSafeInteger(n)||n<=0)return null
 const u=sustantivo56(lados.find(a=>a.u).u.t,true)
 if(!u)return null
 return emitir('conocido',n,n+' '+(n===1?u.singular+' cuadrado':u.plural+' cuadrados')+'.',usadas,'producto de lados perpendiculares',true)
}

const plaza=grupo('plaza asiento butaca localidad entrada boleto billete cupo vacante persona gente espectador pasajero')
const ocupado=grupo('ocupar reservar vender asignar adjudicar vendido vendida reservado reservada ocupado ocupada asignado asignada adjudicado adjudicada')
const capacidad=grupo('caber capacidad aforo disponer tener haber admitir contar')
function disponible(es,q){
 const totales=[],usadas=[]
 const u=pregunta(q)
 for(const e of es){
  const consumo=tiene(e.xs,ocupado)
  if(!consumo&&!tiene(e.xs,capacidad))continue
  for(const a of e.ns){
   if(!a.u&&e.ns.length!==1)continue
   if(a.u&&!plaza.has(a.u.raiz)&&a.u.raiz!==u?.raiz)continue
   const lista=consumo?usadas:totales
   lista.push({...a,e})
  }
 }
 if(totales.length>1||usadas.length!==1)return null
 const [a]=totales,[b]=usadas
 if(!a&&b.u&&plaza.has(b.u.raiz)&&tiene(q,grupo('libre disponible caber sitio espacio vacante')))return pedir([b.e],'¿Cuál es la capacidad total?')
 if(!a||!a.u||nominal(u)&&u.raiz!==a.u.raiz&&!(plaza.has(u.raiz)&&plaza.has(a.u.raiz)))return null
 if(b.u&&b.u.raiz!==a.u.raiz&&!(plaza.has(b.u.raiz)&&plaza.has(a.u.raiz)))return null
 const datos=[a.e,b.e]
 if(a.n===null)return pedir(datos,'¿Cuál es la capacidad total?')
 if(b.n===null)return pedir(datos,'¿Cuántas unidades se han vendido o reservado?')
 return dato(datos,a.n-b.n,'capacidad total menos ocupación')
}

const divisa=grupo('euro dolar peso sol sole yen libra franco')
const pedido=grupo('comprar llevar encargar adquirir necesitar pedir reservar querer')
const precio=grupo('costar valer vender cobrar precio tarifa')
const pago=grupo('pagar costar valer gastar abonar importe compra coste precio cobrar')
function importe(es,q){
 const pedidos=[],tarifas=[]
 if(tiene(q,grupo('cada unidad unitario'))||q.some(x=>x.n!==null))return null
 for(const e of es){
  const {xs,ns}=e
  if(xs.some((x,i)=>['descuento','recargo','rebaja','impuesto','comision','envio'].includes(x.raiz)&&xs[i-1]?.k!=='sin'))return null
  const dinero=ns.filter(a=>divisa.has(a.u?.raiz))
  const otros=ns.filter(a=>a.u&&!divisa.has(a.u.raiz))
  if(!dinero.length&&ns.length&&tiene(xs,precio))return null
  if(dinero.length&&tiene(xs,precio)){
   if(dinero.length!==1||otros.length>1)return null
   const j=xs.findIndex(t=>t.k==='cada'),t=xs[j+1]
   const sujeto=xs.find((x,i)=>i>0&&['el','la','los','las'].includes(xs[i-1]?.k)&&nominal(x))
   const ref=j>=0&&nominal(t)&&t.k!=='unidad'?t:otros[0]?.u??(t?.n===1?sujeto:null)
   if(j<0&&!tiene(xs,grupo('unidad pieza unitario'))&&otros[0]?.n!==1)return null
   tarifas.push({...dinero[0],e,ref})
  }else if(tiene(xs,pedido)&&otros.length){
   if(otros.length!==1||dinero.length||!xs.some(t=>t.forma?.persona===1))return null
   pedidos.push({...otros[0],e})
  }
 }
 if(pedidos.length!==1||tarifas.length>1)return null
 const [a]=pedidos,[b]=tarifas
 if(b?.ref&&b.ref.raiz!==a.u.raiz||b&&q.some(x=>divisa.has(x.raiz)&&x.raiz!==b.u.raiz))return null
 if(q.some(x=>nominal(x)&&!x.v&&!divisa.has(x.raiz)&&x.raiz!==a.u.raiz&&!['total','justo','dinero','todo','juntas','juntos','importe','precio','coste'].includes(x.k)))return null
 const datos=b?[a.e,b.e]:[a.e]
 if(b?.n==null)return pedir(datos,'¿Cuál es el precio de cada '+(sustantivo56(a.u.t)?.singular??a.u.t)+'?')
 if(a.n===null)return pedir(datos,'¿Cuántas unidades quieres comprar?')
 return dato(datos,a.n*b.n,'cantidad por precio unitario',b.u)
}

const colectivo=grupo('persona comensal racion porcion invitado invitada')
const tenencia=grupo('tener contar haber llevar contener traer disponer guardar ser reunir')
const equivalencia=grupo('equivale equivalen equivaler contiene contienen representa representan corresponde corresponden vale valen')
const canje=grupo('intercambiar cambiar canjear intercambio intercambian canjean cambian')
const necesidad=grupo('faltar necesitar comprar falta pendiente')
const dimension=u=>colectivo.has(u?.raiz)?'@grupo':u?.raiz
const porGrupo=a=>a.pre==='para'||a.pre==='por'
const igualUnidad=(a,b)=>a&&b&&dimension(a)===dimension(b)
function proporciones(es,q){
 if(tiene(q,grupo('cada antes menos mas diferencia sobrar sobran restante')))return null
 const reglas=[],reservas=[],factores=[],pendientes=[]
 let intercambiar=false
 for(const e of es){
  const {xs,ns}=e
  const factor=xs.find(x=>escala.has(x.k))
  const j=xs.findIndex(t=>t.k==='cada')
  // Solo el conector introduce la dirección de una sustitución.
  if(tiene(xs,canje)&&ns.length&&ns.length%2===0){
   if(ns.length>8)return null
   for(let i=0;i<ns.length;i+=2){
    const a=ns[i],b=ns[i+1]
    if(!a.u||!b.u||b.pre!=='por'||!a.n||!b.n)return null
    reglas.push({e,a,b,canje:true})
   }
   intercambiar=true
  }else if(j>=0&&ns.length===1){
   const t=xs[j+1]
   const a={n:1,u:nominal(t)?t:null}
   if(!ns[0].u||!a.u&&t?.n!==1)return null
   reglas.push({e,a,b:ns[0]})
  }else if(ns.length===2&&ns.some(porGrupo)){
   const a=ns.find(porGrupo),b=ns.find(z=>z!==a)
   if(!b.u||porGrupo(b))return null
   reglas.push({e,a,b})
  }else if(ns.length===2&&tiene(xs.slice(ns[0].i+1,ns[1].i),equivalencia)){
   const [a,b]=ns
   if(!a.u||!b.u)return null
   reglas.push({e,a,b})
  }else if(factor&&!ns.length){
   factores.push({e,n:escala.get(factor.k),u:xs[xs.indexOf(factor)+2]})
  }else if(tiene(xs,tenencia)||ns.some(porGrupo)){
   for(const a of ns){
    if(!a.u&&!['somos','seremos','eran','son','para'].includes(a.pre))return null
    reservas.push({...a,e})
   }
   if(!ns.length&&tiene(xs,grupo('mas menos')))pendientes.push({e})
  }else if(ns.length)return null
 }
 if(!reglas.length||reglas.length>6||factores.length>1)return null
 // Una referencia pronominal se completa desde una única cantidad de entrada.
 for(const r of reglas)if(!r.a.u){
  const candidatas=reservas.filter(z=>z.u&&!igualUnidad(z.u,r.b.u))
  if(candidatas.length>1)return null
  r.a={...r.a,u:candidatas[0]?.u}
 }
 const salidas=reglas.filter(r=>q.some(t=>igualUnidad(t,r.b.u)))
 const ultima=salidas.length===1?salidas[0]:reglas.length===1&&!nominal(pregunta(q))?reglas[0]:null
 if(!ultima||divisa.has(ultima.b.u.raiz))return null
 const u=ultima.b.u
 if(nominal(pregunta(q))&&!igualUnidad(pregunta(q),u))return null
 const producto=ultima.e.xs[ultima.b.i+2]?.k==='de'?ultima.e.xs[ultima.b.i+3]:null
 if(producto&&q.some((x,i)=>x.k==='de'&&nominal(q[i+1])&&q[i+1].raiz!==producto.raiz))return null
 // Retroceder desde la unidad solicitada. Una bifurcación detiene la
 // inferencia aunque las dos rutas produjeran el mismo número.
 const cadena=[ultima]
 while(cadena.length<reglas.length){
  const previas=reglas.filter(r=>!cadena.includes(r)&&igualUnidad(r.b.u,cadena[0].a.u))
  if(previas.length!==1)return null
  cadena.unshift(previas[0])
 }
 const origen=cadena[0].a.u
 if(igualUnidad(origen,u))return null
 const bases=reservas.filter(z=>igualUnidad(z.u,origen)||!z.u&&(!origen||colectivo.has(origen.raiz)))
 const extras=reservas.filter(z=>igualUnidad(z.u,u))
 if(bases.length+extras.length!==reservas.length||extras.length>1||bases.length+factores.length>1)return null
 const datos=[...cadena,...bases,...extras,...factores,...pendientes].map(z=>z.e)
 if(!bases.length&&!factores.length){
  if(!pendientes.length)return null
  return pedir(datos,colectivo.has(origen?.raiz)||!origen?'¿Para cuántas personas necesitas calcular la cantidad?':'¿Cuál es la nueva cantidad de '+origen.t+'?')
 }
 if(factores.length&&origen&&factores[0].u&&!igualUnidad(factores[0].u,origen))return null
 if(bases[0]?.n===null)return pedir(datos,'¿Cuál es la cantidad exacta del grupo de destino?')
 let valor=bases[0]?.n
 for(const [i,r] of cadena.entries()){
  if(r.b.n===null)return pedir(datos,'¿Cuántas unidades de '+r.b.u.t+' corresponden al grupo de referencia?')
  if(!i&&factores.length)valor=factores[0].n*r.b.n
  else{
   if(r.a.n===null)return pedir(datos,'¿Cuántas unidades forman el grupo de referencia?')
   if(!r.a.n||!Number.isSafeInteger(valor*r.b.n))return null
   valor=valor*r.b.n/r.a.n
  }
  if(!Number.isSafeInteger(valor))return null
 }
 let metodo=intercambiar?'composición de equivalencias entre unidades':'proporción entre cantidad de referencia y nuevo grupo'
 if(extras.length){
  if(extras[0].n===null)return pedir(datos,'¿Qué cantidad tienes ya disponible?')
  if(tiene(q,necesidad)&&!tiene(q,grupo('total'))){
   valor=Math.max(0,valor-extras[0].n)
   metodo+=' menos existencias'
  }else if(tiene(q,grupo('total junto juntos todas todos'))&&!tiene(q,necesidad)){
   valor+=extras[0].n
   metodo+=' más unidades sueltas'
  }else return null
 }
 return dato(datos,valor,metodo,u)
}

const edad=grupo('año edad')
const grande=grupo('mayor mas')
const chico=grupo('menor menos joven')
const propio=t=>t&&/^\p{Lu}/u.test(t.t)&&nominal(t)&&!['mi','su','el','la','mis','sus','hoy','ahora'].includes(t.k)
function edades(es,q){
 const valores=new Map()
 for(const e of es){
  if(!tiene(e.xs,edad))continue
  const {xs,ns}=e
  if(ns.length!==1||ns[0].u?.raiz!=='año')return null
  const a=ns[0],s=xs.slice(0,a.i).filter(propio)
  if(s.length!==1||valores.has(s[0].k))return null
  const clave=s[0].k
  if(!tiene(xs,grande)&&!tiene(xs,chico)){
   if(!tiene(xs,grupo('tener cumplir')))return null
   valores.set(clave,{n:a.n,es:[e]})
   continue
  }
  const j=xs.findIndex(x=>x.k==='que')
  if(j<0||!xs[j+1])return null
  const ref=xs[j+1]
  const base=valores.get(ref.k)??(['el','ella'].includes(ref.k)&&valores.size===1?[...valores.values()][0]:null)
  if(!base)return null
  const signo=tiene(xs,chico)?-1:1
  valores.set(clave,{n:a.n===null||base.n===null?null:base.n+a.n*signo,es:[...base.es,e]})
 }
 const personas=q.filter(t=>valores.has(t.k))
 if(personas.length!==1||q.some(x=>x.n!==null)||tiene(q,grupo('antes despues futuro dentro cumplira')))return null
 const r=valores.get(personas[0].k)
 if(r.es.length<2)return null
 if(r.n===null)return pedir(r.es,'¿Qué edad y qué diferencia de años hay que usar?')
 return dato(r.es,r.n,'edad de referencia y diferencia con signo',{t:'años'})
}

const inicio=grupo('inicio comienzo empezar comenzar iniciar arrancar abrir partir salir salida')
const fin=grupo('fin final acabar terminar cerrar finalizar concluir llegada llegar')
const trayecto=grupo('trayecto viaje camino tardar llegar ir quedar andar pie andando recorrer desplazamiento')
const horas=grupo('hora minuto h min')
const fraccion=x=>x?.k==='media'?30:x?.k==='cuarto'?15:x?.n
function lecturaHora(xs,i){
 const h=xs[i].n,m=xs[i+1]?.k
 const min=['h','y','menos'].includes(m)?fraccion(xs[i+2]):0
 if(h>23||min==null||min>59)return null
 const tarde=tiene(xs,grupo('tarde noche'))
 return 60*(h+(h<12&&tarde?12:h===12&&tiene(xs,grupo('mañana noche'))?-12:0))+(m==='menos'?-min:min)
}
function minutos(xs){
 let n=0
 for(const [i,x] of xs.entries()){
  if(!horas.has(x.raiz))continue
  const h=['h','hora'].includes(x.raiz)
  let valor=xs[i-1]?.n
  if(h&&xs[i-1]?.k==='media')valor=0.5
  if(h&&xs[i-2]?.k==='cuarto')valor=0.25
  if(h&&valor==null&&xs[i+1]?.k==='y'&&!xs[i-1]?.indef)valor=1
  if(valor==null||valor>100000)return null
  n+=valor*(h?60:1)
  if(h&&xs[i+1]?.k==='y'&&['cuarto','media'].includes(xs[i+2]?.k))n+=fraccion(xs[i+2])
 }
 return n||null
}
function horario(es,q){
 const anclas=[],lapsos=[],ajustes=[]
 const salida=tiene(q,grupo('salida salir partir'))
 for(const e of es){
  const {xs}=e
  const instantes=xs.flatMap((x,i)=>x.n!==null&&(['la','las'].includes(xs[i-1]?.k)||xs[i+1]?.k==='h'&&xs[i+2]?.n!=null)?[i]:[])
  if(instantes.length){
   if(instantes.length>1||tiene(xs,grupo('minuto hora')))return null
   const n=lecturaHora(xs,instantes[0])
   if(n===null||tiene(xs,inicio)===tiene(xs,fin))return null
   anclas.push({n,e,inicio:tiene(xs,inicio)})
  }else if(tiene(xs,horas)){
   const n=minutos(xs)
   if(tiene(xs,grupo('antes despues'))){
    if(n===null)return null
    ajustes.push({n:tiene(xs,grupo('antes'))?-n:n,e})
   }else lapsos.push({n,e})
  }else if(e.ns.some(x=>x.n!==1)||tiene(xs,grupo('demora retraso retrasar adelantar adelanto aplazar')))return null
 }
 if(anclas.length!==1||lapsos.length>1||ajustes.length>1)return null
 const [a]=anclas,[b]=lapsos
 // Una hora explícita es una observación del evento que la enuncia.
 // No convertirla en la del evento inverso por mera proximidad textual.
 const sujeto=xs=>xs.find((t,i)=>nominal(t)&&['la','el','mi'].includes(xs[i-1]?.k)&&!['mañana','tarde','noche'].includes(t.k))
 const sa=sujeto(a.e.xs),sq=sujeto(q)
 if(sa&&sq&&sq.raiz!==sa.raiz&&(!b||sujeto(b.e.xs)?.raiz!==sq.raiz))return null
 if(!b&&!ajustes.length&&!tiene(q,grupo('antes despues debo deber quedar'))&&
    tiene(q,inicio)!==tiene(q,fin)&&a.inicio===tiene(q,inicio)){
  const verbo=a.e.xs.find(t=>t.forma&&tiene([t],a.inicio?inicio:fin))
  if(!verbo||!q.some(t=>t.v===verbo.v)||!sa||!q.some(t=>t.raiz===sa.raiz))return null
  const xs=a.e.xs
  const j=xs.findIndex((x,i)=>x.n!==null&&(['la','las'].includes(xs[i-1]?.k)||xs[i+1]?.k==='h'&&xs[i+2]?.n!=null))
  const largo=['h','y','menos'].includes(xs[j+1]?.k)?3:1
  if(xs[j+largo]&&!['de','por'].includes(xs[j+largo].k))return null
  if(xs[j+largo]&&(!['mañana','tarde','noche','madrugada'].includes(xs.at(-1).k)||xs.length!==j+largo+3))return null
  if(a.n<0||a.n>=1440)return null
  const h=Math.floor(a.n/60)+':'+String(a.n%60).padStart(2,'0')
  return emitir('conocido',h,h+'.',[a.e],'hora declarada del mismo evento')
 }
 const viaje=salida&&b&&tiene(b.e.xs,trayecto)
 if(!viaje&&(a.inicio?!tiene(q,fin):!tiene(q,inicio)))return null
 if(ajustes.length&&!viaje)return null
 const datos=[a.e,...lapsos.map(x=>x.e),...ajustes.map(x=>x.e)]
 if(!b?.n&&!a.inicio&&!salida){
  const p='¿Cuál es la hora de inicio'+(sa?' de «'+sa.t+'»':'')+'?'
  return pedir(datos,p)
 }
 if(!b?.n)return pedir(datos,salida?'¿Cuánto tiempo dura el trayecto?':'¿Cuánto tiempo dura la actividad?')
 if(!viaje){
  if(!tiene(b.e.xs,grupo('durar tardar duracion durante ser')))return null
  const sb=sujeto(b.e.xs)
  if(sa&&sb&&sa.raiz!==sb.raiz&&!trayecto.has(sb.raiz))return null
  if(sa&&sq&&sq.raiz!==sa.raiz&&sq.raiz!==sb?.raiz)return null
 }
 const t=(a.n+(viaje||!a.inicio?-b.n:b.n)+(ajustes[0]?.n??0))%1440
 const v=(t+1440)%1440
 const hora=Math.floor(v/60)+':'+String(v%60).padStart(2,'0')
 return emitir('conocido',hora,hora+'.',datos,viaje?'hora de llegada ajustada menos trayecto':'extremo horario y duración en minutos',true)
}

export function cantidades73(filas,q,api){
 if(!filas.length||filas.length>24||!q.length||q.length>=96||tiene(q,riesgo)||q.some(x=>x.k==='no'||x.k==='sin'||x.n!==null))return null
 const cuenta=tiene(q,cuantia)
 const area=tiene(q,grupo('area superficie perimetro'))||cuenta&&tiene(q,grupo('cuadrado'))
 const hora=!cuenta&&tiene(q,grupo('cuando hora'))
 if(!cuenta&&!hora&&!area&&!tiene(q,edad)&&!tiene(q,grupo('importe precio coste')))return null
 if(tiene(q,grupo('perimetro'))||q.some(t=>t.k==='si')&&!hora)return null
 const es=observaciones(filas,api.leer)
 if(!es?.length||q.some((x,i)=>i>0&&propio(x)&&!es.some(e=>e.xs.some(y=>x.k===y.k))))return null
 if(hora)return horario(es,q)
 if(area)return superficie(es,q)
 if(tiene(q,edad))return edades(es,q)
 if(tiene(q,pago))return importe(es,q)
 if(tiene(q,grupo('libre disponible caber sitio espacio vacante vender')))return disponible(es,q)
 return proporciones(es,q)
}
