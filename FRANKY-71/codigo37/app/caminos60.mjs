// Sólo nombres, pasos existentes y observaciones aportadas en el chat.
// No se guardan la fórmula ejecutable ni las predicciones como pruebas.
import {predecir59,inferir59} from './induccion59.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
const dato=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1_000_000
const par=v=>Array.isArray(v)&&v.length===2&&v.every(dato)
const nombre=s=>typeof s==='string'&&/^[a-zñ]{3,24}$/.test(s)&&!reservado24(s)&&!sinRegistro45(s)
function dependencias(r,reglas){
 if(!Array.isArray(r.ruta)||r.ruta.length!==2||!r.ruta.every(nombre))return null
 const leyes=r.ruta.map(k=>reglas.find(s=>s.nombre===k))
 if(leyes.some(l=>!l||l.controles.length<2))return null
 return leyes.map(l=>({...l,modelo:inferir59(l.ajuste)}))
}
function recorrido(leyes,x){
 if(!dato(x))return null
 const y=predecir59(leyes[0].modelo,x)
 if(!dato(y))return null
 const z=predecir59(leyes[1].modelo,y)
 return Number.isSafeInteger(z)?[x,y,z]:null
}
const cumple=(l,[x,y])=>recorrido(l,x)?.[2]===y
const ensayo=r=>[...r.ajuste,...r.controles]
export function validaRuta60(r,reglas){
 if(!r||Object.getPrototypeOf(r)!==Object.prototype||Object.keys(r).sort().join(',')!=='ajuste,controles,fallo,nombre,ruta')return false
 if(!nombre(r.nombre)||reglas.some(z=>z.nombre===r.nombre)||!Array.isArray(r.ajuste)||r.ajuste.length>16||
  !Array.isArray(r.controles)||r.controles.length<2||r.controles.length>8||!ensayo(r).every(par))return false
 const leyes=dependencias(r,reglas)
 if(!leyes||!ensayo(r).every(p=>cumple(leyes,p)))return false
 const xs=ensayo(r).map(p=>p[0])
 if(new Set(xs).size!==xs.length||r.controles.some(([x])=>ensayo(leyes[0]).some(([u])=>u===x)))return false
 return r.fallo===null||par(r.fallo)&&!cumple(leyes,r.fallo)
}
export function validarRutas60(rs,reglas){
 if(rs===undefined)return
 if(!Array.isArray(rs)||rs.length>12||!rs.every(r=>validaRuta60(r,reglas))||new Set(rs.map(r=>r.nombre)).size!==rs.length)
  throw Error('No pude reconstruir las combinaciones guardadas a partir de las reglas y los controles. Se conserva el perfil original.')
}
export function crearCaminos60(){
 let pendiente=null
 function limpiar(){pendiente=null}
 function anunciar(r,leyes,x=null){
  const usadas=new Set([...ensayo(r),...ensayo(leyes[0])].map(p=>p[0]))
  const comienzo=Math.max(0,...usadas)+1
  const propuestas=x===null?[comienzo,comienzo+1,...Array.from({length:38},(_,i)=>i-12)]:[x]
  pendiente=null
  for(const u of propuestas){
   if(usadas.has(u))continue
   const y=recorrido(leyes,u)?.[2]
   if(!dato(y))continue
   pendiente={nombre:r.nombre,x:u,y}
   return ' Para '+u+' predigo '+y+'. Dime el resultado observado con «Para '+u+' da …».'
  }
  return ' Elige otra entrada nueva.'
 }
 function turno(q,prev,d,corregir){
  const n=q.toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/[−–]/gu,'-').replace(/[¿?¡!]/gu,'').trim().replace(/[.]$/,'')
  const alta=n.match(/^(?:llama|llamemos|nombra|bautiza|llamare) ([a-zñ]+) (?:a |al )?(?:esta |esa |la |este |ese |el )?(?:combinacion|cadena|ruta|operacion|recorrido|composicion)$/)||
   n.match(/^(?:esta |esa |la |el |ese )?(?:combinacion|cadena|ruta|composicion|recorrido) (?:se llama|se llamara|sera) ([a-zñ]+)$/)
  if(alta){
   limpiar()
   if(prev?.ruta?.length!==2)return 'Necesito dos reglas comprobadas que acabe de conectar. Primero pídeme una combinación o dame pares de ejemplo.'
   const id=alta[1]
   if(!nombre(id)||[...d.reglas,...d.rutas].some(z=>z.nombre===id)||d.asociaciones.some(z=>z.ws.join(' ')===id))return 'Elige otro nombre corto y distintivo para esa combinación.'
   if(d.rutas.length>=12)return 'Hay doce combinaciones en este perfil. Puedes retirar una con /olvidar59.'
   const r={nombre:id,ruta:prev.ruta.slice(),ajuste:(prev.ej||[]).map(p=>p.slice()),controles:[],fallo:null}
   const leyes=dependencias(r,d.reglas)
   if(!leyes||leyes.some(l=>l.fallo)||!r.ajuste.every(z=>cumple(leyes,z)))return 'No pude verificar los dos pasos con las reglas activas.'
   d.rutas.push(r)
   return 'Llamaré '+id+' a '+r.ruta.join(' → ')+'. Necesito dos comprobaciones nuevas para conservarla.'+anunciar(r,leyes)
  }
  const uso=n.match(/^(?:calcula|evalua|aplica|prueba|cuanto da|usa|predice) (?:la )?(?:(?:combinacion|cadena|ruta|regla) )?([a-zñ]+) (?:con |para |a |en )?(?:x *= *)?(-?\d{1,7})$/u)
  const c=pendiente&&n.match(/^(?:(?:para|con) |x *= *)?(-?\d{1,7}) *(?:->|→|=>|=|da|vale|produce|sale|es) *(-?\d{1,7})$/u)
  const sigue=pendiente&&n.match(/^(?:y |ahora )?(?:con |para |x *= *)(-?\d{1,7})$/)
  if(!uso&&!c&&!sigue){limpiar();return null}
  const id=uso?.[1]??pendiente?.nombre
  const r=d.rutas.find(z=>z.nombre===id)
  if(!r){limpiar();return null}
  const leyes=dependencias(r,d.reglas)
  if(!leyes||r.fallo||leyes.some(l=>l.fallo)){
   limpiar()
   return 'La combinación '+id+' está suspendida por una contradicción en ella o en una de sus reglas.'
  }
  const x=Number(uso?.[2]??c?.[1]??sigue?.[1]),v=recorrido(leyes,x)
  if(!v)return 'No puedo verificar este recorrido con enteros exactos.'
  const repetida=ensayo(r).some(a=>a[0]===x)||ensayo(leyes[0]).some(a=>a[0]===x)
  if(!c){
   pendiente={nombre:id,x,y:v[2]}
   return (r.controles.length>=2?'Predicción':'Predicción provisional')+' de '+id+' · '+v[2]+'. '+r.ruta[0]+'('+x+') = '+v[1]+', luego '+r.ruta[1]+'('+v[1]+') = '+v[2]+'.'
  }
  if(x!==pendiente.x||pendiente.y!==v[2])return 'Primero necesito predecir esa entrada. No la contaré como comprobación.'
  const real=Number(c[2])
  if(!dato(real))return 'El control debe ser un entero entre −1 000 000 y 1 000 000.'
  if(real!==v[2]){
   const fallo=[x,real]
   corregir(r,fallo)
   r.fallo=fallo;limpiar()
   return 'Suspendí la combinación '+id+'. Esperaba '+v[2]+' y observaste '+real+'. Revisa el orden de los pasos. Conservo por separado las reglas originales.'
  }
  if(repetida)return 'Esa entrada ya se usó y no cuenta como control nuevo.'+anunciar(r,leyes)
  if(r.controles.length>=8)return 'Ya hay ocho controles para esa combinación.'
  r.controles.push([x,real])
  if(r.controles.length<2)return 'Primer control acertado.'+anunciar(r,leyes)
  return 'La combinación '+id+' acertó '+r.controles.length+' controles nuevos. Puedes conservarla con /guardar60.'
 }
 return {limpiar,turno}
}
