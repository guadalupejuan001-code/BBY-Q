// Posesión y propiedad tienen ciclos distintos. El objeto es el nexo
// entre la entrega, el beneficiario y una eventual restitución.
import {grupo,hay,pos,igual,verbo,mental,negacion,percepcion,numero} from './semlexico72.mjs'
import {resultado,ambiguo} from './semrespuesta72.mjs'
import {expresar,sinDato} from './semconsulta72.mjs'

const directo=grupo('lo la los las')
const pronombres=grupo('yo el ella ellos ellas')
const adquirir=grupo('comprar adquirir conseguir obtener recoger')
const propiedad=grupo('comprar adquirir regalar donar vender')
const prestar=grupo('prestar devolver entregar regalar dar donar vender ceder')
const lemas=new Set([...adquirir,...prestar,'recibir'])
const participios=new Map([...lemas].map(v=>[v==='devolver'?'devuelto':v.slice(0,-2)+(v.endsWith('ar')?'ado':'ido'),v]))
const excluir=new Set([...mental,...percepcion,...negacion,...grupo('si mientras cada aunque que para segun o quizas puede quiero queremos voy vamos iba van')])
const cliticos=grupo('se lo la los las le les me nos te')
const apto=x=>x&&x.length<95
function nucleo(c){
 const {xs,nombre}=c
 for(let i=0;i<xs.length;i++){
  const v=verbo(xs[i],nombre)
  if(!v||v.modo!=='simple'||v.persona===2||v.tiempo==='futuro'||v.tiempo==='condicional')continue
  if(v.lema==='haber'&&participios.has(xs[i+1]))return {...v,i,fin:i+1,lema:participios.get(xs[i+1])}
  if(lemas.has(v.lema))return {...v,i,fin:i}
 }
}
function posesion(c){
 const {xs,h,frase,escribir}=c
 const v=nucleo(c)
 if(!v||xs.includes('y')||xs.includes(',')||xs[0]==='a')return
 const a=xs.slice(0,v.i),b=xs.slice(v.fin+1)
 const inv=v.lema==='recibir',compra=adquirir.has(v.lema)
 const i=b.indexOf(inv?'de':'a')
 if(compra&&i>=0||!compra&&i<0&&!a.includes('me')&&!inv&&v.lema!=='devolver')return
 const tema=b.slice(0,i<0?undefined:i)
 if(hay(tema,grupo('suyo suya suyos suyas unico unica en por'))||numero(tema)[0]>1)return
 const o=tema.length?frase(tema):directo.has(a.at(-1))?h.objeto:''
 if(!apto(o)||o.includes(' de las ')||o.includes(' de los '))return
 const sujeto=a.slice()
 while(cliticos.has(sujeto.at(-1)))sujeto.pop()
 if(sujeto.length>3)return
 let quien=v.persona===1&&v.numero==='singular'?'yo':frase(sujeto)
 if(sujeto.length===1&&pronombres.has(sujeto[0])&&sujeto[0]!=='yo')quien=h.persona
 const otro=i>=0?frase(b.slice(i+1)):a.includes('me')?'yo':''
 if(i>=0&&(!apto(otro)||otro.split(' ').length>3||hay(b.slice(i+1),grupo('en durante por'))))return
 const actuales=c.aristas('',Infinity,'tiene').filter(f=>f.positivo&&igual(o,f.objeto))
 if(!quien&&!compra&&!inv&&actuales.length===1)quien=actuales[0].sujeto
 const entrega=inv?otro:compra?'':quien
 let recibe=inv||compra?quien:otro
 if(!recibe&&v.lema==='devolver')recibe=c.consulta(o,'prestamista').valor
 if(!apto(recibe)||entrega&&igual(recibe,entrega)||!entrega&&!compra&&!inv&&v.lema!=='devolver')return
 const op={fuente:v.lema,tiempo:c.tiempo+1}
 if(entrega){
  escribir(entrega,'tiene',o,{...op,positivo:false})
  escribir(o,'entrega',entrega,op)
  if(v.lema==='prestar')escribir(o,'prestamista',entrega,op)
 }
 if(propiedad.has(v.lema))escribir(o,'titular',recibe,op)
 escribir(recibe,'tiene',o,op)
 if(!compra&&!inv)escribir(o,'destinatario '+v.lema,recibe,op)
 h.objeto=o;h.persona=recibe
 return {ceder:true}
}

const existencial=grupo('habia hay quedaron quedan contiene contenia')
const retirar=grupo('comer consumir beber sacar eliminar quitar retirar gastar descartar')
const lugar=x=>['en','sobre','dentro'].includes(x)
const elegir=grupo('elegir escoger seleccionar')
function opciones(c){
 const {xs,frase,escribir}=c
 const i=pos(xs,existencial)
 if(i<0||!xs.includes('y')||i>7)return
 let sitio=''
 const j=xs.findIndex((x,k)=>k>i&&lugar(x))
 if(i>1&&lugar(xs[0]))sitio=frase(xs.slice(1,i))
 else if(j>i)sitio=frase(xs.slice(j+1))
 else if(xs[i].startsWith('conten'))sitio=frase(xs.slice(0,i))
 if(!sitio)sitio='conjunto'
 if(!apto(sitio))return
 const grupos=[[]]
 for(const x of xs.slice(i+1,j<0?undefined:j)){
  if(['y','e',','].includes(x))grupos.push([])
  else grupos.at(-1).push(x)
 }
 if(grupos.length>12||grupos.some(a=>!a.length||a.length>4||numero(a)[0]>1))return
 const objetos=grupos.map(a=>frase(a))
 if(objetos.some(o=>!apto(o))||new Set(objetos).size!==objetos.length)return
 for(const o of objetos)escribir(sitio,'contiene',o,{fuente:'enumeración',tiempo:c.tiempo+1})
 return {ceder:true}
}
function retirarObjeto(c){
 const {xs,frase,escribir}=c
 const k=xs.findIndex(x=>retirar.has(verbo(x,c.nombre)?.lema)||/^descart(?:a|o|aron|amos|e)$/.test(x))
 if(k<0||k>4)return
 const j=xs.findIndex((x,i)=>i>k&&['de','del','y',','].includes(x))
 const o=frase(xs.slice(k+1,j<0?undefined:j))
 if(!apto(o))return
 const sitio=j>0&&['de','del'].includes(xs[j])?frase(xs.slice(j+1)):''
 const posibles=c.aristas('',Infinity,'contiene').filter(f=>f.positivo&&igual(f.objeto,o)&&(!sitio||igual(f.sujeto,sitio)))
 if(posibles.length!==1)return
 const s=posibles[0].sujeto
 const op={tiempo:c.tiempo+1,fuente:c.nombre(xs[k])}
 escribir(s,'contiene',o,{...op,positivo:false})
 if(hay(xs,grupo('otra otro'))&&xs.some(x=>elegir.has(verbo(x,c.nombre)?.lema)||verbo(x,c.nombre)?.lema==='quedar')){
  const resto=c.filas(s,'contiene').filter(f=>f.positivo)
  if(resto.length===1)escribir(s,'eleccion',resto[0].objeto,op)
 }
 return {ceder:true}
}
export function registrarObjetos(c){
 if(hay(c.xs,excluir)||c.xs.length>32)return
 return opciones(c)??retirarObjeto(c)??posesion(c)
}
export function preguntarObjetos(c){
 const {xs,aristas,frase}=c
 if(!['que','cual','cuales'].includes(xs[0])||hay(xs,negacion)||hay(xs,mental)||xs.includes('segun'))return
 const eleccion=xs.some(x=>elegir.has(verbo(x,c.nombre)?.lema))
 if(!eleccion&&!hay(xs,grupo('queda quedan quedo quedaron resta restan hay contiene sigue siguen')))return
 const i=xs.findIndex(lugar)
 const s=i>=0?frase(xs.slice(i+1)):''
 const a=aristas('',Infinity,'contiene').filter(f=>!s||igual(s,f.sujeto))
 if(!a.length)return
 const sitios=new Set(a.map(f=>f.sujeto))
 if(sitios.size!==1)return ambiguo(a,'¿De qué conjunto se trata?')
 const e=c.hechos.filter(f=>!f.perspectiva&&sitios.has(f.sujeto)&&f.relacion==='contiene')
 if(eleccion){
  const r=c.consulta(a[0].sujeto,'eleccion')
  if(!r.valor)return sinDato(c,e)
  return expresar(c,resultado('conocido',r.valor,'',[...e,...r.evidencia],.7))
 }
 const activos=a.filter(f=>f.positivo)
 if(!activos.length)return sinDato(c,e)
 if(activos.length>1&&!hay(xs,grupo('quedan restan cuales')))return ambiguo(e,'¿Cuál de los elementos buscas?')
 return expresar(c,resultado('conocido',activos.map(f=>f.objeto).join(' y '),'',e,.8))
}
