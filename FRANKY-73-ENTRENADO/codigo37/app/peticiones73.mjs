// Separar la presuposición del hueco que el usuario quiere rellenar.
// Se guardan únicamente declaraciones, nunca la respuesta sugerida.
import {grupo,negacion,articulo,copula,ordinales,esColor} from './semlexico72.mjs'
import {recursosRelato72 as api} from './relato72.mjs'
import {normal59} from './indice59.mjs'
const interrogativo=grupo('que quien quienes cual cuales donde cuando como cuantos cuantas cuanto adonde')
const huecos=grupo('saber averiguar recordar confirmar conocer decirme recordarme olvidado olvide ignoro desconozco')
const memoria=grupo('recuerdo acuerdo se encuentro conozco')
const pedir=grupo('dime pasame dame cuentame aclarame indicame recuerdame confirmame apuntame mencioname')
const atributos=grupo('nombre lugar ciudad persona dia mes hora sitio titulo palabra apellido numero pais destino valor color direccion cantidad material opcion fecha origen')
const duda=grupo('faltaria falta querria necesito quisiera busco interesa preguntaba pregunto')
const posesivo=grupo('mi mis mio mia mios mias')
const enlace=grupo('de del al en con para a por me le un una se ha he los las al la el que su tus mi solo')
const contexto=grupo('segun dice piensa dijo cree duda no ni nadie si aunque quiza tal quizas salvo excepto nuevo otra otro perdido cambio ahora ya')
const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
const meses=grupo('enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre')
const pedido=grupo('pedir pidio piden traer llevar traerle darle dar pasar alcanzar necesita quiere nombrar referir significa significa')
const palabras=s=>s.normalize('NFC').match(/[\p{L}\p{N}]+(?:[-_][\p{L}\p{N}]+)*/gu)??[]
const hay=(ts,set)=>ts.some(t=>set.has(t.k))
export function indirecta73(s){
 if(s.length>500||s.includes('¿')||s.includes('?'))return null
 const inicio=Math.max(s.lastIndexOf(';'),s.lastIndexOf('!'),s.slice(0,-1).lastIndexOf('.'))+1
 const xs=palabras(s.slice(inicio)),ks=xs.map(normal59)
 if(ks.length<2||ks.includes('si')||ks.includes('que')&&ks.includes('dijo'))return null
 const y=ks.lastIndexOf('y'),desde=y>0&&ks.length-y>2?y+1:0
 const i=ks.findIndex((k,j)=>j>=desde&&(pedir.has(k)||huecos.has(k)&&j>0||huecos.has(k)&&!k.endsWith('r')||
  duda.has(k)&&(ks[j-1]==='me'||k!=='falta'&&k!=='faltaria')||memoria.has(k)&&ks[j-1]==='no'))
 if(i<0||ks[i-1]==='para'||ks.slice(desde,i).some(k=>['dice','dicen','cree','afirma','cuando','quieres','puedes'].includes(k)))return null
 let j=i+1
 while(['de','del','bien','aun','solo'].includes(ks[j])||huecos.has(ks[j]))j++
 if(j>=ks.length||['si','que'].includes(ks[j])&&xs[j]==='que'&&ks.length-j>5)return null
 const formal=interrogativo.has(ks[j])
 if(!formal&&!articulo.has(ks[j])&&!posesivo.has(ks[j]))return null
 if(!formal&&['necesito','busco','quisiera','interesa','querria'].includes(ks[i])&&!atributos.has(ks[j+1]))return null
 const fin=['anda','porfa','favor','gracias'].includes(ks.at(-1))?ks.at(-1)==='favor'?-2:-1:undefined
 const pregunta='¿'+(formal?'':'Cuál es ')+xs.slice(j,fin).join(' ')+'?'
 return {pregunta,entrada:s.slice(0,inicio)+(desde?xs.slice(0,y).join(' '):'')}
}
function respuesta(datos,valor,metodo){
 const evidencia=[...new Set(datos)].map(f=>({contenido:f.s,turno:f.i,clausula:f.j,metodo}))
 if(!valor)return {evidencia,valor:null,estado:'desconocido',texto:'Me falta información. ¿Puedes confirmar cuál de las opciones sigue vigente?',confianza:0,decisivo:true}
 return {valor,texto:valor+'.',estado:'hipotesis',confianza:.64,evidencia,decisivo:true}
}
function etiqueta(q,fs){
 if(!hay(q,interrogativo))return null
 const lista=[]
 for(let k=0;k<fs.length;k++){
  const f=fs[k],z=f.ts
  if(hay(z,contexto))continue
  const v=z.findIndex(t=>t.v==='llamar'||['denominar','apodar','significar'].includes(t.v)||['denominamos','significa','llamamos'].includes(t.k))
  if(v<0||z.length<v+3)continue
  let alias=z[v+1],objeto=z.slice(v+2)
  if(z[v].k==='significa'){alias=z[v-1];objeto=z.slice(v+1)}
  else if(!['a','al'].includes(objeto[0].k))continue
  if(!alias||articulo.has(alias.k)||objeto.some(t=>['y','pero','o'].includes(t.k)))continue
  while(objeto.length&&(articulo.has(objeto[0].k)||['a','al'].includes(objeto[0].k)))objeto.shift()
  if(!objeto.length||objeto.length>8)continue
  const apoyo=fs.slice(k+1).findLast(g=>g.ts.some(t=>t.k===alias.k)&&!hay(g.ts,negacion))
  const citado=q.some(t=>t.k===alias.k)
  if(citado||apoyo&&q.some(t=>pedido.has(t.k)||pedido.has(t.v)))lista.push({valor:objeto.map(t=>t.t).join(' '),fs:apoyo?[f,apoyo]:[f]})
 }
 if(lista.length)return respuesta(lista.flatMap(t=>t.fs),new Set(lista.map(t=>t.valor)).size===1?lista[0].valor:null,'designación local')
 return null
}
function ordinal(q,fs){
 // El selector ordinal se interpreta sobre una clase única de referentes.
 const tipo=q.some(t=>t.k==='dia'||t.k==='cuando')?t=>dias.has(t.k):q.some(t=>t.k==='mes')?t=>meses.has(t.k):
  q.some(t=>t.k==='color'||t.k==='tono')?esColor:null
 if(!tipo)return null
 const opciones=[]
 let eleccion=null
 for(const f of fs){
  if(hay(f.ts,contexto)&&!f.ts.some(t=>t.k==='ahora'))return null
  for(const t of f.ts){
   if(tipo(t)&&!opciones.some(x=>x.t.k===t.k))opciones.push({f,t})
   const n=ordinales.indexOf(t.k.replace(/a$/u,'o'))
   if(n>=0||t.k==='primer'||t.k==='ultimo'||t.k==='ultima')eleccion={f,n:n>=0?n:t.k==='primer'?0:opciones.length-1}
  }
 }
 if(opciones.length<2||!eleccion||!opciones[eleccion.n]||eleccion.f.ts.some(tipo))return null
 return respuesta([...opciones.map(x=>x.f),eleccion.f],opciones[eleccion.n].t.t,'posición entre opciones')
}
const forma=t=>t.v==='valer'||['vale','valen','cuesta','cuestan','equivale','equivalen','paga','pagan'].includes(t.k)
function escala(q,fs){
 // Cotizaciones locales, separadas de operaciones sobre cantidades.
 if(!q.some(t=>forma(t))||!q.some(t=>t.k.startsWith('cuant'))||q.some(t=>t.n>1||['mas','menos','total','juntos','y'].includes(t.k)))return null
 const claves=q.filter(t=>!articulo.has(t.k)&&!t.k.startsWith('cuant')&&!forma(t)&&!enlace.has(t.k))
 const datos=[]
 for(const f of fs){
  if(hay(f.ts,contexto))continue
  let a=[],v=null
  for(const t of f.ts){
   if(t.k==='y'||t.k==='pero'){a=[];continue}
   if(forma(t)){v=t;continue}
   if(v&&t.n!==null&&a.length){
    if(a.some(u=>claves.some(c=>c.k===u.k))&&q.some(x=>x.k===v.k||x.v&&x.v===v.v))datos.push({f,valor:t.t})
    a=[];v=null
   }else if(!articulo.has(t.k)&&!enlace.has(t.k))a.push(t)
  }
 }
 if(!datos.length)return null
 const ult=datos.at(-1)
 if(fs.slice(fs.indexOf(ult.f)+1).some(f=>hay(f.ts,contexto)))return null
 return respuesta(datos.map(x=>x.f),datos.every(x=>x.valor===ult.valor)?ult.valor:null,'valor por unidad')
}
export function peticion73(pregunta,filas,indirecta){
 const q=api.leer(pregunta)
 if(!q.length||hay(q,negacion)||q.some(t=>['cree','dice','segun','penso','antes','si','seria','puede'].includes(t.k)))return null
 const fs=filas.slice(-10).map(f=>({...f,ts:api.leer(f.s)}))
 const r=etiqueta(q,fs)??ordinal(q,fs)??escala(q,fs)
 if(r||!indirecta)return r
 const ids=q.some(t=>t.k==='numero')||q.some(t=>fs.some(f=>f.ts.some((v,j)=>v.k===t.k&&f.ts[j+1]?.n>0)))
 if(!ids)return null
 const mio=hay(q,posesivo)
 const puntuados=[]
 for(const [i,f] of fs.entries()){
  const ns=f.ts.filter(t=>t.n>1||t.n!==null&&/^\d+$/u.test(t.t))
  if(ns.length!==1||hay(f.ts,contexto))continue
  const otro=fs.slice(i+1).filter(g=>!g.ts.some(t=>t.n>1))
  const clave=f.ts.filter(t=>t.n===null&&!enlace.has(t.k)&&!articulo.has(t.k)&&!copula.has(t.k))
  const foco=otro.find(g=>g.ts.some(t=>clave.some(x=>t.k===x.k)))
  const n=Number(hay(f.ts,posesivo)&&mio)*3+Number(!!foco)*2+Number(clave.some(t=>q.some(x=>x.k===t.k)))
  if(n)puntuados.push({n,f,foco,valor:ns[0].t})
 }
 const [a,b]=puntuados.sort((x,y)=>y.n-x.n)
 if(!a||a.n===b?.n)return null
 return respuesta([a.f,a.foco].filter(Boolean),a.valor,'identificador asociado al referente')
}

// Las observaciones numéricas de una conversación se envían al mismo
// buscador que /ejemplos73. La consulta siempre se separa del ajuste.
import {inducir73,inferir73,sondear73} from './programas73.mjs'
const enteros=s=>{
 const a=s.trim().split(/[,\s]+/u)
 return a.length>=1&&a.length<=4&&a.every(x=>/^-?\d{1,7}$/u.test(x)&&Math.abs(+x)<=1e6)?a.map(Number):null
}
export function ejemplosNumericos73(q,filas){
 if(filas.length<3||!/\d/u.test(q))return null
 const citado=q.match(/[«"“(\[]([^«"»”“()\[\]]+)[»"”)\]]/u)
 const x=enteros(citado?.[1]??q.replace(/^[^\d-]+|[^\d]+$/gu,''))
 if(!x)return null
 const ajuste=[],fuentes=[]
 for(const f of filas.slice(-20).reverse()){
  const m=f.s.match(/^[«"“(\[]?([0-9,\s-]{1,62})[»"”)\]]?\s*(?:→|->|=>|da|produce|pasa a|se convierte en)\s*[«"“]?(-?\d{1,12})[»"”]?$/iu)
  if(!m)break
  const xs=enteros(m[1])
  if(xs?.length!==x.length)break
  ajuste.unshift([...xs,+m[2]])
  fuentes.unshift(f)
 }
 if(ajuste.length<3)return null
 const m=inducir73(ajuste),r=inferir73(m,x)
 const evidencia=fuentes.map(f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo:'inducción sobre observaciones'}))
 const propuesta=r.valor===null?sondear73(m,[x,...x.map((_,j)=>x.map((v,k)=>j===k?0:v))]):null
 const pregunta=m.estado==='contradiccion'?'Hay salidas incompatibles para la misma entrada. ¿Cuál corrijo?':
  'Me faltan datos. ¿Qué salida observas para '+JSON.stringify(propuesta?.x??x)+'?'
 return {...r,evidencia,reglas:m.reglas.slice(0,4),texto:r.valor==null?pregunta:String(r.valor),decisivo:true}
}
