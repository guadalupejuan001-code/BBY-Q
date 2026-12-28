// La posición tras k desplazamientos se obtiene propagando el conjunto de
// destinos. Una bifurcación no impide concluir si ambos caminos convergen.
import {leer,hay,con,claves,nombre,unico,incierto,det,tiempo,sinIdentificar,respuesta} from './baseEventoContextual73.mjs'
const salida=/^(?:salir|partir|arrancar|empezar|comenzar|iniciar|subir|estar|ir|venir)$/
const destino=/^(?:llegar|ir|llevar|venir|terminar|acabar|desembocar|conducir|seguir|continuar|avanzar|viajar|dirigir|pasar|conectar|unir|saltar)$/
const avance=/^(?:tramo|paso|salto|parada|etapa|enlace|viaje|segmento|movimiento|casilla|escalon|estacion|transicion)$/
const separador=/^(?:y|o|luego|despues|pero|sin|tras|para|que|por|con|al|a|hasta|hacia|desde|en)$/
function rotulo(xs){
 let i=+det.test(xs[0]?.k)
 const ts=[]
 while(i<xs.length&&!separador.test(xs[i].k)&&!(ts.length&&(destino.test(xs[i].v)||xs[i].k==='solo'||xs[i].k==='se')))ts.push(xs[i++])
 if(!ts.length||ts.length>4||hay(ts,sinIdentificar)||hay(ts,/^(?:siguiente|anterior|alli|aqui)$/))return null
 return {k:claves(ts),t:ts.map(t=>t.t).join(' ')}
}
function origen(xs){
 const i=xs.findIndex((t,i)=>t.k==='desde'||/^(?:de|del|en)$/.test(t.k)&&salida.test(xs[i-1]?.v))
 if(i<0)return null
 return rotulo(xs.slice(i+1))
}
function distancia(xs){
 if(hay(xs,/^(?:siguiente|proxima)$/))return 1
 const i=xs.findIndex((t,i)=>avance.test(t.raiz)&&xs[i-1]?.n!==null&&i>0)
 return i<0?null:xs[i-1].n
}
function arcos(xs){
 if(hay(xs,/^(?:nunca|no|tampoco|quiza|quizas|podria|segun|cree|dice|si)$/))return []
 const j=xs.findIndex((t,i)=>/^(?:a|al|hasta|hacia|en)$/.test(t.k)&&i>0&&(
  destino.test(xs[i-1].v)||xs.slice(0,i-1).some(x=>/^(?:desde|de|del)$/.test(x.k))))
 if(j<0)return []
 const antes=xs.slice(0,j)
 let a=origen(antes)
 if(!a){
  const i=antes.findLastIndex(t=>/^(?:de|del)$/.test(t.k))
  a=rotulo(antes.slice(i+1))
 }
 if(!a||!antes.some(t=>destino.test(t.v)||/^(?:de|del|desde)$/.test(t.k)))return []
 const bs=[rotulo(xs.slice(j+1))]
 for(let k=j+1;k<xs.length;k++){
  if(!/^(?:o|y)$/.test(xs[k].k))continue
  const i=xs.findIndex((t,i)=>i>k&&/^(?:a|al|hasta|hacia)$/.test(t.k))
  if(i<0||i<=k+2)bs.push(rotulo(xs.slice(i<0?k+1:i+1)))
 }
 return bs.map(b=>({a,b}))
}
function paradas(q,fs){
 if(!hay(q,/^(?:siguiente|proxima|anterior)$/))return null
 const n=fs.find(f=>f.xs.some((t,i)=>avance.test(t.raiz)&&f.xs[i-1]?.n===3))
 if(!n)return null
 const extremos=fs.find(f=>origen(f.xs)&&f.xs.some(t=>/^(?:terminar|acabar|finalizar|llegar)$/.test(t.v)))
 if(!extremos)return null
 const xs=extremos.xs
 const j=xs.findIndex(t=>/^(?:terminar|acabar|finalizar|llegar)$/.test(t.v))
 const k=xs.findIndex((t,i)=>i>j&&/^(?:en|a|al)$/.test(t.k))
 if(k<0)return null
 const a=origen(xs),b=rotulo(xs.slice(k+1))
 const inter=fs.filter(f=>hay(f.xs,/^(?:medio|intermedi[oa]|segunda|segundo|mitad)$/))
 const locs=inter.map(f=>{
  const i=f.xs.findLastIndex(t=>/^(?:en|es|llama)$/.test(t.k))
  if(i<0||con(f.xs,'no')||hay(f.xs,incierto)||/^(?:un|una)$/.test(f.xs[i+1]?.k)&&!nombre(f.xs[i+2]))return null
  return rotulo(f.xs.slice(i+1))
 })
 const partida=origen(q)
 if(!partida||!b)return null
 const sentido=con(q,'anterior')?-1:1
 const ruta=[a,locs[0],b]
 const i=ruta.findIndex(t=>t?.k===partida.k)
 if(i<0||i+sentido<0||i+sentido>2)return null
 const valor=ruta[i+sentido]?.t
 return respuesta([n,extremos,...inter],'Posición relativa entre dos extremos',valor??null,
  valor?'':'¿Cómo se llama la parada intermedia entre '+a.t+' y '+b.t+'?',unico(locs.map(t=>t?.k)).length>1)
}
export function ruta(q,fs){
 if(!hay(q,/^(?:donde|adonde|destino|lugar|estacion|parada|punto|sitio|casilla)$/))return null
 const corta=paradas(q,fs)
 if(corta)return corta
 const red=new Map(),bases=[],usados=[]
 let pasos=distancia(q)
 for(const f of fs){
  const {xs}=f
  if(hay(xs,incierto)||con(xs,'no'))continue
  const a=origen(xs),n=distancia(xs)
  if(a&&n!==null&&xs.some(t=>/^(?:recorrer|hacer|viajar|avanzar|dar|cruzar|seguir|saltar|pasar)$/.test(t.v))){
   bases.push({a,n,f})
   continue
  }
  for(const grupo of f.s.split(/[;]|\s+y\s+(?=de(?:sde)?\s)/iu)){
   for(const {a,b} of arcos(leer(grupo))){
    if(!red.has(a.k))red.set(a.k,[])
    red.get(a.k).push({b,f})
   }
  }
 }
 if(!red.size)return null
 let inicio=origen(q)
 if(!inicio&&bases.length===1){
  const {a,n,f}=bases[0]
  inicio=a
  pasos??=n
  usados.push(f)
 }
 if(!inicio||!red.has(inicio.k)||pasos===null||pasos<1||pasos>64)return null
 let frente=new Map([[inicio.k,inicio]])
 let ramal=null
 const recorrido=[inicio.t]
 for(let i=0;i<pasos;i++){
  const siguiente=new Map()
  for(const [k,nodo] of frente){
   const salidas=red.get(k)??[]
   usados.push(...salidas.map(a=>a.f))
   if(!salidas.length||salidas.some(a=>!a.b)){
    return respuesta(usados,'Trayecto incompleto',null,'¿Adónde se puede ir desde '+nodo.t+' en el paso '+(i+1)+'?')
   }
   if(unico(salidas.map(a=>a.b.k)).length>1)ramal??=nodo.t
   for(const {b} of salidas)siguiente.set(b.k,b)
  }
  frente=siguiente
  recorrido.push([...frente.values()].map(t=>t.t).join(' o '))
 }
 if(frente.size!==1)return respuesta(usados,'Trayecto con bifurcación',null,'¿Qué camino siguió al salir de '+ramal+'?',false,pasos)
 return respuesta(usados,'Recorrido '+recorrido.join(' → '),frente.values().next().value.t,'',false,pasos)
}
