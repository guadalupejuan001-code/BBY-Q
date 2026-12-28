// Los valores de salida siempre son segmentos del hilo. Se separan la
// relación entre dos columnas, los actos de selección y la proyección de
// la pregunta. Una mención por sí sola no equivale a una decisión.
import {leer,nucleo,afin} from './escenaCotidiano73.mjs'
import {grupo,articulo,esColor} from './semlexico72.mjs'

const bordes=grupo('al a en del de con para hacia por sobre entre desde hasta lo les se le nos me ya hoy tambien solo ahora aun todavia luego despues entonces pues finalmente antes primero segundo ,')
const excluidos=grupo('otro otra alguien algo una uno unos unas alguno alguna cualquiera varios ambos nadie ninguno ninguna si no nunca ni y pero o e que cual quien donde entonces cuando pues eso esa este aquella aquel esto')
const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
const abiertas=grupo('que quien cual donde adonde como cuando')
const lugar=grupo('donde adonde sitio ciudad destino lugar zona ubicacion sede')
const eleccion=grupo('preferir elegir decidir escoger seleccionar querer comprar pedir tomar reservar aceptar contratar apuntar inscribir')
const proyeccion=grupo('beber tomar probar comer leer usar utilizar llevar recibir obtener consumir encontrar ver recoger servir abrir comprar guardar sacar buscar contener incluir')
const modal=grupo('quizas quiza acaso imagina supongamos supon sospecho creo creia hubiera podria seria quisiera pensaba posiblemente probablemente ojala')
const incertidumbre=grupo('dudo desconozco ignoro indeciso indecisa incierto incierta quizas quiza')
const revocar=/^(?:tachad|tacho|tacha|tachar|descart|elimin|exclu|anul|agot|cancel|retir|rechaz|descualific|suprim|borra|borro|borrad|desestim|invalid|quitad|quito|suspend|acabado|acabo)/
const cambiar=/^(?:modific|cambi|rectific|enmiend|sustitu|corri[jg]|correcc|reemplaz|movid|traslad|aplaz|pospus|pospuest|reprogram|reubic|perdon|equivoqu)/
const referir=grupo('retomar volver regresar seguir hablar referir recordar')
const clavesCambio=grupo('sitio ubicacion emplazamiento sede lugar destino localizacion recinto espacio punto')
const hay=(xs,ks)=>xs.some(t=>ks.has(t.k))
const tiene=(xs,k)=>xs.some(t=>t.k===k)
const unico=xs=>new Set(xs).size===1?xs[0]:null
const propio=t=>t&&/^\p{Lu}/u.test(t.t)&&!articulo.has(t.k)&&!bordes.has(t.k)&&!excluidos.has(t.k)&&!dias.has(t.k)
const omitir=t=>!t||articulo.has(t.k)&&t.t.toLowerCase()!=='tú'||bordes.has(t.k)
const clave=xs=>xs.map(x=>x.k).join(' ')
const texto=xs=>xs.map(x=>x.t).join(' ')
const supuesto=xs=>hay(xs,modal)||xs.some(t=>t.t.toLowerCase()==='si')
const incierto=xs=>hay(xs,incertidumbre)||/\b(?:no|ni|sin|nadie) (?:me |nos |lo |han |ha |he )*(?:se|sab\w+|conoc\w+|dich\w+|acuerdo|recuerd\w+|identific\w+|distin\w+|confirm\w+|oido|avisado|decid\w+|dic\w+|dij\w+)\b/.test(clave(xs))
const niega=xs=>xs.some(t=>['no','tampoco','ni','nunca'].includes(t.k))
const temaNuevo=xs=>xs.some((t,i)=>['otro','otra','cambiando'].includes(t.k)&&['tema','asunto','cosa','de'].includes(xs[i+1]?.k))
const elige=xs=>xs.some(t=>eleccion.has(t.v)||/^opt(?:o|e|a|aron|ado|amos|an)$/.test(t.k)||t.v==='quedar'&&tiene(xs,'con'))
const tieneVerbo=(xs,ks)=>xs.some(x=>ks.has(x.v))
const tipoNumero=t=>t&&t.n!==null&&!articulo.has(t.k)
function salida(valor,fs,metodo,decisivo=true){
 const evidencia=[...new Set(fs)].sort((a,b)=>a.i-b.i||a.j-b.j)
  .map(({s,i,j})=>({turno:i,clausula:j,contenido:s,metodo}))
 return {valor:valor??null,evidencia,estado:valor?'hipotesis':'desconocido',
  texto:valor?valor+'.':'Me falta información para identificar la opción vigente.',confianza:valor?.68:0,decisivo}
}
function consulta(s){
 const xs=leer(s)
 if(!xs.length||xs.length>36||!hay(xs,abiertas)&&!tiene(xs,'nombre')||
    hay(xs,grupo('segun supone opinaba diria pensaba cree duda antes inicialmente cuanto cuantos cuantas quienes cuales significa diferencia excepto porque'))||
    supuesto(xs)||/\bpor que\b/.test(clave(xs)))return null
 const nombre=tiene(xs,'nombre')||tiene(xs,'como')&&xs.some(t=>t.v==='llamar')
 const persona=tiene(xs,'quien')||nombre
 const dia=hay(xs,grupo('dia cuando fecha'))
 const color=hay(xs,grupo('tono color'))
 const sitio=!nombre&&hay(xs,lugar)
 const k=xs.findIndex(t=>t.k==='que')
 const campo=k>=0?xs[k+1]:null
 const actor=xs.find((t,i)=>i&&propio(t)&&!abiertas.has(t.k)&&!['Dime','Oye'].includes(t.t))
 return {xs,nombre,persona,dia,color,sitio,actor,campo,elige:elige(xs),uso:tieneVerbo(xs,proyeccion)}
}
function tramos(xs){
 const r=[[]]
 for(const t of xs){
  if(['y','e','pero','mientras','sino'].includes(t.k))r.push([])
  else r.at(-1).push(t)
 }
 return r.filter(z=>z.length)
}
function segmento(xs){
 let i=0,j=xs.length
 while(i<j&&omitir(xs[i]))i++
 while(i<j&&omitir(xs[j-1]))j--
 const z=xs.slice(i,j)
 if(!z.length||z.length>6||hay(z,excluidos))return null
 return z
}
// La parte elidida se recupera del primer predicado, sin añadirla al
// valor. Por ejemplo la preposición repetida fija la frontera del segundo
// argumento. Los calificativos compartidos no identifican una opción.
function argumento(xs,primero){
 const n=nucleo(xs)
 let iz,der
 if(n&&n.i>0&&n.j<xs.length-1){
  iz=xs.slice(0,n.i)
  der=xs.slice(n.j+1)
 }else if(primero){
  const j=xs.findIndex((x,i)=>i>0&&[',','en','a','al','con','de','del','hacia','para'].includes(x.k))
  const i=j>0&&!(xs[j].k==='de'&&(j===1||primero.a.some(t=>t.k==='de')))?j:xs.length-1
  iz=xs.slice(0,i)
  der=xs.slice(i)
 }else return null
 const a=segmento(iz),b=segmento(der)
 if(!a||!b)return null
 return {a,b,v:n?.v??primero.v}
}
function pares(fs){
 const tablas=[]
 for(const [pos,f] of fs.entries()){
  const {xs}=f
  if(temaNuevo(xs)||supuesto(xs)||niega(xs)||incierto(xs)||tiene(xs,'o'))continue
  const partes=tramos(xs)
  let base=[f]
  if(partes.length===1&&pos>0){
   const ant=fs[pos-1]
   if(tramos(ant.xs).length!==1||supuesto(ant.xs)||niega(ant.xs)||incierto(ant.xs))continue
   const a=nucleo(ant.xs),b=nucleo(xs)
   if(!a||!b||a.v!==b.v)continue
   partes.unshift(ant.xs)
   base=[ant,f]
  }
  if(partes.length<2||partes.length>5)continue
  const filas=[]
  for(const parte of partes){
   const t=argumento(parte,filas[0])
   if(!t||filas.length&&!afin(t.v,filas[0].v))break
   filas.push(t)
  }
  if(filas.length!==partes.length)continue
  const columnas=[]
  for(const r of ['a','b']){
   const campos=filas.map(t=>t[r])
   const c=campos.map((campo,i)=>{
    let z=campo.filter(x=>!omitir(x)&&!campos.some((otro,j)=>i!==j&&tiene(otro,x.k)))
    // La parte nominal común sirve de categoría. El atributo más
    // específico distingue variantes con un núcleo nominal tácito.
    if(z.length>1&&campos.some(x=>x.length===1)&&!z.every(propio))z=z.slice(-1)
    return {tokens:z,valor:texto(z),id:clave(z)}
   })
   if(c.some(x=>!x.tokens.length)||new Set(c.map(x=>x.id)).size!==filas.length)break
   columnas.push(c)
  }
  if(columnas.length===2)tablas.push({base,columnas,pos,v:filas[0].v})
 }
 return tablas
}
function menciones(xs,columnas){
 const r=[]
 for(const [c,col] of columnas.entries())for(const [i,dato] of col.entries()){
  if(!dato.tokens.every(x=>tiene(xs,x.k)))continue
  const p=xs.findIndex(x=>x.k===dato.tokens[0].k)
  r.push({i,c,p})
 }
 return r.sort((a,b)=>a.p-b.p)
}
function mismoRol(q,tabla,fs){
 const [a,b]=tabla.columnas
 const trayecto=grupo('ir llegar venir viajar salir partir volver regresar')
 if(!q.actor||!q.xs.some(x=>x.v&&(trayecto.has(tabla.v)&&trayecto.has(x.v)||afin(x.v,tabla.v)||q.elige&&['reservar','pedir','encargar'].includes(tabla.v))||x.k==='destino'))return null
 for(const f of fs.slice(tabla.pos+1).reverse()){
  const {xs}=f
  if(!tiene(xs,q.actor.k)||!hay(xs,grupo('mismo misma igual tambien'))||supuesto(xs)||niega(xs))continue
  const k=xs.findIndex(x=>x.k==='que'||x.k==='como')
  if(k<0||!xs.some(x=>afin(x.v,tabla.v)||elige(xs)&&['reservar','pedir','encargar'].includes(tabla.v)))continue
  const ref=xs.slice(k+1)
  const g=tiene(ref,'ella')?'a':ref.some(x=>x.t.toLowerCase()==='él')?'o':null
  let j=unico(a.flatMap((dato,i)=>tiene(ref,dato.id)||g&&dato.id.endsWith(g)?[i]:[]))
  // El género inferido de una terminación es una pista débil. Si ambos
  // referentes son compatibles se conserva la ambigüedad.
  if(g==='o'&&j===null&&a.length===2&&a.some(x=>x.id.endsWith('a')))j=unico(a.flatMap((x,i)=>!x.id.endsWith('a')?[i]:[]))
  if(j===null||g&&!a.every(x=>x.tokens.every(propio)))return null
  return salida(b[j].valor,[...tabla.base,f],'igualdad de papeles en un predicado',!g)
 }
 return null
}
function actorValido(q,xs,ms){
 const actor=xs.find((x,i)=>propio(x)&&!ms.some(z=>z.p===i)&&!x.persona&&!['al','a','de','del','para','en'].includes(xs[i-1]?.k))
 if(q.actor)return actor?.k===q.actor.k
 const n=nucleo(xs)
 if(n?.i>0&&elige(xs)&&xs.slice(0,n.i).some((x,i)=>!omitir(x)&&!excluidos.has(x.k)&&!ms.some(m=>m.p===i)&&!['yo','final','mejor'].includes(x.k)))return false
 return !actor||!q.xs.some(t=>t.persona===1||['yo','me','mi'].includes(t.k))
}
function decidir(q,tabla,fs){
 const {base,columnas,pos,v}=tabla
 const evidencia=[...base],bajas=new Set()
 let foco=null,queda=false,duda=false,unica=false,actor=false,revocada=false
 for(const f of fs.slice(pos+1)){
  const {xs}=f
  if(temaNuevo(xs))break
  if(supuesto(xs))continue
  const ms=menciones(xs,columnas)
  const elegir=elige(xs)
  const rechazo=xs.some(t=>revocar.test(t.k))
  const cambio=xs.some(t=>cambiar.test(t.k))
  const otra=hay(xs,grupo('otro otra restante restantes unico unica'))
  if(!ms.length){
   if(xs.some(t=>/^(?:intercambi|permut|invert|invirt|viceversa|reves)/.test(t.k)))return null
   if(foco&&(incierto(xs)||xs.some(t=>t.v==='perder'))){duda=true;evidencia.push(f)}
   if(otra&&bajas.size&&(elegir||tiene(xs,'queda'))){queda=true;evidencia.push(f)}
   if((elegir||rechazo||cambio)&&actorValido(q,xs,ms)&&(incierto(xs)||hay(xs,grupo('uno una alguno alguna cualquiera')))){
    duda=true;evidencia.push(f)
   }
   continue
  }
  if(!actorValido(q,xs,ms)&&!(rechazo&&!xs.some(t=>t.persona===1&&t.k!=='se'||propio(t)&&!t.v)))continue
  if(tiene(xs,'mismo')||tiene(xs,'misma'))continue
  if(incierto(xs)||tiene(xs,'o')){duda=true;evidencia.push(f);continue}
  const enlace=xs.some(t=>['a','para','al','por'].includes(t.k))&&
   (['llamar','decir','apodar'].includes(v)||tiene(xs,'voy')||tiene(xs,'toca'))
  const inicio=hay(xs,grupo('primero primera abre empieza inicia'))&&hay(q.xs,grupo('primero primera abre empieza inicia comienza'))
  const contraste=niega(xs)&&(otra||ms.length>1||elegir||xs.length<=5||tiene(xs,'ya'))
  if(!elegir&&!rechazo&&!cambio&&!enlace&&!inicio&&!contraste)continue
  if(rechazo&&niega(xs)&&!tiene(xs,'sino'))continue
  evidencia.push(f)
  actor=!!q.actor
  for(const [j,m] of ms.entries()){
   const pref=xs.slice((ms[j-1]?.p??-1)+1,m.p)
   const suf=xs.slice(m.p+1,ms[j+1]?.p)
   const pausa=suf.findIndex(t=>[',','pero','sino','y'].includes(t.k))
   const neg=niega(pref.slice(pref.findLastIndex(t=>['sino',',','pero'].includes(t.k))+1))||niega(pausa<0?suf:suf.slice(0,pausa))
   const baja=neg||rechazo&&!tiene(pref,'sino')||cambio&&ms.length>1&&j===0&&tiene(suf,'por')
   if(baja){
    bajas.add(m.i)
    if(otra||tiene(xs,'queda'))queda=true
    if(foco?.i===m.i){foco=null;revocada=true}
   }else if(elegir||enlace||inicio||cambio||contraste){
    if(ms.length>1&&!contraste&&!cambio&&!tiene(xs,'pero')){duda=true;break}
    if(bajas.has(m.i)&&!cambio&&!tiene(xs,'sino')&&!tiene(xs,'ahora')){duda=true;continue}
    bajas.delete(m.i)
    foco=m
    duda=false
    unica=elegir||inicio||enlace||cambio||contraste
   }
  }
 }
 if(q.actor&&!actor||evidencia.length===base.length)return null
 const vivos=columnas[0].map((_,i)=>i).filter(i=>!bajas.has(i))
 if(!foco&&bajas.size&&(queda||hay(q.xs,grupo('queda disponible restante unica unico')))){
  if(vivos.length===1)foco={i:vivos[0],c:null}
  else duda=true
 }
 const marco=base.flatMap(f=>f.xs)
 const coincide=q.xs.some(t=>!omitir(t)&&!abiertas.has(t.k)&&q.actor?.k!==t.k&&tiene(marco,t.k))
 const pertinencia=q.persona||q.elige||q.dia||q.color||q.uso||coincide
 if(!pertinencia||q.sitio||menciones(q.xs,columnas).length)return null
 if(!foco&&revocada&&(q.uso||q.elige||q.nombre||coincide))return salida(null,evidencia,'opción elegida y luego retirada')
 let col
 if(q.dia)col=columnas.findIndex(c=>c.every(d=>dias.has(d.id)))
 else if(q.color)col=columnas.findIndex(c=>c.every(d=>esColor(d.tokens.at(-1))))
 else if(q.persona){
  const nombres=columnas.map(c=>c.every(d=>d.tokens.every(propio)))
  const alias=['llamar','apodar','decir'].includes(v)
  col=alias&&nombres[0]&&nombres[1]?Number(foco?.c===0):nombres.indexOf(true)
  if(col<0||!alias&&!coincide&&!unica&&!queda&&!duda)return null
 }else if(q.elige)col=foco?.c??0
 else if(foco?.c!=null&&(q.uso||coincide))col=1-foco.c
 if(col==null||col<0)return null
 if(!foco&&!duda&&!bajas.size)return null
 if(!foco||duda)return salida(null,evidencia,'selección sin resolver',!!(duda||bajas.size))
 if(!q.elige&&foco.c===col&&!queda)return null
 if(q.persona&&!q.nombre&&!coincide&&!q.elige&&!['llamar','decir','apodar'].includes(v)&&!hay(q.xs,grupo('queda disponible empieza comienza abre primero primera')))return null
 return salida(columnas[col][foco.i].valor,evidencia,'selección entre correspondencias',unica||queda)
}
// Cada sustitución necesita un eje y un antecedente. Si se avisa de un
// cambio sin dar el nuevo valor, la versión antigua deja de ser utilizable.
function complemento(xs,i){
 const resto=xs.slice(i+1)
 const fin=resto.findIndex(t=>[',','segun','porque','aunque','pero','y','a','desde','hasta','para','que'].includes(t.k))
 const z=segmento(fin>=0?resto.slice(0,fin):resto)
 if(!z||z.length>4||hay(z,clavesCambio)||hay(z,grupo('nuevo nueva algun alguna alli aqui mismo misma nada donde'))||z[0].v&&z[0].persona&&!propio(z[0])&&!articulo.has(resto[0]?.k))return null
 return texto(z)
}
function sitio(xs){
 const i=xs.findLastIndex((t,j)=>['en','al','hacia','sobre'].includes(t.k)||t.k==='a'&&articulo.has(xs[j+1]?.k))
 return i<1||!nucleo(xs.slice(0,i))?null:complemento(xs,i)
}
const reanuda=t=>referir.has(t.v)||/^(?:retom|volv|regres|reanud)(?:amos|emos|o|iendo|ando)$/.test(t.k)
function retomar(q,fs){
 if(!q.sitio)return null
 for(const [i,f] of [...fs.entries()].reverse()){
  if(!f.xs.some(reanuda)||!hay(f.xs,grupo('de del sobre a al'))||niega(f.xs)||supuesto(f.xs))continue
  const asunto=f.xs.filter(t=>!omitir(t)&&!reanuda(t)&&!excluidos.has(t.k))
  if(asunto.length!==1||q.actor&&q.actor.k!==asunto[0].k)return null
  const previas=fs.slice(0,i).filter(d=>tiene(d.xs,asunto[0].k)&&!supuesto(d.xs))
  if(!previas.length)return null
  const datos=previas.map(d=>niega(d.xs)||incierto(d.xs)?null:sitio(d.xs))
  if(fs.slice(i+1).some(d=>sitio(d.xs)||temaNuevo(d.xs)))return null
  return salida(unico(datos),[...previas,f],'recuperación del tema mencionado')
 }
 return null
}
function revisar(q,fs){
 const campo=q.campo?.k
 const numero=campo&&!q.dia&&!q.sitio&&!q.color?fs.findIndex(f=>f.xs.some((x,i)=>x.k===campo&&f.xs.slice(i+1,i+5).some((t,j,z)=>tipoNumero(t)&&z.slice(0,j).every(u=>['es','era','sera','el','la'].includes(u.k))))):-1
 if(!q.sitio&&!(numero>=0)&&!q.dia&&!q.color)return null
 const obtener=(xs,anterior=false)=>{
  if(negada(xs))return null
  if(numero>=0){
   const nums=xs.filter((t,i)=>tipoNumero(t)&&(xs[i-1]?.k===campo||
    ['el','la','del','al','es','sera'].includes(xs[i-1]?.k)&&(!anterior||tiene(xs,campo))))
   return nums.length===1?nums[0].t:null
  }
  if(q.sitio)return sitio(xs)
  const datos=xs.filter(t=>q.dia?dias.has(t.k):esColor(t))
  return datos.length===1?datos[0].t:null
 }
 const negada=xs=>supuesto(xs)||niega(xs)||incierto(xs)
 const indice=numero>=0?numero:fs.findIndex(f=>obtener(f.xs,true)&&(!q.actor||tiene(f.xs,q.actor.k)))
 if(indice<0)return null
 const base=fs[indice],origen=obtener(base.xs,true)
 if(!origen||q.actor&&!tiene(base.xs,q.actor.k))return null
 const anclas=base.xs.filter(t=>!omitir(t)&&(!t.v||articulo.has(base.xs[base.xs.indexOf(t)-1]?.k))&&!dias.has(t.k)&&!tipoNumero(t))
 const afinidad=q.xs.some(t=>anclas.some(x=>x.k===t.k))
 const pruebas=[base]
 let valor=origen,pendiente=false
 for(const f of fs.slice(indice+1)){
  const {xs}=f
  if(temaNuevo(xs))break
  if(supuesto(xs))continue
  const eje=numero>=0?tiene(xs,campo):q.sitio?hay(xs,clavesCambio):q.dia?hay(xs,grupo('dia fecha')):hay(xs,grupo('tono color'))
  const enlazado=anclas.some(t=>tiene(xs,t.k))
  const cambio=xs.some(t=>cambiar.test(t.k)||revocar.test(t.k))
  const invalida=niega(xs)&&valor&&clave(xs).includes(clave(leer(valor)))&&enlazado
  const k=xs.findIndex(t=>t.k==='sino')
  const nuevo=obtener(k>=0?xs.slice(k+1):xs)
  const marca=tiene(xs,'ahora')||tiene(xs,'finalmente')||tiene(xs,'nuevo')||tiene(xs,'nueva')
  const adyacente=fs.indexOf(f)===fs.indexOf(pruebas.at(-1))+1
  if(!pendiente&&nuevo&&!cambio&&!invalida&&!(marca&&enlazado))return null
  if((cambio||invalida||marca&&enlazado&&nuevo)&&(eje||enlazado||adyacente&&afinidad&&(marca||hay(xs,grupo('lo la los las'))))){
   if(niega(xs)&&!invalida&&k<0&&!incierto(xs))continue
   pruebas.push(f)
   valor=nuevo
   pendiente=!valor
  }else if(pendiente&&adyacente&&(marca||eje||enlazado||incierto(xs))){
   if(nuevo&&xs.some((x,i)=>i>0&&propio(x)&&!tiene(base.xs,x.k)&&!nuevo.includes(x.t)))break
   pruebas.push(f)
   if(nuevo){valor=nuevo;pendiente=false}
  }
 }
 if(pruebas.length===1)return null
 if(!afinidad&&!(q.sitio&&pruebas.some(f=>hay(f.xs,clavesCambio))&&(hay(q.xs,grupo('ahora final finalmente'))||pruebas.some(f=>f.xs.some(t=>t.v&&q.xs.some(x=>afin(x.v,t.v)))))))return null
 return salida(valor,pruebas,'sustitución del valor comunicado')
}
// El interlocutor es una variable local del relato. El verbo seleccionado
// por la pregunta se busca en las acciones, no en el reparto de nombres.
const papeles=grupo('yo tu')
const pago=grupo('dinero importe cuenta coste costo factura precio gastos')
function verboPregunta(xs){
 const verbos=xs.filter(t=>t.v&&!['ser','estar','llamar','decir','saber','tener','haber','hacer','poder','querer'].includes(t.v))
 if(hay(xs,pago)&&verbos.some(t=>['poner','abonar','cubrir','aportar'].includes(t.v)))return 'pagar'
 return verbos.at(-1)?.v
}
function actores(q,fs){
 if(!q.persona||q.actor)return null
 const v=verboPregunta(q.xs)
 if(!v)return null
 const nombres=new Map(),actos=new Map()
 for(const f of fs){
  if(supuesto(f.xs)||incierto(f.xs))continue
  for(const xs of tramos(f.xs)){
   const [a,b,c]=xs
   if(!papeles.has(a?.k)||a.k==='tu'&&a.t.toLowerCase()!=='tú')continue
   if(b?.v==='ser'&&propio(c)&&xs.length===3)nombres.set(a.k,{f,valor:c.t})
   else if(xs.slice(1).some(t=>afin(t.v,v))){
    if(niega(xs))actos.delete(a.k)
    else actos.set(a.k,f)
   }
  }
 }
 if(!nombres.size||!actos.size)return null
 const nombre=nombres.get(unico([...actos.keys()]))
 if(!nombre)return null
 return salida(nombre.valor,[nombre.f,...actos.values()],'participante y acción del diálogo')
}
const declarar=grupo('contar decir escribir anunciar declarar responder contestar afirmar añadir comunicar comentar enviar')
const compromiso=grupo('ofrecer encargar ocupar comprometer responsabilizar apuntar')
function citas(q,fs){
 if(!tiene(q.xs,'quien')||q.actor)return null
 const ofertas=tieneVerbo(q.xs,compromiso)
 const v=verboPregunta(q.xs)
 if(!ofertas&&!v)return null
 const candidatos=[]
 for(const f of fs){
  const p=f.s.match(/^([^«"“]+)[«"“]([^»"”]+)[»"”]/u)
  if(!p)continue
  const antes=leer(p[1]),dentro=leer(p[2])
  if(niega(antes)||supuesto(antes)||niega(dentro)||supuesto(dentro)||!dentro.some(t=>t.k==='yo'||t.persona===1&&t.k!=='se'))continue
  const i=antes.findIndex(t=>declarar.has(t.v))
  if(i<1)continue
  const nombres=antes.slice(0,i).filter(propio)
  if(nombres.length!==1||!dentro.some(t=>afin(t.v,v)||ofertas&&compromiso.has(t.v)))continue
  candidatos.push({f,valor:nombres[0].t})
 }
 if(!candidatos.length)return null
 const n=unico(candidatos.map(c=>c.valor))
 return salida(n,candidatos.map(c=>c.f),'primera persona dentro de una cita',!!n)
}
function pendientes(q,fs){
 if(!q.persona||!hay(q.xs,grupo('pendiente falta faltaba queda todavia aun ya')))return null
 const pendientes=hay(q.xs,grupo('pendiente falta faltaba queda todavia aun'))
 const rastros=[]
 for(const f of fs){
  if(supuesto(f.xs)||incierto(f.xs))continue
  for(const xs of tramos(f.xs)){
   const i=xs.findIndex((t,i)=>propio(t)&&xs[i-1]?.k==='a')
   if(i<0||xs.some(x=>x.k==='o'))continue
   if(!niega(xs)&&!tiene(xs,'ya')&&!nucleo(xs))continue
   rastros.push({f,t:xs[i],neg:niega(xs)})
  }
 }
 const ultimas=[...new Map(rastros.map(r=>[r.t.k,r])).values()]
 if(!ultimas.some(r=>r.neg)||!ultimas.some(r=>!r.neg))return null
 const r=ultimas.filter(x=>x.neg===pendientes)
 if(r.length!==1)return null
 return salida(r[0].t.t,rastros.map(r=>r.f),'contraste de acciones realizadas y pendientes')
}
function candidatos(q,fs){
 if(!q.persona&&!q.elige&&!q.color||q.actor&&q.persona)return null
 for(let i=fs.length-2;i>=0;i--){
  const {xs}=fs[i]
  if(supuesto(xs)||niega(xs)||incierto(xs))continue
  const j=xs.findIndex(t=>['y','o','e'].includes(t.k))
  if(j<=0||!xs[j+1])continue
  const a=xs[j-1],b=xs[j+1+Number(articulo.has(xs[j+1].k))]
  if(!b||a.k===b.k||!(propio(a)&&propio(b)||esColor(a)&&esColor(b)))continue
  if(q.persona!==!!propio(a)&&!q.elige)continue
  const opciones=[a,b]
  let elegido=null
  const pruebas=[fs[i]],bajas=new Set()
  for(const f of fs.slice(i+1)){
   if(temaNuevo(f.xs))break
   if(supuesto(f.xs)||incierto(f.xs))continue
   const ms=menciones(f.xs,[opciones.map(t=>({tokens:[t]}))])
   if(!ms.length||!actorValido(q,f.xs,ms))continue
   const otra=hay(f.xs,grupo('otro otra unico unica restante'))
   const accion=elige(f.xs)
   const rev=f.xs.some(t=>revocar.test(t.k))
   if(!accion&&!rev&&!(niega(f.xs)&&(otra||ms.length===2)))continue
   pruebas.push(f)
   for(const [k,m] of ms.entries()){
    const pref=f.xs.slice((ms[k-1]?.p??-1)+1,m.p)
    const neg=rev||niega(pref)&&!tiene(pref,'sino')&&!tiene(pref,',')||f.xs[m.p+1]?.k==='no'
    if(neg){bajas.add(m.i);if(elegido===m.i)elegido=null}
    else if(ms.length===1||k===1||f.xs[m.p+1]?.k!=='no')elegido=m.i
   }
   if(otra&&bajas.size===1)elegido=1-[...bajas][0]
  }
  if(pruebas.length<2)continue
  if(elegido===null&&bajas.size===1&&hay(q.xs,grupo('queda disponible restante')))elegido=1-[...bajas][0]
  if(elegido===null||bajas.has(elegido))return salida(null,pruebas,'descarte sin alternativa confirmada')
  return salida(opciones[elegido].t,pruebas,'descarte entre opciones explícitas')
 }
 return null
}

// Dos grupos disjuntos de tamaño dos y una asignación comprobable
// determinan la asignación complementaria. Se exige que el reparto
// uno a uno y ambas partes estén expresados en el relato.
const posesivos=grupo('mio mia tuyo tuya suyo suya nuestro nuestra')
const reparto=grupo('uno una otro otra')
function porExclusion(q,fs){
 if(!q.color)return null
 const busca=q.xs.find(t=>posesivos.has(t.k)||t===q.actor)
 if(!busca)return null
 let colores,duenos
 const pruebas=[]
 for(const f of fs){
  const {xs}=f
  if(supuesto(xs)||incierto(xs)||niega(xs)||tiene(xs,'o'))continue
  const cs=xs.filter(esColor)
  const ds=xs.filter(t=>propio(t)||posesivos.has(t.k))
  if(cs.length===2&&tiene(xs,'y')&&xs.some(t=>t.n===2)&&cs[0].k!==cs[1].k){
   if(colores)return null
   colores=cs;pruebas.push(f)
  }else if(ds.length===2&&tiene(xs,'y')&&xs.filter(t=>reparto.has(t.k)).length===2&&ds[0].k!==ds[1].k){
   if(duenos)return null
   duenos=ds;pruebas.push(f)
  }
 }
 if(!colores||!duenos||!duenos.some(t=>t.k===busca.k))return null
 const opciones=[]
 for(const f of fs){
  const {xs}=f
  if(pruebas.includes(f)||supuesto(xs)||!xs.some(t=>t.v==='ser')||!tiene(xs,'de'))continue
  const d=unico(duenos.filter(t=>tiene(xs,t.k)))
  const c=unico(colores.filter(t=>tiene(xs,t.k)))
  if(!d||!c)continue
  if(incierto(xs)||niega(xs))return null
  opciones.push(d.k===busca.k?c:colores.find(t=>t!==c))
  pruebas.push(f)
 }
 if(!opciones.length)return null
 return salida(unico(opciones)?.t,pruebas,'exclusión en un reparto uno a uno')
}

export function eleccionDialogo73(pregunta,filas){
 if(typeof pregunta!=='string'||pregunta.length>600||!Array.isArray(filas)||!filas.length||filas.length>24||
   filas.some(f=>typeof f?.s!=='string'||f.s.length>1200||/[¿?\p{C}]/u.test(f.s)))return null
 const q=consulta(pregunta)
 if(!q)return null
 const fs=filas.map(f=>({...f,xs:leer(f.s)}))
 if(fs.some(f=>!f.xs.length||f.xs.some(t=>t.t.length>64)))return null
 const directo=revisar(q,fs)??retomar(q,fs)??porExclusion(q,fs)??actores(q,fs)??pendientes(q,fs)??citas(q,fs)
 if(directo)return directo
 const tablas=pares(fs)
 const paralela=tablas.map(t=>mismoRol(q,t,fs)).filter(Boolean)
 const propuestas=paralela.length?paralela:tablas.flatMap(t=>decidir(q,t,fs)??[])
 if(!propuestas.length)return candidatos(q,fs)
 if(new Set(propuestas.map(p=>p.valor)).size!==1)return null
 return propuestas.at(-1)
}
