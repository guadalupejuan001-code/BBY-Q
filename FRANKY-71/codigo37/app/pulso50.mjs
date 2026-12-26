// Regulación en unidades sin dimensión. Solo el propietario del perfil
// decide cuándo guardar o restaurar una instantánea.
// Los canales comparten carga y reserva, pero no su frecuencia de incidencias.
// No se retienen enunciados, números aportados por X, ni explicaciones del control.
const canales=['cuenta','medidas','catalogo','dialogo','loto']
const sucesos=['verificada','conflicto','faltan','correccion','duda','fallo']
const limitar=x=>Math.max(0,Math.min(1,x))
const inicial=()=>({n:0,extras:0,reserva:1,carga:0,sorpresa:0,brier:0,ultimo:null})
const canalValido=c=>{if(!canales.includes(c))throw Error('Canal de revisión desconocido.')}
function decidir(antes,p,y){
 const carga=.70*antes.carga+.30*y
 const sorpresa=.60*antes.sorpresa+.40*Math.abs(y-p)
 const riesgo=.50*p+.30*carga+.20*sorpresa
 // Compara dos posibles estados del próximo paso. El coste estimado de
 // volver a revisar solo se descuenta si se realizó una comprobación extra.
 const recuperada=antes.reserva+.15*(1-antes.reserva)
 const coste=(a)=>((1-.6*a)*riesgo)**2+.8*(1-recuperada+.17*a)**2+.027*a
 const base=coste(0),doble=coste(1)
 return {carga,sorpresa,riesgo,recuperada,base,doble,preferencia:doble<base}
}
// Tres pronósticos causales. Aprenden a ritmos diferentes. La mezcla
// asigna más peso al que mejor anticipó las observaciones del canal.
// Una fracción pequeña mantiene la adaptación tras un cambio de régimen.
const memoria=()=>({dificiles:0,total:0})
const pistasNuevas=()=>({historia:memoria(),reciente:memoria(),transiciones:[memoria(),memoria(),memoria()],previo:2,pesos:[.5,.25,.25]})
function modelos(a){return [a.historia,a.reciente,a.transiciones[a.previo]]}
const probabilidad=m=>(1+m.dificiles)/(4+m.total)
function pronosticar(a){return modelos(a).reduce((p,m,i)=>p+a.pesos[i]*probabilidad(m),0)}
function asimilar(a,y){
 const ms=modelos(a)
 const productos=ms.map((m,i)=>a.pesos[i]*(y?probabilidad(m):1-probabilidad(m)))
 const suma=productos.reduce((x,z)=>x+z,0)
 a.pesos=productos.map(x=>.997*x/suma+.001)
 for(const m of ms){
  const factor=m===a.reciente ? .90 : 1
  m.dificiles=factor*m.dificiles+y
  m.total=factor*m.total+1
 }
 a.previo=y
}

// El formato 1 guarda todos los canales usados, incluso si el último
// diagnóstico corresponde a otro. Ningún campo acepta texto libre.
function exigir(ok){if(!ok)throw Error('Estado del regulador incompatible. Se conserva el estado anterior.')}
const entero=x=>Number.isSafeInteger(x)&&x>=0
const unidad=x=>Number.isFinite(x)&&x>=0&&x<=1
const cerca=(x,y)=>Number.isFinite(x)&&Math.abs(x-y)<=1e-12
function campos(obj,nombres,parcial=false){
 exigir(obj!==null&&typeof obj==='object'&&[Object.prototype,null].includes(Object.getPrototypeOf(obj)))
 const claves=Reflect.ownKeys(obj)
 exigir(parcial||claves.length===nombres.length)
 for(const k of claves){
  const d=Object.getOwnPropertyDescriptor(obj,k)
  exigir(nombres.includes(k)&&d.enumerable&&Object.hasOwn(d,'value'))
 }
}
function terna(a){
 exigir(Array.isArray(a)&&Object.getPrototypeOf(a)===Array.prototype&&a.length===3&&Reflect.ownKeys(a).length===4)
 for(let i=0;i<3;i++){
  const d=Object.getOwnPropertyDescriptor(a,i)
  exigir(d?.enumerable&&Object.hasOwn(d,'value'))
 }
}
function validarPista(a){
 campos(a,Object.keys(pistasNuevas()))
 terna(a.transiciones);terna(a.pesos)
 exigir(a.pesos.every(x=>unidad(x)&&x>=.001)&&cerca(a.pesos.reduce((s,x)=>s+x,0),1))
 exigir(a.previo===0||a.previo===1)
 for(const [i,m] of [a.historia,a.reciente,...a.transiciones].entries()){
  campos(m,['total','dificiles'])
  exigir(Number.isFinite(m.total)&&Number.isFinite(m.dificiles)&&m.dificiles>=0&&m.dificiles<=m.total)
  if(i!==1)exigir(entero(m.total)&&entero(m.dificiles))
 }
 const {total:n,dificiles:k}=a.historia
 const [neg,pos,inicio]=a.transiciones
 // La transición inicial se observa una vez. Cada evento, salvo el
 // último, da origen a una transición cuyo índice es ese evento.
 exigir(n>0&&inicio.total===1&&pos.total===k-a.previo&&neg.total===n-k-(1-a.previo))
 exigir(neg.dificiles+pos.dificiles+inicio.dificiles===k)
 exigir(cerca(a.reciente.total,10*(1-.9**n)))
 exigir(a.reciente.dificiles>=a.previo&&a.reciente.dificiles<=k)
 exigir(a.reciente.total-a.reciente.dificiles<=n-k+1e-12)
}
function validarEstado(datos){
 campos(datos,['version','estado','pistas'])
 exigir(datos.version===1)
 const {estado:e,pistas}=datos
 campos(e,Object.keys(inicial()))
 exigir(entero(e.n)&&entero(e.extras)&&e.extras<=e.n)
 exigir([e.carga,e.sorpresa,e.reserva,e.brier].every(unidad))
 campos(pistas,canales,true)
 let n=0
 for(const a of Object.values(pistas)){validarPista(a);n+=a.historia.total}
 exigir(n===e.n)
 if(!n){
  exigir(Object.entries(inicial()).every(([k,v])=>e[k]===v))
  return
 }
 const u=e.ultimo
 campos(u,['canal','evento','pesos','prevista','posterior','carga','sorpresa','reserva','extra','preferencia','base','doble','desdeCero'])
 exigir(canales.includes(u.canal)&&Object.hasOwn(pistas,u.canal)&&sucesos.includes(u.evento))
 const a=pistas[u.canal],y=Number(u.evento!=='verificada')
 terna(u.pesos)
 exigir(a.previo===y&&a.pesos.every((x,i)=>x===u.pesos[i]))
 exigir(unidad(u.prevista)&&unidad(u.posterior)&&cerca(u.posterior,pronosticar(a)))
 exigir(u.carga===e.carga&&u.sorpresa===e.sorpresa&&u.reserva===e.reserva)
 exigir(typeof u.extra==='boolean'&&(u.extra?e.extras>0:e.extras<n))
 exigir(Number.isFinite(u.base)&&u.base>=0&&u.base<=2&&Number.isFinite(u.doble)&&u.doble>=0&&u.doble<=2)
 exigir(u.preferencia===(u.doble<u.base)&&u.desdeCero===decidir(inicial(),.25,y).preferencia)
 exigir(!u.extra||u.preferencia||u.evento==='fallo')
 if(a.historia.total===1)exigir(u.prevista===.25)
 if(n===1)exigir(e.brier===(u.prevista-y)**2)
 // Verificar que la última decisión es compatible con un estado previo
 // posible. Si se agotó la reserva, su recorte a cero no es invertible.
 if(e.reserva>0||n===1){
  const antes=n===1?inicial():{
   carga:(u.carga-.30*y)/.70,
   sorpresa:(u.sorpresa-.40*Math.abs(y-u.prevista))/.60,
   reserva:(u.reserva+(u.extra ? .17 : 0)-.15)/.85
  }
  for(const k of ['carga','sorpresa','reserva'])exigir(cerca(antes[k],limitar(antes[k])))
  const d=decidir(antes,u.prevista,y)
  exigir(cerca(u.base,d.base)&&cerca(u.doble,d.doble))
  exigir(cerca(u.carga,d.carga)&&cerca(u.sorpresa,d.sorpresa))
  exigir(cerca(u.reserva,limitar(d.recuperada-(u.extra ? .17 : 0))))
 }else exigir(u.extra)
}

export function pulso50(){
 let estado=inicial(),pistas=new Map()
 function borrar(){estado=inicial();pistas.clear()}
 function predecir(canal){
  canalValido(canal)
  const pista=pistas.get(canal)
  return pista?pronosticar(pista):.25
 }
 function paso(canal,evento,contrastar=null,falloExtra=false){
  if(typeof falloExtra!=='boolean'||falloExtra&&(evento!=='fallo'||contrastar!==null))throw Error('Incidencia adicional inválida.')
  const prevista=predecir(canal)
  if(!sucesos.includes(evento)||contrastar!==null&&typeof contrastar!=='function')throw Error('Evento o contraste incorrecto.')
  const y=Number(evento!=='verificada')
  const d=decidir(estado,prevista,y)
  let texto=null
  if(d.preferencia&&contrastar){
   // Si la prueba falla, se propaga el fallo ANTES de publicar el resultado.
   texto=contrastar()
   if(texto!==null&&(typeof texto!=='string'||!texto.trim()))throw Error('Control sin comprobación.')
  }
  const extra=falloExtra||texto!==null
  const a=pistas.get(canal)??pistasNuevas()
  asimilar(a,y)
  pistas.set(canal,a)
  const reserva=limitar(d.recuperada-(extra ? .17 : 0))
  const ultimo={canal,evento,pesos:[...a.pesos],prevista,posterior:predecir(canal),carga:d.carga,sorpresa:d.sorpresa,
   reserva,extra,preferencia:d.preferencia,base:d.base,doble:d.doble,
   desdeCero:decidir(inicial(),.25,y).preferencia}
  const n=estado.n+1
  estado={n,extras:estado.extras+Number(extra),reserva,carga:d.carga,sorpresa:d.sorpresa,
   brier:estado.brier+((prevista-y)**2-estado.brier)/n,ultimo}
  return {...ultimo,pesos:[...ultimo.pesos],texto}
 }
 function leer(){return structuredClone(estado)}
 function exportar(){
  return structuredClone({version:1,estado,pistas:Object.fromEntries(pistas)})
 }
 function restaurar(datos){
  if(datos===null)return borrar()
  validarEstado(datos)
  // La copia JSON también separa las referencias que dos canales
  // pudieran compartir si el llamador preparó los datos en memoria.
  const copia=JSON.parse(JSON.stringify(datos))
  const nuevas=new Map(Object.entries(copia.pistas))
  estado=copia.estado
  pistas=nuevas
 }
 return Object.freeze({paso,leer,predecir,borrar,exportar,restaurar})
}
