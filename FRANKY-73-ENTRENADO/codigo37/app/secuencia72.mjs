// Operaciones sobre secuencias y medidas. Las etiquetas, aristas y valores
// salen del hilo actual, con argumentos y unidades separados del predicado.
const grupo=s=>new Set(s.split(' '))
const cualquier=(xs,g)=>xs.some(x=>g.has(x.k))
const ultimo=a=>a.at(-1)
const nombres=grupo('primero primera primer segundo segunda tercer tercero tercera cuarto cuarta quinto quinta sexto sexta ultimo ultima')
const ciclos=grupo('ciclo ciclico ciclica circular rueda anillo ronda repite repetir vuelve vuelta principio')
const avanzar=grupo('avanzar girar mover cambiar seguir saltar tocar sonar suceder pulsar dar pasar caminar recorrer')
const inversas=grupo('atras anterior retrocede vuelve retrocedo retroceder')
const situaciones=grupo('inicio principio comienza empieza empiezo parte inicialmente arranca partida ahora estoy estamos esta hoy arranco salgo')
const sinPeso=grupo('el los las la al desde a en con por para un una de del lo mi su se entonces lugar posicion orden ese esa fila primero final son estan hay quedan aparece aparecen esta')
const giros=grupo('vez veces pasos paso turnos turno saltos salto movimiento movimientos')
const riesgo=grupo('no sin tampoco salvo excepto si quizas podria queria parece puede cree misma mismo nunca cada')
const recibe=grupo('llegar incorporar ganar entrar comprar añadir recoger recibir obtener nacer sumar adquirir conseguir agregar recuperar encontrar traer')
const entrega=grupo('salir ir dar eliminar entregar perder consumir regalar vender sacar desaparecer gastar retirar restar morir romper usar comer repartir enviar prestar caer')
const inventario=grupo('haber quedar llevar poseer contener tener contar empezar comenzar guardar reunir juntar ser')
const medida=grupo('costar valer equivaler producir rendir necesitar incluir contener requerir')
const ocupa=grupo('minuto segundo hora dia semana mes año metro kilometro')
const quitar=grupo('a al un una unas unos el las la los se mi yo del le me en de')
function cantidad(xs){
 return xs.findIndex(x=>x.n!==null&&!['un','una'].includes(x.k))
}
function ordinal(x){
 if(!x)return null
 if(x.k==='ultimo'||x.k==='ultima')return -1
 if(x.n>0)return x.n-1
 const v=['primer','segund','tercer','cuart','quint','sext'].findIndex(t=>x.k.startsWith(t))
 return v<0?null:v
}
function paresOrdenados(xs){
 // Aristas nombradas explícitamente, sin asumir que la última se cierra.
 const arcos=[]
 for(let i=0;i+3<xs.length;i++){
  if(!['de','desde','del'].includes(xs[i].k))continue
  const j=xs.findIndex((x,k)=>k>i+1&&k<=i+5&&['a','al','hasta','hacia'].includes(x.k))
  const a=xs.slice(i+1,j).filter(x=>!sinPeso.has(x.k)&&!['pasar','ir','cambiar'].includes(x.v))
  const b=xs.slice(j+1).find(x=>!sinPeso.has(x.k))
  if(j>=0&&a.length===1&&b)arcos.push([a[0],b])
 }
 return arcos
}
function enumerar(s,leer){
 const trozos=s.split(/,|\s+(?:y|e)\s+/u).map(leer)
 if(trozos.length<3||trozos.length>24||trozos.some(x=>!x.length))return null
 const primero=ultimo(trozos[0])
 const resto=trozos.slice(1).map(a=>a.filter(x=>!sinPeso.has(x.k)))
 if(resto.some(a=>a.length!==1)||sinPeso.has(primero.k))return null
 return [primero,...resto.flat()]
}
function recorrer(filas,q,{leer,prueba,igual,tema}){
 const corpus=filas.flatMap(f=>f.xs)
 let pasos=[],arcos=[],lista,origen,fuente
 for(const f of filas){
  const r=paresOrdenados(f.xs)
  if(r.length)arcos.push(...r)
  const l=enumerar(f.s,leer)
  if(l){lista=l;fuente=f}
 }
 if(!arcos.length&&lista&&cualquier(corpus,ciclos)){
  arcos=lista.map((x,i)=>[x,lista[(i+1)%lista.length]])
 }
 if(arcos.length>=2){
  const mapa=new Map(),valores=new Map()
  const reves=cualquier(q,inversas)||filas.some(f=>cualquier(f.xs,inversas)&&cualquier(f.xs,giros))
  for(let [x,y] of arcos){
   if(reves)[x,y]=[y,x]
   if(mapa.has(x.k)&&mapa.get(x.k).k!==y.k)return null
   mapa.set(x.k,y);valores.set(x.k,x);valores.set(y.k,y)
  }
  for(const f of [...filas,{xs:q}]){
   const {xs}=f
   if(paresOrdenados(xs).length||f===fuente)continue
   if(cualquier(xs,riesgo))continue
   if(cualquier(xs,situaciones)){
    const pos=xs.filter(x=>valores.has(x.k))
    if(pos.length===1){origen=pos[0];pasos=[]}
   }
   if(!origen)continue
   for(const [i,x] of xs.entries())if(x.n!==null&&x.n>=0&&x.n<=10000&&(
     giros.has(xs[i+1]?.k)||xs.some(t=>avanzar.has(t.v))&&
       (x.n>1||xs[i+1]&&corpus.some((y,k)=>y.k==='cada'&&igual(corpus[k+1]??{},xs[i+1]))))){
    pasos.push(x.n)
   }
  }
  if(origen&&(pasos.length||q.some(x=>['siguiente','despues','anterior'].includes(x.k)))){
   let v=origen
   const n=pasos.length?pasos.reduce((a,b)=>a+b,0):1
   if(n>10000||!q.some(x=>x.v||['quien','estado','lugar','posicion','siguiente','anterior'].includes(x.k)))return null
   for(let i=0;i<n;i++){v=mapa.get(v.k);if(!v)return null}
   return prueba(filas,'recorrido de '+n+' transiciones',v.t,.76)
  }
 }
 if(!lista||lista.some(x=>x.v&&['ser','estar'].includes(x.v)))return null
 const cambios=[]
 for(const f of filas){
  const xs=f.xs
  const j=xs.findIndex(x=>['permutar','intercambiar','cambiar','invertir','canjear'].includes(x.v)||x.k==='intercambia')
  if(j<0||cualquier(xs,riesgo))continue
  const a=xs.slice(j+1).filter(x=>nombres.has(x.k))
  let ii=a.map(ordinal)
  if(ii.length!==2&&xs.some(x=>x.n===2)){
   if(xs.some(x=>x.k.startsWith('primer')))ii=[0,1]
   else if(xs.some(x=>x.k.startsWith('ultim')))ii=[lista.length-2,lista.length-1]
  }
  if(ii.length!==2||ii.some(t=>t===null||t>=lista.length))continue
  const etiqueta=xs.slice(0,j).filter(x=>!sinPeso.has(x.k)).at(-1)
  if(etiqueta&&!filas.some(t=>t.i>f.i&&!cualquier(t.xs,riesgo)&&t.xs.some(x=>igual(x,etiqueta))))continue
  const [u,v]=ii.map(k=>k<0?k+lista.length:k)
  ;[lista[u],lista[v]]=[lista[v],lista[u]]
  cambios.push(f)
 }
 const objetivo=ordinal(q.find(x=>nombres.has(x.k)))
 if(objetivo!==null&&lista.at(objetivo)&&(cambios.length||cualquier(fuente.xs,grupo('orden fila secuencia lista')))&&
    (tema(q,fuente.xs)||cualquier(q,grupo('lugar posicion turno orden'))))
  return prueba([fuente,...cambios],'posición en una secuencia',lista.at(objetivo).t)
 return null
}
function ajustarRango(filas,q,{prueba,igual,tema}){
 const reglas=[],valores=[]
 for(const f of filas){
  const xs=f.xs,i=cantidad(xs)
  if(i<0||!xs[i+1]||xs[i+1].n!==null)continue
  const prefijo=xs.slice(0,i),unidad=xs[i+1],valor=xs[i].n
  const a=prefijo.map(x=>x.k)
  let op
  if(a.includes('menos')||a.includes('menor'))op=a.includes('al')&&a.at(-1)==='menos'?'>=':'<'
  if(a.includes('mayor')||a.includes('mas'))op='>'
  if(a.includes('hasta')||a.includes('maximo'))op='<='
  if(a.includes('desde')||a.includes('minimo'))op='>='
  if(!op){
   if(!cualquier(xs,riesgo))valores.push({f,unidad,valor})
   continue
  }
  if(cualquier(xs,grupo('no nunca sin entre')))continue
  const resto=xs.slice(i+2)
  if(!resto.some(x=>x.v)||resto.length<2)continue
  reglas.push({unidad,op,umbral:valor,resto,f})
 }
 const propuestas=[]
 for(const {unidad,op,umbral,resto,f} of reglas){
  if(!tema(q,resto))continue
  for(const v of valores){
   if(v.f.i<=f.i||!igual(v.unidad,unidad))continue
   const x=v.valor
   if(op==='>'?x>umbral:op==='>='?x>=umbral:op==='<'?x<umbral:x<=umbral)
    propuestas.push({f,v,valor:ultimo(resto)})
  }
 }
 if(propuestas.length&&new Set(propuestas.map(t=>t.valor.k)).size===1){
  const {f,v,valor}=propuestas[0]
  return prueba([f,v.f],'comparación con límite declarado',valor.t,.74)
 }
 return null
}
function contar(filas,q,{prueba,leer}){
 if(!cualquier(q,grupo('cuantos cuantas cuanto cuanta')))return null
 const k=q.findIndex(x=>x.k.startsWith('cuant'))
 const meta=q[k+1]?.raiz
 if(!meta||ocupa.has(meta))return null
 const eventos=[],tasas=[],relacionadas=new Set()
 for(const f of filas){
  for(const parte of f.s.split(/[,;]|\s+(?:y|pero|luego)\s+/u)){
   const xs=leer(parte)
   if(xs.length>32)return null
   const i=xs.findIndex(x=>medida.has(x.v))
   const j=cantidad(xs)
   if(i>0&&i<xs.length-2&&xs[i+1].n>0&&xs[i-1]&&!xs.some(x=>x.k!=='cada'&&riesgo.has(x.k))){
    const n=xs[i-2]?.n??1
    if(n>0)tasas.push({de:xs[i-1].raiz,a:xs[i+2].raiz,num:BigInt(xs[i+1].n),den:BigInt(n),f})
    continue
   }
   let ix=j
   if(ix<0&&tasas.length)ix=xs.findIndex(x=>x.n===1)
   if(ix<0||ix>12)continue
   const n=xs[ix].n,pref=xs.slice(0,ix)
   const accion=pref.filter(x=>recibe.has(x.v)||entrega.has(x.v)||inventario.has(x.v)).at(-1)
   if(!accion)continue
   let sentido=entrega.has(accion.v)?-1:recibe.has(accion.v)?1:0
   if(sentido===-1&&pref.some(x=>x.k==='me')&&accion.forma?.persona===3&&accion.v!=='comer')sentido=1
   if(cualquier(xs,riesgo))return null
   const despues=xs[ix+1]
   const unidad=despues&&!quitar.has(despues.k)&&!['para','con','por','al'].includes(despues.k)?despues.raiz:null
   if(unidad)relacionadas.add(unidad)
   const quien=pref.slice(0,pref.indexOf(accion)).find(x=>!quitar.has(x.k)&&/^\p{Lu}/u.test(x.t)&&
     !['ayer','hoy','luego','despues','ahora','finalmente','primero','entre'].includes(x.k))
   eventos.push({sentido,n,unidad,f,quien:quien?.k??(accion.forma?.persona===1?'yo':null)})
  }
 }
 if(!eventos.length)return null
 if(tasas.length&&eventos.length===1){
  const [e]=eventos
  if(!e.unidad||e.unidad===meta)return null
  const valores=[],cola=[{u:e.unidad,n:BigInt(e.n),d:1n,pruebas:[e.f],vistos:[e.unidad]}]
  let presupuesto=128
  while(cola.length){
   if(--presupuesto<0)return null
   const {u,n,d,pruebas,vistos}=cola.shift()
   if(u===meta){valores.push({n:n%d?null:Number(n/d),pruebas});continue}
   if(vistos.length>5)continue
   for(const r of tasas){
    if(r.de!==u&&r.a!==u)continue
    const sig=r.de===u?r.a:r.de
    if(vistos.includes(sig))continue
    const z=n*(r.de===u?r.num:r.den),w=d*(r.de===u?r.den:r.num)
    if(cola.length>=63)return null
    cola.push({u:sig,n:z,d:w,pruebas:[...pruebas,r.f],vistos:[...vistos,sig]})
   }
  }
  if(valores.length&&new Set(valores.map(x=>x.n)).size===1&&Number.isSafeInteger(valores[0].n))
   return prueba(valores[0].pruebas,'conversión por relaciones de equivalencia',valores[0].n,.7)
 }
 if(!relacionadas.has(meta))return null
 let n=null
 const pruebas=[]
 const actores=new Set(eventos.map(e=>e.quien).filter(Boolean))
 const mencionado=q.find(x=>actores.has(x.k))
 if(!mencionado&&q.some((x,j)=>j>k+1&&/^\p{Lu}/u.test(x.t)&&!x.v))return null
 if(actores.size>1&&!mencionado)return null
 for(const e of eventos){
  if(mencionado&&e.sentido===0&&!e.quien)return null
  if(mencionado&&e.quien&&e.quien!==mencionado.k)continue
  if(e.unidad&&e.unidad!==meta)continue
  if(!e.unidad&&relacionadas.size>1)return null
  if(e.sentido===0){
   n=e.n;pruebas.length=0
  }else if(n!==null)n+=e.sentido*e.n
  else continue
  pruebas.push(e.f)
 }
 if(n===null||!Number.isSafeInteger(n)||n<0||pruebas.length<2)return null
 if(!cualquier(q,grupo('quedan queda sobran sobra sobraron tiene tengo quedan tendra tendre conserva conservo quedan hay total ahora final')))return null
 return prueba(pruebas,'balance de '+meta,n,.75)
}
export function razonarSerie72(filas,q,api){
 const contexto=filas.map(f=>({...f,xs:api.leer(f.s)}))
 return contar(contexto,q,api)??ajustarRango(contexto,q,api)??recorrer(contexto,q,api)
}
