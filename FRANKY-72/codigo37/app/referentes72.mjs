// Relectura acotada del relato. Las referencias se construyen únicamente a
// partir de las filas declarativas, con procedencia hasta el turno y la frase.
import {esColor,articulo,grupo,ahora,anterior,correccion,mental,negacion} from './semlexico72.mjs'
import {dudoso62} from './regla62.mjs'
import {cantidad56} from './numero56.mjs'
import {resultado} from './semrespuesta72.mjs'

const hay=(a,k)=>a.some(x=>x.k===k)
const alguno=(a,g)=>a.some(x=>g.has(x.k))
const pos=(a,g)=>a.findIndex(x=>g.has(x.k))
const unido=a=>a.map(x=>x.t).join(' ')
const unicos=a=>[...new Set(a)]
const unico=a=>a.length===1?a[0]:null
const funcional=grupo('a al de del en para con que como quien cual donde adonde por desde yo me se le nos él ella ellos ellas lo otro otra otros otras hay')
const autorreferencia=grupo('que cual como mi me yo llamo nombre es de lugar ciudad localidad pueblo residencia domicilio nacimiento trabajo donde')
const marco=new Set([...ahora,...anterior,...correccion,...grupo('al final ya tambien actualmente actual realmente')])
const excluido=grupo('si salvo excepto segun aunque cuando mientras nadie o quizas quiza supongamos queria quiero quisiera voy iba podria posiblemente supone imaginemos crei pienso creo deseo tal puede planeo dicen dijo')
const pasado=grupo('antes anteriormente antiguamente previamente ayer inicialmente originalmente')
const sinValor=grupo('otro otra otros otras algun alguna alguien ninguno ninguna distinto distinta desconocido desconocida cualquiera')
const clitico=grupo('lo la los las')
const verboLocal=grupo('guardar colocar dejar meter poner introducir trasladar llevar mover pasar depositar esconder ocultar transportar cambiar')
const extraer=grupo('sacar retirar quitar extraer perder')
const estado=grupo('estar quedar seguir permanecer encontrar hallar')
const posesion=grupo('tener poseer llevar usar conservar comprar')
const asignar=grupo('asignar corresponder dar adjudicar otorgar tocar reservar')
const personal=new Map([['vivir','residencia'],['residir','residencia'],['habitar','residencia'],
 ['nacer','nacimiento'],['trabajar','trabajo'],['mudar','residencia']])
const nominal=new Map([['residencia','residencia'],['domicilio','residencia'],['nacimiento','nacimiento'],['trabajo','trabajo'],['nombre','nombre']])
const signo=grupo('significar representar simbolizar indicar señalar marcar denotar designar')
const dibujo=grupo('dibujar pintar trazar marcar representar ver encontrar')
const lemas=new Set([...verboLocal,...extraer,...estado,...posesion,...asignar,...personal.keys(),...signo,...dibujo,
 'llamar','ser','haber','contener','ocupar','utilizar','pintar','teñir','acabar'])
const suplir=new Map(),participios=new Map()
for(const v of lemas){
 const base=v.slice(0,-2)
 participios.set(base+(v.endsWith('ar')?'ado':'ido'),v)
 for(const suf of (v.endsWith('ar')?'o a an aron aba aban':'o e en i io ieron ia ian').split(' '))suplir.set(base+suf,v)
}
for(const [k,v] of Object.entries({puesto:'poner',visto:'ver',hecho:'hacer',extraido:'extraer',sido:'ser'}))participios.set(k,v)
const verbo=x=>x?.v??suplir.get(x?.k)
const nombre=x=>x&&/^\p{Lu}/u.test(x.t)&&!articulo.has(x.k)&&!marco.has(x.k)&&!funcional.has(x.k)
const propio=a=>a.length&&a.length<=3&&a.every(nombre)?unido(a):null
const clave=a=>a.map(x=>x.k).join(' ')
const limpio=a=>a.filter(x=>!marco.has(x.k)&&!articulo.has(x.k))
const quitarInicio=(a,g)=>{let i=0;while(g.has(a[i]?.k))i++;return a.slice(i)}
const sinIntro=a=>quitarInicio(a,marco)
const vetos=new Set([...mental,...excluido])
function leerPartes(filas,leer){
 const partes=[]
 for(const f of filas){
  if(f.s.length>1200)return null
  // Un adjunto temporal pospuesto no elimina el evento principal.
  // No promovemos la subordinada a afirmación independiente.
  const trozos=f.s.split(/[,;:]/u).map(leer).map(xs=>{
   const i=xs.findIndex(x=>x.k==='mientras')
   if(i<2||!xs.slice(i+1).some(x=>x.forma?.modo==='imperfecto'))return xs
   const principal=xs.slice(0,i)
   return predicado(principal)?principal:xs
  })
  const todos=trozos.flat()
  if(todos.length>96||partes.length+trozos.length>64)return null
  if(alguno(todos,vetos)||dudoso62(clave(todos))||hay(todos,'que')&&
    todos.some(x=>['decir','pensar','creer','opinar','suponer','imaginar','soñar','contar','esperar','afirmar','querer'].includes(x.v)))continue
  let rectifica=false
  for(const palabras of trozos){
   rectifica||=alguno(palabras,correccion)
   let inicio=0
   for(let i=0;i<=palabras.length;i++){
    const k=palabras[i]?.k
    if(k&&k!=='pero'&&k!=='sino'&&(k!=='y'||palabras[i-1]?.n>=30&&palabras[i+1]?.n>0))continue
    const xs=palabras.slice(inicio,i)
    inicio=i+1
    if(!xs.length)continue
    if(xs.length>40||partes.length>=64)return null
    const previo=alguno(xs,pasado)
    const cambio=rectifica||alguno(xs,ahora)||palabras[i-xs.length-1]?.k==='sino'
    partes.push({xs,f,previo,cambio,neg:alguno(xs,negacion)})
   }
  }
 }
 return partes
}
function predicado(xs){
 for(const [i,x] of xs.entries()){
  const v=verbo(x)
  if(!lemas.has(v)||['de','del'].includes(xs[i-1]?.k)||x.k==='esta'&&x.t.toLowerCase()==='esta'&&xs[i+1]?.forma)continue
  if(nombre(x)&&i>0||articulo.has(xs[i-1]?.k)&&!clitico.has(xs[i-1].k)&&!(i===1&&xs[0].n===1))continue
  if(x.forma?.modo==='condicional'||x.forma?.tiempo==='futuro'||x.forma?.tiempo==='condicional'||x.k===v)return null
  const iz=xs.slice(0,i)
  if(v==='haber'&&participios.has(xs[i+1]?.k))return {v:participios.get(xs[i+1].k),iz,der:xs.slice(i+2),x}
  if(v==='acabar'&&xs[i+1]?.k==='de'&&lemas.has(xs[i+2]?.v))return {v:xs[i+2].v,iz,der:xs.slice(i+3),x}
  return {v,iz,der:xs.slice(i+1),x}
 }
}
function hablante(x){
 return x?.forma?.persona===1&&x.forma.numero==='singular'||!x?.forma&&/o$/.test(x?.k)
}
function sujeto(p){
 const iz=sinIntro(p.iz).filter(x=>!['me','se','le','no'].includes(x.k))
 if(!iz.length)return hablante(p.x)?'yo':null
 return propio(iz)||clave(iz)==='yo'?clave(iz):null
}

// Una nueva versión solo sustituye un dato si hay un cambio explícito,
// un evento de actualización o una diferencia de vigencia.
function registrar(tabla,k,valor,p,eventual=false){
 if(!k)return
 const ant=tabla.get(k)
 if(ant&&!ant.previo&&p.previo)return
 const fs=unicos([...(ant?.fs??[]),p.f])
 if(ant&&ant.previo===p.previo&&ant.valor!==valor&&!p.cambio&&!eventual)valor=null
 tabla.set(k,{valor,fs,previo:p.previo})
}
function personas(c,q){
 const yo=hay(q,'me')||hay(q,'yo')||hay(q,'mi')
 const v=q.find((x,i)=>personal.has(verbo(x))&&!articulo.has(q[i-1]?.k))
 const atributo=v?personal.get(verbo(v)):yo&&hay(q,'nombre')||hay(q,'me')&&q.some(x=>x.v==='llamar')?'nombre':
  nominal.get(q.find(x=>nominal.has(x.k))?.k)
 if(!atributo||atributo==='nombre'&&!yo||!yo&&!v)return null
 if(yo&&!v&&q.some(x=>!autorreferencia.has(x.k)&&!articulo.has(x.k)&&!marco.has(x.k)))return null
 if(v&&q.some(x=>x.k==='pais'||x.k==='calle'||x.k==='barrio'||x.k==='provincia'))return null
 const nombres=q.filter((x,i)=>i&&nombre(x)&&!nominal.has(x.k))
 const persona=nombres.length?clave(nombres):yo||hablante(v)?'yo':null
 if(!persona||yo&&nombres.length||atributo!=='nombre'&&!alguno(q,grupo('donde ciudad lugar localidad pueblo residencia domicilio pais')))return null
 const tabla=new Map(),indicios=[]
 for(const p of c.partes){
  if(!p.v)continue
  const {v,iz,der,x,f}=p
  const a=sinIntro(iz)
  const nominalIz=nominal.get(a.find(t=>nominal.has(t.k))?.k)
  let quien=sujeto(p),rel=personal.get(v),valor
  if(rel){
   const i=pos(der,grupo('en a al'))
   if(i>=0)valor=propio(der.slice(i+1))
  }else if(v==='llamar'&&hay(a,'me')&&hablante(x)||v==='ser'&&quien==='yo'&&propio(der)){
   rel='nombre';valor=propio(der)
  }else if(v==='ser'&&nominalIz&&a[0]?.k==='mi'){
   const clase=limpio(a).filter(t=>!['de','ciudad','lugar','localidad','pueblo','pais'].includes(t.k))
   if(clase.length!==1)continue
   quien='yo';rel=nominalIz;valor=propio(der)
  }
  if(quien===persona&&rel&&valor){
   indicios.push(f)
   if(rel===atributo){
    if(p.neg&&tabla.get(rel)?.valor!==valor)continue
    registrar(tabla,rel,p.neg?null:valor,{...p,previo:p.previo||x.forma?.modo==='imperfecto'},v==='mudar'||p.neg)
   }
  }else if(atributo==='nombre'&&persona==='yo'&&(hay(a,'mi')||quien==='yo')&&['llamar','ser'].includes(v))indicios.push(f)
 }
 const dato=tabla.get(atributo)
 if(dato?.valor&&(!dato.previo||atributo==='nacimiento'))return c.dar(dato.fs,'atributo personal de '+atributo,dato.valor)
 if(!indicios.length||persona!=='yo')return null
 if(atributo==='nombre')return c.duda(indicios,'¿Cuál es tu nombre?')
 if(atributo==='residencia')return c.duda(indicios,'¿En qué ciudad resides ahora?')
 return null
}

// Los arcos tienen dirección. El género se obtiene de la palabra de
// parentesco aplicada a la persona y nunca de la terminación del nombre.
const familias=[['padre','madre'],['hijo','hija'],['abuelo','abuela'],['nieto','nieta'],['hermano','hermana'],['tío','tía'],['sobrino','sobrina']]
const parentescos=new Map()
for(const [r,par] of familias.entries())for(const [g,t] of par.entries())parentescos.set(t.replace('í','i'),{r,g})
const inversa=[1,0,3,2,4,6,5]
const composicion=new Map([['0,0',2],['1,1',3],['4,0',5],['1,4',6]])
function parentesco(c,q){
 const xs=q.filter((x,i)=>i&&nombre(x))
 const tipo=q.find(x=>parentescos.has(x.k))
 const pideRelacion=alguno(q,grupo('parentesco familiar parentescos'))||hay(q,'que')&&hay(q,'es')&&alguno(q,grupo('de para'))
 if(!(tipo&&xs.length===1&&alguno(q,grupo('quien como'))||pideRelacion&&xs.length===2))return null
 const arcos=[],generos=new Map()
 for(const p of c.partes){
  if(p.neg||!['ser','llamar'].includes(p.v)||p.v==='llamar'&&!hay(p.iz,'se'))continue
  const iz=sinIntro(p.iz).filter(t=>t.k!=='se')
  const [a,b]=propio(iz)?[iz,p.der]:[p.der,iz]
  const rel=quitarInicio(b,articulo)
  const t=parentescos.get(rel[0]?.k)
  if(!propio(a)||a.length!==1||!t||rel[1]?.k!=='de'||rel.length!==3||!nombre(rel[2]))continue
  const u=a[0],v=rel[2]
  if(u.k===v.k)return null
  const g=generos.get(u.k)
  if(g&&g.g!==t.g)return null
  generos.set(u.k,{g:t.g,f:p.f})
  arcos.push({u,v,r:t.r,fs:[p.f]},{u:v,v:u,r:inversa[t.r],fs:[p.f]})
 }
 if(!arcos.length)return null
 const [a,b]=xs
 const candidatos=[]
 function intentar({u,v,r,fs}){
  if(u.k===v.k)return
  const genero=generos.get(u.k)
  if(!genero)return
  if(tipo){
   const t=parentescos.get(tipo.k)
   if(t.r===r&&t.g===genero.g&&v.k===a.k)candidatos.push({valor:u.t,fs:[...fs,genero.f]})
  }else if(u.k===a.k&&v.k===b.k)candidatos.push({valor:familias[r][genero.g],fs:[...fs,genero.f]})
 }
 for(const p of arcos){
  intentar(p)
  for(const s of arcos){
   if(p.v.k!==s.u.k)continue
   const r=composicion.get(p.r+','+s.r)
   if(r!==undefined)intentar({u:p.u,v:s.v,r,fs:[...p.fs,...s.fs]})
  }
 }
 if(candidatos.length&&unico(unicos(candidatos.map(x=>x.valor))))return c.dar(candidatos[0].fs,'vínculos familiares orientados',candidatos[0].valor,.74)
 const cercanos=arcos.filter(x=>x.u.k===a.k||x.u.k===b?.k)
 if(!cercanos.length||!b)return null
 const intermedio=unico(cercanos.filter(x=>x.u.k===a.k))?.v
 const primero=intermedio&&intermedio.k!==b.k&&!candidatos.length?intermedio:a
 return c.duda(cercanos.flatMap(x=>x.fs),'¿Qué relación familiar hay entre '+primero.t+' y '+b.t+'?')
}

const etiqueta=grupo('numero codigo identificador')
function identificador(a){
 const i=pos(a,etiqueta)
 let n=i>=0?i+1:a.findIndex(x=>x.n!==null&&!articulo.has(x.k))
 const tipo=limpio(a.slice(0,i>=0?i:n<0?undefined:n)).filter(x=>!sinValor.has(x.k)&&x.k!=='de')
 if(tipo.length>1||tipo[0]?.k.endsWith('s'))return
 let valor=null
 if(n>=0){
  const fin=pos(a.slice(n),grupo('desde para en durante'))
  const cifras=a.slice(n,fin<0?undefined:n+fin)
  if(cifras.length===1&&/\d/.test(cifras[0].k))valor=cifras[0].t
  else if(cifras.length)valor=cantidad56(unido(cifras))?.toString()
  if(!valor)return
 }else if(!alguno(a,sinValor))return
 return {tipo:tipo[0],valor}
}
function asignaciones(c,q){
 const id=alguno(q,etiqueta)
 const uso=q.find(x=>asignar.has(verbo(x))||['usar','utilizar','tener','ocupar'].includes(verbo(x)))
 if(!id&&!uso||!alguno(q,grupo('que cual'))||alguno(q,grupo('color material forma nombre cantidad hora dia')))return null
 const titular=alguno(q,grupo('mi me yo'))||hablante(uso)?'yo':clave(q.filter((x,i)=>i&&nombre(x)))
 if(!titular)return null
 const tabla=new Map()
 for(const p of c.partes){
  if(!p.v)continue
  let a=p.der,quien=sujeto(p)
  if(asignar.has(p.v)){
   if(hay(p.iz,'me'))quien='yo'
   else if(p.iz[0]?.k==='a'&&nombre(p.iz[1]))quien=p.iz[1].k
   else continue
  }else if(p.v==='ser'&&hay(p.iz,'mi')){a=[...p.iz,...a];quien='yo'}
  else if(!['usar','utilizar','ocupar','tener'].includes(p.v))continue
  if(quien!==titular)continue
  const d=identificador(a.filter(x=>x.k!=='no'))
  if(!d)continue
  const tipo=d.tipo?.k??unico([...tabla.keys()])
  if(!tipo||!d.valor&&!tabla.has(tipo))continue
  if(p.neg&&tabla.get(tipo)?.valor!==d.valor)continue
  registrar(tabla,tipo,p.neg?null:d.valor,{...p,previo:p.previo||p.x.forma?.modo==='imperfecto'},asignar.has(p.v)||!d.valor)
 }
 const tipos=[...tabla.keys()].filter(t=>hay(q,t))
 const elipsis=id&&!limpio(q).some(x=>!funcional.has(x.k)&&!etiqueta.has(x.k)&&!x.forma&&x!==uso)
 const tipo=unico(tipos)??(elipsis?unico([...tabla.keys()]):null)
 const d=tabla.get(tipo)
 if(!d)return null
 return d.valor&&!d.previo?c.dar(d.fs,'identificador vigente',d.valor):c.duda(d.fs,'¿Qué número te corresponde ahora para «'+tipo+'»?')
}

// Los modificadores nominales restringen el referente. El atributo que
// se pregunta se lee solo después de seleccionar ese referente.
const atributo=grupo('color material forma')
const geometria=grupo('circular oval ovalado ovalada triangular cuadrado cuadrada redondo redonda rectangular')
const relativo=grupo('de del que cual como es son tiene tienen posee usa lleva color material forma hecho hecha fabricado fabricada')
const formasPropias=grupo('mi mis')
function atributos(c,q){
 const tipo=q.find(x=>atributo.has(x.k))?.k??(alguno(q,grupo('hecho hecha fabricado fabricada'))?'material':null)
 if(!tipo||!alguno(q,grupo('que cual'))||alguno(q,grupo('favorito favorita preferido preferida')))return null
 const nombres=q.filter((x,i)=>i&&nombre(x))
 const dueno=nombres.length?clave(nombres):alguno(q,formasPropias)||hay(q,'tengo')?'yo':null
 const filtro=limpio(q).filter(x=>!relativo.has(x.k)&&!nombres.includes(x)&&!posesion.has(verbo(x)))
 const objetos=[],indicios=[]
 let clase,grupoPrevio
 for(const p of c.partes){
  let nominal,desc=[],persona
  const pintado=['pintar','teñir'].includes(p.v)
  if(pintado){
   const i=p.der.findLastIndex(x=>x.k==='de')
   if(i<1||!esColor(p.der[i+1])||p.neg)continue
   nominal=p.der.slice(0,i)
   desc=p.der.slice(i+1)
  }else if(['ser','estar','tener'].includes(p.v)&&alguno(p.der,atributo)||['ser','estar'].includes(p.v)){
   nominal=sinIntro(p.iz).filter(x=>x.k!=='no')
   desc=p.der
  }else if(posesion.has(p.v)||['haber','ver'].includes(p.v)){
   nominal=p.der
   persona=sujeto(p)
   if(nominal[0]?.n>1&&nominal[1]){
    grupoPrevio={f:p.f,x:nominal[1]}
    clase=nominal[1]
    continue
   }
   if(nominal[0]?.n===1&&nominal[1]?.k==='de'&&nominal.some(x=>x.n>1)){
    indicios.push(p.f);continue
   }
   if(p.iz.some(x=>x.n>1)&&hay(p.iz,'de')){indicios.push(p.f);continue}
  }else if(!p.v&&clase&&['una','uno','otro','otra','un'].includes(p.xs[0].k))nominal=p.xs
  else continue
  if(!nominal.length||alguno(nominal,grupo('en a al con para sobre que')))continue
  const de=nominal.findIndex(x=>x.k==='de')
  if(de>=0&&propio(nominal.slice(de+1))){
   persona=clave(nominal.slice(de+1))
   nominal=nominal.slice(0,de)
  }else if(alguno(nominal,formasPropias))persona='yo'
  const rasgos=limpio(nominal).filter(x=>!sinValor.has(x.k)&&x.k!=='uno')
  const elipsis=esColor(rasgos[0])||geometria.has(rasgos[0]?.k)||rasgos[0]?.k==='de'
  const nucleo=elipsis?clase:rasgos.shift()
  if(!nucleo)continue
  clase=nucleo
  const lista=[...rasgos,...limpio(desc)]
  const inicio=pos(lista,atributo)
  const palabras=lista.filter(x=>!['de','muy'].includes(x.k)&&!atributo.has(x.k))
  const color=unico(palabras.filter(esColor))
  const forma=unico(palabras.filter(x=>geometria.has(x.k)))
  const material=lista.find((x,i)=>i&&lista[i-1].k==='de'&&!atributo.has(x.k)&&!esColor(x)&&!nombre(x))
  const valor=inicio>=0&&lista[inicio].k===tipo?unico(palabras):{color,forma,material}[tipo]
  if(!valor&&!persona&&!palabras.length)continue
  const fs=elipsis&&grupoPrevio?[grupoPrevio.f,p.f]:[p.f]
  const ant=objetos.filter(o=>o.nucleo.raiz===nucleo.raiz&&(!persona||o.persona===persona))
  if(p.neg){
   if(unico(ant)&&valor&&ant[0].valor?.k===valor.k){ant[0].valor=null;ant[0].fs.push(...fs)}
   continue
  }
  if(unico(ant)&&(p.cambio||pintado)&&valor&&!p.previo){
   ant[0].palabras=palabras
   ant[0].valor=valor;ant[0].fs.push(...fs);continue
  }
  objetos.push({nucleo,persona,valor,palabras,fs})
 }
 const posibles=objetos.filter(o=>(!dueno||o.persona===dueno)&&filtro.every(x=>
  x.raiz===o.nucleo.raiz||o.palabras.some(y=>y.raiz===x.raiz)))
 const valores=unicos(posibles.map(o=>o.valor?.k))
 if(posibles.length&&unico(valores)&&(dueno||filtro.length)&&!filtro.some(t=>t.k===valores[0])){
  return c.dar(posibles.flatMap(o=>o.fs),'atributo ligado a su referente',posibles[0].valor.t)
 }
 if(unico(posibles)&&posibles[0].valor===null)return c.duda(posibles[0].fs,'¿Qué '+tipo+' tiene ahora «'+posibles[0].nucleo.t+'»?')
 const varios=posibles.length>1||indicios.length&&grupoPrevio&&objetos.length>1&&
  filtro.some(t=>t.k.length>=4&&grupoPrevio.x.raiz.startsWith(t.raiz))
 if(!varios)return null
 const datos=posibles.length?posibles:objetos
 const etiquetas=unicos(datos.map(o=>o.valor?.t).filter(Boolean))
 const opcion=etiquetas.length===2?', '+etiquetas.join(' o '):''
 const tema=unido(filtro)||datos[0].nucleo.t
 return c.duda([...datos.flatMap(o=>o.fs),...indicios],'¿Qué '+tipo+' corresponde a «'+tema+'»'+opcion+'?')
}

const destino=grupo('en a al dentro sobre bajo encima debajo')
const vLugar=new Set([...estado,...verboLocal,'tener','buscar','localizar'])
const escala=grupo('habitacion sala estancia cuarto recinto edificio lugar sitio')
const noLugar=grupo('ahi alli aqui alla fuera cerca lejos')
const sinLugar=new Set([...sinValor,...noLugar,'parte'])
const ignorar=new Set([...articulo,...marco,...grupo('se de del')])
function sintagma(xs){
 const a=xs.filter(x=>!ignorar.has(x.k))
 if(!a.length||a.length>4||alguno(a,sinLugar)||alguno(a,grupo('con a en sin por para que al'))||a.some(x=>x.n!==null))return
 return {k:clave(a),t:unido(a),art:xs.find(x=>x.k==='el'||clitico.has(x.k))?.k}
}
function ubicaciones(c,q){
 if(!hay(q,'donde')&&!alguno(q,escala)||!alguno(q,grupo('donde que cual')))return null
 const pv=predicado(q)
 if(!pv||!vLugar.has(pv.v))return null
 const nivel=q.slice(0,q.indexOf(pv.x)).find(x=>escala.has(x.k))
 const consulta=sintagma(pv.der)
 if(!consulta||q.some(x=>mental.has(x.k))||!nivel&&pv.iz.some(x=>!['donde','se','ahora','lo','la','los','las'].includes(x.k)))return null
 const contenedores=new Map()
 let foco,previa
 function actualizar(o,l,p,movimiento){
  if(!o)return
  const ant=contenedores.get(o.k)
  if(ant?.previo===false&&p.previo)return
  if(l?.k===o.k)return
  const fs=unicos([...(ant?.fs??[]),p.f])
  if(ant&&!p.cambio&&!movimiento&&!ant.previo&&ant.l?.k!==l?.k)l=null
  contenedores.set(o.k,{o:o.art?o:ant?.o??o,l,fs,previo:p.previo,exterior:p.exterior})
  foco={...o,ultima:previa}
 }
 for(const p of c.partes){
  const {xs,f}=p
  let {v,iz,der}=p
  if(!p.v&&previa?.f===f&&verboLocal.has(previa.v)&&pos(xs,destino)>0){
   v=previa.v;iz=[];der=xs
  }
  const anterior=previa
  previa=p
  const sin=pos(xs,grupo('sin'))
  if(p.neg&&(sin<0||alguno(xs.slice(0,sin),negacion))){
   if(estado.has(v)&&hay(xs,'no')){
    const o=sintagma(iz.filter(x=>x.k!=='no'))
    const l=sintagma(der.slice(pos(der,destino)+1))
    if(o&&l&&contenedores.get(o.k)?.l?.k===l.k)actualizar(o,null,p,true)
   }
   continue
  }
  if(!v)continue
  if(sin>=0){
   if(!hay(der,'sin'))continue
   der=der.slice(0,pos(der,grupo('sin')))
  }
  if(v==='haber'&&iz[0]?.k==='en'){
   const i=der.findIndex(x=>x.k==='con')
   const o=sintagma(der.slice(0,i<0?undefined:i))
   const l=sintagma(iz.slice(1))
   if(!o||!l)continue
   actualizar(o,l,{...p,exterior:true},false)
   if(i>0&&der.at(-1)?.k==='dentro')actualizar(sintagma(der.slice(i+1,-1)),o,p,false)
   continue
  }
  if(v==='contener'){
   actualizar(sintagma(der),sintagma(iz),p,false)
   continue
  }
  const mueve=verboLocal.has(v)||extraer.has(v)
  if(!mueve&&!estado.has(v)&&v!=='haber'&&v!=='tener')continue
  const i=pos(der,destino)
  const sale=extraer.has(v)||v==='llevar'&&hay(iz,'se')
  if(estado.has(v)&&alguno(der,sinLugar)){
   const o=sintagma(iz)
   if(o&&contenedores.has(o.k)&&!alguno(der,grupo('ahi aqui alli alla')))actualizar(o,null,p,true)
   continue
  }
  if(i<0&&!sale&&!mueve)continue
  let a=estado.has(v)?iz:der.slice(0,i<0?undefined:i)
  if(sale||mueve&&i>=0&&['a','al'].includes(der[i].k)){
   const j=pos(a,grupo('de del desde'))
   if(j>=0&&!nombre(a[j+1]))a=a.slice(0,j)
  }
  if(alguno(a,noLugar))continue
  let o=sintagma(a)
  const cl=iz.at(-1)
  if(!o&&!a.length&&clitico.has(cl?.k)){
   const art=cl.k==='lo'?'el':cl.k
   const opciones=[...contenedores.values()].filter(r=>!r.o.art||r.o.art===art)
   if(anterior?.f===f&&anterior===foco?.ultima&&(!foco.art||foco.art===art))o=foco
   else o=unico(opciones)?.o
   if(!o)for(const r of opciones)actualizar(r.o,null,p,true)
  }
  if(!o)continue
  const lugar=der.slice(i+1)
  const l=i<0||alguno(lugar,sinLugar)||lugar[0]?.n===1&&lugar[1]?.k==='de'?null:sintagma(lugar)
  if(!l&&!mueve)continue
  if(i>=0&&der[i].k==='a'&&nombre(lugar[0])&&v==='dejar')continue
  if(i<0&&!sale&&!contenedores.has(o.k))continue
  const exterior=i>=0&&(['a','al'].includes(der[i].k)||!articulo.has(lugar[0]?.k)&&nombre(lugar[0]))
  actualizar(o,l,{...p,exterior},mueve)
 }
 const ruta=[],fs=[]
 let actual=consulta
 const externo=nivel&&!['lugar','sitio'].includes(nivel.k)
 while(contenedores.has(actual.k)){
  if(ruta.includes(actual.k)||ruta.length>=12)return null
  ruta.push(actual.k)
  const r=contenedores.get(actual.k)
  fs.push(...r.fs)
  if(!r.l){
   const donde=externo?'En qué '+nivel.t:'Dónde'
   return c.duda(fs,'¿'+donde+' quedó '+(r.o.art?r.o.art+' ':'')+r.o.t+'?')
  }
  actual=r.l
  if(!externo||actual.k.split(' ')[0]===nivel.k)break
  if(!contenedores.has(actual.k)&&!r.exterior)return null
 }
 if(!ruta.length||ruta.includes(actual.k))return null
 return c.dar(fs,ruta.length===1?'ubicación vigente':'ubicación por contención',actual.t,ruta.length===1?.82:.74)
}

// Convenciones declaradas, separadas de las meras menciones de dos
// vocabularios. Un demostrativo necesita una marca observada en el relato.
const simbolico=grupo('simbolo señal icono signo figura marca dibujo emblema')
function simbolos(c,q){
 const i=q.findIndex(t=>signo.has(verbo(t)))
 if(i<1||!alguno(q,grupo('que cual')))return null
 const tema=unico(limpio(q.slice(i+1)))
 if(!tema)return null
 const pares=new Map(),menciones=[],convencionesDeUso=new Set()
 let foco,convencion=false,continuacion
 for(const p of c.partes){
  if(p.neg)continue
  const {xs,f,v,iz,der}=p
  const decl=signo.has(v)
  const uso=['usar','utilizar'].includes(v)
  const omite=!v&&continuacion===f
  const cuerpo=omite?xs:der??[]
  const j=cuerpo.findIndex(x=>x.k==='para')
  if(alguno(xs,simbolico)&&(hay(xs,'cada')||hay(xs,'para')))convencion=true
  if(xs.some(x=>x.raiz===tema.raiz)||alguno(xs,simbolico))menciones.push(f)
  if(dibujo.has(v)&&!decl){
   const k=pos(der,destino)
   const a=unico(limpio(der.slice(0,k<0?undefined:k)))
   foco=a?{a,f}:null
  }
  if(!decl&&(!(uso||omite)||j<1))continue
  const a=decl?limpio(iz).at(-1):unico(limpio(cuerpo.slice(0,j)))
  const b=unico(limpio(decl?der:cuerpo.slice(j+1)))
  if(!a||!b||a.n!==null||b.n!==null||a.raiz===b.raiz||b.v===b.k&&b.forma)continue
  if(decl&&limpio(iz).length>1&&iz[0]?.k!=='en')continue
  if(!decl){continuacion=f;convencionesDeUso.add(a.raiz)}
  registrar(pares,a.raiz,b.t,p)
 }
 const indirecto=simbolico.has(tema.k)&&alguno(q,grupo('este esa esta ese aquel aquella'))
 const buscado=indirecto?foco?.a.raiz:tema.raiz
 if(convencionesDeUso.has(buscado)&&!convencion&&(!indirecto||convencionesDeUso.size<2))return null
 const dato=pares.get(buscado)
 if(dato?.valor)return c.dar(indirecto?[...dato.fs,foco.f]:dato.fs,'correspondencia declarada',dato.valor,indirecto?.74:.82)
 if(!dato&&(!convencion||!c.partes.some(p=>!p.neg&&p.xs.some(t=>t.raiz===tema.raiz))))return null
 return c.duda(dato?.fs??menciones,'¿Qué significado asignaste a «'+tema.t+'»?')
}

// Una pareja cerrada de contenidos permite excluir el que consta en el
// otro recipiente. El orden de mención nunca identifica por sí solo un par.
const alterna=grupo('otra otro')
const diferente=grupo('diferente distinta distinto diferentes distintas distintos')
function contenidos(c,q){
 if(!hay(q,'que')||!alguno(q,grupo('hay contiene lleva guarda')))return null
 const i=q.findIndex(x=>['en','contiene','lleva','guarda'].includes(x.k))
 if(i<0)return null
 const pedido=limpio(q.slice(i+1))
 if(!pedido.length||pedido.length>2)return null
 let clase,grupoF,primero,pareja,exclusivo,enumera
 const limites=[],etiquetas=new Set()
 for(const p of c.partes){
  const {f,xs,der,iz,v}=p
  const j=xs.findIndex(x=>x.n===2)
  if(!p.neg&&j>=0&&xs[j+1]&&v==='haber'){
   if(grupoF)return null
   grupoF=f;clase=xs[j+1].raiz
  }
  if(!p.neg&&xs[0]?.k==='entre'&&limpio(xs.slice(1)).length===2){
   if(grupoF)return null
   grupoF=f;clase=limpio(xs.slice(1))[0].raiz
  }
  if(!grupoF)continue
  if(!p.neg&&hay(xs,'cada')&&alguno(xs,diferente)&&xs.some(x=>x.raiz===clase))exclusivo=f
  if(!p.neg&&exclusivo&&v==='ser'&&xs[0]?.k==='son')enumera={f,a:unico(limpio(der))}
  else if(!p.neg&&enumera?.f===f&&enumera.a&&unico(limpio(xs)))pareja={fs:[exclusivo,f],valores:[enumera.a,limpio(xs)[0]]}
  const anonimo=v==='contener'&&iz.length===1&&iz[0].n===1
  if(anonimo&&!p.neg){primero={a:unico(limpio(der)),f};continue}
  const otro=limpio(xs)
  if(primero?.a&&otro.length===2&&alterna.has(otro[0].k)&&!p.neg){
   pareja={fs:[primero.f,f],valores:[primero.a,otro[1]]};continue
  }
  if(f===grupoF)for(const x of xs)if(esColor(x))etiquetas.add(x.raiz)
  const hayEn=v==='haber'&&iz[0]?.k==='en'
  if(v!=='contener'&&!hayEn)continue
  const sitio=limpio(hayEn?iz.slice(1):iz).filter(x=>x.k!=='no')
  if(sitio.length===2&&sitio[0].raiz!==clase)continue
  const cual=unico(sitio.filter(t=>t.raiz!==clase))
  const contenido=unico(limpio(der))
  if(cual&&contenido)limites.push({cual,contenido,p})
 }
 if(!pareja||!clase||pedido.length===2&&pedido[0].raiz!==clase)return null
 const destino=pedido.at(-1)
 const {valores,fs}=pareja
 if(valores[0].raiz===valores[1].raiz||!etiquetas.has(destino.raiz)&&!limites.some(t=>t.cual.raiz===destino.raiz))return null
 const evidencia=[grupoF,...fs]
 const posibles=new Set(valores)
 for(const {cual,contenido,p} of limites){
  const dato=valores.find(t=>t.raiz===contenido.raiz)
  const igual=cual.raiz===destino.raiz
  if(!dato||!igual&&(!etiquetas.has(cual.raiz)||etiquetas.size!==2))continue
  evidencia.push(p.f)
  for(const t of posibles)if((t===dato)!==(igual!==p.neg))posibles.delete(t)
 }
 if(posibles.size===1)return c.dar(evidencia,'asignación por exclusión',unico([...posibles]).t,.74)
 return c.duda(evidencia,'¿Cuál de los contenidos corresponde a «'+unido(pedido)+'», '+valores.map(x=>x.t).join(' o ')+'?')
}

export function referentes72(filas,q,{leer,prueba}){
 if(!filas.length||filas.length>24||!q.length||q.length>48||alguno(q,vetos)||alguno(q,negacion)||
    alguno(q,grupo('cuanto cuanta cuantos cuantas antes previamente despues anterior cuando primero ultimo'))||
    !alguno(q,grupo('quien que cual como donde')))return null
 const fragmentos=leerPartes(filas,leer)
 if(!fragmentos?.length)return null
 const orden=fs=>unicos(fs).sort((a,b)=>a.i-b.i||a.j-b.j)
 const c={
  partes:fragmentos.map(p=>({...p,...predicado(p.xs)})),
  dar:(fs,m,v,conf=.82)=>prueba(orden(fs),m,v,conf),
  duda:(fs,t)=>resultado('ambiguo',null,t,orden(fs).map(f=>({turno:f.i,clausula:f.j,contenido:f.s,metodo:'referente sin determinar'})),0,t)
 }
 return parentesco(c,q)??personas(c,q)??asignaciones(c,q)??atributos(c,q)??ubicaciones(c,q)??simbolos(c,q)??contenidos(c,q)??null
}
