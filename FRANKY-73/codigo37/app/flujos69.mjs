// Relaciones cuantitativas entre relatos. Se conserva el recorrido de las
// unidades, y se separan los datos del caso de la regla reutilizable.
import {normal59 as norm,raiz59} from './indice59.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'

const serie=/\b(?:en (?:serie|cadena|secuencia)|(?:etapas?|operaciones?|procesos?|pasos?|fases?|puestos?|tareas?) (?:van |son )?(?:seguid[ao]s|consecutiv[oa]s|sucesiv[ao]s|encadenad[ao]s|secuenciales|obligatori[oa]s)|un[oa] (?:tras|despues de) (?:(?:l[ao]s?|del) )?otr[oa]|(?:cada|toda) \w+ (?:debe |tiene que )?(?:pasa|pasar|atraviesa|atravesar|recorre|recorrer) por (?:amb[ao]s|tod[oa]s|las dos|los dos)|cuello de botella|(?:la|el) mas lent[oa] (?:marca|fija|impone|determina|limita)|manda (?:la|el) mas lent[oa]|(?:manda|tomo|tomamos|cuenta|rige|usar|uso) (?:la menor capacidad|el minimo))\b/
const paralelo=/\b(?:en paralelo|ramas independientes|(?:dos|amb[oa]s|equipos|canales|lineas|maquinas|impresoras|puestos|talleres|tuberias|hornos|rutas) (?:son |trabajan |funcionan )?independientes|independientes (?:que |trabajan |funcionan )?(?:a la vez|al mismo tiempo|simultaneamente)|se (?:reparten|dividen) (?:el|los|la|las) (?:trabajo|pedidos|tareas|carga)|(?:sumo|sumamos|sumar|se suman|suma|junto) (?:sus|las|ambas) (?:capacidades|tasas|producciones|rendimientos|caudales|ritmos|velocidades)|(?:capacidades|rendimientos|tasas|caudales|ritmos) se suman|independientes (?:hacen|procesan|elaboran|realizan|atienden|operan|producen|dan|proporcionan))\b/
const comparte=/\b(?:compart\w* (?:un|una|el|la|los|las)|(?:el|la) mism[oa] (?:operari\w*|persona|operador\w*|maquina|equipo|recurso|canal|entrada|salida|alimentador)|recurso comun|dependen (?:de|entre)|se estorban|interfieren|se bloquean|paradas|intermitentes?|turnos alternos|con perdidas|merma|atasco|rechaz\w*|defectuos\w*|a veces|hay pausas|no son independientes)\b/
const discontinuo=/\b(?:no|salvo|excepto|algo mas|algun[oa]s?|otr[oa]s? mas|no se cuantos|sin contar|faltan datos|mas o menos|menos de|mas de|aproximadamente|casi|a veces|al menos|entre \d+ y \d+|como minimo|unos|unas|varios|varias|quiza|puede variar|variable|distint[ao]s|tal vez|se pierde|cada \d+|corrijo|en realidad|antes eran|en vez de)\b/
const ajeno=/\b(?:traduce|deletrea|copia|cuenta las letras|cuantos caracteres|quien soy|conjuga|ordena|frase|no respondas|no hagas|no calcules|no quiero|no aprendas|solo escucha|solo leeme|no memorices|no guardes|no registres|no analices|esto es privado|pausa|reinicia|olvida|otro tema|cambia de tema|resistencias?|ohm\w*|voltios?|latencia|aceleracion|kilometros?|porcentaje|velocidad media|rapidez media|metros por segundo|linea recta|probabilidad|diferencia de tiempo)\b/
const pista=/\b(?:aplica\w*|transfier\w*|traslada\w*|lleva (?:esa|ese|la|el|esto|eso)|misma (?:regla|idea|logica|relacion|estructura|organizacion|distribucion|manera|forma|configuracion|dinamica|disposicion|ruta|secuencia)|mismo (?:patron|principio|modelo|esquema|metodo|calculo|procedimiento|sistema|orden|recorrido|arreglo|criterio)|como antes|analogia|ahora en|pasa (?:esa|ese)|cambia de contexto|otra situacion|otro ejemplo|otro caso|mismo caso)\b/
const pide=/\b(?:cuant[oa]s?|cual es|que (?:ritmo|maximo|tasa|capacidad|etapa|parte|cantidad|limita|patron|pasa)|calcul[ae]|averigua|dime|halla|obten|determina|aplica|transfiere)\b/
const tasa=/\b(?:por|cada|al|a la) (segundo|minuto|hora|dia|semana|mes|año|turno|ciclo|ronda)\b/g
const periodos=t=>[...t.matchAll(tasa)].map(a=>a[1])
const periodo=t=>t==='dia'?'día':t
const maximo=1_000_000
const inicio='tenia|teniamos|habia|empece con|empezo con|empezamos con|arranco con|arranque con|parti de|partimos de|comence con|comenzo con|contaba con|inicie con|inicio con|tengo|tiene|tenemos|hay|saldo inicial de|inicialmente eran|cuento con|partimos con|iniciamos con'
const entra='me regalan|me dan|me envian|gana|ganan|se añaden|se incorporaron|se vierten|recibio|adquiero|recogemos|entraron|entran|entra|ingresan|ingresa|ingresaron|recibi|recibio|recibimos|recibo|recibe|reciben|gane|gano|compre|compro|añadi|añadio|añado|agregue|agrego|agregaron|me dieron|me dio|le dieron|le dio|me regalaron|le regalaron|me regalo|le regalo|llegan|llega|llegaron|aterrizan|aterriza|aterrizaron|suben|subieron|se suman|consigo|consegui|deposite|abonan|depositan|se incorporan|se generan|se producen|cargue|nacen|desembarcan'
const sale='vendo|cedo|pierdo|entrego|dono|doy|presto|salieron|sale|salen|salio|regalo|regale|di|dio|perdi|perdio|gaste|gasto|quite|retiro|retire|retiran|se retiran|vendi|vendio|entregue|entrego|entregan|saque|saco|sacaron|sacan|reparti|repartio|consumi|consumio|consumen|se consumen|use|uso|se usan|despegan|despega|despegaron|bajaron|bajan|se van|se marchan|se fueron|atienden|atiendo|atendemos|procesan|proceso|procesamos|respondo|responden|resuelven|resuelvo|resolvemos|despachan|despacho|terminan|termino|se completan|egresan|se eliminan|elimine|se borran|se pierden|se evaporan|se filtran|caducan|se descargan|se vacian|atendieron'
const accion=new RegExp('(?:^| )('+inicio+')$|(?:^| )('+entra+')$|(?:^| )('+sale+')$')
const nombreRol=['inicio','entrada','salida']
const contextoSaldo=/\b(?:saldo|inventario|balance|acumulacion|entradas? (?:menos|y) (?:las )?salidas?|sum\w* (?:las )?entradas?|rest\w* (?:las )?salidas?|se acumula\w*|flujo neto|cambio neto)\b/
const parte=t=>t.match(/\b(?:no (?:conocemos|sabemos|se(?= (?:cuant|el |la |los |las ))|conozco|me dicen|dicen|indican|mencionan|consta|esta claro|se sabe|esta indicada?|se conoce)|desconozco|sin saber|falta (?:conocer|saber)|ignoro|se desconoce|desconocemos|no hay datos (?:de|sobre))\b(.{0,65})/)?.[1]||''
const unidadVacia=/^(?:a|al|e|y|o|con|de|del|en|lo|los|la|las|el|por|cada|que|mas|menos|ahora|luego|antes|despues|ayer|hoy|solo|pero|para|tambien|mientras|sin|si|se|nos|me|te|entonces|asi|cuant[oa]s?|cual|quien|como|queda|quedan|tengo|tenemos|es|son|caben|limita|da|puede|juntos|juntas|alcanza|durante|tras|hasta|estan|delante|respectivamente|un|una|primero|finalmente|(?:segundo|minuto|hora|dia|semana|turno|ciclo|ronda)s?)$/
const agrupa=/^(?:etapas?|pasos?|maquinas?|lineas?|procesos?|operaciones?|fases?|equipos?|puestos?|modulos?|tubos?|bombas?|conductos?|canales?|rutas?|ramas?|hornos?|filas?|impresoras?|cintas?|talleres?|cajas?|estaciones?|filtros?|ventanillas?)$/
const rechazar=(patron,fuente,texto,limite)=>({texto,prueba:texto,limite,patron,fuente})
const critica='La capacidad supone trabajo continuo, la misma unidad y disponibilidad suficiente. Deja de valer si hay pérdidas, interrupciones o recursos compartidos que impiden esos ritmos.'
const condicion='El saldo requiere contar el mismo recurso en el mismo sistema, sin duplicar entradas ni salidas. Un cambio de unidad, propietario o intervalo obliga a revisar la cuenta.'
const contar=(u,n)=>n===1&&u.length>3?sustantivo56(u)?.baseSingular||u:u
// Evidencia de recorrido en un relato que no nombra la topología. Dos
// procesos sobre el mismo objeto son distintos de dos rutas alternativas.
const pasos=/\b(?:pasa[nr]?|cruza[nr]?|atraviesa[n]?|atravesar|va[n]?|circula[nr]?|transita[nr]?|ir|recorre[nr]?) (?:primero |antes |inicialmente )?por (?:[a-zñ]+ ){1,7}(?:y |e |despues |luego |mas tarde |a continuacion |entonces )(?:pasa[nr]? |va[n]? )?por [a-zñ]+\b/
const pasiva=/\bse [a-zñ]+ (?:y |e )?(?:despues|luego|a continuacion|mas tarde) se [a-zñ]+\b/
const eleccion=/\b(?:pasa[nr]?|cruza[nr]?|atraviesa[n]?|atravesar|va[n]?|circula[nr]?|transita[nr]?|ir|recorre[nr]?|se dirige[n]?|se envia[n]?|se asigna[n]?|se entrega[n]?) (?:a |por |en )?(?:solo |solamente |unicamente )?un[ao] (?:sol[ao] |unic[ao] )?de (?:las |los )?(?:[a-zñ]+ ){0,2}[a-zñ]+\b/
const simultaneo=/\b(?:por separado|al mismo tiempo|en simultaneo|simultaneamente|a la vez|independientemente|en forma simultanea|sin depender|independientes)\b/
const repartir=/\b(?:se reparten entre|se distribuyen entre|atiende[n]? por separado|trabaja[n]? por separado|trabaja[n]? de forma independiente|sin compartir recursos|cada un[oa] por su cuenta)\b/
const producir=/\b(?:etapas?|puestos?|maquinas?|equipos?|hornos?|mesas?|operarios?|procesos?|equipos?|talleres?|estaciones?|motores?|lineas?|trabajadores?|bombas?|canales?|impresoras?|ramas?|un[oa] (?:puede |logra |consigue )?[a-zñ]+ .{1,48} (?:y |e )(?:el |la )?otr[oa])\b/
const quiereSumar=/\b(?:sumar|sumo|sumamos|sumaria|se suman|debo sumar|suma de|agrego|añado|se agregan|combino|junto)\b/
const ritmoDeTrabajo=/\b(?:ritmos?|tasas?|capacidades?|rendimientos?|velocidades?|caudales?|produccion|limite|maxim[oa]|minim[oa]|unidades?|etapas?|lineas?|operaciones?)\b/
function recorrido(t){
 const s=serie.test(t)||pasos.test(t.replace(tasa,' '))||pasiva.test(t)
 const p=paralelo.test(t)||repartir.test(t)||eleccion.test(t)&&simultaneo.test(t)
 return s&&p?'mixto':s?'serie':p?'paralelo':''
}
function extraer(q,t){
 const palabras=t.split(' '),datos=[],formas=new Map()
 for(const x of q.match(/[\p{L}]+/gu)||[])formas.set(norm(x),x)
 for(let i=0;i<palabras.length;i++){
  const w=palabras[i]
  const ant=palabras.slice(Math.max(0,i-9),i).join(' ')
  const rol=ant.replace(/ (?:a|otras?|otros?|solo|exactamente|otras nuevas)$/,'').match(accion)
  const papel=rol?nombreRol[rol.slice(1).findIndex(Boolean)]:''
  if((w==='una'||w==='un'||w==='uno')&&!papel)continue
  if(cantidad56(w)===null&&w!=='ciento')continue
  let j=i+1,v=cantidad56(w)
  if(!/^\d/.test(w))for(let z=Math.min(i+9,palabras.length);z>i+1;z--){
   const p=palabras.slice(i,z).join(' ')
   if(/\d/.test(p))continue
   const valor=cantidad56(p)
   if(valor!==null){v=valor;j=z;break}
  }
  if(v===null)continue
  // «La capacidad de las dos» retoma los dos equipos, no aporta otra tasa.
  if(/\b(?:los|las|amb[ao]s|entre las|entre los)$/.test(ant)&&j===palabras.length&&v===datos.length)continue
  const x=palabras[j]||''
  if((w==='una'||w==='un'||w==='uno')&&(/^(?:equipo|linea|taller|maquina|primer|segundo|proceso|par|sistema|grupo|caso|lote|ejemplo|estacion|embudo|operador)$/.test(x)))continue
  const u=unidadVacia.test(x)||/^\d/.test(x)?'':formas.get(x)||x
  datos.push({v,u,ant,papel,sigue:palabras.slice(j,j+4).join(' ')})
  i=j-1
 }
 const mala=/\d[.,]\d|[-+−]\s*\d|%|\d\s*\/\s*\d|\d[a-z]|[a-z]\d|\d{8}/i.test(q)||datos.some(d=>d.v>maximo)||datos.length>10
 return {datos,mala}
}
function iguales(unidades){
 const u=unidades.filter(Boolean).map(s=>/^(?:[KMGT]?i?[Bb])$/.test(s)?s:raiz59(norm(s)))
 return new Set(u).size<=1
}
const rotulo=d=>{
 const m=d.ant.match(/(?:^| )(?:el|la|los|las) ([a-zñ]{3,24}) (?:solo )?(?:permite|procesa|produce|admite|hace|logra|imprime|entrega|alcanza|puede procesar|puede hacer|consigue|maneja|acepta|saca|prepara|limita|soporta|atiende|despacha|tiene capacidad de)$/)
 return m?.[1]
}

function capacidades(m,t){
 const {tipo,fuente,datos,periodos:ps}=m
 const patron=tipo==='serie'?'capacidad en serie':tipo==='paralelo'?'capacidad en paralelo':'recorrido de las unidades'
 const pedir=texto=>rechazar(patron,fuente,texto,critica)
 if(!tipo||tipo==='mixto')return pedir('Me falta saber cómo se reparte el trabajo. ¿Cada unidad pasa por todas las etapas en serie o se reparte entre canales independientes en paralelo?')
 const s=tipo==='serie'
 if(comparte.test(t))return pedir(s?'Necesito saber si cada unidad atraviesa todas las etapas sin pérdidas y si hay otro límite común.':'No puedo sumar las capacidades sin comprobar su independencia. ¿Qué capacidad tiene el recurso compartido o qué restricción impone?')
 if(m.mala||discontinuo.test(t)||/\b(?:durante|tras|lotes de|en \d+ (?:minutos?|horas?|dias?|turnos?)|por ciento|media|promedio|aumenta|disminuye|mitad|doble|triple)\b/.test(t))return pedir('Necesito las capacidades efectivas de cada etapa por un mismo intervalo. Puede haber variaciones o condiciones que no tengo cuantificadas.')
 if(!ps.length||new Set(ps).size>1)return pedir('Necesito todas las capacidades por el mismo intervalo. No puedo combinar ritmos en unidades de tiempo distintas directamente.')
 const esperado=m.cuenta
 if(esperado!==undefined&&esperado!==datos.length||datos.length<2||datos.length>8)return pedir('Falta aclarar las capacidades. Indica una tasa por cada etapa o canal, en el mismo intervalo.')
 const valores=datos.map(d=>d.v),u=datos.find(d=>d.u)?.u||'unidades'
 const pedido=t.match(/\bcuant[ao]s ([a-zñ]+) (?:pueden? |se )?(?:salen|salir|procesan|llegan|reciben|entregan|producen|aceptan|fabrican|terminan|sacan)\b/)?.[1]
 if(pedido&&u!=='unidades'&&!/^(?:unidades|puede|pueden|podrian|deben|mas|menos|se|nos|me|juntos|juntas)$/.test(pedido)&&!iguales([pedido,u]))return pedir('Preguntas por un producto distinto. ¿Qué relación tiene con las unidades de las capacidades declaradas?')
 if(!iguales(datos.map(d=>d.u)))return pedir('Las capacidades se expresan en unidades distintas. ¿Cuántas unidades equivalentes de un mismo producto procesa cada etapa?')
 const paso=periodo(ps[0]),v=s?Math.min(...valores):valores.reduce((a,b)=>a+b,0)
 const imin=valores.flatMap((x,i)=>x===v?[i]:[])
 const nombre=imin.length===1&&rotulo(datos[imin[0]])
 const cuello=imin.length===1?'la etapa '+(imin[0]+1)+(nombre?' («'+nombre+'»)':''):'las etapas '+imin.map(i=>i+1).join(' y ')
 const calcular=s?'En serie, cada unidad pasa por todas las etapas. El ritmo lo '+(imin.length===1?'limita ':'limitan ')+cuello+'.':'En paralelo, si los canales son independientes y se reparten el trabajo, sumo sus capacidades.'
 const cuenta=s?'mínimo de '+valores.join(', '):valores.join(' + ')
 const contraste=s?'Todas las etapas permiten al menos '+v+' y una de ellas no acepta más.':'Al restar las capacidades de los demás canales recupero la primera. '+v+' − '+(v-valores[0])+' = '+valores[0]+'.'
 const prefijo=m.traslado?'Conservo el recorrido del primer ejemplo. ':m.cambio?'El recorrido cambió. ':''
 const texto=prefijo+calcular+' El máximo sostenido es '+v+' '+contar(u,v)+' por '+paso+' ('+cuenta+' = '+v+').'
 return {texto,patron,fuente,limite:critica,prueba:cuenta+' = '+v+'. '+contraste}
}

const preguntaSaldo=/\b(?:quedan|quedaran|quedarian|aumenta\w*|cuant[oa]s? (?:hay|[a-zñ]+ (?:[a-zñ]+ )?(?:hay|tengo|tenemos|tiene|tendremos|se acumulan|se suman|quedan|tendra|tendre)|tengo|tendria|tendre|tiene|tendra|tenemos|tendremos|faltan|sobran|restan|se acumula\w*|se suman|mas|crece|cambia)|total final|cantidad final|que cantidad queda|cual es el total|cuant[oa]s? (?:me |nos |le )?queda\w*|cambio neto|saldo|balance|crece|ritmo neto|pendientes?|variacion neta)\b/
const respuestaDirecta=/\b(?:cuant[oa]s?|dime|calcula|cual es|que cantidad|que variacion|que cantidad|que saldo|que cambio|halla)\b/
const incognita=(texto,rol)=>{
 if(!texto)return ''
 if(rol==='salida'&&/\bdespegues?\b/.test(texto))return 'despegues'
 if(rol==='entrada'&&/\baterrizajes?\b/.test(texto))return 'aterrizajes' 
 const m=texto.match(new RegExp('(?:^| )('+ (rol==='salida'?sale:entra) +')(?: |$)'))
 if(m)return m[1].startsWith('despeg')?'despegues':m[1].startsWith('aterriz')?'aterrizajes':m[1]
 return ''
}
const conjunto=(m,t)=>{
 const {fuente,datos,periodos:ps}=m
 const patron=ps.length?'balance de flujos':'balance de existencias'
 const pedir=texto=>rechazar(patron,fuente,texto,condicion)
 const base=datos.filter(d=>d.papel==='inicio'),inicial=base[0]?.v
 const ingresos=datos.filter(d=>d.papel==='entrada'),egresos=datos.filter(d=>d.papel==='salida')
 if(m.mala||discontinuo.test(t)||base.length>1||datos.some(d=>!d.papel)||/\b(?:viajes|cada uno|el doble|por igual|por persona|cada una|cada vez|durante|tras|hace \d|en \d+ (?:minutos?|horas?|dias?|turnos?)|se pierde|hasta \d|capacidad de|pueden? (?:atender|procesar|salir|entrar|llegar|despegar))\b/.test(t))return pedir('Necesito identificar sin ambigüedad la cantidad inicial y cada entrada o salida efectiva del mismo sistema.')
 if(new Set(ps).size>1)return pedir('Los intervalos no coinciden. Necesito la tasa de entrada y la de salida expresadas por el mismo intervalo.')
 const u=datos.find(d=>d.u)?.u||'unidades'
 if(!iguales(datos.map(d=>d.u)))return pedir('Los movimientos están en unidades distintas. Necesito una equivalencia para combinar las entradas, las salidas y el saldo inicial.')
 const intervalo=ps.length?' por '+periodo(ps[0]):''
 const faltaE=incognita(m.falta,'entrada'),faltaS=incognita(m.falta,'salida')
 const incompleto=(papel,falta)=>{
  const ejemplo=falta==='despegues'||falta==='aterrizajes'?' (número de '+falta+')':falta?' («'+falta+'»)':''
  const texto='Para calcular el cambio necesito la '+papel+ejemplo+intervalo+'. No puedo suponer que sea cero.'
  return pedir(texto)
 }
 if(!ingresos.length&&(ps.length||faltaE))return incompleto('entrada',faltaE)
 if(!egresos.length&&(ps.length||faltaS))return incompleto('salida',faltaS)
 if(m.falta&&!m.completado)return pedir('Hay un movimiento sin cuantificar. ¿Qué cantidad entró y qué cantidad salió del sistema?')
 const suma=xs=>xs.reduce((a,d)=>a+d.v,0)
 const entra=suma(ingresos),sale=suma(egresos),delta=entra-sale
 const cambio=delta===0?'El saldo no cambia. El cambio neto es 0 '+u+intervalo+'.':(delta>0?'Se suman ':'Se restan ')+Math.abs(delta)+' '+contar(u,Math.abs(delta))+intervalo+'.'
 const traslado=m.traslado?'Conservo la regla del saldo y uso los datos nuevos. ':''
 const variacion=traslado+cambio+' Entradas menos salidas, '+entra+' − '+sale+' = '+delta+'.'
 if(inicial===undefined){
  if(!ps.length&&!/\b(?:cambio|variacion|diferencia|mas|menos|net[oa])\b/.test(t))return pedir(variacion+' Para el total falta saber cuánto había al inicio.')
  return {texto:variacion+(delta<0?' Solo mientras haya suficientes existencias.':''),patron,fuente,limite:condicion,prueba:'Al sumar las salidas al cambio recupero las entradas. '+delta+' + '+sale+' = '+entra+'.'}
 }
 if(ps.length){
  if(/\b(?:net[oa]|cuant[oa]s? mas|cambio|por hora|por minuto)\b/.test(t)&&/\b(?:net[oa]|mas|cambio|aument\w*|crece|disminuye)\b/.test(t))return {texto:variacion,patron,fuente,limite:condicion,prueba:'La variación excluye lo que ya había al comienzo.'}
  return pedir('Para dar un saldo final necesito la duración de esos ritmos de entrada y salida.')
 }
 let verificar=inicial
 for(const d of datos){
  if(d.papel==='inicio')continue
  verificar+=d.papel==='entrada'?d.v:-d.v
  if(verificar<0)return pedir('Las salidas superan las existencias en un paso. Necesito confirmar el orden y si hubo otra entrada.')
 }
 const v=inicial+delta
 if(verificar!==v||datos[0]!==base[0])return pedir('Necesito conocer el saldo antes de los movimientos.')
 const texto=traslado+(v===1?'Queda ':'Quedan ')+v+' '+contar(u,v)+'. Empiezo con '+inicial+', sumo las entradas y resto las salidas. '+inicial+' + '+entra+' − '+sale+' = '+v+'.'
 return {texto,patron,fuente,limite:condicion,prueba:'Al deshacer los movimientos recupero la cantidad inicial. '+v+' + '+sale+' − '+entra+' = '+inicial+'.'}
}

const leerCapacidad=(muestra,ps,tipo,fuente,anterior)=>{
 const ds=[...muestra.datos]
 let cuenta
 if(ds.length>=2&&ds[0].v<=10&&ds[0].u&&(
    (agrupa.test(norm(ds[0].u))&&!/^(?:por|al|cada|a la) /.test(ds[0].sigue.split(' ').slice(1).join(' '))&&(!/^(?:cajas?|filas?)$/.test(norm(ds[0].u))||ds[0].v===ds.length-1))
    ||/^[a-zñ]+ (?:que |de |en |independientes|trabajan|procesan|con |a |son )/.test(ds[0].sigue)&&ds[0].v===ds.length-1)){
  cuenta=ds.shift().v
 }
 const traslado=!!(anterior?.tipo&&!tipo)
 const cambio=!!(anterior&&tipo&&anterior.tipo!==tipo)
 return {clase:'capacidad',tipo:tipo||anterior?.tipo||'',fuente:traslado?anterior.fuente:fuente,datos:ds,cuenta,periodos:ps,mala:muestra.mala,traslado,cambio}
}
function etapaPrevia(t){
 return pasos.test(t)||pasiva.test(t)||eleccion.test(t)||repartir.test(t)||ritmoDeTrabajo.test(t)||/\b(?:etapas?|pasar|cruzar|atravesar|controles|equipos?|independientes|rendimientos|ritmo|capacidad|capacidades|trabajo|produc\w*|fabric\w*|piezas?|proces\w*|suma\w*|menor|mayor|maximo|minimo|lenta|lento|cada uno|cada una|reparte\w*|unidades|ramas|entregan|salida|van en|puestos|pasan|canales|en serie|en paralelo)\b/.test(t)
}
function preguntaCapacidad(t){
 return /\b(?:maxim[oa]s?|cuant[oa]s?|que (?:ritmo|capacidad|tasa|etapa|parte|limita|sale|cantidad|flujo)|capacidad (?:total|conjunta)|cual (?:es|sera|seria|limita|marca|frena)|limite|tope|capacidad conjunta|ritmo (?:final|sostenido|conjunto)|calcula|halla|cuello de botella|rendimiento)\b/.test(t)
}

export function crearFlujos69(){
 let estado=null
 const borrar=()=>{estado=null}
 function turno(q){
  const previo=estado
  borrar()
  if(typeof q!=='string'||q.length>760||/[\p{C}]/u.test(q)||q.trim().startsWith('/')||reservado24(q)||sinRegistro45(q))return null
  const texto=q.normalize('NFC').trim()
  const t=norm(texto.replace(/\/(hora|minuto|segundo|día|dia|h|min|s)\b/gi,(_,x)=>' por '+({h:'hora',min:'minuto',s:'segundo'}[x]||x)))
  if(!t||ajeno.test(t)||/^(?:corrijo|correccion|rectifico|me equivoque|quise decir|en realidad|mejor dicho|perdon|quise poner|deshaz|restaura)\b/.test(t))return null
  if(previo&&/^(?:ok|entendido|vale|bien|gracias|perfecto)$/.test(t)&&!previo.pausa){
   estado={...previo,pausa:true}
   return null
  }
  const ps=periodos(t)
  const desconocido=parte(t)
  const pregunta=/[?¿]/.test(q)||!desconocido&&pide.test(t)
  // Preguntar si se pueden sumar las tasas no declara por sí solo que
  // los puestos sean independientes. Separar la propuesta de la evidencia.
  const hechos=pregunta?t.replace(/\b(?:sumo|sumamos|sumar|se suman|suma|junto) (?:sus|las|ambas) (?:capacidades|tasas|producciones|rendimientos|caudales|ritmos|velocidades)\b|\b(?:capacidades|rendimientos|tasas|caudales|ritmos) se suman\b/g,''):t
  const tipo=recorrido(hechos)
  const circuito=previo?.clase==='capacidad'?previo:null
  const saldo=previo?.clase==='saldo'?previo:null
  const consultaSuma=pregunta&&!ps.length&&quiereSumar.test(t)&&ritmoDeTrabajo.test(t)
  if(!consultaSuma&&!ps.length&&!tipo&&!previo&&!pista.test(t)&&!contextoSaldo.test(t)&&!(accion.test(t.split(' ').slice(0,1)[0])&&/\b(?:entraron|salieron|recibi|regale|bajaron|subieron)\b/.test(t)))return null
  const muestra=extraer(texto,t),ds=muestra.datos
  // Si cambia el dueño de la acción, no mezclar inventarios por proximidad.
  if(/\b(?:tenia|tengo|empece|contaba|parti|inicie)\b/.test(t)&&/\b[A-ZÁÉÍÓÚÑ][a-záéíóúñ]+ (?:recibió|compró|regaló|vendió|perdió|añadió|entregó|usó|ganó)(?= )/u.test(texto))muestra.mala=true
  const preguntar=respuestaDirecta.test(t)&&preguntaSaldo.test(t)
  // La pregunta es si la regla sobrevive a un cambio de organización,
  // no cuánto producen los canales del ejemplo anterior.
  if(consultaSuma&&(tipo||circuito||producir.test(t))){
   const fuente=circuito?.fuente||texto
   if(comparte.test(t))return rechazar('dependencia',fuente,'No puedo sumar sin conocer la capacidad del recurso que comparten.',critica)
   const mismo=tipo||(!pista.test(t)&&!producir.test(t)&&!/\b(?:tambien|otro|otra|nuevo|nueva|distinto)\b/.test(t)?circuito?.tipo:'')
   if(mismo==='serie')return {texto:'No. Cada unidad necesita todas las etapas en serie. La más lenta limita el ritmo de salida. Se toma la menor capacidad, aunque haya varias unidades en proceso a la vez.',patron:'capacidad en serie',fuente,limite:critica,prueba:'La etapa de menor capacidad tendría que producir por encima de su propio límite para sostener una tasa mayor.'}
   if(mismo==='paralelo')return {texto:'Si se reparten las unidades y sus capacidades son independientes, sí se pueden sumar los ritmos en paralelo.',patron:'capacidad en paralelo',fuente,limite:critica,prueba:'Cada unidad queda terminada por una rama y se cuenta una sola vez.'}
   return rechazar('recorrido de las unidades',fuente,'¿Cada unidad recorre todas las etapas en serie o se reparte el trabajo en paralelo?',critica)
  }
  const aclaracion=circuito&&!circuito.tipo&&tipo&&circuito.periodos.length
  if(circuito?.datos.length&&!ds.length&&(pregunta||aclaracion)&&t.split(' ').length<=19){
   if(comparte.test(t))return rechazar('dependencia',circuito.fuente,'Si comparten un recurso no puedo dar por válida la suma. Necesito su capacidad y el modo de reparto.',critica)
   if(tipo||preguntaCapacidad(t)&&!/\b(?:quien|cuando|donde|edad|año|años|costaria|cuesta|pesa|color|material|historia|sabes|idioma|hoy|fecha|horario|distancia|hora es|cuantas letras|cuantos minutos|cuanto tiempo)\b/.test(t)){
    const modelo={...circuito,tipo:tipo||circuito.tipo,cambio:!!tipo&&!!circuito.tipo&&tipo!==circuito.tipo,traslado:false,periodos:[...circuito.periodos,...ps]}
    if(aclaracion)modelo.fuente=circuito.fuente+' '+texto
    if(modelo.tipo&&modelo.periodos.length&&(!modelo.datos[0].u||!/\bcuant[oa]s? [a-zñ]+ (?:salen|procesan|producen|sacan|terminan)\b/.test(t)||t.includes(norm(modelo.datos[0].u)))){
     estado=modelo
     return capacidades(modelo,t)
    }
   }
  }
  if(!tipo&&circuito&&ds.some(d=>d.papel==='entrada')&&ds.some(d=>d.papel==='salida')){
   if(!iguales(ds.map(d=>d.u)))return rechazar('balance de flujos',texto,'Las entradas y las salidas no tienen la misma unidad. Necesito una equivalencia.',condicion)
   return null
  }
  // A falta de pista, dos límites de producción no permiten elegir entre
  // mínimo y suma. Evitar que un balance o una corrección parezcan tasas.
  const dosTasas=ps.length&&ds.length>=2&&!ds.some(d=>d.papel==='entrada')&&
   !/\b(?:pendientes?|acumula\w*|de mas|quedan|cuantos mas|cambio neto|al cabo de|cada uno|cada una)\b/.test(t)&&
   (pista.test(t)||producir.test(t)&&(ritmoDeTrabajo.test(t)||/\b(?:hace[nr]?|elabora[nr]?|completa[nr]?|termina[nr]?|imprime[n]?|procesa[nr]?|fabrica[nr]?|admite[n]?|produce[n]?|arma[nr]?|atiende[n]?|revisa[nr]?)\b/.test(t)))
  const topologia=tipo||circuito&&pista.test(t)||circuito&&ds.length>=1&&ps.length&&(ds.length>=2||desconocido)||dosTasas
  if(topologia&&(!pregunta||preguntaCapacidad(t))){
   const modelo=leerCapacidad(muestra,ps,tipo,texto,circuito)
   if(!pregunta){
    const premisa=ds.length?t:t.replace(/\b(?:varios|varias|unos|unas)\b/g,'')
    if(tipo!=='mixto'&&etapaPrevia(t)&&!discontinuo.test(premisa)&&!comparte.test(t)&&!muestra.mala)estado=modelo
    return null
   }
   if(ps.length&&modelo.datos.length&&!/\b(?:por pieza|tiempo de|cuanto tard\w*|cuanto tiempo|por cada|total de horas|cuantas horas|que hora)\b/.test(t)){
    if(!comparte.test(t)&&!discontinuo.test(t)&&!muestra.mala)estado=modelo
    return capacidades(modelo,t)
   }
  }

  const etiquetados=ds.filter(d=>d.papel)
  const base=ds.some(d=>d.papel==='inicio'),entradas=ds.some(d=>d.papel==='entrada'),salidas=ds.some(d=>d.papel==='salida')
  const patronSaldo=base&&(entradas||salidas)||entradas&&salidas||contextoSaldo.test(t)
  if(saldo?.falta&&preguntar&&!etiquetados.length&&/\b(?:en|durante|tras) \d+ (?:minutos|horas|dias|semanas|turnos)\b/.test(t)){
   const paso=periodo(saldo.periodos[0])
   const papel=saldo.datos.some(d=>d.papel==='entrada')?'salida':'entrada'
   if(paso&&!saldo.datos.some(d=>d.papel===papel)){
    const texto='Antes de proyectar el saldo necesito la '+papel+' por '+paso+'. La duración no proporciona esa tasa.'
    return rechazar('balance de flujos',saldo.fuente,texto,condicion)
   }
  }
  if(saldo?.datos.length&&!pista.test(t)&&!base&&(preguntar&&!ds.length||saldo.falta&&ds.length===1&&(entradas||salidas))){
   if(ds.length===1&&saldo.datos.some(d=>d.papel===ds[0].papel))return null
   if(!ds.length&&/\b(?:color|material|precio|edad|año|fecha|hora es|autor|origen|modelo|idioma)\b/.test(t))return null
   const palabra=t.match(/\bcuant[ao]s ([a-zñ]+) (?:mas |menos )?(?:quedan|se suman|se acumulan|hay|llegan|debo)\b/)?.[1]
   const unidad=saldo.datos.find(d=>d.u)?.u
   if(palabra&&unidad&&!/^(?:me|se|nos|le|pendientes|mas|menos|unidades)$/.test(palabra)&&!iguales([unidad,palabra]))return null
   const m={...saldo,datos:[...saldo.datos,...ds],periodos:[...saldo.periodos,...ps],completado:!!ds.length,mala:saldo.mala||muestra.mala}
   if(!m.completado)estado=m
   return conjunto(m,t)
  }
  if(!pregunta&&(patronSaldo||ps.length&&etiquetados.length&&(desconocido||entradas||salidas))){
   if(!muestra.mala&&!discontinuo.test(t.split(' no ')[0])&&(!/\bno\b/.test(t)||desconocido)&&!/\b(?:distinto|ningun|nunca)\b/.test(t)){
    estado={clase:'saldo',fuente:texto,datos:ds,periodos:ps,falta:desconocido}
   }
   return null
  }
  if(!pregunta||!preguntar||!etiquetados.length||ps.length&&(!desconocido||/\b(?:durante|al cabo de|tras|en \d+ (?:minutos?|horas?|dias?|turnos?))\b/.test(t)))return null
  // Las cuentas corrientes de la conversación pertenecen al libro de saldos
  // de la 64. Solo entran aquí una transferencia o una incógnita de flujo.
  const traslado=!!saldo&&(pista.test(t)||patronSaldo)
  const directo=pista.test(t)&&base&&(entradas||salidas)
  if(!traslado&&!directo&&!(desconocido&&ps.length))return null
  const m={clase:'saldo',fuente:traslado?saldo.fuente:texto,datos:ds,periodos:ps,falta:desconocido,mala:muestra.mala,traslado}
  const comprobable=desconocido?t.replace(/\bno (?:sabemos|se|conozco|conocemos|se sabe|se conoce|indican|consta|dicen|hay datos)\b/,''):t
  if(desconocido&&ps.length)estado=m
  return conjunto(m,comprobable)
 }
 return {turno,borrar}
}

