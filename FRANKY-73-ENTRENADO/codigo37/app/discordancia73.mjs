// Contraste de fuentes en la ventana actual. El marco se identifica antes
// de mirar el valor. Dos palabras distintas no bastan para oponer dos hechos.
import {normal59,raiz59} from './indice59.mjs'
import {grupo,esColor,opuesto} from './semlexico72.mjs'
import {clave,texto,informes,emitir} from './creenciasBase73.mjs'
import {cantidad56} from './numero56.mjs'

const articulos=grupo('el la los las un una')
const nexos=grupo('de del al a por para en con que quien como donde cuando cual cuantos cuantas cuanto cuanta es son era fue esta estaba estara tiene hay su se solo unica unico sola ese esa este mismo misma tiempo momento instante ahora hoy mañana ayer pasado')
const tiempo=grupo('ayer hoy mañana anoche antes despues luego inicialmente finalmente ahora actualmente lunes martes miercoles jueves viernes sabado domingo amanecer anochecer mediodia madrugada noche tarde')
const franjas=[grupo('lunes martes miercoles jueves viernes sabado domingo'),grupo('amanecer anochecer mediodia'),grupo('ayer hoy mañana')]
const asignar=grupo('asigna atribuye adjudica otorga vincula asocia destina asigno atribuyo adjudico')
const registrar=new Set([...informes,...asignar,...grupo('marca anota arroja mide calcula contabiliza estima fija situa ubica localiza da apunta consigna señala describe establece reporta especifica enumera certifica recoge detalla cita indica')])
const relacion=grupo('es era sera fue esta estaba estara mide pesa cuesta vale tiene lleva recibe hay habia queda llama')
const escalar=grupo('peso altura longitud ancho anchura distancia masa temperatura volumen precio coste costo edad fecha hora numero cantidad total duracion velocidad capacidad saldo profundidad valor medida tension presion')
const propiedad=grupo('nombre apellido clave codigo capital contraseña identificador matricula color fecha hora direccion ubicacion lugar destino')
const documentos=grupo('acta anexo registro expediente carta lista ficha libreta parte censo fuente informe mensaje nota diario apunte cartel testimonio libro plano mapa archivo')
const unidades=new Map(Object.entries({
 temperatura:'c f k celsius fahrenheit kelvin',longitud:'mm cm dm m km milimetro centimetro metro kilometro',
 masa:'mg g kg gramo kilogramo miligramo',volumen:'ml litro mililitro',duracion:'minuto segundo hora'
}).flatMap(([k,us])=>us.split(' ').map(u=>[u,k])))
const cambiar=/\b(?:corrij\w*|corrig\w*|correccion|rectific\w*|equivoque|retiro|retira\w*|anula\w*|sustituye|descart\w*|error|perdon|reemplaza|invalid\w*|actualiza\w*|cambio|cambia|sino|luego|despues|antes|en realidad|mejor dicho|en momentos distintos|en distintos momentos)\b/
const dudas=/(?:^| )(?:si|o|probablemente|tal vez|quiza|quizas|cree|duda|parece|podria|puede|supone|casi|aproximadamente|entre|unos|unas|mas|menos|hasta|al menos|alrededor|algun|alguna|distinto|diferente)(?: |$)/
const preferencia=/\b(?:prioridad|prevalece|prefiere|preferencia|manda|mas fiable|mas valido|mas autoridad|vence|superior)\b/
const paridad=/\b(?:igual(?:es|mente)?(?: de)? (?:autoridad|valor|rango|fiables?|valid[ao]s?|peso|confianza|credibilidad)|mism[oa] (?:autoridad|rango|valor|peso|confianza|credibilidad|prioridad|fiabilidad))\b/
const coetaneo=/\b(?:simultane\w*|mism[oa] (?:instante|momento|tiempo|hora|fecha|dia)|a la vez)\b/
const tomar=s=>(s.normalize('NFC').match(/[+-]?\d+(?:[,:.]\d+)?|[\p{L}\d]+(?:[-_][\p{L}\d]+)*|[:=]/gu)??[])
 .map(t=>({t,k:/^[+:=\d-]/u.test(t)?t.replace(',','.'):normal59(t)}))
const sinDet=xs=>articulos.has(xs[0]?.k)?xs.slice(1):xs
const utiles=xs=>xs.filter(t=>!articulos.has(t.k)&&!nexos.has(t.k)).map(t=>raiz59(t.k))
const hay=(xs,g)=>xs.some(t=>g.has(t.k))
const contiene=(xs,ys)=>ys.every(y=>xs.includes(y))
const coincide=(xs,ys)=>ys.some(y=>xs.includes(y))
const corte=(xs,g)=>xs.findIndex(t=>g.has(t.k))
const id=xs=>clave(sinDet(xs))
const palabra=(s,t)=>s.split(' ').includes(t)
const sinTiempo=xs=>xs.filter(t=>!tiempo.has(t.k))
const plural=/^(?:(?:los|las) )?(?:dos|ambos|ambas|2) [\p{L}]+/u
function unicidad(fs){
 const unicos=new Map()
 for(const f of fs){
  for(const m of f.k.matchAll(/\b(?:un[ao]? (?:sol[ao]|unic[ao])|sol[oa] (?:\p{L}+ )?un[ao]?|unic[ao]) ([\p{L}\d]+)/gu)){
   if(!nexos.has(m[1])&&m[1]!=='vez')unicos.set(m[1],f)
  }
 }
 return unicos
}

// Con una jerarquía condicional se exige probar que las dos fuentes
// pertenecen al mismo estrato, incluso si existe una regla de igualdad.
function igualdad(fs){
 const p=fs.filter(f=>preferencia.test(f.k))
 if(!p.length)return []
 if(p.length!==1)return null
 const regla=p[0].k.match(/^(?:el|la) (\p{L}+) con (\p{L}+) tiene prioridad sobre (?:cualquier|el|la|un|una) \1 sin \2$/u)
 if(!regla)return null
 const [,tipo,rasgo]=regla
 const dos=fs.filter(f=>plural.test(f.k)&&raiz59(f.k.match(plural)[0].split(' ').at(-1))===tipo)
 const a=dos.find(f=>f.k.includes(' con '+rasgo+' ')&&paridad.test(f.k))
 const b=dos.find(f=>f.k.endsWith(' tienen '+rasgo))
 return a&&b?[...p,a,b]:null
}

// Identificar origen y carga informativa aun sin un verbo de habla.
function informe(xs){
 const seg=xs.findIndex(t=>t.k==='segun')
 const c=xs.findIndex(t=>t.k===':'||t.k==='=')
 let origen,cuerpo,accion=''
 if(seg>0){
  origen=xs.slice(seg+1);cuerpo=xs.slice(0,seg)
 }else if(c>0){
  origen=xs.slice(+(seg===0),c);cuerpo=xs.slice(c+1)
 }else{
  const k=corte(xs,registrar)
  if(k<1)return null
  origen=xs.slice(0,k);accion=xs[k].k
  cuerpo=xs.slice(k+1+Number(xs[k+1]?.k==='que'))
 }
 if(accion==='mide'&&!origen.some(t=>['regla','sensor','medidor','aparato','testigo','sonda','instrumento'].includes(t.k)))return null
 if(!origen.length||origen.length>9||!cuerpo.length||origen.some(t=>['no','si','cada','cuando','todos','todas'].includes(t.k)))return null
 return {origen,cuerpo,accion}
}
function informesDe(f){
 const xs=f.xs
 if(dudas.test(f.k)||/\b(?:cuando|salvo|excepto|cada|todos|todas)\b/.test(f.k))return []
 for(let j=1;j<xs.length-1;j++)if(['y','pero','mientras'].includes(xs[j].k)){
  const a=informe(xs.slice(0,j)),b=informe(xs.slice(j+1))
  if(a&&b)return [a,b]
 }
 if(hay(xs,grupo('y pero mientras')))return []
 const a=informe(xs)
 return a?[a]:[]
}
function numero(t){
 if(!t)return null
 if(/^[+-]?\d+(?:\.\d+)?$/.test(t.k))return Number(t.k)
 return cantidad56(t.k)
}
function asignacion(xs,ctx){
 const i=xs.findIndex(t=>t.k==='a'||t.k==='al')
 if(i>0)return [xs.slice(0,i),xs.slice(i+1)]
 if(i===0){
  const j=xs.findIndex((t,k)=>k>2&&articulos.has(t.k)&&ctx.unicos.has(xs[k+1]?.k))
  if(j>0)return [xs.slice(1,j),xs.slice(j+1)]
 }
 return []
}

function observar(r,f,ctx){
 const {origen,cuerpo,accion}=r
 const {q,qs,unicos}=ctx
 const fuente=id(sinTiempo(origen))
 if(!fuente||origen.some(t=>!articulos.has(t.k)&&q.includes(t.k)&&!tiempo.has(t.k)))return null
 const fecha=clave([...origen,...cuerpo].filter(t=>tiempo.has(t.k)))
 if(ctx.fecha!==fecha)return null
 const neg=cuerpo.some(t=>t.k==='no')
 const xs=sinTiempo(cuerpo).filter(t=>t.k!=='no')
 let marco,valor,campo,modo='',rel=''
 const j=xs.findIndex(t=>relacion.has(t.k)||t.k===':'||t.k==='=')
 if(asignar.has(accion)){
  ;[marco,valor]=asignacion(xs,ctx)
  const campos=q.filter(k=>unicos.has(k))
  if(!marco||campos.length!==1)return null
  campo=campos[0];rel=accion
  if(!coincide(utiles(marco),utiles(unicos.get(campo).xs)))return null
 }else if(j>=0){
  marco=xs.slice(0,j);valor=xs.slice(j+1);rel=xs[j].k
  if(['en','de'].includes(valor[0]?.k))valor=valor.slice(1)
 }else{
  const n=xs.findIndex(t=>numero(t)!==null&&!articulos.has(t.k))
  if(n>=0){marco=xs.slice(0,n);valor=xs.slice(n)}
  else{
   const k=xs.findLastIndex(t=>q.includes(t.k))
   if(k<0||k===xs.length-1)return null
   marco=xs.slice(0,k+1);valor=xs.slice(k+1)
  }
 }
 if(!valor?.length||valor.length>6)return null
 let n=numero(valor[0])
 if(n!==null&&valor.length>1&&numero(valor[1])!==null)return null
 if(n!==null&&valor.length===1&&hay(marco,propiedad)&&!hay(marco,escalar))n=null
 if(n!==null){
  modo='cantidad'
  const dimension=unidades.get(raiz59(valor[1]?.k??''))
  if(dimension&&q.includes(dimension))campo=dimension
  marco=[...marco,...valor.slice(1)]
  valor=valor.slice(0,1)
 }else{
  valor=sinDet(valor)
  if(!campo&&['tiene','lleva','recibe'].includes(rel)&&q.includes(valor[0]?.k)){
   marco=[...marco,valor[0]];valor=valor.slice(1)
  }
  if(valor.length===1&&esColor({...valor[0],raiz:valor[0].k}))campo??='color'
  if(['esta','estaba','queda'].includes(rel)&&qs.some(x=>x.k==='donde'))campo??='ubicacion'
  if(rel==='llama')campo??='nombre'
 }
 if(!valor.length||valor.length>4)return null
 const claves=utiles(marco)
 campo??=claves.find(k=>unicos.has(k)||escalar.has(k)||propiedad.has(k))
 const directas=[...claves,rel,campo]
 if(!q.length||!contiene(directas,q)||!coincide(claves,q)&&!campo)return null
 if(accion==='estima'||!marco.length&&!campo||q.length===1&&q.includes(campo)&&modo==='cantidad'&&claves.length>1&&!claves.includes(campo))return null
 if(modo==='cantidad'&&!coincide(claves,q)&&!q.includes(campo))return null
 const simple=valor.length===1
 const fijo=unicos.has(campo)||!!campo&&campo!=='ubicacion'&&campo!=='lugar'||
   modo==='cantidad'
 const vacio=/\b(?:desconocid[oa]|faltante|indeterminad[oa]|sin datos|sin especificar)\b/.test(clave(valor))
 const llave=[id(marco),rel,campo,modo,fecha].join('|')
 return {f,fuente,llave,valor:texto(valor),id:n===null?clave(valor):String(n),neg,vacio,fijo,simple,campo}
}

function salida(estado,fs,valor=null,metodo='concordancia entre fuentes'){
 const p=estado==='contradiccion'?'¿Qué fuente debe prevalecer?':estado==='desconocido'?'¿Qué valor consta en la fuente?':''
 const frase=estado==='contradiccion'?'Hay versiones incompatibles. '+p:valor!==null?valor+'.':'Falta información. '+p
 return emitir(estado,valor,frase,fs.map(f=>({f})),metodo,true,p)
}
function directo(ctx){
 const datos=[]
 for(const f of ctx.fs)for(const r of informesDe(f)){
  const d=observar(r,f,ctx)
  if(d)datos.push(d)
 }
 if(datos.length<2||new Set(datos.map(d=>d.llave)).size!==1||new Set(datos.map(d=>d.fuente)).size<2)return null
 const afirmados=datos.filter(d=>!d.neg&&!d.vacio)
 const a=afirmados[0]
 const ev=datos.map(d=>d.f)
 const apoyo=ctx.unicos.get(datos[0].campo)
 if(apoyo)ev.push(apoyo)
 if(!a)return datos.every(d=>d.vacio)?salida('desconocido',ev,null,'campo sin valor'):null
 if(datos.some(d=>d.neg&&afirmados.some(b=>b.id===d.id)))return salida('contradiccion',ev,null,'afirmación y negación del mismo dato')
 if(afirmados.length<2||datos.some(d=>d.vacio))return null
 if(afirmados.every(d=>d.id===a.id))return salida('hipotesis',ev,a.valor)
 if(afirmados.every(d=>d.simple&&d.fijo)||afirmados.some(d=>opuesto(d.id)===a.id)){
  return salida('contradiccion',ev,null,'valores incompatibles de un mismo atributo')
 }
 return null
}

// Enunciados en paralelo con argumento o verbo elidido. Se conserva la
// dependencia de la pregunta. Una disputa ajena al dato pedido no decide.
function desenlaces(f,separador=' y '){
 const xs=f.k.split(separador)
 return xs.length===2&&xs[0].split(' ').at(-1)!==xs[1].split(' ').at(-1)
}
function paralelas(ctx,f,atributo){
 const {fs,q,unicos}=ctx
 const k=f.k
 const partes=k.split(/ (?:y|pero) /)
 const b=partes.at(-1),a=partes.slice(0,-1).join(' y ')
 if(!a||!b||dudas.test(k))return null
 const reglas=fs.filter(g=>g!==f&&g!==unicos.get(atributo))
 // Dos atribuciones pospuestas comparten predicado y sujeto. La proyección
 // de un ciclo requiere que la transición sea una permutación.
 const segun=/^(?:(.*) )?(\p{L}+) segun (.+)$/u
 const x=a.match(segun),y=b.match(segun)
 if(x&&y&&x[1]&&!y[1]&&x[2]!==y[2]&&x[3]!==y[3]&&paridad.test(k)){
  if(!contiene(utiles(tomar(x[1])),q))return null
  if(!ctx.fecha||x[1].includes(ctx.fecha))return []
  for(const g of reglas){
   const enlaces=[...g.k.matchAll(/\bde (\p{L}+) a (\p{L}+)/gu)]
   const izq=new Set(enlaces.map(m=>m[1])),der=new Set(enlaces.map(m=>m[2]))
   if(palabra(g.k,atributo)&&izq.has(x[2])&&izq.has(y[2])&&enlaces.length===izq.size&&izq.size===der.size&&contiene([...der],[...izq]))return [g]
  }
 }
 // Varias fuentes describen un único suceso. Verificar que las dos
 // circunstancias se excluyen y que ambas aparecen en la regla pertinente.
 if(plural.test(k)&&(paridad.test(k)||coetaneo.test(k))){
  const anclas=q.filter(t=>t!==atributo)
  const apoyo=reglas.filter(g=>coincide(utiles(g.xs),anclas))
  if(!anclas.length)return null
  const regla=reglas.find(g=>palabra(g.k,atributo)&&/\b(?:excepto|salvo|si|cuando)\b/.test(g.k))
  const polaridad=k.match(/\b(con|sin) (\p{L}+) y (con|sin) \2\b/u)
  if(polaridad&&polaridad[1]!==polaridad[3]&&coetaneo.test(k)&&regla&&palabra(regla.k,polaridad[2])){
   const sujetos=reglas.filter(g=>g.k.includes(' es ')&&coincide(utiles(g.xs),utiles(regla.xs)))
   const sujeto=sujetos.length===1&&apoyo.includes(sujetos[0])?sujetos[0]:null
   if(sujeto&&desenlaces(regla,/ (?:salvo|excepto|si|cuando) /)&&contiene([...utiles(sujeto.xs),...utiles(regla.xs),...utiles(unicos.get(atributo).xs)],q))return [sujeto,regla]
  }
  const v=a.split(' ').at(-1),w=b.replace(/ respectivamente$/,'').split(' ').at(-1)
  if(v===w||!coetaneo.test(k)&&!k.includes(' respectivamente'))return null
  if(coetaneo.test(k)&&contiene(utiles(f.xs),anclas)){
   // Una misma función, dos condiciones observadas y dos salidas distintas.
   const ramas=t=>reglas.find(g=>g.k.startsWith('cuando ')&&palabra(g.k,t)&&g.k.includes(' '+atributo+' es '))
   const r=ramas(v),s=ramas(w)
   if(r&&s&&r!==s&&r.xs.at(-1).k!==s.xs.at(-1).k)return [r,s]
  }
  if(franjas.some(z=>z.has(v)&&z.has(w))&&/\bmism[oa] /.test(k)){
   const evento=apoyo.find(g=>g.k.includes('una sola vez')&&coincide(utiles(g.xs),anclas))
   const tiempos=reglas.find(g=>palabra(g.k,v)&&palabra(g.k,w))
   const efecto=reglas.find(g=>palabra(g.k,atributo)&&coincide(utiles(g.xs),anclas))
   if(evento&&tiempos&&efecto&&desenlaces(efecto)&&contiene([...utiles(evento.xs),...utiles(efecto.xs)],q))return [evento,tiempos,efecto]
  }
 }
 // Dos asignaciones con elipsis de predicado y de objeto. El dominio
 // tiene que figurar en la pregunta junto a la propiedad funcional.
 const p=informe(tomar(a)),resto=sinDet(tomar(b))
 if(!p||!asignar.has(p.accion)||!ctx.igual.length)return null
 const [sujeto,valor]=asignacion(p.cuerpo,ctx)
 if(!sujeto||valor.length!==2||valor[0].k!==atributo||!contiene(q,utiles(sujeto)))return null
 const origen=sinDet(p.origen)
 if(origen.length!==2||resto.length!==4||origen[0].k!==resto[0].k||origen[1].k===resto[1].k||
    !articulos.has(resto[2].k)||valor[1].k===resto[3].k)return null
 const puente=reglas.find(g=>palabra(g.k,atributo)&&palabra(g.k,valor[1].k)&&palabra(g.k,resto[3].k))
 if(!puente||!palabra(ctx.igual[0].k,origen[0].k))return null
 const efecto=reglas.find(g=>g!==puente&&coincide(utiles(g.xs),utiles(puente.xs))&&coincide(utiles(g.xs),q))
 return efecto&&desenlaces(puente)&&desenlaces(efecto)?[puente,efecto,...ctx.igual]:null
}

export function discordancia73(pregunta,filas){
 if(!filas?.length||filas.length>24||!pregunta||pregunta.length>512||filas.some(f=>!f.s||f.s.length>1000))return null
 const qs=tomar(pregunta),q=utiles(qs)
 if(!q.length||!hay(qs,grupo('que cual quien donde cuanto cuantos cuantas'))||
   hay(qs,grupo('segun si no quienquiera dice cree piensa dijo antes despues')))return null
 const fs=filas.flatMap(f=>f.s.split(';').map(s=>{
  let plano=s.trim().replace(/^(seg[uú]n [^,]+),/iu,'$1:')
  if(/^en (?:el|la) /i.test(plano)&&plano.includes(',')&&documentos.has(tomar(plano)[2]?.k))plano=plano.replace(',',':')
  const xs=tomar(plano)
  return {...f,xs,k:clave(xs)}
 }))
 if(fs.length>32||fs.some(f=>cambiar.test(f.k)||f.xs.length>84))return null
 const igual=igualdad(fs)
 if(!igual)return null
 const unicos=unicidad(fs)
 const ctx={q,qs,fs,unicos,igual,fecha:clave(qs.filter(t=>tiempo.has(t.k)))}
 const r=directo(ctx)
 if(r)return r
 for(const atributo of q.filter(t=>unicos.has(t)))for(const f of fs){
  const apoyo=paralelas(ctx,f,atributo)
  if(apoyo)return salida('contradiccion',[unicos.get(atributo),f,...apoyo],null,'versiones incompatibles de una premisa')
 }
 return null
}
