// Protocolo de calibración fijado antes del examen. Los jueces entregan
// acierto booleano para la respuesta visible y confianza numérica sólo
// cuando el detalle corresponde al texto y contiene un valor propuesto.
import {readFileSync} from 'node:fs'
const ronda=process.argv[2]??'7'
if(!['6','7'].includes(ronda))throw Error('Elige el examen 6 o el examen 7.')
const leer=(panel,version)=>JSON.parse(readFileSync(new URL('../../Pruebas73/examen'+ronda+'/'+panel+'/'+version+'.json',import.meta.url)))
const valida=p=>Number.isFinite(p)&&p>=0&&p<=1
const sumar=(xs,f)=>xs.reduce((a,x)=>a+f(x),0)
const media=(xs,f)=>xs.length?sumar(xs,f)/xs.length:null
function medida(xs,campo='confianza'){
 const p=x=>x[campo],bien=x=>Number(x.acierto)
 const bandas=Array.from({length:10},()=>[])
 for(const x of xs){
  if(typeof x.acierto!=='boolean'||!valida(p(x)))throw Error('Observación mal formada.')
  bandas[Math.min(9,Math.floor(10*p(x)))].push(x)
 }
 const altas=xs.filter(x=>p(x)>=.8)
 return {n:xs.length,aciertos:sumar(xs,bien),media:media(xs,p),brier:media(xs,x=>(p(x)-bien(x))**2),
  ece:xs.length?sumar(bandas,b=>Math.abs(sumar(b,p)-sumar(b,bien)))/xs.length:null,
  altas:altas.length,erroresAltos:altas.length-sumar(altas,bien),
  bandas:bandas.map((b,i)=>({desde:i/10,n:b.length,aciertos:sumar(b,bien),media:media(b,p)}))}
}
function riesgo(xs,k,campo){
 let faltan=k,errores=0
 for(const v of [...new Set(xs.map(x=>x[campo]))].sort((a,b)=>b-a)){
  const grupo=xs.filter(x=>x[campo]===v)
  const toma=Math.min(faltan,grupo.length)
  errores+=toma*media(grupo,x=>Number(!x.acierto))
  faltan-=toma
  if(!faltan)break
 }
 return errores
}
function porPanel(panel){
 const a=leer(panel,'A'),b=leer(panel,'B')
 const clave=xs=>new Map(xs.map(x=>[x.id,x]))
 const base=clave(a)
 if(base.size!==a.length||b.length!==a.length||clave(b).size!==b.length||b.some(x=>!base.has(x.id)))throw Error('Casos desalineados.')
 const cobertura=xs=>medida(xs.filter(x=>valida(x.confianza)))
 const ambos=b.filter(x=>valida(x.confianza)&&valida(base.get(x.id).confianza))
 const bb=b.filter(x=>valida(x.confianza)&&valida(x.confianzaOriginal))
 const anterior=medida(bb,'confianzaOriginal'),actual=medida(bb)
 const n=Math.min(anterior.altas,actual.altas)
 const k=Math.ceil(bb.length/2)
 return {total:a.length,A:cobertura(a),B:cobertura(b),comunes:{A:medida(ambos.map(x=>base.get(x.id))),B:medida(ambos)},
  mismaRespuesta:{anterior,actual,erroresMismaCobertura:[...new Set([n,k])].filter(Boolean).map(m=>({n:m,antes:riesgo(bb,m,'confianzaOriginal'),ahora:riesgo(bb,m,'confianza')}))}}
}
console.log(JSON.stringify(Object.fromEntries(['mundos','dialogo'].map(p=>[p,porPanel(p)])),null,1))
