// Hechos de un solo hilo. Cada operador proyecta un estado nuevo. No se
// concatena la respuesta anterior para intentar adivinar los datos de entrada.
import {cantidad56} from './numero56.mjs'
import {normal59} from './indice59.mjs'
import {elemento60,resolverQuimica59,continuarQuimica59} from './quimica59.mjs'
import {lugares60} from './razonarVida59.mjs'
import {resolverVida59,conceptosVida59} from './vida59.mjs'

const salida=(tema,estado,texto,razon)=>({tema,estado,texto,razon})
const cifra=x=>+x.toPrecision(12)
const conocido=x=>x!==null&&x!==undefined
const distintos=a=>[...new Set(a)]
const signo=n=>n>0?'+'+n:n<0?'−'+(-n):'0'
const particulas=(n,particula)=>n+' '+(n===1?particula.replace('on','ón'):particula+'es')
const consulta=/\b(?:que|cuant[oa]s?|cual|como|dime|calcula|determina|halla|indica|averigua)\b/
const continuidad=/^(?:y|si|ahora|luego|despues|pero|entonces|con|resulta|en ese|respecto a|en el mismo|por tanto|a continuacion|es |tiene )\b/

// Los tres invariantes son Z = protones, A = Z + N y q/e = Z − electrones.
// El número de electrones es una cantidad, el verbo determina si se trata
// de una observación absoluta o de un incremento (que no se puede sustituir).
const atomo=/\b(?:atomo|isotopo|ion|cation|anion|numero atomico|numero masico|numero de masa|nucleones|proton(?:es)?|electron(?:es)?|neutron(?:es)?)\b/
const verbos=/\b(?:pierde|perdio|perdiera|perdiese|perder|cede|cedio|cediera|ceder|libera|libero|suelta|dona|expulsa|quita|quito|quitamos|quitan|retiro|retiran|saco|resto|restan|arranco|arrancan|extraigo|extraen|robo|gana|gano|ganara|ganase|ganar|recibe|recibio|recibiera|capta|capto|captura|acepta|absorbe|recupera|recupero|recuperase|recuperara|añado|añaden|agrego|agregan|sumo|suman|doy|dan|pongo)\b/g
const resta=/^(?:pier|perd|ced|liber|suelta|dona|expulsa|quit|retir|saco|rest|arranc|extra|robo)/
const palabraParticula=/^(?:electron|proton|neutron)(?:es)?$/
function cantidadFinal(palabras,fin){
 for(let i=Math.max(fin-6,0);i<fin;i++){
  const n=cantidad56(palabras.slice(i,fin).join(' '))
  if(n!==null)return {n,desde:i}
 }
 return null
}
function leerElementos(q){
 // No confundir conjunciones y artículos al inicio de una oración con símbolos.
 const s=q.normalize('NFC').replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/gu,x=>'⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(x))
 .replace(/⁺/g,'+').replace(/[⁻−]/g,'-')
 const candidatos=[]
 for(const m of s.matchAll(/(?<![\p{L}\d])(\p{L}+)(?:(?:-(\d{1,3}))|(?:\^?(\d{0,3})([+-])))?(?![\p{L}\d])/gu)){
  if(!m[2]&&!m[4]&&/^(?:Si|La|Es|Y|No|Se|Al|Te|He|Ir|As|Ni|De|En|Una|El)$/.test(m[1])&&
   !(m.index>0&&/(?:de|del|el|elemento|ion|isotopo|atomo|simbolo) $/i.test(s.slice(0,m.index))&&!/\p{L}/u.test(s.slice(m.index+m[0].length))))continue
  const el=elemento60(m[1])
  if(!el)continue
  const carga=m[4]?(m[4]==='+'?1:-1)*(m[3]?+m[3]:1):null
  candidatos.push({p:el.z,a:m[2]?+m[2]:null,carga})
 }
 return candidatos
}
function transferencias(t,permitirElipsis,campoPrevio){
 const partes=t.split(' ')
 const cambios=[],indices=new Set()
 const acciones=[...t.matchAll(verbos)]
 for(const m of acciones){
  const i=t.slice(0,m.index).split(' ').length-1
  if(partes[i-1]==='no'||partes[i-1]==='sin')return {error:'¿La transferencia ocurre o solo es una posibilidad que estás descartando?'}
  let j=i+1
  while(/^(?:los|el|otros|otras|exactamente|solo|tambien|ahora|despues)$/.test(partes[j]))j++
  let n=null
  for(let k=Math.min(j+6,partes.length);k>j;k--){
   const valor=cantidad56(partes.slice(j,k).join(' '))
   if(valor!==null){n=valor;j=k;break}
  }
  if(n===null&&/^(?:otro|otra)$/.test(partes[j])){n=1;j++}
  if(n===null&&partes[j]==='electron')n=1
  if(partes[j]==='mas')j++
  const campo=partes[j]
  if(palabraParticula.test(campo)){
   if(n===null)return {error:'¿Cuántas partículas gana o pierde? Necesito una cantidad entera para actualizar el conteo.'}
   indices.add(j)
  }else if(n===null||!(permitirElipsis||cambios.length)||campo&&!/^(?:y|luego|despues|ahora|como|cuant[oa]s?|que|con|cual|se|en|al|otra|del|de|vuelve|queda|quedara|tendria|conserva)$/.test(campo)){
   // Una cuenta con otra unidad nunca modifica el átomo activo.
   return {ajeno:true}
  }
  const objetivo=campo&&palabraParticula.test(campo)?campo[0]:cambios.at(-1)?.campo??campoPrevio??'e'
  cambios.push({campo:objetivo,delta:(resta.test(m[0])?-1:1)*n})
 }
 return {cambios,indices}
}
function leerConteos(q,t,indices,elementos){
 const valores={p:[],e:[],n:[],a:[],carga:[]},partes=t.split(' ')
 for(const x of elementos)for(const k of ['p','a','carga'])if(conocido(x[k]))valores[k].push(x[k])
 for(const [i,w] of partes.entries()){
  if(!palabraParticula.test(w)||indices.has(i))continue
  const c=cantidadFinal(partes,i)
  if(c)valores[w[0]].push(c.n)
 }
 for(const [k,re] of [
  ['p',/\b(?:numero atomico|numero de protones) (?:de (?:un |este |ese |el )?(?:elemento|atomo|isotopo) )?(?:(?:es|de|vale|igual a) )?(\d+)\b/g],
  ['a',/\b(?:numero masico|numero de masa|masa numerica) (?:(?:es|de|vale|igual a) )?(\d+)\b/g],
  ['e',/\bnumero de electrones (?:(?:es|de|vale|igual a) )?(\d+)\b/g],
  ['n',/\bnumero de neutrones (?:(?:es|de|vale|igual a) )?(\d+)\b/g]
 ])for(const m of t.matchAll(re))valores[k].push(+m[1])
 for(const m of q.matchAll(/\b([AZN])\s*=\s*(\d+)\b/gi))valores[({A:'a',Z:'p',N:'n'})[m[1].toUpperCase()]].push(+m[2])
 for(const m of q.matchAll(/\bcarga(?: (?:neta|i[oó]nica|el[eé]ctrica|inicial))*(?: (?:es|de|ten[ií]a|era|vale|igual a))?\s*[:=]?\s*([+−-]|m[aá]s|menos)?\s*(\d+)\b/gi)){
  valores.carga.push((/^(?:−|-|menos)$/i.test(m[1])?-1:1)*Number(m[2]))
 }
 // «¿Es neutro?» no es un dato de partida.
 const enunciado=t.replace(/\b(?:queda|vuelve|volveria|ser|sigue siendo|sera|seria|es todavia|esta ahora|quedara|o) (?:siendo |a ser )?(?:neutr[oa]|sin carga)\b/g,' ')
 const preguntaNeutra=/¿(?:es|esta|sigue|está|se queda|queda|eso es) (?:un )?(?:[áa]tomo )?(?:neutr[oa]|sin carga)|\bes neutr[oa] *\?/i.test(q)
 if(!preguntaNeutra&&/\b(?:neutr[oa]|sin carga|carga (?:nula|cero))\b/.test(enunciado))valores.carga.push(0)
 if(/\bsin electrones\b/.test(t))valores.e.push(0)
 const d={}
 for(const [k,a] of Object.entries(valores)){
  if(distintos(a).length>1)return null
  if(a.length)d[k]=a[0]
 }
 return d
}

const nombresAtomo=el=>el?[el.nombre,el.sim,'átomo de '+el.nombre,'ion de '+el.nombre]:[]
function simbolo(el,carga){
 if(!carga)return el.sim
 const magnitud=Math.abs(carga)
 const n=magnitud>1?String(magnitud).replace(/\d/g,d=>'⁰¹²³⁴⁵⁶⁷⁸⁹'[d]):''
 return el.sim+n+(carga<0?'⁻':'⁺')
}
function conTabla(q,t,ant){
 const el=elemento60(ant.p)
 if(!el||/\b(?:historia|clase|usuarios|personas|musical|grupo sanguineo|de la onda|planeta|luna|sol|rotacion|traslacion|frecuencia|mitosis|partido|equipos?|puntos|otra cosa|otro tema)\b/.test(t))return null
 const situar=/^(?:y |entonces |ahora |ese elemento |dime |me dices |que |cual es |cuales son |en |a |su |el |con |de |la )*(?:(?:que|cual) )?(?:grupo|periodo|masa atomica|peso atomico|posicion|ubicacion)(?: y (?:su |el |en que |en cual )?(?:grupo|periodo))?(?: (?:tiene|esta|es|pertenece|ocupa|en la tabla periodica|ese elemento|este elemento|este atomo|ese ion|queda|se encuentra))*$/.test(t)
 const mover=/\b(?:izquierda|derecha|bajo|subo|arriba|abajo)\b/.test(t)&&/\b(?:casillas?|filas?|columnas?|periodos?|grupos?)\b/.test(t)
 if(!situar&&!mover)return null
 const r=situar?
  resolverQuimica59((/masa atomica|peso atomico/.test(t)?'Peso atómico de ':'Número atómico de ')+el.nombre):
  el.grupo?continuarQuimica59(q,{q:'Tabla periódica',r:{tema:'Tabla periódica',posicion:{grupo:el.grupo,periodo:el.periodo}}}):null
 if(!r)return null
 if(r.duda)return salida('Tabla periódica',ant,r.duda,'La tabla no confirma esa posición.')
 if(!r.respuesta)return null
 let estado=ant
 if(mover){
  // La nueva casilla identifica el elemento, no el isótopo o ion anterior.
  const nuevo=Array.from({length:118},(_,i)=>elemento60(i+1)).find(x=>x.grupo===r.posicion?.grupo&&x.periodo===r.posicion?.periodo)
  if(!nuevo)return null
  estado={tipo:'atomo',p:nuevo.z,e:null,n:null,carga:null,etiquetas:nombresAtomo(nuevo)}
 }
 return {...salida(r.tema,estado,r.respuesta,r.metodo),fuente:r.fuente}
}
function resolverAtomo(q,t,previo){
 const ant=previo?.tipo==='atomo'?previo:null
 // Un signo aislado solo responde a la pregunta de carga pendiente.
 if(ant?.pendientes){
  const c=q.trim().match(/^(?:(?:es|era|ten[ií]a|vale|carga|carga de|su carga es) )?([+−-]|m[aá]s |menos )\s*(\d{1,3})(?:\s*e)?[.!]?$/i)
  if(c){
   q='Su carga inicial es '+(/^(?:-|−|menos )$/i.test(c[1])?'-':'+')+c[2]
   t=normal59(q)
  }else if(/^(?:(?:es|era|vale) )?\d{1,3}$/.test(t)&&+t!==0){
   return salida('Ion',ant,'¿Ese valor corresponde a la carga o al número de electrones? Para la carga necesito el signo.','Una cantidad sin signo ni unidad no determina el estado del ion.')
  }
 }
 if(ant){
  const posicion=conTabla(q,t,ant)
  if(posicion)return posicion
 }
 const pendiente=ant?.pendientes&&/^(?:es|era|tiene|tenia|habia|con|su|cuenta|el elemento|en principio|se trata de|un atomo)\b/.test(t)
 const abrevia=ant&&([...t.matchAll(verbos)].some(m=>/^(?:(?:que|ocurriria|pasa|pasaria|resulta|sucede|y|si|le|se|ahora|despues|luego|entonces|pero|en|cambio|vez|lugar|de|eso|uno|dos|tres|\d+|mas|menos|antes|otra|mejor) )*$/.test(t.slice(0,m.index)))
 ||/\b(?:su carga|que carga|que elemento|cual es el elemento|su simbolo|que simbolo|que signo|cual es su signo|cuantos (?:le )?quedan|cuantos tiene (?:ahora|en total)|neutro|su numero de masa|con carga|carga neta|queda cargado|carga inicial|y la carga|cual es la carga)\b/.test(t))
 if(!atomo.test(t)&&!abrevia&&!pendiente&&!/\bZ\s*=\s*\d/.test(q))return null
 if(/\b(?:moles?|atomos|iones|nucleos|particulas alfa|moleculas?|enlaces?|valencia|capa|externos?|orbital(?:es)?|configuracion|comparten|compartir|isoelectronico|oxidacion|electrolisis|carga nuclear|del nucleo en|culombios?|coulombs?|volt(?:ios?)?|corriente|porcentaje|relativista|fotones?|energia|masa molar|promedio|estabilidad|radiactiv[oa]|desintegracion|isotopos|compar[ao]|diferencias?|distinguen|de que estan hechos|particula elemental|un par de|pares de)\b/.test(t))return null
 if(/\b(?:que es|que son|que significa|define|para que sirve)\b/.test(t)&&!/\d/.test(t)&&!/\b(?:protones|neutrones|electrones) que significa\b/.test(t))return null
 if(/\b(?:carga|masa|peso|tamaño|velocidad) (?:electrica )?(?:de un |del )(?:proton|electron|neutron)\b/.test(t))return null
 const el=leerElementos(q)
 const res=(texto,estado=ant,tema='Ion',razon='Conservación de la carga y conteo de partículas del átomo.')=>salida(tema,estado,texto,razon)
 const duda=texto=>res(texto,ant,'Átomo','Falta una condición o hay datos incompatibles. No cambié el conteo.')
 if(/\d\s*[.,/]\s*\d|\bmenos\s+\d+\s+(?:proton|neutron|electron)|[-−]\s*\d+\s+(?:proton|neutron|electron)/iu.test(q)||/\b(?:medio|media|mitad|algunos|varios|al menos|mas de|menos de)\b/.test(t))
  return duda('¿Qué conteos enteros no negativos tiene un solo átomo o ion?')
 const tr=transferencias(t,!!ant||!!el.length||/\b(?:protones|atom[oa]|ion)\b/.test(t),ant?.ultimo)
 if(tr.ajeno)return null
 if(tr.error)return duda(tr.error)
 if(tr.cambios.length>1&&/\bo\b/.test(t))return duda('¿Qué transferencia quieres estudiar primero? Las alternativas no son cambios consecutivos.')
 const datos=leerConteos(q,t,tr.indices,el)
 if(!datos)return duda('Los datos se contradicen o hay más de una especie. ¿Puedes confirmar el elemento, los conteos y la carga inicial?')
 const nuevo=/\b(?:nuevo|otro|un) (?:atomo|ion|nucleo|isotopo|cation|anion)\b/.test(t)&&!/\b(?:ese|este|mismo) (?:atomo|ion|nucleo|isotopo|cation|anion)\b/.test(t)
 const ionHipotetico=ant&&/\b(?:si (?:ahora )?(?:es|fuera|fuese) un (?:ion|cation|anion)|se ioniza|se convierte en un ion)\b/.test(t)&&!tr.cambios.length
 const mismo=ant&&(!nuevo||pendiente||ionHipotetico)&&(!conocido(datos.p)||!conocido(ant.p)||datos.p===ant.p)&&
  (pendiente||abrevia||continuidad.test(t)||!Object.keys(datos).length||/\b(?:ese|este|misma|mismo|le (?:quedan|corresponden)|sus|conserva|mantiene|sigue|su carga)\b/.test(t))
 const alterno=mismo&&/\b(?:en vez|en lugar|alternativa|partiendo de nuevo|volviendo al inicial|desde el principio|al principio|al inicio|antes de|originalmente|inicialmente)\b/.test(t)
 const base=mismo?(ionHipotetico?{p:ant.p,n:ant.n}:alterno&&ant.antes?ant.antes:ant):{}
 const pideN=/\b(?:cuantos neutrones|numero de neutrones|y (?:los |sus )?neutrones|dime los neutrones|halla los neutrones|calcula (?:sus |los )?neutrones)\b/.test(t)
 const pideA=/\b(?:numero masico|numero de masa|nucleones)\b/.test(t)
 const pideP=/\b(?:cuantos protones|numero atomico|numero de protones|y (?:los |sus )?protones|simbolo|que elemento|cual es el elemento)\b/.test(t)
 const identidad=/\b(?:que (?:determina|indica|define|identifica|representa|fija|significa|implica)|que nos dice|de que elemento|que elemento es)\b/.test(t)&&conocido(datos.p)
 const pideE=/\b(?:cuantos electrones|numero de electrones|y (?:los |sus )?electrones|cuantos (?:le )?quedan|cuantos tiene ahora|carga|anion|cation)\b/.test(t)||tr.cambios.some(c=>c.campo==='e')||!!base.pendientes
 if(!Object.keys(datos).length&&!mismo&&!tr.cambios.length)return null
 if(!pideN&&!pideA&&!pideP&&!pideE&&!tr.cambios.length&&!mismo&&!el.length&&!/\b(?:atomo|ion|nucleo)\b/.test(t))return null
 if(/\b(?:no|nunca|falso)\b/.test(t)&&!(el.some(x=>elemento60(x.p).sim==='No')&&!/\b(?:no|nunca|falso)\b/i.test(q.replace(/\bNo\b/,' '))))return null
 // Un valor absoluto reemplaza el dato previo del mismo tipo. Las cantidades
 // derivadas se vuelven a calcular después de aplicar las observaciones.
 const ion=/\b(?:ion|cation|anion|ionizad[oa])\b/.test(t)||base.ionInicial
 let {p,e,n,a,carga}=datos
 const cambios=[...(base.pendientes??[]),...tr.cambios]
 if(cambios.length>12)return duda('Hay muchos cambios pendientes. ¿Con qué conteo inicial seguimos?')
 const inversa=tr.cambios.length&&/\b(?:antes|tenia inicialmente|tenia al inicio|tenia al principio|al comenzar)\b/.test(t)&&/\b(?:ahora tiene|le quedan|quedo con|al final tiene|termina con|conserva) \w+ electron(?:es)?\b/.test(t)
 if(inversa){
  if(!conocido(e)||cambios.some(c=>c.campo!=='e')||conocido(carga))return duda('Para invertir el cambio, ¿cuántos electrones quedaron al final y cuántos se transfirieron?')
  e-=cambios.reduce((s,c)=>s+c.delta,0)
 }
 p??=base.p??null
 n??=conocido(a)?null:base.n??null
 if(!conocido(e)&&!conocido(carga)){
  e=base.e??null
  carga=base.carga??null
 }
 const zPorMasa=!conocido(p)&&conocido(a)&&conocido(n)
 if(zPorMasa)p=a-n
 const asumir=!!el.length&&!ion&&!conocido(e)&&!conocido(carga)&&!/\b(?:nucleo|cargado|carga neta|carga desconocida)\b/.test(t)
 if(asumir)carga=0
 const zPorCarga=!conocido(p)&&conocido(e)&&conocido(carga)
 if(zPorCarga)p=e+carga
 if(conocido(p)&&conocido(a))n??=a-p
 const electronesPorCarga=!conocido(e)&&conocido(p)&&conocido(carga)
 if(electronesPorCarga)e=p-carga
 if(conocido(p)&&conocido(e))carga??=p-e
 if(conocido(p)&&!elemento60(p)||conocido(n)&&(n<0||n>999)||conocido(e)&&(e<0||e>999)||
  conocido(p)&&conocido(n)&&conocido(a)&&p+n!==a||conocido(p)&&conocido(e)&&conocido(carga)&&p-e!==carga)
  return duda('El conteo no es compatible con ese elemento o esa carga. ¿Puedes confirmar los protones, neutrones, electrones y el número másico?')
 const antes={p,n,e,carga:carga??null}
 const estado={tipo:'atomo',...antes,antes:base.antes??null,ultimo:base.ultimo,etiquetas:nombresAtomo(elemento60(p))}
 if(ion&&!conocido(e))estado.ionInicial=true
 if(!conocido(p)&&!conocido(e)&&!conocido(n)){
  if(cambios.length&&cambios.every(x=>x.campo==='e')&&(base.pendientes||/\b(?:atomo|ion|cation|anion)\b/.test(t))){
   const variacion=-cambios.reduce((s,x)=>s+x.delta,0)
   const fin=conocido(carga)?carga+variacion:null
   const efecto=variacion?'La carga '+(variacion>0?'aumenta':'disminuye')+' en '+Math.abs(variacion)+' e.':'La carga neta no cambia.'
   const cierre=conocido(fin)?' La carga final es '+signo(fin)+' e.':''
   const pregunta=conocido(carga)?'¿Qué elemento es?':'¿Qué elemento es y qué carga tenía al principio?'
   return res(efecto+cierre+' Para contar los electrones necesito otro dato. '+pregunta,{...estado,pendientes:cambios,ionInicial:!!ion},'Ion','Cada electrón ganado aporta −e y cada electrón perdido aumenta la carga en e.')
  }
  return duda('¿De qué átomo o ion hablamos y cuántos electrones tenía al principio?')
 }
 if((pideE||cambios.some(x=>x.campo==='e'))&&!conocido(e)){
  const aclarar=!conocido(p)?'¿Cuál es el elemento o su número de protones?':ion?
   'Conozco el número de protones, '+p+'. Para contar electrones necesito la carga inicial. ¿Cuál es la carga neta del ion, con su signo?':
   '¿Partimos de un átomo neutro o de un ion? Necesito la carga inicial o saber cuántos electrones tenía.'
  return res(aclarar,{...estado,pendientes:cambios,ionInicial:!!ion},'Átomo','No supuse neutralidad en una especie sin carga especificada.')
 }
 const cuentas=[]
 for(const {campo,delta} of cambios){
  if(campo==='p')return duda('Cambiar los protones altera la identidad del elemento. ¿Quieres calcular un cambio de electrones o estudiar otro núcleo?')
  const origen=campo==='e'?e:n
  if(!conocido(origen))return duda('Antes de ese cambio necesito la cantidad inicial de '+(campo==='e'?'electrones':'neutrones')+'. ¿Cuántos había?')
  const fin=origen+delta
  if(!Number.isSafeInteger(fin)||fin<0||fin>999)return duda('El cambio excede el conteo inicial o mi intervalo de cálculo. ¿Cuántas partículas se transfieren realmente?')
  cuentas.push(origen+(delta<0?' − ':' + ')+Math.abs(delta)+' = '+particulas(fin,campo==='e'?'electron':'neutron')+'.')
  if(campo==='e')e=fin
  else n=fin
 }
 if(cambios.length){
  carga=conocido(e)&&conocido(p)?p-e:null
  Object.assign(estado,{antes,e,n,carga,ultimo:cambios.at(-1).campo})
 }
 const nom=elemento60(p)
 const lineas=[]
 if(inversa)lineas.push('Deshago el cambio. '+particulas(e,'electron')+' − ('+signo(e-antes.e)+') = '+particulas(antes.e,'electron')+' al principio. Verifico en el sentido original.')
 if(zPorMasa)lineas.push('Número atómico Z = A − N = '+a+' − '+antes.n+' = '+p+'.')
 if(zPorCarga)lineas.push('Número atómico Z = electrones + q/e = '+antes.e+' + ('+signo(antes.carga)+') = '+p+'.')
 if(electronesPorCarga&&pideE){
  if(antes.carga===0)lineas.push('La neutralidad exige tantos electrones como protones. Hay '+particulas(antes.e,'electron')+(cambios.length?' al inicio.':'.'))
  else lineas.push('Electrones'+(cambios.length?' iniciales':'')+' = Z − q/e = '+p+' − ('+signo(antes.carga)+') = '+particulas(antes.e,'electron')+'.')
 }
 if(cuentas.length)lineas.push(...cuentas)
 if(nom&&identidad)lineas.push('El número de protones fija el número atómico Z = '+p+' y la identidad del elemento, '+nom.nombre+' ('+nom.sim+').'+(ion&&!conocido(e)?' La carga del ion también depende del número de electrones.':''))
 else if(nom)lineas.push('El '+nom.nombre+' ('+nom.sim+') '+(cambios.length?'conserva':'tiene')+' '+particulas(p,'proton')+'.'+(pideP&&!pideN&&!pideA&&!zPorMasa&&!zPorCarga?' Su número atómico es '+p+'.':''))
 const soloNucleo=(pideN||pideA)&&!pideE&&!cambios.some(c=>c.campo==='e')
 if(!soloNucleo&&conocido(e)&&!electronesPorCarga&&!cambios.some(c=>c.campo==='e'))lineas.push('Tiene '+particulas(e,'electron')+'.')
 if(!soloNucleo&&conocido(carga)&&conocido(p)&&conocido(e)&&(cambios.length||!electronesPorCarga||pideE)){
  lineas.push('Carga neta ('+p+' − '+e+') e = '+signo(carga)+' e. '+(carga===0?'Es neutro.':(carga>0?'Es un catión ':'Es un anión ')+simbolo(nom,carga)+'.'))
 }
 if(conocido(n)&&pideE&&!pideN&&!pideA&&!cambios.some(c=>c.campo==='n')){
  if(conocido(datos.n))lineas.push('Los neutrones no aportan carga.')
 }else if(conocido(n)&&!cambios.some(c=>c.campo==='n')){
  if(pideN&&conocido(p))lineas.push('N = A − Z = '+(p+n)+' − '+p+' = '+particulas(n,'neutron')+'.')
  else if(!zPorMasa)lineas.push('Hay '+particulas(n,'neutron')+'.'+(conocido(p)?' Número másico A = '+p+' + '+n+' = '+(p+n)+'.':''))
 }else if(conocido(n)&&conocido(p))lineas.push('Número másico A = '+p+' + '+n+' = '+(p+n)+'.')
 else if(!conocido(n)&&(pideN||pideA))lineas.push('¿Qué isótopo tomamos? Necesito el número másico o los neutrones para completar la cuenta.')
 if(pideP&&!conocido(p))lineas.push('¿Cuántos protones tenía o cuál era la carga?')
 if(cambios.some(c=>c.campo==='e')&&/\b(?:otro elemento|mismo elemento|cambia el elemento|elemento distinto)\b/.test(t))lineas.push('Sigue siendo el mismo elemento porque el núcleo conserva sus protones.')
 if(asumir&&pideE)lineas.push('Partí del átomo neutro.')
 if(cambios.length&&carga&&Math.abs(carga)>1)lineas.push('Es un conteo formal. No determina si el ion es estable.')
 const tema=zPorMasa||zPorCarga?'Número atómico':pideN||pideA||cambios.some(c=>c.campo==='n')?'Número másico':pideE||cambios.length?'Ion':'Número atómico'
 return res(lineas.join(' '),estado,tema,'Z identifica el elemento. A = Z + N. La carga en unidades elementales es Z menos el número de electrones.'+(cambios.length?' Apliqué los cambios en orden.':''))
}

// La posición anual se almacena en un marco común. Para situar un lugar del
// sur se avanza medio ciclo. La relación funciona en los dos sentidos.
const epocas=['primavera','verano','otoño','invierno']
const epoca=/\b(primavera|verano|otoño|invierno)\b/g
const mes=/\b(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)\b/g
const estacion=/\b(?:estacion(?:es)?|verano|invierno|primavera|otoño|equinoccio|solsticio|epoca del año)\b/
const opuesto=h=>h==='sur'?'norte':'sur'
const trasladar=(indice,h)=>(indice+(h==='sur'?2:0))%4
const contarEstacion=(index,h)=>epocas[trasladar(index,h)]
const hemisferio=h=>({nombre:'hemisferio '+h,h})
const grafias=new Map(['México','Canadá','Japón','París','Berlín','Bogotá','Cancún','Sídney','São Paulo','Río de Janeiro','Perú','Sudáfrica','Asunción','Antártida'].map(s=>[normal59(s.replace('ã','a')),s]))
function sitioTexto(s){
 if(s.nombre.startsWith('hemisferio '))return 'el hemisferio '+s.h
 if(s.ordinal)return s.nombre
 return grafias.get(s.nombre)??s.nombre.split(' ').map(w=>w==='de'||w==='del'?w:w.charAt(0).toUpperCase()+w.slice(1)).join(' ')
}
function ubicaciones(t,aprendidas){
 // El directorio de la 59 resuelve lugares conocidos, no países a caballo
 // del ecuador. Para estos últimos se pregunta el hemisferio de la localidad.
 const conocidos=lugares60(t)
 for(const {nombre,h} of aprendidas){
  const indice=(' '+t+' ').indexOf(' '+nombre+' ')
  if(indice>=0&&!conocidos.some(x=>x.nombre===nombre))conocidos.push({nombre,h,indice})
 }
 for(const m of t.matchAll(/\b(?:al|el|hemisferio) (norte|sur|boreal|austral|septentrional|meridional)(?: del ecuador)?\b/g)){
  if(!conocidos.some(x=>x.indice===m.index))conocidos.push({...hemisferio(/^(?:norte|boreal|septentrional)$/.test(m[1])?'norte':'sur'),indice:m.index})
 }
 for(const m of t.matchAll(/\b(?:en|(?:ciudad|pueblo|localidad|capital|estacion) de) (?:el |la )?([a-zñ]+(?: (?:del? )?[a-zñ]+){0,2})/gu)){
  const indice=m.index+m[0].length-m[1].length
  if(conocidos.some(x=>indice>=x.indice&&indice<x.indice+x.nombre.length||x.indice>indice&&/^(?:ciudad|pueblo|capital) de $/.test(t.slice(indice,x.indice))))continue
  const nombre=m[1].split(/ (?:es|hay|estamos|estan|esta|tienen|tiene|sera|ahora|si|cuando|mientras|que|y|en|entre|sea|toca|ocurre|seria|durante|al|le|se|comienza|empieza|hace|llega)(?: |$)/)[0]
  if(!nombre||/^(?:la|el|las|los|esa|ese|esta|este|su|mi|otro|otra|dia|misma|mismo|año|aqui|alli|sol|cambio|caso|todo|cada|ambos|ambas|un|una|lugar|tren|autobus|metro|tierra|eje|luz|nuevo|mundo|mes|tiempo|fin|comienzo|fecha|noche|forma|vez|epoca|norte|sur|primera|ultima|cuanto|que|dos|de|del|cualquier)\b/.test(nombre)||
     estacion.test(nombre)||nombre.match(mes))continue
  conocidos.push({nombre,h:null,indice})
 }
 return conocidos.sort((a,b)=>a.indice-b.indice)
}
function asociarReferencia(t,sites,est){
 if(sites.length===1)return sites[0]
 // El complemento más próximo de «es primavera» o «verano en…» identifica
 // la referencia. El inicio de una pregunta o un condicional separa cláusulas.
 const puntos=sites.map(s=>{
  const a=s.indice<est.index?s.indice+s.nombre.length:est.index+est[0].length
  const b=s.indice<est.index?est.index:s.indice
  const entre=t.slice(a,b).trim()
  const vinculo=s.indice<est.index&&/\b(?:es|esta en|hace|hay|sea|fuera|estamos en|es el|es la)$/.test(entre)
  return {s,p:entre.length+(vinculo?-30:0)+(/\b(?:cuando|que|cual|estacion|mientras|si|donde)\b/.test(entre)?100:0)}
 }).sort((x,y)=>x.p-y.p)
 return puntos[0]?.p===puntos[1]?.p?null:puntos[0]?.s
}

// Operación inversa. Las dos observaciones solo permiten ubicar un lugar
// si pertenecen al mismo instante y se conoce un hemisferio de referencia.
function deducirHemisferio(t,sites,estaciones,pistas,ant){
 if(!/\b(?:hemisferios?|norte o sur|mismo lado del ecuador)\b/.test(t)||
  !/\b(?:cuando|mientras|a la vez|al mismo tiempo|mismo dia|misma fecha|al mismo instante|simultaneamente)\b/.test(t))return null
 const [a,b]=estaciones.map(x=>epocas.indexOf(x[0]))
 const separacion=Math.abs(a-b)
 const razon='La misma estación astronómica indica un mismo hemisferio. Dos estaciones de diferencia indican hemisferios opuestos en la misma fecha.'
 const res=(texto,estado=ant)=>salida('estaciones del año',estado,texto,razon)
 if(separacion===1||separacion===3)return res('No encajan como estaciones astronómicas simultáneas. ¿Se trata de la misma fecha y de estaciones astronómicas en ambos lugares?')
 const relacion=separacion===0?'el mismo hemisferio':'hemisferios opuestos'
 if(sites.length!==2)return res('Si describes la misma fecha y usas estaciones astronómicas, serían lugares en '+relacion+'.')
 const pares=estaciones.map(e=>asociarReferencia(t,sites,e))
 if(!pares[0]||!pares[1]||pares[0]===pares[1])return null
 const i=pares.findIndex(x=>x.h)
 if(i<0)return res('Los lugares estarían en '+relacion+'. ¿En qué hemisferio está uno de ellos para ubicar el otro?')
 const origen=pares[i],destino=pares[1-i]
 const h=separacion?opuesto(origen.h):origen.h
 if(destino.h&&destino.h!==h)return res('Los lugares que identifico y esas estaciones se contradicen. ¿Son realmente de la misma fecha?')
 const norte=trasladar(i?b:a,origen.h)
 const sitio={nombre:destino.nombre,h,deducida:!destino.h}
 const estado={tipo:'estaciones',norte,origen,destino:sitio,etiquetas:[origen.nombre,sitio.nombre,'estaciones','hemisferios'],
  pistas:destino.h?pistas:[...pistas.filter(x=>x.nombre!==sitio.nombre),sitio].slice(-8)}
 return res('Por esas observaciones, '+sitioTexto(sitio)+' estaría en el hemisferio '+h+'. '+sitioTexto(origen)+' y '+sitioTexto(sitio)+' estarían en '+relacion+'. Es una deducción para este hilo.',estado)
}
// Dos lugares anónimos se distinguen por su papel en el relato. Si cambian
// de hemisferio, se actualiza esa propiedad sin perder el orden de los lugares.
function compararLugares(t,ant,e,pistas){
 if(lugares60(t).some(x=>!x.nombre.startsWith('hemisferio ')))return null
 const tipo=t.match(/\b(ciudades?|ciudad|islas?|pueblos?|lugares?|lugar|pais(?:es)?|localidades?|localidad)\b/)?.[1]
 if(!tipo&&!ant?.par)return null
 if(!/\b(?:otra|otro|ambas|ambos|dos|primer[ao]?|segund[ao])\b/.test(t)&&!(ant?.par&&/\b(?:norte|sur|austral|boreal)\b/.test(t)))return null
 const clase=tipo?(tipo==='pais'?'pais':tipo.replace(/(?:es|s)$/,'')):ant.par.clase
 const femenino=/^(?:ciudad|isla|localidad)$/.test(clase)
 const lugares=[0,1].map(i=>({
  nombre:(femenino?(i?'la segunda ':'la primera '):(i?'el segundo ':'el primer '))+(clase==='pais'?'país':clase),
  h:ant?.par?.clase===clase?ant.par.lugares[i].h:null,ordinal:i+1
 }))
 const norteSur=s=>/^(?:norte|boreal)$/.test(s)?'norte':'sur'
 const ambas=t.match(/\b(?:ambas|ambos|los dos|las dos)(?: (?:ciudades|islas|pueblos|lugares|paises|localidades))?(?: (?:se |ahora )?(?:ubican|encuentran|quedan|estan|estaban|son))? (?:en |al |del )?(?:el )?(?:hemisferio )?(norte|sur|austral|boreal)\b/)
 const r=/\b(un|una|uno|otra|otro|primer[ao]?|segunda|segundo)(?: (?:ciudad|isla|pueblo|lugar|pais|localidad))?(?: (?:se |ahora )?(?:ubica|encuentra|queda|esta|estaba|es))? (?:en |al |del )?(?:el )?(?:hemisferio )?(norte|sur|austral|boreal)\b/g
 const asignadas=[...t.matchAll(r)]
 if(ambas)lugares.forEach(x=>{x.h=norteSur(ambas[1])})
 else for(const m of asignadas)lugares[/^(?:otr|segund)/.test(m[1])?1:0].h=norteSur(m[2])
 const relativas=/\b(?:hemisferios (?:opuestos|diferentes|distintos)|otro hemisferio|hemisferio (?:opuesto|contrario))\b/.test(t)?'opuestos':/\b(?:mismo hemisferio|hemisferios iguales)\b/.test(t)?'iguales':null
 if(!ambas&&!asignadas.length&&!ant?.par&&!relativas)return null
 const referencias=[...t.matchAll(/\b(?:primer[ao]?|segunda|segundo|la otra|el otro|norte|sur|boreal|austral)\b/g)].map(m=>{
  const i=m[0].startsWith('primer')?0:/^(?:segund|la otra|el otro)/.test(m[0])?1:lugares.findIndex(x=>x.h===norteSur(m[0]))
  return {indice:m.index,nombre:m[0],i}
 })
 const sitio=e?asociarReferencia(t,referencias,e):null
 let i=sitio?.i??ant?.par?.i??0
 if(i<0)return salida('estaciones del año',ant,'La referencia no coincide con las ubicaciones dadas. ¿Qué hemisferio corresponde a cada lugar?','Las indicaciones se contradicen.')
 const pos=e?epocas.indexOf(e[0]):ant?.par?.indice
 const relacion=relativas??(!ambas&&!asignadas.length&&ant?.par?.relacion)
 if(!conocido(pos)){
  if(!relacion&&!lugares.every(x=>x.h))return null
  const estado={tipo:'estaciones',pistas,par:{clase,lugares,i,relacion},etiquetas:['estaciones','hemisferios']}
  return salida('estaciones del año',estado,'Conservo el orden de los dos lugares para este hilo. ¿Qué estación tomamos como referencia y en cuál de ellos?',
   'La ubicación determina la relación entre estaciones, pero falta la estación de partida.')
 }
 if(relacion){
  const opuestos=relacion==='opuestos'
  const resultado=epocas[(pos+(opuestos?2:0))%4]
  const estado={tipo:'estaciones',pistas,par:{clase,lugares,i,indice:pos,relacion},etiquetas:['estaciones','hemisferios']}
  return salida('estaciones del año',estado,'En '+sitioTexto(lugares[1-i])+' es '+resultado+'. '+(opuestos?'Son hemisferios opuestos.':'Ambos lugares están en el mismo hemisferio.'),'Solo conozco la relación entre los hemisferios. No supuse cuál está al norte.')
 }
 if(!e&&!asignadas.length&&!ambas){
  if(!/^(?:y |ahora |entonces )*(?:en )?(?:el |la )?(?:otro|otra|primer[ao]?|segund[ao])(?: ciudad| pueblo| lugar| pais| localidad| isla)?$/.test(t))return null
  const j=/\b(?:otro|otra)\b/.test(t)?i:referencias[0]?.i
  if(!conocido(j)||j<0)return null
  const resultado=traducirEstacion(ant.origen,lugares[j],ant.norte,pos,pistas)
  resultado.estado.par=ant.par
  return resultado
 }
 if(!lugares.every(x=>x.h))return salida('estaciones del año',ant,'¿En qué hemisferio se encuentra cada uno de los dos lugares?','Falta ubicar uno de los lugares.')
 const resultado=traducirEstacion(lugares[i],lugares[1-i],null,pos,pistas)
 resultado.estado.par={clase,lugares,i,indice:pos}
 return resultado
}
function estacionLocal(t,previo){
 const ant=previo?.tipo==='estaciones'?previo:null
 if(ant)t=t.replace(/^(?:(?:ahora|perdon|no perdon|disculpa|me equivoque|en realidad|mas bien|quise decir|correccion|rectifico) )+/,'')
 if(ant?.eventoPendiente&&/^(?:(?:en|de|el de|es el de|es en) )?(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)$/.test(t)){
  t='que estacion comienza en el '+ant.eventoPendiente+' de '+t.match(mes)[0]
 }
 if(ant&&t.match(mes))t=t.replace(/\b(?:sin (?:cambiar|cambiarnos) (?:de |el |la )?|(?:manteniendo|conservando) (?:el |la )?(?:mismo |misma )?|en (?:el |la )?mism[oa] )(?:hemisferio|lugar|ciudad|pais|ubicacion)\b/g,' ').replace(/ +/g,' ').trim()
 // «El día 12 del mismo mes» hereda solo el mes. La hora de una frontera
 // estacional continúa requiriendo una aclaración.
 const mesActivo=ant?.mesPendiente??ant?.fecha?.match(mes)?.[0]
 if(mesActivo)t=t.replace(/\b(\d{1,2}) (?:del mismo mes|de ese mes)\b/,'$1 de '+mesActivo)
 const consultaLugar=t.match(/^(?:y )?(?:en|a) que hemisferio (?:esta|queda|pertenece|se encuentra|se ubica) (?:la ciudad de )?([a-zñ]+(?: [a-zñ]+){0,2})$/)
 if(consultaLugar){
  const nombre=consultaLugar[1]
  const pista=ant?.pistas?.find(x=>x.nombre===nombre)
  const h=lugares60(nombre).find(x=>x.nombre===nombre)?.h??pista?.h
  const s={nombre,h}
  if(!h)return salida('estaciones del año',ant,'Necesito una ubicación más precisa para dar un hemisferio. ¿Qué localidad tienes en mente?','El directorio no da una ubicación inequívoca.')
  const estado={tipo:'estaciones',destino:s,pistas:ant?.pistas??[],etiquetas:[nombre,'hemisferios']}
  return salida('estaciones del año',estado,sitioTexto(s)+(pista?.deducida?' estaría':' está')+' en el hemisferio '+h+'.'+(pista?.deducida?' Lo inferí de las estaciones que me diste.':''),'Consulté las ubicaciones conocidas y las pistas de este hilo.')
 }
 if(ant?.mesPendiente&&/^(?:(?:y|es|justo|ahora) )*(?:antes|despues)(?: del (?:solsticio|equinoccio))?$/.test(t)){
  const evento=t.match(/\b(?:solsticio|equinoccio)\b/)?.[0]??(/^(junio|diciembre)$/.test(ant.mesPendiente)?'solsticio':'equinoccio')
  t='que estacion es alli '+(t.includes('antes')?'antes':'despues')+' del '+evento+' de '+ant.mesPendiente
 }
 t=t.replace(/\bsão paulo\b/g,'sao paulo')
 const parExplicito=/\b(?:hemisferios?|ecuador)\b/.test(t)&&/\b(?:ciudad|ciudades|paises|pueblos?|islas?|lugares|localidades)\b/.test(t)
 if(!estacion.test(t)&&!ant&&!parExplicito&&!/\bhemisferio (?:norte|sur)\b/.test(t))return null
 if(/\b(?:radio|ferrocarril|tranvia|tren|autobus|metro|espacial|gasolina|climatica|clima|lluvia[s]?|calor|temperatura|meteorologica|meteorologicas|seca|humeda|siembra|vacaciones|pelicula|ropa|meses|semanas?|cumpleaños|festivo|produccion|temporada|tormentas?|dura|zonas? horarias?)\b/.test(t))return null
 if(/\b(?:no|nunca|falso|marte|venus|saturno|jupiter|urano|neptuno)\b/.test(t))return null
 const pistas=ant?.pistas??[]
 const estaciones=[...t.matchAll(epoca)],meses=t.match(mes)??[]
 if(estaciones.length===2&&!meses.length)return deducirHemisferio(t,ubicaciones(t,pistas),estaciones,pistas,ant)
 if(estaciones.length>1||meses.length>1)return null
 const e=estaciones[0],m=meses[0]
 const evento=t.match(/\b(solsticio|equinoccio)\b/)?.[1]
 if(!m&&!evento&&(e||ant?.par||parExplicito)){
  const comparada=compararLugares(t,ant,e,pistas)
  if(comparada)return comparada
 }
 const lugares=ubicaciones(t,pistas)
 const decir=(texto,estado,razon)=>salida('estaciones del año',estado,texto,razon)
 const aclarar=(texto,estado=ant)=>decir(texto,estado,'Me falta una ubicación o una referencia temporal única.')
 // Una ubicación explícita solo vale en este hilo y no altera el directorio.
 const personalizada=t.match(/^(?:(?:mi ciudad|la ciudad de|el pueblo de) )?([a-zñ]+(?: [a-zñ]+){0,2}) (?:queda|esta|se encuentra|se ubica) en (?:el )?hemisferio (norte|sur)$/)
 if(personalizada&&!e&&!m){
  const [,nombre,h]=personalizada
  const conocido=lugares60(nombre)[0]
  if(conocido&&conocido.h!==h)return aclarar('Esa ubicación no coincide con el hemisferio que tengo registrado. ¿Quieres precisar la localidad?')
  const estado={...(ant??{tipo:'estaciones'}),pistas:[...pistas.filter(x=>x.nombre!==nombre),{nombre,h}].slice(-8)}
  if(!ant?.falta||ant.falta!==nombre)return decir('Para este hilo ubico '+sitioTexto({nombre})+' en el hemisferio '+h+'.',estado,'Ubicación indicada en la conversación.')
 }
 let origen,destino,norte,fecha
 const hAclarado=t.match(/^(?:(?:es|esta|queda|es el|en|en el|esta en el|queda en el|se ubica en el|es en el|el) )?(?:hemisferio )?(norte|sur)$/)?.[1]
 if(ant?.falta&&(hAclarado||personalizada)){
  const h=hAclarado??personalizada[2]
  const corregir=s=>s?.nombre===ant.falta?{...s,h}:s
  const a=corregir(ant.origen),b=corregir(ant.destino)
  const sesion=[...pistas.filter(x=>x.nombre!==ant.falta),{nombre:ant.falta,h}].slice(-8)
  return traducirEstacion(a,b,ant.norte,ant.indice,sesion,ant.fecha)
 }
 const cambio=/\b(?:siguiente estacion|estacion siguiente|que (?:viene|sigue) despues|despues de esta estacion|estacion (?:anterior|previa)|antes de esta estacion)\b/.test(t)
 const otro=/\b(?:otro hemisferio|hemisferio (?:opuesto|contrario)|lado opuesto del ecuador|el de enfrente|en el otro$)\b/.test(t)
 const mismo=/\b(?:mismo hemisferio)\b/.test(t)
 const dia=m?t.match(new RegExp('\\b(\\d{1,2}) (?:de )?'+m+'\\b')):null
 if(!estacion.test(t)&&ant&&!cambio&&!otro&&!mismo){
  const residuo=lugares.reduce((s,x)=>s.replace(x.nombre,' '),m?t.replace(dia?.[0]??m,' '):t)
   .replace(/\b(?:el|al) (?:norte|sur|austral|boreal)(?: del ecuador)?\b/g,' ')
   .replace(/\b(?:cambio|cambiamos|muevo|movemos|paso|pasamos) (?:la fecha |el dia )?(?:a|al)\b/g,' ')
   .replace(/\b(?:y|ahora|pero|entonces|en|para|el|la|ese|esas?|mismo|misma|dia|fecha|cual|empieza|comienza|alli|cambio|este|esta|ultima|ciudad|con|esa|de|lugar|que|si|encontramos|estamos|seria)\b/g,'').trim()
  if(residuo||!m&&!lugares.length)return null
 }
 if(!m&&evento&&/\b(?:estacion|estaciones|empieza|comienza|inicia)\b/.test(t)){
  const opciones=evento==='solsticio'?'junio o diciembre':'marzo o septiembre'
  return aclarar('¿En qué mes ocurre el '+evento+', '+opciones+'? La estación también depende del hemisferio.',{tipo:'estaciones',eventoPendiente:evento,destino:lugares[0]??ant?.destino,pistas})
 }
 if(!ant&&!e&&!m)return null
 if(e&&m)return null
 if(e&&!/\b(?:estacion|epoca|temporada|cuando|si|en|hemisferio|donde|ahora|y)\b/.test(t))return null
 if(lugares.length>2)return null
 const simple=s=>s&&({nombre:s.nombre,h:s.h})
 if(m){
  if(!ant&&!/\b(?:estacion|epoca|empieza|comienza|inicia)\b/.test(t))return null
  if(lugares.length===2&&lugares[0].h!==lugares[1].h)return null
  const fechaExacta=dia?.[1]
  if(/\d/.test(t)&&(!fechaExacta||t.match(/\d+/g)?.length!==1))return null
  const antes=/\bantes\b/.test(t),despues=/\bdespues\b/.test(t)
  if(antes&&despues)return null
  fecha=(antes?'antes del ':despues?'después del ':'')+(evento?evento+' de ':fechaExacta?fechaExacta+' de ':'')+m
  const respuesta=resolverVida59('¿Qué estación es en el hemisferio norte en '+fecha+'?')
  origen=hemisferio('norte')
  destino=simple(lugares[0])??(otro&&ant?.destino?.h?hemisferio(opuesto(ant.destino.h)):ant?.destino)
  if(respuesta?.duda){
   if(!evento&&/cambio de estaci/.test(respuesta.duda))return aclarar(respuesta.duda,{tipo:'estaciones',mesPendiente:m,origen,destino,pistas})
   return aclarar(respuesta.duda)
  }
  if(!respuesta?.respuesta){
   if(fechaExacta&&!evento&&!antes&&!despues)return aclarar('No confirmé esa fecha en el calendario. ¿Puedes revisar el día y el mes?')
   return null
  }
  norte=epocas.findIndex(est=>respuesta.respuesta.includes(est))
  if(norte<0)return null
  if(!destino){
   const verbo=evento&&!antes&&!despues?'comienza':'es'
   const par=h=>{
    const est=contarEstacion(norte,h)
    const art=verbo==='es'?'':est==='primavera'?'la ':'el '
    return verbo+' '+art+est+' en el hemisferio '+h
   }
   const fechaTexto=/^\d/.test(fecha)?'El '+fecha:/^(?:antes|después)/.test(fecha)?'Justo '+fecha:'En '+(evento?'el ':'')+fecha
   return decir(fechaTexto+' '+par('norte')+' y '+par('sur')+'.',
    {tipo:'estaciones',ambos:true,origen,norte,fecha,pistas,etiquetas:['estaciones','hemisferios',fecha]},
    'Sin un lugar específico doy los dos resultados. Las estaciones astronómicas se desfasan medio ciclo entre hemisferios.')
  }
 }else if(e){
  const sitio=asociarReferencia(t,lugares,e)
  if(lugares.length>1&&!sitio)return aclarar('¿Dónde ocurre la estación que me das y por qué otro lugar preguntas?')
  const invierte=!sitio&&/\b(?:alli|alla|esa ultima ciudad|ese ultimo lugar|ese ultimo pais)\b/.test(t)
  origen=simple(sitio)??(invierte?ant?.destino:ant?.origen??ant?.destino)
  if(!origen&&otro)return decir('En el otro hemisferio es '+epocas[(epocas.indexOf(e[0])+2)%4]+'. Las estaciones astronómicas están desfasadas medio ciclo.',ant,'Relación relativa entre hemisferios opuestos.')
  if(!origen)return null
  destino=simple(lugares.find(x=>x!==sitio))
  if(!destino&&otro&&origen.h)destino=hemisferio(opuesto(origen.h))
  if(!destino&&ant&&(!sitio||origen.nombre===ant.origen?.nombre))destino=invierte?ant.origen:ant.destino
  if(!destino&&/\b(?:que estacion|que epoca|cual es la estacion)\b/.test(t))return aclarar('¿En qué otro lugar quieres saber la estación?')
  destino??=origen
 }else if(ant&&conocido(ant.norte)){
  if(ant.ambos&&!lugares.length)return aclarar('¿Qué hemisferio tomamos como referencia, norte o sur?')
  if(lugares.length>1||!otro&&!mismo&&!cambio&&!lugares.length)return null
  norte=ant.norte
  if(cambio)norte=(norte+(/\b(?:anterior|previa|antes)\b/.test(t)?3:1))%4
  else fecha=ant.fecha
  origen=ant.origen
  destino=otro?hemisferio(opuesto(ant.destino.h)):mismo?hemisferio(ant.destino.h):simple(lugares[0])??ant.destino
 }else return null
 if(!destino||!origen)return null
 return traducirEstacion(origen,destino,norte,e?epocas.indexOf(e[0]):null,pistas,fecha)
}

function traducirEstacion(origen,destino,norte,indice,pistas,fecha){
 const estado={tipo:'estaciones',origen,destino,norte,indice,pistas,fecha,etiquetas:[origen.nombre,destino.nombre,'estaciones','hemisferios']}
 const falta=[origen,destino].find(s=>!s.h)
 if(falta){
  const sitio=sitioTexto(falta)
  return salida('estaciones del año',{...estado,falta:falta.nombre},'Para ubicar '+sitio+' necesito saber en qué hemisferio está la localidad, ¿norte o sur?','El país o nombre no determina aquí un hemisferio único.')
 }
 if(!conocido(norte))norte=trasladar(indice,origen.h)
 estado.norte=norte
 const resultado=contarEstacion(norte,destino.h)
 const misma=origen.h===destino.h
 const diferencias=misma?'Los dos lugares están en el hemisferio '+destino.h+' y comparten la estación astronómica.':'Los hemisferios están en estaciones opuestas por la inclinación del eje terrestre.'
 const razon=origen.nombre===destino.nombre?'Uso las estaciones astronómicas.':diferencias
 const motivo=fecha?(resultado==='verano'||resultado==='invierno'?
  'Por la inclinación del eje terrestre, el hemisferio '+(resultado==='verano'?destino.h:opuesto(destino.h))+' recibe luz solar más directa durante más horas.':
  'La inclinación del eje terrestre explica que las estaciones de ambos hemisferios estén desfasadas medio ciclo.'):razon
 const lugar=sitioTexto(destino)
 const inicia=fecha&&/^(?:solsticio|equinoccio)/.test(fecha)
 const cuando=fecha?(inicia?'Desde el ':/^(?:antes|después)/.test(fecha)?'Justo ':/^\d/.test(fecha)?'El ':'En ')+fecha+', en ':'En '
 const deduccion=pistas.find(x=>x.deducida&&(x.nombre===destino.nombre||x.nombre===origen.nombre))
 const texto=cuando+lugar+(inicia?' comienza '+(resultado==='primavera'?'la ':'el '):' es ')+resultado+'. '+motivo+
  (deduccion?' Uso como hipótesis que '+sitioTexto(deduccion)+' está en el hemisferio '+deduccion.h+'.':'')
 return salida('estaciones del año',estado,texto,'Situé la fecha en el ciclo de cuatro estaciones. La proyección sobre el otro hemisferio desplaza dos posiciones.')
}

// En una alineación importa qué astro bloquea la luz. Las fases y los
// eclipses son distintos. La fase necesaria no basta para producir un eclipse.
const fichaEclipse=conceptosVida59.find(f=>f.id==='cie-eclipse')
function alineacion(t,previo){
 const ant=previo?.tipo==='eclipse'?previo:null
 if(!ant&&!/\b(?:luna|eclipses?|lunar|umbra)\b/.test(t))return null
 if(/\b(?:no queda|no se interpone|no esta|sin sombra|cuento|gafas|verlo|peligro|proxim[oa]s?|cuando sera|hora|fecha|año|mes de|porcentaje|cuanto dura|duracion|planetas|marte|mercurio|venus)\b/.test(t))return null
 const frecuencia=/\b(?:siempre|cada mes|cada luna|todos los meses|todas las lunas|basta)\b/.test(t)
 if(!frecuencia&&/\b(?:no hay|no pasa|no se)\b/.test(t))return null
 t=t.replace(/\b(?:nosotros|nuestro planeta|el planeta tierra)\b/g,'tierra').replace(/\beclipses? (sol|lun)ares\b/g,'eclipse $1ar')
 const cuerpos=new Set(t.match(/\b(?:tierra|luna|sol)\b/g)??[])
 const texto=t.replace(/\b(?:el|la|al)\b/g,' ').replace(/\s+/g,' ').trim()
 const signos=[]
 for(const m of texto.matchAll(/\b(tierra|luna|sol) (?:(?:se |esta |queda |pasa |puso |ha |coloca |situa |mete |pone |ubica |interpone |cruza |mueve |encuentra |justo |exactamente |alineada |interpuesta |directamente |colocada |ubicada |por |delante |en |medio ){0,7})entre (tierra|luna|sol) y (tierra|luna|sol)\b/g)){
  if(new Set(m.slice(1)).size===3)signos.push(m[1])
 }
 if(/\bsombra (?:de |del )?tierra\b|\bsombra terrestre\b|\bumbr[a] terrestre\b/.test(texto)&&cuerpos.has('luna'))signos.push('tierra')
 if(/\bsombra (?:de )?luna\b|\bsombra lunar\b/.test(texto)&&cuerpos.has('tierra'))signos.push('luna')
 if(/\bluna (?:tapa|cubre|oculta|bloquea|eclipsa) (?:parcialmente |totalmente |por completo |una parte de |parte de )?sol\b/.test(texto))signos.push('luna')
 if(/\bluna (?:pasa|entra|atraviesa|se mete) (?:por |en )?(?:umbra|sombra terrestre)\b/.test(texto))signos.push('tierra')
 if(/\beclipse (?:de )?luna(?:r)?\b/.test(texto))signos.push('tierra')
 if(/\beclipse (?:de )?sol(?:ar)?\b/.test(texto))signos.push('luna')
 if(frecuencia&&/\beclipses?\b/.test(t)&&!signos.length){
  if(/\bluna llena\b/.test(t))signos.push('tierra')
  if(/\bluna nueva\b/.test(t))signos.push('luna')
 }
 if(ant&&!signos.length){
  const cambio=texto.match(/^(?:y |pero |si |ahora |en cambio |entonces |fuera |es |es ahora )*(tierra|luna) (?:es |fuera |queda |esta |se |en |quien |que |coloca |pone |interpone )*(?:interpone|interpusiera|medio|centro|entre ambos|entre los dos|delante)$/)
  if(cambio)signos.push(cambio[1])
  else if(/^(?:y |pero |si |ahora |entonces )*(?:al reves|se invierten|invertimos sus posiciones|en el otro caso|el contrario|el otro eclipse|cambian de lugar|intercambian lugares)$/.test(t))signos.push(ant.oculta==='luna'?'tierra':'luna')
  else if(!/\b(?:agua|gas|materia|solido|liquido|quimic[ao]|celula|mitosis|meiosis|ciclo celular|reaccion|electric[ao]|ondas?)\b/.test(t)&&
   /\b(?:que fase|cual es la fase|cada mes|cada luna|que se oculta|que astro|quien se interpone|cual se interpone|por que no siempre|sucede siempre|debe haber|que luna|tipo de eclipse)\b/.test(t))signos.push(ant.oculta)
 }
 if(!signos.length)return null
 if(!ant&&!consulta.test(t)&&!/\beclipse\b/.test(t)&&cuerpos.size<2)return null
 if(distintos(signos).length!==1||signos[0]==='sol'){
  if(/\b(?:diferencias?|compara|ambos|dos tipos|distinguir)\b/.test(t))return null
  return salida('eclipse',ant,'Necesito una alineación consistente. ¿Se interpone la Tierra o la Luna entre los otros dos cuerpos?','Los datos dan posiciones incompatibles para un mismo eclipse.')
 }
 const oculta=signos[0],lunar=oculta==='tierra',fase=lunar?'luna llena':'luna nueva'
 const tipo=lunar?'lunar':'solar'
 const razon=lunar?'La Tierra se interpone entre el Sol y la Luna y su sombra alcanza la Luna.':'La Luna se interpone entre la Tierra y el Sol y su sombra alcanza una zona de la Tierra.'
 const umbra=/\bumbra\b/.test(t)
 const cubierta=/\b(?:todo el disco|toda la luna|completamente la luna|luna por completo|luna completamente)\b/.test(t)
 const total=lunar&&umbra&&cubierta
 const parcial=lunar&&umbra&&/\b(?:solo (?:una )?parte|solo una fraccion)\b/.test(t)
 const clase=total?' total':parcial?' parcial':''
 const falta=frecuencia||/\b(?:por que|fase)\b/.test(t)
 const evento=/\b(?:sombra|umbra|oscurece|oculta|tapa|cubre|eclipse|eclipsa|bloquea)\b/.test(t)
 const detalle=lunar&&cubierta&&!umbra?' Si todo el disco entra en la umbra, es un eclipse lunar total.':''
 const respuesta=(frecuencia?'Un eclipse ':evento?'Es un eclipse ':'Esa alineación permite un eclipse ')+tipo+clase+(frecuencia?' requiere '+fase+', pero esa fase por sí sola no basta. ':'. ')+razon+(frecuencia?'':' Requiere '+fase+'.')+detalle+(falta?' '+fichaEclipse.limite:'')
 return salida('eclipse',{tipo:'eclipse',oculta,etiquetas:['eclipse '+tipo,fase]},respuesta,'Identifiqué qué cuerpo se interpone y sobre cuál cae su sombra.')
}

// El tiempo de una tasa anual y el de su intervalo comparten unidad. Se
// trabaja en longitudes métricas sin convertir años a un número fijo de días.
const mm={mm:1,cm:10,m:1000,km:1e6}
const unidad=/\b(?:milimetros?|centimetros?|metros?|kilometros?)\b/g
const uCorta=u=>u[0]==='c'?'cm':u[0]==='k'?'km':u.startsWith('mili')?'mm':'m'
const tiempoAño=/\b(\d+(?:\.\d+)?)\s*(?:(mil|millon|millones) (?:de )?)?años?\b/g
function cantidadesAnuales(s){
 const p=s.split(' ')
 for(const [i,u] of p.entries()){
  if(!/^(?:mm|cm|m|km|años?|millon|millones)$/.test(u)||!i||/\d/.test(p[i-1]))continue
  if(p[i-1]==='mil'&&/\d/.test(p[i-2]))continue
  const valor=cantidadFinal(p,i)
  if(valor)p.splice(valor.desde,i-valor.desde,...Array(i-valor.desde-1).fill(''),String(valor.n))
 }
 return p.filter(Boolean).join(' ')
}
const transcurrido=m=>+m[1]*(m[2]==='mil'?1000:m[2]?1e6:1)
function ritmoAnual(q,t,previo){
 const ant=previo?.tipo==='tasaAnual'?previo:null
 if(!ant&&!/\b(?:año|anual(?:mente)?|años)\b/.test(t))return null
 if(/\b(?:años? luz|aceleracion|cambiando|frena|resta|suma|año siguiente|al siguiente|regresa|cambia de sentido|distintos|dos placas|ambas|varia|promedio de|cada mes|segundos?|minutos?|horas?|dias?|meses|cuadrados?|cubicos?|altura inicial|inicio en|no|menos|mas de|menos de|edad|cumpleaños|estatura|empezo|inicialmente|empece|cumple|precio)\b/.test(t)||/[%²³−]|-\s*\d/.test(q))return null
 if(/\b(?:avanza|aumenta|crece)\b/.test(t)&&/\b(?:retrocede|retrocedio|disminuye|decrece)\b/.test(t))return null
 const escala=t.match(/\b(doble|mitad|triplica|triple|duplica|duplico|triplico)\b/)?.[1]
 const cambiaTiempo=/\b(?:duracion|tiempo|años|intervalo)\b/.test(t.replace(/\b(?:mantengo|mismo|conservo|mantiene) (?:el )?(?:tiempo|intervalo)\b/,''))
 const cambiaRitmo=/\b(?:velocidad|tasa|ritmo|rapidez|desplazamiento anual|por año)\b/.test(t.replace(/\b(?:mantengo|mismo|conservo|mantiene) (?:el )?ritmo\b/,''))
 if(escala&&(!ant||cambiaTiempo===cambiaRitmo||/\d/.test(t)||!continuidad.test(t)))return null
 const factor=escala==='mitad'?.5:escala?.startsWith('tri')?3:2
 const s=cantidadesAnuales(q.toLowerCase().normalize('NFC').replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
 .replace(/(?<=\d),(?=\d)/gu,'.').replace(/(?<=\d)[ \u00a0\u202f](?=\d{3}(?!\d))/gu,'')
 .replace(/(?<=\d)(?=(?:mm|cm|m|km)\b)/g,' ').replace(/[¿?¡!,;:]|\.(?!\d)/g,' ').replace(/\s+/gu,' ').trim()
 .replace(unidad,uCorta))
 const tasas=[...s.matchAll(/\b(\d+(?:\.\d+)?)\s*(mm|cm|m|km)\s*(?:\/\s*(?:año|a)|(?:por|al|cada|por cada) (?:1 )?año|(?:por )?cada (\d+(?:\.\d+)?) años|anuales|anualmente)\b/g)]
 const preguntaTasa=/\b(?:que (?:ritmo|tasa|velocidad|rapidez)|(?:tasa|rapidez|velocidad|ritmo) (?:anual|medi[ao]|promedio)|cuantos (?:mm|cm|km|m) (?:recorre |avanza |se desplaza )?(?:al |por )?año|(?:mm|cm|m|km)\s*\/\s*año)\b/.test(s)
 if(!tasas.length&&!preguntaTasa&&(!ant||!continuidad.test(t)&&!/^(?:en |cuantos años|cuanto (?:tiempo|tarda|demora)|que distancia|a que ritmo|durante |para )/.test(t)&&!ant.espera))return null
 const continua=ant&&(!tasas.length||/^(?:y|ahora|si|con|en cambio)\b/.test(t))
 const tema=/\b(?:placa|tectonica|continente|deriva continental)\b/.test(t)?'tectónica de placas':continua?ant.tema:'rapidez media'
 const err=texto=>salida(tema,ant,texto,'No actualicé las magnitudes hasta aclarar la tasa y el intervalo.')
 if(tasas.length>1)return err('Hay varias tasas. ¿Qué desplazamiento corresponde a cada intervalo?')
 const tasa=tasas[0]
 const resto=tasa?s.replace(tasa[0],' '):s
 const tiempos=[...resto.matchAll(tiempoAño)],distancias=[...resto.matchAll(/\b(\d+(?:\.\d+)?)\s*(mm|cm|m|km)\b/g)]
 const tasaMeta=resto.match(/\b(mm|cm|m|km)\s*(?:\/|por |al )\s*año\b/)?.[1]
 if(!tasa&&!distancias.length&&!escala&&!tasaMeta){
  const residuo=resto.replace(tiempoAño,' ').replace(/\b(?:y|si|con|el|la|al|de|mismo|misma|mantiene|mantengo|conserva|conservo|ritmo|tasa|velocidad|en|durante|para|ahora|solo|solamente|pasaran|pasaron|pasan|pasa|transcurren|fueran|fuesen|son|serian|un|total|cabo|tras|unos|a|lo|largo|plazo|cuant[oa]s?|que|recorre|recorrera|recorreria|avanza|avanzara|se|movio|moveria|desplaza|desplazaria|distancia|eso|seria|equivale|expresado|expresalo|dime|resultado|del|tiempo|km|cm|mm|m)\b/g,' ').replace(/[.\s]/g,'')
  if(residuo)return null
 }
 const num=x=>(x.match(/\d+(?:\.\d+)?/g)??[]).length
 if(tiempos.length>1||distancias.length>1||num(resto)!==tiempos.length+distancias.length)return null
 const etiquetas=tema==='tectónica de placas'?['placa','placas','placa tectónica','ritmo anual']:['ritmo anual','tasa anual']
 if(!tasa&&preguntaTasa&&tiempos.length&&distancias.length){
  const años=transcurrido(tiempos[0])
  const [,d,unidad]=distancias[0],u=resto.replace(distancias[0][0],' ').match(/\b(?:mm|cm|m|km)\b/)?.[0]??unidad
  const x=+d*mm[unidad]/mm[u],rit=x/años
  if(!años||!Number.isFinite(rit))return err('¿Cuántos años transcurrieron? Necesito una duración positiva.')
  const texto=cifra(rit)+' '+u+'/año. '+cifra(x)+' '+u+' ÷ '+cifra(años)+(años===1?' año':' años')+(cifra(rit)===rit?' = ':' ≈ ')+cifra(rit)+' '+u+'/año de media.'
  return {...salida(tema,{tipo:'tasaAnual',tema,etiquetas,rit,u,objetivo:u,años},texto,'Dividí la distancia total por el tiempo transcurrido.'),valor:rit,unidad:u+'/año'}
 }
 if(!tasa&&!ant)return null
 const rit=tasa?+tasa[1]/+(tasa[3]??1):ant.rit*(escala&&cambiaRitmo?factor:1)
 const u=tasa?.[2]??ant?.u
 if(!Number.isFinite(rit)||tasa&&Number(tasa[3])===0)return err('¿Cuál es el intervalo positivo al que corresponde la tasa?')
 const res=(texto,estado,razon)=>salida(tema,estado,texto,razon)
 const estado={tipo:'tasaAnual',tema,rit,u,etiquetas}
 const puentes=resto.match(/\b(?:mm|cm|m|km)\b/g)??[]
 const objetivo=puentes.at(-1)??(continua?ant.objetivo:u)??u
 const mt=tiempos[0]
 const años=mt?transcurrido(mt):continua&&conocido(ant.años)?ant.años*(escala&&cambiaTiempo?factor:1):null
 if(tasaMeta&&!mt&&!distancias.length){
  const v=rit*mm[u]/mm[tasaMeta]
  if(!Number.isFinite(v))return null
  const texto=cifra(v)+' '+tasaMeta+'/año. '+cifra(rit)+' '+u+'/año × '+cifra(mm[u]/mm[tasaMeta])+' '+tasaMeta+'/'+u+' = '+cifra(v)+' '+tasaMeta+'/año.'
  return {...res(texto,{...estado,objetivo:tasaMeta,años},'Convertí la longitud y mantuve la unidad de tiempo.'),valor:v,unidad:tasaMeta+'/año'}
 }
 if(!tasa&&!mt&&!distancias.length&&!puentes.length&&!escala)return null
 if(distancias.length){
  if(!/\b(?:cuantos años|cuanto tiempo|cuanto (?:tarda|tardara|tardaria|demora|demorara))\b/.test(t)||mt)return null
  if(!rit)return err('Una tasa nula no permite calcular ese tiempo dividiendo por la tasa. ¿Qué ritmo quieres usar?')
  const [,d,destino]=distancias[0],x=+d*mm[destino]/mm[u],a=x/rit
  if(!Number.isFinite(a))return null
  return {...res(cifra(a)+' años. '+cifra(x)+' '+u+' ÷ ('+cifra(rit)+' '+u+'/año) = '+cifra(a)+' años, si el ritmo es constante.',{...estado,años:a,objetivo:destino},'Tiempo = distancia dividida por la tasa anual en las mismas unidades.'),valor:a,unidad:'años'}
 }
 if(!conocido(años)){
  if(tasa)return res('El ritmo es '+cifra(rit)+' '+u+'/año. ¿Durante cuántos años lo aplico?',{...estado,objetivo,espera:true},'Falta la duración.')
  return null
 }
 const x=rit*años,d=x*mm[u]/mm[objetivo]
 if(!Number.isFinite(d)||!Number.isFinite(x))return null
 const expr=cifra(rit)+' '+u+'/año × '+cifra(años)+(años===1?' año':' años')+(cifra(rit)===rit&&cifra(x)===x?' = ':' ≈ ')+cifra(x)+' '+u
 return {...res(cifra(d)+' '+objetivo+'. '+expr+(objetivo===u?'':' = '+cifra(d)+' '+objetivo)+'. Supongo ritmo y dirección constantes.',{...estado,años,objetivo},'Multipliqué la tasa anual por el intervalo y expresé la longitud en la unidad solicitada.'),valor:d,unidad:objetivo}
}

export function estados60(q,previo=null){
 if(typeof q!=='string'||!q.trim()||q.length>700||q.trimStart().startsWith('/')||/[\p{C}]/u.test(q))return null
 let t=normal59(q)
 // Una rectificación de este ejercicio reemplaza los datos del hilo, no el
 // vocabulario persistente ni las ubicaciones del directorio.
 if(previo?.tipo==='estaciones'&&/\b(?:hemisferios?|estacion|norte|sur|fecha|primavera|verano|otoño|invierno)\b/.test(t))t=t.replace(/^corrijo(?: la fecha| el dato| la ubicacion)? /,'')
 // Solo el gestor del hilo puede resolver una petición explícita de
 // recuperación. Sin coincidencia no se supone un átomo neutro nuevo.
 if(/^(?:(?:oye|bueno|y|ahora|entonces|mejor|pero) )*(?:volvamos|regresemos|vuelve|regresa|retoma|retomemos|volviendo|de vuelta|regresando)\b/.test(t))return null
 if(!t||/\b(?:guarda|olvida|aprende|recuerda|borra|registra|anota|corrijo|memoriz[ao]|es privado|no registres|no guardes|solo escucha|en mi (?:cuento|historia|juego)|inventa|conjuga|traduce|ejecuta|chiste|poema|adivinanza|clave|contraseña|laboratorio|protocolo|receta|fabricar|sintetizar|prepara|dosis|procedimiento|en mi idioma|programa|codigo)\b/.test(t))return null
 return resolverAtomo(q,t,previo)??alineacion(t,previo)??ritmoAnual(q,t,previo)??estacionLocal(t,previo)
}
