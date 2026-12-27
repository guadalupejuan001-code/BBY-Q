// Reutilización de leyes aprendidas. La única entrada a la búsqueda son las
// reglas comprobadas y vigentes que el usuario enseñó en esta sesión o guardó.
// Ninguna predicción del buscador se incorpora como un control.
import {inferir59,predecir59} from './induccion59.mjs'
const permitido=x=>Number.isSafeInteger(x)&&Math.abs(x)<=1_000_000
const normal=s=>s.toLowerCase().normalize('NFC').replace(/[−–]/gu,'-').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/[¿¡!?]/gu,' ').trim().replace(/[.]$/,'').replace(/\s+/g,' ')
const aplicar=(leyes,x)=>{
 const valores=[x]
 for(const paso of leyes){
  if(!permitido(valores.at(-1)))return null
  const y=predecir59(paso.modelo,valores.at(-1))
  if(!Number.isSafeInteger(y))return null
  valores.push(y)
 }
 return valores
}
const etiqueta=a=>a.map(x=>x.nombre).join(' → ')
const modelos=reglas=>reglas.filter(r=>!r.fallo&&r.controles.length>=2).map(r=>({nombre:r.nombre,modelo:inferir59(r.ajuste)})).filter(r=>r.modelo.estado==='candidata')
const opciones=leyes=>[...leyes.map(z=>[z]),...leyes.flatMap(a=>leyes.map(b=>[a,b]))]
function calcular(op,x,motivo=''){
 const ys=aplicar(op,x)
 if(!ys)return 'La entrada o un paso intermedio exceden el intervalo admitido, o el resultado no es un entero exacto.'
 const pasos=op.map((z,i)=>z.nombre+'('+ys[i]+') = '+ys[i+1]).join(', luego ')
 return 'Predigo '+ys.at(-1)+'. '+motivo+pasos+'. '+(op.length>1?'El orden importa. ':'')+'Es una hipótesis compatible con los datos.'
}
function distinguir(posibles,vistos){
 for(let k=0;k<=80;k++)for(const x of [k,-k]){
  if(vistos.has(x))continue
  const ys=posibles.map(s=>aplicar(s,x)?.at(-1))
  if(ys.every(permitido)&&new Set(ys).size>1)return x
 }
 return null
}
const invalida=(op,rutas)=>rutas.some(r=>r.fallo&&r.ruta.length===op.length&&r.ruta.every((k,j)=>k===op[j].nombre))
const suspendida=()=>({texto:'Ya recibí un contraejemplo para esa combinación. Está suspendida. Revisa /memoria60.',estado:null})
function resolver(ej,leyes,x,rutas){
 const posibles=opciones(leyes).filter(s=>ej.every(([u,y])=>aplicar(s,u)?.at(-1)===y))
 const candidatos=posibles.filter(op=>!invalida(op,rutas))
 if(posibles.length&&!candidatos.length)return suspendida()
 if(!candidatos.length)return {texto:'Ninguna regla comprobada, sola o encadenada en dos pasos, reproduce todos esos pares. Puedo revisar otro ejemplo.',estado:null}
 // Dejar visibles los empates, incluso si uno de los caminos es más corto.
 if(candidatos.length>1){
  const z=distinguir(candidatos,new Set(ej.map(p=>p[0])))
  return {texto:'Encajan '+candidatos.length+' recorridos, entre ellos '+candidatos.slice(0,2).map(etiqueta).join(' y ')+'. '+
   (z!==null?'¿Qué salida da para '+z+'? Puedes contestar «Para '+z+' da …».':'No puedo distinguirlos con estos datos. Indica qué regla o combinación usar.'),
   estado:z===null?null:{ej,x,espera:z}}
 }
 const op=candidatos[0],motivo='Recuperé '+etiqueta(op)+' al contrastar los '+ej.length+' pares. '
 const texto=x===null?motivo+'¿Con qué entrada lo pruebo?':calcular(op,x,motivo)
 return {texto,estado:{ruta:op.map(z=>z.nombre),ej}}
}
const patron=/(-?\d{1,7})\s*(?:->|=>|→|=|da|se vuelve|se convierte en|produce|sale|pasa a|devuelve|en)\s*(-?\d{1,7})/gu
const siguiente=/^(?:y |ahora |entonces |prueba |hazlo )*(?:con |para |si entra |si uso |con la entrada |x *= *)(-?\d{1,7})$/
export function transferir60(q,reglas,anterior=null,rutas=[]){
 if(!reglas?.length||q.length>600||q.startsWith('/')||/[\r\n]/.test(q))return null
 const n=normal(q)
 if(/^(?:deduce|infiere|aprende|te enseño|descubre) (?:la |una )?(?:regla|funcion|secuencia) /.test(n))return null
 if(/\d{8}|\d[.,]\d|\b(?:kg|metros?|segundos?|moles?|euros?|pesos?|km|litros?|grados?|minutos?|horas?)\b/.test(n))return null
 const leyes=modelos(reglas)
 if(anterior?.espera!==undefined){
  const m=n.match(/^(?:para |con |x *= *)?(-?\d+) *(?:->|→|=>|=|da|vale|produce|sale|es) *(-?\d+)$/)
  if(m&&Number(m[1])===anterior.espera&&permitido(Number(m[2])))return resolver([...anterior.ej,[anterior.espera,Number(m[2])]],leyes,anterior.x,rutas)
 }
 if(anterior?.ruta){
  const s=anterior.ruta.map(k=>leyes.find(v=>v.nombre===k))
  const m=n.match(siguiente)
  if(m||/^(?:por que|que reglas usaste|como llegaste a eso|como lo hiciste|como lo calculaste|que usaste|como lo sabes)$/.test(n)){
   if(s.some(x=>!x))return {texto:'Ese recorrido depende de una regla que ya no está activa. Vuelve a comprobarla.',estado:null}
   if(invalida(s,rutas))return suspendida()
   if(m)return {texto:calcular(s,Number(m[1])),estado:anterior}
   return {texto:s.map(v=>v.nombre+' · '+v.modelo.formula).join('\n')+'\n'+(anterior.ej?.length?'Cotejé '+anterior.ej.length+' pares con recorridos de uno y dos pasos.':'Apliqué las reglas en el orden solicitado.')+' Cada regla pasó al menos dos controles nuevos.',estado:anterior}
  }
 }
 // Composición indicada por el usuario, independiente de la inducción.
 const unir=n.match(/^(?:aplica|usa|calcula|combina|encadena|compone) (?:primero )?(?:la regla )?([a-zñ]+)(?:,? y (?:luego |despues )?|,? luego | seguida de | (?:con|tras) | (?:→|->) )(?:la regla )?([a-zñ]+) (?:a |con |sobre |para |en |si entra |con la entrada |al numero )(?:x *= *)?(-?\d+)$/) ||
  n.match(/^(?:aplica |calcula |evalua )?([a-zñ]+)\(([a-zñ]+)\((-?\d+)\)\)$/)
 if(unir){
  const ruta=[unir[1],unir[2]]
  if(n.includes('(')||n.includes(' tras '))ruta.reverse()
  if(!ruta.some(k=>reglas.some(r=>r.nombre===k)))return null
  const op=ruta.map(k=>leyes.find(r=>r.nombre===k))
  if(!op.every(Boolean))return {texto:'Sólo puedo combinar reglas activas con dos controles acertados cada una. Revisa /memoria59.',estado:null}
  if(invalida(op,rutas))return suspendida()
  return {texto:calcular(op,Number(unir[3])),estado:{ruta}}
 }
 const lista=[...n.matchAll(patron)]
 if(lista.length<2||lista.length>12||!/(?:→|->|=>)|\b(?:reglas?|caja|maquina|pares|operaciones|transforma|entrada|salida|funcion|patron|aparato|mecanismo)\b/.test(n))return null
 const ej=lista.map(m=>[Number(m[1]),Number(m[2])])
 if(!ej.flat().every(permitido)||new Set(ej.map(t=>t[0])).size!==ej.length)return {texto:'Necesito entradas distintas y pares de enteros dentro de mi intervalo de cálculo.',estado:null}
 if(!leyes.length)return {texto:'Aún no tengo reglas comprobadas para comparar. Para aceptar una necesito dos predicciones correctas con datos nuevos.',estado:null}
 const resto=n.replace(patron,' ').match(/-?\d+/g)||[]
 if(resto.length>1)return null
 const x=resto.length?Number(resto[0]):null
 return resolver(ej,leyes,x,rutas)
}
