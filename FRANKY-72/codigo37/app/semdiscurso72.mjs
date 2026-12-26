// La gramática de cada verbo selecciona el papel que introduce la preposición.
// Tanto la elipsis como la interrogación operan sobre las mismas relaciones.
import {grupo,hay,pos,igual,verbo,negacion,mental,percepcion,articulo,ahora,anterior,numero,copula} from './semlexico72.mjs'
import {normal59,raiz59} from './indice59.mjs'
import {expresar,sinDato} from './semconsulta72.mjs'
import {resultado} from './semrespuesta72.mjs'

const marcos=new Map()
function admitir(lemas,enlaces,relacion){
 for(const lema of grupo(lemas))marcos.set(lema,{enlaces:grupo(enlaces),relacion})
}
admitir('vivir habitar','en','residencia')
admitir('ir viajar navegar volar zarpar partir salir','a al hacia hasta','destino')
admitir('venir proceder regresar volver','de del desde','origen')
admitir('trabajar estudiar dormir entrenar jugar','en','')
const medidas=grupo('medir pesar costar valer ocupar durar')
const beneficiarios=grupo('comprar regalar enviar entregar prestar dar dejar ofrecer mandar preparar reservar devolver vender')
const dativo=grupo('le les')
const directo=grupo('lo la los las')
const particulas=new Set([...ahora,...anterior,'ya','tambien','aun','todavia','justo','realmente',','])
const impide=new Set([...mental,...percepcion,...negacion,...grupo('si mientras aunque segun alguien nadie cada que quienes quizas tal ejemplo o')])
const determinante=grupo('un una unos unas el la los las')
const enlace=grupo('de del')
const nombre=(c,a)=>c.frase(a.filter(x=>!particulas.has(x)))
const cabe=x=>x&&x.length<=100
const propio=(c,x)=>x&&!articulo.has(x)&&/^\p{Lu}/u.test(c.nombre(x))
const accion=lema=>'accion '+lema

// Nunca decidir por el último nombre mencionado. Resolver primero la entidad
// completa. Una mención abreviada solo admite expansiones por palabras enteras.
export function resolver(c,s,r,p=''){
 const entidades=c.aristas(p)
 const datos=entidades.filter(f=>f.relacion===r)
 if(entidades.some(f=>igual(f.sujeto,s)))return c.consulta(s,r,null,{perspectiva:p})
 const prefijo=normal59(s)+' '
 const candidatos=entidades.filter(f=>normal59(f.sujeto).startsWith(prefijo))
 const nombres=[...new Map(candidatos.map(f=>[normal59(f.sujeto),f.sujeto])).values()]
 if(nombres.length>1){
  const pregunta=nombres.length>6?'¿Puedes precisar el nombre completo?':'¿Te refieres a '+nombres.slice(0,-1).join(', ')+' o '+nombres.at(-1)+'?'
  return resultado('ambiguo',null,pregunta,candidatos,0,pregunta)
 }
 if(nombres.length===1)return c.consulta(nombres[0],r,null,{perspectiva:p})
 // Una parte sin complemento puede pertenecer al único objeto introducido
 // en el relato. Si hay más candidatos, conservar la falta de información.
 const a=normal59(s).split(' '),i=pos(a,enlace)
 if(i>0&&!p){
  // Cuando se ha presentado una clase plural, un determinante puede
  // recuperar su núcleo por concordancia con la pregunta.
  if(i===1){
   const clases=c.aristas('',Infinity,'grupo nominal').filter(f=>f.positivo)
   const clase=clases[0]?.sujeto
   const sufijo=a.slice(i).join(' ')
   if(clases.length===1&&[clase,clase.replace(/o$/,'a')].includes(a[0])){
    const d=c.consulta(sufijo,r)
    if(d.estado==='conocido')return resultado(d.estado,d.valor,d.texto,[...d.evidencia,...clases],.7)
   }
  }
  const objeto=a.slice(i+1)
  if(articulo.has(objeto[0]))objeto.shift()
  const temas=c.aristas('',Infinity,'tema').filter(f=>f.positivo)
  const base=a.slice(0,i).join(' ')
  if(temas.length===1&&igual(temas[0].objeto,objeto.join(' '))&&
     !datos.some(f=>normal59(f.sujeto).startsWith(base+' '))){
   const d=c.consulta(base,r)
   if(d.estado==='conocido')return resultado(d.estado,d.valor,d.texto,[...d.evidencia,...temas],.65)
  }
 }
 return c.consulta(s,r,null,{perspectiva:p})
}

function verboPrincipal(c,a){
 for(let i=0;i<a.length;i++){
  const x=a[i]
  if(enlace.has(a[i-1])||particulas.has(x)||articulo.has(x)&&c.nombre(x).toLowerCase()!=='está'||x==='se'||dativo.has(x)||directo.has(x)||
     i&&propio(c,x)||determinante.has(a[i-1])&&!directo.has(a[i-1]))continue
  if(i===0&&propio(c,x)&&a[1]&&verbo(a[1],c.nombre)?.persona===3)continue
  const v=verbo(x,c.nombre)
  if(v)return {...v,i}
 }
}
function dividir(xs){
 const partes=[[]]
 for(const x of xs){
  if(x==='y'||x==='e')partes.push([])
  else partes.at(-1).push(x)
 }
 return partes
}
// Primero generar todas las parejas y validarlas. No se escribe la mitad
// inicial de una coordinación que no se ha podido interpretar completa.
function parejas(c,a,v,resto){
 const antes=a.slice(0,v.i),despues=a.slice(v.i+1)
 const marco=marcos.get(v.lema)
 if(marco&&antes.length&&marco.enlaces.has(despues[0])){
  const pares=[[nombre(c,antes),nombre(c,despues.slice(1))]]
  for(const b of resto){
   const i=pos(b,marco.enlaces)
   if(i<1||verboPrincipal(c,b.slice(0,i)))return
   pares.push([nombre(c,b.slice(0,i)),nombre(c,b.slice(i+1))])
  }
  return {r:marco.relacion||'lugar '+v.lema,pares}
 }
 if(v.lema==='tener'&&despues.includes('en')){
  const pares=[]
  let nucleo
  for(const b of [despues,...resto]){
   const i=b.indexOf('en')
   if(i<1||!determinante.has(b[0]))return
   let destino=nombre(c,b.slice(i+1))
   if(nucleo&&determinante.has(b[i+1])&&b.length===i+3)destino=nucleo+' '+destino
   if(!pares.length&&b.length>=i+4)nucleo=destino.split(' ')[0]
   pares.push([nombre(c,b.slice(0,i)),destino])
  }
  return {r:'en',pares}
 }
 if(medidas.has(v.lema)&&antes.length&&resto.length){
  const pares=[[nombre(c,antes),nombre(c,despues)]]
  for(const b of resto){
   const i=b.findIndex(x=>numero([x])[0]!==null&&!articulo.has(x))
   if(i<1)return
   pares.push([nombre(c,b.slice(0,i)),nombre(c,b.slice(i))])
  }
  return {r:accion(v.lema),pares}
 }
 if(v.lema==='llamar'&&antes.at(-1)==='se'&&antes.length>1&&v.numero==='singular'){
  const pares=[[nombre(c,antes.slice(0,-1)),nombre(c,despues)]]
  for(const b of resto){
   const i=b.findIndex((x,j)=>j>0&&propio(c,x))
   if(i<1)return
   pares.push([nombre(c,b.slice(0,i)),nombre(c,b.slice(i))])
  }
  return {r:'nombre',pares}
 }
}
function destinatarios(c,a,v,resto){
 if(!beneficiarios.has(v.lema)||v.persona!==1)return
 const izq=a.slice(0,v.i),der=a.slice(v.i+1)
 const asignados=[]
 if(izq[0]==='a'&&dativo.has(izq.at(-1))){
  asignados.push([nombre(c,izq.slice(1,-1)),nombre(c,der)])
  for(const b of resto){
   const i=pos(b,determinante,2)
   if(b[0]!=='a'||i<2)return
   asignados.push([nombre(c,b.slice(1,i)),nombre(c,b.slice(i))])
  }
 }else if(!resto.length){
  const i=der.indexOf('a'),j=pos(der,grupo('en durante por'),i+1)
  if(i<0||!propio(c,der[i+1]))return
  let tema=der.slice(0,i)
  if(!i&&directo.has(izq.at(-1)))tema=izq.slice(0,izq.at(-2)==='se'?-2:-1)
  asignados.push([nombre(c,der.slice(i+1,j<0?undefined:j)),nombre(c,tema)])
  if(j>=0&&der[j]==='en'&&v.lema==='dejar'&&cabe(nombre(c,der.slice(j+1))))
   return {r:'destinatario '+v.lema,pares:[[asignados[0][1],asignados[0][0]]],lugar:nombre(c,der.slice(j+1))}
 }
 if(asignados.length)return {r:'destinatario '+v.lema,pares:asignados.map(([s,o])=>[o,s])}
}
// La dirección es una relación binaria. Se conserva una sola arista
// por hecho y se invierte el recorrido cuando la pregunta cambia el eje.
const opuestas=new Map()
for(const [a,b] of [['encima','debajo'],['delante','detras'],['derecha','izquierda']]){
 opuestas.set(a,b);opuestas.set(b,a)
}
function eje(c,xs){
 const i=xs.findIndex(x=>opuestas.has(x))
 if(i<0||!enlace.has(xs[i+1])||!xs.slice(0,i).every(x=>particulas.has(x)||['a','la'].includes(x)))return
 const o=nombre(c,xs.slice(i+2))
 if(cabe(o))return {r:xs[i],o}
}
function posiciones(c,a,resto){
 const i=pos(a,copula)
 if(i<1)return
 const anterior=a.slice(0,i)
 const s=nombre(c,anterior.slice(anterior.lastIndexOf(',')+1))
 const datos=[a.slice(i+1),...resto].map(b=>eje(c,b))
 if(!cabe(s)||datos.some(d=>!d))return
 for(const d of datos)c.escribir(s,d.r,d.o,{fuente:c.nombre(a[i])})
 // El lector de escenas conserva la ubicación y los testigos en el caso simple.
 if(!resto.length&&opuestas.has(a[i+1]))return
 return {ceder:true}
}
function orientacion(c){
 const {xs,aristas}=c
 if(!['que','quien'].includes(xs[0])||!['hay','esta','queda','estan'].includes(xs[1]))return
 const d=eje(c,xs.slice(2))
 if(!d)return
 const directa=aristas('',Infinity,d.r),inversa=aristas('',Infinity,opuestas.get(d.r))
 if(!directa.length&&!inversa.length)return
 const e=directa.filter(f=>igual(f.objeto,d.o)).map(f=>[f,f.sujeto])
  .concat(inversa.filter(f=>igual(f.sujeto,d.o)).map(f=>[f,f.objeto]))
 const valores=new Set(e.filter(([f])=>f.positivo).map(([,x])=>x.toLowerCase()))
 if(valores.size!==1||e.some(([f])=>!f.positivo))return sinDato(c,e.map(([f])=>f),valores.size?'ambiguo':'desconocido')
 return expresar(c,resultado('conocido',[...valores][0],'',e.map(([f])=>f),.85))
}
export function registrarDiscurso(c){
 const {xs,escribir}=c
 if(hay(xs,impide)||xs.includes(':')||xs.length>36)return
 const [a,...resto]=dividir(xs)
 if(xs.some(x=>opuestas.has(x))){
  const r=posiciones(c,a,resto)
  if(r)return r
 }
 const v=verboPrincipal(c,a)
 if(!v)return
 const b=a.slice(v.i+1)
 if(!resto.length&&b.length>=2){
  const [n,i]=numero(b[0]==='a'?b.slice(1):b)
  const k=i+(b[0]==='a'?1:0)
  if(n>1&&k===b.length-1&&b[k].endsWith('s')&&!medidas.has(v.lema))
   escribir(raiz59(b[k]),'grupo nominal',String(n),{fuente:c.nombre(a[v.i])})
 }
 if(!resto.length&&a[0]==='me'&&v.i===1&&v.numero==='plural'&&beneficiarios.has(v.lema)&&determinante.has(b[0])){
  const o=nombre(c,b)
  if(cabe(o))escribir('yo','tema',o,{fuente:c.nombre(a[v.i])})
  return
 }
 const datos=parejas(c,a,v,resto)??destinatarios(c,a,v,resto)
 if(!datos||datos.pares.flat().some(x=>!cabe(x)))return
 const fuente=c.nombre(a[v.i])
 for(const [s,o] of datos.pares)escribir(s,datos.r,o,{fuente})
 if(datos.lugar)escribir(datos.pares[0][0],'en',datos.lugar,{fuente,tiempo:c.tiempo+1,preposicion:'en'})
 if(datos.lugar||datos.r==='en')c.h.objeto=c.h.sujeto=datos.pares.at(-1)[0]
 return {ceder:true}
}
export function preguntarDiscurso(c){
 const {xs,aristas}=c
 if(!c.hechos.length||hay(xs,negacion)||xs.includes('si'))return
 const distancia=orientacion(c)
 if(distancia)return distancia
 const v=verboPrincipal(c,xs.slice(1))
 let r,s
 if(xs[0]==='cual'&&xs.includes('es')){
  const i=pos(xs,grupo('nombre destino origen residencia'))
  if(i>0&&enlace.has(xs[i+1])){r=xs[i];s=nombre(c,xs.slice(i+2))}
 }
 if(v){
  const a=xs.slice(v.i+2)
  const m=marcos.get(v.lema)
  if(m&&['donde','adonde'].includes(xs[0])){r=m.relacion||'lugar '+v.lema;s=nombre(c,a)}
  if(xs[0]==='como'&&xs[1]==='se'&&v.lema==='llamar'){r='nombre';s=nombre(c,a)}
  if(xs[0]==='cuanto'&&medidas.has(v.lema)){r=accion(v.lema);s=nombre(c,a)}
  if(xs[0]==='a'&&xs[1]==='quien'&&v.persona===1&&beneficiarios.has(v.lema)){r='destinatario '+v.lema;s=nombre(c,a)||(hay(xs,directo)?c.h.objeto:'')}
  if(xs[0]==='en'&&xs[1]==='que'&&v.i>1&&['ir','estar','quedar'].includes(v.lema)){
   s=nombre(c,a)
   if(!cabe(s)||!c.filas(s,'en').length)return
   const d=c.consulta(s,'en')
   if(d.valor&&!igual(d.valor.split(' ')[0],xs[2]))return sinDato(c)
   return expresar(c,d)
  }
 }
 if(v?.persona===1&&xs[0]==='que'&&beneficiarios.has(v.lema)){
  const filas=aristas('',Infinity,'destinatario '+v.lema)
  const x=nombre(c,xs.slice(v.i+2).filter(x=>x!=='a'))
  if(x&&filas.length){
   const e=filas.filter(f=>igual(f.objeto,x)&&f.positivo)
   if(!e.length)return sinDato(c)
   if(e.length!==1)return sinDato(c,e,'ambiguo')
   return expresar(c,resultado('conocido',e[0].sujeto.toLowerCase(),'',e,.85))
  }
 }
 if(!cabe(s)||!r||!aristas('',Infinity,r).length)return
 return expresar(c,resolver(c,s,r))
}
