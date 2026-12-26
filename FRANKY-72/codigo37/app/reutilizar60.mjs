// Transferencia entre módulos históricos. Los ejemplos son listas de enteros,
// nunca instrucciones ejecutables. Se filtra por observaciones del interlocutor.
// Ningún acierto se añade a las recompensas ni al perfil de forma automática.
import {paginas60} from './entrenamiento38.mjs'
import {forma29,computar29,rasgos29,atributos29} from './formula29.mjs'
import {forma40,computar40,rasgos40} from './lenguaje40.mjs'
import {aplicar52,formula52} from './inducir52.mjs'
import {inferir59,predecir59} from './induccion59.mjs'
import {entrada37,deFila37} from './registro37.mjs'
import {readFileSync} from 'node:fs'
import {sinRegistro45} from './habla45.mjs'
import {reservado24} from './aprender24.mjs'
let programas40
function programas(){return programas40??=JSON.parse(readFileSync(new URL('datos/inventos40.json',import.meta.url),'utf8')).programas}
const canon=x=>JSON.stringify(x)
const numero=n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e6
const valida=x=>Array.isArray(x)&&x.length<=24&&x.every(k=>numero(k)&&Math.abs(k)<=512)
const leer=s=>{try{const x=JSON.parse(s);return valida(x)?x:null}catch{return null}}
const normal=q=>q.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/[−–]/gu,'-').replace(/[¿?¡!]/g,' ').replace(/\s+/g,' ').trim()
const entrada=/\[ *(?:-?\d{1,3}(?: *, *-?\d{1,3})*)? *\]/g
const par=new RegExp('('+entrada.source+') *(?:→|=>|->|=|produce|da|devuelve|sale|arroja|se vuelve|se convierte en) *(-?\\d{1,7})(?!\\d)','gu')
const tienePares=/(?:→|=>|->|=|produce|da|devuelve|sale|arroja|se vuelve|se convierte en)/
export function listaPublica60(q){
 if(!q.includes('[')||!q.includes(']')||q.length>900||q.startsWith('/'))return q
 // Unicamente se sustituye para el filtro, tras comprobar la gramática.
 const n=normal(q)
 if(!tienePares.test(n)&&!/^(?:(?:y|ahora|entonces|prueba|hazlo) )*(?:con |para |si entra |si le doy |al recibir |si recibe )?\[/.test(n))return q
 const partes=[...n.matchAll(entrada)]
 if(!partes.length||partes.length>14||!partes.every(x=>leer(x[0])))return q
 const residuo=n.replace(par,' tabla ').replace(entrada,' lista ')
 if(/[\[\]\d]/.test(residuo)||/\b(?:datos personales|direccion|telefono|password|numero de cuenta|pin|clave|secreto)\b/.test(residuo))return q
 return residuo
}
function predecir(m,{x,v,w}){
 try{
  let y
  if(m.tipo===38)y=computar29(m.a,x,v)
  if(m.tipo===40)y=computar40(m.a,x,w)
  if(m.tipo===52)y=aplicar52(m.a,x)
  if(m.tipo===59)y=predecir59(m.modelo,v[m.rasgo])
  if(m.tipo===29)y=v[m.rasgo]
  return Number.isSafeInteger(y)?y:null
 }catch{return null}
}
function formula(m){
 if(m.tipo===29)return atributos29[m.rasgo]
 if(m.tipo===59)return atributos29[m.rasgo]+' → '+m.nombre+' ('+m.modelo.formula+')'
 if(m.tipo===40)return forma40(m.a)
 if(m.tipo===52)return formula52(m.a)
 return forma29(m.a)
}
const rasgos=x=>({x,v:rasgos29(x),w:rasgos40(x)})
const tamano=96
export function descubrir60(pares,{reglas=[],perfil={},lectura=paginas60}={}){
 if(!Array.isArray(pares)||pares.length<3||pares.length>16||!pares.every(z=>Array.isArray(z)&&z.length===2&&valida(z[0])&&numero(z[1])))throw new TypeError('Ejemplos incompatibles')
 const muestra=pares.map(([x,y])=>({...rasgos(x),y}))
 const candidatos=[],conteo={revisadas:0,compatibles:0,banco38:0,banco40:0,personales:0}
 function ensayar(c){
  conteo.revisadas++
  if(c.nombre||c.personal)conteo.personales++
  for(const fila of muestra)if(predecir(c,fila)!==fila.y)return
  conteo.compatibles++
  if(candidatos.length<tamano)candidatos.push(c)
 }
 for(const [j,r] of (perfil.inventos52||[]).entries())ensayar({id:'R'+(j+1),tipo:52,a:r.programa,personal:true})
 for(const [j,r] of (perfil.inventos40||[]).entries())ensayar({id:'I'+(j+1),tipo:40,a:r.a,personal:true})
 for(const r of reglas){
  if(r.fallo||r.controles.length<2)continue
  const modelo=inferir59(r.ajuste)
  if(modelo.estado!=='candidata')continue
  for(let k=0;k<atributos29.length;k++)ensayar({id:r.nombre,tipo:59,nombre:r.nombre,modelo,rasgo:k})
 }
 for(let k=0;k<atributos29.length;k++)ensayar({id:'rasgo '+(k+1),tipo:29,rasgo:k})
 for(const [j,[a]] of programas().entries()){
  conteo.banco40++
  ensayar({id:'B'+(j+1),tipo:40,a})
 }
 for(const pagina of lectura())for(const fila of pagina){
  conteo.banco38++
  ensayar({id:fila.id,tipo:38,a:fila.a})
 }
 return {candidatos,conteo}
}
function elegida(m){
 if(m.tipo===59)return 'Calculé «'+atributos29[m.rasgo]+'» en la lista y usé ese valor en tu regla '+m.nombre+'.'
 return 'Una explicación compatible es '+m.id+' · '+formula(m)+'.'
}
function sugerir(candidatos,vistas,bloqueadas){
 const xs=[[],[0],[1],[3],[-1,4],[5,2,-3],[2,2,1,0],[4,-3,0,7,1],[-3,0,1,-3],[8,6,-4,-1,7,9],[1,-6,1,-6,4,7,-1],[9,0,0,-4,0,2,1,2]]
 let mejor=null
 for(const x of xs){
  if(vistas.has(canon(x))||bloqueadas.has(entrada37(x)))continue
  const d=rasgos(x),ys=candidatos.map(m=>predecir(m,d))
  const distintas=new Set(ys).size
  if(ys.every(numero)&&distintas>1&&(!mejor||distintas>mejor.distintas))mejor={x,distintas}
 }
 return mejor?.x
}
function responder(s,protegidas){
 const {pares,objetivo,candidatos:c,conteo}=s
 const texto='Contrasté '+conteo.revisadas.toLocaleString('es-MX')+' propuestas con '+pares.length+' ejemplos.'
 const estado={...s}
 if(!c.length)return {estado:null,texto:texto+' No encontré una regla que respete todos los datos. ¿Quieres revisar los ejemplos?'}
 if(c.length!==conteo.compatibles)return {estado:{...estado,candidatos:[]},texto:texto+' Aún coinciden '+conteo.compatibles+'. Necesito otra lista con su resultado antes de elegir.'}
 const x=objetivo&&rasgos(objetivo)
 const respuestas=x?c.map(m=>predecir(m,x)):[]
 const y=respuestas[0]
 const unica=x&&Number.isSafeInteger(y)&&respuestas.every(z=>z===y)
 const vista=x&&pares.some(([u])=>canon(u)===canon(objetivo))
 const paso=sugerir(c,new Set(pares.map(([z])=>canon(z))),protegidas)
 let detalle=c.length===1?'Sólo encontré una ruta compatible en esta búsqueda.':'Coinciden '+c.length+' rutas, que podrían diferir en otras listas.'
 const proxima=paso?' ¿Qué da '+canon(paso)+'? Ese dato separaría algunas propuestas.':''
 const via=elegida(c[0])
 if(unica){
  const r=via+' '+(c[0].tipo===59?formula(c[0])+'. ':'')+detalle+' '+texto+proxima
  return {estado,texto:(vista?'Dato ya observado': 'Predicción para '+canon(objetivo))+' · '+y+'. '+r}
 }
 if(!x)return {estado,texto:texto+' '+detalle+' '+via+(proxima||' Prueba «¿Y con [4,2,1]?»')}
 if(c.length===1&&y===null)return {estado,texto:'El cálculo está fuera del intervalo que puedo comprobar. Prueba otra lista.'}
 return {estado,texto:texto+' Las propuestas no dan una única predicción comprobable. '+detalle+(proxima||' Necesito otro ejemplo.')}
}
export function reutilizar60(q,previo,{reglas,perfil}){
 if(!q||q.length>900||q.startsWith('/')||sinRegistro45(q)||!q.includes('[')||reservado24(listaPublica60(q)))return null
 const n=normal(q)
 if(/\b(?:mi telefono|privado|pausa|olvida|desactiva|no aprendas|no registres|cambio de tema|no analices|recuerda|guarda|no anotes|escucha|cita|agenda)\b/.test(n))return null
 const filas=[...n.matchAll(par)]
 if(!previo&&filas.length<3)return null
 if(filas.length>12)return null
 const pares=filas.map(f=>[leer(f[1]),Number(f[2])])
 if(pares.some(([x,y])=>!x||!numero(y)))return null
 const resto=n.replace(par,' ')
 const consultas=[...resto.matchAll(entrada)]
 if(consultas.length>1||/[\[\]\d]/.test(resto.replace(entrada,'')))return null
 if(!filas.length&&(!/^(?:(?:y|ahora|prueba|entonces|hazlo|que da|cuanto sale|que pasa) )*(?:con |para |si entra |al recibir |si le doy |si recibe )?\[/.test(n)||consultas.length!==1))return null
 const objetivo=consultas.length?leer(consultas[0][0]):filas.length>=3?null:previo?.objetivo
 if(consultas.length&&!objetivo)return null
 const bloqueadas=new Set()
 for(const f of perfil?.cuaderno36?.ideas||[])for(const e of f.estudios||[])if(e.estado==='pendiente')for(const fila of e.control)bloqueadas.add(deFila37(fila))
 if([...pares.map(a=>a[0]),...(objetivo?[objetivo]:[])].some(x=>bloqueadas.has(entrada37(x))))return {texto:'Hay una lista reservada en un ensayo pendiente. Cambia el ejemplo.',estado:null}
 const ajustes=filas.length>=3?[]:previo?.pares?.slice()||[]
 let reemplazo=false
 for(const [x,y] of pares){
  const j=ajustes.findIndex(([u])=>canon(u)===canon(x))
  if(j!==-1){
   if(ajustes[j][1]!==y){
    if(!/\b(?:corrijo|correccion|rectifico|quise decir)\b/.test(n))return {texto:'Hay dos resultados para la misma lista. Si quieres reemplazar uno, di «Corrijo» seguido del par.',estado:previo}
    ajustes[j]=[x,y];reemplazo=true
   }
  }else ajustes.push([x,y])
 }
 if(ajustes.length<3)return null
 if(ajustes.length>16)return {texto:'Puedo comparar hasta 16 listas por investigación.',estado:previo}
 let hallazgo
 if(previo?.candidatos?.length&&filas.length<3&&!reemplazo){
  const candidatos=previo.candidatos.filter(m=>pares.every(([x,y])=>predecir(m,rasgos(x))===y))
  hallazgo={candidatos,conteo:{...previo.conteo,compatibles:candidatos.length}}
 }else hallazgo=descubrir60(ajustes,{reglas,perfil})
 return responder({pares:ajustes,objetivo,...hallazgo},bloqueadas)
}
