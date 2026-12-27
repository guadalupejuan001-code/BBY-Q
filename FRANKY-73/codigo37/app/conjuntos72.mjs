// Conjuntos locales. Las etiquetas son palabras del turno con su grafía original.
// Las restricciones se aplican sobre índices, sin modificar los tokens del lector.
import {resultado} from './semrespuesta72.mjs'

const grupo=s=>new Set(s.split(' '))
const hay=(xs,g)=>xs.some(x=>g.has(x.k))
const verbo=(xs,g)=>xs.some(x=>g.has(x.v))
const indice=(xs,k)=>xs.findIndex(x=>x.k===k)
const unico=xs=>[...new Set(xs)]
const articulos=grupo('el la los las un una uno otra otro de del al en con a luego despues tambien')
const nexos=grupo('y e o u')
const incierto=grupo('si quizas quiza podria podrian parece posiblemente imagino supongo queria creia creo pienso quisiera')
const negativo=grupo('no nunca tampoco ni')
const interrogativo=grupo('que cual cuales quien quienes donde adonde')
const vacios=grupo('el los las la un una unos unas con de del en por para hay tengo cada mas sin ningun ninguno ninguna otro otra que le se me nos pero y e o u luego entonces aun ahora asi ese este estos esas estas cuando')
const orden=grupo('orden secuencia fila lista cola hilera sucesion turno turnos')
const secuencial=grupo('luego despues seguidamente')
const centra=grupo('medio media centro central mitad')
const borde=grupo('extremo extremos punta puntas')
const anteriores=grupo('antes delante anterior precede')
const posteriores=grupo('despues detras siguiente sigue')
const ordinales=['primer','segund','tercer','cuart','quint','sext','septim','octav','noven','decim']
const seleccion=grupo('llevar elegir seleccionar escoger comprar adquirir quedar tomar preferir')
const retirar=grupo('eliminar quitar retirar borrar abandonar salir cancelar rechazar excluir renunciar perder marchar')
const pendiente=grupo('falta faltan pendiente pendientes resta restan')
const realizar=grupo('meter traer llevar comprar coger recoger obtener conseguir completar tachar añadir terminar hacer guardar')
const hecho=grupo('traido llevado comprado cogido recogido obtenido conseguido completado tachado añadido terminado hecho guardado metido')
const reparto=grupo('repartir recibir dar entregar tocar corresponder tener llevar usar elegir asignar ocupar distribuir')
const distinto=grupo('distinto distinta distintos distintas diferente diferentes respectivos respectivas')
const asignado=grupo('dado dada dados dadas asignado asignada asignaron asigno corresponde toca entregado recibido')
const ancla=x=>['mi','conmigo'].includes(x.k)?'yo':x.k
const fuera=xs=>verbo(xs,retirar)||xs.some(x=>/^(descart|exclu|elimin|tach|retir|suprim|march|abandon|cancel|rechaz)/u.test(x.k))||
 hay(xs,grupo('se nos me'))&&(verbo(xs,grupo('ir'))||hay(xs,grupo('ir ido fue fueron fui')))
const rotulo=x=>x&&!vacios.has(x.k)&&!incierto.has(x.k)&&!negativo.has(x.k)&&!secuencial.has(x.k)
const leerPosicion=(xs,n)=>{
 const i=xs.findIndex(x=>/^(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|noven[oa]|decim[oa]|(?:ante)?penultim[oa]|ultim[oa])$/.test(x.k))
 if(i>=0){
  const k=xs[i].k
  const p=ordinales.findIndex(r=>k.startsWith(r))
  return p>=0?p:n-(k.startsWith('ante')?3:k.startsWith('pen')?2:1)
 }
 if(hay(xs,centra))return n%2?(n-1)/2:-1
 if(hay(xs,borde)){
  if(hay(xs,grupo('izquierda izquierdo')))return 0
  if(hay(xs,grupo('derecha derecho')))return n-1
 }
 const j=xs.findIndex(x=>['posicion','puesto','lugar'].includes(x.k))
 return j>=0&&xs[j+1]?.n>0?xs[j+1].n-1:null
}

function enumeraciones(f){
 // Cada coordinación une dos sintagmas contiguos. Una coma prolonga
 // la serie si separa etiquetas, sin absorber el encabezado de la lista.
 const {xs,cortes,inicios}=f,arcos=new Map()
 for(let i=1;i<xs.length;i++){
  const une=nexos.has(xs[i].k)
  if(!une&&(!cortes.has(i)||inicios.has(i)))continue
  let j=i+Number(une)
  while(articulos.has(xs[j]?.k))j++
  if(!rotulo(xs[i-1])||!rotulo(xs[j]))continue
  if(!une){
   if(xs[i-1].n>1&&!xs[j].n)continue
   const k=xs.slice(0,i).findLastIndex((x,z)=>cortes.has(z))
   if(k<0&&!nexos.has(xs[j+1]?.k)&&!cortes.has(j+1))continue
   if(k>=0&&xs.slice(k,i-1).some(x=>!articulos.has(x.k))&&!nexos.has(xs[j+1]?.k)&&!cortes.has(j+1))continue
  }
  arcos.set(i-1,j)
 }
 const salida=[],usados=new Set()
 for(let a of arcos.keys()){
  if(usados.has(a))continue
  let b=a
  const lista=[xs[a]]
  while(arcos.has(b)){b=arcos.get(b);usados.add(b);lista.push(xs[b])}
  if(cortes.has(a+1)&&lista.length>2&&xs.slice(0,a).some(x=>x.n===lista.length-1)){
   lista.shift();a++
  }
  if(lista.length>12||unico(lista.map(x=>x.k)).length!==lista.length)continue
  if(!xs.slice(a,b).some(x=>nexos.has(x.k))&&lista.length<3)continue
  salida.push({f,lista,a,b})
 }
 return salida
}
const nombres=lista=>lista.map(x=>x.t).join(', ')
function emitir(usadas,metodo,candidatas,tema,{prueba}){
 if(!candidatas.length)return null
 const filas=unico(usadas).sort((a,b)=>a.i-b.i||a.j-b.j)
 if(candidatas.length===1)return prueba(filas,metodo,candidatas[0].t,.77)
 const texto='Falta precisar '+tema+'. ¿Cuál de estas opciones corresponde, '+nombres(candidatas)+'?'
 return resultado('ambiguo',null,texto,prueba(filas,metodo,null).evidencia,0,texto)
}
const completo=(n)=>Array.from({length:n},(_,i)=>i)
const matriz=n=>completo(n).map(()=>new Set(completo(n)))
// Se fija cada posible respuesta y se intenta completar el resto mediante
// caminos aumentantes. No hace falta generar las n! permutaciones.
function posibles(dominios,preguntado){
 const n=dominios.length
 return [...dominios[preguntado]].filter(opcion=>{
  const dueno=Array(n).fill(-1)
  function asignar(i,vistos){
   for(const j of dominios[i]){
    if(vistos.has(j)||j===opcion)continue
    vistos.add(j)
    if(dueno[j]===-1||asignar(dueno[j],vistos)){dueno[j]=i;return true}
   }
   return false
  }
  return dominios.every((_,i)=>i===preguntado||asignar(i,new Set()))
 })
}
function repartoUnico(filas,listas,q,api){
 const ley=filas.find(f=>!hay(f.xs,negativo)&&!hay(f.xs,incierto)&&(
  indice(f.xs,'cada')>=0&&(hay(f.xs,distinto)||f.xs.some(x=>x.n===1))||
  hay(f.xs,distinto)&&verbo(f.xs,reparto)||indice(f.xs,'respectivamente')>=0))
 if(!ley)return null
 const origenes=listas.filter(l=>l.lista.some(x=>indice(q,x.k)>=0))
 if(origenes.length!==1)return null
 const {f,lista}=origenes[0],n=lista.length
 const otras=listas.filter(l=>l.lista.length===n&&l.lista.every(x=>indice(lista,x.k)<0))
 if(otras.length!==1||q.filter(x=>indice(lista,x.k)>=0).length!==1)return null
 const {f:g,lista:valores}=otras[0]
 if(![f,g,ley].some(h=>verbo(h.xs,reparto)||hay(h.xs,distinto)))return null
 if(!verbo(q,reparto)&&!hay(q,asignado)&&!q.some(x=>x.v&&ley.xs.some(y=>y.v===x.v))&&
    !(q[0]?.k==='con'&&q[1]?.k==='que'))return null
 const meta=lista.findIndex(x=>indice(q,x.k)>=0)
 const usadas=[f,g,ley],d=matriz(n)
 if(indice(ley.xs,'respectivamente')>=0)for(let i=0;i<n;i++)d[i]=new Set([i])
 for(const h of filas){
  if(h===f||h===g||hay(h.xs,incierto))continue
  for(const xs of h.partes){
   const i=lista.findIndex(x=>indice(xs,x.k)>=0),j=valores.findIndex(x=>indice(xs,x.k)>=0)
   if(i<0||j<0||!verbo(xs,reparto)&&!hay(xs,asignado)&&!xs.some(x=>x.v&&ley.xs.some(y=>x.v===y.v)))continue
   if(xs.filter(x=>indice(lista,x.k)>=0).length!==1||xs.filter(x=>indice(valores,x.k)>=0).length!==1)return null
   if(hay(xs,negativo))d[i].delete(j)
   else for(const v of d[i])if(v!==j)d[i].delete(v)
   usadas.push(h)
  }
 }
 return emitir(usadas,'asignación sin repetición',posibles(d,meta).map(i=>valores[i]),'el reparto de '+lista[meta].t,api)
}

function aplicarCambios(f,filas,d,usadas){
 const reglas=new Map(),n=d.length
 for(const h of filas){
  const j=h.xs.findIndex(x=>/^(intercambi|permut|canje)/.test(x.k))
  if(j<0||hay(h.xs,negativo)||hay(h.xs,incierto))continue
  const etiqueta=h.xs[j-1]
  if(!etiqueta)return false
  const orden=h.xs.slice(j+1),pos=hay(orden,borde)?[0,n-1]:
    orden.map(x=>leerPosicion([x],n)).filter(i=>i!==null)
  if(pos.length!==2||pos.some(i=>i<0||i>=n)||reglas.has(etiqueta.k))return false
  reglas.set(etiqueta.k,{pos,h})
 }
 if(!reglas.size)return true
 for(const h of filas.slice(filas.indexOf(f)+1)){
  if(hay(h.xs,negativo)||hay(h.xs,incierto))continue
  for(const x of h.xs){
   const r=reglas.get(x.k)
   if(!r||h===r.h)continue
   const [i,j]=r.pos
   ;[d[i],d[j]]=[d[j],d[i]]
   usadas.push(r.h,h)
  }
 }
 return true
}

function posicion({f,lista,a,b},filas,q,api,contexto){
 const n=lista.length
 if(hay(f.xs,incierto))return null
 let p=leerPosicion(q,n)
 const previa=hay(q,anteriores),posterior=hay(q,posteriores)
 const usadas=[f],d=matriz(n)
 const fijo=hay(f.xs,grupo('orden secuencia lista'))||hay(f.xs,secuencial)||
  indice(f.xs,'izquierda')>=0&&indice(f.xs,'derecha')>=0
 const libre=hay(f.xs,grupo('desordenados desordenadas desconozco ignoro azar'))||hay(f.xs,negativo)
 let seleccionada=false
 if(p===null&&!previa&&!posterior){
  const eligen=filas.filter(h=>h!==f&&verbo(h.xs,seleccion)&&!hay(h.xs,negativo)&&
    !hay(h.xs,incierto)&&leerPosicion(h.xs,n)!==null)
  if(eligen.length!==1||!verbo(q,seleccion)&&!api.tema(q,f.xs))return null
  if(!fijo&&!hay(f.xs,orden)&&!hay(f.xs.slice(a,b),secuencial))return null
  p=leerPosicion(eligen[0].xs,n)
  usadas.push(eligen[0]);seleccionada=true
 }
 if(!fijo&&!hay(f.xs,orden)||hay(f.xs,secuencial)&&!seleccionada&&!hay(f.xs,orden))return null
 const suprimidos=new Set()
 let restricciones=0
 for(const h of filas){
  if(h===f||hay(h.xs,incierto))continue
  const ids=lista.map((x,i)=>indice(h.xs,x.k)>=0?i:-1).filter(i=>i>=0)
  if(!ids.length)continue
  if(fuera(h.xs)&&!hay(h.xs,negativo)){
   for(const i of ids)suprimidos.add(i)
   usadas.push(h);continue
  }
  const z=leerPosicion(h.xs,n)
  if(z===null&&!hay(h.xs,borde))continue
  if(z!==null&&(z<0||z>=n||ids.length!==1))return null
  const puestos=z===null?[0,n-1]:[z]
  for(const i of ids)for(let j=0;j<n;j++)if(puestos.includes(j)===hay(h.xs,negativo))d[j].delete(i)
  restricciones++;usadas.push(h)
 }
 if(!libre&&(fijo||!restricciones))for(const [i,dom] of d.entries()){
  const inversa=indice(f.xs,'derecha')>=0&&indice(f.xs,'derecha')<indice(f.xs,'izquierda')
  for(const j of dom)if(j!==(inversa?n-1-i:i))dom.delete(j)
 }
 if(!aplicarCambios(f,contexto,d,usadas))return null
 if(suprimidos.size||previa||posterior){
  if(d.some(s=>s.size!==1))return null
  const actual=d.map(s=>[...s][0]).filter(i=>!suprimidos.has(i))
  if(previa||posterior){
   const refs=actual.map((i,j)=>q.some(x=>ancla(x)===lista[i].k)?j:-1).filter(j=>j>=0)
   if(refs.length!==1||previa===posterior)return null
   p=refs[0]+(previa?-1:1)
  }else p=leerPosicion(q,actual.length)
  if(p===null||actual[p]===undefined)return null
  return emitir(usadas,'orden tras retiradas',[lista[actual[p]]],'el orden',api)
 }
 if(p<0||p>=n||!seleccionada&&q.some(x=>indice(lista,x.k)>=0))return null
 return emitir(usadas,'restricciones de posición',posibles(d,p).map(i=>lista[i]),'el orden de la lista',api)
}

function descarte({f,lista},filas,q,api){
 const tarea=hay(q,pendiente)
 const acompanante=indice(q,'con')>=0&&indice(q,'quien')>=0&&indice(f.xs,'con')>=0&&api.tema(q,f.xs)
 const destino=indice(q,'adonde')>=0||indice(q,'donde')>=0&&verbo(q,grupo('ir viajar'))
 const optativa=hay(f.xs,grupo('opciones alternativas posibilidades destinos candidatos candidatas solo unicos unicas quedan elegir escoger'))
 const pregunta=hay(q,grupo('queda quedan sobra sobran disponible disponibles posible posibles'))
 const otras=hay(q,grupo('bien mejor sirve vale adecuado adecuada corresponde'))
 if(!tarea&&!acompanante&&!pregunta&&!otras&&!(optativa&&(destino||verbo(q,seleccion)||indice(q,'cual')>=0)))return null
 if(hay(f.xs,negativo)||hay(f.xs,incierto))return null
 const vivos=new Set(lista),usadas=[f]
 for(const h of filas){
  if(h===f||hay(h.xs,incierto))continue
  const k=h.xs.findIndex(x=>['porque','pues','aunque','pero'].includes(x.k))
  const xs=h.xs.slice(0,k<0?undefined:k)
  const aludidos=lista.filter(x=>indice(xs,x.k)>=0)
  if(!aludidos.length)continue
  const otro=hay(xs,grupo('otro otra'))&&hay(xs,grupo('bien perfecto perfecta ideal mejor'))
  const no=hay(xs,negativo)
  const baja=acompanante&&(no&&verbo(xs,grupo('ir venir poder acompañar'))||
    verbo(xs,grupo('quedar'))&&indice(xs,'casa')>=0)
  if(!baja&&(no||!fuera(xs)&&!(tarea&&(verbo(xs,realizar)||hay(xs,hecho)))&&!(otras&&otro)))continue
  for(const x of aludidos)vivos.delete(x)
  usadas.push(h)
 }
 if(usadas.length===1)return null
 return emitir(usadas,tarea?'tareas pendientes':'eliminación de opciones',[...vivos],'la opción restante',api)
}

function cardinalidad({f,lista},filas,q,api){
 const k=f.xs.findIndex(x=>['justo','exactamente','precisamente'].includes(x.k))
 const n=f.xs[k+1]?.n
 if(k<0||!n||n>lista.length||hay(f.xs,negativo)||!hay(f.xs,grupo('solo solamente quien debe requiere permite'))||!verbo(q,grupo('poder'))||!f.xs.slice(0,k).some(x=>x.v&&x.v!=='poder'&&q.some(y=>y.v===x.v)))return null
 const sujetos=q.filter(x=>!x.v&&!vacios.has(x.k))
 if(sujetos.length!==1)return null
 const conocidas=new Map(),usadas=[f]
 let cerrado=false
 for(const h of filas){
  if(h===f||indice(h.xs,sujetos[0].k)<0||hay(h.xs,incierto))continue
  if(!verbo(h.xs,grupo('tener recibir llevar poner obtener portar conseguir poseer dar guardar')))continue
  const neg=hay(h.xs,negativo)
  if(neg&&indice(h.xs,'mas')>=0&&api.tema(f.xs,h.xs)){cerrado=true;usadas.push(h);continue}
  for(const x of lista)if(indice(h.xs,x.k)>=0){
   if(conocidas.get(x)===neg)return null
   conocidas.set(x,!neg);usadas.push(h)
  }
 }
 if(!conocidas.size)return null
 const min=[...conocidas.values()].filter(Boolean).length,max=min+(cerrado?0:lista.length-conocidas.size)
 if(min<=n&&max>=n&&min!==max){
  const texto='Falta saber qué más tiene '+sujetos[0].t+'. ¿Tiene también '+nombres(lista.filter(x=>!conocidas.has(x)))+'?'
  return resultado('ambiguo',null,texto,api.prueba(usadas,'cardinalidad',null).evidencia,0,texto)
 }
 return api.prueba(unico(usadas),'cardinalidad de un conjunto cerrado',min===n?'Sí':'No',.74)
}

export function conjuntos72(filas,q,api){
 if(!filas.length||!q.length||hay(q,negativo)||hay(q,incierto)||q.some(x=>x.k.startsWith('cuant')))return null
 const abierta=hay(q,interrogativo)
 if(!abierta&&!verbo(q,grupo('poder')))return null
 if(!filas.some(f=>/[,]|\b(?:y|o|e|u)\b/iu.test(f.s)))return null
 const contexto=filas.map(f=>{
  const xs=[],cortes=new Set(),inicios=new Set(),partes=[]
  for(const s of f.s.split(/([,;:])/u)){
   if([',',':',';'].includes(s)){
    cortes.add(xs.length)
    if(s!==',')inicios.add(xs.length)
    continue
   }
   const p=api.leer(s)
   xs.push(...p)
   let inicio=0
   for(const [i,x] of p.entries())if(['y','pero','e'].includes(x.k)){
    partes.push(p.slice(inicio,i));inicio=i+1
   }
   partes.push(p.slice(inicio))
  }
  return {...f,xs,cortes,inicios,partes}
 })
 const listas=contexto.flatMap(enumeraciones)
 if(!listas.length||listas.length>12)return null
 const r=abierta&&repartoUnico(contexto,listas,q,api)
 if(r)return r
 const opciones=[]
 for(const l of listas){
  const resto=contexto.slice(contexto.indexOf(l.f))
  const candidata=abierta?posicion(l,resto,q,api,contexto)??descarte(l,resto,q,api):cardinalidad(l,resto,q,api)
  if(candidata)opciones.push(candidata)
 }
 return opciones.length===1?opciones[0]:null
}
