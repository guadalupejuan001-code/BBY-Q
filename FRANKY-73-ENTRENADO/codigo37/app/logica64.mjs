// Comprobaciones locales sobre las premisas de un relato. Cada derivación
// conserva tanto el enunciado como la evidencia que se usó para responder.
import {normal59 as n} from './indice59.mjs'
import {cantidad56 as numero} from './numero56.mjs'
import {interpretarRegla62,lema62 as lema,propiedad62 as propiedad,dudoso62,opuesta62,color62} from './regla62.mjs'

const inicial=s=>s.replace(/^\p{L}/u,l=>l.toUpperCase())
const contiene=(s,x)=>!!x&&(' '+s+' ').includes(' '+x+' ')
const separar=s=>s.trim().split(/\s+/)
const correccion=/^(?:(?:pero|ahora|no) )?(?:corrijo|correccion|me equivoque|me confundi|en realidad|rectifico|quise decir|perdon) /
const consultan=/\b(?:comprobo|comprobado|comprobar|desmentir|desmiente|es seguro|contradecir|regla|afirmacion|asegurar|conclu\w*|contraejemplo\w*|excepcion|refut\w*|contradi\w*|invalida\w*|ciert[oa]|fals[oa]|demostr\w*|demuestr\w*|prueba|cumple|equivoca\w*|tiene razon|correct[oa]|se sostiene|echa\w* abajo|echo abajo|tumba\w*|generalizar|basta|alcanza|podemos decir|puedo decir|a fuerzas|necesariamente|se sigue|dedu\w*|inferir|entonces que|que implica)\b/
const declarante=/^(?:(?:en (?:la |el |mi |esta |este |una? )?\p{L}+ |(?:dice|asegura|afirma) (?:el |la )?\p{L}+ que |segun (?:la |el )?\p{L}+ |(?:\p{L}+ |la regla )?(?:dijo|dice|asegura|afirma|cree|piensa|dicen|aseguran|afirman|sostiene|sostengo|digo|afirmo) que |la regla es que ))+/u
function resultado(r,operacion,texto,prueba,estado='comprobado'){
 return {texto,operacion,datos:[r.cita,...r.fuentes].join(' · '),prueba,estado}
}
function falta(r,detalle){
 return resultado(r,'Localizar el dato que falta',detalle,detalle,'pendiente')
}
function empezar(tipo,cita,campos){
 return {tipo,cita,fuentes:[],...campos}
}
function guardar(r,s){
 r.fuentes.push(s)
 if(r.fuentes.length>10)r.fuentes.shift()
}
const modo={ 'menos de':'<','por debajo de':'<','mas de':'>','por encima de':'>','como maximo':'≤','a lo sumo':'≤','hasta':'≤','al menos':'≥','como minimo':'≥','por lo menos':'≥','no mas de':'≤','no menos de':'≥' }
function relacion(x,op,y){return op==='<'?x<y:op==='>'?x>y:op==='≤'?x<=y:x>=y}

// Una fila solo determina las posiciones unidas por relaciones explícitas.
// Buscar un camino en ambos sentidos permite detectar ciclos incompatibles.
function precedencia(s){
 const datos=[]
 for(const parte of s.split(/\s+y\s+|,\s*/iu)){
  const m=parte.match(/^(\p{L}+) (?:(?:va|esta|está|queda|se ubica|se encuentra) )?(antes|despu[eé]s|delante|detr[aá]s) de (\p{L}+)$/iu)
  if(!m)return null
  datos.push(/^(antes|delante)$/.test(n(m[2]))?[m[1],m[3]]:[m[3],m[1]])
 }
 return empezar('orden',s,{pares:datos})
}
function ordenar(r,q){
 const inverso=/\b(?:ultimo|atras|detras|final|despues)\b/.test(q)
 if(!/\b(?:primero|antes|delante|principio|inicio|ultimo|atras|detras|final|despues)\b/.test(q))return null
 const nombres=new Map(r.pares.flat().map(x=>[n(x),x]))
 const consulta=[...nombres.keys()].filter(x=>contiene(q,x))
 if(consulta.length!==2)return null
 function camino(origen,fin){
  const vistos=new Set(),cola=[[origen]]
  while(cola.length){
   const ruta=cola.shift(),u=ruta.at(-1)
   if(u===fin)return ruta
   if(vistos.has(u))continue
   vistos.add(u)
   for(const [a,b] of r.pares)if(n(a)===u)cola.push([...ruta,n(b)])
  }
 }
 const [a,b]=consulta,uno=camino(a,b),otro=camino(b,a)
 if(!!uno===!!otro)return falta(r,uno?'Las posiciones se contradicen. Necesito corregir el orden.':'Falta una relación para decidir cuál va primero.')
 const ruta=(uno||otro).map(x=>nombres.get(x)),prueba='De principio a fin, el orden relativo es '+ruta.join(' → ')+'.'
 return resultado(r,'Encadenar posiciones',ruta.at(inverso?-1:0)+' va más cerca del '+(inverso?'final':'principio')+'. '+prueba,prueba,'deducido')
}

const ordinales=['primer','segundo','tercer','cuarto','quinto','sexto','séptimo','octavo','noveno','décimo']
function posiciones(t){
 const encontrados=[]
 for(const [i,x] of ordinales.entries()){
  const raiz=n(x).replace(/o$/,'')
  if([raiz,raiz+'o',raiz+'a'].some(k=>contiene(t,k)))encontrados.push(i+1)
 }
 return encontrados
}
function eliminar(r,t,corr){
 const pos=posiciones(t)
 if(!pos.length||!contiene(t,r.rasgo)||!/(?:^| )(?:ningun[oa]?|no tiene|sin |no hay)\b/.test(t))return false
 if(pos.some(k=>k>r.total))return false
 if(pos.length>1&&!/\b(?:ningun[oa]?|amb[oa]s sin|tod[oa]s sin)\b/.test(t))return false
 if(corr)r.excluidos.clear()
 for(const k of pos)r.excluidos.add(k)
 return true
}
function restante(r,q){
 if(!/\b(?:cual|donde|queda|que lugar|en que)\b/.test(q)||!contiene(q,r.rasgo))return null
 const libres=Array.from({length:r.total},(_,i)=>i+1).filter(x=>!r.excluidos.has(x))
 if(!libres.length)return falta(r,'No queda ningún lugar posible. Revisa la pista o las exclusiones.')
 if(libres.length!==1)return falta(r,'Todavía hay '+libres.length+' lugares posibles. Necesito descartar más opciones.')
 const k=libres[0],palabra=lema(r.grupo),fem=palabra.endsWith('a')
 const ordinal=fem?ordinales[k-1].replace(/o$/,'')+'a':ordinales[k-1]
 const etiqueta=r.cita.match(/(?:de los|de las) [\p{L}\d]+ ([\p{L}]+)/iu)?.[1]
 const sustantivo=etiqueta?.endsWith('ones')?palabra.replace(/on$/,'ón'):palabra
 const prueba='La pista garantiza al menos un caso. De '+r.total+' lugares, quedaron descartados '+[...r.excluidos].sort((a,b)=>a-b).join(', ')+'. Solo queda la posición '+k+'.'
 return resultado(r,'Descartar candidatos','Si la pista es cierta, «'+r.rasgo+'» está en '+(fem?'la ':'el ')+ordinal+' '+sustantivo+'. '+prueba,prueba,'deducido')
}

function paresNombrados(r,t,corr){
 let previo=r.ultimoRasgo||null,cambio=false
 for(const parte of t.split(/ y | pero /)){
  const m=parte.match(/^(?:el|la) (?:\p{L}+ )?de (\p{L}+) (.+)$/u)
  if(!m||!r.nombres.includes(m[1]))continue
  const v=m[2].replace(/^tambien /,'')
  let dato=v==='tambien'?previo:v==='tampoco'&&previo?.neg?previo:null
  const x=v.match(/^(no )?(trae|tiene|lleva|es|esta) (.+)$/)
  if(x)dato={neg:!!x[1],valor:propiedad(x[3]),verbo:x[2]}
  if(!dato)continue
  const viejo=r.observados.get(m[1])
  if(viejo&&!corr&&viejo.neg!==dato.neg)r.observados.delete(m[1])
  else r.observados.set(m[1],dato)
  previo=r.ultimoRasgo=dato
  cambio=true
 }
 return cambio
}
function cotejarNombres(r,q){
 const z=q.match(/\b(todos|todas|ninguno|ninguna) (?:los \p{L}+ |las \p{L}+ )?(traen|tienen|llevan|son|estan|trae|tiene|lleva|es|esta) (.+)$/u)
 if(!z)return null
 const neg=z[1].startsWith('ning'),verbo=z[2]==='son'?'es':z[2].replace(/n$/,'')
 const casos=r.nombres.filter(x=>r.observados.get(x)?.valor===propiedad(z[3])&&r.observados.get(x).verbo===verbo)
 const contrario=casos.find(x=>r.observados.get(x).neg!==neg)
 const prueba='Solo hay '+r.total+' '+r.grupo+'. Se comprobó «'+z[3]+'» en '+casos.length+' de '+r.total+' casos.'
 if(contrario)return resultado(r,'Revisar el conjunto enumerado','No. El caso de '+inicial(contrario)+' contradice la afirmación. '+prueba,prueba)
 if(casos.length<r.total)return falta(r,prueba+' Faltan observaciones.')
 return resultado(r,'Revisar el conjunto enumerado','Sí, para ese grupo. '+r.fuentes.join('. ')+'. '+prueba,prueba)
}

function aritmetica(t,cita){
 const tipo=t.match(/^(?:todos los|cada|todo) (?:numeros? )?multiplos? de (.+?) (?:son|es) (?:numeros? )?(pares|impares|par|impar)$/)
 if(tipo&&numero(tipo[1])>0)return empezar('divisor',cita,{base:numero(tipo[1]),divisor:2,paridad:true,niega:tipo[2].startsWith('impar')})
 let m=t.match(/^(tod[oa]s?(?: l[oa]s)?|cada|ningun[ao]?) (?:numeros? )?(pares?|impares?|par|impar|multiplos? de [\p{L}\d]+) (?:son|es) (?:tambien )?(?:multiplos? de|divisibles? (?:por|entre)) (.+)$/u)
 if(m){
  const divisor=numero(m[3]),base=m[2].includes(' ')?numero(m[2].split(' ').at(-1)):2
  if(divisor>0&&base>0)return empezar('divisor',cita,{divisor,base,impar:m[2].startsWith('impar'),condicion:m[2],niega:m[1].startsWith('ningun')})
 }
 m=t.match(/^(ningun[ao]?|tod[oa]s?(?: l[oa]s)?|cada) (\p{L}+)(?: (\p{L}+))? (?:terminan?|acaban?|finalizan?) (?:en|con) (?:el )?(?:digito )?([\p{L}\d]+)$/u)
 if(m&&numero(m[4])!==null&&numero(m[4])<10)return empezar('cifra',cita,{clase:lema(m[2]),condicion:lema(m[3]||''),digito:numero(m[4]),niega:m[1].startsWith('ningun')})
 m=t.match(/^(?:tod[oa]s?(?: l[oa]s)?|cada) (\p{L}+)(?: (\p{L}+))? (?:cuesta|cuestan|vale|valen|pesa|pesan|mide|miden|tiene|tienen) (.+?) ([\p{L}\d ]+) (\p{L}+)$/u)
 if(m){
  const limite=t.match(/ (menos de|mas de|no mas de|no menos de|por debajo de|por encima de|como maximo|a lo sumo|al menos|como minimo|por lo menos|hasta) (.+) (\p{L}+)$/u)
  if(!limite||numero(limite[2])===null)return null
  const verbo=t.match(/ (cuestan?|valen?|pesan?|miden?|tienen?) /)[1]
  return empezar('limite',cita,{clase:lema(m[1]),condicion:lema(m[2]||''),op:modo[limite[1]],limite:numero(limite[2]),unidad:limite[3],verbo})
 }
 return null
}
function calcular(r,t,s){
 if(r.tipo==='divisor'){
  const x=t.replace(/^(?:(?:yo )?(?:tengo|tenemos|elijo|propongo|prueba|elige|uso|mira|hay|entre|compara)|los numeros|mis opciones son) /,'').replace(/\b(?:el|los) /g,'').split(/ y | o | /)
  if(!x.length||x.length>10||x.some(y=>numero(y)===null)||/\d[.,]\d|[-−]/.test(s))return false
  r.valores=x.map(numero)
  return true
 }
 if(r.tipo==='cifra'){
  const m=t.match(/(?:^| )(\p{L}+) (?:numero |con el numero )?(\d+)\b/u)
  if(!m||lema(m[1])!==r.clase||/\d[.,]\d/.test(s))return false
  const premio=/^(?:premiad[oa]|ganadora?)$/.test(r.condicion)
  const positivo=premio?/\b(?:gan[oó](?: (?:un |el )?premio)?|recibio (?:un |el )?premio|fue premiad[oa]|ganadora?|premiad[oa])\b/.test(t):contiene(t,r.condicion)
  const negado=/\b(?:no (?:fue |era |es |gano|recibio)|sin premio|perdio)/.test(t)
  r.ident=m[2]
  r.miembro=!r.condicion?true:negado?false:positivo?true:null
  return true
 }
 if(r.tipo==='limite'){
  const m=t.match(/ (?:me )?(cuesta|costo|vale|valio|pesa|peso|mide|midio|tiene|tenia|tendra) (?:exactamente |justo |solo )?([\p{L}\d ]+) (\p{L}+)$/u)
  if(!m)return false
  const inicio=t.slice(0,m.index)
  const pronombre=separar(inicio).map((v,i,a)=>/^(?:uno|una|ese|esa|este|esta)$/.test(v)&&(!a[i+1]||[r.condicion,'ahi','alli','y'].includes(a[i+1]))).some(Boolean)
  if(!contiene(inicio,r.clase)&&!pronombre)return false
  const familia=v=>/^c(?:ue|o)st|^val/.test(v)?'precio':v[0]
  const condicion=!r.condicion||contiene(inicio,r.condicion)
  r.valor=numero(m[2])
  r.unidadCaso=m[3]
  r.valido=condicion&&familia(m[1])===familia(r.verbo)&&!/(?:^| )(?:no|otra|otro|fuera) /.test(t)&&!/\d[.,]\d|[-−]/.test(s)
  return true
 }
 return false
}
function dictamenNumerico(r){
 const juicio=(refuta,explicacion)=>resultado(r,'Comparar la observación con la condición', (refuta?'Sí, hay un contraejemplo. ':'No hay un contraejemplo en estos datos. ')+explicacion,explicacion)
 if(r.tipo==='divisor'&&r.valores){
  const aplica=v=>r.impar?v%2===1:v%r.base===0
  const malos=r.valores.filter(v=>aplica(v)&&(v%r.divisor===0)===r.niega)
  const informacion=(malos.length?malos:r.valores).map(v=>{
   if(r.paridad)return 'El '+v+(aplica(v)?' es ':' no es ')+'múltiplo de '+r.base+' (resto '+v%r.base+'). Es '+(v%2?'impar':'par')+'.'
   const sujeto=r.base===2?(r.impar?'impar':'par'):'múltiplo de '+r.base
   return 'El '+v+(aplica(v)?' es ':' no es ')+sujeto+(aplica(v)?(v%r.divisor?' y no es':' y es')+' múltiplo de '+r.divisor+'. Al dividir '+v+' entre '+r.divisor+' queda un resto de '+v%r.divisor+'.':'.')
  }).join(' ')
  return juicio(malos.length>0,informacion)
 }
 if(r.tipo==='cifra'&&r.ident){
  if(r.miembro===null)return falta(r,'Sé cómo termina '+r.ident+', pero falta confirmar la condición «'+r.condicion+'».')
  if(!r.miembro)return juicio(false,'El '+r.ident+' no pertenece al grupo «'+r.clase+' '+r.condicion+'».')
  const ultimo=Number(r.ident.at(-1))
  return juicio((ultimo===r.digito)===r.niega,'«'+r.fuentes.at(-1)+'». El número '+r.ident+' termina en '+ultimo+'. '+(r.niega?'La regla excluye':'La regla exige')+' terminar en '+r.digito+'.')
 }
 if(r.tipo==='limite'&&r.valor!==undefined){
  if(!r.valido||r.valor===null||lema(r.unidad)!==lema(r.unidadCaso))return falta(r,'Falta confirmar el grupo y una medida exacta de la misma clase y unidad. No puedo comparar este caso con el límite.')
  const consta=relacion(r.valor,r.op,r.limite)
  const comparacion=r.valor+' '+r.op+' '+r.limite
  const lectura=r.valor===r.limite?'El valor observado coincide con el límite de '+r.limite+' '+r.unidad+'. '+(['<','>'].includes(r.op)?'La regla estricta excluye la igualdad.':'La igualdad está permitida.'):'El valor observado fue '+r.valor+' '+r.unidadCaso+' frente al límite de '+r.limite+' '+r.unidad+'.'
  return juicio(!consta,'La comparación '+comparacion+(consta?' se cumple. ':' es falsa. ')+lectura)
 }
 return null
}

// Comparar una muestra con un universo finito exige comprobar también
// el tamaño conocido y la polaridad de la afirmación.
function cantidadInicial(t){
 const palabras=separar(t)
 for(let i=Math.min(7,palabras.length);i>0;i--){
  const valor=numero(palabras.slice(0,i).join(' '))
  if(valor!==null)return [valor,palabras.slice(i).join(' ')]
 }
 return []
}
function universo(t,cita){
 const eliminacion=t.match(/^(?:algun[oa]|un[oa]|al menos un[oa]) de (?:los|las) ([\p{L}\d]+) (\p{L}+) (?:tiene|contiene|guarda|lleva) (?:una? )?(.+)$/u)
 if(eliminacion&&numero(eliminacion[1])>=2&&numero(eliminacion[1])<=10)
  return empezar('eliminar',cita,{total:numero(eliminacion[1]),grupo:eliminacion[2],rasgo:eliminacion[3],excluidos:new Set()})
 const propiedadGrupo=t.match(/^tod[oa]s l[oa]s (.+?) (?:son|tienen|llevan) (?:de )?([\p{L}\d ]+) (\p{L}+)$/u)
 if(propiedadGrupo&&numero(propiedadGrupo[2])!==null&&/ (?:de|del) /.test(propiedadGrupo[1]))
  return empezar('muestra',cita,{grupo:propiedadGrupo[1],rasgo:propiedadGrupo[2]+' '+propiedadGrupo[3]})
 const alguno=t.match(/^(?:por lo menos|al menos|como minimo) (?:un|una) (.+?) (tiene|lleva|trae|es|esta) (.+)$/)
 if(alguno)return empezar('muestra',cita,{grupo:alguno[1],rasgo:alguno[3],existencial:true})
 const m=t.match(/^(?:hay exactamente|hay solo|solo hay|son exactamente|(?:tod[ao]s )?l[ao]s) (.+)$/)
 if(!m)return null
 const [total,resto]=cantidadInicial(m[1])
 if(!total||total<1||!resto)return null
 const nombres=[...resto.matchAll(/(?:^| )(?:el|la) de (\p{L}+)/gu)].map(m=>m[1])
 if(nombres.length>1&&new Set(nombres).size===total)return empezar('enumeracion',cita,{total,grupo:resto.split(' ')[0],nombres:[...new Set(nombres)],observados:new Map()})
 const f=resto.match(/^(.+?) (no )?(?:son|estan|llevan|tienen|traen) (.+)$/)
 if(f)return empezar('muestra',cita,{total,grupo:f[1],rasgo:f[3],niega:!!f[2]})
 if(!/^(?:hay|solo hay|son exactamente) /.test(t))return null
 return empezar('muestra',cita,{total,grupo:resto.split(/ (?:un[ao]?|dos|tres) /)[0],abierto:true})
}
function muestrear(r,t){
 const faltan=t.match(/^(?:todavia |aun )?(?:quedan|faltan|restan) (.+)$/)
 if(faltan){
  const [faltanN]=cantidadInicial(faltan[1].replace(/^otr[oa]s? /,''))
  if(faltanN!==undefined){r.faltan=faltanN;return true}
 }
 if(/^(?:las|los) demas .*(?:sin revisar|sin probar)/.test(t)){r.resto=true;return true}
 const extraccion=t.match(/(?:^| )(?:saco|saque|sacamos|extrajo|extraje|extrajimos|retiro|retire|encontro|encontre) (.+)$/)
 if(extraccion&&r.rasgo&&!r.existencial){
  const [cantidad,detalle]=cantidadInicial(extraccion[1])
  if(cantidad&&lema(detalle.split(' ')[0])===lema(r.grupo.split(' ')[0])&&propiedad(detalle.split(' ').slice(1).join(' '))===propiedad(r.rasgo)&&!/(?:^| )(?:otra|otro|no) /.test(t)){
   r.k=cantidad;r.pasa=true;return true
  }
 }
 const m=t.match(/^(?:yo |nosotros )?(?:probe|probamos|revise|revisamos|mire|miramos|inspeccione|inspeccionamos|comprobe|comprobamos|examine|examinamos|observe|observamos|vi|vimos) (?:las |los )?(.+)$/)
 if(!m)return false
 const [k,detalle]=cantidadInicial(m[1])
 if(!k||!detalle)return false
 const sujeto=detalle.split(' ')[0]
 if(!/^(?:en|con|sobre|para|de|y|ningun[oa]?|tod[oa]s|si|no|era|eran|son|tienen|tenian|tenia|tiene|sin)$/.test(sujeto)&&lema(sujeto)!==lema(r.grupo.split(' ')[0]))return false
 const neg=/\b(?:ningun[oa]?|no|sin|ningun[ao]? de ell[oa]s)\b/.test(detalle)
 if(!r.abierto){
  const prop=propiedad(r.rasgo)
  const dato=propiedad(detalle.replace(/^.*?(?:eran?|son|es|tenia|tenian|tiene|tienen|lleva|llevaba|trae|traia|estan?|estaban?|sin) /,''))
  if(prop!==dato&&!opuesta62(prop,dato))return false
  r.pasa=neg===(!!r.niega!==opuesta62(prop,dato))
 }else{
  const observado=detalle.match(/^(?:en|con|sobre|para) (?:el |la |un |una )?(\p{L}+) y (ningun[oa]?|tod[ao]s|no tod[ao]s) (?:lo |la |los |las )?(\p{L}+)/u)
  if(!observado)return false
  r.objeto=observado[1];r.predicado=observado[3];r.negativo=observado[2].startsWith('ning')
  if(observado[2].startsWith('no '))return false
 }
 r.k=k
 return true
}
function cobertura(r,q){
 const {k,total}=r
 if(k===undefined)return null
 if(r.abierto){
  const raiz=r.predicado.replace(/(?:ieron|aron|io|o)$/,'')
  if(!contiene(q,r.objeto)||!q.split(' ').some(v=>v.startsWith(raiz)&&v!==r.objeto)||!contiene(q,r.grupo.split(' ')[0]))return null
  if(!/\b(?:ningun[oa]?|tod[oa]s)\b/.test(q))return null
 }
 const quedan=total!==undefined?total-k:r.faltan
 if(quedan<0||total&&r.faltan!==undefined&&quedan!==r.faltan||r.resto&&quedan===0)return falta(r,'Las cantidades indicadas son incompatibles. Necesito confirmar cuántos elementos distintos se revisaron.')
 const cubierto=quedan===0
 const calculo=(k===1?'Se revisó 1':'Se revisaron '+k)+(total?' de '+total:'')+' en el grupo «'+r.grupo+'». '+(quedan>0?(quedan===1?'Queda 1':'Quedan '+quedan)+' sin revisar. ':'')
 const responder=(s,estado='comprobado')=>resultado(r,'Comprobar el alcance de la muestra',s,(total?total+' − '+k+' = '+quedan+' sin revisar. ':'')+s,estado)
 if(r.abierto){
  if(!cubierto)return responder('No se puede extender el resultado a todo el grupo. '+calculo,'pendiente')
  const igual=r.negativo===/\bningun[oa]?\b/.test(q)
  return responder((igual?'Sí, limitado a ese conjunto. ':'No, el resultado observado es el contrario. ')+calculo+'Se probaron todos y el resultado fue «'+r.fuentes.at(-1)+'». No se extiende a otros grupos.')
 }
 if(r.existencial){
  if(r.pasa&&k)return responder('Hay un caso que cumple «'+r.rasgo+'». Basta uno para demostrar la existencia. '+calculo)
  if(!cubierto)return responder('No, eso no refuta la afirmación. '+calculo+'Otro elemento podría tener «'+r.rasgo+'».','pendiente')
  return responder('Sí, se refutó la afirmación de existencia. '+calculo+'Ninguno cumple el rasgo pedido.')
 }
 if(!r.pasa&&k)return responder('Hay un contraejemplo. '+calculo+'Se observó lo contrario de lo afirmado.')
 if(cubierto)return responder('Sí, para ese grupo concreto. '+calculo+'Todos cumplieron la propiedad.')
 return responder('No queda demostrado para todo el grupo. '+calculo+'Los casos favorables solo acreditan lo observado.','pendiente')
}

// Una implicación permite afirmar el consecuente o negar el antecedente.
// Normalizar tiempo y artículo no permite intercambiar sujeto ni predicado.
const variantes={
 avanza:'avanza avanzaste avanzo avanzas avanzar',retrocede:'retrocede retrocediste retrocedio retrocedes retroceder',suma:'suma sumas sumo sumar',da:'da dio daba dara dar',es:'es fue era seria sea ser',lleva:'lleva llevaba llevo llevar',tiene:'tiene tuvo tenia tener',usa:'usa uso usaba usar',gana:'gana ganas gano ganaba ganar',pasa:'pasa paso pasaba pasar',recibe:'recibe recibes recibio recibe recibir',entra:'entra entro entrar',vende:'vende vendio vender',trae:'trae trajo traer',abre:'abre abrio abrir',sale:'sale salio salir',funciona:'funciona funciono funcionar',obtiene:'obtiene obtuvo obtener',corre:'corre corrio correr',consigue:'consigue consiguio conseguir'
}
const verbos=new Map(Object.entries(variantes).flatMap(([v,t])=>t.split(' ').map(k=>[k,v])))
function literal(t){
 const m=t.match(/^(no )?(\p{L}+)(?: (.+))?$/u)
 if(!m)return null
 const verbo=verbos.get(m[2])||m[2]
 return {verbo,neg:!!m[1],objeto:(m[3]||'').replace(/^(?:una?|su) /,''),texto:t}
}
function condicional(s){
 const partes=s.split(',').map(n)
 if(partes.length<2||partes.length>3)return null
 const accion=partes.slice(0,-1).join(' ').match(/^si (?:te )?(sale|aparece|cae|sacas|obtienes|encuentras) (.+)$/)
 if(accion&&partes.length===2){
  const p=literal(accion[0].slice(3)),q=literal(partes[1])
  if(p&&q&&!/ (?:o|y|excepto|quizas|a veces) /.test(n(s)))return empezar('si',s,{evento:true,p,q,datos:{},extendido:true})
 }
 const m=partes.slice(0,-1).join(' ').replace(declarante,'').match(/^si (?:un|una|el|la|cada) (\p{L}+) (.+)$/u)
 if(!m||/(?:^| )(?:puede que|tal vez|a veces|salvo|y|o|excepto|calcula|podria|quizas|cuanto|dime|puedes|quiero|tienes que) /.test(n(s)))return null
 const p=literal(m[2]),q=literal(partes.at(-1).replace(/^entonces /,''))
 if(!p||!q||p.verbo===q.verbo&&p.objeto===q.objeto)return null
 return empezar('si',s,{clase:m[1],p,q,datos:{},extendido:/(?:^| )en (?:un|una) /.test(n(s))})
}
function hechoSi(r,t,s,corr){
 if(/\b(?:siempre se cumple|no hay excepciones|se cumple siempre)\b/.test(t)){r.permanente=true;r.extendido=true;return true}
 if(r.evento){
  const m=t.match(/^(\p{L}+) (.+)$/u)
  if(!m)return false
  const l=literal(m[2])
  if(!l||l.verbo!==r.q.verbo||l.objeto!==r.q.objeto)return false
  r.sujeto=m[1];r.etiqueta=inicial(m[1]);r.datos={q:l.neg===r.q.neg}
  return true
 }
 const m=t.match(/^((?:el|la|una?|ese|esa|este|esta) (\p{L}+)(?: (?:de |del |de la |llamad[oa] )\p{L}+)?) (.+)$/u)
 if(!m)return false
 const l=literal(m[3])
 if(!l)return false
 const campos=['p','q'].filter(k=>l.verbo===r[k].verbo&&(l.objeto===r[k].objeto||!l.objeto&&r[k].texto.includes(' su ')))
 if(campos.length!==1)return false
 const k=campos[0]
 if(m[2]!==r.clase&&!r.permanente)return false
 if(r.sujeto!==m[1]||/^una? /.test(m[1]))r.datos={}
 const valor=l.neg===r[k].neg
 r.extendido||=m[3].replace(/^no /,'')!==r[k].texto.replace(/^no /,'')||corr||r.sujeto!==undefined
 r.sujeto=m[1];r.etiqueta=separar(s).slice(separar(n(s)).length-separar(t).length).slice(0,separar(m[1]).length).join(' ')
 r.condicionada=m[2]!==r.clase
 r.datos[k]=!corr&&r.datos[k]!==undefined&&r.datos[k]!==valor?null:valor
 return true
}
function inferir(r,q){
 if(!r.sujeto||!r.extendido&&!/(?:a fuerzas|alcanza|necesariamente|la unica forma|puede usar|esa unica regla)/.test(q))return null
 const {p,q:b,datos:d}=r
 const sujetoExplicito=q.match(/(?:^| )(?:el|la|ese|esa) (\p{L}+) de (\p{L}+)/u)
 if(sujetoExplicito&&!r.sujeto.endsWith(' '+sujetoExplicito[1]+' de '+sujetoExplicito[2]))return falta(r,'Esa observación es de «'+r.etiqueta+'». Falta comprobar el otro caso.')
 const base='«'+r.etiqueta+'»'+(r.condicionada?', si pertenece al grupo «'+r.clase+'»,':'')
 const razon='La regla dice que si '+p.texto+', entonces '+b.texto+'. '
 const inferencia=s=>resultado(r,'Aplicar una condición en el sentido permitido',s,razon+s,'deducido')
 if(d.p===null||d.q===null)return falta(r,'Hay observaciones incompatibles sobre '+base+'. ¿Cuál debo conservar?')
 if(d.p===true&&d.q===false)return resultado(r,'Verificar el antecedente y el consecuente','Hay un contraejemplo. '+base+' cumple «'+p.texto+'» y no cumple «'+b.texto+'».',razon+'Se observó el antecedente y se negó el consecuente.')
 if(d.p===true)return inferencia('Bajo esa regla, '+base+' '+b.texto+' porque '+p.texto+'.')
 const contrario=x=>x.neg?x.texto.slice(3):'no '+x.texto
 if(d.q===false)return inferencia('No. Según la regla, '+base+' '+contrario(p)+'. '+razon+'La observación indica que '+contrario(b)+'.')
 if(r.evento&&d.q===true)return falta(r,'No es seguro. La regla establece que si '+p.texto+', entonces '+b.texto+'. El resultado observado podría tener otra causa. No basta para asegurar que se cumplió «'+p.texto+'».')
 if(d.q===true)return falta(r,'No podemos asegurar que '+base+' '+p.texto+'. '+razon+'También sería posible un caso en que '+contrario(p)+' y aun así '+b.texto+'.')
 return falta(r,'No alcanza para concluir que '+base+' '+contrario(b)+'. '+razon+'Esa condición es suficiente, pero la regla no dice que sea la única forma. Podría darse el resultado por otra vía.')
}

// Cada enlace se puede inspeccionar en el camino. La búsqueda no recorre
// aristas en sentido inverso y corta al encontrar una clase repetida.
function enlace(r,s){
 if(r.parcial||r.excepcion||r.fecha||r.alcance||!['ser','tener','llevar'].includes(r.espera.modo))return null
 const {modo,valor,negativo}=r.espera
 return {de:r.clase,a:valor,modo,negativo,cita:s}
}
function recorrido(r,q){
 const color=q.match(/(?:^| )(?:de que color es|que color tiene|que color es) (\p{L}+)/u)
 const m=color||q.match(/(?:^| )(\p{L}+) (no )?(tiene|lleva|es) (.+)$/u)
 if(!m||!r.sujetos.has(m[1])||r.arcos.length<2)return null
 const modo=color||m[3]==='es'?'ser':m[3]==='tiene'?'tener':'llevar'
 const destino=color?'':propiedad(m[4])
 const raiz=r.sujetos.get(m[1])
 const cola=[{clase:raiz,camino:[]}],vistos=new Set(),hallados=[]
 while(cola.length){
  const {clase,camino}=cola.shift()
  if(vistos.has(clase))continue
  vistos.add(clase)
  for(const a of r.arcos){
   if(a.de!==clase)continue
   const via=[...camino,a]
   if(a.modo===modo&&(color?color62(a.a)&&!a.negativo:a.a===destino))hallados.push(via)
   if(a.modo==='ser'&&!a.negativo)cola.push({clase:a.a,camino:via})
  }
 }
 const nombre=inicial(m[1])
 if(color&&(new Set(hallados.map(v=>v.at(-1).a)).size!==1||r.arcos.some(a=>a.negativo&&vistos.has(a.de)&&a.a===hallados[0]?.at(-1).a)))return falta(r,'Las reglas no determinan un único color para '+nombre+'.')
 if(!hallados.length)return falta(r,'No encontré una cadena que conecte a '+nombre+' con «'+m[4]+'». Que falte un enlace no demuestra lo contrario.')
 if(new Set(hallados.map(a=>a.at(-1).negativo)).size!==1)return falta(r,'Las reglas producen conclusiones contrarias. Necesito aclarar qué premisa conservar.')
 const via=hallados[0],neg=via.at(-1).negativo
 const prueba=nombre+' pertenece al grupo «'+raiz+'». '+via.map(a=>'«'+a.cita+'».').join(' ')
 if(color){
  const texto=nombre+' es de color '+via.at(-1).a+'.'
  return resultado(r,'Encadenar una clase con su color',texto+' '+prueba,prueba+' Por tanto, '+texto,'deducido')
 }
 const conclusion=nombre+(neg?' no ':' ')+m[3]+' '+m[4]
 return resultado(r,'Encadenar las reglas del relato',(neg===!!m[2]?'Sí. ':'No. ')+conclusion+'. '+prueba,prueba+' Por tanto, '+conclusion+'.','deducido')
}
const auxiliares=/^(?:(?:tiene|tenia|tienen|lleva|llevaba|trae|traia|posee|con|sin|es|era|esta|estaba|incluye|toma|usa) )/
function restriccion(r,s){
 const a=r.alcance
 const requisitos=a.replace(/\b(?:del|de la|de este|de esta|de los|de las|en el|en la) /g,'de ').split(/(?:^| )de /).filter(Boolean)
 const especial=/^segun \p{L}+ /u.test(n(s))||requisitos.length>1||requisitos.some(x=>x.includes(' '))||r.espera.modo==='accion'||!!r.lugar
 return empezar('grupo',s,{regla:r,requisitos,especial,casos:[]})
}
function observarGrupo(r,t,s,corr){
 const {regla:b,requisitos}=r
 const elipsis=t.match(/^(?:el|la) (?:\p{L}+ )?de (\p{L}+) (?:tambien )?(?:es|era|esta|no|tiene|lleva|trae|con|sin) /u)
 if(elipsis&&b.alcance)r.especial=true
 if(!r.especial)return false
 const distinto=requisitos.find(x=>{
  const [grupo,adjetivo,...mas]=x.split(' ')
  if(!adjetivo||mas.length||!color62(propiedad(adjetivo)))return false
  const detalle=t.match(new RegExp('(?:^| )(?:del|de la|en la|en el) '+grupo+' (\\p{L}+)(?: |$)','u'))
  return detalle&&opuesta62(propiedad(detalle[1]),propiedad(adjetivo))&&!/ (?:y|o) /.test(t)
 })
 const otro=distinto||requisitos.find(x=>contiene(t,'otro '+x.split(' ')[0])||contiene(t,'otra '+x.split(' ')[0])||contiene(t,'no en el '+x)||contiene(t,'no en la '+x))
 const ajeno=otro||requisitos.find(x=>contiene(t,'otro '+x)||contiene(t,'otra '+x)||contiene(t,'fuera del '+x)||contiene(t,'fuera de la '+x)||new RegExp('(?:^| )no (?:es |era |fue |pertenece )?(?:de |del |de la )?'+x+'(?: |$)').test(t))
 const ultimo=r.casos.at(-1)
 if(ajeno){
  if(!ultimo&&!contiene(t,b.clase)&&!contiene(t,ajeno))return false
  const sustituye=corr||!contiene(t,b.clase)
  r.casos=[...(sustituye?r.casos.slice(0,-1):r.casos),{texto:s,fuera:ajeno}]
  return true
 }
 if(!elipsis&&!contiene(t,b.clase)&&!requisitos.some(x=>contiene(t,x)))return false
 if(b.lugar){
  const sitio=t.match(/ en (?:el|la|ese|esa|este|esta) (?:mism[oa] )?(\p{L}+)$/u)
  if(!sitio)return false
  if(sitio[1]!==b.lugar){r.casos.push({texto:s,fuera:b.lugar});return true}
  t=t.slice(0,sitio.index)
 }
 const fragmentos=t.split(' ')
 const relacion=fragmentos.findLastIndex(x=>auxiliares.test(x+' '))
 const rasgo=relacion>=0?propiedad(fragmentos.slice(relacion+1).join(' ')):''
 const neg=fragmentos[relacion]==='sin'||fragmentos[relacion-1]==='no'
 const mismo=rasgo===b.espera.valor
 const palabras=rasgo.split(' '),esperadas=b.espera.valor.split(' ')
 const opuestos=palabras.slice(0,-1).join(' ')===esperadas.slice(0,-1).join(' ')&&opuesta62(palabras.at(-1),esperadas.at(-1))
 const miembro=!!elipsis&&/^(?:el|la) de /.test(t)||contiene(t,b.clase)
 const referencia=fragmentos.slice(0,relacion).join(' ')
 const cumple=requisitos.every(x=>contiene(referencia,x)||contiene(referencia,lema(x)))
 const coincideVerbo=['ser','estar'].includes(b.espera.modo)===['es','era','esta','estaba'].includes(fragmentos[relacion])
 const conocido=miembro&&cumple&&coincideVerbo&&(mismo||opuestos&&!neg)&&!dudoso62(t)&&!/(?:pense|crei|supuse) que/.test(t)
 const nombre=elipsis?.[1]||''
 const item={nombre,texto:s,valor:conocido?(neg||opuestos)===b.espera.negativo:null}
 const previo=nombre?r.casos.findIndex(x=>x.nombre===nombre):-1
 if(previo>=0){
  if(!corr&&r.casos[previo].valor!==item.valor)item.valor=null
  r.casos[previo]=item
 }else if(corr&&ultimo)r.casos[r.casos.length-1]=item
 else r.casos.push(item)
 return true
}
function compararGrupo(r){
 if(!r.especial||!r.casos.length)return null
 const b=r.regla
 const fuera=r.casos.find(x=>x.fuera)
 const malos=r.casos.filter(x=>x.valor===false)
 const regla='La afirmación se limita al grupo «'+b.grupo+'». '
 if(malos.length){
  const detalles=malos.map(x=>'«'+x.texto+'»').join(' y ')
  const verbo={tener:'tiene',llevar:'lleva',ser:'es',estar:'está'}[b.espera.modo]
  const prueba=regla+'Según la regla, cada elemento '+(b.espera.negativo?'no ':'')+verbo+' '+b.espera.texto+'. La observación muestra lo contrario.'
  const cantidad=malos.length===1?'Hay un contraejemplo. ':'Hay '+malos.length+' contraejemplos. '
  return resultado(r,'Contrastar solo los casos incluidos',cantidad+detalles+'. '+prueba,prueba+' '+detalles)
 }
 if(fuera)return resultado(r,'Comprobar la pertenencia al grupo','No. «'+fuera.texto+'» queda fuera del grupo. '+regla+'No refuta la regla ni demuestra que se cumpla.',regla+'La observación excluye «'+fuera.fuera+'».')
 if(r.casos.some(x=>x.valor===null))return falta(r,regla+'Falta verificar la pertenencia y el rasgo en el mismo caso.')
 return resultado(r,'Contrastar solo los casos incluidos','Los casos observados coinciden con la regla. No demuestran que se cumpla en todos los demás.',regla+'Los rasgos observados coinciden con la predicción.')
}
const dia=v=>v.replace(/^(sabado|domingo)s$/,'$1')
function observarDia(r,t,s){
 if(r.evento){
  const f=t.match(/(?:^| )(lunes|martes|miercoles|jueves|viernes|sabado|domingo) (no )?(?:hay|hubo|habia) (?:una? )?(\p{L}+)/u)
  if(!f||f[3]!==r.evento)return false
  r.fecha=f[1];r.estado=!f[2];r.hecho=s;return true
 }
 const m=t.match(/^(?:el |este |ese )?(lunes|martes|miercoles|jueves|viernes|sabado|domingo) (?:(?:el|la) (\p{L}+) )?(no )?(?:estuvo |estaba |quedo )?(cerro|abrio|abiert[ao]|cerrad[oa])$/u)
 if(!m||m[2]&&r.lugar!==m[2])return false
 r.fecha=m[1]
 r.estado=m[4].startsWith('ab')!==!!m[3]
 r.hecho=s
 return true
}
function calendario(r){
 if(!r.fecha)return null
 const prueba='La regla dice «'+r.cita+'». La observación fue «'+r.hecho+'».'
 const conclusion=r.fecha!==r.dia?'No refuta la regla porque se trata de días distintos. ':r.estado===r.abre?'Coincide con la regla en ese día. Un caso no demuestra que se cumpla siempre. ':'Hay un contraejemplo en el día indicado. '
 return resultado(r,'Comparar el día observado con el día exigido',conclusion+prueba,prueba+' '+conclusion)
}
function reconocer(s,t){
 const limpio=t.replace(declarante,'')
 if(/\b(?:cuant[ao]s?|calcula|resuelve|imagina que|supongamos|tal vez|excepto|salvo|casi tod[oa]s|no tod[oa]s)\b/.test(limpio))return null
 const d=limpio.match(/^(?:todos los|cada) (lunes|martes|miercoles|jueves|viernes|sabados?|domingos?) (abre|cierra) (?:el|la) (\p{L}+)$/u)
 if(d)return empezar('dia',s,{dia:dia(d[1]),abre:d[2]==='abre',lugar:d[3]})
 const evento=limpio.match(/^(?:todos los|cada) (lunes|martes|miercoles|jueves|viernes|sabados?|domingos?) hay (?:una? )?(\p{L}+) /u)
 if(evento)return empezar('dia',s,{dia:dia(evento[1]),abre:true,evento:evento[2]})
 const otro=aritmetica(limpio,s)||universo(limpio,s)||condicional(s)||precedencia(s)
 if(otro)return otro
 const actividad=limpio.match(/^(?:todos los|todas las|cada) (\p{L}+) (del|de la) (\p{L}+) (funcionan?|prenden?|encienden?|abren?|cierran?)$/u)
 if(actividad)return restriccion({clase:lema(actividad[1]),alcance:actividad[2]+' '+actividad[3],grupo:actividad.slice(1,4).join(' '),espera:{modo:'accion',valor:actividad[4]}},s)
 const b=interpretarRegla62(limpio)
 if(!b||b.parcial||b.excepcion||b.fecha)return null
 const lugar=n(s).match(/^en (?:el|la) (\p{L}+) /u)
 if(lugar&&b.espera.modo==='ser'&&b.espera.texto.startsWith('de ')&&!b.alcance)return restriccion({...b,lugar:lugar[1],grupo:b.grupo+' '+lugar[0].trim()},s)
 const a=enlace(b,s)
 if(a)return empezar('cadena',s,{arcos:[a],sujetos:new Map()})
 if(b.alcance&&['tener','llevar','ser','estar'].includes(b.espera.modo))return restriccion(b,s)
 return null
}
export function crearLogica64(){
 let r=null,edad=0,ultimo=null
 function borrar(){r=ultimo=null;edad=0}
 function turno(q){
  if(typeof q!=='string'||!q.trim()||q.length>1000||q.startsWith('/')||/^(?:cambiemos|otra cosa|olvida|otra historia|otro ejemplo|nuevo ejemplo|hablemos de otra cosa|terminamos|no registres|no aprendas|esto es privado)\b/.test(n(q))){borrar();return null}
  if(++edad>8)borrar()
  const original=q.trim()
  const t=n(q)
  if(ultimo&&/^(?:por que|como lo sabes|como lo dedujiste|cual es la prueba|explicamelo|como lo comprobaste)$/.test(t))return {...ultimo,texto:ultimo.prueba}
  const i=original.indexOf('¿')
  const piezas=(i<0?original:original.slice(0,i)).split(/[.!;]+(?=\s|$)/).map(x=>x.trim()).filter(Boolean)
  const pregunta=i>=0?n(original.slice(i)):original.endsWith('?')?n(piezas.pop()||''):''
  const oraciones=piezas.flatMap(x=>x.split(/,? y (?=tod[ao]s l[oa]s )/iu))
  if(oraciones.length>12)return null
  for(const s of oraciones){
   const texto=n(s),corr=correccion.test(texto),f=texto.replace(correccion,'')
   const nueva=reconocer(s,f)
   if(nueva){
    if(nueva.tipo==='orden'&&r?.tipo==='orden'&&!corr&&r.pares.length<16){
     r.pares.push(...nueva.pares);guardar(r,s)
    }else if(nueva.tipo==='cadena'&&r?.tipo==='cadena'&&!corr&&r.arcos.length<10){
     r.arcos.push(nueva.arcos[0]);guardar(r,s)
    }else r=nueva
    edad=0;ultimo=null
    continue
   }
   if(!r)continue
   if(!corr&&/^(?:cada|tod[ao]s?|ningun[ao]?|algun[ao]s?|la mayoria|casi tod[ao]s) /.test(f)){borrar();continue}
   let cambio=false
   if(r.tipo==='cadena'){
    const m=f.match(/^(\p{L}+) (no )?(?:es|era|fue) (?:un |una )?(\p{L}+)$/u)
    if(m){
     if(m[2])r.sujetos.delete(m[1])
     else r.sujetos.set(m[1],lema(m[3]))
     cambio=true
    }
   }else if(r.tipo==='grupo')cambio=observarGrupo(r,f,s,corr)
   else if(dudoso62(f))r.duda=true
   else if(r.tipo==='si')cambio=hechoSi(r,f,s,corr)
   else if(r.tipo==='eliminar')cambio=eliminar(r,f,corr)
   else if(r.tipo==='enumeracion')cambio=paresNombrados(r,f,corr)
   else if(r.tipo==='dia')cambio=observarDia(r,f,s)
   else if(r.tipo==='muestra')cambio=muestrear(r,f)
   else cambio=calcular(r,f,s)
   if(cambio){guardar(r,s);r.duda=false;ultimo=null}
   else if(corr){guardar(r,s);r.duda=true;ultimo=null}
  }
  if(r?.tipo==='muestra'&&!pregunta&&r.k&&r.total===undefined&&!r.existencial&&r.faltan!==undefined&&r.fuentes.length&&/\b(?:quedan|restan|faltan)\b/.test(t))return ultimo=cobertura(r,t)
  if(!r||!pregunta)return null
  if(r.tipo==='divisor'){
   const valor=pregunta.match(/(?:^| )(?:el |el numero |numero )([\p{L}\d]+) (?:sirve|seria|es|podria|contradice|refuta|prueba)/u)
   if(valor&&numero(valor[1])!==null&&!/[-−]|\d[.,]\d/.test(q)){r.valores=[numero(valor[1])];guardar(r,q)}
  }
  if(r.tipo==='orden')return ultimo=ordenar(r,pregunta)
  if(r.tipo==='eliminar')return ultimo=restante(r,pregunta)
  if(r.tipo==='enumeracion')return ultimo=cotejarNombres(r,pregunta)
  if(r.tipo==='cadena')return ultimo=recorrido(r,pregunta)
  if(!consultan.test(pregunta)&&!(r.tipo==='si'&&[r.p,r.q].some(x=>separar(pregunta).some(v=>verbos.get(v)===x.verbo))))return null
  if(r.duda)return ultimo=falta(r,'La observación es incierta. Hace falta confirmarla antes de concluir.')
  if(r.tipo==='grupo')return ultimo=compararGrupo(r)
  if(r.tipo==='muestra')return ultimo=cobertura(r,original.includes('¿')?n(original.split(/[.!;]\s+/).at(-1)):pregunta)
  if(r.tipo==='dia')return ultimo=calendario(r)
  if(r.tipo==='si')return ultimo=inferir(r,pregunta)
  return ultimo=dictamenNumerico(r)
 }
 return {turno,borrar}
}
