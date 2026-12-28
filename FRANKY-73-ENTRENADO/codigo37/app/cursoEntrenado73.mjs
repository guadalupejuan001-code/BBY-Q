import {readFileSync} from 'node:fs'
import {ejecutar73} from './programas73.mjs'
import {aplicarMecanismo73} from './mecanismos73.mjs'
export {experimento73} from './mecanismos73.mjs'
let cache
const temas=()=>cache??=JSON.parse(readFileSync(new URL('./datos/cursoEntrenado73.json',import.meta.url)))
function tema(nombre){
 const banco=temas()
 if(!Object.hasOwn(banco,nombre))throw Error('Tema desconocido. Consulta /curso73.')
 return banco[nombre]
}
export function curso73(nombre){
 if(nombre)return structuredClone(tema(nombre))
 return Object.entries(temas()).map(([tema,t])=>({tema,area:t.area,entradas:t.entradas,unidad:t.unidad}))
}
function exigir(p,t){if(!p)throw Error(t)}
export function aplicarTema73(t,x){
 const {entradas,naturales=[],positivos=[],tipo,reglas}=t
 if(!Array.isArray(x)){
  exigir(x&&typeof x==='object'&&Object.keys(x).length===entradas.length&&entradas.every(k=>Object.hasOwn(x,k)),'Parámetros necesarios · '+entradas.join(', '))
  x=entradas.map(k=>x[k])
 }
 exigir(x.length===entradas.length,'Faltan parámetros o hay datos sobrantes. Orden · '+entradas.join(', '))
 const evidencia={area:t.area,tipo,entradas,reglas,ajuste:t.ajuste,control:t.control,unidad:t.unidad}
 let valor
 if(tipo==='vector'){
  const [a,b,s]=x
  exigir(Array.isArray(a)&&a.length>0&&a.length<=64&&Array.isArray(b)&&b.length===a.length,'Usa dos vectores de 1 a 64 coordenadas y un tiempo.')
  const eje=tema(t.componente)
  const r=a.map((u,i)=>aplicarTema73(eje,[u,b[i],s]).valor)
  evidencia.componente=t.componente;evidencia.reglas=eje.reglas
  valor=r.includes(null)?null:r
 }else{
  exigir(x.every(v=>Number.isSafeInteger(v)&&Math.abs(v)<=1000000),'Usa enteros de magnitud hasta un millón.')
  exigir(naturales.every(i=>x[i]>=0)&&positivos.every(i=>x[i]>0),'Valor fuera del dominio de esta tarea.')
  if(t.comunes)exigir(x[2]<=Math.min(x[0],x[1]),'El grupo común supera a uno de los censos.')
  if(t.anillo)exigir(x[0]<x[2],'La posición inicial está fuera del anillo.')
  if(t.indice)exigir(x[2]<x[1],'El índice de columna debe ser menor que el ancho.')
  if(t.saldo)exigir(x[2]<=x[0]+x[1],'Las bajas exceden el total disponible.')
  if(tipo==='binario')valor=aplicarMecanismo73({n:x.length,reglas},x)
  else{
   const candidatos=[...new Set(reglas.map(r=>ejecutar73(r,x)))]
   valor=candidatos.length===1?candidatos[0]:null
  }
 }
 return {valor,estado:valor===null?'sin consenso o fuera de rango':'hipotesis',confianza:valor===null?0:.6,evidencia}
}
export function calcular73(nombre,x){
 return aplicarTema73(tema(nombre),x)
}
