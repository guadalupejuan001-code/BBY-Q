// El vocabulario se reconstruye al leer. No se copia ninguna voz al perfil ni
// se conservan aquí términos anteriores que podrían haberse corregido o borrado.
import {limpio,norm} from './lengua56.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const articulo=/^(?:el|la|los|las|un|una|unos|unas) /u
const sinArticulo=s=>s.trim().toLowerCase().replace(articulo,'')
const palabra=/^[\p{L}][\p{L}-]{1,39}$/u
const nombreContexto=String.raw`(?:cuento|historia|mundo|juego|idioma|proyecto|escuela|grupo|taller|sistema|casa|familia|equipo|clase|universo|pueblo|barrio|libro|empresa|laboratorio|comunidad|oficina|tienda|cuadrilla|libreta|cuaderno|dialecto|vocabulario|lengua)`
const entorno=String.raw`en (?:(?:mi|nuestro|nuestra|ese|esa|este|esta|el|la|tu) )?`+nombreContexto
const marco=new RegExp('^(?:para m[ií]|'+entorno+') ','u')
const alFinal=new RegExp(' (?:segun lo que te (?:conte|dije)|ahora|hoy|actualmente|para mi|segun yo|otra vez|de nuevo|'+entorno+')$','u')
const duda=duda=>[{duda}]
const conflicto=()=>duda('Hay varias definiciones posibles. ¿Qué palabra o rasgo quieres precisar?')
const fuente=d=>'«'+d.tema+'» significa «'+d.v+'»'
const sinCantidad=s=>!/\d/u.test(s)&&!s.split(' ').some(t=>!/^(?:un|una)$/u.test(t)&&cantidad56(t)!==null)
const apta=d=>d&&typeof d.tema==='string'&&typeof d.v==='string'&&!reservado24(d.tema+' '+d.v)&&!sinRegistro45(d.v)

// Se comprueban ambas direcciones de la flexión. Si dos palabras diferentes
// comparten el mismo plural, el artículo no basta para decidir entre ellas.
function formas(s){
 const base=norm(sinArticulo(s)),f=sustantivo56(s)
 const variantes=new Set([base])
 if(f){variantes.add(norm(f.baseSingular));variantes.add(norm(f.basePlural))}
 return variantes
}
function coincide(campo,buscado){
 const texto=norm(sinArticulo(buscado))
 // No reducir el plural consultado antes de contrastar el de cada palabra.
 return formas(campo).has(texto)
}
const cabeza=s=>norm(sustantivo56(s)?.lema??sinArticulo(s).split(' ')[0])
function marca(s){
 const t=sinArticulo(s)
 const f=sustantivo56(t)
 return f?.numero==='plural'?f.baseSingular:t
}
// Dos expresiones de finalidad son comparables cuando conservan el infinitivo
// y todos los complementos. «Banco de metal» no significa «banco para metal».
const finalidad=v=>norm(sinArticulo(v)).replace(/ (?:para|de) (?=\p{L}{2,}(?:ar|er|ir)(?: |$))/u,' para ')
const igualDescripcion=(a,b)=>coincide(a,b)||finalidad(a)===finalidad(b)
function descripcion(v){
 if(sustantivo56(v))return true
 if(/^[\p{L}]{2,}(?:ar|er|ir)(?: [\p{L}-]+){0,6}$/u.test(v))return true
 const m=v.match(/^(.+?) (?:con|sin|para|que (?:puede|pueden|sirve para|sirven para)) (.+)$/u)
 return !!m&&!!sustantivo56(m[1])&&!!sustantivo56(m[2])
}
function renombre(raw){
 if(typeof raw!=='string'||/[?¿]/u.test(raw)||excluir.test(norm(raw)))return null
 const r=limpio(raw).toLowerCase().match(/^(?:(?:he decidido|decid[ií]|voy a) cambiar|cambio|cambi[eé]) el nombre (?:de|del) (.+?) (?:ahora |desde ahora |a partir de ahora )?se llama ([\p{L}-]+)$/u)
 return r?{v:r[1],s:r[2]}:null
}
function vigente(candidatos,enunciados){
 for(const q of enunciados.slice(-12).reverse()){
  const cambio=renombre(q)
  if(!cambio||!igualDescripcion(candidatos[0].v,cambio.v))continue
  const nombres=candidatos.filter(d=>norm(d.tema)===norm(cambio.s))
  return nombres.length===1?nombres[0]:null
 }
 return null
}
function leer(raw,definiciones,enunciados){

 let t=norm(raw).replace(/^(?:(?:oye|pues|por cierto|ahora|y|entonces|a ver|dime|otra vez|de nuevo|por favor|segun lo que te (?:conte|dije)|volviendo al tema|te acuerdas de|recuerdas|me recuerdas|me puedes recordar|puedes recordarme|sabes|me puedes decir|puedes decirme) )+/u,'')
 t=t.replace(marco,'').replace(alFinal,'').replace(alFinal,'')
 t=t.replace(/^(como se llam(?:a|an)) (?:ahora|actualmente) /u,'$1 ')
  .replace(/^como (?:diria|digo|diriamos|decimos) (?:con|en) (?:mi|nuestro|el) (?:vocabulario|idioma|lenguaje|diccionario) (?:eso de |lo de )?/u,'como llamamos a ')
  .replace(/^que (?:tipo|clase) de \p{L}+ (?:es|era|son|eran) /u,'que es ')
 t=t.replace(/^que (?:te dije|me dijiste|te conte|me contaste) que /,'que ')
 const directa=t.match(/^(?:que (?:es|son|era|eran|significa|significan|significaba|significaban|quiere decir|quieren decir|queria decir|querian decir|entiendes por|te dije de)|cual es el significado de|a que me (?:refiero|referia) con|como (?:defini|definimos|describi)|para mi que es) (.+)$/u)
 const inversa=t.match(/^(?:como (?:se llam(?:a|an|aba|aban)|(?:le |les )?(?:llamo|llamamos|llamaba|llamabamos|digo|decimos|decia|deciamos)(?: a)?|bautizamos(?: a)?)|(?:que|cual) (?:palabra|nombre|termino) (?:uso|usamos|usaba|inventamos|invente|utilizo|empleo) para|que nombre (?:le |les )?(?:di|dimos|pusimos|puse) a|cual es el nombre de) (.+)$/u)
 if(!directa&&!inversa)return []
 const pedido=(directa??inversa)[1].replace(/^(?:la palabra|el termino) /u,'')
 if(!pedido||!sinCantidad(pedido)||/\b(?:antes|originalmente|inicialmente|primero|al principio|verdad|significa|quien)\b/u.test(pedido))return []
 const campo=directa?'tema':'v'
 let candidatos=definiciones.filter(d=>directa?coincide(d[campo],pedido):igualDescripcion(d.v,pedido))
 let actual
 if(candidatos.length>1){
  actual=inversa&&vigente(candidatos,enunciados)
  if(!actual)return conflicto()
  candidatos=[actual]
 }
 if(!candidatos.length){
  if(inversa&&palabra.test(sinArticulo(pedido))&&definiciones.filter(d=>cabeza(d.v)===cabeza(pedido)).length>1)return conflicto()
  return []
 }
 const d=candidatos[0],s=d.tema
 if(/^(?:tiene|lleva|contiene|equivale a|necesita|usa) /u.test(norm(d.v)))return []
 const plural=sustantivo56(pedido)?.numero==='plural'
 const nombre=plural?sustantivo56(s)?.basePlural??s:s
 const cadena=[d]
 while(directa&&palabra.test(sinArticulo(cadena.at(-1).v))){
  const siguientes=definiciones.filter(x=>coincide(x.tema,cadena.at(-1).v))
  if(!siguientes.length)break
  if(siguientes.length>1||cadena.includes(siguientes[0])||cadena.length>=6)return conflicto()
  if(/^(?:tiene|equivale a|contiene) /u.test(norm(siguientes[0].v)))break
  cadena.push(siguientes[0])
 }
 const respuesta=directa?'Para ti, '+cadena.map(fuente).join('. ')+'.':(actual?'Ahora le llamas «':plural?'Les llamas «':'Le llamas «')+nombre+'».'

 return [{tipo:'vocabulario',tema:s,clave:norm(directa?cadena.at(-1).v:nombre),respuesta,verificado:true,
    fuentes:cadena.map(fuente),criterios:[directa?'término conocido':'descripción completa',actual?'renombrado explícito':cadena.length>1?'definiciones enlazadas':'coincidencia única']}]
}

const guardar=/^(?:recuerda|guarda|aprende|anota|memoriza) que /u
const correccion=/^(?:(?:mejor |ahora )?(?:cambio de idea|cambi[eé] de idea|cambio de opini[oó]n|me equivoqu[eé]|corrijo|correcci[oó]n|rectifico|quise decir|en realidad|mejor dicho|a partir de ahora|desde ahora|ahora|perd[oó]na?|lo dije al rev[eé]s|me confund[ií]) )+/u
const excluir=/\b(?:si|tal vez|quizas?|supongamos|imagina|imaginate|ojala|creo|parece|supongo|podria|hubiera|dijo|dice que|dicen que|por ejemplo|no|nunca|falso|o bien|yo|ellos|ella|usted|quiero|solo escucha|olvida|borra|deshaz|deja de|antes|creia|era|seria|seran)\b/u
function ensenar(raw,definiciones,ultimo,enunciados){
 if(/[¿?]|\d|[:;<>/\\[\]{}@]|[\p{C}]/u.test(raw)||raw.length>260||excluir.test(norm(raw)))return []
 let t=limpio(raw).toLowerCase()
 const nueva=renombre(raw)
 if(nueva){
  const candidatas=definiciones.filter(d=>igualDescripcion(d.v,nueva.v))
  if(!candidatas.length||candidatas.length>1&&!vigente(candidatas,enunciados))return duda('¿Cuál es la palabra que quieres renombrar?')
  if(definiciones.some(d=>coincide(d.tema,nueva.s)))return duda('Ese nombre ya está en uso. ¿Quieres revisar su definición?')
  if(!palabra.test(nueva.s)||!sustantivo56(nueva.s)||!sinCantidad(nueva.v)||nueva.v.length>116)return []
  return [{tipo:'vocabulario',verificado:true,tema:nueva.s,clave:norm(nueva.s),ensenar:{...nueva,fija:false},
   criterios:['descripción identificada','nombre nuevo sin borrar el anterior'],fuentes:[fuente(candidatas.length===1?candidatas[0]:vigente(candidatas,enunciados)),raw]}]
 }
 const fija=guardar.test(t)
 t=t.replace(guardar,'')
  .replace(/^(?:estoy |estamos )?(?:inventando|creando|inventamos|invento) (?:unas? |nuevas? )?palabras? /u,'')
  .replace(/^en (?:el |la |mi |nuestro |nuestra )?(?:idioma|lengua|dialecto|vocabulario) (?:de la|de los|de las|de|del) [\p{L}-]+ /u,'')
  .replace(marco,'').replace(/^tambi[eé]n /u,'')
  .replace(/^(?:mejor )?(?:cambio|corrijo|modifico) (?:esa|esta|la) (?:definici[oó]n|descripci[oó]n|idea) /u,'corrijo ')
  .replace(/^((?:un|una|los|las|el|la) [\p{L}-]+) (?:all[ií]|aqu[ií]|ah[ií]) (es|son) /u,'$1 $2 ')

 let corregir=correccion.test(t),referencia=''
 // La mención explícita de la palabra prevalece sobre la del turno anterior.
 const foco=t.match(/^(?:mejor )?(?:cambio|cambi[eé]|corrijo|cambiemos|modifico) (?:el color|el significado|el tipo|el material|la forma|la definici[oó]n|la descripci[oó]n|el tama[nñ]o) (?:de |del )((?:(?:las?|los?|el|un|una) )?[\p{L}-]+) (.+)$/u)
 if(foco){corregir=true;referencia=foco[1];t=foco[2]}
 t=t.replace(correccion,'').replace(marco,'')
 let s,v,alias=false,plural=false
 const adverbio=t.match(/^((?:(?:un|una|los|las|el|la) )?[\p{L}-]+) (?:ahora|desde ahora|a partir de ahora) ((?:es|son|significa|significan|quiere decir|quieren decir) .+)$/u)
 if(adverbio){corregir=true;t=adverbio[1]+' '+adverbio[2]}
 const directo=t.match(/^((?:(?:un|una|los|las|el|la) )?[\p{L}-]+) (es|son|significa|significan|quiere decir|quieren decir|se refiere a) (.+)$/u)
 const pasiva=t.match(/^((?:un|una|los|las|el|la) [\p{L} -]+) se (?:llaman?|denominan?) ([\p{L}-]+)$/u)
 const adelante=t.match(/^(?:le |les )?(?:llamo|llamamos|decimos|digo) ([\p{L}-]+) (?:a|para) (.+)$/u)
 const atras=t.match(/^(?:a |al )(.+?) (?:(?:le|les|lo|la|los|las) )?(?:llamo|llamamos|llam[eé]|decimos|digo) ([\p{L}-]+)$/u)
 const elipsis=corregir&&t.match(/^(?:es|son|significa|significan) (.+)$/u)
 if(directo){
  s=directo[1];v=directo[3];plural=directo[2]==='son'
  alias=!/^(?:es|son)$/u.test(directo[2])
  if(referencia&&!coincide(s,referencia))return conflicto()
 }else if(pasiva){
  s=pasiva[2];v=pasiva[1];alias=true
 }else if(adelante||atras){
  s=adelante?adelante[1]:atras[2];v=adelante?adelante[2]:atras[1];alias=true
 }else if(elipsis){
  s=referencia||ultimo?.tema
  v=elipsis[1];plural=/^son /u.test(t)
  if(!sinCantidad(v)||/^(?:lunes|martes|miercoles|jueves|viernes|sabado|domingo|hoy|mañana|ayer|cuando|donde|otro dia|otra hora|tarde|temprano|turno|tiempo)\b/u.test(norm(v)))return []
  if(!s||typeof s!=='string')return definiciones.length&&sustantivo56(v)?duda('¿Qué término quieres corregir?'):[]
 }else return []
 if(!palabra.test(sinArticulo(s))||!sustantivo56(s)||!sinCantidad(v)||v.length>116)return []
 if(/^(?:tipo|clase|ejemplar|subtipo) de /u.test(sinArticulo(v))||/\b(?:debe|nombre|apodo|franky|privado|personal|propiedad|atributo|depende|por cada|tienen?|llevan?|usan?|contienen?|equivale|vale|guarda|aprende|recuerda|funciona|cuesta|hace|siempre|cada|ahora)\b/u.test(norm(v)))return []
 if(!/^[\p{L} -]+$/u.test(v)||!descripcion(v))return []
 const xs=definiciones.filter(d=>coincide(d.tema,s))
 if(xs.length>1)return conflicto()
 const previo=xs[0]
 if((elipsis||referencia)&&!previo)return duda('No identifico esa definición. ¿Qué término y qué significado debo relacionar?')
 if(!alias&&!elipsis){
  if(!articulo.test(s)&&!(corregir&&previo))return []
  if(plural){
   if(sustantivo56(v)?.numero!=='plural'||sustantivo56(s).numero!=='plural')return []
   if(!previo&&!marco.test(limpio(raw).toLowerCase())&&!sinArticulo(v).includes(' '))return []
  }else if(!articulo.test(v)&&!(corregir&&previo))return []
 }
 if(!previo&&corregir&&!alias&&!marco.test(limpio(raw).toLowerCase()))return []
 if(previo&&(!sinCantidad(previo.v)||/^(?:tiene|equivale a|contiene) /u.test(norm(previo.v))))return []
 if(previo&&!corregir&&!fija&&!coincide(previo.v,v))return duda('Ya conozco otro significado para «'+previo.tema+'». ¿Quieres corregirlo?')
 const nombre=previo?.tema??marca(s)
 if(!nombre||nombre.length>55||coincide(nombre,v))return []
 return [{tipo:'vocabulario',tema:nombre,clave:norm(nombre),verificado:true,ensenar:{s:nombre,v,fija},
  fuentes:previo?[fuente(previo),raw]:[raw],criterios:[previo?'término identificado':'definición explícita',fija?'guardado solicitado':'solo en el hilo']}]
}
export function interpretarVocabulario58(q,{definiciones=[],ultimo,enunciados=[]}={}){
 if(typeof q!=='string'||q.length>480||q.trimStart().startsWith('/')||sinRegistro45(q)||reservado24(q)||
  /\b(?:solo escucha|no (?:aprendas|analices|anotes|memoric[ae]s|recuerdes)|esto es privado|sin consejos)\b/u.test(norm(q)))return []
 const base=definiciones.filter(apta)
 const vistas=leer(q,base,enunciados)
 return vistas.length?vistas:ensenar(q,base,ultimo,enunciados)
}
