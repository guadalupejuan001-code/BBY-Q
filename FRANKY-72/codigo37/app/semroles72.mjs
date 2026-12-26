// Un mismo núcleo verbal sirve para indexar acciones y para ligar sus argumentos
// en preguntas. El hecho conserva el sintagma nominal, incluido su complemento.
import {grupo,hay,pos,igual,verbo,articulo,negacion,mental,copula,ahora,anterior,sinInicio,percepcion,movimiento} from './semlexico72.mjs'
import {sinDato,expresar} from './semconsulta72.mjs'
import {resolver} from './semdiscurso72.mjs'
import {resultado,ambiguo} from './semrespuesta72.mjs'
import {cantidad56} from './numero56.mjs'

const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
const meses=grupo('enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre')
const cliticos=grupo('se me le les nos te lo la los las')
const marco=new Set([...ahora,...anterior,...negacion,'mañana','todavia','aun','ya','solo','tambien','realmente','siempre','aqui','alli','tarde','temprano',','])
const metas=grupo('querer desear pensar intentar planear decidir ir')
const preferencias=grupo('preferir gustar encantar adorar')
const excluir=grupo('ser estar haber tener llevar cambiar poner mover dar enviar recibir pasar dejar guardar hablar preguntar recordar llamar decir ver creer saber deber poder querer necesitar salir entrar llegar quedar seguir durar tardar')
const pronombres=grupo('ella ellas ellos el')
const intro=grupo('por a para con cuando en de al')
const tema=grupo('sobre acerca respecto')
const legitimo=x=>x&&x.length<100
const propio=(c,x)=>x&&/^\p{Lu}/u.test(c.nombre(x))&&!articulo.has(x)
const limpio=(c,xs)=>c.frase(xs.filter(x=>!marco.has(x)))
function persona(c,a,v){
 let xs=a.filter(x=>!marco.has(x))
 while(cliticos.has(xs.at(-1)))xs.pop()
 if(xs[0]==='a')xs.shift()
 if(xs.length===1&&pronombres.has(xs[0]))return c.h.referencia||c.h.persona
 if(xs[0]==='mi'&&xs.length===1||xs.includes('yo')||!xs.length&&v?.persona===1&&v.modo!=='imperfecto')return 'yo'
 if(xs.length&&(!intro.has(xs[0])&&!hay(xs,grupo('que y o , uno una ambos dos'))))return c.frase(xs)
 if(!xs.length||intro.has(xs[0]))return c.h.referencia||c.h.persona
 return ''
}
function nucleo(c,xs){
 for(let i=0;i<xs.length;i++){
  const x=xs[i]
  if(x==='uno'||cliticos.has(x)||intro.has(x)||marco.has(x)||articulo.has(x)||x==='que'||x==='si'||x==='como'||i&&propio(c,x))continue
  if(articulo.has(xs[i-1])&&!cliticos.has(xs[i-1]))continue
  let v=verbo(x,c.nombre)
  if(!v&&/(?:ó|aron|ieron)$/u.test(c.nombre(x)))v={lema:x,persona:3}
  if(v)return {...v,i}
 }
}
function predicacion(c,xs){
 const v=nucleo(c,xs)
 if(!v)return null
 const i=v.i
 let j=i,lema=v.lema,intencion=false
 if(metas.has(lema)||lema==='tener'&&xs[i+1]==='ganas'){
  let k=i+1
  while(['a','de','ganas','que'].includes(xs[k]))k++
  if(/^[a-zñ]+[aei]r$/.test(xs[k])){j=k;lema=xs[k];intencion=true}
 }
 const r=preferencias.has(lema)?'prefiere':(intencion?'intencion ':'accion ')+lema
 const antes=xs.slice(0,i),despues=xs.slice(j+1)
 const sujeto=persona(c,antes,v)
 return {v,lema,r,antes,despues,sujeto,intencion}
}
function atributo(c){
 const {xs,h,frase,escribir}=c
 const i=pos(xs,copula)
 if(i<0||hay(xs,mental)||hay(xs,negacion)||xs.includes('si')||xs.includes('que'))return null
 const a=xs.slice(i+1),s=i?frase(xs.slice(0,i)):h.sujeto
 if(!legitimo(s)||s.includes(' , ')||s.includes(' y '))return null
 const fecha=a.find(x=>dias.has(x)||meses.has(x))
 if(fecha&&a.length<=3&&!hay(xs,grupo('hoy ayer mañana'))){
  h.sujeto=s
  return escribir(s,dias.has(fecha)?'dia':'mes',fecha)
 }
 if(a[0]==='a'&&['las','la'].includes(a[1])){
  const hora=cantidad56(a[2]??'')
  if(hora!==null&&hora>=0&&hora<24){
   const min=a[3]===':'?Number(a[4]):a[4]==='media'?30:a[4]==='cuarto'?15:0
   if(!Number.isInteger(min)||min<0||min>=60)return null
   h.sujeto=s
   return escribir(s,'hora',String(hora*60+min))
  }
 }
 const k=a.indexOf('de')
 if(k<0||k>1||a[k+1]==='color'||k===1&&!/^hech|^fabricad|^compuest/.test(a[0]))return null
 const o=frase(a.slice(k+1))
 if(!legitimo(o)||a.length>6)return null
 h.sujeto=s
 return escribir(s,propio(c,a[k+1])?'titular':'material',o)
}
function motivo(c){
 const {xs,escribir,frase}=c
 const j=xs.findIndex(x=>x==='por'||x==='porque')
 if(j<0||hay(xs,negacion)||xs.includes('si'))return null
 const coma=xs.indexOf(',')
 const principio=j===0&&coma>1
 let a=principio?xs.slice(coma+1):xs.slice(0,j)
 const b=principio?xs.slice(1,coma):xs.slice(j+1)
 if(!a.length||!b.length||a[0]==='para')return null
 const informe=pos(a,mental)
 if(informe>=0&&a[informe+1]==='que'&&['dijo','dice','conto'].includes(a[informe]))a=a.slice(informe+2)
 const p=predicacion(c,a)
 if(!p||!legitimo(p.sujeto)||['pasar','ir','caminar','entrar','salir','viajar','mover'].includes(p.lema)&&xs[j]==='por'&&!principio)return null
 const cognicion=mental.has(a[p.v.i])
 const detalle=frase(percepcion.has(b[0])||['oyo','escucho'].includes(b[0])?b.slice(1):b)
 if(!legitimo(detalle))return null
 return escribir(p.sujeto,'motivo '+(cognicion?'creer':p.lema),detalle,{fuente:xs[j]})
}
function evento(c){
 const {xs,h,escribir,frase}=c
 if(hay(xs,grupo('si quien todos alguien ejemplo maquina regla mientras'))||xs.length>18)return null
 const sobre=pos(xs,tema)
 if(sobre>0&&!hay(xs,movimiento)&&!hay(xs,copula)){
  const t=frase(xs.slice(sobre+1))
  if(legitimo(t))h.sujeto=t
 }
 if(xs[0]==='a'&&xs[2]==='le'&&propio(c,xs[1]))h.referencia=c.nombre(xs[1])
 const p=predicacion(c,xs)
 if(!p)return null
 const {v,lema,r,antes,despues,intencion}=p
 if(['uno','una'].includes(antes[0])&&antes.includes('de')&&despues.length){
  const tema=limpio(c,despues)
  if(legitimo(tema))escribir(tema,'autor incierto',lema)
  return {ceder:true}
 }
 let s=p.sujeto
 if(antes.includes('y')&&antes.includes('yo')){
  const otro=frase(antes.slice(0,antes.indexOf('y')))
  if(legitimo(otro))h.referencia=otro
  return null
 }
 if(antes.length===1&&!cliticos.has(antes[0])&&propio(c,antes[0])&&!hay(antes,negacion))h.referencia=c.nombre(antes[0])
 if(excluir.has(lema)&&!intencion||v.persona===2||!intencion&&v.persona===1&&r!=='prefiere'||hay(xs,grupo('que o y ,')))return null
 let a=despues.slice()
 if(['gustar','encantar'].includes(lema)&&antes.includes('me'))s='yo'
 if(['lo','la','los','las'].includes(antes.at(-1))&&a.length===1&&propio(c,a[0])){
  s=c.nombre(a[0]);a=[]
 }
 const corte=pos(a,grupo('para en con por a al'))
 if(corte>0)a=a.slice(0,corte)
 let o=limpio(c,a)
 if(!o&&antes.some(x=>['lo','la','los','las'].includes(x)))o=h.previo||h.objeto
 if(!legitimo(s)||!legitimo(o))return null
 if(!['yo','tu'].includes(s))h.referencia=s
 const n=a.indexOf('del')
 // Un clítico singular no retoma el núcleo de un grupo plural.
 h.previo=n>1&&['los','las','unos','unas'].includes(a[0])?frase(a.slice(n+1)):o
 escribir(s,r,o,{positivo:!hay(xs,negacion),fuente:c.nombre(xs[v.i])})
 // Los motores especializados todavía deben recibir la declaración original.
 return {ceder:true}
}
export function registrarRoles(c){
 const {xs,h,frase}=c
 const coma=xs.indexOf(',')
 if(coma>0&&copula.has(xs[coma+1])&&h.sujeto&&dias.has(xs.at(-1))){
  return atributo({...c,xs:xs.slice(coma+1),escribir:(s,r,o)=>c.escribir(s,r,o,{corregir:true})})
 }
 if(xs[0]==='al'&&xs[1]==='final')c.xs=sinInicio(xs.slice(2),grupo(','))
 const r=atributo(c)??motivo(c)
 if(r)return r
 if(xs.includes('ganas')&&xs.includes('de')&&xs.includes('tiene'))return evento(c)
 if(xs[0]==='tengo'&&xs[1]&&!hay(xs,grupo('que si no'))&&legitimo(frase(xs.slice(1,3))))h.sujeto=frase(xs.slice(1,articulo.has(xs[1])?3:2))
 return null
}
export function registrarAccion(c){return evento(c)}

function propiedad(c){
 const {xs,h,frase,consulta,hechos}=c
 const i=xs.indexOf('que')
 if(i<0)return null
 const k=xs[i+1]
 let r=grupo('color hora dia mes material').has(k)?k:''
 if(!r&&xs[i-1]==='de'&&xs.some(x=>/^(hech|fabricad|compuest)/.test(x)))r='material'
 if(!r)return null
 const seg=xs.indexOf('segun'),m=pos(xs,mental)
 const p=seg>=0?c.nombre(xs[seg+1]):m>=0?c.nombre(xs[m+1]==='que'?xs[m-1]:xs[m+1]):''
 const j=pos(xs,new Set([...copula,'tengo','tiene','tienen','fue']),i+1)
 const a=xs.slice(j>i?j+1:i+2,seg>i?seg:undefined).filter(x=>!marco.has(x)&&!/^(hech|fabricad|compuest)/.test(x))
 const s=frase(a)||h.sujeto
 if(!legitimo(s)||!hechos.some(f=>f.relacion===r||igual(s,f.sujeto))&&!igual(s,h.sujeto))return null
 const d=resolver(c,s,r,p||'')
 if(d.estado!=='conocido')return expresar(c,d)
 if(r==='hora'&&Number.isInteger(+d.valor))return expresar(c,d,Math.floor(d.valor/60)+':'+String(d.valor%60).padStart(2,'0'))
 if(r==='color'){
  const original=d.evidencia[0].fuente
  if(original.startsWith('adjetivo '))return expresar(c,d,original.slice(9))
 }
 return expresar(c,d)
}
function preguntaAccion(c){
 const {xs,aristas,h}=c
 const i=xs.findIndex(x=>['quien','que','cual'].includes(x))
 if(i<0||xs.includes('si'))return null
 const por=xs[i-1]==='por'
 const cognicion=xs[i+1]==='hizo'&&xs[i+2]==='que'
 if(cognicion){
  const s=c.nombre(xs[i+3])
  if(!s||!xs.some(x=>/^(pens|crey|supus|imagin)/.test(x)))return null
  const filas=c.filas(s,'motivo creer')
  if(filas.length)return expresar(c,c.consulta(s,'motivo creer'))
  return null
 }
 const p=predicacion(c,xs.slice(i+1))
 if(!p)return null
 const {r,lema,despues,v}=p
 const rel=por?'motivo '+lema:r
 const filas=aristas('',Infinity,rel).filter(f=>f.positivo)
 if(!filas.length){
  const dudosa=c.filas(limpio(c,despues),'autor incierto').filter(f=>f.objeto===lema)
  if(dudosa.length&&xs[i]==='quien')return sinDato(c,dudosa,'ambiguo')
  if(p.intencion&&h.referencia||por&&h.persona&&igual(h.persona,limpio(c,despues)))return sinDato(c)
  return null
 }
 if(xs[i]==='quien'){
  const o=limpio(c,despues)
  const a=filas.filter(f=>!o||igual(o,f.objeto))
  if(a.length===0)return sinDato(c)
  if(a.length>1)return ambiguo(a,'¿A cuál de los participantes te refieres?')
  return expresar(c,resultado('conocido',a[0].sujeto.toLowerCase(),'',a,.85))
 }
 let a=despues.filter(x=>!marco.has(x))
 const fin=pos(a,intro)
 if(fin>=0)a=a.slice(0,fin)
 const s=persona(c,a,v)
 if(!legitimo(s))return null
 return expresar(c,resolver(c,s,rel))
}
export function preguntarRoles(c){
 return propiedad(c)??preguntaAccion(c)
}
