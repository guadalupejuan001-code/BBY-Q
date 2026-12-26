// Vista efímera del vocabulario citado en la conversación. No escribe en
// memoria ni ejecuta órdenes. Cada enlace conserva su enunciado justificativo.
import {norm} from './lengua56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {sustantivo56} from './numero56.mjs'

const seguro=q=>typeof q==='string'&&q.length<=900&&!q.trim().startsWith('/')&&!reservado24(q)&&!sinRegistro45(q)&&
 !/\b(?:solo escucha|no aprendas|no registres|esto es privado|olvida|borra|elimina|no anotes|sin guardar|deshaz|otra cosa|cambiemos de tema)\b/u.test(norm(q))
const quitar=x=>x.toLowerCase().trim().replace(/^(?:el|la|las|los|un|una|unos|unas|cualquier) /u,'')
const canon=x=>norm(quitar(x))
const contiene=(s,k)=>(' '+norm(s)+' ').includes(' '+norm(k)+' ')
const ambiguo=()=>[{duda:'Hay varias lecturas posibles en tu vocabulario. ¿Qué palabra o rasgo las distingue?',bloquear:true}]
const negar=/\b(?:no|nunca|si acaso|si fuera|si dijera|quizas?|imagina|supongamos|tal vez|puede que|podria|hipoteticamente|creo que|parece que|probablemente)\b/u
const palabra=/^[\p{L}][\p{L}-]{1,32}$/u
const literal=s=>s.trim().normalize('NFC').toLowerCase()
const orden=s=>s.replace(/^[, ]+|[.!,;: ]+$/gu,'').trim()
function resolver(texto,alias,datos){
 const n=norm(texto)
 const s=norm(alias)
 if(contiene(n,s))return true
 const f=sustantivo56(alias)
 if(!f||!contiene(n,f.basePlural))return false
 return [...datos.values()].filter(d=>norm(sustantivo56(d.s)?.basePlural)===norm(f.basePlural)).length===1
}
function respuesta(texto,fuentes,criterio,tema){
 return [{tipo:'vocabulario',respuesta:texto,tema,clave:norm(texto),verificado:true,
  fuentes:[...new Set(fuentes.filter(Boolean))],criterios:['palabras explícitas del hilo',criterio]}]
}
function armar(turnos){
 const datos=new Map(),pistas=[],choques=new Set()
 const deValor=v=>[...datos.values()].filter(d=>canon(d.v)===canon(v))
 function alta(s,v,fuente,corregir=false){
  v=orden(v)
  if(!palabra.test(s)||!v||v.length>140||!(/^[\p{L} -]+$/u.test(v))||
     negar.test(norm(v))||canon(s)===canon(v))return
  const k=norm(s),prev=datos.get(k)
  if(prev&&canon(prev.v)!==canon(v)&&!corregir){choques.add(k);return}
  if(corregir)choques.delete(k)
  datos.set(k,{s,v,fuentes:[fuente]})
 }
 for(const q of turnos){
  if(!seguro(q)){datos.clear();pistas.length=0;choques.clear();continue}
  const raw=literal(q),n=norm(raw)
  if(negar.test(n)||/^(?:si|que|como|quien|donde|cuando|recuerdas|sabes|en caso de que)\b/u.test(n)||/[?¿]/u.test(raw))continue
  const cambios=raw.match(/(?:intercambiad[oas]*|intercambiamos|intercambi[eé]|invertimos|invertido|intercambio) (?:los )?(?:nombres|significados|apodos|t[eé]rminos) (?:del? |entre )([^.!?;,]+?) y ([^.!?;,]+)/u)
  if(cambios){
   const a=deValor(cambios[1]),b=deValor(cambios[2])
   if(a.length===1&&b.length===1&&a[0]!==b[0]){
    const x=a[0],y=b[0],origen=[...new Set([...x.fuentes,...y.fuentes,q])]
    datos.set(norm(x.s),{s:x.s,v:y.v,fuentes:origen})
    datos.set(norm(y.s),{s:y.s,v:x.v,fuentes:origen})
   }else for(const d of [...a,...b])choques.add(norm(d.s))
   continue
  }
  const nuevo=raw.match(/(?:me equivoqu[eé]|corrijo|rectifico|cambiamos|cambiado|cambi[eé]|cambio).{0,42}?(?:nombre|apodo|t[eé]rmino) del? ([^.!?;,]+)[.!;,] +(?:ahora )?(?:(?:lo|la|le) llamamos|se llama|(?:le )?decimos) [«“"]([\p{L}-]+)[»”"]/u)
  if(nuevo){
   const origen=deValor(nuevo[1])
   if(origen.length===1&&!datos.has(norm(nuevo[2]))){
    const anterior=origen[0]
    datos.delete(norm(anterior.s))
    datos.set(norm(nuevo[2]),{s:nuevo[2],v:anterior.v,fuentes:[...anterior.fuentes,q]})
   }else for(const d of origen)choques.add(norm(d.s))
   continue
  }
  const cambio=raw.match(/(?:cambiado|cambiamos|cambi[eé]|cambio|corrijo|rectifico) (?:el significado|la definici[oó]n|el sentido) de [«“"]([\p{L}-]+)[»”"][.!,; ]+(?:a partir de ahora |ahora |desde ahora )?(?:significa|quiere decir|es) ([^.!?;,]+)/u)
  if(cambio&&datos.has(norm(cambio[1]))){alta(cambio[1],cambio[2],q,true);continue}
  const tokens=[...raw.matchAll(/[«“"]([\p{L}-]+)[»”"]/gu)]
  if(tokens.length>12)continue
  let clase='',definicion=false
  for(const [i,m] of tokens.entries()){
   const izq=raw.slice(i?tokens[i-1].index+tokens[i-1][0].length:0,m.index)
   const der=raw.slice(m.index+m[0].length,tokens[i+1]?.index).trim().split(/[.;!,]/u)[0].replace(/ (?:y|e|pero)$/u,'')
   const rol=norm(izq)
   if(/\b(?:llamamos|llamo|decimos|digo|denominamos|usamos|uso|utilizamos|palabra|termino)$/u.test(rol))clase='nombre'
   const directo=der.match(/^(?:(?:en realidad|realmente|ahora|s[ií]|desde ahora) )?(?:quiere decir|significa|es|representa|se refiere a|equivale a) (.+)$/u)
   const inverso=clase&&der.match(/^(?:al|a|para nombrar|para decir|para referirnos a|para|cuando) (.+)$/u)
   if(!directo&&!inverso)continue
   const revisa=/\b(?:en realidad|realmente|ahora|correccion|corrijo|me equivoque|rectifico|aclaro)\b/u.test(norm(der+' '+izq))
   alta(m[1],(directo||inverso)[1],q,revisa)
   definicion=true
  }
  if(!definicion&&datos.size)pistas.push(q)
 }
 return {datos,pistas,choques,deValor}
}
function etiqueta(n,datos,pistas){
 if(!/\b(?:etiqueta|rotulo|codigo|letrero)\b/u.test(n))return []
 const regla=pistas.findLast(q=>/\bprimero\b.*\b(?:despues|luego|al final)\b/u.test(norm(q)))
 if(!regla)return []
 const [antes,despues]=norm(regla).split(/ (?:despues|luego|al final) /u)
 const modo=/\b(?:estado|condicion|situacion)\b/u,tipo=/\b(?:tipo|clase|objeto|nombre|categoria)\b/u
 const orden=modo.test(antes)&&tipo.test(despues)?1:tipo.test(antes)&&modo.test(despues)?-1:0
 if(!orden)return []
 const objetos=[...datos.values()].filter(d=>contiene(n,canon(d.v)))
 if(objetos.length!==1)return []
 const item=objetos[0]
 const hecho=pistas.findLast(q=>q!==regla&&contiene(q,canon(item.v)))
 if(!hecho)return []
 const estados=[...datos.values()].filter(d=>{
  const m=canon(d.v).match(/^([\p{L}]{3,})(ad|id)[oa]$/u)
  if(!m)return false
  return [canon(d.v),m[1]+(m[2]==='ad'?'ar':'er'),m[1]+(m[2]==='ad'?'e':'i'),m[1]+(m[2]==='ad'?'o':'io'),m[1]+(m[2]==='ad'?'ada':'ida')].some(t=>contiene(hecho,t))
 })
 if(estados.length>1)return ambiguo()
 if(estados.length!==1||estados[0]===item)return []
 const e=estados[0]
 return respuesta((orden>0?[e.s,item.s]:[item.s,e.s]).join(' '),[...e.fuentes,...item.fuentes,regla,hecho],'estado y tipo en el orden indicado',item.s)
}

export function interpretarLexicoCompuesto58(q,{intercambios=[]}={}){
 if(!seguro(q)||!Array.isArray(intercambios)||!intercambios.length||negar.test(norm(q)))return []
 const partes=q.split('¿'),pregunta=partes.pop()
 const n=norm(pregunta)
 if(!/[?¿]/u.test(q)&&!/^(?:que|como|donde|cual|a que|de que|con que) /u.test(n))return []
 const turnos=intercambios.slice(-12)
 if(partes.length)turnos.push(...partes.filter(Boolean))
 if(!turnos.some(x=>typeof x==='string'&&/[«“"]/u.test(x)))return []
 const {datos,pistas,choques,deValor}=armar(turnos)
 if(!datos.size)return []
 const entradas=[...datos.values()]
 const evidencia=d=>choques.has(norm(d.s))?ambiguo():null
 const nombres=n.match(/^(?:que (?:nombre|palabra|termino|codigo|apodo) (?:usamos|uso|empleamos|decimos|usan)(?: en [\p{L} ]{1,40}?)? para|como (?:llamamos al?|se llama|se dice)) (.+)$/u)
 if(nombres){
  const x=deValor(nombres[1])
  if(x.length>1)return ambiguo()
  if(x.length===1)return evidencia(x[0])??respuesta(x[0].s+'.',x[0].fuentes,'nombre vigente para la descripción',x[0].s)
  return []
 }
 if(choques.size===0){
  const r=etiqueta(n,datos,pistas)
  if(r.length)return r
 }
 if(/\b(?:que palabra|que termino|que expresion|que codigo|como (?:digo|diria|se dice))\b/u.test(n)){
  for(const hecho of pistas.slice(-1)){
   const acciones=entradas.filter(d=>{
    const m=canon(d.v).match(/^(\p{L}{3,})(?:ar|er|ir) ((?:en|con|a|de|sin|por) .+)$/u)
    return m&&contiene(hecho,m[2])&&norm(hecho).split(' ').some(t=>t.startsWith(m[1])&&/^(?:an|en|a|e|o|ar|er|ir|enlo|es|as)$/u.test(t.slice(m[1].length)))
   })
   if(acciones.length>1)return ambiguo()
   if(acciones.length===1)return evidencia(acciones[0])??respuesta(acciones[0].s+'.',[...acciones[0].fuentes,hecho],'acción y modo coincidentes',acciones[0].s)
  }
 }
 const directa=n.match(/^(?:que (?:es|son|significa|quiere decir)|cual es el significado de) (.+)$/u)
 if(directa){
  const grupo=entradas.filter(d=>resolver(directa[1],d.s,datos))
  if(grupo.length>1)return ambiguo()
  // Las definiciones simples las lee la ruta del vocabulario normal.
  if(grupo.length===1&&(entradas.length>1||choques.size)){
   const d=grupo[0]
   return evidencia(d)??respuesta(d.v+'.',d.fuentes,'alias explícito',d.s)
  }
  return []
 }
 if(!/\b(?:objeto|lugar|sitio|destino|ir|color|tono|pedido|pidio|pide|llevar|regalar|dar|enviar|escoger|elegir|significa|mensaje|de los dos|de las dos)\b| o /u.test(n))return []
 const reciente=pistas.findLast(x=>entradas.some(d=>resolver(x,d.s,datos)))
 if(!reciente||reciente!==pistas.at(-1))return []
 const activos=entradas.filter(d=>resolver(reciente,d.s,datos))
 if(activos.some(d=>choques.has(norm(d.s))))return ambiguo()
 const fuentes=[...activos.flatMap(d=>d.fuentes),reciente]
 if(activos.length===1){
  const d=activos[0]
  if(/ o /u.test(n)){
   const palabras=canon(d.v).split(' ').filter(k=>k.length>=4)
   const lados=n.split(' o ').filter(parte=>parte.split(' ').some(t=>palabras.some(k=>t.startsWith(k.slice(0,-1))&&k.length>=5)))
   if(lados.length!==1||!norm(reciente).split(' ').some(t=>t.length>=4&&contiene(n,t)))return []
  }else{
   const peticion=/\b(?:pedido|pedir|pide|pidio|traiga|lleve|quiere)\b/u
   const destino=/\b(?:ir|vaya|ve|vamos|vayas|dirigirme|vuelvas|pase)\b/u
   if(!(peticion.test(n)&&peticion.test(norm(reciente))||destino.test(n)&&destino.test(norm(reciente))))return []
  }
  return respuesta('Según lo que me contaste, «'+d.s+'» significa «'+d.v+'».',fuentes,'uso del término en el mensaje',d.s)
 }
 if(activos.length!==2)return ambiguo()
 const [a,b]=activos
 if(![a.s+' '+b.s,b.s+' '+a.s].some(par=>contiene(reciente,par)))return []
 if(/\b(?:color|tono)\b/u.test(n)){
  const rasgos=activos.filter(d=>!contiene(n,canon(d.v)))
  if(rasgos.length===1)return respuesta(rasgos[0].v+'.',fuentes,'objeto y modificador de la expresión',rasgos[0].s)
 }
 if(!/\b(?:cual|que)\b/u.test(n)||!norm(reciente).split(' ').some(t=>t.length>=5&&contiene(n,t)))return []
 const opciones=[...reciente.matchAll(/(?=\b((?:un|una|el|la) ([\p{L}-]+) ([\p{L}-]+))(?=[.,;! ]|$))/giu)].map(m=>m.slice(1))
 const encajan=opciones.filter(m=>activos.some(d=>canon(d.v)===norm(m[2])))
 if(encajan.length>1)return ambiguo()
 if(opciones.length>=2&&encajan.length===1)return respuesta('La opción que coincide es «'+encajan[0][0]+'».',fuentes,'rasgo exclusivo entre las opciones',b.s)
 return []
}
