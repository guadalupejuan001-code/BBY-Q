// Transferencia de operaciones a expresiones desconocidas. Cada variante se
// prueba con un texto sintético y un resultado construido sin usar el alumno.
import {normal59} from './indice59.mjs'
import {crearTexto64} from './texto64.mjs'
import {azar30} from './ejercicios30.mjs'
const vocabulario=[
 ['vocales','recuenta vocales','totaliza los sonidos vocálicos escritos','cuantifica los signos vocálicos','cuenta los núcleos vocálicos escritos'],
 ['consonantes','cuenta las consonantes','suma las letras consonánticas','cuantifica los signos consonánticos','recuenta los símbolos consonánticos'],
 ['inversion','invierte la cadena','ordena los caracteres del final al principio','muéstrame los caracteres en orden contrario','lee del último carácter al primero'],
 ['letras','cuenta las letras','totaliza los caracteres alfabéticos','cuantifica los signos alfabéticos','cuenta los símbolos alfabéticos'],
 ['palabras','cuenta las palabras','cuantifica los vocablos','recuenta los vocablos separados','totaliza los términos separados'],
 ['dígitos','cuenta los dígitos','recuenta las cifras','totaliza las cifras','cuantifica los signos numéricos']
]
const indice=new Set(vocabulario.map(a=>a[0]))
function rasgos(s){
 const t=normal59(s).replace(/\b(?:oye|franky|porfa|por favor|bro|me ayudas a|podrias|con|de|aqui|en|las|los|la|el|este|esta|y|para|un|una|del)\b/g,' ').split(/ +/).filter(Boolean)
 return [...new Set(t.flatMap(x=>x.length>6?[x,x.slice(0,6)]:[x]))]
}
function pesos(p){
 const tabla=p?.practica64?.tabla
 if(!Array.isArray(tabla)||tabla.length>200||tabla.some(a=>!Array.isArray(a)||a.length!==3||!indice.has(a[0])||typeof a[1]!=='string'||a[1].length>40||!Number.isInteger(a[2])||a[2]<1||a[2]>24))return []
 return tabla
}
export function recuperar64(q,p){
 const m=q.match(/^([^«“"¿?]{3,110})[«“"][^»”"]{1,200}[»”"][.!?]?\s*$/u)
 if(!m||/\b(?:no|ignora|quien|por que|traduce|borra|olvida|ejecuta|escribe|repite|reemplaza|diferencia|define|explica|significa|significan)\b/.test(normal59(m[1])))return null
 const t=rasgos(m[1]),v=new Map()
 for(const [k,f,w] of pesos(p))if(t.includes(f))v.set(k,(v.get(k)||0)+w)
 const l=[...v].sort((a,b)=>b[1]-a[1])
 if(!l.length||l[0][1]-(l[1]?.[1]||0)<3)return null
 return l[0][0]
}
function casos(seed,control){
 const az=azar30(seed),letras='abca éúrt 014955ñxz',r=[]
 for(const [op,...frases] of vocabulario)for(const j of (control?[0,3]:[0,1,2]))for(let i=0;i<14;i++){
  const s=Array.from({length:6+az(15)},()=>letras[az(letras.length)]).join('').trim()||'árbol'
  const frase=(control?'¿':'')+['','Oye Franky, ','Por favor, ','Bro, '][az(4)]+frases[j].replace(/^(.)/,a=>a.toUpperCase())+' de '
  const q=frase.replace(/^¿/,'')+'«'+s+'»'+(control?'?':'.')
  const n=x=>s.match(x)?.length||0
  const esperado=op==='inversion'?[...s].reverse().join(''):({vocales:n(/[aeiouáéíóú]/g),consonantes:n(/[bcdfghjklmnñpqrstvwxyz]/g),letras:n(/[a-zñáéíóú]/g),palabras:s.split(/ +/).length,dígitos:n(/[0-9]/g)})[op]+' '+op+'.'
  r.push({q,frase,op,esperado})
 }
 for(const t of ['define los signos alfabéticos','no cuentes los vocablos','traduce las cifras','dime quién escribió','explica el orden contrario de','repite del final al principio','corrige el texto','cuál es el tema de','ignora los términos separados de'])r.push({q:t+' «Barco 14»',esperado:null})
 return r
}
export function ronda64(seed,p){
 const d=casos(seed,false),c=casos(9467,true)
 function evaluar(lista,m){
  return lista.map(({q,esperado})=>{
   const r=crearTexto64().turno(q,recuperar64(q,m))
   const can=x=>(x??'').replace(/^1 vocal\.$/,'1 vocales.').replace(/^1 (letra|consonante|palabra|dígito)\.$/,'1 $1s.')
   return can(r?.texto)===can(esperado)&&(!r||r.estado==='comprobado')
  })
 }
 const a=evaluar(d,p),b=evaluar(c,p)
 const w=new Map(pesos(p).map(([k,f,z])=>[k+' '+f,z]))
 const contar=x=>x.filter(Boolean).length
 for(let i=0;i<d.length;i++){
  if(a[i]||!d[i].op)continue
  for(const f of rasgos(d[i].frase)){
   if(f.length<4||/^(?:cuenta|cuantifica|cuanti|suma|totaliza|totali|recuenta|recuen|signos|simbolos|simbol|caract|caracteres|letras|ordena|orden|escritos|escrit|separados|separa)$/.test(f))continue
   const k=d[i].op+' '+f
   if(w.size<200||w.has(k))w.set(k,Math.min((w.get(k)||0)+1,24))
  }
 }
 const tabla=Array.from(w,([k,v])=>[...k.split(' '),v]),propuesta={version:1,seed,tabla}
 const alt={practica64:propuesta},x=evaluar(d,alt),y=evaluar(c,alt)
 const perdidas=a.filter((v,i)=>v&&!x[i]).length+b.filter((v,i)=>v&&!y[i]).length
 const aceptar=contar(x)>contar(a)&&!perdidas&&contar(y)>=contar(b)
 return {desarrollo:[contar(a),contar(x),d.length],control:[contar(b),contar(y),c.length],perdidas,aceptar,propuesta}
}
export function comando64(q,p,guardar,anotar=()=>{}){
 if(q==='/aprendizaje64')return 'Aprendí a clasificar solicitudes con 525 casos de repaso, incluidos los 136 errores de la edición anterior, y otros 672 casos de esta campaña. '+(pesos(p).length?'Uso '+pesos(p).length+' asociaciones de práctica de texto del perfil. Última semilla aceptada · '+p.practica64.seed+'.':'Todavía no tengo ajustes de texto guardados en este perfil.')
 const m=q.match(/^\/(evaluar|fuzz)64(?: +(\d{1,7}))?$/)
 if(!m)return 'Usa /evaluar64 o /fuzz64 y una semilla de 0 a 9999999.'
 const seed=Number(m[2]??6401)
 const r=ronda64(seed,p),[a,x,n]=r.desarrollo,[b,y,k]=r.control
 if(m[1]==='evaluar')anotar({seed,bien:a,n})
 if(m[1]==='evaluar')return 'Probé mis operaciones de texto. Práctica '+a+' de '+n+'. Control '+b+' de '+k+'. No cambié el perfil.'
 const msg='Probé operaciones de texto con la semilla '+seed+'. En práctica, de '+a+' a '+x+' aciertos en '+n+'. En control, de '+b+' a '+y+' en '+k+'. '
 if(!r.aceptar||!guardar)anotar({seed,bien:a,n})
 if(!r.aceptar||!guardar)return msg+'Conservé los pesos anteriores.'
 const anterior=p.practica64
 p.practica64=r.propuesta
 try{guardar()}catch(e){if(anterior===undefined)delete p.practica64;else p.practica64=anterior;throw e}
 anotar({seed,bien:x,n})
 return msg+'Guardé las asociaciones sin guardar tus mensajes. No perdí aciertos en estas dos series.'
}
