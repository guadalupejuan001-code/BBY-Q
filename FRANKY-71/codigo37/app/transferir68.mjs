// Transferir entre relatos breves. Cada observación se reduce a papeles:
// operador y participantes, orden de atención, variación de un saldo
// o correspondencia entre magnitudes. El ejemplo dura un turno. El cálculo
// de un destino nuevo utiliza sus propios datos y no copia los del ejemplo.
import {readFileSync} from 'node:fs'
import {normal59 as n,raiz59} from './indice59.mjs'
import {cantidad56} from './numero56.mjs'
import {analizarVerbo56} from './verbos56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const limpio=s=>s.normalize('NFC').replace(/[¿¡«»“”"]/gu,' ').replace(/\s+/g,' ').trim()
const plano=s=>s.toLowerCase().replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
const sinArticulo=s=>s.replace(/^(?:un|una|el|la|los|las|unos|unas|mi|mis|su|sus|del|al)\s+/i,'').trim()
const normalizar=u=>n(u).split(' ').map(raiz59).join(' ')
const comparar=/\b(?:en que se parece[n]?|que (?:funcion|papel|relacion|proposito|principio|tarea|idea|mecanismo|operacion|patron|estructura|similitud|finalidad|utilidad|hacen|tienen|hay|comparten|podrian|pueden)|que tienen ambos|en comun|que comparten|que parecen|que similitudes|que los une|compara|comparar|similitud|parecido|analogia|analogos?|mismo papel|equivalen\w*|mismo rol|mismo principio|mismo proposito|se parecen|que es lo comun|para que sirven ambos)\b/
const puente=/\b(?:transfier\w*|traslad\w*|llev[ao]\w*|aplic\w*|abstrae|pasa\w* (?:a|eso|esa|esta|ese|lo mismo)|mism[ao] (?:regla|idea|razon|logica|esquema|patron|principio|proporcio[n]|relacion|ritmo|calculo|caso|mecanismo)|otra situacion|si cambio|otro (?:caso|dominio|contexto|ejemplo)|se repite|tambien|funciona igual|y si|sirve (?:eso|la idea)|y (?:en|con|para)|lo mismo|esa (?:idea|regla|relacion)|ese (?:modelo|patron|dato)|ahora|de forma analoga|puedo (?:asumir|usar|suponer|asegurar|afirmar|decir)|se puede (?:asumir|usar|suponer|asegurar|afirmar|decir))\b/
const acento=(s,x)=>s.split(/[^\p{L}]+/gu).find(y=>n(y)===n(x))||x
const pregunta=t=>/\b(?:que|cual|quien|como|cuantos?|cuantas?|cuanta|cuanto|para que|calcula|dime|explica|averigua|compara|puedes|puedo|toca|cuanto|cuando|cuanta|debo|sabemos)\b/.test(t)
const falto=s=>({texto:s,prueba:s,limite:s})
const articulo='(?:el|la|los|las|una?|unos|unas|su|mi)'
const significado=new Map()
// Las fichas anteriores son la fuente principal. Añadir una herramienta no
// exige añadir una comparación para cada herramienta ya conocida.
const datos=readFileSync(new URL('./datos/funciones67.txt',import.meta.url),'utf8').trim().split('\n')
const anteriores=new Set(datos.map(l=>normalizar(sinArticulo(l.split('|')[0]))))
const mas=[
 ['menú','guía','localizar','opciones y funciones disponibles'],
 ['tabla de contenido','guía','localizar','apartados del texto'],
 ['directorio','guía','localizar','entradas o archivos'],
 ['catálogo','guía','localizar','elementos de una colección'],
 ['mapa de sitio','guía','localizar','secciones de un sitio'],
 ['mapa del sitio','guía','localizar','secciones de un sitio'],
 ['barra de navegación','guía','localizar','secciones de una aplicación'],
 ['glosario','guía','localizar','términos y definiciones'],
 ['velocímetro','instrumento','medir','velocidad'],
 ['barómetro','instrumento','medir','presión atmosférica'],
 ['pluviómetro','instrumento','medir','lluvia caída'],
 ['báscula','instrumento','medir','masa o peso según su escala'],
 ['odómetro','instrumento','medir','distancia recorrida'],
 ['higrómetro','instrumento','medir','humedad'],
 ['radar','instrumento','detectar','objetos a distancia'],
 ['alarma de humo','dispositivo','detectar','humo'],
 ['alarma de incendios','dispositivo','avisar','de un posible incendio'],
 ['criba','herramienta','separar','partículas por tamaño'],
 ['interruptor','dispositivo','regular','el paso de corriente'],
 ['grifo','dispositivo','regular','el paso del agua'],
 ['llave de paso','dispositivo','regular','el paso de un fluido'],
 ['acumulador','depósito','almacenar','energía'],
 ['almacén','depósito','guardar','productos'],
 ['embudo','conducto','dirigir','el flujo de materiales'],
 ['señal','elemento','indicar','información'],
 ['señal de tránsito','elemento','indicar','una norma de circulación']
]
export const funcionesAdicionales68=()=>mas.map(([nombre,clase,verbo,objeto])=>({nombre,clase,verbo,objeto}))
for(const [nombre,clase,accion,objeto] of [...datos.map(l=>l.split('|')),...mas]){
 const k=normalizar(sinArticulo(nombre))
 significado.set(k,{nombre:sinArticulo(nombre),clase,accion,objeto})
}
const grupos=[
 ['medir una magnitud para asignarle un valor','medir','cuantificar'],
 ['localizar una parte de un conjunto y acceder a ella sin recorrerlo todo','localizar','buscar','encontrar'],
 ['guardar un recurso para utilizarlo después','guardar','almacenar','reservar','retener','conservar'],
 ['mover algo de un lugar a otro','transportar','trasladar','llevar','conducir','mover'],
 ['poner en contacto partes separadas','conectar','enlazar','unir','vincular','comunicar'],
 ['seleccionar lo que pasa mediante un criterio','filtrar','separar','colar','tamizar','seleccionar','clasificar'],
 ['modificar el paso o nivel de un recurso','regular','controlar','modular'],
 ['representar o transmitir una señal','indicar','mostrar','señalar','avisar','alertar','notificar','informar'],
 ['reconocer una señal o un cambio','detectar','percibir','captar','registrar'],
 ['reducir la exposición a un daño','proteger','resguardar','cubrir'],
 ['mantener una carga en posición','sostener','sujetar','soportar','apoyar'],
 ['guardar la secuencia de varios elementos','ordenar','organizar','agrupar']
]
const familias=new Map(grupos.flatMap(g=>g.slice(1).map(v=>[v,g[0]])))
const aceptar=new Set([...familias.keys(),...Array.from(significado.values(),x=>x.accion)])
const adicionales=new Map(Object.entries({cuantifica:'cuantificar',localiza:'localizar',detecta:'detectar',almacena:'almacenar',sostiene:'sostener',transporta:'transportar',separa:'separar',sujeta:'sujetar',vincula:'vincular',enlaza:'enlazar',filtra:'filtrar',guia:'guiar',regula:'regular',capta:'captar',tamiza:'tamizar',recoge:'recoger',avisa:'avisar',ilumina:'iluminar',agrupa:'agrupar',mide:'medir'}))
function funcion(v){
 const parte=n(v)
 if(aceptar.has(parte))return parte
 const alt=adicionales.get(parte.replace(/n$/,''))
 if(alt)return alt
 const forma=analizarVerbo56(v).find(x=>x.persona===3&&x.tiempo==='presente'&&!x.sinTilde)
 return forma&&aceptar.has(forma.lema)?forma.lema:null
}
function papelExplicito(s){
 const frase=s.trim().replace(/^en (?:el|la|mi|un|una|este|esta) [\p{L}]+ (?=(?:el|la|un|una) )/iu,'').replace(/^(?:el|la|los|las|un|una|unos|unas|mi|su) /iu,'')
 const palabras=frase.split(/\s+/)
 if(palabras.length<3||palabras.length>21)return null
 for(let k=1;k<=Math.min(palabras.length-2,5);k++){
  const texto=palabras.slice(k).join(' ')
  const limpio=texto.replace(/^(?:sirven? para|se usan? para|se utilizan? para|permiten?|ayudan? a|pueden?|tienen? (?:la )?funci[oó]n de) /iu,'')
  const [v,...r]=limpio.split(' ')
  const accion=funcion(v)
  if(!accion||!r.length)continue
  const nombre=palabras.slice(0,k).join(' ')
  if(/\b(?:si|cuando|se|no|nunca|por|como|donde|otro|uno|tiene|es)\b/.test(n(nombre)))return null
  return {nombre,accion,objeto:r.join(' ')}
 }
 return null
}
function funcionesDeclaradas(q){
 if(/[?¿\d]/.test(q)||/\b(?:no|nunca|tampoco|ningun|si|sin|quiza|tal vez)\b/.test(n(q)))return []
 const frases=q.split(/(?:[,.;!]\s*|\s+(?:y|e|pero|mientras que|en cambio)\s+)/iu).filter(Boolean)
 if(frases.length<2||frases.length>5)return []
 const roles=frases.map(papelExplicito).filter(Boolean)
 return roles.length===2&&n(roles[0].nombre)!==n(roles[1].nombre)?roles:[]
}
function ficha(nombre){
 const term=sinArticulo(nombre.trim().replace(/[?.!]+$/,''))
 const palabras=n(term).split(' ')
 for(let i=Math.min(palabras.length,5);i>0;i--){
  const f=significado.get(normalizar(palabras.slice(0,i).join(' ')))
  if(!f)continue
  if(palabras[i]&&!['de','del','en','para','con'].includes(palabras[i]))continue
  if(n(f.nombre)==='menu'&&/\b(?:restaurante|comida|cafeteria|cena|desayuno|plato)\b/.test(n(term)))return null
  return f
 }
 return null
}
function pareja(q){
 // En el caso explícito se nombran los dos miembros, sin lista de pares.
 const m=plano(q).match(/(?:^| )(?:en que se parecen?|que [a-zñ ]{0,32}(?:en comun|comparten|hay entre|ves entre)|cual es (?:la )?(?:relacion|analogia|semejanza) entre|compara|relaciona|analogia entre|que une a|se parece) (.{1,65}?) (?:al|a la|a los|a las|a un|a una|y|e|con) (.{1,70})$/)
 if(!m)return []
 // Si ambas fichas ya tienen nombre exacto en la red anterior y su
 // pregunta es compatible, la red conserva el seguimiento y sus propios usos.
 if(/^(?:que tienen en comun|que comparten|en que se parecen|que relacion hay entre|que conexion hay entre|que parecido hay entre) /.test(n(q))&&m.slice(1).every(x=>anteriores.has(normalizar(sinArticulo(x)))))return []
 const dos=[ficha(m[1]),ficha(m[2])]
 return dos.every(Boolean)?dos:[]
}
function cruzar(roles){
 if(roles.length!==2)return null
 const [a,b]=roles
 const fa=familias.get(a.accion),fb=familias.get(b.accion)
 if(a.accion!==b.accion&&(!fa||fa!==fb))return null
 if(n(a.nombre)===n(b.nombre))return null
 const relacion=fa||a.accion
 const distincion='En cada caso se conserva la función, pero el mecanismo y lo que se manipula pueden cambiar.'
 const mapa='«'+a.nombre+'» sirve para '+a.accion+' '+a.objeto+' y «'+b.nombre+'» para '+b.accion+' '+b.objeto+'.'
 return {texto:'Tienen en común la función de '+relacion+'. '+mapa,prueba:'Comparé las acciones que realiza cada elemento. '+mapa,limite:distincion}
}


// El primer/último miembro no es una etiqueta fija. El operador FIFO o
// LIFO transforma la lista que se observa en el segundo dominio.
export function disciplina(t){
 if(/\b(?:no|excepto|nunca|a veces|quiza|sin orden)\b/.test(t))return null
 const sale=/\b(?:salir|sal[ei]\w*|atiende\w*|atender\w*|saca\w*|sale\w*|atiend\w*|atendido\w*|retir\w*|proces\w*|recibe\w*|despach\w*|pasa\w*|devuelv\w*)\b/.test(t)
 const entra=/\b(?:entr\w*|lleg\w*|coloc\w*|pon\w*|pus\w*|mete\w*|recib\w*|agreg\w*|apil\w*|guard\w*|añad\w*|mand\w*|deposit\w*|envi\w*)\b/.test(t)
 if(/\bfifo\b/.test(t)||/\b(?:orden de llegada|mismo orden (?:en el )?que (?:entra|llega)\w*)\b/.test(t)&&sale)return 1
 if(/\blifo\b/.test(t))return -1
 if(!entra||!sale)return null
 const orden=t.match(/\b(?:primer[oa]?|ultim[oa]|antes|despues)\b/g)||[]
 if(orden.length!==2)return null
 const primero=v=>/^(?:primer|antes)/.test(v)
 return primero(orden[0])===primero(orden[1])?1:-1
}
export function secuencia(s,d){
 const t=n(s)
 if(!d||!/\b(?:primero|primera|ultimo|ultima|orden|despues|siguiente|antes|al final|turno|salida|atend\w*)\b/.test(t))return null
 if(/\b(?:prioridad\w*|excep\w*|urgente\w*|no|cancela\w*|anula\w*|se cuela\w*|a la vez|simultane\w*|desconoc\w*|sin orden|sin saber|sin conocer|mezcla\w*)\b/.test(t))return falto('No basta con el orden de llegada. Habría que precisar el orden inicial y cómo se resuelven las prioridades, empates o cambios.')
 // Los signos y conectores delimitan elementos. Conservar mayúsculas y acentos de los nombres.
 const inicio=/\b(?:primero|primera|en este orden|por orden|llegaron|llegan|entraron|entran|envie|mando|mande|coloque|puse|guarde|apile|meti|agregue|introduje|cargue|insert[eo]|anote|recibi|recibimos|añadi|hay|lleg[oa])\b/
 const partes=s.split(/[.?!;¿]+/).map(x=>x.trim()).filter(Boolean)
 const cuerpo=partes.find(x=>inicio.test(plano(x))&&!/^(?:como|cual|quien|que |en que)/.test(plano(x))&&/(?:,| y | luego | tras | antes | al final | después )/.test(x))
 if(!cuerpo)return null
 const m=plano(cuerpo).match(inicio)
 const lista=cuerpo.slice(m.index).replace(/^(?:primero|primera|en este orden|por orden)\s*[:,]?\s*/iu,'')
 const enumeracion=lista.replace(/\s*,?\s+en (?:ese|este|tal|dicho) orden$/iu,'')
  .replace(/^((?:[Ll]legaron|[Ll]legan|[Ee]ntraron|[Ee]ntran|[Rr]ecibimos) )(?:(?:al|a la|en el|en la|a|en) [\p{Ll}]{2,24}(?: [\p{Ll}]{2,24})? )?(?:los|las) [\p{Ll}]{2,26} (?:de |llamad[ao]s )?(?=[\p{Lu}])/u,'$1')
 const corte=enumeracion.split(/\s*(?:,|→|;)\s*|\s+(?:y|e|luego|despu[eé]s|al final|por [uú]ltimo|finalmente|m[aá]s tarde|seguido de|a continuaci[oó]n|y despu[eé]s)\s+/iu).filter(Boolean)
 if(corte.length<2||corte.length>12)return null
 const elementos=[]
 for(const c of corte){
  let token=c.trim().replace(/^(?:(?:y |e )?(?:primero|luego|despu[eé]s|al final|por [uú]ltimo|finalmente|entonces|m[aá]s tarde|a continuaci[oó]n|seguido de|a continuaci[oó]n) )+/iu,'')
  if(!token||/^(?:despues|luego|al final|por ultimo|finalmente|el ultimo|primero)$/.test(n(token)))continue
  token=token.replace(/^(?:(?:se |me |le |les |yo )?(?:llegaron|llegan|lleg[oó]|llega|entra|entraron|entr[oó]|entran|envi[eé]|mand[eé]|col(oqu[eé]|oc[oó])|puse|guard[eé]|apil[eé]|met[ií]|agregu[eé]|introduje|cargu[eé]|insert[eé]|anot[eé]|recib[ií]|recibimos|a[nñ]ad[ií]|hay) )?(?:en (?:este|ese) orden[: ]*)?/iu,'').replace(/^[: ]+/,'').trim()
  token=sinArticulo(token.replace(/^(?:primero|primera|después|luego|al final|por último) /iu,'')).replace(/^(?:audios?|grabaciones?|canciones?|fotos?|archivos?|tareas?|fichas?|trabajos?|paquetes?|mensajes?|documentos?|pedidos?|turnos?|nombres?|objetos?|elementos?|personas?|cajas?|etiquetas?|piezas?)\s+(?:(?:de|llamad[oa]s?) )?/iu,'')
  if(elementos.length&&/^de [\p{Lu}]/u.test(token))token=token.slice(3)
  if(!/^[\p{L}\d_-]{1,26}(?: [\p{L}\d_-]{1,23}){0,2}$/u.test(token)||/\b(?:que|cual|quien|cuando|como|entre|desconoc\w*|antes|junto|primera|primero|sale|impresora|regla|misma|mismo)\b/.test(n(token)))return null
  elementos.push(token)
 }
 if(elementos.length<2)return null
 const orden=d===1?elementos:[...elementos].reverse()
 const regla=d===1?'Conservo el orden de llegada':'Invierto el orden de llegada, porque sale primero lo último que entró'
 return {texto:regla+'. '+orden.join(' → ')+'. En primer lugar, '+orden[0]+'. Al final, '+orden.at(-1)+'.',prueba:'La secuencia de entrada fue '+elementos.join(' → ')+'. '+regla+'.',limite:'Supuse que no hay empates, cancelaciones ni prioridades y que todos llegaron antes de empezar a sacar elementos.'}
}

// Posición y unidades de cada magnitud. Nunca normalizar MB y Mb como si
// representaran la misma unidad, ni usar el nombre del empaque como contenido.
const relleno=/^(?:por|cada|de|al|un|una|el|la|los|las|y|en|a|o|del|con|mas|si|pero|aun|asi|solo|hasta|para|que|como|cuando|lo|se|son|es|salen|salio|entran|procesa|entonces|durante|quedan|pueden|pasan|seran|tengo|tiene|atiendo|entra|sale|hay|llegan|llega|resuelvo|respondo|recibo)$/
const intervalo=/^(?:segundos?|minutos?|horas?|dias?|semanas?|mes(?:es)?|turnos?|rondas?|ciclos?|años?)$/
const per=t=>t==='meses'||t==='mes'?'mes':t.replace(/s$/,'')
const tiempo=p=>p==='dia'?'día':p
const datoDigital=/^(?:[KMGT]?B|[kKMGT]?b|[KMGT]i[Bb])$/
const mismo=(a,b)=>datoDigital.test(a)||datoDigital.test(b)?a===b:normalizar(a)===normalizar(b)
const valorMax=1_000_000
const datosImprecisos=/\b(?:casi|a veces|aproximadamente|quizas?|tal vez|unas veces|solo a veces|como minimo|al menos|menos de|mas de|cuesta extra|tamaño variable|distintos tamaños|tamaños distintos|depende|puede variar|proporcion inversa|no siempre|no es constante|desigual\w*|variable[s]?|diferente[s]?|distinto[s]?|no son|no tienen|no se mantiene|deja de|no todos)\b/
function medir(s){
 const texto=plano(s)
 const datos=[]
 for(const f of s.matchAll(/[\p{L}]+|\d+/gu)){
  const v=n(f[0])
  if(['un','una'].includes(v))continue
  const num=cantidad56(v)
  if(num===null)continue
  const previo=texto.slice(Math.max(0,f.index-84),f.index)
  const post=s.slice(f.index+f[0].length)
  const siguiente=post.match(/^\s+([\p{L}]+)(?:\s+(cuadrado[s]?|c[uú]bico[s]?))?/u)
  const u=siguiente&&!relleno.test(n(siguiente[1]))?siguiente[0].trim():''
  const unidad=intervalo.test(n(u))?'':u
  const rol=previo.replace(/[.,:;=]/g,' ').replace(/\s+/g,' ').trim()
  datos.push({num,u:unidad,rol,desde:f.index,hasta:f.index+f[0].length+(unidad?siguiente[0].length:0)})
 }
 const malas=/\d[.,]\d|[-−+]\s*\d|\d{8}|%|\d\s*\/\s*\d|[\d][a-zñ]|[a-zñ]\d/.test(texto)||datos.some(x=>x.num>valorMax)||datos.length>9
 return {datos,malas}
}
function contenedor(s){
 const m=plano(s).match(/\b(?:una?|cada|por cada|la|el) ([a-zñ]{2,24}) (?:de|con) ([a-zñ]{2,24}) (?:tiene|trae|incluye|contiene|lleva|cuenta con|hay|contiene por lo general|viene con|caben|tengo|guarda|puede guardar|carga|equivale a|alberga) (\d{1,6}|[a-zñ]+)\b/)
 if(!m||/\b(?:no|si|nunca|tal vez|quiza)\b/.test(n(s)))return
 const num=cantidad56(m[3]);if(!num)return
 return {recipiente:m[1],contenido:acento(s,m[2]),num}
}
function validarLote(s,origen){
 const t=n(s)
 const m=t.match(/\b(\d{1,6}|[a-zñ]+) ([a-zñ]{2,24}) (?:de|con) ([a-zñ]{2,24})\b/)
 if(!m||!pregunta(t)||!mismo(m[2],origen.recipiente))return null
 const num=cantidad56(m[1])
 if(!num||num>valorMax)return null
 const destino=acento(s,m[3])
 const pista=origen.num+' por '+origen.recipiente+' de '+origen.contenido
 const mismoMaterial=mismo(m[3],origen.contenido)
 const garantizado=/\b(?:mismo numero|mismo contenido|mismas unidades|misma cantidad|igual cantidad|tantas unidades|exactamente igual|mismo numero de unidades)\b/.test(t)&&!/\b(?:no|sin|supongo|puedo asumir|puedo suponer|se puede|puedo asegurar)\b/.test(t)
 if(!mismoMaterial&&!garantizado||/\b(?:no|sin saber|distinta|diferente|vacia|abierta|pierde)\b/.test(t))return falto('No puedo asegurarlo. El dato de '+pista+' solo describe el primer caso. Me falta una regla para saber cuántas unidades trae cada '+origen.recipiente+' de '+destino+' o confirmar que la cantidad por envase se mantiene.')
 const r=num*origen.num
 return {texto:'Si cada '+origen.recipiente+' de '+destino+' trae '+origen.num+', hay '+r+' '+destino+'. '+num+' × '+origen.num+' = '+r+'.',prueba:'Comprobación por reparto. '+r+' ÷ '+num+' = '+origen.num+' por '+origen.recipiente+'.',limite:'Se debe mantener el mismo número de unidades por envase.'}
}
function escala(t){
 const senales=t.replace(/\b(?:duplic\w+|doblo|doblan)\b/g,'doble').replace(/\btriplic\w+\b/g,'triple').match(/\b(?:doble|triple|cuadruple|mitad|tercera parte)\b/g)||[]
 return !/\b(?:no|nunca|sin saber|quizas?|a veces)\b/.test(t)&&(
  senales.length===2&&senales[0]===senales[1]||
  /\b(?:aumenta|disminuye|crece|cambia|multiplica)\w*\b/.test(t)&&/\b(?:en la misma proporcion|por el mismo factor|a la par|a la misma razon)\b/.test(t)||
  /\b(?:proporcion directa|proporcional(?:es)? a|directamente proporcional|a ritmo constante|razon constante|mismo precio por|mismo peso por)\b/.test(t))
}
function division(a,b){
 let x=a,y=b
 while(y>0)[x,y]=[y,x%y]
 return x===b?String(a/b):String(a/x)+'/'+String(b/x)
}
const homogeneo=/\b(?:del mismo|de la misma|del mismo tamaño|iguales|identic[oa]s?|uniforme[s]?|constante[s]?|por cada|al mismo|se mantiene|a este ritmo|con esa proporcion|todos pesan lo mismo|todos miden lo mismo|cada uno|misma proporcion|misma razon|misma tasa|proporcion directa)\b/
const relacionMedible=/\b(?:ocupa\w*|pesa\w*|cuesta\w*|val\w*|caben|contene\w*|contienen?|requiere\w*|consum\w*|produc\w*|necesita\w*|usa\w*|necesito|utiliza\w*|llev\w*|rinden?|gener\w*|almacena\w*|son|equival\w*|correspond\w*|tienen?|dan?|suman|llen\w*|hacen|imprim\w*|recorr\w*|cubre\w*|emple\w*|tarda\w*|gast\w*|aport\w*|represent\w*|contienen?)\b/
function resolverEscala(s,t,prev,med){
 const {datos,malas}=med
 if(!pregunta(t)&&!puente.test(t))return null
 if(!/\b(?:cuant[ao]s?|que cantidad|que tamaño|que peso|que valor|que precio|que volumen|que espacio|como quedaria|calcula|predice|estima|y (?:si|con|para))\b/.test(t))return null
 const tres=datos.length===3&&relacionMedible.test(t)
 const uno=datos.length===1&&prev?.referencia&&/^(?:y |ahora |entonces |si |para |con |cuanto|cuanta|que )/.test(t)
 if(!uno&&!tres)return null
 // Las solicitudes que ya nombran la proporción o el rendimiento se
 // delegan al analizador precedente, que admite también relaciones inversas.
 if(tres&&/\b(?:proporcion(?:es)?|rendimiento|proporcional|inversa|inversamente)\b/.test(t)&&!datos.some(x=>datoDigital.test(x.u)))return null
 const base=uno?prev.referencia:datos.slice(0,2)
 const q=datos.at(-1)
 let [x,y]=base
 if(!x.u||!y.u||!q.u||mismo(x.u,y.u))return null
 if(!mismo(x.u,q.u)&&mismo(y.u,q.u))[x,y]=[y,x]
 if(!mismo(x.u,q.u)){
  if(prev?.escala||puente.test(t)&&homogeneo.test(t))return falto('No puedo trasladar automáticamente la cantidad por unidad. Necesito la equivalencia entre «'+x.u+'» y «'+q.u+'» o un par de datos del nuevo caso.')
  return null
 }
 const figura=prev?.escala||prev?.referencia||puente.test(t)
 if(!figura&&!homogeneo.test(t))return null
 if(malas||datosImprecisos.test(t)||/\b(?:no|nunca|incluye un coste fijo|sobrecoste|tarifa fija|costo fijo|cargo fijo|gratis|salvo|menos|ademas|excepto|cada vez menos|deja de|comprimen|comprimir|se reduce|resta|suma|se pierde)\b/.test(t))return falto('No puedo asumir una proporción constante con esos cambios. Necesito saber qué relación se mantiene y las cantidades exactas en las mismas unidades.')
 if(!x.num||!y.num)return falto('Necesito una referencia positiva para fijar una razón por unidad.')
 const total=division(q.num*y.num,x.num)
 const p=division(y.num,x.num)
 const escala=division(q.num,x.num)
 const motivo=prev?.escala?'Traslado la relación de escala del primer ejemplo. ':''
 const cuidado=!homogeneo.test(t)&&!prev?.fijo?'No se ha confirmado que todas las unidades tengan el mismo rendimiento. ':''
 const limite='Solo se aplica cuando la cantidad por unidad se mantiene. Los gastos fijos o unidades de tamaños distintos pueden cambiar el resultado.'
 return {texto:motivo+cuidado+'Si se mantiene la misma proporción, para '+q.num+' '+q.u+' corresponden '+total+' '+y.u+'. La razón del nuevo caso es '+y.num+' ÷ '+x.num+' = '+p+' '+y.u+' por unidad. Multiplico '+p+' × '+q.num+' = '+total+'.',
 prueba:'La cantidad de entrada se multiplica por '+q.num+' ÷ '+x.num+' = '+escala+'. Aplico el mismo factor a '+y.num+' '+y.u+' y obtengo '+total+' '+y.u+'.',limite,referencia:[x,y]}
}


// Un flujo se modela con un signo, un objeto y una base temporal. Así se
// pueden reconocer los dos papeles aunque lleguen en el orden inverso.
const entrada=/\b(?:entr[ao]n?|lleg[ao]n?|recib[oe]n?|recibimos|ingres[ao]n?|agreg[ao]n?|añad[oe]n?|introduc[oe]n?|aument[ao]n?|inyect[ao]n?|se generan|me llegan|gan[ao]n?|deposit[ao]n?|encol[ao]n?|entradas?|llegadas?|ingresos?)$/
const salida=/\b(?:sal[eo]n?|saco|retir[ao]n?|egres[ao]n?|gast[ao]n?|consum[oe]n?|pierdo|pierd[e]n?|extraigo|vaci[ao]n?|quito|quit[ao]n?|borro|borran|elimino|eliminan|vend[oe]n?|entreg[ao]n?|pag[ao]n?|us[ao]n?|salidas?|egresos?)$/
const servicio=/\b(?:respond[oe]n?|resolvemos|resuelv[oe]n?|atiend[oe]n?|atendemos|respondemos|revis[ao]n?|complet[ao]n?|despach[ao]n?|proces[ao]n?|procesamos|contest[ao]n?|termin[ao]n?|resuelven?|gestion[ao]n?|empac[ao]n?|imprim[oe]n?|tramit[ao]n?|atiende[n]? a|puede[n]? (?:despachar|terminar|contestar|atender|procesar|resolver|completar|responder)|puedo (?:atender|procesar|resolver|contestar|responder))$/
const inicio=/\b(?:habia|tenia[n]?|tenemos|partimos de|parto de|tengo|hay|comienzo con|empiezo con|empieza con|comienza con|empezamos con|inici[ao] con|hay al principio)$/
function signo(antes){
 const limpio=antes.replace(/\b(?:solo|de|hasta|unas?|unos?|cada vez|solamente|a razon de|como maximo|un total de|en total|exactamente)\b$/,'').trim()
 return entrada.test(limpio)?'entrada':salida.test(limpio)?'salida':servicio.test(limpio)?'servicio':inicio.test(limpio)?'inicio':null
}
function sentidoFlujo(t){
 const papeles=t.split(' ').map(signo)
 return papeles.includes('entrada')&&(papeles.includes('salida')||papeles.includes('servicio'))&&/\b(?:mas|menos|saldo|aumenta|disminuye|cuantos|cuantas|quedan|acumul\w*|pendientes|diferencia|cambio|resta\w*)\b/.test(t)
}
const duracion=/\b(?:en|durante|tras|despues de|al cabo de|por) (\d+|[a-zñ]+) (segundos?|minutos?|horas?|dias?|semanas?|meses?|turnos?|rondas?|ciclos?|años?)\b/g
const ritmo=/\b(?:por|cada|al) (segundos?|minutos?|horas?|dias?|semanas?|mes|meses|turnos?|rondas?|ciclos?|años?)\b/g
function proyectar(f,k){
 const {u,ent,sal,base,capacidad,periodo,transferible}=f
 const variacion=(ent-sal)*k
 const disponible=base===undefined?undefined:base+ent*k
 const realizado=capacidad&&disponible!==undefined?Math.min(sal*k,disponible):sal*k
 const total=disponible===undefined?undefined:disponible-realizado
 if(total!==undefined&&total<0)return falto('Los egresos superarían la cantidad disponible. Necesito aclarar si la salida es solo una capacidad o si falta una entrada.')
 const neto=total===undefined?variacion:total-base
 const plazo=k===1?'por '+tiempo(periodo):'en '+k+' '+tiempo(periodo)+(periodo==='mes'?'es':'s')
 const balance=neto>0?'Se acumulan '+neto:neto===0?'Se acumulan 0':'La cantidad disminuye en '+(-neto)
 const cuenta=ent+' − '+sal+' = '+(ent-sal)
 const aviso=total===undefined&&neto<0?' Esa disminución solo es posible mientras haya suficientes unidades pendientes.':''
 const monto=total===undefined?' Para el total final falta la cantidad inicial.':' La cantidad final es '+total+' '+u+'.'
 const limite='Se deben conservar la unidad, el intervalo y los ritmos. La salida real puede quedar limitada por lo que hay disponible.'
 return {texto:(transferible?'El patrón común es el cambio neto. ':'')+balance+' '+u+' '+plazo+'. Entradas menos salidas por '+tiempo(periodo)+', '+cuenta+'.'+(k>1?' Multiplico por '+k+' intervalos.':'')+(realizado<sal*k?' La salida efectiva se limita a '+realizado+' '+u+'.':'')+aviso+monto,prueba:'Recompongo las entradas con el cambio y la salida real. '+neto+' + '+realizado+' = '+ent*k+' '+u+'.',limite,flujo:f}
}
function balance(s,t,prev,med){
 const vuelta=prev?.resultado?.flujo
 const dur=[...t.matchAll(duracion)].filter(x=>cantidad56(x[1])!==null)
 if(dur.length===1&&vuelta&&t.split(' ').length<=7&&/^(?:y |ahora |entonces |si )*(?:al cabo de |en |durante |tras |despues de )/.test(t)){
  if(per(dur[0][2])!==vuelta.periodo)return falto('La duración y las tasas deben expresarse en el mismo intervalo.')
  const k=cantidad56(dur[0][1])
  if(!k||k>valorMax||med.malas)return falto('Para la duración necesito un número positivo de intervalos completos.')
  return proyectar(vuelta,k)
 }
 const ritmos=[...t.matchAll(ritmo)].map(a=>per(a[1]))
 if(!ritmos.length||!pregunta(t)&&!puente.test(t))return null
 const roles=med.datos.map(d=>({...d,tipo:signo(d.rol)}))
 const inputs=roles.filter(d=>d.tipo==='entrada')
 const outs=roles.filter(d=>d.tipo==='salida'||d.tipo==='servicio')
 const bases=roles.filter(d=>d.tipo==='inicio')
 if(!inputs.length&&!outs.length)return null
 // Respetar los modelos antiguos de varias etapas, tasas por capacidad máxima, etc.
 const primera=/\b(?:recibo|respondemos|respondo|procesamos|proceso|resuelvo|contesto|contesta[n]?|termino|recibimos|gestion[ao]n?|retiro|atiendo|reviso|resolvemos|atendemos|despacho|tramito|añado|agrego|elimino)\b/.test(t)
 const saldo=/\b(?:saldo|crece|crecera|decrece|pendientes?|se acumula\w*|acumulacion|quedan|aumenta\w*|disminuye\w*|retr[aá]so|de mas|sobran|sobraran|cola|atasco|ritmo neto|cambio neto|se añaden)\b/.test(t)
 if(!(prev?.balance||primera&&saldo||primera&&puente.test(t)&&!/\b(?:patron|abstrae|transfier\w*|traslada)\b/.test(t)))return null
 if(/\b(?:paralelo|serie|etapas|consecutiv\w*|porcentaje|fases?|cuello de botella|proporcion)\b/.test(t))return null
 if(inputs.length===0||outs.length===0)return falto('Para el cambio neto falta conocer '+(!inputs.length?'la entrada':'la salida o la capacidad de atención')+' por el mismo intervalo. No puedo heredar esa cifra del otro caso.')
 if(ritmos.some(r=>r!==ritmos[0])||dur.some(d=>per(d[2])!==ritmos[0]))return falto('Los intervalos son distintos. Convierte las entradas, salidas y la duración a una misma unidad de tiempo.')
 const periodo=ritmos[0],k=dur.length?cantidad56(dur[0][1]):1
 const sinPeligro=t.replace(/\b(?:sin (?:perdidas|fugas|pendientes iniciales)|no hay (?:otros cambios|perdidas|pendientes anteriores)|no se pierde (?:nada|ningun [a-zñ]+))\b/g,'')
 if(!k||k>valorMax||med.malas||dur.length>1||datosImprecisos.test(t)||/\b(?:no|nunca|salvo|excepto|intermitente|cambia[no]|se pierde[n]?)\b/.test(sinPeligro)||inputs.length!==1||outs.length!==1||bases.length>1||roles.filter(x=>!x.tipo).length!==dur.filter(d=>!['un','una'].includes(d[1])).length)return falto('No puedo fijar una tasa neta única con esos datos. Distingue la cantidad inicial, la entrada, la salida y la duración sin excepciones.')
 const [i]=inputs,[o]=outs
 const objeto=t.match(/\b(?:con|a|para|de|pasan|cuantos?|cuantas?) (?:los |las |mis |tus )([a-zñ]{3,30}s)\b/)||t.match(/\bcuant[oa]s ([a-zñ]{3,30}s)\b/)
 const candidato=objeto?.[1]
 const u=i.u||o.u||bases[0]?.u||(candidato&&!/^(?:pendientes|mas|mismos|mismas|otros|otras|datos|unidades)$/.test(candidato)?candidato:'unidades')
 if(roles.some(d=>d.u&&!mismo(d.u,u)))return falto('Las unidades de entrada y salida no coinciden. Falta una equivalencia entre las cantidades antes de restarlas.')
 const vacio=/\b(?:vaci[ao]s?|sin pendientes iniciales|desde cero|no hay pendientes anteriores)\b/.test(t)
 const base=bases[0]?.num??(vacio?0:undefined)
 return proyectar({ent:i.num,sal:o.num,base,u,capacidad:o.tipo==='servicio',periodo,transferible:!!prev?.balance},k)
}
export function crearTransferencia68(){
 let contexto=null
 const borrar=()=>{contexto=null}
 function turno(q){
  const anterior=contexto
  borrar()
  if(typeof q!=='string'||q.length>850||q.trim().startsWith('/')||/[\p{C}]/u.test(q)||reservado24(q)||sinRegistro45(q))return null
  const s=limpio(q)
  const t=n(s)
  if(!t||/\b(?:pausa|no aprendas|solo escucha|esto es privado|no analices|no registres)\b/.test(t))return null
  const ultimo=anterior?.resultado
  if(ultimo&&/^(?:y |pero )?(?:por que|como (?:lo )?(?:comprobaste|verificaste|calculaste|dedujiste|sabes)|que se conserva|como llegaste a eso|explicalo)$/.test(t)){
   contexto=anterior
   return ultimo.prueba
  }
  if(ultimo&&/^(?:y |pero )?(?:donde|cuando|como|en que|por que) (?:se rompe|falla|deja de funcionar|no sirve)(?: la (?:regla|comparacion|analogia)| el patron| eso)?$/.test(t)){
   contexto=anterior
   return ultimo.limite
  }
  const med=medir(s)
  let r=null
  if(anterior?.orden)r=secuencia(s,anterior.orden)
  if(!r&&anterior?.lote)r=validarLote(s,anterior.lote)
  if(!r&&med.datos.length){
   r=balance(s,t,anterior,med)||resolverEscala(s,t,anterior,med)
  }
  if(!r&&comparar.test(t)&&!/\b(?:no|nunca|sin|falso|ninguno|ninguna)\b/.test(t)){
   const dos=pareja(s)
   const propios=funcionesDeclaradas(q.split(/[¿?]/u)[0])
   const datos=dos.length?dos:propios.length?propios:anterior?.funciones
   if(datos?.length){
    // Un par de nombres nuevos no puede heredar el sujeto de otra pregunta.
    const menciona=datos.some(x=>t.includes(n(x.nombre)))
    if(dos.length||propios.length||menciona||!/\b(?:entre|a un|con un|el|la|los|las) [a-zñ]+ (?:y|con|al|a)\b/.test(t))r=cruzar(datos)
   }
  }
  if(r){contexto={resultado:r,referencia:r.referencia};return r.texto}
  if(!/[?¿]/.test(q)&&!/\b(?:no|nunca|sin saber|correccion|corrijo|quiza)\b/.test(t)){
   const escalaDetectada=escala(t)
   const ref=med.datos.length===2&&!med.malas&&med.datos.every(x=>x.u&&x.num>0)&&relacionMedible.test(t)&&!datosImprecisos.test(t)&&!/\b(?:por|cada) (?:hora|minuto|segundo|dia|mes|semana)\b/.test(t)?med.datos:null
   contexto={orden:disciplina(t),escala:escalaDetectada,lote:contenedor(s),balance:!med.datos.length&&sentidoFlujo(t),referencia:ref,fijo:homogeneo.test(t),funciones:funcionesDeclaradas(q)}
  }
  return null
 }
 return {turno,borrar}
}

