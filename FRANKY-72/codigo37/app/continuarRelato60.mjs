// Lectura acotada de los enunciados del hilo. No incorpora preguntas ni
// respuestas como premisas y no guarda una escena paralela en el perfil.
import {norm,limpio,analizarFrase56} from './lengua56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const unico=xs=>new Set(xs).size===1?xs[0]:null
const objeto=s=>norm(s).replace(/^(?:el|la|los|las|un|una|unos|unas|su|sus) /,'')
const oraciones=xs=>xs.flatMap(s=>s.split(/[.;!]+ */u)).map(s=>s.trim()).filter(Boolean)
const inicio=/^(?:en (?:mi|el|la|esta|este|nuestro|nuestra) (?:cuento|historia|relato|juego|ejemplo)|primero|después|despues|luego|entonces|al final|más tarde|por último)[, ]+/iu
const sinMarco=s=>s.replace(inicio,'').trim()
const firme=s=>!/[?¿]/u.test(s)&&!/\b(?:no|nunca|tal vez|quizas?|supongamos|si|imagina|imaginemos|podria|habria|puede que|parece que|dice que|cree que|en vez de)\b/u.test(norm(s))
const capital=s=>s[0].toUpperCase()+s.slice(1)

// La relación profesión–actividad solo identifica a quien fue nombrado en
// ese papel. Mantener varias candidaturas evita resolver homónimos por orden.
const oficios=new Map(Object.entries({
 piano:'pianista',guitarra:'guitarrista',violin:'violinista',bateria:'baterista',flauta:'flautista',
 trompeta:'trompetista',saxofon:'saxofonista',bajo:'bajista',arpa:'arpista',violonchelo:'violonchelista',
 tenis:'tenista',futbol:'futbolista',ajedrez:'ajedrecista',baloncesto:'baloncestista'
}))
function rol(n,xs){
 const m=n.match(/^quien (toca|interpreta|juega) (?:a |al |a la |el |la )?(\p{L}+)$/u)
 if(!m||!oficios.has(m[2]))return null
 if(['tenis','futbol','ajedrez','baloncesto'].includes(m[2])!==(m[1]==='juega'))return null
 const rol=oficios.get(m[2]),personas=[]
 for(const s of xs)for(const p of sinMarco(s).split(/,? y |, */u)){
  const a=p.match(/^(?:el|la|un|una) (\p{L}+) (?:se llama|es) (\p{L}+)$/iu)
  const b=p.match(/^(\p{L}+) es (?:el |la |un |una )?(\p{L}+)$/iu)
  if(a&&norm(a[1])===rol)personas.push(a[2])
  if(b&&norm(b[2])===rol)personas.push(b[1])
 }
 return unico(personas)?capital(personas[0])+'.':null
}

// Las etiquetas locales se flexionan con las reglas nominales del motor.
// En una traducción se conserva el numeral declarado y el complemento.
function lexico(n,xs){
 const singular=/\b(?:un[oa] sol[oa]|solo un[oa]|en singular|una sola cosa)\b/u.test(n)
 const plural=/\b(?:varios|varias|en plural|mas de un[oa])\b/u.test(n)
 if((singular||plural)&&/\b(?:como (?:lo |la |le |los |las |les )?(?:llamo|digo|pido|llamaria|diria)|que palabra)\b/u.test(n)){
  const nombres=[]
  for(const s of xs){
   const m=limpio(s).match(/^(?:a |al )?(?:los |las |la |el |mis |mi )?(\p{L}+)(?: de [\p{L} ]{1,40})? (?:les? )?(?:llamo|digo|decimos|llamamos) (\p{L}+)$/iu)
   if(!m)continue
   const a=sustantivo56(m[1]),b=sustantivo56(m[2])
   if(!a||!b||a.numero!==b.numero||b.numero==='ambiguo')continue
   nombres.push(singular?b.baseSingular:b.basePlural)
  }
  return unico(nombres)?'Con tu palabra, «'+nombres[0]+'».':null
 }
 const pregunta=n.match(/^que (\p{L}+) (\p{L}+) (?:(?:dicho|expresado|traducido) )?(?:en|con) (?:palabras (?:normales|comunes|corrientes)|espanol|castellano|lenguaje (?:normal|comun))$/u)
 if(!pregunta)return null
 const diccionario=new Map(),respuestas=[]
 for(const s of xs){
  const x=sinMarco(s),d=limpio(x).match(/^(?:una? |el |la )?(\p{L}+) (?:es|significa|quiere decir) (.+)$/iu)
  if(d){
   const alias=sustantivo56(d[1]),real=sustantivo56(d[2])
   if(!alias?.correcto||!real?.correcto||alias.numero!=='singular'||real.numero!=='singular')continue
   const k=norm(alias.lema)
   if(diccionario.has(k)&&diccionario.get(k).baseSingular!==real.baseSingular)return null
   diccionario.set(k,real)
   continue
  }
  if(!diccionario.size)continue
  const e=analizarFrase56(x)
  if(!e||e.error||e.neg||norm(e.actor)!==pregunta[2]||norm(e.forma)!==pregunta[1])continue
  const grupo=e.resto.split(/ (?:al|a la|en|hacia|para|desde|hasta) /iu)[0],o=sustantivo56(grupo)
  if(!o?.correcto||o.cantidad===null||o.lema!==o.baseSingular)continue
  const real=diccionario.get(norm(o.lema))
  if(!real)continue
  const valor=grupo.slice(0,grupo.lastIndexOf(' '))
  if(cantidad56(valor)!==o.cantidad)continue
  const numeral=/^una?$/iu.test(valor)?(real.genero==='f'?'una':'un'):valor
  respuestas.push(e.actor+' '+e.forma+' '+numeral+' '+(o.cantidad===1?real.baseSingular:real.basePlural)+'.')
 }
 return unico(respuestas)
}

function tiempo(n,xs){
 if(/^que (?:paso|ocurrio|sucedio|quedo|fue) (?:en (?:el )?medio|en segundo lugar|entre ambos)(?: de (?:esos|los) (?:tres |3 )?(?:hechos|eventos|sucesos))?$/u.test(n)){
  const medios=[]
  for(const s of xs){
   const m=s.match(/^(.+?) (antes|despu[eé]s) (?:de|del) .+? y (antes|despu[eé]s) (?:de|del) .+$/iu)
   if(m&&norm(m[2])!==norm(m[3]))medios.push(m[1]+'.')
  }
  return unico(medios)
 }
 const m=n.match(/^que (?:(?:fue|es|sera) lo que )?(?:ya )?(\p{L}+)(?: (\p{L}+))? (ayer|hoy|mañana|anoche|anteayer)$/u)
 if(!m)return null
 const opciones=[]
 for(const s of xs){
  const partes=s.replace(/^(?:en|durante) [^,]{1,55}, +/iu,'').split(/,? y |, */u)
  if(partes.length<2||partes.length>6)continue
  let previo=null
  const hechos=[]
  for(const x of partes){
   const e=analizarFrase56(x,previo)
   if(!e||e.error||e.neg||!e.marca||!e.resto||e.desconocido)break
   hechos.push(e)
   previo=e
  }
  if(hechos.length!==partes.length)continue
  for(const e of hechos)if(norm(e.forma)===m[1]&&(!m[2]||norm(e.actor)===m[2])&&norm(e.marca)===m[3])
   opciones.push(e.actor+' '+e.forma+' '+e.resto+' '+e.marca+'.')
 }
 return unico(opciones)
}

// La posesión de «la suya» corresponde a la persona que presta. Si se
// prestó una unidad sin distinguirla, ninguna ubicación resulta preferible.
function prestamo(n,xs){
 const m=n.match(/^de quien (?:era|es|fue) (?:la|el|las|los) (\p{L}+) que (?:le |les )?(?:prestaron|presto|dejaron) a (\p{L}+)$/u)
 if(m){
  const nombres=[]
  for(let i=1;i<xs.length;i++){
   const a=sinMarco(xs[i-1]).match(/^(\p{L}+) (?:perdi[oó]|rompi[oó]|olvid[oó]|extravi[oó]) (?:su|sus) (\p{L}+)$/iu)
   const b=sinMarco(xs[i]).match(/^(\p{L}+) le (?:prest[oó]|dej[oó]) (?:la suya|el suyo|las suyas|los suyos)(?: a (\p{L}+))?$/iu)
   const articulo=n.match(/\b(la|el|las|los) \p{L}+ que /u)?.[1]
   if(a&&b&&norm(a[1])===m[2]&&norm(a[2])===m[1]&&(!b[2]||norm(b[2])===m[2])&&norm(b[1])!==m[2]&&norm(b[0]).includes(' '+articulo+' suy'))nombres.push(b[1])
  }
  return unico(nombres)?'Era de '+nombres[0]+'.':null
 }
 const lugar=n.match(/^(?:de donde|de que lugar) (?:era|salio|venia) (?:el|la) que (presto|regalo|vendio|entrego|tomo|uso)$/u)
 if(!lugar||xs.length<2)return null
 const ultima=norm(xs.at(-1)).match(/\b(\p{L}+) un[oa] de l[oa]s dos$/u)
 if(!ultima||ultima[1]!==lugar[1])return null
 const par=norm(xs.at(-2)).match(/^(?:\p{L}+ )?(?:dejo|guardo|coloco|puso) una? \p{L}+ en (.+?) y otr[oa] en (.+)$/u)
 return par&&par[1]!==par[2]?'No se especifica cuál de '+(n.includes(' la que ')?'las':'los')+' dos. Me falta saber de qué lugar salió.':null
}

// Cada colocación reemplaza el contenedor inmediato del objeto, no el de
// su contenido. Una observación propia y un cambio oculto son datos distintos.
function lugares(n,xs){
 const creencia=n.match(/^(?:(?:volviendo|regresando|volvamos|regresemos|de vuelta) (?:al |a la |a lo del |a lo de la )([\p{L}-]+) )?donde (?:cree|piensa) ([\p{L}-]+) que (?:esta|quedo)(?: (?:el|la) ([\p{L}-]+))?$/u)
 const interior=n.match(/^(?:en que (?:lugar|sitio)|donde) (?:acabo|termino|quedo|esta) (?:el|la|un|una) ([\p{L}-]+) (?:al|tras|despues de) (?:mover|trasladar|pasar|cambiar de lugar|llevar) (?:la|el) ([\p{L}-]+)$/u)
 if(!creencia&&!interior)return null
 if(creencia&&creencia[1]&&creencia[3]&&creencia[1]!==creencia[3])return null
 const foco=interior?.[1]||creencia?.[1]||creencia?.[3],persona=creencia?.[2]
 if(!foco)return null
 const posiciones=new Map(),movidos=new Set(),ausentes=new Set()
 let vista=null,cambioOculto=false
 for(const s of xs){
  let actor=''
  for(const x of sinMarco(s).split(/,? y |, */u)){
   const sale=x.match(/^(\p{L}+) (?:se fue|sali[oó]|se march[oó]|se retir[oó]|se ausent[oó])(?: .*)?$/iu)
   if(sale){ausentes.add(norm(sale[1]));continue}
   const vuelve=x.match(/^(\p{L}+) (?:volvi[oó]|regres[oó]|entr[oó])(?: .*)?$/iu)
   if(vuelve){ausentes.delete(norm(vuelve[1]));continue}
   const oculto=/ (?:sin (?:avisarle|decirle|contarle|que lo viera|que se enterara)|a escondidas)(?: nada)?$/iu
   const m=x.replace(oculto,'').match(/^(?:(\p{L}+) )?(guard[oó]|puso|dej[oó]|coloc[oó]|meti[oó]|pas[oó]|traslad[oó]|movi[oó]|llev[oó]|cambi[oó]) (?:la|el|una?) ([\p{L}-]+)(?: (?:complet[oa]|enter[oa]))? (en|al|a|dentro de|dentro del|hasta|hacia) ((?:(?:el|la|una?) )?[\p{L}-]+(?: [\p{L}-]+)?)$/iu)
   if(!m){
    if((' '+norm(x)+' ').includes(' '+foco+' ')||persona&&/\b(?:aviso|dijo|conto|vio|observo|descubrio|entero)\b/u.test(norm(x)))return null
    continue
   }
   actor=m[1]||actor
   if(!actor)continue
   const origen=norm(m[3]),destino=(/^(?:al|dentro del)$/iu.test(m[4])?'el ':'')+m[5]
   const anterior=posiciones.get(origen)
   if(anterior&&anterior.clave!==objeto(destino))movidos.add(origen)
   posiciones.set(origen,{clave:objeto(destino),destino})
   if(creencia&&origen===foco){
    if(norm(actor)===persona){
     vista={actor,destino}
     cambioOculto=false
    }else if(vista&&ausentes.has(persona)&&oculto.test(x))cambioOculto=true
    else vista=null
   }
  }
 }
 if(creencia)return vista&&cambioOculto?capital(vista.actor)+' cree que está en '+vista.destino+'.':null
 const padre=posiciones.get(foco)
 if(!padre||padre.clave!==interior[2]||!movidos.has(padre.clave))return null
 const cadena=[],vistos=new Set([foco])
 let actual=padre
 while(actual){
  if(vistos.has(actual.clave))return null
  vistos.add(actual.clave)
  cadena.push(actual.destino)
  actual=posiciones.get(actual.clave)
 }
 return 'Está en '+cadena.join(', dentro de ').replace(/dentro de el /gu,'dentro del ')+'.'
}

// El dueño distingue los atributos de dos objetos homónimos. La corrección
// se aplica a una sola entrada, incluso si omite el nombre del objeto.
const tono=/^(?:roj[oa]|blanc[oa]|negr[oa]|dorad[oa]|marron|cafe|morad[oa]|violeta|lila|verde|rosa|rosad[oa]|azul|amarill[oa]|naranja|gris|beige|ocre|turquesa|purpura|celeste|platead[oa]|anaranjad[oa]|cian|magenta)(?: clar[oa]| oscur[oa])?$/u
function atributos(n,xs){
 const m=n.match(/^(?:de )?que color (?:es|tiene|tenia|era) (la|el) (?:(\p{L}+) )?de (\p{L}+)$/u)
 if(!m)return null
 const datos=new Map()
 let tipo=null,abreviada=false
 for(let s of xs){
  s=sinMarco(s).replace(/^perd[oó]n[, ]+/iu,'')
  for(const parte of s.split(/,? y |, */u)){
   const p=limpio(parte).match(/^(?:(corrijo|rectifico|cambio) )?(la|el) (?:(\p{L}+) )?de (\p{L}+) (?:es|era|tiene|es ahora|ahora es) (?:de color |color )?(\p{L}+(?: clar[oa]| oscur[oa])?)$/iu)
   if(!p||norm(p[2])!==m[1]||!tono.test(norm(p[5])))continue
   if(p[3])tipo=norm(p[3])
   else abreviada=true
   if(!tipo)continue
   const k=tipo+'/'+norm(p[4])
   if(datos.has(k)&&!p[1]&&norm(datos.get(k))!==norm(p[5]))return null
   datos.set(k,p[5])
  }
 }
 const valor=datos.get((m[2]||tipo)+'/'+m[3])
 return valor&&abreviada?capital(valor)+'.':null
}

function transferencias(n,xs){
 const m=n.match(/^cuant[oa]s (\p{L}+) (?:tiene|contiene|hay en) (?:ahora )?(?:el|la) ([\p{L}-]+(?: [\p{L}-]+)?)(?: ahora)?$/u)
 if(!m)return null
 const saldos=new Map(),unidad=sustantivo56(m[1])
 if(!unidad)return null
 // Un adjetivo abreviado identifica un recipiente solo cuando es único.
 const resolver=nombre=>saldos.has(nombre)?nombre:unico([...saldos.keys()].filter(k=>k.endsWith(' '+nombre)))
 let previa=null,cambios=0
 for(const s of xs){
  const t=norm(sinMarco(s))
  const inicio=t.match(/^en (?:la|el) ([\p{L}-]+(?: [\p{L}-]+)?) (?:hay|habia) (.+)$/u)
  if(inicio){
   const parte=inicio[2].split(' '),ultimo=parte.at(-1)
   let valor=cantidad56(inicio[2])
   if(valor===null){
    previa=sustantivo56(ultimo)?.lema
    valor=cantidad56(parte.slice(0,-1).join(' '))
   }
   if(valor===null||previa!==unidad.lema){previa=null;continue}
   if(saldos.has(inicio[1])||cambios)return null
   saldos.set(inicio[1],valor)
   continue
  }
  if(!saldos.size)continue
  const paso=t.match(/^(?:(?:yo|\p{L}+) )?(?:pase|paso|movi|movio|traslade|traslado|transferi|transfirio|lleve|llevo) (.+?) (?:de la|del|desde la|desde el) ([\p{L}-]+(?: [\p{L}-]+)?) (?:a la|al|hacia la|hacia el) ([\p{L}-]+(?: [\p{L}-]+)?)$/u)
  // Otro movimiento sin analizar podría invalidar ambos saldos.
  if(!paso)return null
  const origen=resolver(paso[2]),destino=resolver(paso[3])
  const cantidad=paso[1].split(' ')
  if(sustantivo56(cantidad.at(-1))?.lema===unidad.lema)cantidad.pop()
  const valor=cantidad56(cantidad.join(' '))
  if(valor===null||!origen||!destino||origen===destino||saldos.get(origen)<valor||!Number.isSafeInteger(saldos.get(destino)+valor))return null
  saldos.set(origen,saldos.get(origen)-valor)
  saldos.set(destino,saldos.get(destino)+valor)
  cambios++
 }
 const v=saldos.get(resolver(m[2]))
 return cambios&&v!==undefined?'Ahora hay '+v+' '+(v===1?unidad.baseSingular:unidad.basePlural)+'.':null
}

export function continuarRelato60(q,historia){
 if(typeof q!=='string'||q.length>420||!Array.isArray(historia)||!historia.length||q.startsWith('/')||sinRegistro45(q)||reservado24(q))return null
 const n=norm(q).replace(/^(?:y |ahora |entonces |oye |dime |por cierto )+/u,'')
  .replace(/^(?:regresemos|volvamos|volviendo|regresando|retomemos|retomando) (?:al |el |la |a la |a mi |mi )?(?:cuento|historia|relato) /u,'')
 if(!/^(?:que |de |en |quien |como |cuando |donde |cuant[oa]s |volviendo |regresando |volvamos |regresemos |si quiero )/u.test(n))return null
 const previas=historia.slice(-8)
 if(previas.some(s=>typeof s!=='string'||s.length>700||s.startsWith('/')||reservado24(s)||sinRegistro45(s)))return null
 const textos=previas.filter(firme)
 if(!textos.length)return null
 // Se une la corrección con el valor de la oración siguiente solo cuando
 // la segunda empieza por un predicado sin sujeto.
 const xs=oraciones(textos.map(s=>s.replace(/\b((?:corrijo|rectifico) (?:la|el) (?:\p{L}+ )?de \p{L}+)[.:] +(?=es )/iu,'$1 ')))
 return rol(n,xs)??lexico(n,xs)??tiempo(n,xs)??prestamo(n,xs)??lugares(n,xs)??atributos(n,xs)??transferencias(n,xs)
}
