import {readFileSync} from 'node:fs'
import {normal59 as n} from './indice59.mjs'
import {analizarVerbo56,conjugar56,flexionNueva59,lemas56} from './verbos56.mjs'
const leer=archivo=>readFileSync(new URL('./datos/'+archivo,import.meta.url),'utf8')
const verbos=new Set(lemas56()), tabla=new Map()
for(const linea of leer('acciones67.txt').trim().split('\n')){
 const [lema,significado,resto]=linea.split('|')
 tabla.set(n(lema),{lema,significado,resto})
}
let dic
function anterior(){
 if(!dic){
  dic=new Map()
  const seis=JSON.parse(leer('curso06.json'))
  for(const [k,acepciones] of Object.entries(seis.portable)){
   const lista=dic.get(n(k))||[]
   for(const {d,p} of acepciones)if(d)lista.push({nombre:k,def:d,clase:p})
   dic.set(n(k),lista)
  }
 }
 return dic
}
export const acciones67=tabla.size
const forma=(lema,t,p,num)=>verbos.has(lema)?conjugar56(lema,t,p,num):flexionNueva59(lema,t,p,num)
const tiempos=['pasado','presente','futuro']
const pronombres=['yo','tú','ella','nosotros','ustedes','ellas']
function formar(f,tiempo,persona,numero){
 const plural=numero==='plural'
 const sujeto=pronombres[persona-1+(plural?3:0)]
 const v=forma(f.lema,tiempo,plural&&persona===2?3:persona,numero)
 const posesivo=plural?(persona===1?'nuestro':'su'):[null,'mi','tu','su'][persona]
 const c=f.resto.replace(/\bmis?\b/g,a=>posesivo+(a==='mis'?'s':'')).replace('nuestro familia','nuestra familia').replace('nuestro vecina','nuestra vecina').replace('nuestro libreta','nuestra libreta').replace('nuestros palabras','nuestras palabras')
  .replace(/\bpienso\b/,forma('pensar','presente',plural&&persona===2?3:persona,numero))
 return ({pasado:'Ayer',presente:'Hoy',futuro:'Mañana'})[tiempo]+' '+sujeto+' '+v+' '+c+'.'
}
function ejemplos(f,t){
 const lista=tiempos.filter(x=>t.includes(x))
 const nums=['singular','plural'].filter(x=>t.includes(x))
 const persona=/\b(?:tercera|ella|ellas|ellos)\b/.test(t)?3:/\b(?:segunda|tu|ustedes)\b/.test(t)?2:1
 return (lista.length?lista:tiempos).map(k=>(nums.length?nums:['singular']).map(num=>formar(f,k,persona,num)).join(' ')).join('\n')
}
export function crearAcciones67(){
 let foco=null
 const borrar=()=>{foco=null}
 function turno(q){
  const prev=foco;borrar()
  const t=n(q).replace(/^(?:(?:oye|franky|y|ahora|pz|por favor|entonces) )+/,'')
  if(q.startsWith('/')&&!/^\/(?:diccionario67|verbo67)\b/.test(q))return null
  const m=t.match(/^(?:que significa|que quiere decir|como (?:usas|se usa)|explicame|define|cual es el significado de|verbo67|diccionario67|que tiempo (?:tiene|es)|de que verbo viene|cual es el infinitivo de|usa|dame (?:un )?ejemplos? (?:del verbo|de|con)|conjuga) (?:(?:el |la )?(?:verbo|palabra|forma verbal) )?([a-zñ]+)(?: (en (?:una? (?:oracion|frase|ejemplo)|pasado|presente|futuro|singular|plural|los tres tiempos)(?: (?:y |en |con |pasado|presente|futuro|los tres tiempos|singular|plural))?.*|en el diccionario))?$/)
  const seguimiento=prev&&/^(?:(?:me (?:das|puedes dar)|ponme|pon|dame|otra vez|conjugalo|usalo|con ejemplos|usala|como se (?:usa|conjuga)|como lo (?:digo|dirias)|pasalo|dimelo|dilo|cambialo|un|otro|ejemplos?|en|al|plural|singular|presente|pasado|futuro|los tres tiempos)(?: .{0,96})?|otra acepcion)$/.test(t)&&/\b(?:ejemplo|ejemplos|conjugalo|oracion|frase|tiempos|pasado|presente|futuro|plural|singular|conjuga|otra acepcion)\b/.test(t)
  if(!m&&!seguimiento)return null
  const clave=m?.[1]||n(prev.lema),pedirTiempo=/\b(?:conjuga|ejemplo|ejemplos|usa|usas|frase|oracion|tiempos|pasado|presente|futuro|plural|singular)\b/.test(t)
  const raw=q.toLowerCase().match(/[\p{L}]+/gu)?.reverse().find(x=>n(x)===clave)||clave
  const variantes=analizarVerbo56(raw).filter(v=>!v.sinTilde)
  const lemas=[...new Set(variantes.map(v=>v.lema))]
  const explicito=/\b(?:verbo|verbo67|conjuga|infinitivo|tiempo|forma verbal|diccionario67)\b/.test(t)
  let f=tabla.get(clave)
  if(!f&&lemas.length===1&&explicito)f=tabla.get(n(lemas[0]))
  if(m&&/^(?:usa|explicame) /.test(t)&&!m[2]&&!explicito)return null
  if(!f&&!explicito)return null
  if(!f){
   if(lemas.length&&/tiempo|infinitivo|de que verbo/.test(t)){
    return 'Para «'+raw+'» encuentro '+[...new Set(variantes.map(v=>v.lema+' en '+v.tiempo+' '+v.numero))].join(' o ')+'.'+(variantes.length>1?' Dame una frase para distinguir las lecturas.':'')
   }
   if(!/^(?:diccionario67|verbo67) |(?:significa|explicame|define) el verbo /.test(t))return null
   const fichas=anterior().get(clave)?.filter(x=>!/\bverbo(?:67)?\b/.test(t)||x.clase==='verbo')
   if(!fichas?.length)return 'No encuentro una definición segura para «'+clave+'» en esa consulta. ¿En qué frase aparece?'
   return 'De mi diccionario anterior, '+fichas.slice(0,3).map(x=>'«'+x.nombre+'» ('+x.clase+'). '+x.def).join(' ')+(fichas.length>1?' ¿Cuál es el contexto?':'')
  }
  if(!explicito&&m&&!/^(?:que significa|que quiere decir|como se usa|como usas|define|dame|usa) /.test(t))return null
  if(!m&&/^otra acepcion/.test(t)){
   const v=anterior().get(n(f.lema))?.filter(x=>x.clase==='verbo')
   foco=f
   return v?.length?'Otros usos que recoge mi diccionario para «'+f.lema+'». '+v.slice(0,3).map(x=>x.def).join(' '):'No tengo otra acepción comprobada de ese verbo.'
  }
  const nueva=tiempos.find(x=>t.includes(x))||(!m?prev?.tiempo:null)
  const numero=/\bplural\b/.test(t)?'plural':/\bsingular\b/.test(t)?'singular':(!m?prev?.numero:null)
  foco={...f,tiempo:nueva,numero}
  const contexto=t+(numero&&!/\b(?:plural|singular)\b/.test(t)?' '+numero:'')+(nueva&&!tiempos.some(x=>t.includes(x))?' '+nueva:'')
  if(pedirTiempo&&!/^(?:que tiempo|de que verbo|cual es el infinitivo)/.test(t))return ejemplos(f,contexto)
  const v=variantes.filter(x=>x.lema===f.lema)
  const lectura=v.length?'«'+raw+'» viene de «'+f.lema+'» y puede ser '+[...new Set(v.map(x=>x.tiempo+' '+x.numero))].join(' o ')+'. ':''
  return lectura+'Un significado de «'+f.lema+'» es '+f.significado+'. Por ejemplo, «'+formar(f,'presente',1,'singular').replace(/\.$/,'')+'».'
 }
 return {turno,borrar}
}
