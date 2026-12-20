// Una primitiva aprendida introduce un canal calculado paso a paso en el
// mismo sintetizador que ya usaba el taller para las columnas originales.
import {readFileSync as read} from 'node:fs'
import {recorrer42,emitir42,tabla42,distinguir42,clave42} from './primitiva42.mjs'
import {fabricar41} from './fabricar41.mjs'
import {forma41,matriz41,medir41,exportar41} from './instrumento41.mjs'
import {ritmo37} from './ritmo40.mjs'
const enteros=Number.isSafeInteger
const originales=JSON.parse(read(new URL('./datos/primitivas42.json',import.meta.url),'utf8'))
for(const t of originales)t.tabla=tabla42(t.tabla)
export const memoria42=p=>p.operaciones42??{propias:[],reservas:[]}
export const catalogo42=p=>[...memoria42(p).propias,...originales]
export const buscar42=(p,id)=>catalogo42(p).find(t=>t.id===id)
export const equivalente42=(p,a)=>catalogo42(p).find(t=>!distinguir42(t.tabla,a))
export const balance42=p=>'Primitivas de secuencias · '+originales.filter(t=>t.formal).length+' de laboratorio con prueba formal · '+originales.filter(t=>!t.formal).length+' de API · '+memoria42(p).propias.length+' personales · /ayuda42'
export function validarOperaciones42(p){
 const d=memoria42(p)
 const error=()=>{throw Error('Registro de operaciones inconsistente. Se conservó el archivo anterior.')}
 if(p.operaciones42===null||!Array.isArray(d.propias)||d.propias.length>64||!Array.isArray(d.reservas)||d.reservas.length>8192||
   d.reservas.some(s=>typeof s!=='string'||!/^[0-9a-f]{64}$/.test(s))||new Set(d.reservas).size!==d.reservas.length)error()
 const previas=new Set()
 for(const [i,t]of d.propias.entries()){
  const {sello,...r}=t
  if(t.id!=='U'+(i+1)||sello!==clave42(r)||!enteros(t.controles)||t.controles<8||t.controles>256||
   !enteros(t.consultas)||t.consultas<0||t.consultas>3000||typeof t.nombre!=='string'||!/^[a-z0-9_-]{1,28}$/i.test(t.nombre)||
   !Array.isArray(t.huellas)||t.huellas.length!==t.controles||t.huellas.some(h=>!d.reservas.includes(h)||previas.has(h))||new Set(t.huellas).size!==t.controles)error()
  for(const h of t.huellas)previas.add(h)
  tabla42(t.tabla)
 }
}
function comprobar(a){
 if(!a||a.tipo!=='scan42'||!/^(?:O[1-5]|R[0-9]{3}|U[1-9][0-9]?)$/.test(a.id)||!Number.isInteger(a.c)||a.c<0||a.c>=16)throw Error('Enlace de operador inválido.')
 return tabla42(a.tabla)
}
function transformar(x,c,t){
 const v=recorrer42(t,x.map(f=>f[c]),true)
 return x.map((f,i)=>f.map((b,k)=>k===c?v[i]:b))
}
export function calcularEnlace42(a,x){return medir41(a.despues,transformar(matriz41(x),a.c,comprobar(a)))}
export function nombreEnlace42(a){comprobar(a);return a.id+' sobre canal '+(a.c+1)+' → '+forma41(a.despues)}
export function codigoEnlace42(a){
 const t=comprobar(a),c=a.c
 return ['function instrumento41(x){',"'use strict';",emitir42(t),matriz41.toString(),exportar41(a.despues).replace('function instrumento41(','function resumir('),
 'const f=matriz41(x),c='+c+',v=operacion42(f.map(r=>r[c]),true);',
 'return resumir(f.map((fila,i)=>fila.map((z,j)=>j===c?v[i]:z)))','}'].join('\n')
}
export function reutilizar42(ajuste,p={},ahora=Date.now()){
 const opciones=[],n=ajuste[0][0][0].length
 const ritmo=p.flujo35?ritmo37(p.flujo35,ahora):{capacidad:6,refuerzo:false}
 const dominios=Array.from({length:n},(_,i)=>new Set(ajuste.flatMap(([x])=>x.map(f=>f[i]))))
 for(const t of catalogo42(p)){
  const a=t.tabla.alfabeto
  for(let c=0;c<n;c++){
   const d=dominios[c]
   if(d.size<2||d.size>a.length||![...d].every(x=>a.includes(x))||t.tabla.salidas.some(s=>Math.abs(s)>1e6))continue
   opciones.push({t,c,extra:a.length-d.size})
  }
 }
 opciones.sort((u,v)=>u.extra-v.extra)
 const combinadas=[]
 for(const {t,c}of opciones.slice(0,Math.min(ritmo.capacidad,ritmo.refuerzo?12:6))){
  const pares=ajuste.map(([x,y])=>[transformar(x,c,t.tabla),y])
  const distintas=new Map(pares.map(f=>[JSON.stringify(f[0]),f]))
  if(distintas.size<6||pares.some(([x,y])=>distintas.get(JSON.stringify(x))[1]!==y))continue
  const r=fabricar41([...distintas.values()],{flow:ritmo.refuerzo})
  for(const z of r.candidatos.filter(z=>z.canales.includes(c)).slice(0,4))
   combinadas.push({coste:z.coste,a:{tipo:'scan42',id:t.id,c,tabla:t.tabla,despues:z.a}})
 }
 return combinadas.sort((a,b)=>a.coste-b.coste).slice(0,12).map(z=>z.a)
}
