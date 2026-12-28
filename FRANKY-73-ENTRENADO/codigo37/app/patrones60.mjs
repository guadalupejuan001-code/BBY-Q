// Enlace conversacional para los motores matemáticos existentes. El estado
// es local al diálogo, contiene datos acotados y se puede copiar por JSON.
// No se usa ninguna respuesta escrita en un turno anterior como código.
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {cantidad56,sustantivo56} from './numero56.mjs'
import {calcular39} from './aritmetica39.mjs'
import {resolverMatematica59 as resolver,continuarMatematica59 as seguir} from './matematica59.mjs'
import {resolverAdicionalMat59 as adicional} from './ampliacionMat59.mjs'
import {inferir59,predecir59} from './induccion59.mjs'

const salida=(estado,tema,razon,texto)=>({texto,estado,tema,razon})
// El valor transferible se toma del cálculo, nunca de los números que
// aparezcan en la explicación. Una pregunta pendiente no produce valor.
function conResultado(z,valor,unidad='',tipo='numero'){
 if(!z||!Number.isFinite(valor)||Math.abs(valor)>Number.MAX_SAFE_INTEGER)return z
 return {...z,resultado:{valor,unidad,tipo}}
}
function resultadoAnterior(estado,r,texto){
 const tipo=estado?.tipo==='plano'?estado.objetivo==='area'?'area':estado.objetivo:
  estado?.tipo==='precio'?'importe':r.unidad==='%'?'porcentaje':'numero'
 return conResultado(salida(estado,r.tema,r.metodo,texto),r.valor,r.unidad,tipo)
}
const enlazar=(estado,r,nota='')=>r?.respuesta?resultadoAnterior(estado,r,nota+r.respuesta):null
const recordar=(estado,r)=>resultadoAnterior(estado,r,null)
const normal=s=>s.normalize('NFC').toLowerCase().replace(/a₁/g,'a1').replace(/aₙ/g,'an').replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0])
 .replace(/−/g,'-').replace(/[¿?¡!:]/g,' ').replace(/\.(?=[. ]|$)|…/g,' ').replace(/\s+/g,' ').trim()
const limpio=s=>s.replace(/[,;](?=\s|$)/g,' ').replace(/\s+/g,' ').trim()
const prefijo=/^(?:(?:y|ahora|pero|entonces|de nuevo|en cambio|si|tambien|dime|calcula|dame|halla|cuanto (?:mide|vale|da|es)|cual (?:es|seria)|que (?:es|seria)|de esos datos|para esos datos|con los mismos datos) )+/
const quitar=s=>limpio(s).replace(prefijo,'').replace(/^(?:su|la|el|los|las) /,'')
const digito='[+-]?\\d{1,12}(?:[.,]\\d{1,6})?'
const real=new RegExp('^'+digito+'$')
const coma=x=>String(x).replace('.',',')
const mostrar=n=>coma(Number(n.toPrecision(12)))
const decimal=s=>Number(s.replace(',','.'))
const numeros=s=>[...s.matchAll(/[+-]?\d+(?:[.,]\d+)?/g)].map(m=>m[0])
const cifra=s=>/^\d+$/.test(s)?Number(s):cantidad56(s)
const actual=(p,tipo)=>p?.tipo===tipo?p:null

// Una lista, la regla elegida y la posición consultada son tres datos
// diferentes. La hipótesis se reconstruye y se contrasta con toda la lista.
// El factor común permite comparar decimales sin tolerancias arbitrarias.
const escala=1000000n
function fijo(s){
 const [a,b='']=s.replace(',','.').split('.')
 return BigInt(a+b.padEnd(6,'0'))
}
function medida(q){
 const a=q<0n?-q:q
 return (q<0n?'-':'')+a/escala+('.'+String(a%escala).padStart(6,'0')).replace(/0+$/,'').replace(/\.$/,'')
}
function reducir(n,d){
 let a=n<0n?-n:n,b=d<0n?-d:d
 while(b)[a,b]=[b,a%b]
 return [n/(d<0n?-a:a),d/(d<0n?-a:a)]
}
function razon(n,d){
 const [u,v]=reducir(n,d)
 return v===1n?String(u):escala%v===0n?coma(medida(u*escala/v)):u+'/'+v
}
const ordinales='x primero segundo tercero cuarto quinto sexto septimo octavo noveno decimo undecimo duodecimo decimotercero decimocuarto decimoquinto decimosexto decimoseptimo decimoctavo decimonoveno vigesimo'.split(' ')
const ordinal=s=>ordinales.indexOf(s.replace(/^(primer|tercer)$/,'$1o').replace(/a$/,'o'))
const nombreSerie=/\b(?:sucesion|serie|secuencia|progresion|patron numerico|lista de numeros)\b/
const pistaSerie=/\b(?:como sigue|de cuanto en cuanto|que patron sigue|que regla sigue|que (?:numero |termino )?sigue|que (?:numero |termino )?viene|siguiente (?:numero|termino)|termino siguiente|continua|completa|cada (?:paso|termino)|diferencia comun|razon comun|termino general)\b/
const apartar=/\b(?:pelicula|television|capitulo|temporada|seriado|episodio|personaje|historia|cuento|lista de espera|clasificacion|partido|tabla de posiciones|equipo|jugador\w*|viaje|carrera|fila|asiento|pais|ciudad|campeon\w*|geograf\w*|competencia|hora\w*|palabra\w*|verbo\w*|letra\w*|circuito|corriente|resistencia\w*|voltaje|paralelo|conectad\w*|pila\w*|foco\w*|ADN|genes|proteina\w*|cromosoma\w*|velocidad|temperatura|precio|pesos|euros|anos|dias|funcion de|moneda|formula quimica|media movil|historial|otra pregunta)\b/i
const listaCruda=/(?<![\d.,+\-/])[-+]?\d+(?:\.\d+)?(?:(?: *, *| *; *| +y +| +)[+-]?\d+(?:\.\d+)?)+(?![\d./])/
function lista(s){
 // Se distinguen "2,4,6", "2, 4 y 6" y "1,5; 2,0; 2,5".
 const c=s.match(listaCruda)
 if(!c)return null
 const raw=c[0]
 const elementos=/;/.test(raw)?raw.split(/ *; *| +y +/):
  /^[+-]?\d+,\d+(?:(?:, | y )[+-]?\d+,\d+)+$/.test(raw)?raw.split(/, | y /):
   raw.split(/ *, *| +y +| +/)
 if(elementos.length>64||!elementos.every(x=>real.test(x)))return null
 return {xs:elementos.map(x=>x.replace(',','.')),resto:limpio(s.replace(raw,' '))}
}
function regla(xs,tipo){
 if(xs.length<2||xs.length===2&&!tipo)return null
 const ns=xs.map(fijo)
 const a=ns[0],d=ns[1]-a
 if(tipo!=='geometrica'&&ns.every((x,i)=>x===a+BigInt(i)*d))return {familia:'aritmetica',a,d}
 if(tipo!=='aritmetica'&&a&&ns.slice(1).every((x,i)=>x*a===ns[i]*ns[1])){
  const [u,v]=reducir(ns[1],a)
  return {familia:'geometrica',a,u,v}
 }
 // Una interpolación exacta de cuatro puntos no basta. Reservar el
 // último punto y exigir redundancia incluso en el ajuste.
 if(tipo||xs.length<5||xs.length>24||ns.some(x=>x%escala))return null
 const pares=xs.map((x,i)=>[i+1,Number(x)])
 const m=inferir59(pares.slice(0,-1))
 if(m.estado!=='candidata'||m.familia==='cúbica'&&xs.length<6||predecir59(m,xs.length)!==pares.at(-1)[1])return null
 return {familia:'inducida',m}
}
function titulo(l){
 return l?.familia==='aritmetica'?'sucesión aritmética':l?.familia==='geometrica'?'sucesión geométrica':'función'
}
function explicar(l){
 if(l.familia==='aritmetica'){
  const d=coma(medida(l.d))
  return 'La diferencia es '+d+'. '+(l.d<0?'Se resta '+d.slice(1):'Se suma '+d)+' en cada paso. aₙ = '+coma(medida(l.a))+' + (n − 1) × ('+d+').'
 }
 if(l.familia==='geometrica'){
  const r=razon(l.u,l.v)
  return 'La razón es '+r+'. Cada término se multiplica por '+r+'. aₙ = '+coma(medida(l.a))+' × ('+r+')^(n − 1).'
 }
 return 'Con la posición x como entrada, '+l.m.formula+'. El último dato también cumple la regla aunque no se utilizó al deducirla.'
}
function termino(l,n,operacion){
 const k=BigInt(n-1)
 if(l.familia==='aritmetica'){
  const z=l.a+k*l.d
  if(operacion==='suma')return razon(BigInt(n)*(l.a+z),2n*escala)
  if(operacion==='media')return razon(l.a+z,2n*escala)
  // Comprobar el valor entero o decimal con la operación previa de 59.
  const ctx={tipo:'serie',a:medida(l.a),d:medida(l.d),indice:'1'}
  const r=seguir('¿Qué término ocupa la posición '+n+'?',{r:{contextoMat59:ctx}})
  if(Number.isSafeInteger(Number(z))&&r?.valor!==Number(z)/1e6)return null
  return coma(medida(z))
 }
 if(l.familia==='geometrica'){
  const {a,u,v}=l
  if(n>256&&((u!==1n&&u!==-1n&&u!==0n)||v!==1n))return null
  const num=u**k,den=v**k
  // Acotación explícita de la cantidad de cifras que se mostraría.
  if(String(num).length>88||String(den).length>88)return null
  if(!operacion)return razon(a*num,escala*den)
  const factor=operacion==='media'?BigInt(n):1n
  return u===v?razon(a*BigInt(n),factor*escala):
   razon(a*(den*v-num*u),factor*escala*den*(v-u))
 }
 const x=predecir59(l.m,n)
 if(x===null)return null
 if(!operacion)return String(x)
 if(n>256)return null
 let t=0n
 for(let i=1;i<=n;i++){
  const y=predecir59(l.m,i)
  if(y===null)return null
  t+=BigInt(y)
 }
 return razon(t,operacion==='media'?BigInt(n):1n)
}
function objetivo(s,pos){
 const despues=s.match(/\bprimer[oa]s ([-+]?\d+|[a-z]+(?: y [a-z]+)?)(?: (?:terminos|numeros|valores))?\b/)
 const antes=s.match(/\b([-+]?\d+|[a-z]+) primer[oa]s\b/)
 const total=antes&&cifra(antes[1])!==null?antes:despues
 const suma=/\b(?:suma de|suma los|suman|suma total|suma hasta|sumo los|sumando los|total de|suma sus|sumar los)\b/.test(s)
 const media=/\b(?:promedio|media)\b/.test(s)
 let indice=total&&cifra(total[1])
 if(total&&indice===null)return {indice:NaN}
 const num=s.match(/\b(?:posicion|puesto|termino|lugar|indice|paso) (?:numero )?([+-]?\d+(?:[.,]\d+)?)\b|\bn *= *([+-]?\d+)(?:\b|$)|\b(\d+)(?:º|ª|o|a|er|[drtvmn][oa]|°)(?= |$)/)
 if(num)indice=decimal(num[1]??num[2]??num[3])
 else if(!total){
  const candidatas=[...s.matchAll(/\b(?:posicion|puesto|termino|lugar|indice|paso|numero|es el) (?:numero )?([a-z]+(?: y [a-z]+)?|\d+)\b/g)]
  const directo=s.match(/\b(?:termino|valor|numero) (?:es|seria) (?:el )?(\d+)\b/)||s.match(/^(?:(?:y |ahora |que |cual |es |ese |el |la |para |en |si |termino |numero |valor |seria )*)(\d+)\b$/)
  if(directo)candidatas.push(directo)
  indice=candidatas.map(m=>cifra(m[1])).find(v=>v!==null)
 }
 const ord=[...s.matchAll(/\b([a-z]+)(?: (?:termino|lugar|numero|valor|posicion|paso|puesto|elemento)|(?=$))/g)].map(m=>ordinal(m[1])).filter(i=>i>0)
 if(!num&&ord.length)indice=ord.at(-1)
 if(!indice&&indice!==0&&/\b(?:sigue|seguiria|siguiente|despues del ultimo|viene|vendria|continua|completa|que toca)\b/.test(s))indice=pos+1
 return {indice:indice??(suma||media?pos:null),op:media?'media':suma?'suma':null}
}
function consultar(p,l,t){
 const nota=!p.declarada?' Una lista finita puede admitir otras reglas.':''
 const explica=explicar(l)
 const datos=p.xs.slice(0,4).map(coma)
 const muestra=datos.join(' → ')
 const comprobacion=l.familia==='aritmetica'?(p.xs.length===2?'La posición inicial es 1.':'Comparé los saltos entre términos consecutivos.'):
  l.familia==='geometrica'?'Comprobé que el mismo factor lleva cada valor al siguiente.':
   'Ajusté una regla con los primeros '+(p.xs.length-1)+' valores y la contrasté con '+coma(p.xs.at(-1))+'.'
 const evidencia='Usé '+muestra+(p.xs.length>4?' y el resto de la lista':'')+'. '+comprobacion
 const responder=(texto,estado=p,tema=titulo(l))=>salida(estado,tema,evidencia,texto)
 if(/\b(?:desde cero|desde el cero|indice cero|posicion cero|empiezo en el cero)\b/.test(t))return responder('Tomo el primer dato como posición 1. ¿Qué posición quieres contar desde ahí?')
 if(/\b(?:que posicion|que lugar|que termino|en donde|cuando)\b/.test(t)&&/\b(?:aparece|esta el|vale|llego a|corresponde al|tiene el valor)\b/.test(t)&&numeros(t).length===1&&l.familia==='aritmetica'){
  const dato=numeros(t)[0]
  if(!real.test(dato))return null
  const z=fijo(dato)-l.a
  if(!l.d)return responder(!z?'Está en todas las posiciones porque la sucesión es constante.':'Ese valor no aparece en la sucesión constante.')
  return responder(z%l.d||z/l.d<0n?'Ese valor no aparece en ninguna posición entera positiva. '+explica:
   'Aparece en la posición '+(1n+z/l.d)+'. Despejo n = 1 + (valor − inicio) / diferencia. '+explica)
 }
 const cuantos=t.match(/\b(\d+|[a-z]+) (?:siguientes|proximos)(?: (?:terminos|numeros|valores))?\b/)
 const bloque=cuantos&&cifra(cuantos[1])!==null?cuantos:t.match(/\b(?:siguientes|proximos) (\d+|[a-z]+)(?: (?:terminos|numeros|valores))?(?:$| de | en )/)
 if(bloque){
  const cantidad=cifra(bloque[1])
  if(!cantidad||cantidad>12||p.pos+cantidad>=1e9)return responder('Puedo continuar con entre uno y doce términos. ¿Cuántos quieres?')
  const serie=Array.from({length:cantidad},(_,i)=>termino(l,p.pos+1+i,null))
  if(serie.some(x=>x===null))return responder('Alguno de esos términos supera mi cálculo verificado. ¿Quieres una lista más corta?')
  return responder('Después de la posición '+p.pos+' obtengo '+serie.join(' → ')+'. '+explica+nota,{...p,pos:p.pos+cantidad})
 }
 const {indice:n,op}=objetivo(t,p.pos)
 if(n===null)return responder(explica+nota)
 if(!Number.isSafeInteger(n)||n<1||n>999999999)return responder('Necesito una posición entera entre 1 y 999999999. ¿Cuál quieres?')
 const valor=termino(l,n,op)
 if(valor===null)return responder('La posición o el resultado rebasa mi cálculo verificado para esta regla. ¿Probamos con un índice menor?')
 const calculo=l.familia==='aritmetica'?'Hay '+(n-1)+(n===2?' paso':' pasos')+' desde el primer dato. ':l.familia==='geometrica'?'Aplico el factor '+(n-1)+(n===2?' vez. ':' veces. '):''
 const accion=op==='suma'?'La suma':op==='media'?'La media':'El término'
 const resultado=op?accion+(n===1?' del primer término':' de los primeros '+n+' términos')+' es '+valor+'. ':accion+' de la posición '+n+' es '+valor+'. '
 const formula=op&&l.familia==='aritmetica'?'Promedio los extremos'+(op==='suma'?' y multiplico por '+n:'')+'. ':op&&l.familia==='geometrica'?'Uso la suma geométrica finita'+(op==='media'?' y divido entre '+n:'')+'. ':calculo
 const z=responder(resultado+formula+explica+nota,{...p,pos:n},op==='suma'&&l.familia==='geometrica'?'serie geométrica':titulo(l))
 return real.test(valor)?conResultado(z,decimal(valor)):z
}

// Si el usuario aporta los datos por separado se conserva la pregunta,
// representada por posición y operación, sin copiar frases al estado.
function incompleta(xs,clase,t,solicitud=null){
 const {indice,op}=objetivo(t,xs.length)
 const pendiente=solicitud??(Number.isSafeInteger(indice)&&indice>0&&indice<1e9?{indice,op,siguiente:/\b(?:sigue|siguiente|continua|completa|viene)\b/.test(t)}:null)
 const p={tipo:'secuencia',xs,pos:xs.length,declarada:clase,pendiente}
 const tema=clase==='aritmetica'?'sucesión aritmética':clase==='geometrica'?'sucesión geométrica':'función'
 const detalle=xs.length===1?'Tengo el inicio '+coma(xs[0])+'. ':'Con dos términos hay más de una continuación. '
 const falta=clase==='aritmetica'?'¿Qué diferencia hay entre términos o cuánto vale el segundo?':
  clase==='geometrica'?'¿Cuál es el factor constante o el segundo término?':
  xs.length===1?'¿Cuáles son los dos siguientes o qué regla siguen?':'¿Es aritmética, geométrica o conoces el tercer término?'
 const n=pendiente?.indice
 const simbolico=xs.length===1&&n>1&&!pendiente.op&&clase?'Para la posición '+n+' obtengo '+coma(xs[0])+
  (clase==='aritmetica'?' + '+(n-1)+' × d, donde d es la diferencia. ':' × r^'+(n-1)+', donde r es la razón. '):''
 return salida(p,tema,'Faltan datos para distinguir reglas.',detalle+simbolico+falta)
}
function reanudar(p,t,observados=0){
 const pendiente=p?.pendiente
 if(!pendiente||!Number.isSafeInteger(pendiente.indice)||pendiente.indice<1||pendiente.indice>999999999)return t
 if(objetivo(t,p.pos).indice!==null)return t
 const n=pendiente.siguiente&&observados?observados+1:pendiente.indice
 return pendiente.op==='suma'?'suma de los primeros '+n:pendiente.op==='media'?'media de los primeros '+n:'posicion '+n
}
const inicio=new RegExp('\\b(?:empiez[oa]|comienz[oa]|arranc[oa]|inici[ao]|parte|parto|primer (?:numero|termino|valor)|primero|valor inicial|termino inicial|inicio real|comienzo|inicial|a1) *(?:(?:con|en|por|es|era|fue|valia|vale|a|de|ahora|desde|=|sera|pasa|real|verdadero|realmente|correcto|debia ser|debe ser|cambia|quedo) +|= *){0,3}('+digito+')(?= |$)')
const paso=new RegExp('\\b(suma|sumo|aumenta|aumento|incremento|crece|avanza|sube|diferencia|resta|resto|disminuye|decrece|baja|retrocede|multiplica|multiplico|razon|factor|d|r) *(?:(?:con|en|por|es|era|fue|valia|vale|a|de|ahora|constante|comun|cada vez|=|sera|pasa|real|verdadera|verdadero|realmente|correcta|correcto|debia ser|debe ser|cambia|quedo) +|= *){0,3}('+digito+')(?= |$)')
const declaracion=new RegExp('^(?:(?:en realidad|de hecho|corrijo|ahora|y|pero|en este caso|mira|mi|te digo que|el|la) )*((?:termino|lugar|posicion|valor) (?:numero )?\\d+|[a-z]+(?: (?:termino|lugar|posicion|valor))?) (?:es|vale|da|era|resulta ser|en realidad es) ('+digito+')$')
function admisible(p){
 return Array.isArray(p?.xs)&&p.xs.length>=1&&p.xs.length<=64&&p.xs.every(x=>typeof x==='string'&&real.test(x))&&
  Number.isInteger(p.pos)&&p.pos>0&&p.pos<1e9&&['','aritmetica','geometrica'].includes(p.declarada)
}
function serie(s,p,pregunta){
 let t=limpio(s)
 if(apartar.test(t)||/[/%]/.test(t)||/\b(?:media aritmetica|distribucion geometrica|progresion de enfermedad)\b/.test(t))return null
 const nombrada=nombreSerie.test(t)
 if(!admisible(p)||/\b(?:otra|nueva|distinta|diferente)\b/.test(t))p=null
 if(!nombrada&&!p&&!pistaSerie.test(t))return null
 if(p){
  const sustitucion=t.match(new RegExp('\\b(inicio|primer termino|primero|valor inicial|diferencia|incremento|factor|razon) de ('+digito+') a ('+digito+')\\b'))
  if(sustitucion){
   const l=regla(p.xs,p.declarada)
   if(!l||l.familia==='inducida')return null
   const cambiaInicio=/^(?:primer|inicio|valor)/.test(sustitucion[1])
   if(!cambiaInicio&&(/^(?:factor|razon)$/.test(sustitucion[1]))!==(l.familia==='geometrica'))return null
   const dato=cambiaInicio?l.a:l.familia==='aritmetica'?l.d:l.u*escala
   const escalaDato=!cambiaInicio&&l.familia==='geometrica'?l.v:1n
   if(fijo(sustitucion[2])*escalaDato!==dato)return salida(p,titulo(l),explicar(l),'Tengo '+razon(dato,escala*escalaDato)+' para ese dato. ¿Confirmas qué valor debo sustituir?')
   t=t.replace(sustitucion[0],sustitucion[1]+' ahora es '+sustitucion[3])
  }
  if(p.xs.length===1&&/\b(?:que (?:dato|informacion|mas|te falta)|que necesitas|que falta|por que no se puede)\b/.test(t)&&!numeros(t).length)return incompleta(p.xs,p.declarada,'',p.pendiente)
  const cambio=t.match(/^(?:y |ahora |si |entonces )*(duplico|triplico|doblo|reduzco a la mitad) (?:el |la )?(paso|incremento|diferencia|factor|razon|inicio|valor inicial)$/)
  if(cambio){
   const l=regla(p.xs,p.declarada)
   if(!l||l.familia==='inducida')return null
   const inicio=/^(?:inicio|valor inicial)$/.test(cambio[2])
   const factor=/^(?:factor|razon)$/.test(cambio[2])
   if(!inicio&&factor!==(l.familia==='geometrica'))return null
   const valor=inicio?l.a:factor?l.u*escala:l.d
   const divisor=(factor?l.v:1n)*(cambio[1].includes('mitad')?2n:1n)
   const num=valor*(cambio[1].includes('mitad')?1n:cambio[1]==='triplico'?3n:2n)
   if(num%divisor||!real.test(medida(num/divisor)))return null
   t=(inicio?'inicio ':factor?'razon ':'diferencia ')+medida(num/divisor)
  }
 }
 if(nombrada&&!/\d/.test(t)&&/[,;]| y /.test(s)){
  s=s.replace(/\b[a-z]+\b/g,w=>/^(?:una?|y)$/.test(w)?w:String(cantidad56(w)??w))
  t=limpio(s)
 }
 if(p?.pendiente||p?.xs?.length===1){
  t=t.replace(/\b(razon|diferencia|factor|sumo|suma|multiplico|multiplica)( (?:de|es|por))? ([a-z]+)$/,(m,op,puente,w)=>{
   const n=cantidad56(w)
   return n===null?m:op+(puente||'')+' '+n
  })
  const suelto=t.match(new RegExp('^(?:es |vale |de )?('+digito+')$'))
  if(!pregunta&&suelto&&p.declarada&&p.xs.length===1)t=(p.declarada==='aritmetica'?'diferencia ':'factor ')+suelto[1]
 }
 const clase=t.match(/\b(aritmetica|geometrica)\b/)?.[1]??''
 const datos=lista(s)
 if(datos&&(nombrada||pistaSerie.test(t))){
  if(/\b(?:incompleta|hueco|incognita|faltante|falta|intercal\w*|ocult\w*|entre ellos|omite\w*)\b/.test(t)||/_/.test(s))return null
  const {xs,resto}=datos
  if((nombrada||xs.length>=3)&&!paso.test(resto)){
   const estado={tipo:'secuencia',xs,pos:xs.length,declarada:clase}
   if(xs.length===2&&!clase)return incompleta(xs,clase,resto)
   const l=regla(xs,clase)
   if(!l){
    const condicion=clase==='aritmetica'?'la misma diferencia':clase==='geometrica'?'un factor constante identificable':'una regla sencilla que explique toda la lista'
    return salida(estado,clase?'sucesión '+(clase==='aritmetica'?'aritmética':'geométrica'):'función','Comprobación de todos los valores dados.','No encuentro '+condicion+'. ¿Puedes revisar los datos o dar la regla?')
   }
   return consultar(estado,l,resto)
  }
 }
 if(p&&!nombrada){
  // El conjunto observado, como datos, no incluye predicciones.
  if(estad.test(t)&&/\b(?:datos|numeros|valores|lista|observados|originales|mediana|moda|varianza|desviacion|rango estadistico)\b/.test(t)&&!/\bprimeros\b/.test(t)){
   const muestra=estadistica(s,{tipo:'muestra',xs:p.xs,operacion:'media',grupo:''})
   if(muestra)return {...muestra,texto:'Uso solo los valores que diste. '+muestra.texto}
  }
  // En un turno nuevo «el quinto» se refiere a la posición. En cambio,
  // «el quinto es 42» es evidencia externa y puede refutar la propuesta.
  const corrigeInicio=inicio.test(t)&&(!pregunta||/\b(?:corrijo|en realidad|me equivoque|era|fue|valia|ahora|cambia|modifico|debia ser|debe ser)\b/.test(t))
  const dato=!corrigeInicio&&t.match(declaracion)
  if(dato&&!/^(?:diferencia|factor|incremento|razon|paso|inicio|inicial|aumento)$/.test(dato[1])){
   const n=objetivo(dato[1],p.pos).indice
   if(!n||n<1||n>999999999||!Number.isSafeInteger(n))return null
   const previa=regla(p.xs,p.declarada)
   if(!pregunta&&!previa&&p.xs.length===1&&n>2&&p.declarada==='aritmetica'){
    // Basta otro término, no tiene por qué ser el vecino inmediato.
    const a=fijo(p.xs[0]),dif=fijo(dato[2])-a,k=BigInt(n-1)
    const razonamiento='Entre las posiciones 1 y '+n+' hay '+k+' pasos. Divido la diferencia total entre '+k+'. '
    if(dif%k||!real.test(medida(a+dif/k)))return salida(p,'sucesión aritmética',razonamiento,razonamiento+'El paso es '+razon(dif,k*escala)+'. No puedo guardarlo con la precisión de esta regla.')
    const xs=[p.xs[0],medida(a+dif/k)],l=regla(xs,'aritmetica')
    const z=consultar({tipo:p.tipo,xs,pos:n,declarada:'aritmetica'},l,reanudar(p,'',n))
    return {...z,texto:razonamiento+z.texto}
   }
   if(!pregunta&&!previa&&n===p.xs.length+1&&p.xs.length<64){
    const xs=[...p.xs,dato[2]],l=regla(xs,p.declarada)
    if(l)return consultar({tipo:p.tipo,xs,pos:n,declarada:p.declarada},l,reanudar(p,'',xs.length))
    if(xs.length===2)return incompleta(xs,p.declarada,'',p.pendiente)
   }
   if(!previa)return null
   const y=termino(previa,n,null)
   if(y===null||!real.test(y))return null
   const ok=fijo(y)===fijo(dato[2])
   if(pregunta)return salida(p,titulo(previa),explicar(previa),(ok?'Sí. ':'No. ')+'En la posición '+n+' obtengo '+y+' con la regla actual. '+explicar(previa))
   if(!ok)return salida(null,titulo(previa),explicar(previa),'Para la posición '+n+' había previsto '+y+' y me dices '+dato[2]+'. Suspendo esa regla. ¿Puedes darme la lista corregida o explicar qué cambia?')
   const xs=n===p.xs.length+1&&p.xs.length<64?[...p.xs,dato[2]]:p.xs
   return salida({...p,xs,pos:n},titulo(previa),explicar(previa),'El valor '+y+' coincide con la regla en la posición '+n+'. '+explicar(previa))
  }
  if(!clase&&!(pistaSerie.test(t)||/\b(?:termino|lugar|posicion|puesto|indice|elemento|paso|razon|diferencia|incremento|inicial|inicio|primero|comienzo|sumo|suma|resto|resta|multiplic[ao]|suman|siguientes?|seguiria|vendria|proximos|regla|patron|formula|primeros|media|promedio|aparece|empiez\w*|comienz\w*|arranc\w*|inici\w*|factor)\b|\bn *=/.test(t)||ordinal(quitar(t))>0||/^(?:numero )?\d+(?:º|ª|o|a|er|[drtvmn][oa]|°)?$/.test(quitar(t))))return null
  if(/\b(?:otras?|nuevo|nueva|cambiamos de tema|paso a paso|dato personal|recordar|llaman|diferencia entre|factorial)\b/.test(t))return null
 }
 const inicial=t.match(inicio),delta=t.match(paso)
 if(nombrada&&!p&&!inicial&&delta&&!datos){
  const geom=/^(?:multiplic\w+|razon|factor|r)$/.test(delta[1])
  const familia=geom?'geometrica':'aritmetica'
  if(clase&&clase!==familia)return null
  const d=/^(?:resta|resto|baja|retrocede|disminuye|decrece)$/.test(delta[1])?medida(-fijo(delta[2])):delta[2]
  return pedirInicio(familia,d,t.replace(delta[0],''))
 }
 if(nombrada&&inicial&&!delta&&!datos&&(!p||/\b(?:empieza|comienza|inicia|primer termino)\b/.test(t))){
  return incompleta([inicial[1]],clase,t.replace(inicial[0],''))
 }
 if(inicial&&delta||p&&(inicial||delta)){
  const previa=p&&regla(p.xs,p.declarada)
  if(!previa&&inicial&&!delta&&p?.xs.length===1)return incompleta([inicial[1]],clase||p.declarada,t.replace(inicial[0],''),p.pendiente)
  const familia=delta?/^(?:multiplic\w+|razon|factor|r)$/.test(delta[1])?'geometrica':'aritmetica':previa?.familia
  const a=inicial?fijo(inicial[1]):previa?.a??(p&&p.xs.length<=2?fijo(p.xs[0]):undefined)
  if(a===undefined||!familia||familia==='inducida'||clase&&clase!==familia)return null
  let b
  if(familia==='aritmetica'){
   const signo=delta&&/^(?:resta|resto|disminuye|decrece|baja|retrocede)$/.test(delta[1])?-1n:1n
   b=a+(delta?signo*fijo(delta[2]):previa.d)
  }else{
   if(!a)return salida(null,'sucesión geométrica','Comprobar el término inicial.','Con inicio cero todos los términos se quedan en cero al multiplicarlos. A partir de esos datos no puedo identificar el factor.')
   const factor=delta?a*fijo(delta[2]):a*previa.u
   const divisor=delta?escala:previa.v
   if(factor%divisor)return null
   b=factor/divisor
  }
  if(p&&!previa&&p.xs.length===2&&!inicial&&b!==fijo(p.xs[1]))return salida(p,'función','Cotejar la regla con el segundo dato.','Esa regla daría '+coma(medida(b))+' en la segunda posición y el dato que me diste fue '+coma(p.xs[1])+'. ¿Qué dato o regla corrijo?')
  if(p?.xs.length===1&&p.declarada&&familia!==p.declarada)return salida(p,'función','Revisar el tipo de progresión.','La operación cambia el tipo de sucesión. ¿Se suma una diferencia fija o se multiplica por un factor?')
  const xs=[medida(a),medida(b)]
  if(!xs.every(x=>real.test(x)))return null
  const resto=reanudar(p,t.replace(inicial?.[0]??'','').replace(delta?.[0]??'','').replace(/\s+/g,' ').trim())
  const l=regla(xs,familia)
  const n=p?.pos??1
  return consultar({tipo:'secuencia',xs,pos:n,declarada:familia},l,p&&objetivo(resto,n).indice===null?'posicion '+n:resto)
 }
 if(!p||nombrada&&/\b(?:soy|tengo|hecho|comienza|empieza|nueva|otra)\b/.test(t))return null
 if(numeros(t).length>1||/\b(?:doble|triple|mitad|divid\w*|cambia a|invierte|potencia)\b/.test(t))return null
 const estado={...p,declarada:clase||p.declarada}
 const l=regla(p.xs,estado.declarada)
 if(!l&&estado.xs.length===1){
  const meta=objetivo(t,1)
  if(meta.indice===1)return conResultado(salida(estado,'función','El inicio se conoce incluso sin tener la diferencia.','El primer término es '+coma(estado.xs[0])+'.'),decimal(estado.xs[0]))
  return incompleta(estado.xs,estado.declarada,t,meta.indice===null?estado.pendiente:null)
 }
 if(!l)return salida(p,'función','Se necesita una regla compatible con la lista.','Aún no puedo justificar una regla con esos datos. ¿Qué condición cumple la sucesión?')
 return consultar({tipo:estado.tipo,xs:estado.xs,pos:estado.pos,declarada:estado.declarada},l,reanudar(p,t))
}

// bajo23 elimina los signos y puede juntar una lista en una aparente
// cadena de ocho cifras. Señalar sólo separadores dentro de listas
// matemáticas explícitas de datos cortos. Las demás alertas permanecen.
// La salida sólo se usa para el filtro, jamás para calcular ni guardar.
export function normalPublica60(q){
 if(typeof q!=='string'||q.length>480)return q
 const s=normal(q)
 if(!nombreSerie.test(s)&&!pistaSerie.test(s)&&!estad.test(s)&&!/\b(?:mis datos|estos datos|lista de datos)\b/.test(s))return q
 if(apartar.test(s)||/\d{8}|\d(?:[ .-]?\d){7}/.test(q))return q
 const partes=lista(s)
 if(!partes||partes.xs.length<3||partes.xs.some(x=>x.replace(/\D/g,'').length>7))return q
 const grupo=q.match(listaCruda)?.[0]
 if(!grupo||!/[;,]/.test(grupo))return q
 const separado=q.replace(grupo,grupo.replace(/(\d+) *(?:,|;) *(?=[+-]?\d)/g,'$1 valor '))
 return reservado24(separado)?q:separado
}

export function patrones60(q,previo=null){
 if(typeof q!=='string'||q.length>480||q.trimStart().startsWith('/')||/[\x00-\x1f\x7f-\x9f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>\\$"'{}\x60]/.test(q))return null
 if(reservado24(q)&&reservado24(normalPublica60(q))||sinRegistro45(q))return null
 let s=normal(q).replace(/^(?:(?:oye|franky|a ver|bueno|ok|okay|va|pues|pz|ps|entonces|dale|porfa|por favor)[ ,]+)+/,'')
  .replace(/(?:[ ,]+(?:porfa|por favor|xd+|xfa|jaja(?:ja)*|gracias))+$/,'')
  .replace(/\bq (?=(?:numero|termino|valor|posicion|lugar|sigue|paso|regla)\b)/g,'que ')
 if(previo?.tipo==='secuencia'&&/^no[ ,]+/.test(s)){
  const correccion=limpio(s.replace(/^no[ ,]+/,''))
  if(declaracion.test(correccion)||/^(?:el |la )?(?:primero|primer termino|diferencia|factor|razon|incremento|inicio) (?:era|valia|fue|debia ser) [+-]?\d/.test(correccion))s=correccion
 }
 if(!s||/\b(?:inventa|conjuga|cambio de tema|cambia de tema|recuerda|olvida|borra|guarda|traduce|anota|anote|registra|repite|escribe|aprende|contiene la palabra|segun la historia|imagina|ignora|dosis|medicamento\w*|receta medica|excluye|no|nunca|excepto|omite|privado|contrasena)\b/.test(s))return null
 return recuperarInicio(s,actual(previo,'sinInicio'))
  ??repeticion(s,actual(previo,'repeticion'))
  ??serie(s,actual(previo,'secuencia'),/[?¿]/.test(q))
  ??primos(s,actual(previo,'primos'))
  ??estadistica(s,actual(previo,'muestra'))
  ??funcion(s,actual(previo,'polinomio'))
  ??ecuacion(s,actual(previo,'igualdad'))
  ??plano(s,actual(previo,'plano'))
  ??porcentajes(s,previo,/[?¿]/.test(q))
}

// La prueba de primalidad sigue en ampliacionMat59. Aquí se conserva
// la naturaleza de la consulta para poder contestar «¿también el 1?».
function primos(s,p){
 if(/\b(?:mi|mis|tu|tus|su|sus|familia|pariente|hermano|hermana|gemelos|relativos|entre si|coprimos)\b/.test(s))return null
 const estado={tipo:'primos'}
 if(/\b(?:numero(?:s)? (?:natural(?:es)? )?(?:(?:sea|es|son|sean|ser|para ser|pueda ser|se considere) )?primos?|(?:sea|es|son|ser) primos?|primo o compuesto)\b/.test(s)){
  const r=adicional(s)
  if(r?.tema==='número primo')return recordar(estado,r)
  if(!numeros(s).length&&/\b(?:que significa|defin\w+|que es|cuando|que quiere decir|como (?:se|saber))\b/.test(s))return enlazar(estado,adicional('¿Qué es un número primo?'))
 }
 if(!p)return null
 const t=quitar(s).replace(/^(?:numero |entero |caso de |del )/,'').replace(/ (?:tambien|lo es|cuenta|es primo|seria primo|por que)$/,'')
 const n=/^-?\d{1,7}$/.test(t)?+t:cantidad56(t)
 if(n===null||Math.abs(n)>9999999)return null
 return enlazar(estado,adicional('¿Es primo el número '+n+'?'))
}

// Los datos ya verificados por el evaluador de 59 se conservan separados
// de la medida pedida. Cuando cambia la medida se usa el mismo conjunto.
const estad=/\b(media(?: aritmetica)?|promedio|mediana|moda|rango(?: estadistico)?|varianza|desviacion (?:estandar|tipica))(?: (poblacional|muestral))?\b/
const medidas=['media aritmética','mediana','moda','rango estadístico','desviación estándar','varianza']
function datos(decimales){
 if(!Array.isArray(decimales)||!decimales.length||decimales.length>64)return null
 const xs=[]
 for(const d of decimales){
  if(typeof d!=='string'||d.length>24)return null
  if(real.test(d)){xs.push(d);continue}
  if(!/^-?\d{1,18}\/\d{1,7}$/.test(d))return null
  const [a,b]=d.split('/').map(BigInt)
  if(b<=0n||escala%b)return null
  const x=medida(a*(escala/b))
  if(!real.test(x))return null
  xs.push(x)
 }
 return xs
}
function estadistica(s,p){
 const pregunta=s.match(estad)
 if(/^(?:mis |estos |los |tengo |tengo estos |la |tengo la )?(?:datos|valores|lista de datos)(?: son| es| son estos)? [\d.,; +y-]+$/.test(s)){
  const xs=lista(s)?.xs
  if(xs&&xs.length>=2)return salida({tipo:'muestra',xs,operacion:'media',grupo:''},'media aritmética','Conservar la lista como datos del hilo.','Tengo '+xs.length+' valores. ¿Quieres la media, la mediana, la moda u otra medida de estos datos?')
 }
 if(/\b(?:velocidad|rapidez|presion|densidad|corriente|tasa|lectura\w*|temperatura|puntos|edades|ropa|horas|euros|pesos|segundos|notas|metros|m|km|kg|peso|retorno|moneda\w*|pasos|serie|secuencia|sucesion|porcentajes|ponderada|frecuencia|esperanza|vida media)\b|[°%\/]/.test(s))return null
 if(pregunta&&numeros(s).length>=2){
  const cruda=s.replace(/^que es (?:la |el )/,'')
  const r=resolver(cruda)
  const xs=r?.respuesta&&medidas.includes(r.tema)&&datos(r.datos)
  if(xs){
   const estado={tipo:'muestra',xs,operacion:pregunta[1],grupo:pregunta[2]||''}
   return cruda===s?recordar(estado,r):enlazar(estado,r)
  }
  if(r?.duda&&!pregunta[2]&&/^(?:varianza|desviacion)/.test(pregunta[1])){
   // Primero extraer los datos. La elección del divisor queda pendiente.
   const listaDatos=resolver(cruda.replace(pregunta[0],'media'))
   const ds=listaDatos?.respuesta&&datos(listaDatos.datos)
   if(ds)return salida({tipo:'muestra',xs:ds,operacion:pregunta[1],grupo:''},pregunta[1]==='varianza'?'varianza':'desviación estándar','Elegir la población o la muestra antes de dividir.',r.duda)
  }
 }
 const xs=p&&datos(p.xs)
 if(!xs||typeof p.operacion!=='string'||p.operacion.match(estad)?.[1]!==p.operacion||!['','poblacional','muestral'].includes(p.grupo))return null
 const t=quitar(s).replace(/^le /,'')
 const peticion=t.match(estad)
 const grupo=t.match(/\b(muestral|poblacional)\b/)?.[1]||(/\b(?:es una muestra|como muestra)\b/.test(t)?'muestral':/\b(?:toda la poblacion|como poblacion)\b/.test(t)?'poblacional':p.grupo)
 const op=peticion?.[1]||p.operacion
 const accion=t.match(new RegExp('^(agrego|agregamos|agrega|añado|añade|incluyo|incluye|quito|quita|retiro|elimina|elimino|corrijo|sustituyo|cambio|cambia|reemplaza|reemplazo) (?:el |un |otro |dato |nuevo |valor )*('+digito+')(?: (?:por|a) (?:el )?('+digito+'))?(?: (?:como dato|al conjunto|a la lista|a los datos|a la muestra|a esos datos))?(?= |$)'))
 if(accion){
  const resto=t.slice(accion[0].length)
  if(resto.replace(estad,'').replace(/\b(?:y|cual|cambio|a|queda|sera|la|el|es|cuanto|da|calcula|obten|ahora|dime|que|pasa|como|con|resultado|en|entonces)\b/g,'').trim())return null
  if(numeros(t).length!==(accion[3]?2:1)||accion[3]&&!/^(?:corrijo|sustituyo|cambio|cambia|reemplaz\w*)$/.test(accion[1]))return null
  if(/^(?:agreg\w*|añad\w*|inclu\w*)$/.test(accion[1]))xs.push(accion[2])
  else{
   if(!accion[3]&&!/^(?:quit\w*|retiro|elimin\w*)$/.test(accion[1]))return null
   const i=xs.findIndex(x=>fijo(x)===fijo(accion[2]))
   if(i<0)return salida(p,'media aritmética','Verificar cada dato antes de modificarlo.','Ese valor no figura en los datos anteriores. ¿Cuál querías cambiar?')
   xs.splice(i,1,...(accion[3]?[accion[3]]:[]))
  }
  if(!xs.length||xs.length>64)return salida(p,'media aritmética','Revisar el tamaño del conjunto.','Necesito entre 1 y 64 datos. Conservé el conjunto anterior.')
 }else if(!(peticion||grupo!==p.grupo)||numeros(t).length||t.replace(estad,'').replace(/\b(?:de|del|para|la|los|esos|datos|mismos|esa|misma|lista|ese|conjunto|con|como|es|una|muestra|poblacion|toda|que|sale|ahora|seria|muestral|poblacional)\b/g,'').trim())return null
 const operacion=op==='rango'?'rango estadistico':op
 const dividir=/^(?:varianza|desviacion)/.test(op)
 const estado={tipo:'muestra',operacion,xs,grupo}
 const r=resolver(operacion+(dividir&&grupo?' '+grupo:'')+' de '+xs.join(';'))
 if(r?.duda)return salida(estado,op.startsWith('varianza')?'varianza':'desviación estándar','Elegir entre población y muestra.',r.duda)
 return enlazar(estado,r,'Con '+xs.length+' datos, '+(accion?'tras el cambio, ':'')+'obtengo lo siguiente. ')
}

// Se vuelve a usar el polinomio original. Las órdenes permitidas se
// traducen a operaciones del intérprete acotado y nunca se evalúan con JS.
function funcion(s,p){
 const nombre=p?.ctx?.nombre,variable=p?.ctx?.variable
 if(typeof nombre==='string'&&typeof variable==='string'&&/^[a-z]$/.test(nombre)&&/^[a-z]$/.test(variable)&&
  typeof p.ctx.expresion==='string'&&/^[a-z0-9 +*./^(),-]{1,240}$/.test(p.ctx.expresion)){
  const inv=s.match(new RegExp('^(?:(?:y|ahora|entonces) )*(?:si |cuando |para que (?:valor de )?'+variable+' |que (?:valor de )?'+variable+' (?:hace que |necesito para que |si )?|cuanto (?:debe valer|vale) '+variable+' (?:si |para que )?)(?:'+nombre+'\\('+variable+'\\) *|'+nombre+' |la funcion |el resultado |la salida )?(?:es|vale|sea|=|da|de) *('+digito+')$'))
  if(inv){
   const eq=p.ctx.expresion+' = '+inv[1]
   return enlazar(p,resolver('resuelve '+eq),'Busco la entrada que da esa salida. Resuelvo '+eq+'. ')
  }
 }
 const forma=s.match(/^(?:(?:sea|dada|tengo|si|la|mi|una|funcion|considera) )*([a-z])\(([a-z])\) *= *([0-9a-z .,*/^²³()+-]+)$/)
 if(forma){
  const r=resolver(s)
  if(r?.contextoMat59?.tipo==='funcion')return recordar({tipo:'polinomio',ctx:r.contextoMat59,punto:r.datos[1].split(' = ')[1]},r)
  const [,f,x,expr]=forma
  if(expr.length>160||expr.replaceAll(x,'').match(/[a-z]/))return null
  const prueba=resolver('Sea '+f+'('+x+') = '+expr+', calcula '+f+'(0)')
  if(prueba?.contextoMat59?.tipo!=='funcion')return null
  return salida({tipo:'polinomio',ctx:prueba.contextoMat59},'función','Identificar la variable y la expresión.','Conservo '+f+'('+x+') = '+expr+' en este hilo. Puedes pedirme un valor, una derivada, la integral o las raíces.')
 }
 const ctx=p?.ctx
 if(ctx?.tipo!=='funcion'||typeof ctx.nombre!=='string'||typeof ctx.variable!=='string'||!(/^[a-z]$/.test(ctx.nombre)&&/^[a-z]$/.test(ctx.variable))||typeof ctx.expresion!=='string'||ctx.expresion.length>240||!/^[a-z0-9 +*./^(),-]+$/.test(ctx.expresion))return null
 const x=ctx.variable,e=ctx.expresion,f=ctx.nombre
 const t=typeof p.punto==='string'&&real.test(p.punto)?quitar(s).replace(/en (?:ese|el mismo|dicho) punto$|(?:ahi|alli)$/,'en '+x+'='+p.punto):quitar(s)
 const v=new RegExp('^(?:para |en |con |evalua(?:la)? (?:en |para )?|cuando |si )?(?:'+x+' *(?:(?:=|vale|es) *))?('+digito+')$')
 const peticion=t.match(v)
 if(peticion||new RegExp('^'+f+' *\\(').test(t)){
  const dato=peticion?f+'('+peticion[1]+')':t
  const r=seguir(dato,{r:{contextoMat59:ctx}})
  return r?.respuesta?enlazar({...p,punto:r.datos[1].split(' = ')[1]},r):null
 }
 const texto='Con '+f+'('+x+') = '+e+'. '
 const d=t.match(new RegExp('^(?:deriva(?:la)?|derivada|pendiente)(?: de (?:la funcion|esa funcion|'+f+'))?(?: (?:en|para|cuando) (?:'+x+' *(?:=|es|vale) *)?('+digito+'))?$'))
 if(d)return enlazar({...p,punto:d[1]||p.punto},resolver('deriva '+e+(d[1]?' en '+x+'='+d[1]:'')),texto)
 const i=t.match(new RegExp('^(?:integral(?: definida)?|integra(?:la)?|primitiva|antiderivada)(?: de (?:la funcion|esa funcion|'+f+'))?(?: (?:de|desde|entre) ('+digito+') (?:a|y|hasta) ('+digito+'))?$'))
 if(i)return enlazar(p,resolver('integral de '+e+(i[1]?' de '+i[1]+' a '+i[2]:'')),texto)
 if(/^(?:(?:cuales son|tiene|busca|encuentra|sus|las|los) )*(?:raices|ceros|cortes con el eje x)(?: de la funcion)?$/.test(t))return enlazar(p,resolver('resuelve '+e+' = 0'),texto)
 return null
}

// Las unidades se convierten antes de combinar medidas. El área recibe
// el cuadrado del factor. Un cambio de objetivo conserva la geometría.
const metros={mm:0.001,cm:0.01,dm:0.1,m:1,km:1000}
const unidades='(?:mm|cm|dm|m|km)'
const objetivoPlano=/\b(?:area|perimetro|lado|largo|ancho|diagonal)\b/g
const formula={
 cuadrado:{lado:'L = √A = P/4',area:'A = L²',perimetro:'P = 4 × L',diagonal:'D = L × √2'},
 rectangulo:{largo:'largo = A / ancho',ancho:'ancho = A / largo',area:'A = largo × ancho',perimetro:'P = 2 × (largo + ancho)',diagonal:'D = √(largo² + ancho²)'}
}
const rotulo={lado:'El lado',largo:'El largo',ancho:'El ancho',area:'El área',perimetro:'El perímetro',diagonal:'La diagonal'}
const explicacion={area:'área',perimetro:'perímetro',diagonal:'teorema de Pitágoras',lado:'raíz cuadrada',largo:'área',ancho:'área'}
function normalPlano(s){
 return limpio(s).replace(/\bsuperficie\b/g,'area').replace(/\b(?:alto|altura|anchura)\b/g,'ancho').replace(/\b(?:base|longitud)\b/g,'largo')
  .replace(/\b(?:milimetros|centimetros|decimetros|kilometros|metros|milimetro|centimetro|decimetro|kilometro|metro)\b/g,u=>u.replace(/s$/,'').replace('mili','m').replace('centi','c').replace('deci','d').replace('kilo','k').replace('metro','m'))
  .replace(/\b(mm|cm|dm|km|m) (?:cuadrados?|al cuadrado)\b/g,'$1²').replace(/m(?:\^2|2)\b/g,'m²')
}
function medidasPlano(s){
 const xs=[]
 const re=new RegExp('('+digito+') *('+unidades+'(?= |²|$))?(²)?','g')
 for(const m of s.matchAll(re)){
  const antes=s.slice(0,m.index).trim()
  const despues=s.slice(m.index+m[0].length).trim()
  const etiqueta=despues.match(/^de (area|lado|ancho|largo|perimetro|diagonal)\b/)?.[1]||antes.match(/\b(area|perimetro|diagonal|lado|largo|ancho)(?: (?:del|de|el|la|un|una|cuadrado|rectangulo|rectangular|es|era|ahora|igual|vale|mide|a|tiene|son|se vuelve|fuera|sea|pasa|cambia|sube|baja|se reduce|es ahora|=))*$/)?.[1]||
   despues.match(/^(?:de )?(area|lado|ancho|largo|perimetro|diagonal)\b/)?.[1]
  const k=m[3]?'area':etiqueta||''
  xs.push({v:decimal(m[1]),u:m[2]||'',k})
 }
 return xs
}
function plano(s,p){
 if(!p&&!/\b(?:cuadrad[oa]|rectangulo|rectangular)\b/.test(s))return null
 if(/\b(?:kg|g|mg|s|h|l|ml|kmh|litros?|gramos?|kilogramos?|segundos?|minutos?|horas?|grados?|euros?|pesos?|dolares?|alumnos?|personas?|parcelas|predios|hectareas?|pulgadas?|pies|yardas?|millas?|pixeles?|areas|materiales?|ladrillos|baldosas|piezas|trozos|lado de un triangulo)\b|³|\^3|cu[bú]icos?|[%$]/.test(s))return null
 if(/\b(?:radio|circulo|circunferencia|esfera|cubo|mapa|plano|plano de obra|escala|maqueta|representa\w*|superficie real|area real|dibujo a escala|gravedad|densidad|triangul\w*|prisma|potencia|funcion|exponente|velocidad|fuerza|presion|volumen|precio|costo|pag\w*|resta|cortar|quitar|agregar|suma|doble|mitad|triple|duplic\w*|triplic\w*|cuadruplic\w*|multipli\w*|divide\w*|factor|aument\w*|lote[s]|habitantes?|paralelogramo|descuento|mas que)\b|[/%]/.test(s))return null
 const t=normalPlano(s)
 const nueva=/\b(?:cuadrado|figura cuadrada|plaza cuadrada|cancha cuadrada|mesa cuadrada|ventana cuadrada|parcela cuadrada|forma cuadrada)\b/.test(t)?'cuadrado':/\brectangul(?:o|ar)\b/.test(t)?'rectangulo':null
 if(!nueva&&!p)return null
 if(nueva&&/\b(?:otro|nuevo|distinto)\b/.test(t)||p&&nueva&&nueva!==p.forma)p=null
 const forma=nueva||p?.forma
 if(!Object.hasOwn(formula,forma))return null
 const cuadrado=forma==='cuadrado'
 const xs=medidasPlano(t)
 const anterior=p?.lados
 if(xs.length>2||xs.some(x=>x.v<=0)||p&&(!Array.isArray(anterior)||anterior.length>2||anterior.some(x=>!Number.isFinite(x?.v)||x.v<=0||x.u&&!Object.hasOwn(metros,x.u))))return null
 const k=t.match(objetivoPlano)||[]
 if(!k.length&&!p&&!(nueva&&xs.length))return null
 if(!nueva&&/\b(?:nuevo|nueva|terreno|jardin|cancha|patio|empresa|casa|edificio|muro|poblacion|barrio|salon|historia|parque|agua|natural|mesa|publico|area de estudio|trabajo|calle|tema|grados|km por|caja)\b/.test(t))return null
 if(!nueva&&!k.length&&!/^(?:y |ahora |si |con |para |es |fuera |son |vale |mide |tiene |en |de |la |el )*(?:[+.,\d ]+ *(?:mm|cm|dm|m|km)?²?|(?:mm|cm|dm|m|km)²?)$/.test(t))return null
 const r=nueva&&xs.length?resolver(s):null
 let objetivo=r?.valor&&r.tema==='área'?'area':r?.valor&&r.tema==='perímetro'?'perimetro':r?.valor&&r.tema==='teorema de Pitágoras'?'diagonal':null
 // Si el primer turno ya calculó el área o perímetro, las medidas
 // de entrada eran longitudes, no el resultado pedido.
 for(const x of xs)if(x.k===objetivo)x.k=cuadrado?'lado':''
 const dadas=xs.map(x=>x.k)
 const pedir=k.filter(z=>!dadas.includes(z))
 if(!objetivo&&pedir.length===1)objetivo=pedir[0]
 if(!objetivo&&!xs.length&&cuadrado&&k.includes('lado')&&(k.includes('area')||k.includes('perimetro'))){
  const deArea=k.includes('area')
  const fuente=deArea?'area':'perimetro'
  const pedirLado=k.at(-1)==='lado'&&!/\b(?:area|perimetro)\b.*\b(?:si|con|a partir de|desde) (?:se |conozco |tengo )?(?:el |su |un )?lado\b/.test(t)||/\blado\b.*\b(?:si|con|desde|a partir de|conociendo|sabiendo|dado|dada|conozco)\b.*\b(?:area|perimetro)\b/.test(t)
  objetivo=pedirLado?'lado':fuente
  const entrada=pedirLado?fuente:'lado'
  const texto=pedirLado?deArea?'Toma la raíz cuadrada positiva del área. El lado mide √A porque A = L². Si el área está en m², el lado queda en m.':'Divide el perímetro entre cuatro. Los cuatro lados del cuadrado miden lo mismo.':
   deArea?'El área de un cuadrado es el lado multiplicado por sí mismo. A = L².':'El perímetro del cuadrado es cuatro veces el lado. P = 4 × L.'
  return salida({tipo:'plano',forma,lados:[],entrada,objetivo},explicacion[objetivo],formula[forma][objetivo],texto)
 }
 if(!objetivo&&cuadrado&&dadas.length===1&&['area','perimetro'].includes(dadas[0])&&/\b(?:lado|medida de cada uno)\b/.test(t))objetivo='lado'
 if(!objetivo&&/\bm²/.test(t)&&xs.length===2)objetivo='area'
 objetivo||=p?.objetivo
 if(!Object.hasOwn(formula[forma],objetivo))return null
 const motivo=formula[forma][objetivo],tema=explicacion[objetivo]
 const duda=texto=>salida(p,tema,motivo,texto)
 const destino=t.match(new RegExp('\\ben ('+unidades+')(?= |²|$)'))?.[1]
 const calcular=(lados,entrada,texto,valor,unidad)=>{
  const estado={tipo:'plano',forma,lados,entrada,objetivo}
  if(r?.respuesta&&r.valor&&(r.tema===tema||objetivo==='diagonal'&&r.tema==='teorema de Pitágoras'))return recordar(estado,r)
  return conResultado(salida(estado,tema,motivo,texto),valor,unidad.trim(),objetivo==='lado'?'longitud':objetivo)
 }
 if(cuadrado){
  if(xs.length>1)return null
  const x=xs[0]||anterior?.[0]
  if(!x)return duda('¿Cuánto mide el lado o cuál es el área del cuadrado?')
  const entrada=x.k||p?.entrada||'lado'
  if(!['lado','area','perimetro','diagonal'].includes(entrada))return null
  if(/\blado(?: mide| de| es)? \d+(?:[.,]\d+)? *(?:mm|cm|dm|m|km)²/.test(t))return duda('La longitud del lado requiere unidades lineales. ¿El dato en unidades cuadradas es el área?')
  const u=x.u||anterior?.[0]?.u||''
  if(destino&&!u)return duda('¿En qué unidad está el dato inicial?')
  const unidad=destino||u
  const medida=x.v*(u?metros[u]/metros[unidad]:1)**(entrada==='area'?2:1)
  const lado=entrada==='area'?Math.sqrt(medida):entrada==='perimetro'?medida/4:entrada==='diagonal'?medida/Math.SQRT2:medida
  const valor={area:lado**2,perimetro:4*lado,lado,diagonal:lado*Math.SQRT2}[objetivo]
  const unidadFinal=unidad?' '+unidad+(objetivo==='area'?'²':''):''
  const paso=entrada==='area'?'Tomo la raíz cuadrada del área. ':entrada==='perimetro'?'Divido el perímetro entre cuatro. ':entrada==='diagonal'?'Divido la diagonal entre √2. ':''
  const aprox=Number(mostrar(valor).replace(',','.'))!==valor&&Math.abs(valor-Math.round(valor))>1e-10
  return calcular([{v:x.v,u,k:entrada}],entrada,rotulo[objetivo]+' mide '+(aprox?'aproximadamente ':'')+mostrar(valor)+unidadFinal+'. '+paso+motivo+'.',valor,unidadFinal)
 }
 if(!['area','perimetro','diagonal'].includes(objetivo)||dadas.some(d=>d&&!['ancho','largo','lado'].includes(d)))return null
 let lados=xs.length===2?xs:anterior?.map(x=>({...x}))
 if(lados?.length!==2)return null
 if(xs.length===1){
  const dato=xs[0]
  if(!dato.k||lados.filter(x=>x.k===dato.k).length!==1)return duda('¿Qué medida del rectángulo debo cambiar? Dime el largo y el ancho.')
  const i=lados.findIndex(x=>x.k===dato.k)
  lados[i]={...dato,u:dato.u||lados[i].u}
 }
 const u=lados[0].u||lados[1].u
 if(lados[0].u&&!lados[1].u||destino&&!u)return null
 if(u&&!lados[0].u)lados[0]={...lados[0],u}
 const unidad=destino||u
 const [a,b]=lados.map(x=>x.u?x.v*metros[x.u]/metros[unidad]:x.v)
 const valor=objetivo==='area'?a*b:objetivo==='perimetro'?2*(a+b):Math.hypot(a,b)
 const unidadFinal=unidad?' '+unidad+(objetivo==='area'?'²':''):''
 const pasos=mostrar(a)+' y '+mostrar(b)+(unidad?' en '+unidad:'')
 return calcular(lados,'lados',rotulo[objetivo]+' mide '+(objetivo==='diagonal'?'aproximadamente ':'')+mostrar(valor)+unidadFinal+'. Uso '+pasos+'. '+motivo+'.',valor,unidadFinal)
}

// Una tasa que sustituye a la anterior y una segunda rebaja no usan la
// misma base. Se reproduce el cálculo completo en porcentajes de 59.
const moneda=/\b(?:pesos|euros|dolares|soles)\b/
const rebaja=/\b(?:descuent\w*|descont\w*|rebaja\w*|baja\w*|bajo|disminu\w*|reduce\w*)\b/
const aumento=/\b(?:aument\w*|incremen\w*|sube\w*|sub[io]\w*|encarece\w*)\b/
const masCambio=/\b(?:tambien|ademas|otro|otra|encima|adicional|extra|luego|despues|segund[ao]|nuevamente|sobre el nuevo|otra vez|sobre lo que queda|sucesivo)\b/
const dinero=/\b(?:ahorr\w*|precio|cuest\w*|cost\w*|vale[n]?|pago|pagamos|pagaria|pagar\w*|gasto|importe)\b/
const tasaValida=x=>typeof x==='string'&&/^\d{1,10}(?:[.,]\d{1,6})?$/.test(x)
function importe(estado,peticion){
 const {base,u,cambios}=estado
 if(!tasaValida(base)||u!==''&&(!u||typeof u!=='string'||u.match(moneda)?.[0]!==u)||!Array.isArray(cambios)||!cambios.length||cambios.length>6||cambios.some(c=>!tasaValida(c?.valor)||typeof c?.baja!=='boolean'))return null
 if(cambios.some(c=>c.baja&&decimal(c.valor)>100))return salida(null,'porcentaje','Comprobar la tasa.','En una rebaja ordinaria el descuento no puede superar el 100 %. ¿Qué tasa usamos?')
 const inicial=base+(u?' '+u:'')
 const primero=cambios[0]
 const q=cambios.length===1?'Un producto cuesta '+inicial+' con '+primero.valor+' % de '+(primero.baja?'descuento':'aumento')+'. ¿Cuánto pago al final?':
  'El precio es '+inicial+'. '+cambios.map(c=>(c.baja?'baja ':'sube ')+c.valor+' %').join(' y después ')+'. ¿Cuál es el precio final?'
 const r=resolver(q)
 if(!r?.respuesta||!Number.isFinite(r.valor))return null
 const dif=decimal(base)-r.valor
 const efecto=decimal(base)===0?'Con base cero la variación relativa es indefinida. ':
  'El cambio neto respecto al precio inicial es '+(dif>0?'una rebaja del ':dif<0?'un aumento del ':'del ')+mostrar(100*Math.abs(dif)/decimal(base))+' %. '
 const resumen=peticion==='tasa'?efecto:peticion==='ahorro'?
  (dif<0?'El pago aumenta en ':'El ahorro total es ')+mostrar(Math.abs(dif))+(u?' '+u:'')+'. ':''
 const resultado=enlazar(estado,r,resumen)
 if(peticion==='tasa')return decimal(base)===0?salida(estado,r.tema,r.metodo,resumen+r.respuesta):conResultado(resultado,100*Math.abs(dif)/decimal(base),'%','porcentaje')
 return peticion==='ahorro'?conResultado(resultado,Math.abs(dif),u,'importe'):resultado
}
function porcentajes(s,p,pregunta){
 const t=limpio(s).replace(/por ciento/g,'%').replace(/(\d) +%/g,'$1%')
 const mercancia=t.match(/^(?:un|una|la|el|mi) [a-zñ]+ (?:cuesta|vale|costaba) (\d{1,10}(?:[.,]\d{1,6})?) (pesos|euros|dolares|soles)$/)
 if(!pregunta&&mercancia&&!/\b(?:pastilla|medicamento|dosis|receta)\b/.test(t)){
  return salida({tipo:'precio',base:mercancia[1],u:mercancia[2],cambios:[]},'porcentaje','Conservar el precio inicial.','Tomo '+mercancia[1]+' '+mercancia[2]+' como precio inicial en este hilo.')
 }
 if(!p&&!/%|\bporcentaje\b/.test(t))return null
 if(/\b(?:impuesto\w*|iva|interes\w*|credito|cuota\w*|adquir\w*|comision\w*|poblacion|alelo\w*|genetic\w*|probabilidad\w*|eficiencia|fotones|densidad|carga|masa|moles|molar|grados|kg|cm|m|votos|errores|ensayo\w*|experimento\w*|eficacia|hipotesis|distancia|puntaje|estadistica|puntos porcentuales|rendimiento|propina|cargo|envio)\b/.test(t))return null
 const ordinaria=actual(p,'cantidad')
 const precio=actual(p,'precio')
 const ns=numeros(t)
 if(!ns.every(tasaValida))return null
 const tasas=[...t.matchAll(/(\d+(?:[.,]\d+)?)%/g)]
 if(tasas.length>1)return null
 const tasa=tasas[0]?.[1],m=t.match(moneda)?.[0]||''
 const bajo=rebaja.test(t),sube=aumento.test(t)
 if(bajo&&sube)return null
 if(tasa&&(bajo||sube)&&ns.length===2&&(m||dinero.test(t))){
  const monto=numeros(t.replace(tasas[0][0],''))[0]
  if(!monto||/\b(?:despues de|antes de|ya con|precio final de|queda en|precio rebajado|cuanto costaba|costaba antes|precio original si)\b/.test(t))return null
  const estado={tipo:'precio',base:monto,u:m,cambios:[{valor:tasa,baja:bajo}]}
  const r=resolver(s)??adicional(s)
  if(r?.tema==='porcentaje'&&r?.respuesta)return recordar(estado,r)
  if(!/\b(?:cuesta[n]?|costaba[n]?|vale[n]?|precio es|precio de|precio inicial|tiene[n]? un precio)\b/.test(t)||/\b(?:doble|mitad|luego|despues|dos|tres|cada|unidades|compr\w*)\b/.test(t))return null
  return importe(estado,/\bahorr\w*\b/.test(t)?'ahorro':'final')
 }
 if(precio&&ns.length<=1&&(!m||m===precio.u||!precio.u)){
  if(!ns.length&&tasaValida(precio.pendiente)&&/^(?:(?:es|un|una|seria|el|la) )*(?:descuento|rebaja|aumento)$/.test(t)){
   return importe({tipo:'precio',base:precio.base,u:precio.u,cambios:[{valor:precio.pendiente,baja:bajo}]},'final')
  }
  const ahorro=/\b(?:ahorr\w*|me descuentan|me rebajan)\b/.test(t)
  const neto=/\b(?:porcentaje|tasa|equivalente|efectivo|efectiva|cambio relativo)\b/.test(t)
  const pide=ahorro?'ahorro':neto?'tasa':'final'
  if(!ns.length&&(ahorro||neto||/\b(?:pago|pagare|precio final|importe final|cuesta ahora|precio total)\b/.test(t))&&/^(?:y|ahora|cuanto|que|cual|dime|calcula|el )/.test(t))return importe(precio,pide)
  if(tasa&&Array.isArray(precio.cambios)&&precio.cambios.length<=6){
   if(!precio.cambios.length&&!bajo&&!sube)return salida({...precio,pendiente:tasa},'porcentaje','Distinguir descuento y aumento.','¿Ese porcentaje es un descuento o un aumento?')
   if(!bajo&&!sube&&!dinero.test(t)&&!/\b(?:ultima|ultimo|reemplaz\w*|cambio)\b/.test(t)&&!/^(?:y |ahora |con |si |fuera |de |del |al |un |el |es |en lugar de |en cambio |otro |extra |luego )*\d+(?:[.,]\d+)?%(?: mas| extra| adicional| encima)?$/.test(t))return null
   const otro=masCambio.test(t)&&!/\b(?:ultimo|ultima|segundo|segunda)\b/.test(t)
   if(otro&&/\b(?:inicial|original|primera base)\b/.test(t)||!otro&&precio.cambios.length>1&&!/\b(?:ultimo|ultima|segundo|segunda)\b/.test(t))return salida(precio,'porcentaje','Identificar la base de la tasa.','¿Cambio el último porcentaje o aplico otro al importe que ya teníamos?')
   const cambios=otro?precio.cambios.slice():precio.cambios.slice(0,-1)
   const baja=bajo?true:sube?false:precio.cambios.at(-1)?.baja
   cambios.push({valor:tasa,baja})
   return importe({tipo:'precio',base:precio.base,u:precio.u,cambios},pide)
  }
  if(!tasa&&ns.length&&(m||/\b(?:cuesta|costaba|precio inicial|precio original|precio es|base de)\b/.test(t))&&!bajo&&!sube)return importe({...precio,base:ns[0],u:m||precio.u},pide)
 }
 if(m||bajo||sube||dinero.test(t))return null
 const cambio=t.replace(/^(?:y |ahora |si )+/,'')
 const directo=calcular39(t)??calcular39(cambio)
 if(directo?.estado==='verificada'&&['%','parte'].includes(directo.datos.op)&&directo.datos.coincide===undefined){
  const {op,a,b}=directo.datos
  if(!tasaValida(a)||!tasaValida(b))return null
  return conResultado(salida({tipo:'cantidad',op,a,b},'porcentaje',directo.prueba,cambio!==t?directo.respuesta:null),directo.datos.resultado,op==='parte'?'%':'',op==='parte'?'porcentaje':'cantidad')
 }
 const parte=t.match(new RegExp('^(?:de (?:un total de )?|que porcentaje (?:de|del) )('+digito+') (?:son|es|representa[n]?|hay|corresponde[n]? a) ('+digito+')(?: que porcentaje (?:es|son|representa[n]?))?$'))
 const razon=t.match(new RegExp('^(?:que (?:porcentaje|%) (?:del total )?(?:es|son|representa[n]?|supone[n]?)? *|y (?:si |con |para )?(?:son |es )?)('+digito+') (?:de|sobre|entre) (?:un total de )?('+digito+')$'))
 let op,a,b
 if(parte&&/porcentaje/.test(t)||razon&&(/porcentaje|%/.test(t)||ordinaria?.op==='parte')){
  op='parte';a=parte?.[2]||razon[1];b=parte?.[1]||razon[2]
 }else if(ordinaria&&['parte','%'].includes(ordinaria.op)&&ns.length===1){
  const simple=quitar(t)
  if(tasa&&ordinaria.op==='%'&&/^(?:(?:con|de|para|un|fuera|es|el) )*\d+(?:[.,]\d+)?%$/.test(simple)
    ||!tasa&&ordinaria.op==='parte'&&/^(?:son|es|fueran|la parte es|parte es) \d+(?:[.,]\d+)?$/.test(simple)){
   op=ordinaria.op;a=ns[0];b=ordinaria.b
  }else if(/^(?:de|sobre|para|total de|total es|base de|base es|con base|con una base de|con un total de) \d+(?:[.,]\d+)?$/.test(simple)){
   op=ordinaria.op;a=ordinaria.a;b=ns[0]
  }
 }
 if(!op||!tasaValida(a)||!tasaValida(b))return null
 const r=calcular39(op==='parte'?'¿Qué porcentaje es '+a+' de '+b+'?':a+'% de '+b)
 if(!r)return null
 return conResultado(salida({tipo:'cantidad',a,b,op},'porcentaje',op==='parte'?'Dividir la parte entre el total.':'Multiplicar la base por la tasa.',r.respuesta),r.datos?.resultado,op==='parte'?'%':'',op==='parte'?'porcentaje':'cantidad')
}

// Para una igualdad con un lado numérico se puede cambiar únicamente
// ese dato y volver a resolver, o comprobar el valor de la incógnita.
function ecuacion(s,p){
 const t=quitar(s)
 if(p&&typeof p.x==='string'&&/^[a-z]$/.test(p.x)&&typeof p.expr==='string'&&
  p.expr.length<240&&/^[a-z0-9 +*./^(),-]+$/.test(p.expr)&&typeof p.meta==='string'&&real.test(p.meta)){
  const evaluar=t.match(new RegExp('^(?:pruebo |prueba |verifica |sustituye |comprueba |con )?'+p.x+' *(?:=|vale|es|por) *('+digito+')$'))
  if(evaluar){
   const f=p.x==='f'?'g':'f'
   const r=resolver('Sea '+f+'('+p.x+') = '+p.expr+', calcula '+f+'('+evaluar[1]+')')
   if(!Number.isFinite(r?.valor))return null
   const coincide=r.valor===decimal(p.meta)
   const prueba=coincide?'Coincide con '+p.meta+' a la precisión del cálculo.':'El valor buscado era '+p.meta+'. Esa sustitución no satisface la igualdad.'
   return salida(p,'ecuación','Sustituir el candidato y comparar los dos lados.',r.respuesta+' '+prueba)
  }
  const cambio=t.match(new RegExp('^(?:en vez de ('+digito+') )?(?:ahora |el )?(?:resultado |otro lado |lado derecho |lado izquierdo |segundo miembro |total )?(?:en vez de ('+digito+') )?(?:da|queda en|vale|es|fuera|debe dar|tiene que dar|pasa a|cambia a|es igual a|=) *('+digito+')(?: en vez de ('+digito+'))?$'))
  if(cambio){
   const anterior=cambio[1]||cambio[2]||cambio[4]
   if(anterior&&decimal(anterior)!==decimal(p.meta)||/\blado derecho|segundo miembro\b/.test(t)&&p.izq||/\blado izquierdo\b/.test(t)&&!p.izq){
    return salida(p,'ecuación','Verificar qué término cambia.','El lado numérico que conservo vale '+p.meta+'. ¿Quieres modificar ese lado o la expresión '+p.expr+'?')
   }
   const meta=cambio[3],expr=p.izq?meta+' = '+p.expr:p.expr+' = '+meta
   return enlazar({...p,meta},resolver('resuelve '+expr),'La ecuación queda '+expr+'. ')
  }
 }
 if(!s.includes('=')||s.includes('→')||(s.match(/=/g)||[]).length!==1)return null
 const r=resolver(s)
 if(!r?.respuesta||!['ecuación lineal','ecuación cuadrática'].includes(r.tema))return null
 const lados=r.datos[0].replace(/−/g,'-').split('=').map(x=>x.trim())
 if(lados.length!==2)return null
 const izq=real.test(lados[0])
 const meta=lados[izq?0:1],expr=lados[izq?1:0]
 const vars=[...new Set(expr.match(/[a-z]/g))]
 if(!real.test(meta)||vars.length!==1||!expr||expr.length>=240||!/^[a-z0-9 +*./^(),-]+$/.test(expr))return null
 return recordar({tipo:'igualdad',x:vars[0],expr,meta,izq},r)
}

// Una posición puede ser una fila, un nivel o una ronda. Se identifica
// primero qué se ordena y qué se cuenta. Sólo se aplica una progresión si
// hay un cambio repetido, con magnitud y sentido, entre vecinos del orden.
const ejes='fila|hilera|columna|nivel|piso|escalon|peldaño|repisa|estante|bandeja|tramo|vuelta|ronda|jornada|semana|dia|mes|año|etapa|pagina|seccion|bloque|grupo|caja|paquete|paño|tarro|salon|sala|aula|lote|canasta|banco|turno|prueba|capa|maceta'
const ejeCorrecto=new RegExp('^(?:'+ejes+')$')
const unidadValida=x=>typeof x==='string'&&/^[a-zñ]{1,28}$/.test(x)&&
 !/^(?:mas|menos|si|en|de|con|por|pero|la|una?|el|al|es|lo|esa|que|cuantos?|cuantas?|cual|cuando|como|y|ahora|cada|desde|hay|habia|para|son|a|quiero|del|se|le|siguiente|entonces|mientras|luego|despues|aqui|esto|realmente|mismo|misma)$/.test(x)
const posicionInicial=new RegExp('\\bprimer(?:a|o)?(?: (?:'+ejes+'))?(?: (?:del|de la|de este|de esta|de un|de una) [a-zñ]+)?(?: (?:hay|tiene|tenia|tengo|tuve|hubo|puse|pongo|ahorro|leo|reuno|hago|hice|recibo|recibi|use|uso|cuenta con|se colocan|coloco|habia|consta de|vale|son|era|eran|es|de|lleva|contiene|empiezo|comienzo|empieza|arranca|parto|con|ahora|van|pagan|dan|caben|vende|vendio|agrego|guardo|gano|produce|producen|cuestan|alberga|recorro|recorri|se ponen|entran|entreno|toca|tocan|trae|asigno|corro|corri|armo|arme|pinto|dibujo|obtuve|tuvo|recoge|dejo)){1,4} (\\d{1,7})(?: ([a-zñ]+))?\\b')
const arranqueInverso=new RegExp('\\b(\\d{1,7}) ([a-zñ]+) (?:en|para) (?:la|el) primer(?:a|o)?(?: (?:'+ejes+'))?\\b')
const cambioUnidades=/\b(\d{1,7}) (?:([a-zñ]+) )?(mas|menos)(?: que (?:la |el )?(?:anterior|previa|previo))?\b/
const cambioDirecto=/\b(agrego|añado|sumo|aumenta|crece|sube|se agregan|se añaden|se suman|se incorporan|pierde|disminuye|quito|baja|resto|se quitan|se restan) (?:en )?(\d{1,7})(?: ([a-zñ]+))?\b/
const factorRelato=/\b(?:el )?(doble|duplica|triple|triplica|cuadruple|cuadruplica)\b/
function posicionReal(s,eje){
 const etiqueta=new RegExp('\\b'+eje+' (?:n(?:umero|ro) |n[º°] ?)?(\\d+|[a-z]+)\\b','g')
 for(const m of s.matchAll(etiqueta)){
  if(/^(?:un|una|la|el)$/.test(m[1]))continue
  const k=cifra(m[1])
  if(k!==null)return k
 }
 const directos=s.match(/\b(?:primer[oa]?(?:s)?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|noven[oa]|decim[oa]|undecim[oa]|duodecim[oa]|decimo(?:tercer|cuart|quint|sext|septim|octav|noven)[oa]|vigesim[oa])\b/g)
 if(directos&&ordinal(directos.at(-1))>0)return ordinal(directos.at(-1))
 const corto=quitar(s).match(/^(?:en |para )?(?:la |el )?(\d{1,7})(?:[oaºª°]|[rdtmvn][oa]|er)?$/)
 return corto?+corto[1]:objetivo(s,1).indice
}
function repeticion(s,p){
 if(!p&&!/\b(?:cada|anterior|por|siguiente|sucesiv\w*)\b/.test(s))return null
 if(/\b(?:probabilidad|mezcla|experimento|ecuacion|carrera|competencia|pasajer\w*|hora exacta|descuent\w*|interes|cuento|traduce|verbo|lugar de|distancia entre|velocidad|densidad|edad|mas que la primera|menos que la primera|mas que el primero|menos que el primero)\b|[%/]|[+-]\d|\d[.,]\d/.test(s))return null
 if(p&&(typeof p.eje!=='string'||!ejeCorrecto.test(p.eje)||!unidadValida(p.unidad)||!admisible(p.serie)))return null
 const t=limpio(s).replace(/\bcada (?:nuev[oa]|siguiente) /g,'cada ').replace(/\b(?:[a-z]+ y [a-z]+|[a-z]+)\b/g,m=>{
  const n=cantidad56(m)
  return n!==null&&!/^(?:un|una)$/.test(m)?String(n):m.replace(/[a-z]+/g,w=>/^(?:un|una)$/.test(w)?w:String(cantidad56(w)??w))
 })
 const eje=t.match(new RegExp('\\b(?:cada|por cada|primer[oa]?|siguiente) ('+ejes+')\\b'))?.[1]||
  t.match(new RegExp('\\b('+ejes+') (?:siguiente|sucesiv[oa]|anterior)\\b'))?.[1]||p?.eje
 if(!eje||!p&&!new RegExp('\\b(?:cada '+eje+'|'+eje+' siguiente|siguiente '+eje+'|que (?:la|el) anterior|por '+eje+')\\b').test(t))return null
 if(p&&p.eje!==eje)p=null
 const a=t.match(posicionInicial)||t.match(arranqueInverso)
 const b=t.match(cambioUnidades),multiplica=t.match(factorRelato)
 const variacion=b||multiplica?null:t.match(cambioDirecto)
 if(multiplica&&b||!p&&(!a||!b&&!variacion&&!multiplica))return null
 if(a&&b&&b.index>=a.index&&b.index<a.index+a[0].length)return null
 if(!p&&b&&!/que (?:la |el )?(?:anterior|previo|previa)|siguiente|cada|por/.test(t))return null
 const objetos=[a?.[2],b?.[2],variacion?.[3]].filter(unidadValida)
 const unidad=objetos[0]||p?.unidad
 if(!unidadValida(unidad))return null
 const nombre=sustantivo56(unidad)
 if(!nombre||objetos.some(w=>sustantivo56(w)?.lema!==nombre.lema))return null
 if(p&&sustantivo56(p.unidad)?.lema!==nombre.lema){
  if(!a||!b&&!variacion&&!multiplica)return null
  p=null
 }
 const pedida=t.match(/\bcuant[ao]s? ([a-zñ]+)\b/)?.[1]
 if(pedida&&unidadValida(pedida)&&!/^(?:tiene|tienen|caben|habra|habria|tendra|tendria|corresponden|toca|tocan|reuno|obtengo|recibo|debo|cuesta|mide|tendre|serian|suman|recibire|hay|seran|tiene|lleva|deberia|producira|van|quedan|quedaran|necesito|ahorro|pongo|gano)$/.test(pedida)&&sustantivo56(pedida)?.lema!==nombre.lema)return null
 const pregunta=t.match(/\b(?:cuant[ao]s?|calcula|dime|que cantidad|quiero saber|cual es)\b.*$/)?.[0]||
  t.replace(a?.[0]??'','').replace((b||variacion||multiplica)?.[0]??'','').trim()
 const meta=objetivo(pregunta,p?.serie.pos??1)
 const total=/\b(?:total|suman|suma|en conjunto|acumulad\w*)\b/.test(pregunta)
 const pos=total||meta.op?meta.indice??posicionReal(pregunta,eje):posicionReal(pregunta,eje)
 if(p&&!a&&!b&&!variacion&&!multiplica){
  if(/\b(?:de otro|de otra|otro edificio|otro lugar|distint[oa]|precio|edificio nuevo|nuevo juego|otro juego|otro teatro|paga\w*|cuesta\w*|color|quien|donde)\b/.test(t))return null
  if(!new RegExp('\\b(?:'+eje+'|'+unidad+'|primeros|primeras|siguiente|suma|promedio)\\b').test(t)&&
    !/^(?:y |entonces |ahora |para |en |el |la |cuantos |cuantas |hay |son |tiene )*(?:[a-z]+|\d+)$/.test(t))return null
  const otros=[...t.matchAll(new RegExp('\\b('+ejes+')\\b','g'))].some(m=>m[1]!==eje&&sustantivo56(m[1])?.lema!==nombre.lema)
  if(otros||!pos||numeros(pregunta).length>1)return null
 }
 if(p&&!a&&variacion&&!/\b(?:cada|paso|por)\b/.test(t))return null
 if(p&&!a&&b&&!/\b(?:cada|siguiente|por|anterior|mas por|menos por)\b/.test(t))return null
 const previo=p&&regla(p.serie.xs,p.serie.declarada)
 if(p&&(!previo||previo.familia==='inducida'||previo.v&&previo.v!==1n))return null
 if(!a&&!previo)return null
 const base=a?BigInt(a[1]):previo.a/escala
 const d=b?BigInt(b[1])*(b[3]==='menos'?-1n:1n):variacion?BigInt(variacion[2])*(/^(?:pierde|disminuye|quito|baja|resto|se quitan|se restan)$/.test(variacion[1])?-1n:1n):null
 const factor=multiplica?BigInt(multiplica[1].startsWith('tri')?3:multiplica[1].startsWith('cua')?4:2):null
 const geom=factor!==null||d===null&&previo?.familia==='geometrica'
 if(base===undefined||geom&&!base)return null
 const siguiente=geom?base*(factor??previo.u):base+(d??previo.d/escala)
 const declarada=geom?'geometrica':'aritmetica',xs=[String(base),String(siguiente)]
 const serie={tipo:'secuencia',xs,pos:p?.serie.pos??1,declarada}
 const l=regla(xs,declarada)
 if(!l)return null
 const indice=pos??(p?serie.pos:null)
 const orden=indice===null?'':(total?'suma de los primeros ':meta.op==='media'?'media de los primeros ':'posicion ')+indice
 const z=consultar(serie,l,orden)
 if(!z)return null
 const e=sustantivo56(eje)?.singular||eje
 const dato=z.resultado?.valor
 const plural=nombre.plural
 const estado={tipo:'repeticion',serie:z.estado,unidad,eje}
 const detalle='Tomo '+e+' como posición y cuento '+plural+'. El inicio es '+base+'. '+explicar(l)
 if(dato===undefined)return salida(estado,z.tema,detalle,z.texto)
 const abandono=!geom&&siguiente<base&&base+BigInt(indice-1)*(siguiente-base)<0n
 if(abandono)return salida(p,z.tema,detalle,'Ese ritmo daría una cantidad negativa de '+plural+' antes de terminar. ¿Dónde se detiene la disminución?')
 const salidaUnidad=dato===1?nombre.singular:plural
 const contexto=total?'Hasta la posición '+indice+' hay en total ':meta.op==='media'?'En las primeras '+indice+' posiciones hay en promedio ':
  'En '+(/^(?:fila|hilera|columna|repisa|bandeja|vuelta|ronda|jornada|semana|etapa|pagina|seccion|caja|canasta|sala|prueba|capa|maceta)$/.test(eje)?'la ':'el ')+e+' '+indice+' hay '
 const texto=contexto+mostrar(dato)+' '+salidaUnidad+'. '+z.texto.replace(/^[^.]+\. /,'')
 return conResultado(salida(estado,z.tema,detalle,texto),dato,salidaUnidad,'cantidad')
}

function pedirInicio(familia,d,t){
 const meta=objetivo(t,1),pendiente=Number.isSafeInteger(meta.indice)&&meta.indice>0?meta:null
 const geom=familia==='geometrica'
 const tema=geom?'sucesión geométrica':'sucesión aritmética'
 const pista=(geom?'La razón es ':'La diferencia es ')+coma(d)+'. '
 return salida({tipo:'sinInicio',d,familia,pendiente},tema,pista+'Falta un valor de referencia.',pista+'¿Cuál es el primer término?')
}
function recuperarInicio(s,p){
 if(!p||typeof p.d!=='string'||!real.test(p.d)||!['aritmetica','geometrica'].includes(p.familia)||apartar.test(s))return null
 const t=limpio(s)
 const ini=t.match(inicio)||t.match(new RegExp('^(?:es |vale |era )?('+digito+')$'))
 if(!ini){
  if(/\b(?:termino|lugar|posicion|indice)\b/.test(t)&&!nombreSerie.test(t))return pedirInicio(p.familia,p.d,t)
  return null
 }
 if(paso.test(t)||nombreSerie.test(t))return null
 const objetivo=reanudar({...p,pos:1},t.replace(ini[0],'').trim())
 return serie('sucesion '+p.familia+' inicio '+ini[1]+(p.familia==='aritmetica'?' diferencia ':' factor ')+p.d+' '+objetivo,null,false)
}
