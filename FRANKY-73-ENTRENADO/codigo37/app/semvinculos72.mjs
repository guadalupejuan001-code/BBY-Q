// Las relaciones nominales tienen un argumento adicional: quien prefiere
// algo, o la persona de referencia de un término de parentesco.
import {grupo,hay,pos,igual,verbo,articulo,copula,negacion,mental,percepcion} from './semlexico72.mjs'
import {normal59} from './indice59.mjs'
import {resultado,ambiguo,conflicto} from './semrespuesta72.mjs'
import {expresar,sinDato} from './semconsulta72.mjs'

const prohibidos=new Set([...negacion,...mental,...percepcion,...grupo('si segun aunque mientras quizas o cada')])
const predileccion=grupo('favorito favorita favoritos favoritas preferido preferida preferidos preferidas predilecto predilecta')
const propios=grupo('mi mis')
const de=grupo('del de')
const valido=x=>x&&x.length<90
const hecho=(c,valor,e)=>expresar(c,resultado('conocido',valor.toLowerCase(),'',e,.85))
function atributo(c,a){
 const i=pos(a,predileccion)
 if(i<1)return
 const clase=c.frase(a.slice(0,i))
 const sujeto=de.has(a[i+1])?c.frase(a.slice(i+2)):propios.has(a[0])?'yo':''
 if(valido(clase)&&valido(sujeto))return {sujeto,rel:'preferencia '+normal59(clase)}
}
function favorita(c){
 const {xs,frase,escribir}=c
 const i=pos(xs,copula)
 if(i<1)return
 const a=xs.slice(0,i),b=xs.slice(i+1)
 const dato=atributo(c,a)??atributo(c,b),objeto=frase(hay(a,predileccion)?b:a)
 if(!dato||!valido(objeto)||objeto.includes(' y '))return
 escribir(dato.sujeto,dato.rel,objeto,{fuente:frase(hay(a,predileccion)?a:b).slice(0,220)})
 return {ceder:true}
}
function preferencia(c){
 const {xs,aristas}=c
 if(!hay(xs,grupo('cual que cuales')))return
 const i=pos(xs,copula)
 let dato=atributo(c,xs.slice(i>=0?i+1:1))
 if(!dato){
  const j=xs.findIndex(x=>verbo(x,c.nombre)?.lema==='preferir')
  if(j>1){
   const s=c.frase(xs.slice(j+1))||(verbo(xs[j],c.nombre).persona===1?'yo':'')
   if(valido(s))dato={sujeto:s,rel:'preferencia '+normal59(c.frase(xs.slice(1,j)))}
  }
 }
 if(!dato||!aristas('',Infinity,dato.rel).length)return
 const r=c.consulta(dato.sujeto,dato.rel)
 return expresar(c,r)
}

const parentescos=new Map()
for(const [masc,fem] of [['padre','madre'],['hijo','hija'],['hermano','hermana'],['abuelo','abuela'],['nieto','nieta'],['tío','tía'],['sobrino','sobrina'],['primo','prima'],['bisabuelo','bisabuela']]){
 for(const [i,v] of [masc,fem].entries())parentescos.set(normal59(v),{clase:masc,forma:v,genero:i})
}
const composicion=new Map([
 ['padre padre','abuelo'],['padre hermano','tío'],['hermano hijo','sobrino'],
 ['hijo hijo','nieto'],['abuelo padre','bisabuelo'],['padre abuelo','bisabuelo'],['tío hijo','primo']
])
function vinculo(c,xs){
 const i=xs.findIndex(x=>parentescos.has(x))
 if(i<0||i>1||i===1&&!articulo.has(xs[0]))return
 const r=parentescos.get(xs[i])
 if(propios.has(xs[0])&&xs.length===2)return {r,s:'yo'}
 if(!de.has(xs[i+1]))return
 const b=xs.slice(i+2)
 const s=c.frase(b)
 if(!valido(s))return
 const base=propios.has(b[0])&&b.length===2?parentescos.get(b[1]):null
 return {r,s,base}
}
const familiar=r=>'familiar '+normal59(r.forma)
function familia(c){
 const {xs,frase,escribir}=c
 const i=pos(xs,copula)
 if(i>=1){
  const a=xs.slice(0,i),b=xs.slice(i+1),x=vinculo(c,a),y=vinculo(c,b)
  if(!!x===!!y)return
  const {r,s,base}=x??y
  const o=frase(x?b:a)
  if(!valido(o)||o.split(' ').length>3)return
  escribir(s,familiar(r),o,{fuente:base?'mi '+base.forma:r.forma})
  return {ceder:true}
 }
 const j=xs.findIndex(x=>verbo(x,c.nombre)?.lema==='adoptar')
 if(j<1||xs[j+1]!=='a'||!xs[j+2])return
 const s=frase(xs.slice(0,j)),o=c.nombre(xs[j+2])
 if(!valido(s)||!valido(o)||articulo.has(xs[j+2]))return
 escribir(o,'adoptante',s)
 return {ceder:true}
}
function preguntarFamilia(c){
 const {xs,aristas,frase}=c
 const a=aristas().filter(f=>f.positivo&&f.relacion.startsWith('familiar '))
 const j=xs.findIndex(x=>parentescos.has(x))
 if(j>=0&&hay(xs,grupo('quien como cual'))){
  const v=vinculo(c,xs.slice(articulo.has(xs[j-1])?j-1:j))
  if(!v)return
  const directas=a.filter(f=>igual(f.sujeto,v.s)&&f.relacion===familiar(v.r))
  if(directas.length===1)return hecho(c,directas[0].objeto,directas)
  if(directas.length>1)return ambiguo(directas,'¿Puedes precisar a quién te refieres?')
  if(v.r.clase==='padre'){
   const adopcion=c.filas(v.s,'adoptante').filter(f=>f.positivo)
   const posibles=adopcion.flatMap(f=>a.filter(x=>igual(x.objeto,f.objeto)&&parentescos.get(x.relacion.slice(9))?.genero===v.r.genero).map(x=>[f,x]))
   if(posibles.length===1)return hecho(c,posibles[0][0].objeto,posibles[0])
  }
 }
 if(!xs.includes('conmigo')&&!(xs.includes('para')&&xs.includes('mi')))return
 const k=pos(xs,grupo('tiene es hay')),fin=pos(xs,grupo('conmigo para'))
 if(k<0||fin<=k+1)return
 const nombre=frase(xs.slice(k+1,fin)),pruebas=[]
 for(const f of a.filter(f=>igual(nombre,f.objeto))){
  const r=parentescos.get(f.relacion.slice(9))
  if(!r)continue
  if(f.sujeto==='yo')pruebas.push([r,f])
  else{
   const pasos=a.filter(x=>x.sujeto==='yo'&&igual(x.objeto,f.sujeto))
   if(f.fuente.startsWith('mi '))pasos.push(null)
   for(const paso of pasos){
    const ant=parentescos.get(paso?paso.relacion.slice(9):normal59(f.fuente.slice(3)))
    const clase=composicion.get(ant?.clase+' '+r.clase)
    const res=[...parentescos.values()].find(x=>x.clase===clase&&x.genero===r.genero)
    if(res)pruebas.push([res,f,...(paso?[paso]:[])])
   }
  }
 }
 if(!pruebas.length)return
 const e=pruebas.flatMap(p=>p.slice(1))
 if(new Set(pruebas.map(([r])=>r.forma)).size>1)return ambiguo(e,'¿Qué vínculo familiar quieres consultar?')
 return hecho(c,pruebas[0][0].forma,e)
}

// Se orienta cada comparación hacia el extremo menor de su magnitud.
// Solo existe un máximo si el orden es acíclico y hay una sola raíz.
const medidas=new Map()
for(const [r,mayor,menor] of [
 ['altura','alto alta','bajo baja'],['longitud','largo larga','corto corta'],
 ['tamaño','grande','pequeño pequeña'],['peso','pesado pesada','ligero ligera liviano liviana'],
 ['rapidez','rapido rapida veloz','lento lenta'],['precio','caro cara','barato barata'],
 ['edad','viejo vieja','joven'],['distancia','lejano lejana lejos','cercano cercana cerca']
])for(const [i,s] of [mayor,menor].entries())for(const a of grupo(s))medidas.set(a,{r:'orden de '+r,inverso:!!i})
function gradacion(c,pregunta){
 const {xs,frase}=c
 const i=pos(xs,grupo('mas menos')),m=medidas.get(xs[i+1])
 if(i<1||!m)return
 const inverso=(xs[i]==='menos')!==m.inverso
 if(!pregunta){
  if(xs[i+2]!=='que'||!copula.has(xs[i-1]))return
  const a=frase(xs.slice(0,i-1)),b=frase(xs.slice(i+3))
  if(!valido(a)||!valido(b)||igual(a,b))return
  c.escribir(inverso?b:a,m.r,inverso?a:b,{fuente:c.nombre(xs[i+1])})
  return {ceder:true}
 }
 if(!hay(xs,grupo('quien cual que')))return
 const e=c.aristas('',Infinity,m.r).filter(x=>x.positivo)
 if(!e.length)return
 const nombres=new Map(),arcos=new Map(),grado=new Map()
 for(const f of e){
  const u=inverso?f.objeto:f.sujeto,v=inverso?f.sujeto:f.objeto
  for(const x of [u,v])nombres.set(normal59(x),x)
  const a=normal59(u),b=normal59(v)
  if(!arcos.has(a))arcos.set(a,[])
  arcos.get(a).push(b)
  grado.set(b,(grado.get(b)??0)+1)
 }
 const cola=[...nombres.keys()].filter(x=>!grado.has(x)),raices=cola.length
 for(const u of cola)for(const v of arcos.get(u)??[]){
  grado.set(v,grado.get(v)-1)
  if(!grado.get(v))cola.push(v)
 }
 if(cola.length<nombres.size)return conflicto(e)
 if(raices!==1)return ambiguo(e,'¿Qué comparación falta entre los candidatos?')
 return hecho(c,nombres.get(cola[0]),e)
}
// «La R de X es Y» y «Y es la R de X» introducen la misma arista.
// Una mención posterior del argumento selecciona la fila en la elipsis.
const definidos=grupo('el la los las')
function complemento(c,a){
 if(!definidos.has(a[0])||!de.has(a[2])||a.length<4||parentescos.has(a[1]))return
 const s=c.frase(a.slice(3)),r=normal59(c.nombre(a[1]))
 if(!valido(s)||!valido(r)||['color','dueño','dueña','titular','propietario','propietaria','nombre'].includes(r))return
 return {s,r:'atributo '+r}
}
function nominal(c){
 const {xs,frase}=c
 const i=pos(xs,copula)
 if(i<1||!['es','era','son','eran'].includes(xs[i])||hay(xs,grupo('que y ,')))return
 const a=xs.slice(0,i),b=xs.slice(i+1),x=complemento(c,a),y=complemento(c,b)
 if(!!x===!!y)return
 const {s,r}=x??y,o=frase(x?b:a)
 if(!valido(o)||o.split(' ').length>4||!/^\p{Lu}/u.test(o))return
 c.escribir(s,r,o,{fuente:'atribución nominal'})
 return {ceder:true}
}
function mencionar(c){
 const a=c.aristas().filter(f=>f.relacion.startsWith('atributo ')&&f.positivo)
 if(!a.length)return
 const xs=c.xs.map(x=>normal59(c.nombre(x)))
 const mencionados=new Set(a.filter(f=>normal59(f.sujeto).split(' ').every(x=>xs.includes(x))).map(f=>f.sujeto))
 if(mencionados.size===1)c.escribir('discurso','mencion',[...mencionados][0],{tiempo:c.tiempo+1})
}
function preguntaNominal(c){
 const {xs}=c
 if(!hay(xs,grupo('que cual como quien')))return
 const a=c.aristas().filter(f=>f.relacion.startsWith('atributo ')&&xs.some(x=>normal59(c.nombre(x))===f.relacion.slice(9)))
 if(!a.length)return
 const i=pos(xs,de),s=i>=0?c.frase(xs.slice(i+1)):''
 const elipsis=xs.includes('su')||xs.includes('sus')||i>=0&&['ese','esa','este','esta','aquel','aquella'].includes(xs[i+1])
 if(!s&&!elipsis)return
 const menciones=c.aristas('',Infinity,'mencion').filter(f=>f.positivo).sort((a,b)=>b.id-a.id)
 const candidatos=a.filter(f=>igual(f.sujeto,elipsis&&menciones.length?menciones[0].objeto:s))
 if(!candidatos.length)return sinDato(c)
 if(candidatos.length>1)return ambiguo(candidatos,'¿De qué referente se trata?')
 const r=c.consulta(candidatos[0].sujeto,candidatos[0].relacion)
 if(!elipsis||!menciones.length||!r.valor)return expresar(c,r)
 return hecho(c,r.valor,[...r.evidencia,menciones[0]])
}
export function registrarVinculos(c){
 if(hay(c.xs,prohibidos)||c.xs.length>24)return
 const d=favorita(c)??familia(c)??gradacion(c,false)??nominal(c)
 if(!d)mencionar(c)
 return d
}
export function preguntarVinculos(c){
 if(hay(c.xs,prohibidos))return
 return preferencia(c)??preguntarFamilia(c)??gradacion(c,true)??preguntaNominal(c)
}
