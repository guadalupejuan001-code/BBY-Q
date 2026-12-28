// Abstraer un caso consiste aquí en conservar relaciones y sustituir los
// elementos que ocupan cada papel. La sesión nunca ejecuta ni persiste texto.
import {raiz59} from './indice59.mjs'
const forma=s=>s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/g,v=>v.normalize('NFD')[0]).replace(/[¿¡]/g,' ').replace(/[\s]+/g,' ').trim()
const normal=s=>forma(s).replace(/[^a-zñ\d]+/g,' ').trim()
const cap=s=>s[0]?.toUpperCase()+s.slice(1)
const sinDatos='Necesito un ejemplo de origen y el caso nuevo. Dime qué entra, qué sale o qué función cumple cada parte.'
const error=mensaje=>({error:mensaje})
const controles={
 red:['Una red se describe con nodos y conexiones. Los nodos son las entidades y las conexiones permiten pasar de una a otra.','Tener la misma estructura no garantiza que circulen las mismas cosas, en las mismas direcciones o con la misma velocidad.'],
 coordinacion:['Ambos coordinan por medio de señales. Cada participante sabe cuándo le toca actuar o esperar.','El tipo de señal, la posibilidad de interpretarla y la forma de decidir los turnos pueden ser distintos.'],
 desarrollo:['Un comienzo pequeño puede dar lugar a algo más complejo si encuentra las condiciones necesarias.','La comparación no implica que haya el mismo proceso físico ni el mismo ritmo de crecimiento. Tampoco garantiza que se alcance el resultado.'],
 balance:['Una reserva cambia por lo que recibe menos lo que entrega.','Las cantidades deben referirse a la misma cosa y al mismo intervalo. Si la reserva se llena, se vacía o cambian los ritmos, hay que volver a calcular.'],
 etapas:['En una cadena, cada pieza debe cruzar todas las etapas. La de menor capacidad fija el máximo sostenido.','Se supone suministro suficiente y el mismo trabajo en cada etapa. Si hay rutas alternativas o pérdidas, hay que reconstruir el recorrido.'],
 paralelo:['Los canales independientes en paralelo pueden repartirse el trabajo. Sus capacidades se suman.','Si comparten una entrada limitada, la misma persona o una salida común más lenta, la suma puede ser inalcanzable.'],
 directa:['En una proporción directa, multiplicar la entrada por un factor multiplica la salida por ese mismo factor.','El factor debe mantenerse. Un cargo fijo, un umbral o una saturación pueden romper la proporción.'],
 inversa:['En una proporción inversa, al duplicar una cantidad se reduce la otra a la mitad. El producto se conserva.','El trabajo total y la eficiencia deben mantenerse. Repartir trabajo puede introducir esperas y coordinación.'],
 filtro:['Un criterio decide qué pasa y qué queda apartado.','El mecanismo y los errores de clasificación pueden ser distintos. Para comprobarlo habría que observar qué pasa y qué se retiene.'],
 transporte:['Algo circula por una vía entre puntos conectados. Una vía de capacidad limitada puede producir una espera.','No se puede copiar la velocidad ni el modo de transporte. Habría que medir las capacidades y ver si existen rutas alternativas.'],
 deposito:['Una reserva permite separar en el tiempo la llegada y el uso de un recurso.','La capacidad, las pérdidas y las unidades cambian. Habría que observar la reserva antes y después de una entrada o salida conocida.'],
 regulacion:['Se observa una variable, se compara con un objetivo y se actúa para reducir la diferencia.','Un retraso, una medida equivocada o una corrección excesiva pueden provocar oscilaciones. Habría que observar la respuesta a una desviación.']
}
const roles={
 red:['nodos o puntos','conexiones o enlaces'],
 coordinacion:['quien da la señal','quien la recibe','acción coordinada'],
 desarrollo:['punto de partida','condiciones para desarrollarse','resultado posible'],
 filtro:['selector','lo que pasa','lo que se aparta'],
 transporte:['vía','lo que circula','puntos conectados'],
 deposito:['reserva','recurso disponible','salida','entrada'],
 regulacion:['control','variable observada','acción correctora']
}
// Cada fila describe un único dominio por función. El emparejamiento se hace
// por posiciones homólogas del esquema, sin tabla de parejas de dominios.
const dominios={
 desarrollo:[
  ['semillas?|grano de maiz|bellota','una semilla','agua, temperatura y otras condiciones adecuadas','una planta'],
  ['ideas?|intuiciones?','una idea','preguntas, tiempo y pruebas','una propuesta desarrollada'],
  ['bocetos?|esbozos?','un boceto','ensayos y revisiones','una obra'],
  ['prototipos?|maquetas?','un prototipo','pruebas y correcciones','un diseño funcional'],
  ['aprendiz|principiante','un principiante','práctica y retroalimentación','una persona con destreza']
 ],
 filtro:[
  ['colador|tamiz|malla|cedazo','el colador','el líquido','los trozos grandes'],
  ['filtro de cafe|cafetera','el filtro de café','la bebida','los granos molidos'],
  ['filtro de agua|purificador de agua','el filtro de agua','el agua filtrada','ciertas impurezas'],
  ['(?:filtro de )?correo(?:s)?(?: electronico)?|email|antispam|spam','el filtro de correo','los mensajes aceptados','los mensajes sospechosos'],
  ['red de pesca|red del pescador|red pesquera','la red de pesca','los peces pequeños','los peces que no atraviesan la malla'],
  ['aduana|control de acceso|portero','el control de acceso','las entradas autorizadas','las entradas sin autorización'],
  ['membrana(?: celular)?|celula','una membrana selectiva','ciertas sustancias','otras sustancias'],
  ['buscador|busqueda|consulta de datos','el filtro de búsqueda','los registros que cumplen la condición','los demás registros']
 ],
 transporte:[
  ['carreteras?|autopistas?|calles?|trafico|carretera vial|red vial','las carreteras','los vehículos','las poblaciones'],
  ['red(?:es)?(?: de datos| de computadoras| de ordenadores| informatica[s]?| de internet)|internet|conexiones de red','los enlaces de la red','los paquetes de datos','los equipos'],
  ['venas?|arterias?|circulacion|vasos sanguineos|sistema circulatorio','los vasos sanguíneos','la sangre','el corazón y los tejidos'],
  ['tuberias?|acueducto|cañerias?|red de agua','las tuberías','el agua','los depósitos y los puntos de consumo'],
  ['trenes|ferrocarril|vias ferreas|red ferroviaria','las vías férreas','los trenes','las estaciones'],
  ['rutas? maritimas?|puertos?','las rutas marítimas','los barcos','los puertos'],
  ['rios?|cuenca fluvial','el cauce','el agua','los tramos del río']
 ],
 deposito:[
  ['bibliotecas?|libreria de prestamo','la biblioteca','el fondo de libros disponibles','los préstamos','las devoluciones'],
  ['aparcamiento|estacionamiento|parking','el estacionamiento','los lugares libres','la ocupación de lugares','la liberación de lugares'],
  ['panal|colmena','la colmena','las reservas de miel','el consumo de miel','la producción de miel'],
  ['presa|deposito|tanque|cisterna|embalse|tinaco','el depósito','el agua','el suministro de agua','el llenado'],
  ['bateria|pila recargable|acumulador','la batería','la energía disponible','el consumo o descarga','la recarga'],
  ['almacen|bodega|inventario|despensa','el almacén','las existencias','el despacho de productos','la reposición'],
  ['ahorros|cuenta bancaria|cuenta de ahorro|alcancia','la cuenta','el saldo','los pagos','los depósitos'],
  ['buffer|bufer|cola de mensajes|memoria intermedia','el búfer','los datos pendientes','el procesamiento posterior','la llegada de datos']
 ],
 regulacion:[
  ['termostato|calefaccion','el termostato','la temperatura','encender o apagar la calefacción'],
  ['control de crucero|regulador de velocidad','el regulador del vehículo','la velocidad','ajustar la potencia'],
  ['flotador|valvula de nivel','la válvula con flotador','el nivel de agua','regular la entrada de agua'],
  ['riego automatico|riego inteligente','el controlador de riego','la humedad de la tierra','regular el riego'],
  ['control de inventario|reposicion automatica','el sistema de reposición','las existencias','ajustar los pedidos']
 ]
}
const conceptos=Object.entries(dominios).flatMap(([tipo,lista])=>lista.map(([k,...valores])=>({tipo,valores,re:new RegExp('\\b(?:'+k+')\\b','g')})))
function nombrar(frase,valor){
 const t=frase.normalize('NFC').replace(/[¿¡]/g,' ').replace(/\s+/g,' ').trim()
 const k=forma(t).indexOf(valor)
 return k===-1?valor:t.slice(k,k+valor.length)
}
function reconocidos(s){
 const t=forma(s)
 const candidatos=[]
 for(const {tipo,valores,re} of conceptos){
  for(const m of t.matchAll(re)){
   candidatos.push({desde:m.index,hasta:m.index+m[0].length,tipo,valores})
   if(candidatos.length>30)break
  }
 }
 // Se prefiere el nombre compuesto sobre una parte que pueda inducir otro sentido.
 const r=[]
 for(const z of candidatos.sort((a,b)=>a.desde-b.desde||b.hasta-a.hasta)){
  if(r.some(x=>x.hasta>z.desde||x.valores===z.valores))continue
  r.push(z)
 }
 return r
}
const recortarRol=s=>s.trim().split(/\s+(?:pero|mientras|cuando|aunque|entonces|ahora|para que|y luego|y ahora|que patron)\b/)[0].trim().slice(0,72)
const plantillaRole=(tipo,exp,s)=>{
 const m=forma(s).match(exp)
 if(!m)return null
 const valores=m.slice(1,4).map(recortarRol)
 if(valores.some(x=>!x||x.length>68)||valores[1]===valores[2])return null
 return {tipo,valores:valores.map(x=>nombrar(s,x))}
}
function relato(s){
 // Los complementos dan los papeles, aunque las palabras sean inventadas.
 if(/\b(?:no|nunca|tampoco|excepto)\b/.test(normal(s)))return null
 const t=s.normalize('NFC').replace(/^[^:]{1,60}:\s*/,'').replace(/^(?:en|para) [a-zñ ]{1,40},\s*/i,'').replace(/^(?:abstrae|aprende|extrae|transfiere|traslada|aplica)\b[^.;]{0,70}[.;]\s*/i,'')
 const reverso=plantillaRole('filtro',/(?:^|[,.:;] )([a-zñ ]{1,58}?) (?:retiene[n]?|rechaza[n]?|bloquea[n]?|descarta[n]?) ([a-zñ ]{1,65}?)(?:,? (?:y|pero)|,) (?:deja[n]? pasar|permite[n]?|admite[n]?|acepta[n]?) ([a-zñ ]{1,70})/,t)
 ||plantillaRole('filtro',/^en (un[a]? [a-zñ]{2,25}) ([a-zñ ]{1,55}?) quedan? (?:retenid[oa]s?|atrapad[oa]s?) y ([a-zñ ]{1,55}?) (?:pasa[n]?|atraviesa[n]?)\b/,t)
 if(reverso){
  const [selector,bloqueado,libre]=reverso.valores
  return {tipo:'filtro',valores:[selector,libre,bloqueado]}
 }
 return plantillaRole('filtro',/(?:^|[,.:;] )([a-zñ ]{1,58}?) (?:deja[n]? pasar|admiten?|aceptan?|permiten? el paso de|permiten?|aprueban?) ([a-zñ ]{1,65}?)(?:,? (?:y|pero)|,) (?:reten|retiene|retienen|rechaza|rechazan|frena|bloquea|bloquean|detiene|separa|descarta) ([a-zñ ]{1,70})/,t)
 ||plantillaRole('transporte',/(?:^|[,.:;] )([a-zñ ]{1,58}?) (?:transportan?|llevan?|conducen?|envian?) ([a-zñ ]{1,60}?) (?:entre |desde |de )([a-zñ ]{1,32}? (?:y|hasta|a) [a-zñ ]{1,32})/,t)
 ||plantillaRole('deposito',/(?:^|[,.:;] )([a-zñ ]{1,58}?) (?:almacena|guarda|reserva|acumula) ([a-zñ ]{1,60}?) para ([a-zñ ]{1,65})/,t)
}
function soloDominio(z){
 const d={tipo:z.tipo,valores:z.valores}
 if(z.tipo==='filtro'){
  const nombre=z.valores[0]
  if(/colador|pesca|café|agua/.test(nombre))d.criterio='el tamaño físico respecto a las aberturas'
  if(/correo|búsqueda/.test(nombre))d.criterio='reglas de clasificación sobre el contenido o los metadatos'
  if(/acceso/.test(nombre))d.criterio='la autorización'
 }
 return d
}
// Si la frase concreta los dos lados de un filtro, prevalecen sobre los
// ejemplos típicos del objeto. Separar A de B no determina cuál se acepta.
function conContexto(d,s){
 const propio=relato(s)
 if(propio?.tipo===d.tipo&&d.tipo==='filtro'){
  const [,...datos]=propio.valores
  return {...d,valores:[d.valores[0],...datos]}
 }
 if(d.tipo==='filtro'){
  const m=forma(s).match(/\b(?:separa|distingue|clasifica|diferencia) ([a-zñ ]{1,35}?) (?:de|y) ([a-zñ ]{1,35})(?:[.?!,;]|$)/)
  if(m)d.clases=[nombrar(s,m[1]),nombrar(s,m[2])]
 }
 return d
}
const periodo=t=>t?.replace(/s$/,'')
const tiempo='(segundos?|minutos?|horas?|dias?|semanas?|mes(?:es)?|turnos?|ciclos?|rondas?)'
const tasa=new RegExp('(?:por |cada |al |/)'+tiempo+'\\b','g')
const lapso=new RegExp('\\b(?:durante|tras|al cabo de|despues de|en|por) (\\d+) '+tiempo+'\\b','g')
const canon=p=>p==='meses'||p==='mes'?'mes':periodo(p)
const palabra=p=>p==='dia'?'día':p
const plural=(n,p)=>palabra(p)+(n===1?'':p==='mes'?'es':'s')
const rolInicio=/\b(?:quedaban|tenian|disponia de|contaba con|partimos de|arranco con|hay|habia|tenia[n]?|tiene[n]?|tengo|tenemos|existen?|empez(?:o|aron|amos|amos|aba)|empiez[ao]n?|arranc[ao]n?|comienz[ao]n?|part(?:e|imos|io)|inicia[n]?|guarda[n]?|almacena[n]?|inicial(?:es)?|saldo|inicio|reserva|al principio|al comienzo)(?: con| de| de partida| son| es)?$/
const rolEntrada=/\b(?:devolvieron|regresaron|devolvio|devuelve[n]?|regresa[n]?|devoluciones|recuperaron|recupera[n]?|recibieron|reponen|repuso|repusieron|adquirieron|compraron|reintegraron|reingresaron|retornaron|retorna[n]?|devolvemos|añadieron|agregaron|ganaron|suministra[n]?|genera[n]?|aporta[n]?|abastece[n]?|introduce[n]?|acceden?|deposita[n]?|conecta[n]?|incorpora[n]?|aparece[n]?|lleg(?:a|an|o|aron|aba|aban)|entra(?:n|ron|ban|ba)?|entro|recib(?:e|en|i|io|ieron|imos)|ingresa(?:n|ron|ba)?|ingreso|suma[n]?|sumo|gana[n]?|gano|agrega[n]?|añade[n]?|deposit(?:a|an|o)|produce[n]?|compra[n]?|carga[n]?|acepta[n]?|trae[n]?|inyecta[n]?|añadi(?:mos|o)?|abastece[n]?|entradas?|llegadas?|ingresos?|se llena)(?: a razon de| de| son| es| hasta| con| otras?| otros?| mas| unas?| unos?| solo)?$/
const rolSalida=/\b(?:prest(?:a|an|o|amos|aron)|prestamos|extrajeron|gastaron|vendieron|regalaron|entregaron|perdieron|enviaron|retiramos|restaron|consumieron|sale[n]?|sal(?:io|ieron|ia|ian|go)|retir[ao]n?|retiraron|entrega[n]?|pierde[n]?|perdio|resta[n]?|gasta[n]?|gasto|consume[n]?|consumio|usan?|usa[n]?|descarga[n]?|extrae[n]?|quita[n]?|paga[n]?|envia[n]?|despacha[n]?|elimina[n]?|vende[n]?|vendio|regala[n]?|se van|se fueron|salidas?|egresos?|se vacia)(?: a razon de| de| son| es| hasta| con| otras?| otros?| mas| solo)?$/
const rolServicio=/\b(?:responde[n]?|empaca[n]?|empaqueta[n]?|despacha[n]?|termina[n]?|finaliza[n]?|envasa[n]?|imprime[n]?|deja[n]? pasar|sirve[n]?|revisa[n]?|valida[n]?|ejecuta[n]?|escanea[n]?|atiende[n]?|puede[n]? (?:despachar|vaciar|empacar|dejar pasar|tramitar|terminar|aprobar|empaquetar|resolver|envasar|imprimir|completar|ejecutar|acabar|enviar|sacar|retirar|atender|procesar|desaguar|extraer|llenar)|atiende[n]?|atienden? a|saca[n]?|procesa[n]?|resuelve[n]?|completa[n]?|despacha[n]?|puede[n]? atender|puede[n]? sacar|puede[n]? procesar|capacidad|servicio|se atienden?|se procesan?)(?: de| son| es| a| hasta| solo| a lo sumo| como maximo| un maximo de)?$/
const unidad=u=>u&&/^(?:por|cada|al|a|de|o|se|y|en|hasta|un|una|con|si|que|cuando|despues|pero|mas|al|menos|ahora|al|final|al|iniciales|del|para|durante|luego|al|son|es|hay|otra|otras|otros|pueden|entra|entran|salen|sale|procesa|recibe|como|da|dan)$/.test(u)?'':u||''
const singular=u=>u==='veces'?'vez':raiz59(u)
const misma=(a,b)=>!a||!b||a.split(' ').map(singular).join(' ')===b.split(' ').map(singular).join(' ')
const tildes={bidon:'bidón',camion:'camión',jabon:'jabón',cajon:'cajón',maquina:'máquina',maquinas:'máquinas',senales:'señales',musicos:'músicos',estacion:'estación',semaforo:'semáforo',lampara:'lámpara',dia:'día',dias:'días',peticion:'petición',solicitud:'solicitud',vehiculo:'vehículo',vehiculos:'vehículos',pajaro:'pájaro',pajaros:'pájaros',avion:'avión',racion:'ración',lapiz:'lápiz',arbol:'árbol',arboles:'árboles'}
function magnitud(v,u){
 const uni=v===1?u.split(' ').map(singular).join(' '):u
 return v+(uni?' '+(tildes[uni]||uni):'')
}
function etiquetasDeEtapa(frase){
 const etiquetas=[]
 let offset=0
 for(const n of frase.matchAll(/\b\d+\b/g)){
  const trozo=frase.slice(offset,n.index).split(/\b(?:pero|luego|despues|mientras que|y|e)\b|[,.;:]/).at(-1).trim()
  offset=n.index+n[0].length
  const m=trozo.match(/(?:^|\s)(?:el|la|las|los|una?|otra|otro) ([a-zñ]{2,30})(?:\s|$)/)||trozo.match(/^([a-zñ]{2,30})(?:\s|$)/)
  const id=m?.[1]
  etiquetas.push(id&&!/^(?:solo|cada|con|puede|procesa|pasan|tiene|hasta|por|en|de|son|hay)$/.test(id)?nombrar(frase,id):'')
 }
 return etiquetas
}
// Dos entidades enlazadas por un medio, o un emisor que pauta la acción de
// otros. No hace falta que sus nombres estén registrados en el vocabulario.
function extraerRelaciones(s){
 const resultado=[]
 for(const frase of s.split(/[.!?;]\s*|,\s*(?:mientras que|en cambio|pero)\b/i)){
  const t=forma(frase)
  if(/\b(?:no|nunca|sin)\b/.test(t))continue
  const red=t.match(/(?:^| )([a-zñ]{2,34}) (?:estan |se encuentran )?(?:unid[oa]s?|conectad[oa]s?|enlazad[oa]s?|comunicad[oa]s?|vinculad[oa]s?|relacionad[oa]s?) (?:por|a traves de|mediante|con) (?:(?:las|los|sus|unos|unas) )?([a-zñ]{2,34})\b/)
  const sujeto=t.match(/(?:^| )([a-zñ]{2,34}) (?:se )?(?:unen|conectan|enlazan|comunican|vinculan|relacionan) (?:por|mediante|con|a traves de) (?:los |las )?([a-zñ]{2,34})\b/)
  const activa=t.match(/(?:^| )([a-zñ]{2,34}) (?:unen|conectan|enlazan|comunican|vinculan|relacionan) (?:a )?(?:los |las )?([a-zñ]{2,34})\b/)
  const ruta=red||sujeto||activa
  if(ruta){
   const [a,b]=ruta.slice(1).map(x=>nombrar(frase,x))
   resultado.push({tipo:'red',valores:ruta===activa?[b,a]:[a,b]})
   continue
  }
  const senal=t.match(/^(?:(?:en|durante) [^,]{1,50}, )?(?:(?:la|el|una?|los|las) )?([a-zñ]{2,25})(?: de [a-zñ ]{1,40}?)? (?:da[n]? (?:una )?señales?|hace[n]? señas|indica[n]?|avisa[n]?|señala[n]?|marca[n]?|ordena[n]?|muestra[n]?|da[n]? la orden|regula[n]?|coordina[n]?) (.+)$/)
  if(!senal)continue
  const instruccion=senal[2].replace(/\b(?:para que|que|cuando|a) (cada|las?|los?|unos?|unas?) /g,'$1 ').replace(/\b(se|a) los? /g,'los ')
  const paciente=instruccion.match(/(?:^| )(?:cada|las?|los?|que|unos?|unas?) (?!cada |los |las |el |la )([a-zñ]{2,28}) (?:(?:pueden?|deben?|va a|tienen? que|han de|cuando|a|que|para|se|puedan?|hay que|les toca|les toque) ){0,3}([a-zñ]{2,32})\b/)
  if(!paciente)continue
  const [quien,acto]=paciente.slice(1)
  const infinitivos={entre:'entrar',entren:'entrar',entra:'entrar',entran:'entrar',salga:'salir',salgan:'salir',pase:'pasar',pasen:'pasar',paren:'parar',inicien:'iniciar',avancen:'avanzar',empiecen:'empezar',toque:'tocar',toquen:'tocar',crucen:'cruzar'}
  const accion=infinitivos[acto]||nombrar(frase,acto)
  resultado.push({tipo:'coordinacion',valores:[nombrar(frase,senal[1]),nombrar(frase,quien),accion]})
 }
 return resultado
}
function contrasteTiempo(t,origen){
 if(!origen||origen.tipo!=='paralelo'||!/\b(?:mitad|menos tiempo|tardar\w* menos|redu\w+ el tiempo|doble de rapido)\b/.test(t))return null
 const proceso=t.match(/\b(?:en|de|para|al) (?:el |la |un |una )?([a-zñ]{3,30}(?:ar|er|ir|ado|ido|arse|erse|irse|cion))\b/)
 const etapa=proceso?.[1]?.replace(/se$/,'')
 const nombre=etapa?.endsWith('ar')?nombrar(t,etapa).slice(0,-2)+'ado':etapa?.endsWith('er')||etapa?.endsWith('ir')?nombrar(t,etapa).slice(0,-2)+'ido':etapa
 const tiempo=nombre?'el tiempo de '+nombre:'el tiempo de una operación individual'
 return 'No se puede deducir que '+tiempo+' se reduzca a la mitad. El paralelismo puede aumentar la cantidad de unidades terminadas por hora si el trabajo es divisible. Una misma pieza que debe pasar por una etapa de duración fija sigue limitada por esa etapa, aunque añadas participantes. Habría que comprobar qué parte de su duración se puede repartir.'
}
const tipoEtapa=s=>/\b(?:paralel[ao]s?|independientes?)\b/.test(s)?'paralelo':/\b(?:en serie|en cadena|una despues de otra|a continuacion|una tras la otra|pasos consecutivos|procesos consecutivos|en secuencia|secuenciales?|sucesiv[oa]s?|cuello de botella|una tras otra|etapas|en fila)\b/.test(s)?'etapas':null
const max=1_000_000
function cantidades(t){
 const nums=[]
 for(const m of t.matchAll(/\b(\d+)\b(?:\s+([a-zñ]+))?/g)){
  const pre=t.slice(Math.max(0,m.index-92),m.index).replace(/[:=,]/g,' ').replace(/\s+/g,' ').trim()
  const rol=rolInicio.test(pre)?'inicio':rolEntrada.test(pre)?'entrada':rolServicio.test(pre)?'servicio':rolSalida.test(pre)?'salida':''
  const ambiguo=/\b(?:entrega|entregan|envia|envian|despacha|despachan|suministra|suministran)\b/.test(pre.split(/\d/).at(-1))
  let u=unidad(m[2])
  if(u&&/^(?:mili|centi|kilo|deci)?metros?$/.test(u)){
   const exponente=t.slice(m.index+m[0].length).match(/^ (cuadrados?|cubicos?)\b/)
   if(exponente)u+=' '+exponente[1].replace('cubico','cúbico')
  }
  nums.push({v:Number(m[1]),u,rol,ambiguo})

 }
 return nums
}
const mayor=(a,b)=>b?mayor(b,a%b):Math.abs(a)
const fraccion=(n,d)=>{const g=mayor(n,d);return d===g?String(n/d):(n/g)+'/'+(d/g)}
function modeloProporcion(t,nums){
 if(nums.length<2||nums.length%2||nums.length>12)return null
 if(!/→|->|=>|\b(?:cada|d[aá]n?|producen?|equivalen?|valen?|cuestan?|son|proporcion|corresponden?|por|contienen?|llevan?|rinden?|llenan?|transportan?|generan?|necesitan?|tardan?|hacen?|tienen?|requieren?|alcanzan?|resultan?|pares?|convierten?|salen?)\b/.test(t))return null
 const puntos=[]
 for(let i=0;i<nums.length;i+=2){
  const x=nums[i],y=nums[i+1]
  if(!x.v||!y.v)return error('Para distinguir una proporción necesito ejemplos positivos.')
  if(!misma(nums[0].u,x.u)||!misma(nums[1].u,y.u))return error('Cambian las unidades entre las observaciones. Aclara qué mide cada columna.')
  puntos.push([x.v,y.v])
 }
 const [x,y]=puntos[0]
 if(new Set(puntos.map(p=>p[0])).size<2){
  if(puntos.length!==1||!/\b(?:por cada|proporcion directa|siempre por cada)\b/.test(t))return error('Con un solo par caben muchas reglas. Dame dos pares con entradas distintas o una relación explícita «por cada».')
 }
 const directa=puntos.every(([a,b])=>b*x===y*a)
 const inversa=puntos.every(([a,b])=>a*b===x*y)
 if(!directa&&!inversa)return error('Los datos no mantienen ni la razón ni el producto. No trasladaré una proporción que contradice los ejemplos.')
 const tipo=directa?'directa':'inversa'
 return {tipo,x,y,puntos,u:nums[0].u,v:nums[1].u}
}
function incompleto(t,vacio){
 const mensaje='No puedo calcular la cantidad pendiente exacta. Falta saber cuántas unidades procesa el sistema o cuántas salen en ese intervalo. La misma regla puede servir con tasas distintas.'
 const ritmos=[...t.matchAll(tasa)].map(m=>canon(m[1]))
 const dur=[...t.matchAll(lapso)]
 const intervalo=ritmos[0]||''
 const pasos=dur.length?Number(dur[0][1]):1
 const nums=cantidades(t.replace(tasa,' ').replace(lapso,' '))
 if(nums.length!==1||nums[0].rol!=='entrada'||nums[0].v>max||dur.length>1||pasos>max||new Set(ritmos).size>1||
   dur.length&&canon(dur[0][2])!==intervalo||/\d[.,]\d|[-−+]\s*\d|%/.test(t))return error(mensaje)
 const parcial={tipo:'balance',u:nums[0].u,intervalo,pasos,inicio:vacio?0:undefined,entrada:nums[0].v}
 return {error:mensaje+' ¿Cuánto procesa'+(intervalo?' por '+palabra(intervalo):' por intervalo')+'?',parcial}
}
function estructura(s,anterior=null){
 // Condiciones de conservación y estado inicial. Una cantidad observada
 // de acumulación sirve de comprobación, sin reutilizarla como caudal.
 let t=forma(s).replace(/ *(\/) */g,'$1')
 t=t.replace(/\b(?:no (?:hubo|hay|habra|se produjeron) (?:mas|otros|otros mas) (?:cambios|movimientos|flujos|entradas ni salidas)|sin (?:otros|mas) (?:movimientos|cambios)|sin (?:fugas|perdidas))\b/g,' ')
 const sucesion=/\b(?:y luego|posteriormente|seguido de|a continuacion|despues de eso)\b/.test(t)&&[...t.matchAll(tasa)].length>0
 const encadenado=tipoEtapa(t)||(sucesion?'etapas':null)
 let rendimientoDicho=null
 if(encadenado)t=t.replace(/(?:, *|\s+)(?:asi que|de modo que|por (?:eso|ello|lo tanto)|por tanto|entonces|en consecuencia)\b[^.?;]{0,110}\d+[^.?;]{0,35}(?=[.?;]|$)/g,fragmento=>{
  const cantidades=fragmento.match(/\d+/g)
  if(cantidades?.length!==1)return fragmento
  rendimientoDicho=Number(cantidades[0])
  return ' '
 })

 const vacio=/\b(?:vaci[ao]s?|sin (?:saldo|cola|fila|existencias|pendientes|acumulacion)|(?:desde|empieza en|parte de|inicial de) cero|(?:no|ni) hay \w+ (?:anteriores|previos|previas|pendientes))\b/.test(t)
 t=t.replace(/\b(?:no se (?:pierde[n]?|descarta[n]?|elimina[n]?|extravia[n]?) (?:ningun[ao]? )?[a-zñ]+|no hay (?:perdidas|fugas|mermas)|no existe[n]? (?:perdida[s]?|fuga[s]?)|no hay \w+ (?:anteriores|previos|previas|pendientes))\b/g,' ')
 if(/\b(?:no (?:se|conoc\w*|sab\w*|tenemos|hay datos)|descono[cz]\w*|falta|sin (?:saber|conocer|indicar|especificar)|se ignora|no esta[nb]? (?:indicad\w*|definid\w*))\b/.test(t)&&
   /\b(?:salidas?|procesa\w*|atencion|atiend\w*|vaciar|vacia\w*|capacidad|despach\w*|termina\w*|egreso\w*|servicio|salen?)\b/.test(t))
  return incompleto(t,vacio)
 const observado=t.match(/\b(?:se )?(?:acumula[n]?|aumenta[n]? en|aumenta la cola en|crece en|quedan pendientes) (\d+)(?: [a-zñ]+)?(?: por (?:segundo|minuto|hora|dia|semana|mes|turno))?(?=[.!?;]|$)/)
 if(observado&&/\b(?:entra[n]?|recibe[n]?|llega[n]?|ingresa[n]?) \d+/.test(t.slice(0,observado.index)))t=t.replace(observado[0],' ')

 const cual=relato(s),conocidos=reconocidos(s)
 if(!/\d/.test(t)){
  if(!/\b(?:no|nunca|excepto)\b/.test(t)){
   if(encadenado==='paralelo'&&/\b(?:doble|triple|duplic\w+|a la vez|simultane\w+|mismo tiempo)\b/.test(t))return {tipo:'paralelo',esquema:true}
   if(/\b(?:suma\w*|agreg\w*|añad\w*|aumenta\w*)\b/.test(t)&&/\b(?:resta\w*|quit\w*|disminu\w*|retira\w*|descuent\w*)\b/.test(t))return {tipo:'balance',esquema:true}
   if(/\b(?:misma|igual|constante|fija)\b/.test(t)&&/\b(?:cantidad|razon|proporcion|cuota|rendimiento|coste|costo|precio|tasa|dosis)\b/.test(t)&&/\b(?:por|cada)\b/.test(t))return {tipo:'directa',verbal:true}
  }
  const factores=t.replace(/\b(?:duplicar|duplico|duplican|duplica)\b/g,'doble').replace(/\b(?:triplicar|triplico|triplican|triplica)\b/g,'triple').match(/\b(?:doble|triple|cuadruple|quintuple|mitad|tercera parte)\b/g)||[]
  if(factores.length===2&&!/\b(?:no|nunca|excepto)\b/.test(t)){
   if(factores[0]===factores[1])return {tipo:'directa',verbal:true}
   if(['doble mitad','tercera parte triple'].includes(factores.sort().join(' ')))return {tipo:'inversa',verbal:true}
  }
  if(/\b(?:no|nunca|excepto)\b/.test(t))return error('Hay una condición negativa. Aclara qué función sí cumple cada parte.')
  return cual||(!conocidos.length?null:soloDominio(conocidos[0]))
 }
 if(/\d[.,]\d|[-−+]\s*\d|\d{8}|\d[a-zñ]|[a-zñ]\d|%|\d\s*\/\s*\d/.test(t))
  return error('Para este tipo de analogía necesito cantidades enteras no negativas y unidades separadas, sin porcentajes.')
 if(/\b(?:no|nunca|casi|aproximadamente|tal vez|a veces|excepto|alternan|quiza|maximo de|entre \d+ y \d+|al menos)\b/.test(t))
  return error('Hay una negación, una excepción o un intervalo. Necesito saber qué valores se cumplen realmente antes de transferirlos.')
 const dur=[...t.matchAll(lapso)],ritmos=[...t.matchAll(tasa)].map(m=>canon(m[1]))
 if(dur.length>1||new Set(ritmos).size>1)return error('Los intervalos no coinciden. Usa la misma unidad de tiempo para todas las tasas de cada caso.')
 const intervalo=ritmos[0]||'',pasos=dur.length?Number(dur[0][1]):1
 if(dur.length&&(!intervalo||canon(dur[0][2])!==intervalo))return error('¿En qué unidad están las tasas? La duración debe usar la misma unidad.')
 const z=t.replace(lapso,' ').replace(tasa,' ').replace(/\b(?:cada vez|por turno)\b/g,' ')
 const nums=cantidades(z)
 if(nums.length!==(z.match(/\d+/g)||[]).length||nums.some(n=>n.v>max)||pasos>max)return error('Usa cantidades enteras de hasta un millón y separa cada número de su unidad.')
 if(nums.length===3&&/\b(?:cuant\w*|para|con|por|si|correspond\w*)\b/.test(t)&&
   !nums.some(n=>n.rol==='servicio')&&(['directa','inversa'].includes(anterior?.tipo)||/\b(?:misma proporcion|proporcion directa|proporcion inversa|por cada|misma razon)\b/.test(t))){
  let [x,y,q]=nums
  // Si se pregunta por la magnitud inversa, orientar la tabla por la
  // unidad conocida en la pregunta, no por el orden en que se escribieron.
  if(q.u&&x.u&&y.u&&!misma(x.u,q.u)&&misma(y.u,q.u))[x,y]=[y,x]
  const tipo=/\bproporcion inversa\b/.test(t)?'inversa':/\bproporcion directa\b/.test(t)?'directa':anterior?.tipo==='inversa'?'inversa':'directa'
  if(!x.v||!y.v||tipo==='inversa'&&q.v===0||!misma(x.u,q.u))return error('Para aplicar la proporción necesito una pareja de referencia positiva y saber qué magnitud quieres cambiar.')
  return {tipo,x:x.v,y:y.v,puntos:[[x.v,y.v]],u:x.u,v:y.u,consulta:q.v,nuevaUnidad:q.u,referencia:true}
 }
 const etapa=encadenado
 if(etapa&&nums.length>=2&&!nums.some(n=>n.rol==='entrada')){
  if(nums.length>8||nums.some(n=>n.rol==='inicio')||/\ben serie\b/.test(t)&&/\bparalel/.test(t))return error('Aclara si las etapas son consecutivas o independientes y qué capacidad tiene cada una.')
  const u=nums.find(x=>x.u)?.u||''
  if(nums.some(x=>!misma(x.u,u)))return error('Se mezclan productos o unidades. Para comparar capacidades, dime cuántas unidades del mismo trabajo mueve cada etapa.')
  const maximo=etapa==='paralelo'?nums.reduce((n,x)=>n+x.v,0):Math.min(...nums.map(x=>x.v))
  if(rendimientoDicho!==null&&rendimientoDicho>maximo)return error('El rendimiento declarado supera el máximo de estas etapas. Necesito revisar el recorrido o las capacidades.')
  return {tipo:etapa,etiquetas:etiquetasDeEtapa(z),capacidades:nums.map(n=>n.v),intervalo,pasos,u}
 }
 if(nums.length===1&&['directa','inversa'].includes(anterior?.tipo)){
  if(anterior.verbal)return error('Identifiqué cómo cambia la proporción pero falta una pareja de referencia para calcular la cantidad.')
  if(nums[0].v===0&&anterior.tipo==='inversa')return error('La proporción inversa no admite una entrada de cero. Necesito una cantidad positiva.')
  return {...anterior,consulta:nums[0].v,nuevaUnidad:nums[0].u}
 }
 // Entregar puede retirar unidades de una reserva, o alimentar la
 // siguiente etapa de una línea. Solo la segunda operación lo distingue.
 if(nums.length===2&&nums[0].ambiguo&&nums[1].rol==='servicio'&&!nums.some(m=>m.rol==='entrada'))nums[0].rol='entrada'
 const noRepetidos=new Set(nums.map(n=>n.rol)).size===nums.length
 const entrada=nums.find(n=>n.rol==='entrada'),salida=nums.find(n=>n.rol==='salida'||n.rol==='servicio'),inicio=nums.find(n=>n.rol==='inicio')
 if(entrada&&salida){
  if(!noRepetidos||nums.length!==(inicio?3:2))return error('Hay cantidades sin asignar o varios flujos. Necesito un inicio opcional, una entrada y una salida por caso.')
  const u=nums.find(n=>n.u)?.u||''
  if(nums.some(n=>!misma(n.u,u)))return error('Se mezclan objetos o unidades. Antes de sumar o restar necesito una equivalencia dentro del mismo caso.')
  if(vacio&&inicio&&inicio.v>0)return error('La reserva aparece vacía y con existencias iniciales. ¿Cuál es el estado correcto?')
  const diferencia=entrada.v-salida.v
  const posible=salida.rol==='servicio'&&vacio?Math.max(0,diferencia):diferencia
  if(observado&&Number(observado[1])!==posible)return error('La acumulación declarada no coincide con las entradas menos las salidas. Necesito revisar las tasas antes de transferir el patrón.')
  return {tipo:'balance',u,intervalo,pasos,inicio:inicio?.v??(vacio?0:undefined),entrada:entrada.v,salida:salida.v,capacidad:salida.rol==='servicio'}
 }
 if(/por cada/.test(t)||!inicio&&(!entrada&&!salida||nums.length>=4)){
  const m=modeloProporcion(t,nums)
  if(m)return m
 }
 if(entrada&&!salida&&anterior?.tipo==='balance'&&nums.length===1)return incompleto(t,vacio)
 if(entrada||salida||inicio)return error('Falta identificar una entrada o una salida. Necesito saber cuántas unidades llegan y cuántas se procesan en el mismo intervalo. No voy a trasladar cantidades del otro caso para completar el dato.')
 return null
}

function evaluar(m){
 const [regla,limite]=controles[m.tipo]
 if(m.esquema)return {regla,limite,detalle:'Para cuantificarla necesito datos del nuevo caso.',prueba:'Reconocí la relación descrita, todavía sin cantidades.'}
 if(m.verbal)return {regla,limite,detalle:'Falta una pareja de cantidades para calcular el factor.',prueba:'Solo se dio una relación cualitativa. La cantidad por unidad aún no está especificada.'}
 if(m.tipo==='balance'){
  const {entrada:e,salida:s,inicio:i,capacidad:tope,u,intervalo:t,pasos:n}=m
  const dur=t?' por '+palabra(t):' por intervalo'
  const periodo=n===1?'en ese intervalo':t?'en '+n+' '+plural(n,t):'en '+n+' intervalos'
  const delta=e-s,previsto=delta*n
  let detalle='',prueba=''
  const diferencial=tope&&s>e&&i===undefined?'':tope&&s>e?'La capacidad supera las llegadas en '+(s-e)+dur+'.':'La diferencia es '+e+' − '+s+' = '+delta+dur+'.'
  if(i!==undefined||tope&&delta<0){
   const real=tope?Math.min(i===undefined?Infinity:i+n*e,s*n):s*n
   if(!tope&&i+previsto<0)return error('Las salidas superarían las existencias disponibles. ¿Hay una entrada adicional o la salida es solo una capacidad máxima?')
   if(i!==undefined){
    const num=i+n*e-real
    detalle=(num===1?'Queda ':'Quedan ')+magnitud(num,u)+' '+periodo+'. '+i+' + '+n+' × '+e+' − '+real+' = '+num+'.'
    prueba='El total inicial más las entradas da '+(i+n*e)+'. El total final más lo que salió también da '+(num+real)+'.'
    if(real<n*s)detalle+=' Solo se atienden '+real+' porque se agota lo disponible.'
    if(tope&&i===0&&s>=e)detalle+=' No se forma cola si se atiende en cuanto llegan y las llegadas son uniformes.'
   }else{
    detalle='La capacidad supera la llegada en '+magnitud(-delta,u)+dur+'. Con una cola vacía no se acumula nada. Con una cola previa se podrían retirar hasta '+magnitud(-previsto,u)+' de lo pendiente '+periodo+'.'
    prueba='Comprobé que '+e+' + '+(-delta)+' = '+s+'. Para el tamaño final falta la cola inicial.'
   }
  }else{
   const cambio=previsto===0?'No hay cambio neto':(previsto<0?'La cantidad disminuye en ':previsto===1?'Se acumula ':'Se acumulan ')+magnitud(Math.abs(previsto),u)
   detalle=cambio+' '+periodo+'. '+(n!==1?delta+' × '+n+' = '+previsto+'. ':'')+
    (previsto<0?'Para sostener esa salida se necesitan al menos '+(-previsto)+' al inicio. ':'')+
    'Para el total final necesito la cantidad inicial.'
   prueba='Al volver a sumar las salidas al cambio neto obtengo las entradas. '+previsto+' + '+(s*n)+' = '+(e*n)+'.'
  }
  if(tope){
   prueba+=' Supongo que se trabaja a plena capacidad mientras haya tareas.'
   if(i!==0||s<e)detalle+=' Supongo que se aprovecha la capacidad disponible mientras haya trabajo.'
  }
  return {detalle:diferencial+' '+detalle,regla,prueba,limite}
 }
 if(['etapas','paralelo'].includes(m.tipo)){
  const {capacidades:cs,intervalo:t,pasos:n,u}=m
  const serie=m.tipo==='etapas',v=serie?Math.min(...cs):cs.reduce((a,b)=>a+b)
  const op=serie?'mínimo de '+cs.join(', '):cs.join(' + ')
  const estrechas=cs.flatMap((x,i)=>x===v?[i+1]:[])
  const cuellos=estrechas.map(i=>m.etiquetas?.[i-1]).filter(Boolean)
  const responsable=cuellos.length===1?' La etapa que limita el ritmo es «'+cuellos[0]+'».':''
  const chequeo=serie?'La etapa '+estrechas[0]+' limita el flujo y ninguna etapa tiene menor capacidad.':'Al descontar los demás canales queda '+cs[0]+', la capacidad del primer canal.'
  return {regla,limite,prueba:chequeo,detalle:'El límite sostenido es '+magnitud(v,u)+(t?' por '+palabra(t):' por intervalo')+'. '+cap(op)+' = '+v+'.'+
   (n!==1?' Durante '+n+' '+plural(n,t)+' el máximo teórico es '+magnitud(v*n,u)+'.':'')+
   (serie?responsable+' Cuello de botella en '+(estrechas.length>1?'las etapas ':'la etapa ')+estrechas.join(' y ')+'.':'')}
 }
 if(['directa','inversa'].includes(m.tipo)){
  const {x,y,puntos,consulta:q}=m,dir=m.tipo==='directa'
  const k=dir?fraccion(y,x):x*y
  const patron=dir?'salida ÷ entrada':'entrada × salida'
  const prueba=puntos.map(([a,b])=>dir?b+' ÷ '+a+' = '+k:a+' × '+b+' = '+k).join(', ')+'.'
  const cue=dir?'La razón es '+k+'.':'El producto es '+k+'.'
  const r={regla,limite,prueba:'Comprobé '+patron+' en los datos. '+prueba+' Otras reglas podrían encajar.',detalle:m.referencia?'':cue}
  if(q!==undefined){
   const p=dir?fraccion(y*q,x):fraccion(x*y,q)
   const salida=m.nuevaUnidad&&!misma(m.nuevaUnidad,m.u)?'unidades de salida':m.v
   r.detalle+=(r.detalle?' ':'')+'Si se mantiene ese factor, para '+magnitud(q,m.nuevaUnidad||m.u)+' predigo '+magnitud(p,salida)+'. '+(dir?(String(k).includes('/')?'('+k+')':k)+' × '+q:k+' ÷ '+q)+' = '+p+'.'
  }
  return r
 }
 return {regla,limite,detalle:m.valores.map((v,i)=>cap(roles[m.tipo][i])+' · '+v+'.').join(' '),prueba:'Identifiqué los papeles por la función que cumplen. La comparación es una hipótesis y necesita contrastarse con el caso real.'}
}
function correspondencia(a,b){
 if(a.esquema||b.esquema)return 'Reutilizo la relación y tomo las cantidades del caso que quieres resolver.'
 if(roles[b.tipo]){
  const lineas=roles[b.tipo].flatMap((r,i)=>a.valores[i]&&b.valores[i]?[cap(r)+' · '+a.valores[i]+' → '+b.valores[i]+'.']:[])
  if(a.criterio&&b.criterio&&a.criterio!==b.criterio)lineas.push('Cambia el criterio de selección. '+cap(a.criterio)+' en el primer caso y '+b.criterio+' en el segundo.')
  for(const z of [a,b])if(z.clases)lineas.push('Entre «'+z.clases.join('» y «')+'» falta especificar qué grupo debe pasar.')
  return lineas.join('\n')
 }
 if(b.tipo==='balance'){
  const get=(m,k)=>magnitud(m[k],m.u)+(m.intervalo?' por '+palabra(m.intervalo):'')
  return 'Entrada · '+get(a,'entrada')+' → '+get(b,'entrada')+'. '+(a.capacidad||b.capacidad?'Salida o capacidad':'Salida')+' · '+get(a,'salida')+' → '+get(b,'salida')+'.'
 }
 if(b.tipo==='directa'||b.tipo==='inversa'){
  if(b.referencia&&b.tipo==='inversa')return 'Si se conserva el trabajo total, el producto del nuevo caso es '+b.x+' × '+b.y+' = '+b.x*b.y+'.'
  if(b.referencia){
   const escala=b.u&&b.v&&b.x>b.y?' El rendimiento es '+magnitud(fraccion(b.x,b.y),b.u)+' por '+magnitud(1,b.v).slice(2)+'.':''
   return 'Conservo la proporción directa. La razón del nuevo caso sale de sus propios datos. '+b.y+' ÷ '+b.x+' = '+fraccion(b.y,b.x)+'.'+escala
  }
  if(b.consulta!==undefined)return 'Reemplacé la entrada del ejemplo por '+magnitud(b.consulta,b.nuevaUnidad)+' y conservé provisionalmente su relación.'
  return 'En ambos casos se conserva '+(b.tipo==='directa'?'una razón':'un producto')+' dentro de cada grupo. El valor puede cambiar de un grupo a otro.'
 }
 return 'Capacidades por etapa · '+a.capacidades.join(', ')+' → '+b.capacidades.join(', ')+'.'
}
function acotar(a,b,v){
 const valores=[...a?.valores||[],...b.valores||[]]
 if(b.tipo==='desarrollo'&&valores.includes('una semilla')&&valores.includes('una idea'))
  return 'La semilla germina por un proceso biológico. Una idea puede corregirse o combinarse con otra. '+v
 return v
}
const nombres={red:'red de conexiones',coordinacion:'coordinación',balance:'balance',etapas:'etapas en serie',paralelo:'ramas en paralelo',filtro:'selección',transporte:'transporte',deposito:'almacenamiento',regulacion:'regulación',desarrollo:'desarrollo',directa:'proporción directa',inversa:'proporción inversa'}
function respuesta(a,b){
 const evalA=a?evaluar(a):null
 if(evalA?.error)return evalA
 const r=evaluar(b)
 if(r.error)return r
 if(a&&a.tipo!==b.tipo){
  const especial=['etapas','paralelo'].includes(a.tipo)&&['etapas','paralelo'].includes(b.tipo)
  const motivo=especial?'En serie se toma la menor capacidad. En paralelo se pueden sumar las capacidades independientes.':'Los papeles disponibles no coinciden. ¿Qué relación quieres conservar?'
  return {error:'No puedo aplicar la misma regla. El primer caso es de '+nombres[a.tipo]+' y el segundo de '+nombres[b.tipo]+'. '+motivo+(especial?' '+r.detalle:'')}
 }
 const mapa=a?correspondencia(a,b):''
 const regla=r.regla
 const limite=acotar(a,b,r.limite)
 const prueba=(mapa?mapa+'\n':'')+r.prueba
 const texto=[regla,mapa,(!a||!roles[b.tipo])&&r.detalle,limite].filter(Boolean).join('\n')
 return {texto,prueba,limite,regla,mapa}
}
const aprender=/\b(?:abstrae(?:me)?|abstraigamos|abstraccion de|deduce (?:el |un )?patron|extrae (?:el |un |la )?(?:patron|relacion|regla|estructura)|(?:que|cual es el) (?:patron|estructura|regla|mecanismo) (?:ves|encuentras|sacas|hay|reconoces|comparten|comun)|generaliza|aprende (?:el |este |este nuevo |un )?(?:patron|modelo|mecanismo)|saca (?:el |un )?patron)\b/
const comparar=/\b(?:en que se parecen?|a que se parecen?|que (?:parecido|relacion|similitud|conexion|analogia) (?:hay|ves|tienen?|encuentras|existe)|(?:que|algo) tienen en comun|que patron comparten|(?:parecido|paralelismo|analogia|relacion|semejanza) entre|(?:haz|dame|construye|busca|explica|inventa) (?:una |la )?(?:analogia|metafora)|se parece a|es (?:como|analogo a|analoga a)|es comparable (?:a|con)|compara (?:la |el |una? )?)\b/
const destino=/\b(?:aplico|aplicamos|traslado|trasladamos|transfiero|transfieres|prueba lo mismo|hazlo ahora|cambia(?:mos)? de (?:dominio|campo|contexto|ejemplo)|traspasar|traspasa|transfier(?:e|elo|ela|es|es eso|o)|transferir|traslad(?:a|alo|ala|ar|arias|as)|llev(?:alo|ala|arias|ar|a)|pasalo|aplic(?:alo|ala|a|ar|arias|as)|usa(?:lo|la)?|usarias|reutiliza|haz lo mismo|(?:y )?(?:ahora )?en cambio en|(?:y )?en el segundo caso|(?:y )?en otro dominio)\b/
const puente=/\b(?:(?:esta|esa|aquella) (?:idea|regla|relacion|logica|proporcion|estructura)|cambia(?:mos)? de (?:dominio|campo|contexto|ejemplo)|la misma (?:proporcion|razon|tasa)|patron|estructura|mecanismo|la misma (?:logica|idea|relacion|regla|estructura)|el mismo (?:principio|razonamiento|modelo)|analogia|otro dominio|otro campo|otro contexto|abstraccion)\b/
const corte=/\b(?:mientras que|pero|ahora|y|en cambio|en lugar de eso|por otro lado|y ahora) (?:si )?en\b|[.;?]\s*(?:y )?(?:si )?en\b/
const cambiar=/^(?:y |ahora |pues |entonces |que pasa |como seria |que pasaria |hazlo |y ahora |que tal |si )*(?:en |a |al |para |con |si |un |una |el |la |otra |otro )/
const revelar=/^(?:y |pero |entonces |explicame |dime )*(?:por que|como (?:lo )?(?:comprobaste|verificaste|calculaste|dedujiste|sabes|razonaste|llegaste a (?:eso|ese resultado))|que (?:comprobaste|verificaste)|demuestralo|compruebalo|verifica (?:el resultado|tu respuesta)|como aplicaste (?:el patron|la regla)|por que (?:funciona|se parecen|es asi|esa respuesta))$/
const limites=/\b(?:donde|cuando|como|por que|en que(?: parte)?|hasta donde) (?:se )?(?:rompe|falla|termina|deja de|no (?:funciona|aplica|sirve|vale))\b|\b(?:limites? (?:hay|tiene|de|del)|cuales son (?:sus |los )?limites|en que (?:se diferencian|son diferentes)|dame un contraejemplo|que (?:cambia|no puedo (?:transferir|trasladar)))\b/
const correspondenciaPedida=/\b(?:que (?:parte |papel )?(?:se conserva|es comun|mantienes|equivale|corresponde|representa|conservaste|se mantiene|transfieres|hace de)|cual es (?:la equivalencia|la analogia|el patron|la estructura|la regla|el equivalente)|que papel|a que equivale|como se relacionan|que tienen en comun|que (?:papeles|roles)|que abstraccion|explica (?:la analogia|el patron))\b/
const contexto=/\b(?:eso|esto|ese|esa|lo mismo|mismo|misma|patron|analogia|estructura|comparacion|regla|papeles|roles|equival(?:encia|ente)|aqui|tu respuesta|asi|esos|abstraccion)\b/
const instrucciones='/abstraer67 En un muelle llegan 14 barcos por hora y despachan 8.\nAplica eso a un servidor que recibe 28 solicitudes por minuto y resuelve 13.\n¿Y en 4 minutos?\n¿Dónde falla la analogía?\n/analogia67 una semilla y una idea'
export function resumenAbstraccion67(){return instrucciones}
function partir(s){
 // Las sustituciones acentuadas conservan posiciones en la cadena original.
 s=s.replace(/[¿¡]/g,' ').replace(/\s+/g,' ').trim()
 const t=forma(s)
 const f=t.match(destino)
 if(f&&f.index>0&&(/\d|deja pasar|retiene|transporta|almacena|guarda|se parece|acepta/.test(t.slice(0,f.index))||relato(t.slice(0,f.index))))
  return [s.slice(0,f.index),s.slice(f.index)]
 const tramos=t.split(corte)
 if(tramos.length===2&&tramos.every(z=>/\d/.test(z)))return tramos
 return [s]
}
function percepcion(s,anterior){
 const r=estructura(s,anterior)
 if(!r)return error(sinDatos)
 return r
}
function candidatos(s){
 const segmentos=s.split(/\s+(?:y|e|con|se parece a|es como|es an[aá]logo a|es an[aá]loga a|es comparable a|es comparable con)\s+/i)
 if(segmentos.length===2&&reconocidos(s).length<2){
  const pares=segmentos.map(t=>estructura(t))
  if(pares.every(p=>p?.valores))return pares
 }
 const lista=reconocidos(s)
 const texto=s.normalize('NFC').replace(/[¿¡]/g,' ').replace(/\s+/g,' ').trim()
 return lista.map((z,i)=>{
  const fragmento=texto.slice(z.desde,lista[i+1]?.desde)
  return conContexto(soloDominio(z),fragmento)
 })
}
export function crearAbstraccion67(){
 let hilo=null
 const borrar=()=>{hilo=null}
 function resolver(a,b){
  if(a?.error){borrar();return a.error}
  if(!b||b.error){
   hilo=b?.parcial?{origen:a,espera:true,parcial:b.parcial}:a?{origen:a,espera:true}:null
   return b?.error||sinDatos
  }
  const r=respuesta(a,b)
  if(r.error){hilo=a?{origen:a,espera:true}:null;return r.error}
  hilo={origen:a||b,ultimo:b,resultado:r}
  return r.texto
 }
 function turno(q){
  if(typeof q!=='string'||q.length>1800||!q.trim()||/[\p{C}]/u.test(q)){borrar();return null}
  const crudo=q.trim().normalize('NFC')
  const orden=crudo.match(/^\/(abstraer67|analogia67|patron67)(?:\s+(.*))?$/)
  if(!orden&&crudo.startsWith('/')){borrar();return null}
  if(orden&&!orden[2])return orden[1]==='patron67'&&hilo?.resultado?hilo.resultado.texto:instrucciones
  const s=orden?orden[2]:crudo
  const t=forma(s)
  const n=normal(t).replace(/^(?:(?:oye|bro|porfa|franky|pz|pues|ok|va) )+/,'')
  if(!n||/^(?:otra cosa|cambiando de tema|en otro tema|deja eso|olvida|no (?:quiero|uses|apliques|hagas)|cancela|parale|repite|traduce|invierte|cuenta (?:los|las)|deletrea|copia|escribe literalmente)\b/.test(n)){borrar();return null}
  const redes=extraerRelaciones(s)
  const pidePares=/\b(?:compara\w*|analogia|en comun|parecen?|relacion\w*|que son|que representan|equivale\w*|nodos?|conexiones|puntos de la red|roles|funcion comun|semejanza)\b/.test(n)
  if(pidePares&&!/\b(?:repite|traduce|copia|cuenta las palabras)\b/.test(n)){
   const pares=redes.length===2?redes:hilo?.pares
   if(pares&&pares[0].tipo===pares[1].tipo){
    const menciona=pares.every(d=>d.valores.some(v=>n.split(' ').includes(forma(v))))
    if(redes.length===2||menciona||/\b(?:ambos|los dos|tienen en comun|estos casos)\b/.test(n))return resolver(...pares)
   }
  }
  const contraste=contrasteTiempo(t,hilo?.origen)
  if(contraste){borrar();return contraste}
  const ensena=orden||aprender.test(n)
  const hayDestino=destino.test(n)
  const habilita=puente.test(n)||hayDestino&&/\b(?:eso|esto)\b/.test(n)&&(/\d|deja pasar|retiene|transporta|almacena/.test(n)||!!hilo||!!relato(s))||/\b(?:transfierelo|transfierela|trasladalo|trasladala|aplicalo|aplicala|llevatelo|llevalo|haz lo mismo)\b/.test(n)
  const compara=comparar.test(n)||/\b(?:analogia|comparacion|equivalencia|correspondencia)\b/.test(n)&&/\b(?:corresponderia\w*|corresponde\w*|equivale\w*|representa\w*|compara\w*|relaciona\w*|parecido|partes|papeles|papel|roles)\b/.test(n)||/\b(?:analogia|comparacion)\b/.test(n)&&limites.test(n)
  const preguntaBalance=/\b(?:cuant\w*|calcula|averigua|dime)\b/.test(n)&&/\b(?:acumula[n]?|acumulacion|pendientes?|en espera|aumenta la cola|crece la (?:espera|fila|cola))\b/.test(n)&&/\d/.test(n)&&[...t.matchAll(tasa)].length>0
  const preguntaEtapas=(tipoEtapa(t)||hilo?.origen?.tipo==='etapas'&&/\by luego\b/.test(t))&&!/%/.test(t)&&/\d/.test(t)&&/\b(?:limita\w*|cuant\w*|capacidad total|flujo maximo|ritmo maximo|cuello de botella|mas lenta|maximo posible)\b/.test(n)
  const directo=ensena||compara||hayDestino&&habilita||preguntaBalance||preguntaEtapas
  if(!orden&&/\b(?:el texto dice|repite|traduce|en ingles|cita literal|escribe la frase|copia la frase|como se escribe)\b/.test(n)){borrar();return null}
  if(hilo?.parcial&&!orden){
   const parcial=hilo.parcial
   const [dato,...otros]=cantidades(t.replace(tasa,' '))
   if(dato&&!otros.length&&(['servicio','salida'].includes(dato.rol)||/^\d+(\s+\w+)?(?: por \w+)?[.]?$/.test(t))&&!/[\-−+%?]|\b(?:no|nunca|casi)\b|\d[.,]\d/.test(t)){
    if(dato.v>max||!misma(parcial.u,dato.u)||[...t.matchAll(tasa)].some(m=>canon(m[1])!==parcial.intervalo))return 'Confirma la salida en las mismas unidades y el mismo intervalo de las llegadas.'
    return resolver(hilo.origen,{...parcial,capacidad:dato.rol!=='salida',salida:dato.v})
   }
  }
  const textoRoles=reconocidos(s)
  if(hilo?.resultado&&!orden){
   const v=hilo.resultado
   if(revelar.test(n))return v.prueba
   // Un cambio explícito en el mismo caso conserva los demás valores.
   // Cambiar el objeto o el dominio exige especificarlos de nuevo.
   if(!hilo.ultimo.esquema&&hilo.ultimo.tipo==='balance'&&/^(?:y |pero |ahora )*(?:si |en vez de eso |corrijo |cambio |ahora )(?:la |el )?(?:entran?|llegan?|salen?|reciben?|atienden?|procesan?|resuelven?|hay|tenia|entrada|salida|comienza con) (?:solo )?\d+(?: [a-zñ]+)?(?: por (?:segundo|minuto|hora|dia|semana|mes|ciclo|turno))?$/.test(n)&&!/[−+%\-]|\d[.,]\d/.test(t)){
    const anterior=hilo.ultimo
    const ritmos=[...t.matchAll(tasa)]
    if(ritmos.some(r=>canon(r[1])!==anterior.intervalo))return 'Ese intervalo cambia. Necesito que ambas tasas se expresen en la misma unidad.'
    const [dato]=cantidades(t.replace(tasa,' '))
    if(dato&&dato.rol&&dato.v<=max&&(!dato.u||anterior.u&&misma(dato.u,anterior.u))){
     const cambio={...anterior,[dato.rol==='servicio'?'salida':dato.rol]:dato.v}
     if(dato.rol==='salida'||dato.rol==='servicio')cambio.capacidad=dato.rol==='servicio'
     return 'Si mantenemos los demás datos del último caso, este es el cambio.\n'+resolver(hilo.origen===hilo.ultimo?null:hilo.origen,cambio)
    }
   }
   if(limites.test(n)&&(contexto.test(n)||n.length<25||/\b(?:limites?|diferencian|contraejemplo)\b/.test(n)))return v.limite
   if(correspondenciaPedida.test(n)&&!/\d/.test(n)&&textoRoles.length<2&&(contexto.test(n)||n.length<32))return [v.regla,v.mapa||v.prueba].join('\n')
   const d=n.match(new RegExp('^(?:y |ahora |que pasaria |que pasa |entonces )*(?:en|durante|tras|al cabo de|despues de|por) (\\d+) '+tiempo+'$'))
   if(d&&hilo.ultimo.pasos!==undefined){
    if(hilo.ultimo.intervalo!==canon(d[2])||Number(d[1])>max)return 'La duración debe usar el mismo intervalo que las tasas y ser de hasta un millón de pasos.'
    return resolver(hilo.origen===hilo.ultimo?null:hilo.origen,{...hilo.ultimo,pasos:Number(d[1])})
   }
   if(!hilo.ultimo.esquema&&['etapas','paralelo'].includes(hilo.ultimo.tipo)&&/^(?:y |ahora |si |las |los |fueran |van |estuvieran |trabajan |estuviesen |funcionan |en )*(?:serie|paralelo)$/.test(n)){
    const tipo=n.endsWith('serie')?'etapas':'paralelo'
    return resolver(null,{...hilo.ultimo,tipo})
   }
  }
  // La presencia de una palabra compartida no establece la equivalencia.
  // Un solo enunciado de red puede adquirir sus homólogos en el turno siguiente.
  if(hilo?.relacion&&redes.length===1&&(directo||pidePares||/^(?:y |ahora |tambien |en )/.test(n))){
   return resolver(hilo.relacion,redes[0])
  }
  const seg=partir(s)
  if(directo&&seg.length===2){
   const a=percepcion(seg[0])
   return resolver(a,percepcion(seg[1],a))
  }
  if(!/\d/.test(t)&&(directo||compara)){
   const par=candidatos(s)
   if(par.length===2){
    if(/\b(?:no|nunca|excepto)\b/.test(n)&&!/\ben que no se parecen\b/.test(n)){borrar();return '¿La condición negativa cambia lo que se permite, se retiene o se transporta? Necesito aclarar eso antes de compararlos.'}
    return resolver(par[0],par[1])
   }
   if(par.length>2){borrar();return 'Hay más de dos sistemas posibles. Separa dos casos para que pueda comparar sus funciones.'}
   if(compara&&par.length<2&&!hilo?.origen&&!orden){borrar();return par.length&&/\b(?:analogia|compara|se parecen)\b/.test(n)?'Reconozco un caso pero me falta la función del otro. ¿Qué transporta, filtra, almacena o regula?':null}
  }
  const retoma=hilo&&!ensena&&(preguntaEtapas||hayDestino||hilo.espera||!hilo.implicito&&cambiar.test(n))
  if((!hilo||hilo.pares)&&hayDestino&&habilita&&!ensena&&!compara&&seg.length===1){
   if(/\d/.test(s)){
    const z=estructura(s)
    if(z?.tipo==='balance'||z?.parcial||z?.referencia)return 'No dispongo del ejemplo anterior. Puedo revisar los datos de este caso. '+resolver(null,z)
   }
   // Una regla numérica desconocida puede pertenecer a otro motor (p. ej. un modelo de ciencias).
   if(!orden&&/\d/.test(t)&&/\b(?:usa|usando|aplica|sigue)\b/.test(n)&&!/\b(?:transfiere|traslada|analogia|cambia de dominio|patron)\b/.test(n))return null
   return 'Me falta el caso de origen. ¿Qué patrón quieres aplicar? Puedes decir «Abstrae» y contarme un ejemplo.'
  }
  if(retoma){
   const z=estructura(s,hilo.origen)
   if(z?.verbal&&!directo&&!/[¿?]/.test(s)){hilo={origen:z,implicito:true};return null}
   if(z?.error&&!directo&&!/\b(?:en|con|para|por|si)\b/.test(n)){borrar();return null}
   if(z||hayDestino&&habilita)return resolver(hilo.origen,z)
  }
  if(!directo){
   // Un relato puede ser útil para una transferencia pedida justo después.
   // El resto del diálogo conserva el derecho de contestar este turno.
   borrar()
   observar(s)
   return null
  }
  if(!orden&&!hayDestino&&!compara&&!/\d/.test(n)&&!textoRoles.length&&!relato(s)&&!habilita){borrar();return null}
  const nuevo=estructura(s)
  if(!nuevo&&!orden&&!habilita&&!ensena){borrar();return null}
  return resolver(null,nuevo)
 }
 function observar(s){
  if(typeof s!=='string'||!s.trim()||s.length>1800||/[?¿\\/\p{C}]/u.test(s)){borrar();return}
  const pares=extraerRelaciones(s)
  if(pares.length===2&&pares[0].tipo===pares[1].tipo){hilo={pares,implicito:true};return}
  if(pares.length===1){hilo={origen:pares[0],relacion:pares[0],implicito:true};return}
  const z=estructura(s)
  hilo=z&&!z.error&&(!z.valores||relato(s))?{origen:z,implicito:true}:null
 }
 return {turno,borrar,observar}
}
