// Rotaciones respecto del observador. El estado inicial y cada cambio son
// hechos separados para poder reconstruir una secuencia tras restaurarla.
import {grupo,hay,igual,verbo,negacion,mental,numero} from './semlexico72.mjs'
import {resultado,ambiguo} from './semrespuesta72.mjs'
import {expresar} from './semconsulta72.mjs'

const brujula='norte noreste este sureste sur suroeste oeste noroeste'.split(' ')
const orientar=grupo('mirar apuntar orientar señalar dirigir enfocar')
const girar=grupo('girar rotar virar doblar')
const sentidos=grupo('izquierda derecha horario antihorario')
const excluir=new Set([...negacion,...mental,...grupo('cada siempre cuando mientras si aunque segun vez que podria quizas ejemplo regla')])
const orientado=grupo('mirando apuntando orientado orientada orientados orientadas dirigido dirigida')
const auxiliares=grupo('estoy estamos esta estan estaba estaban')
const enlace=grupo('al a hacia')
function amplitud(xs){
 const i=xs.indexOf('grados')
 if(i>0){
  const [n,j]=numero(xs.slice(0,i))
  if(n===null||i!==j||n%45!==0)return
  return n/45
 }
 if(hay(xs,grupo('media medias')))return 4
 const [n]=numero(xs)
 if(hay(xs,grupo('cuarto cuartos')))return 2*(n??1)
 if(xs.includes('octavo'))return n??1
 if(xs.includes('vuelta')||xs.includes('vueltas'))return 8*(n??1)
 if(n===null&&hay(xs,sentidos))return 2
}
function observador(c,i,pregunta){
 const {xs,frase,nombre}=c
 if(verbo(xs[i],nombre)?.persona===1||xs.includes('estoy'))return 'yo'
 const a=pregunta?xs.slice(i+1).filter(x=>!orientado.has(x)&&!auxiliares.has(x)):xs.slice(0,i).filter(x=>!auxiliares.has(x))
 const s=frase(a)
 if(s&&!['ella','ellos','ellas'].includes(s))return s
 const filas=c.aristas('',Infinity,'orientacion')
 if(filas.length===1)return filas[0].sujeto
}
export function registrarRumbo(c){
 if(hay(c.xs,excluir)||c.xs.length>22)return
 const {xs,escribir}=c
 const i=xs.findIndex(x=>orientado.has(x)||orientar.has(verbo(x,c.nombre)?.lema))
 const j=xs.findIndex(x=>girar.has(verbo(x,c.nombre)?.lema)||(verbo(x,c.nombre)?.lema==='dar'&&xs.includes('vuelta')))
 const k=i>=0?i:j
 if(k<0)return
 const s=observador(c,k,false)
 if(!s||s.length>90)return
 const a=xs.slice(k+1)
 const d=a.find((x,n)=>brujula.includes(x)&&(!n||enlace.has(a[n-1])||a[n-1]==='el')&&n===a.length-1)
 if(d){
  escribir(s,'orientacion',d,{fuente:'orientación inicial',tiempo:c.tiempo+1})
  return {ceder:true}
 }
 if(j<0)return
 const anterior=c.consulta(s,'orientacion')
 const n=brujula.indexOf(anterior.valor)
 if(n<0)return
 const giro=amplitud(a),sentido=a.find(x=>sentidos.has(x))
 if(!Number.isSafeInteger(giro)||!sentido&&giro%4!==0)return
 const rotacion=['izquierda','antihorario'].includes(sentido)?-giro:giro
 escribir(s,'orientacion',brujula[(n+rotacion%8+8)%8],{fuente:'giro de '+rotacion*45+' grados',tiempo:c.tiempo+1})
 return {ceder:true}
}
export function preguntarDireccion(c){
 if(hay(c.xs,negacion)||hay(c.xs,mental)||c.xs.includes('segun')||c.xs.includes('si'))return
 const {xs}=c
 if(!hay(xs,grupo('hacia donde adonde orientacion direccion cardinal rumbo')))return
 let k=xs.findIndex(x=>orientar.has(verbo(x,c.nombre)?.lema)||orientado.has(x))
 if(k<0&&!hay(xs,grupo('orientacion direccion cardinal rumbo')))return
 const a=c.aristas('',Infinity,'orientacion')
 if(!a.length)return
 const s=k<0?null:observador(c,k,true)
 if(!s&&a.length!==1)return ambiguo(a,'¿Qué orientación quieres conocer?')
 const sujeto=s||a[0].sujeto
 const r=c.consulta(sujeto,'orientacion')
 if(!r.valor)return expresar(c,r)
 const e=c.hechos.filter(f=>!f.perspectiva&&f.relacion==='orientacion'&&igual(sujeto,f.sujeto))
 const i=e.findLastIndex(f=>f.fuente==='orientación inicial')
 return expresar(c,resultado('conocido',r.valor,'',e.slice(Math.max(i,0)),.85))
}
