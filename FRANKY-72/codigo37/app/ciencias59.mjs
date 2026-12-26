// El diálogo consulta el catálogo y la memoria, luego selecciona un método.
// Los datos de valoración viven fuera de la aplicación.
import {ventana60} from './ventana60.mjs'
import {indicios60,lectura60} from './lectura60.mjs'
import {crearClases60} from './clases60.mjs'
import {listaPublica60} from './reutilizar60.mjs'
import {normalPublica60} from './patrones60.mjs'
import {pistasExplicitas60,asociador60} from './asociador60.mjs'
import {crearEnlace60,ayuda60} from './enlace60.mjs'
import {readFileSync} from 'node:fs'
import {resolverAdicionalMat59} from './ampliacionMat59.mjs'
import {resolverAdicionalFis59} from './ampliacionFis59.mjs'
import {resolverAdicionalBio59} from './ampliacionBio59.mjs'
import {resolverAdicionalQui59} from './ampliacionQui59.mjs'
import {conceptosIndicios59,porIndicios59,ambiente59} from './indicios59.mjs'
import * as mundo from './razonarVida59.mjs'
import {conceptosFisica59,resolverFisica59,continuarFisica59,agruparCifras59} from './fisica59.mjs'
import {conceptosMatematica59,resolverMatematica59,continuarMatematica59} from './matematica59.mjs'
import {conceptosVida59,resolverVida59} from './vida59.mjs'
import {conceptosQuimica59,resolverQuimica59,continuarQuimica59} from './quimica59.mjs'
import {conceptosEcologia59,resolverEcologia59} from './ecologia59.mjs'
import {resolverCadena59} from './encadenar59.mjs'
import {resolverDimensiones59} from './dimensiones59.mjs'
import {conceptosEstadistica59,resolverEstadistica59} from './estadistica59.mjs'
import {crearPractica59,magnitudDesconocida59} from './practicar59.mjs'
import {conceptosMetodo59} from './metodo59.mjs'
import {pistas59,puentes59} from './puentes59.mjs'
import {crearIndice59,fichasPrevias59,normal59,terminos59,areas59,area59} from './indice59.mjs'
import {crearEstudio59,etiquetaSegura59} from './estudio59.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {definiciones57} from './memoria28.mjs'

let catalogo
export function catalogo59(){
 if(!catalogo){
  const viejo=JSON.parse(readFileSync(new URL('./datos/curso10.json',import.meta.url),'utf8'))
  const temas=[...conceptosFisica59,...conceptosMatematica59,...conceptosVida59,...conceptosQuimica59,...conceptosMetodo59,...conceptosEcologia59,...conceptosEstadistica59,...conceptosIndicios59,...mundo.ampliacionVida59,...fichasPrevias59(viejo)]
  catalogo=crearIndice59(temas,pistas59,puentes59)
 }
 return catalogo
}

let ampliado
export function catalogo60(){
 if(!ampliado){
  const nuevos=[
   {id:'astro60-planeta',area:'ciencias',nombre:'planeta',alias:['planeta del sistema solar'],
    explicacion:'En el sistema solar, un planeta orbita el Sol, tiene suficiente gravedad para ser casi esférico y domina gravitacionalmente su zona orbital.',
    ejemplo:'La Tierra es un planeta. La Luna es un satélite natural de la Tierra.',
    limite:'Dominar una zona orbital permite compartirla con objetos pequeños. Los planetas alrededor de otras estrellas requieren una definición más amplia.',
    conexiones:['sistema solar','órbita','exoplaneta'],fuente:'https://science.nasa.gov/exoplanets/what-is-a-planet/'},
   {id:'astro60-exoplaneta',area:'ciencias',nombre:'exoplaneta',alias:['planeta extrasolar'],
    explicacion:'Un exoplaneta es un planeta situado fuera de nuestro sistema solar. La mayoría de los conocidos orbitan otras estrellas.',
    ejemplo:'Si un planeta pasa delante de su estrella desde nuestra perspectiva, puede producir una disminución periódica de su brillo.',
    limite:'Una disminución del brillo por sí sola admite otras explicaciones y necesita confirmación. Detectar un planeta tampoco demuestra que haya vida.',
    conexiones:['planeta','estrella','órbita'],fuente:'https://science.nasa.gov/exoplanets/facts/'}
  ]
  ampliado=crearIndice59([...catalogo59().porId.values(),...nuevos],pistas59,puentes59)
 }
 return ampliado
}

export const ayuda59=[
 'FRANKY 70 · Ciencias y aprendizaje sin conexión',
 '/ciencias · elige una materia. /ciencias biología · consulta su índice.',
 '«Explícame la inercia», «Conecta fotosíntesis con respiración celular», «Dame un ejemplo», «¿Cuándo deja de servir?» o /fuente59.',
 '«Calcula la energía cinética de 4 kg a 5 m/s», «¿Y con 9 m/s?» o «Deriva 3x² + 1».',
 '«Cuando diga empujón del barco me refiero a fuerza neta». También vale /aprender59 empujón del barco = fuerza neta.',
 '«Aprende la regla nube: 1→4, 2→7, 3→10». Espera una predicción, da el resultado real para esa entrada y repite con otra distinta. Después prueba «Calcula nube con 12».',
 '/memoria59 · revisa el hilo. /red59 · examina la red. /guardar59 · conserva las pistas y reglas comprobadas. /olvidar59 nube · retira una.',
 '«Deduce por dimensiones la energía con masa y velocidad» o «Comprueba dimensiones de fuerza = masa × velocidad».',
 '/huecos59 · revisa dudas del hilo. /reto59 química · practica una definición. /respuesta59 · contrasta tu respuesta con los nombres registrados.',
 'Para probar un verbo inventado, di «Para mí lumar significa guardar» y pregunta «¿Qué significa lumarán?».',
 'Las pruebas apoyan una hipótesis limitada. Nunca convierto una predicción mía en dato de entrenamiento.'
].join('\n')
const metodos=[resolverDimensiones59,resolverEcologia59,resolverEstadistica59,resolverVida59,resolverQuimica59,resolverCadena59,resolverFisica59,resolverMatematica59].filter(Boolean)
export function resolver59(q,preferido=null){
 if(q.length>900||/[\r\n]/.test(q))return null
 let incompleto=null
 for(const resolver of preferido?[preferido]:metodos){
  const solucion=resolver(q)
  if(solucion?.respuesta)return {...solucion,resolver}
  if(solucion?.duda&&[resolverCadena59,resolverEcologia59,resolverEstadistica59,resolverDimensiones59].includes(resolver))return {...solucion,resolver}
  if(solucion?.duda&&!incompleto)incompleto={...solucion,resolver}
 }
 return incompleto
}

import {escalar59,variar59,reemplazar59} from './seguimiento59.mjs'
const limpiar=q=>normal59(q).replace(/^(?:(?:pues|pz|bro|oye|hola|franky|a ver|ahora|entonces|bueno|dime|me explicas|explicame|me puedes explicar|puedes explicarme|que se entiende por|que sabes (?:sobre|de)|que sabes|que significa|que es|que son|hablame de|quisiera saber|quiero saber|define|explica|para que (?:sirve|sirven)|como funciona|cual es|el|la|los|las|un|una|unos|unas|y|del|de|al) )+/,'').replace(/ (?:por favor|porfa|facil|en palabras simples|con un ejemplo|sin palabras dificiles|paso a paso|en pocas palabras|xd)$/,'')
const neutros=/^(?:masa|peso|pendiente|razon|lava|estrella|lluvia|caida|potencial|signo|pila|camino|sentido|direccion|espacio|vacio|onda|ley|orden|radio|sol|luna|tierra|energia|temperatura|agua|sal|onda|trabajo|tiempo|funcion|limite|fuerza|media|promedio|moda|serie|cambio|estado|control|error|valor|resultado|espacio|observacion|velocidad|periodo|presion|luz|calor|corriente|potencia|distancia|volumen|area|movimiento|orden|sistema|fase|medio|variable|celula|base|nucleo|adaptacion|frecuencia|origen|vida|informacion|carga|memoria|reproduccion|evolucion|modelo|evento|relacion|poblacion|comunidad|escala|elemento|producto|dato|muestra|campo|futuro|mezcla|solucion|especie|grupo|plano|cadena|ley|orbita|aceleracion|animal|planta|color|presente|ciencia|espécimen|circulo|biologia|fisica|ciencias|quimica|matematica)$/
const intencion=/\b(?:que es|que (?:son|hace|significa|funcion|sabes|pasa|sirve|diferencia|ocurre|provoca|produce|relacion|causa|hacen|tiene|hay|tipo)|por que|porque|para que|me cuentas|como |cuando |donde |cual(?:es)? |cuanto |explica|explicame|ayudame a entender|quiero entender|quiero saber|hablame|dime|describe|define|diferencia|cuentame|conecta|relaciona|distingue|compara|ensename|dame un ejemplo|ejemplo de|definicion|demuestra|es cierto|es verdad|puede|pueden)\b/
const comparar=/\b(?:vs|versus|frente a|distint[oa]s?|diferenc\w*|disting\w*|compar\w*|parec\w*|lo mismo|igual|es igual|relaci\w*|en comun|vincul\w*|conec\w*|interactu\w*|demuestr\w*|implica|une|enlaza\w*)\b/
const noEntrar=/^(?:borra|olvida|elimina|otra cosa|cambiemos|cambia de tema|nuevo tema|mi nombre|ya no|recuerdas|recuerda que|te acuerdas|me llamo|anota|aprende que|en mi historia|en mi cuento|que te dije|que te conte|segun el cuento|guarda que|hoy aprendi|yo soy|repite|califica|traduce|conjuga|plural de|singular de|inventa|escribe|crea|registra)\b/
const peticionNumerica=/\b(?:calcula\w*|obten|halla|cuant[oa]s?|cual es el valor|determina|resuelve|evalua|convierte|deriva|simplifica)\b/
const nombreFuente=f=>f.nombre+' · '+f.fuente
function relacion(i,a,b){
 const pasos=i.camino(a,b)
 const detalle=pasos.length===1&&pasos[0].texto
 if(detalle)return detalle
 const contenido=a.nombre+' · '+a.explicacion+'\n'+b.nombre+' · '+b.explicacion
 if(!pasos.length)return contenido+'\nNo encontré una conexión directa respaldada en mis fichas.'
 const ruta=[a.nombre,...pasos.map(p=>p.hasta.nombre)].join(' → ')
 const ideas=pasos.map(p=>p.texto).filter(Boolean)
 return contenido+(pasos.length>1?'\nRuta de estudio · '+ruta+'.':'')+(ideas.length?'\n'+ideas.join(' '):'')+(pasos.length>1?'\nEsa ruta conecta los temas. Por sí sola no demuestra una causa.':'')
}
function catalogar(i,s=''){
 const a=area59(s)
 if(!a){
  const grupos=Object.entries(areas59).map(([k,v])=>v+' · '+[...i.porId.values()].filter(f=>f.area===k).length+' fichas')
  return [...grupos,'En total son '+i.porId.size+' fichas, incluidas las del curso anterior. Algunos temas tienen más de una explicación.','Prueba /ciencias física o /ayuda59 para ver cómo enseñarme.'].join('\n')
 }
 const lista=[...i.porId.values()].filter(f=>f.area===a)
 return [areas59[a]+' · '+lista.length+' fichas',...Array.from(new Set(lista.map(x=>x.nombre))).sort((x,y)=>x.localeCompare(y,'es')).reduce((filas,x,j)=>{const n=Math.floor(j/6);filas[n]=(filas[n]?filas[n]+' · ':'')+x;return filas},[])].join('\n')
}
function buscarDefinicion(i,q,p,e){
 if(!e||!p)return null
 const n=' '+normal59(q)+' '
 const definiciones=definiciones57(e,p)
 for(const v of definiciones){
  const t=normal59(v.tema)
  if(t.length>2&&n.includes(' '+t+' '))return v
 }
 return null
}
function destacar(f,n){
 if(/\b(?:fuentes?|referencias? de|referencias? para|de donde lo sabes|de donde sacas)\b/.test(n))return nombreFuente(f)
 if(/\b(?:ejemplo|ejemplos|ejemplifica|caso concreto)\b/.test(n)&&!/\b(?:que|como|explica|explicame)\b/.test(n))return f.ejemplo
 if(/\b(?:condiciones|excepciones|limites|limitaciones|cuando falla|cuando (?:no|deja))\b/.test(n))return f.limite
 const extra=/^(?:por que|porque|que hace que|a que se debe|como se explica) /.test(n)||/\b(?:ejemplo|ejemplos|ejemplifica|caso concreto|concreto|ilustra|mas detalles|aplicacion)\b/.test(n)
 const completo=/\b(?:a fondo|en detalle|todo sobre|con detalle|a profundidad|paso a paso|amplia)\b/.test(n)
 return f.nombre+' · '+f.explicacion+((extra||completo)?'\n'+f.ejemplo:'')+(completo?'\n'+f.limite+'\n'+f.fuente:'')
}
function resolverTema(i,txt){
 const nombre=limpiar(txt)
 return i.porNombre(nombre)??i.porNombre(txt)
}
const preguntaVacia=/^(?:y |ahora |entonces |a ver |pero |oye )*(?:me (?:das|pones|darias) |puedes darme |dame |da |ponme |pon |muestrame |quiero |me puedes dar |explicame )?(?:otro |otra |algun |un |una |sus |el |la |las |los )?(?:ejemplos?|ejemplo (?:simple|concreto|de eso|de la vida (?:real|cotidiana)|sencillo|practico)|en la vida real|aplicacion|caso (?:concreto|real)|como se aplica|como funciona|para que sirve|fuentes?|que fuente usaste|que fuente tienes|como lo sabes|de donde (?:lo )?(?:sacaste|sacas|sabes|sale|viene)(?: eso| ese dato)?|referencias?|bibliografia|como llegaste a eso|por que|como lo calculaste|formula|procedimiento|datos|en que te basas|como llegaste al resultado|limites?|limitaciones?|que limitaciones tiene|alguna limitacion|bajo que condiciones|cuando (?:falla|deja de (?:funcionar|valer|cumplirse|servir)|no (?:se cumple|funciona|aplica|sirve|se aplica|es valido|es valida))|que mas|mas detalles|dime mas|sigue|mas (?:simple|facil|sencillo)|explicamelo mas facil|en palabras (?:simples|sencillas)|explicamelo|otra vez|con que (?:se conecta|se relaciona)|que temas se relacionan)(?: porfa| por favor)?$/

export function crearCiencias59(){
 const practica=crearPractica59(),clases=crearClases60(),ventana=ventana60()
 let motor,indice,enlace,previa=null,pendiente='',espera=null,porCorregir=''
 function iniciar(){
  if(!motor){indice=catalogo60();motor=crearEstudio59(indice);enlace=crearEnlace60(indice)}
  return motor
 }
 function validar(datos,rutas){if(datos!==undefined||rutas!==undefined)iniciar().validar(datos,rutas)}
 function soltar(){previa=null;pendiente='';espera=null;porCorregir=''}
 function borrar(){clases.borrar();ventana.borrar();enlace?.borrar();soltar();motor?.borrar();practica.borrar()}
 function responder(r,q,etiqueta=''){
  if(r?.duda){
   previa=null;espera={q,resolver:r.resolver};pendiente=''
   const tema=indice.detectar(q)[0]?.f.nombre
   if(tema)practica.hueco(tema,'faltan datos compatibles para aplicar el método')
   return r.duda
  }
  const f=indice.porNombre(r.tema)||indice.detectar(q)[0]?.f
  practica.atendido(f?.nombre)
  if(f&&etiqueta)enlace.cargar(q,f)
  enlace.confirmar(f,r,q)
  previa={q,resolver:r.resolver,r,f,temas:f?[f]:[]};pendiente='';espera=null
  return etiqueta+r.respuesta
 }
 function consultar(f,n,pista='',q=''){
  previa={q:n,f,temas:[f]};espera=null
  enlace.ficha(f)
  pendiente=q&&etiquetaSegura59(q)?q:''
  return pista+destacar(f,n)
 }
 function conectar(a,b){
  previa={q:a.nombre+' '+b.nombre,f:b,temas:[a,b]};pendiente='';espera=null
  const mapa=indice.camino(a,b)
  if(!mapa.some(t=>t.texto)){
   const evidencia=indicios60(indice,a,b)
   if(evidencia&&(!mapa.length||evidencia.temas.length===2)){
    previa.temas=evidencia.temas
    return a.nombre+' y '+b.nombre+'. '+evidencia.texto
   }
  }
  return relacion(indice,a,b)
 }
 function origen(){
  if(previa?.r?.fuentes?.length)return [...new Set(previa.r.fuentes)].join('\n')
  if(previa?.r?.fuente)return previa.r.tema+' · '+previa.r.fuente
  if(!previa?.temas.length)return 'Primero consultémoslo en una ficha o en un cálculo. Prueba «¿Qué es la inercia?».'
  return previa.temas.map(nombreFuente).join('\n')
 }
 function retomar(n){
  const {r,f}=previa
  if(/\b(?:fuentes?|referencias?|bibliografia|como lo sabes|de donde|en que te basas)\b/.test(n))return origen()
  if(r&&/\b(?:por que|calculaste|datos|formula|procedimiento|llegaste)\b/.test(n)){
   return [r.metodo,r.datos?.length?'Datos · '+r.datos.join(', '):'',r.respuesta].filter(Boolean).join('\n')
  }
  if(!f)return r?.respuesta||null
  if(/\b(?:limite|limites|limitacion|limitaciones|falla|condiciones|deja de|no )\b/.test(n))return f.limite
  if(/\b(?:relaciona\w*|conecta\w*)\b/.test(n)){
   const vecinos=indice.vecinos(f)
   if(!vecinos.length)return 'No tengo otra ficha directamente conectada con este concepto.'
   const e=vecinos.find(x=>indice.camino(f,x,1)[0]?.texto)||vecinos[0]
   return relacion(indice,f,e)
  }
  if(/\b(?:ejemplo|ejemplos|concreto|caso|facil|simple|sencillo|simples|sencillas|real|aplicacion|aplica)\b/.test(n))return f.ejemplo
  if(/\b(?:mas|sigue)\b/.test(n))return f.ejemplo+'\n'+f.limite
  return f.explicacion
 }

 function turno(q,{perfil:p,estado:e,save,omitir=false,personal=()=>false}){
  if(q==='/ayuda60')return ayuda60
  if(q==='/nuevo'){borrar();return null}
  q=q.replace(/^\/(guardar|memoria|olvidar|fuente|huecos)60(?=$| )/,(_,orden)=>'/'+orden+'59')
  if(q==='/ayuda59')return ayuda59
  if(q==='/criterio59')return 'Las explicaciones proceden de fichas, los cálculos siguen métodos explícitos y una hipótesis necesita dos controles nuevos antes de guardarse. Un dato contrario la suspende. Para ver la fuente usa /fuente59.'
  const esRegla=/^(?:\/regla59|(?:aprende|deduce|descubre|te enseño|infiere)(?: la| una)? (?:regla|funci[oó]n|secuencia)(?: llamada)?) +[a-záéíóúñ]+[ :]+[-–−\d =→>,.;]+$/iu.test(q)
  const comando=q.startsWith('/')
  if(omitir||q.length>1200||/[\r\n]/.test(q)){
   soltar();clases.borrar();ventana.borrar();enlace?.borrar();motor?.cambiarTema()
   return null
  }
  if(q==='/puentes60'){
   iniciar()
   const g=lectura60(indice)
   return 'Examiné '+g.fichas+' fichas principales. Encontré '+g.aristas+' pares por mención del título en una explicación o ejemplo. '+g.cruces+' cruzan áreas y '+g.nuevos+' no eran vecinos directos. Son pistas de lectura. Al preguntar por dos temas doy prioridad a una explicación explícita. Prueba «Conecta exoplaneta con estrella» y luego /fuente60.'
  }
  if(!omitir&&/^\/(?:mapa|estudio|hilo)60$/.test(q)){iniciar();return enlace.comando(q)}
  if(comando&&!/^\/(?:(?:ayuda|criterio|regla|usar|memoria|aprender|olvidar|guardar|fuente|red|huecos|reto|respuesta)59|ciencias)(?:\s|$)/.test(q)){
   if(!/^\/(?:ayuda|continuidad|vida)$/.test(q)){soltar();clases.borrar();ventana.borrar();enlace?.borrar();motor?.cambiarTema()}
   return null
  }
  // «clave» puede formar parte del título académico completo. Se permite
  // exclusivamente una definición pública, sin retener ni aprender el texto.
  if(/^(?:que es |define |explicame )?(?:una |la )?especie clave$/.test(normal59(q))){
   iniciar();soltar()
   return consultar(indice.porNombre('especie clave'),'')
  }
  // Los enunciados astronómicos pueden contener más de ocho dígitos.
  // Sólo admitir cantidades seguidas de una unidad. No se guardan.
  const datoCosmico=/\baños?\s+luz\b/iu.test(q)&&/\b\d{8,16}\s*(?:km|kil[oó]metros?)\b/iu.test(q)
  const sinMagnitud=datoCosmico?q.replace(/\b\d{8,16}(?=\s*(?:km|kil[oó]metros?)\b)/giu,'0'):q
  // Una lista de palabras públicas puede decir «dirección» en sentido
  // geométrico. Se exige vocabulario de las fichas, sin números ni direcciones.
  let moderada=sinMagnitud
  if(/\bdirecci[oó]n\b/iu.test(q)&&pistasExplicitas60(normal59(q))&&/^[\p{L} ,¿?:.]+$/u.test(q)){
   const trozos=q.split(/[?:]/)
   const lista=trozos.at(-1).split(',').map(normal59)
   if(trozos.length===2&&lista.length>=4&&lista.length<=18&&lista.every(t=>/^\p{L}+$/u.test(t))){
    iniciar()
    const palabras=asociador60(indice)
    if(lista.every(t=>palabras.publica(t)))moderada=sinMagnitud.replace(/\bdirecci[oó]n\b/giu,'orientación')
   }
  }
  const publico=moderada.replace(/\bespecie clave(?=[?.,! ]*$)/iu,'especie ecológica')
  const filtrado=publico.replace(/\bdirecci[oó]n (?:del (?:avance|movimiento|desplazamiento|empuj[oó]n|empuje)|de la (?:velocidad|aceleraci[oó]n|fuerza))\b/giu,'sentido del movimiento')
  const cinematica=/\d\s*(?:km\/h|m\/s)/iu.test(filtrado)?filtrado.replace(/\b(?:misma direcci[oó]n|direcci[oó]n contraria)\b/giu,'sentido de avance'):filtrado
  // El filtro de datos personales aplana los signos. Conservarlo salvo
  // pares matemáticos completos, cada entrada y cada salida acotadas.
  const paresPuros=/^(?:-?\d{1,7} *(?:→|=>|->) *-?\d{1,7} *[,;] *){1,11}-?\d{1,7} *(?:→|=>|->) *-?\d{1,7} *(?:[.?;,] *[¿ ]*(?:y |ahora )?(?:(?:qu[eé] (?:sale|da|devuelve|obtienes) |cu[aá]nto da )?(?:para|con|si entra) +-?\d{1,7})?\??)?$/iu.test(q)
  if(!esRegla&&((reservado24(normalPublica60(listaPublica60(cinematica)))&&!paresPuros)||sinRegistro45(q))){
   soltar();clases.borrar();ventana.borrar();enlace?.borrar();motor?.cambiarTema()
   return null
  }
  const anteriores=ventana.registrar(q)
  q=agruparCifras59(q)
  const n=normal59(q)
  const estudiar=iniciar()
  if(q==='/fuente59')return origen()
  if(q==='/huecos59')return practica.resumen()
  if(/^\/reto59(?:\s|$)/.test(q))return practica.preparar(q,indice)
  if(/^\/respuesta59(?:\s|$)/.test(q))return practica.evaluar(q,indice)
  if(/^\/ciencias(\s|$)/.test(q))return catalogar(indice,q.slice(9).trim())
  if(q==='/red59'){
   const r=estudiar.estado(p)
   return 'Red de asociaciones de la edición 11 · '+r.topics+' fichas, '+r.deck+' expresiones de práctica, '+r.turnsReviewed+' presentaciones y '+r.updates+' ajustes. Hay '+r.links+' conexiones del catálogo y '+r.userLinks+' personales en este espacio. Estas cifras cuentan trabajo interno. No miden dominio.'
  }
  if(q==='/memoria59')return estudiar.revisar(p)
  if(q==='/guardar59')return estudiar.recordar(p,save)
  if(/^\/olvidar59(?:\s|$)/.test(q)){soltar();clases.borrar();ventana.borrar();enlace.borrar();return estudiar.olvidar(q.slice(10).trim(),p,save)}
  // Retomar por un nombre inequívoco vuelve a la regla de su registro.
  const volver=q.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0]).replace(/[¿?.!,;:«»]/gu,' ').replace(/ +/g,' ').trim().match(/^(?:y |ahora )?(?:volvamos a|volviendo a|regresemos a|regreso a|retomemos|recuerdas|te acuerdas de|vuelve a|regresa a|retoma) (?:la |mi )?(?:(regla|funcion|combinacion|ruta) )?([a-zñ]{3,24}) (?:que (?:da|predices|sale|predice|resultado da)|cuanto (?:da|sale|vale|daria)|calculala|prueba|y) (?:para |con |si entra |cuando entra )(-?\d{1,7})$/u)
  const regla=estudiar.regla(volver?'Calcula '+volver[2]+' con '+volver[3]:q,p,save)
  if(volver&&volver[1]&&regla===null){soltar();enlace.abandonar();return 'No tengo registrada esa '+volver[1]+' en este hilo o perfil. Dame sus ejemplos para recuperarla.'}
  if(regla!==null){soltar();enlace.abandonar();return regla}
  if(listaPublica60(q)!==q&&reservado24(cinematica)){soltar();return 'Para buscar una regla necesito al menos tres pares de listas y resultados enteros.'}
  if(paresPuros&&reservado24(cinematica)){soltar();return '¿Qué regla quieres comprobar? Puedes enseñarme los pares con «Aprende la regla…».'}
  if(/^\/(?:regla|usar)59\b/.test(q))return 'No tengo una regla aplicable con ese nombre y esa entrada. Revisa /memoria59 o /ayuda59.'
  const raw=q.replace(/[«»“”"]/gu,'').replace(/[.?! ]+$/,'')
  const enseña=raw.match(/^\/aprender59 +(.+?)\s*(?:=|→|->)\s*(.+)$/iu)||
   raw.match(/^(?:recuerda que |guarda que )?(?:cuando (?:yo )?(?:diga|digo|te diga)|si (?:yo )?digo|para mi|para mí|en mi idioma|en mis palabras)[ ,]+(.+?)[, ]+(?:me refiero (?:a|al)|significa|es otra forma de decir|quiero decir|quiere decir|equivale a|entiende|piensa en|es mi forma de decir) +(.+)$/iu)
  const corrige=pendiente&&raw.match(/^(?:(?:ah|no|perd[oó]n|bueno|en realidad|m[aá]s bien)[ ,]+)*(?:me (?:refer[ií]a|refiero) (?:a|al)|quise decir|quer[ií]a decir|hablaba de|era|quise preguntar por) +(.+)$/iu)
  if(enseña||corrige){
   const texto=enseña?.[1]||pendiente
   const destino=enseña?.[2]??corrige[1]
   // Resuelve una segunda pista contra la ficha original, sin encadenar texto libre.
   const directa=resolverTema(indice,destino)
   const anterior=!directa&&enseña?estudiar.buscar(destino,p):null
   const f=directa||(anterior?.f&&reemplazar59(destino,anterior)===anterior.f.nombre?anterior.f:null)
   if(f&&!(corrige&&f.legado)&&!personal(texto)&&!buscarDefinicion(indice,texto,p,e)){
    const r=estudiar.asociar(texto,f,p,save,/^(recuerda|guarda) que /i.test(q))
    const pendienteOriginal=corrige&&porCorregir
    soltar()
    if(/^(?:Relacioné|Actualicé)/.test(r)){
     practica.atendido(texto);enlace.borrar()
     if(pendienteOriginal){
      const pista=estudiar.buscar(pendienteOriginal,p)
      const consulta=pista?.f===f&&reemplazar59(pendienteOriginal,pista)
      const calculo=consulta&&resolver59(consulta)
      if(calculo?.respuesta)return responder(calculo,consulta,r+'\nRetomo el problema anterior. ')
     }
     previa={f,temas:[f]}
     return r+(corrige?'\n'+f.explicacion:'')
    }
    return r
   }
   if(comando)return 'Usa una expresión nueva y el título de una ficha. Puedes consultar /ciencias.'
  }
  if(comando)return 'Consulta /ayuda59 para ver las órdenes y sus argumentos.'
  pendiente='';porCorregir=''
  const deduccion=clases.turno(q,e&&p?definiciones57(e,p):[])
  if(deduccion){soltar();enlace.abandonar();enlace.desdeClase(clases.medida());estudiar.cambiarTema();return deduccion}
  if(personal(q)){soltar();enlace.borrar();return null}
  estudiar.cambiarTema()
  if(!datoCosmico){
   const continuacion=ventana.resolver(q,anteriores)
   if(continuacion){
    soltar();enlace.abandonar();return continuacion
   }
   const via=enlace.analizar(q,previa,s=>{
    const frase=s.replace(/^(?:el|la|los|las|mi|un|una) /,'')
    const pista=estudiar.buscar(frase,p)
    if(!pista?.f)return null
    const cambio=reemplazar59(frase,pista)
    return cambio&&[pista.f.nombre,'fuerza neta','corriente eléctrica'].includes(cambio)?pista.f:null
   })
   if(via?.pistas)return consultar(via.pistas,'','','')+'\nEs mi mejor coincidencia con las pistas.'
   if(via?.consulta)return consultar(via.consulta,n,'',limpiar(q))
   if(via?.par)return conectar(...via.par)+(via.enUso?'\nPuedo mostrarte la combinación en «'+via.enUso+'». Pídeme un ejemplo.':'')
   if(via?.texto){
    const f=via.f||indice.porNombre(via.tema)
    const r={tema:via.tema,respuesta:via.texto,metodo:via.razon,fuente:via.fuente||f?.fuente}
    if(Number.isFinite(via.valor)){r.valor=via.valor;r.unidad=via.unidad}
    previa={q,r,f,temas:f?[f]:[],propia60:true}
    espera=null
    if(f)practica.atendido(f.nombre)
    return via.texto
   }
   if(via?.sugerencia){
    const a=via.sugerencia
    if(a.coinciden.length>=3&&a.cobertura>=.7&&a.margen>=1.4 || a.fraccion>=.7&&a.cobertura>=.8&&a.margen>2){
     const explicacion=consultar(a.f,n,'',limpiar(q))
     return explicacion+'\nLa propongo por las coincidencias con mis fichas. Puedes corregirme si pensabas en otra.'
    }
   }
  }
  const solicitudLiteral=n.match(/^(?:que es|define|que son|explicame) (.+)$/)
  if(solicitudLiteral){
   const directoPorTitulo=indice.exactos(solicitudLiteral[1]).find(f=>normal59(f.nombre)===solicitudLiteral[1])
   if(directoPorTitulo)return consultar(directoPorTitulo,n,'',solicitudLiteral[1])
  }
  if(!datoCosmico&&q.length<=740&&(q.includes('?')||/^(?:explica|explicame|dime|calcula|por que|que |como |cual |cuant[oa]|si |en |ahora |y )/.test(n))){
   for(const resolver of [resolverAdicionalFis59,resolverAdicionalMat59,resolverAdicionalBio59,resolverAdicionalQui59]){
    const solucion=resolver(q,previa)
    if(solucion?.respuesta||solucion?.duda){
     const contexto=previa?{q:previa.q,r:previa.r&&{valor:previa.r.valor,unidad:previa.r.unidad},f:previa.f}:null
     return responder({...solucion,resolver:texto=>resolver(texto,contexto)},q)
    }
   }
  }
  if(noEntrar.test(n)){soltar();return null}
  if(previa&&preguntaVacia.test(n))return retomar(n)
  if(previa?.q){
   for(const resolver of [continuarQuimica59,continuarMatematica59,continuarFisica59]){
    const nuevo=resolver(q,previa)
    if(nuevo)return responder({...nuevo,resolver},q)
   }
  }
  if(previa?.f){
   const cambio=escalar59(q,previa.f)
   if(cambio)return cambio
  }
  if(previa?.r&&!previa.propia60&&/\d/.test(q)){
   const nuevo=variar59(q,previa)
   if(typeof nuevo==='string')return nuevo
   if(nuevo){
    const r=resolver59(nuevo.q,nuevo.resolver)
    if(r)return responder(r,nuevo.q)
    return 'No pude recalcularlo manteniendo el resto de los datos. Dime el enunciado completo con las unidades.'
   }
  }
  if(espera&&/\d/.test(q)&&q.length<100&&!/[?¿]/.test(q)&&!/\b(?:otro|tema|olvida|no|pero|ayer|hoy)\b/.test(n)){
   const nuevo=espera.q.replace(/[.?!]+$/,'')+' con '+q
   const r=resolver59(nuevo,espera.resolver)
   if(r?.respuesta)return responder(r,nuevo)
  }
  espera=null
  const peticion=peticionNumerica.test(n),cifras=/\d/.test(q)
  const pregunta=intencion.test(n)||/[?¿]/.test(q)
  const definicion=buscarDefinicion(indice,q,p,e)
  if(definicion){
   if(cifras&&(peticion||pregunta)){
    const f=resolverTema(indice,definicion.v)
    const alias=f&&reemplazar59(q,{ws:normal59(definicion.tema).split(' '),f})
    const r=alias&&resolver59(alias)
    if(r?.respuesta)return responder(r,alias,'Según tu definición de «'+definicion.tema+'» uso '+f.nombre+'. ')
   }
   soltar();return null
  }
  const pista=estudiar.buscar(q,p)
  if(pista?.duda&&(peticion||pregunta))return pista.duda
  if(pista?.f){
   const nuevo=reemplazar59(q,pista)
   if(nuevo){
    const motivo='Por tu pista uso '+pista.f.nombre+'. '
    if(cifras||peticion){
     const solucion=resolver59(nuevo)
     if(solucion)return responder(solucion,nuevo,motivo)
    }
    const otro=comparar.test(n)&&indice.detectar(nuevo).find(x=>x.f.id!==pista.f.id)?.f
    if(otro)return conectar(pista.f,otro)
    if(!cifras)return consultar(pista.f,n,'Por tu pista · ',limpiar(q))
   }
  }
  const requiereMetodo=cifras||peticion||pregunta&&q.length>55||/[+×=^²³⁰¹⁴⁵⁶⁷⁸⁹₀-₉]/.test(q)||/\b(?:promedio|derivad[ao]|integral|raiz|probabilidad|masa molar|formula|atomo|elemento|simbolo|numero atomico|tabla periodica|isotopos?|valencia|dimensionalmente|dimensional|dimensiones|simpson|shannon|regresion|biodiversidad|correlacion de pearson|periodo|grupo|cuant[ao]s?|nivel trofico|cadena (?:alimentaria|trofica)|hemisferio|estacion|ano[s]? luz|velocidad de la luz|elevado|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|veinte|cien|mil)\b/.test(n)
  if(!comando&&q.length<=740){
   const extras=[ambiente59,mundo.razonarVida59,porIndicios59].filter(Boolean)
   for(const metodo of extras){
    const r=metodo(q,previa,indice)
    if(r?.respuesta||r?.duda){
     if(datoCosmico){soltar();return r.respuesta??r.duda}
     return responder({...r,resolver:texto=>metodo(texto,null,indice)},q)
    }
   }
  }
  const directo=requiereMetodo?resolver59(q):null
  if(datoCosmico){soltar();return directo?.respuesta||directo?.duda||null}
  if(directo?.respuesta)return responder(directo,q)
  const area=Object.keys(areas59).find(k=>n.includes('en '+k)||n.startsWith(k+' '))
  const limpio=limpiar(q)
  const exacto=indice.porNombre(limpio,area)
  const hits=indice.detectar(q,{area}).filter(x=>!(
   x.frase==='funcion'&&/\b(?:que|cual es la) funcion (?:tiene|cumple|desempena|hace|realiza|de la|del)\b/.test(n)||
   x.frase==='masa'&&/\bmasa (?:de pan|de maiz|para)\b/.test(n)||
   x.frase==='media'&&/\b(?:hora|una|de la|la de) media\b/.test(n)||
   x.frase==='tiempo'&&/\b(?:hace|cuanto|con el) tiempo\b/.test(n)
  ))
  const explicito=!!(exacto&&(!neutros.test(limpio)||pregunta)&&!(exacto.legado&&/^fisica ficha /.test(n)))
  if(directo?.duda&&(cifras||peticion||!explicito&&!pregunta))return responder(directo,q)
  if(hits.length&&comparar.test(n)&&!cifras){
   const [a,b]=hits.map(x=>x.f)
   if(a&&b&&(pregunta||/^(?:diferencia|compara|relaciona|conecta|vincula|une|enlaza|distingue) /.test(n)||/\b(?:vs|versus)\b/.test(n)))return conectar(a,b)
   if(previa?.f&&a.id!==previa.f.id&&/^(?:y |que relacion tiene |como se (?:relaciona|conecta)|en que se diferencia|que tiene que ver|comparal[oa]|conectal[oa]|relacional[oa])/.test(n))return conectar(previa.f,a)
  }
  const principal=hits.find(x=>x.f===exacto)||hits.find(x=>x.frase.includes(' '))||hits[0]
  if(cifras&&(peticion||pregunta)&&!explicito){
   const sinNombre=magnitudDesconocida59(q,indice)
   if(sinNombre){
    soltar()
    pendiente=sinNombre;porCorregir=q
    practica.hueco(pendiente,'me falta reconocer la magnitud')
    return 'No tengo identificado «'+pendiente+'» como magnitud. ¿A qué concepto te refieres? Si me dices «Me refería a…», vuelvo a probar con los datos que diste.'
   }
   if(principal&&!neutros.test(principal.frase)&&peticion&& !/\b(?:por ciento|porcentaje)\b/.test(n)&&!q.includes('%')){
    soltar()
    practica.hueco(principal.f.nombre,'no encontré un cálculo aplicable')
    return 'Reconozco el tema «'+principal.f.nombre+'», pero no tengo un cálculo verificado para esos datos. ¿Qué magnitud buscas y qué unidades tiene cada dato?'
   }
   soltar();return null
  }
  if(explicito||principal&&(pregunta||/^(?:y|ahora|tengo una duda sobre|ejemplo de|fuentes? de|limites? de|definicion de)\b/.test(n))&&
     (!neutros.test(principal.frase)||area||/^(?:que (?:es|significa|son)|define|hablame de|explicame) (?:el |la |los |las |una? )?/.test(n)&&terminos59(n).length<=2)){
   if(!explicito&&principal&&!principal.frase.includes(' ')&&!area){
    const cercania=intencion.test(n)||/^(?:y |ahora |entonces |ejemplo de |fuentes? de |limites? de |definicion de )/.test(n)
    const personal=/\b(?:tu|yo|ellos|ellas|me dijo|mi amigo|mi amiga|mi hermano|nuestra|nuestro|estoy|segun el relato|historia|compramos|tengo que|antes de|me quede|me ocurrio|cuento|juego|pieza|deje|donde esta|quien)\b/.test(n)
    if(!cercania||personal&& !/^((?:que|como|para que) (?:es|funciona|sirve)|explicame|define) /.test(n)){soltar();return null}
   }
   if(principal?.alternas.length&&!area){
    const opciones=[principal.f,...principal.alternas].map(f=>f.nombre+' ('+areas59[f.area]+')')
    soltar()
    return 'Hay varios sentidos posibles. ¿Te refieres a '+opciones.join(' o ')+'?'
   }
   const f=exacto||principal.f
   if(!explicito&&principal?.frase.length<=3&&!/^(?:adn|arn|atp|ph|mol|ion|gas)$/.test(principal.frase)){soltar();return null}
   return consultar(f,n,'',limpio)
  }
  if(directo?.duda&&(peticion||pregunta))return responder(directo,q)
  soltar()
  if(pregunta&&!cifras&&etiquetaSegura59(limpio)){
   pendiente=limpio
   const rasgos=terminos59(limpio)
   if(rasgos.length>=2&&rasgos.length<=14&& !/\b(?:mi|mis|tu|tus|ayer|cuento|historia|aqui|nosotros|llevaba|dije|gusta|recordar|recuerdas|yo|tengo|tienes)\b/.test(n)){
    const [a,b]=indice.recuperar(limpio,{area})
    if(a&&a.coinciden.length>=2&&a.fuerte&&a.peso>(b?.peso||0)*1.28&&a.coinciden.length>=rasgos.length*.6){
     const pista=estudiar.sugerencia(limpio)
     if(pista?.f?.id===a.f.id)return consultar(a.f,n,'Por las palabras que usaste, podría tratarse de este tema. ',limpio)
    }
   }
  }
  return null
 }
 return {turno,validar,borrar,desdeTexto(s){enlace?.desdeTexto(s)},soltar(){soltar();clases.borrar();ventana.borrar();enlace?.borrar();motor?.cambiarTema()}}
}
