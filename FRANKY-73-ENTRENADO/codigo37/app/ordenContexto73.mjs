// Inferencia con el orden parcial declarado en un hilo. Las unidades
// son símbolos locales. No se presupone un orden alfabético o cronológico.
import {grupo,ordinales,articulo,negacion,esColor} from './semlexico72.mjs'
import {recursosRelato72 as api} from './relato72.mjs'
const leer=api.leer
const funcion=grupo('lo le se el la los las un una uno de del al o y con en a por se es son hay de que ese esa esta este su hasta hacia para entre luego despues antes viene')
const senal=grupo('orden secuencia fila serie lista ordenados ordenadas turnos posiciones ordenan sucesion')
const duda=grupo('perdido perdio ignoramos ignoro desconozco decidiendo pendiente aleatorio azar desconoce sorteo nadie desconocido incierto incierta desordenado duda')
const detras=grupo('antes anterior precedente precede retrocede ayer izquierda arriba')
const delante=grupo('siguiente despues sigue avanza mañana derecha abajo')
const fecha=grupo('hoy ayer mañana anteayer anoche')
const cierre=grupo('ultimo ultima')
const prop=grupo('posicion lugar turno puesto numero')
const cambio=grupo('vuelve regresa devuelve reinicia reiniciar retorna restablece deja fija pone')
const secuenciador=grupo('orden derecha izquierda arriba abajo primero primera siguiente despues antes luego serie')
const intercambia=grupo('intercambiaron intercambian intercambio permutan permutaron cambiaron')
const existe=(ts,set)=>ts.some(t=>set.has(t.k))
const con=(ts,k)=>ts.some(t=>t.k===k)
const unico=ts=>[...new Set(ts)]
const indice=t=>t.k==='primer'?0:ordinales.indexOf(t.k.replace(/a$/u,'o'))
const valida=t=>t&&!funcion.has(t.k)&&!articulo.has(t.k)&&!negacion.has(t.k)
const finitos=t=>Number.isInteger(t.n)&&t.n>=1&&t.n<=24
const cita=f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo:'recorrido de relaciones de orden'})
function final(fs,valor,camino=[]){
 const evidencia=fs.map(cita)
 if(!valor)return {estado:'desconocido',valor:null,confianza:0,evidencia,decisivo:true,
  texto:'No se puede determinar con los datos disponibles. ¿Puedes confirmar el orden y el punto de partida?'}
 return {estado:'hipotesis',valor,texto:valor+'.',confianza:.69,evidencia,camino,decisivo:true}
}
function arcos(ts){
 const pares=[]
 for(let i=1;i<ts.length-1;i++){
  const a=ts[i-1],b=ts[i+1]
  if(['a','hacia','hasta'].includes(ts[i].k)&&valida(a)&&valida(b)&&a.k!==b.k)pares.push([a,b])
 }
 if(pares.length<2)return null
 const valores=new Map(pares.flat().map(t=>[t.k,t.t]))
 const pasos=new Map(pares.map(([a,b])=>[a.k,b.k]))
 if(valores.size>pasos.size+1||pasos.size!==pares.length||new Set(pasos.values()).size!==pares.length)return null
 // Debe ser una sola cadena o ciclo, sin bifurcaciones ni nodos aislados.
 const origen=[...valores.keys()].find(k=>![...pasos.values()].includes(k))??pares[0][0].k
 const vistos=new Set()
 for(let k=origen;k&&!vistos.has(k);k=pasos.get(k))vistos.add(k)
 if(vistos.size!==valores.size)return null
 return {pasos,valores}
}
const menciones=(ts,valores)=>ts.filter(t=>valores.has(t.k)).map(t=>t.k)
function avance(ts){
 const siguientes=ts.filter(t=>delante.has(t.k)),anteriores=ts.filter(t=>detras.has(t.k))
 const magnitud=ts.find(finitos)?.n??1
 if(con(ts,'anteayer'))return -2
 if(con(ts,'pasado')&&con(ts,'mañana'))return 2
 if(!!siguientes.length===!!anteriores.length)return null
 return (siguientes.length?1:-1)*magnitud
}
function operar(fs,j,red,q){
 const {pasos,valores}=red
 const sigue=avance(q)
 const datos=fs.slice(j+1)
 let pos=null
 const camino=[]
 // Una definición de transición puede nombrar el evento que la activa.
 // El mismo nombre debe reaparecer después del estado inicial.
 const verbos=grupo('cambia mueve transforma hace lleva cambia adelanta avanza convierte')
 const regla=fs[j].ts
 const k=regla.findIndex(t=>verbos.has(t.k))
 const disparador=k>0?regla.slice(0,k).filter(valida).at(-1)?.k:null
 const eventos=new Map()
 for(const {ts} of datos){
  const ids=unico(menciones(ts,valores))
  const v=ts.findIndex(t=>cambio.has(t.k))
  if(v>0&&ids.length===1&&!pos){
   const nombre=ts.slice(0,v).filter(valida).at(-1)?.k
   if(nombre)eventos.set(nombre,ids[0])
   continue
  }
  if(ids.length>1)return final(fs.slice(j),null)
  if(ids.length===1){
   if(pos&&pos!==ids[0]&&!existe(ts,fecha))return null
   pos=ids[0];camino.push(valores.get(pos))
   continue
  }
  if(!pos||!disparador)continue
  for(const [i,t] of ts.entries()){
   if(!eventos.has(t.k)&&t.k!==disparador)continue
   if(existe(ts,negacion))return null
   const despues=ts[i+1],antes=ts[i-1]?.k==='de'?ts[i-3]:ts[i-1]
   const rep=despues&&finitos(despues)&&ts[i+2]?.k==='veces'?despues.n:antes&&finitos(antes)?antes.n:1
   for(let n=0;n<rep;n++){
    pos=eventos.get(t.k)??pasos.get(pos)
    if(!pos||camino.length>80)return null
    camino.push(valores.get(pos))
   }
  }
 }
 const fijado=unico(menciones(q,valores))
 if(fijado.length===1)pos=fijado[0]
 if(!pos||fijado.length>1)return null
 if(existe(datos.flatMap(f=>f.ts),duda))return final(fs.slice(j),null)
 if(sigue!==null){
  const recorrer=sigue<0?new Map([...pasos].map(([a,b])=>[b,a])):pasos
  for(let i=0;i<Math.abs(sigue);i++){
   pos=recorrer.get(pos)
   if(!pos)return final(fs.slice(j),null)
   camino.push(valores.get(pos))
  }
 }else if(camino.length<2)return null
 return final(fs.slice(j),valores.get(pos),camino)
}
function lista(f){
 // Extraer el último núcleo de cada miembro de una enumeración explícita.
 const bloques=f.s.split(/\s*(?:[,;]|\s+[ye]\s+)\s*/iu).map(leer)
 if(bloques.length<2||bloques.length>10)return null
 const medio=bloques.findIndex(a=>existe(a,senal))
 let desde=medio>=0?medio:0
 const ultimo=bloques[desde].at(-1)
 if(!ultimo||senal.has(ultimo.k)||funcion.has(ultimo.k))desde++
 const xs=bloques.slice(desde)
 if(xs.length<2||xs.slice(1).some(a=>a.filter(valida).length!==1))return null
 const elementos=xs.map(a=>a.filter(valida).at(-1))
 if(elementos.some(t=>!t||senal.has(t.k))||unico(elementos.map(t=>t.k)).length!==elementos.length)return null
 return elementos
}
function lineal(fs,j,q){
 const f=fs[j],ts=f.ts
 if(existe(ts,intercambia))return null
 const orden=lista(f)
 if(!orden)return null
 const direccion=ts.filter(t=>['derecha','izquierda','arriba','abajo'].includes(t.k))
 const resto=fs.slice(j+1),eleccion=resto.flatMap(x=>x.ts)
 if(direccion.length===2&&detras.has(direccion.at(-1).k))orden.reverse()
 const pertinente=con(q,'color')?orden.every(esColor):true
 if(!pertinente)return null
 const especifica=existe(ts,senal)||direccion.length===2||existe(ts,secuenciador)
 const ids=new Set(orden.map(t=>t.k))
 const refs=unico(menciones(q,ids))
 const indiceQ=q.findIndex(t=>indice(t)>=0||cierre.has(t.k))
 const selector=indiceQ>=0?q[indiceQ]:eleccion.findLast(t=>indice(t)>=0||t.k==='ultimo'||t.k==='ultima')
 if(!selector&&!refs.length&&!existe(q,prop))return null
 if(existe(eleccion,duda)||existe(ts,duda)||existe(ts,negacion))return especifica?final(fs.slice(j),null):null
 if(!especifica)return null
 for(const {ts:otros} of resto){
  if(!existe(otros,intercambia))continue
  const [a,b,...mas]=unico(menciones(otros,ids))
  if(!a||!b||mas.length)return final(fs.slice(j),null)
  const u=orden.findIndex(t=>t.k===a),v=orden.findIndex(t=>t.k===b)
  const anterior=orden[u]
  orden[u]=orden[v];orden[v]=anterior
 }
 const mov=avance(q)
 let pos=null
 if(refs.length===1&&mov!==null)pos=orden.findIndex(t=>t.k===refs[0])+mov
 else if(selector&&refs.length===0)pos=cierre.has(selector.k)?orden.length-1:indice(selector)
 else if(con(q,'medio')||con(q,'centro'))pos=orden.length%2?Math.floor(orden.length/2):null
 else if(existe(q,prop)&&refs.length===1)return final(fs.slice(j),String(1+orden.findIndex(t=>t.k===refs[0])))
 else return null
 return final(fs.slice(j),orden[pos]?.t??null,orden.map(t=>t.t))
}
export function ordenContexto73(pregunta,filas){
 const q=leer(pregunta)
 if(existe(q,negacion)||q.some(t=>['cree','segun','si','supone','dice','piensa'].includes(t.k)))return null
 const fs=filas.slice(-10).map(f=>({...f,ts:leer(f.s)}))
 const relativo=precedencias(fs,q)??restriccion(fs,q)??emparejar(fs,q)
 if(relativo)return relativo
 for(let j=fs.length-1;j>=0;j--){
  const f=fs[j]
  if(f.ts.length>65)continue
  const red=arcos(f.ts)
  if(red){
   const r=operar(fs,j,red,q)
   if(r)return r
  }
  if(existe(f.ts,secuenciador)||existe(f.ts,senal)){
   const r=lineal(fs,j,q)
   if(r)return r
  }
 }
 return null
}

// Posiciones por cierre transitivo. Mantener todas las extensiones
// compatibles del orden evita elegir un ganador por orden de mención.
const inferior=grupo('antes delante encima precede supera precedio mayor mas')
const superior=grupo('despues detras debajo sigue menor menos')
const nombre=t=>valida(t)&&/^\p{Lu}/u.test(t.t)&&!['tanto','entre','de','y','hoy','sin','la','cuando','por','ayer','primero','luego','antes','despues','segun'].includes(t.k)
function precedencias(fs,q){
 const universo=new Map(),aristas=[]
 let puestos=null
 const incluye=t=>universo.set(t.k,t.t)
 for(const f of fs){
  const ts=f.ts
  if(ts.length>46)continue
  const i=ts.findIndex(t=>inferior.has(t.k)||superior.has(t.k))
  if(i>0&&!existe(ts,negacion)){
   const a=ts.slice(0,i).filter(nombre),b=ts.slice(i+1).filter(nombre)
   if(!a.length||!b.length||a.length>3||b.length>3)continue
   for(const t of [...a,...b])incluye(t)
   for(const x of a)for(const y of b)aristas.push(inferior.has(ts[i].k)?[x.k,y.k]:[y.k,x.k])
  }else if(con(ts,'y')&&ts.filter(nombre).length>=3){
   const propuestos=ts.filter(nombre)
   if(!puestos||puestos.length<propuestos.length)puestos=propuestos
  }
 }
 if(aristas.length<2||universo.size>12)return null
 if(puestos){
  const primero=puestos.findIndex(t=>universo.has(t.k))
  if(primero>=0&&puestos.slice(primero).filter(t=>universo.has(t.k)).length>=2)
   puestos.slice(primero).forEach(incluye)
 }
 const num=ts=>{
  const p=ts.find(t=>indice(t)>=0||t.k==='ultimo'||t.k==='ultima')
  if(p)return cierre.has(p.k)?universo.size-1:indice(p)
  return null
 }
 let meta=num(q)
 if(meta===null){
  const regla=fs.find(f=>num(f.ts)!==null&&f.ts.filter(t=>valida(t)&&con(q,t.k)&&!prop.has(t.k)).length>=2)
  if(!regla)return null
  meta=num(regla.ts)
 }
 const ids=[...universo.keys()],cierreOrden=new Map(ids.map(k=>[k,new Set()]))
 for(const [a,b] of aristas)cierreOrden.get(a).add(b)
 for(const i of ids)for(const k of ids){
  const actuales=cierreOrden.get(k)
  if(actuales.has(i))for(const j of cierreOrden.get(i))actuales.add(j)
 }
 if(ids.some(k=>cierreOrden.get(k).has(k)))return {...final(fs,null),estado:'contradiccion',texto:'Hay una contradicción. Las precedencias forman un ciclo.'}
 const rangos=ids.map(k=>({nombre:universo.get(k),
  min:ids.filter(j=>cierreOrden.get(j).has(k)).length,max:ids.length-1-cierreOrden.get(k).size}))
 const validos=rangos.filter(t=>t.min<=meta&&t.max>=meta)
 return final(fs,validos.length===1?validos[0].nombre:null,rangos)
}

// Las tablas de asignación conservan columnas de símbolos que aparecen
// también en una segunda oración. Se pueden componer en ambas direcciones.
const comunes=grupo('este esta el la ese otro otra una uno cada es son los las una de que se un unos unas por en del al con tiene para como guarda llama lleva propio propia su sus')
const raizUtil=t=>valida(t)&&!comunes.has(t.k)&&!t.v&&!cierre.has(t.k)&&indice(t)<0
function tabla(f,resto,q){
 if(!con(f.ts,'y')||existe(f.ts,intercambia)||existe(f.ts,negacion))return null
 const segmentos=f.s.split(/\s*(?:,|\s+y\s+)\s*/iu).map(s=>leer(s).filter((t,i,a)=>nombre(t)||raizUtil(t)||valida(t)&&!comunes.has(t.k)&&(a[i-1]?.k==='de'||a[i-1]?.k==='es'||articulo.has(a[i-1]?.k)||i===a.length-1)))
 if(segmentos.length>8||segmentos.some(xs=>xs.length<2))return null
 const datos=segmentos.map(xs=>{
  const otros=segmentos.filter(z=>z!==xs)
  const dif=xs.filter(t=>otros.every(z=>!con(z,t.k)))
  const relevantes=dif.filter(t=>resto.some(u=>con(u.ts,t.k))||con(q,t.k))
  if(relevantes.length===2&&relevantes.includes(dif.at(-1)))return relevantes
  if(relevantes.length>=2&&dif.at(-1)){
   const otros=relevantes.filter(t=>t!==dif.at(-1))
   const fuerte=otros.find(nombre)??otros.findLast(t=>con(q,t.k)&&resto.some(f=>existe(f.ts,intercambia)&&con(f.ts,t.k)))
   return [fuerte??otros.at(-1),dif.at(-1)]
  }
  if(relevantes.length===1&&dif.at(-1)!==relevantes[0])return [relevantes[0],dif.at(-1)]
  return dif.slice(-2)
 })
 if(datos.some(z=>z.length!==2||z[0].k===z[1].k))return null
 return {datos,f}
}
function emparejar(fs,q){
 const tablas=fs.map(f=>tabla(f,fs.filter(x=>x!==f),q)).filter(Boolean)
 const resultado=[]
 for(const a of tablas)for(const b of tablas){
  if(a===b||a.datos.length!==b.datos.length)continue
  for(const u of [0,1])for(const v of [0,1]){
   const mitad=new Set(a.datos.map(xs=>xs[u].k))
   if(!b.datos.every(xs=>mitad.has(xs[v].k)))continue
   const clave=new Map(a.datos.map(xs=>[xs[1-u].k,xs[u].k]))
   const salida=new Map(b.datos.map(xs=>[xs[v].k,xs[1-v].t]))
   const resto=fs.slice(fs.indexOf(a.f)+1).filter(f=>f!==b.f)
   let ids=unico(menciones(q,clave)),cambios=0,asociado=false
   const prueba=[a.f,b.f]
   for(const f of resto){
    const ks=unico(menciones(f.ts,clave))
    if(existe(f.ts,intercambia)){
     if(ks.length!==2){if(ks.length)return final([...prueba,f],null);continue}
     const [i,j]=ks,t=clave.get(i)
     clave.set(i,clave.get(j));clave.set(j,t)
     cambios++;prueba.push(f)
    }else if(!ids.length&&ks.length===1&&f.ts.some(t=>(cierre.has(t.k)||indice(t)>=0)&&con(q,t.k))){
     ids=ks;asociado=true;prueba.push(f)
    }
   }
   if(ids.length!==1||!cambios&&!asociado)continue
   if(!q.some(t=>raizUtil(t)&&con(b.f.ts,t.k)))continue
   const z=clave.get(ids[0])
   resultado.push(final(prueba,salida.get(z),[ids[0],z,salida.get(z)]))
  }
 }
 return resultado.length&&unico(resultado.map(r=>r.valor)).length===1?resultado[0]:null
}
function restriccion(fs,q){
 // Identificar una persona por las condiciones que satisface. La
 // coincidencia de un atributo común no discrimina entre candidatos.
 if(!con(q,'quien'))return null
 const definicion=fs.find(f=>f.ts.some(t=>['unico','unica'].includes(t.k))&&f.ts.some(t=>raizUtil(t)&&con(q,t.k)))
 if(!definicion)return null
 const opciones=fs.find(f=>f!==definicion&&con(f.ts,'y')&&f.ts.filter(nombre).length===2&&f.ts.some(t=>['unicos','unicas','ambos','ambas','dos'].includes(t.k)))
 if(!opciones)return null
 const nombres=opciones.ts.filter(nombre),ids=new Set(nombres.map(t=>t.k))
 const aceptables=new Set(ids)
 let resuelta=false
 for(const f of fs){
  if(f===definicion||f===opciones||!con(f.ts,'y')||!nombres.every(t=>con(f.ts,t.k)))continue
  const grupos=f.s.split(/\s+y\s+/iu).map(leer)
  const descripciones=grupos.map(xs=>({id:menciones(xs,ids)[0],rasgo:xs.at(-1)}))
  if(descripciones.length!==2||descripciones.some(d=>!d.id||!d.rasgo||ids.has(d.rasgo.k)))continue
  const comparte=descripciones.filter(d=>con(definicion.ts,d.rasgo.k))
  if(comparte.length!==1)continue
  for(const d of descripciones)if(!comparte.includes(d))aceptables.delete(d.id)
  resuelta=true
 }
 return final(fs,resuelta&&aceptables.size===1?nombres.find(t=>aceptables.has(t.k)).t:null)
}
