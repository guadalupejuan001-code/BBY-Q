// El plan es local al diálogo. Se resuelven los referentes en el estado
// de entrada y solo se escribe después de validar la operación completa.
import {accion53,cierre53,indice53} from './lexico53.mjs'

const n=t=>t.toLocaleLowerCase('es').replace(/[áéíóúü]/g,c=>'aeiouu'['áéíóúü'.indexOf(c)])
const limpiar=t=>t.trim().replace(/^[,.:; ]+|[,.:; ]+$/gu,'')
const cita=t=>'«'+t+'»'
const clave=t=>n(t).replace(/(?:^| )(?:el|la|los|las|un|una|unos|unas) /gu,' ').trim()
const salida=(texto,evento=null)=>({texto,evento})
const conflicto=t=>salida(t,'conflicto')
const duda=t=>salida(t,'duda')
const limite=()=>salida('Puedo seguir hasta ocho pasos. ¿Qué parte quieres trabajar primero?','faltan')
const repetida=()=>duda('Hay dos pasos con el mismo nombre. ¿Cómo los distingo?')
const ambiguo=p=>duda('¿A qué paso te refieres? '+(p.pasos.length?'Dime su número o la acción completa.':'Dime las acciones del plan.'))
const inf=/^(?:ir|\p{L}+(?:ar|er|ir))(?:me|te|se|nos|le|les)?(?:lo|la|los|las)?(?: |$)/iu
const impreciso=/\b(?:un[ao]|algun[ao]|cualquiera|otr[ao]) de (?:l[ao]s|es[ao]s|est[ao]s|amb[ao]s|mis) |\b(?:una? cualquiera|algo de eso|uno de ellos|una de ellas|alguno de ellos|alguna de ellas|uno cualquiera)$/u
const pronombre=/^(?:eso|esa|ese|esto|esta|este|aquello|lo mismo|eso mismo|(?:el|la|ese|esa|este|esta) (?:paso|tarea|accion))$/
const ordinal=/^(?:(?:el|la|lo|mi) )?(?:(?:paso|tarea|accion) )?(?:\d+|primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|ultim[oa]|penultim[oa])(?: (?:paso|tarea|accion))?$/
const valido=t=>t&&t.length<=160&&!/[;?!¿¡.]|(?<!\p{L})(?:o|pero|excepto|aunque|ni|quizas?|todavia|no|nunca|salvo|sin embargo|tal vez|si puedo)(?!\p{L})/iu.test(n(t))&&
 !/^(?:y|a|antes|despues|luego|primero|voy a|tengo que|quiero|debo|que|como|cuando|por que)$/u.test(n(t))&&
 !pronombre.test(n(t))&&!ordinal.test(n(t))&&!impreciso.test(n(t))
const modalidad=/^(?:yo )?(?:ten(?:go|emos) (?:previsto|pensado|planeado|programado|pendiente|apuntado)(?: hacer(?= (?:dos|tres|cuatro) ))?|he (?:pensado|planeado|decidido)|iba a|[ií]bamos a|pensaba|quer[ií]a|quisiera|deber[ií]a|toca|me toca|nos toca|me gustar[ií]a|me (?:propuse|propongo)|pretendo|tengo que|tenemos que|debo|debemos|necesito|necesitamos|quiero|queremos|voy a|vamos a|hay que|pienso|prefiero|planeo|tendr[eé] que) /iu
const futuro={podr:'poder',querr:'querer',habr:'haber',sabr:'saber',cabr:'caber',pondr:'poner',tendr:'tener',saldr:'salir',vendr:'venir',valdr:'valer',dir:'decir',har:'hacer'}
function nombre(t,anterior=''){
 let x=limpiar(t).replace(/^(?:y |e )?(?:tambi[eé]n |adem[aá]s )?/iu,'')
  .replace(/^(?:yo )?(le|les|lo|la|los|las|me|nos) (?:voy a|tengo que|debo|necesito|quiero) (\p{L}*(?:ar|er|ir))(?= |$)/iu,'$2$1')
  .replace(modalidad,'')
 if(/^a /iu.test(x)&&inf.test(x.slice(2))&&(!anterior||!/^\p{Lu}/u.test(x.slice(2))))x=x.slice(2)
 x=x.replace(/^(\p{L}*r)(?:é|emos)(?= |$)/iu,(palabra,raiz)=>futuro[n(raiz)]??(inf.test(raiz)?raiz:palabra))
 if(anterior&&/^(?:a|al|en|con|hacia|hasta|por) /iu.test(x)){
  const verbo=anterior.split(' ')[0]
  if(inf.test(verbo)||accion53(anterior).verbo)x=verbo+' '+x
 }
 return x
}

// Conservar la acción si lo sustituido fue su complemento. Un infinitivo
// nuevo sustituye el paso completo. Una mención ordinal no inventa verbo.
function reemplazo(texto,referencia,propuesta){
 const x=nombre(propuesta),r=clave(referencia.replace(/^lo de /iu,''))
 if(inf.test(x)||ordinal.test(n(referencia))||pronombre.test(n(referencia))||r===clave(texto)||inf.test(r)&&!/^una? (?:al?|en|de) /iu.test(x))return x
 const partes=texto.split(' ')
 if(partes.length<2||!(inf.test(texto)||accion53(texto).verbo))return x
 const complemento=x.replace(/^(?:un[ao]?|otr[ao]) (?=a |al |en |con |hacia |hasta )/iu,'')
 if(/^(?:a|al|con|en|hacia|hasta) /iu.test(complemento))return partes[0]+' '+complemento
 // Mantener la preposición del objeto, p. ej. «llamar a X» por «Y».
 const enlace=/^(?:a|con|en|hacia|hasta)$/iu.test(partes[1])?partes[1]+' ':''
 return partes[0]+' '+enlace+complemento
}
const inicio=/^(?:primero|en primer lugar|para empezar|para comenzar|de entrada|lo primero es|al principio|al inicio|antes de nada)[,: ]+/iu
const continuacion=/^(?:despu[eé]s de (?:eso|esto)|luego de (?:eso|esto)|tras (?:eso|esto)|despu[eé]s|luego|enseguida|al final|al [uú]ltimo|por [uú]ltimo|finalmente|a continuaci[oó]n|para terminar|para acabar|m[aá]s tarde|como [uú]ltimo paso|acto seguido|en segundo lugar|en tercer lugar)[,: ]+/iu
const enlaces=/[,;.]? +(?:y +)?(?:despu[eé]s de (?:eso|esto)|luego de (?:eso|esto)|tras (?:eso|esto)|despu[eé]s|luego|enseguida|al final|al [uú]ltimo|por [uú]ltimo|finalmente|a continuaci[oó]n|para terminar|para acabar|m[aá]s tarde|acto seguido|en (?:segundo|tercer|cuarto) lugar|segundo|tercero|cuarto|quinto|sexto|s[eé]ptimo|octavo)[,: ]+/iu
const declaracion=/^(?:mi (?:plan|lista|itinerario|secuencia|agenda|ruta|programa|recorrido)(?: para [^,.;:]{1,45}?(?= (?:es|ser[aá]) ))?(?: de \p{L}+)?(?: es| ser[aá])?|(?:estos son )?(?:mis|los|las) (?:pasos|tareas|acciones|recados|pendientes)(?: (?:de|para) (?:hoy|ma[ñn]ana|esta (?:tarde|noche|semana)|(?:el )?\p{L}+))?(?: son)?|(?:tengo que hacer|voy a hacer|quiero hacer|tengo pendientes|anot[eé]|apunt[eé]|he anotado|me apunt[eé]|tengo|hay|me quedan) (?:varios|varias|unos|unas|dos|tres|cuatro|cinco|seis|siete|ocho|[2-8]) (?:cosas|tareas|pasos|acciones|planes|recados|encargos|pendientes)(?: que hacer| por hacer| para [^,;:.]{1,35})?)[,.: ]+/iu
const ordenExpreso=/[,;. ]+(?:(?:ese|este) (?:es|ser[aá]) el orden|en (?:ese|este|el siguiente) orden|uno tras otro|en orden)$/iu
const marco=/^(?:(?:para )?(?:hoy|ma[ñn]ana|pasado ma[ñn]ana|esta (?:ma[ñn]ana|tarde|noche|semana)|(?:el|este) (?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo|fin de semana)|por (?:la ma[ñn]ana|la tarde|la noche)|ahora)[, ]+)+/iu
function contexto(t){
 const x=t.replace(marco,'')
 return x.replace(/^(?:para|durante|en) (?:el |la |los |las |esta |este |mi |mis |un |una )?[^,.;:]{1,80}?[, :]+(?=primero |para empezar |en primer lugar |voy a |vamos a |quiero |tengo que |mi plan |tengo (?:dos|tres|cuatro|varios|varias|previsto|pensado|planeado) )/iu,'')
}

// Distinguir la coordinación de acciones de la de objetos. Un objeto comparte
// verbo solo con una señal de elipsis («también a …», «luego al …»).
function fraccionar(t){
 const tramos=t.split(enlaces)
 const pasos=[]
 for(const tramo of tramos){
  const trozos=tramo.split(/[,;] +(?:y |e )?| (?:y|e) /iu)
  for(let i=0;i<trozos.length;i++){
   const x=nombre(trozos[i],pasos.at(-1))
   if(i>0&&!inf.test(x)&&!modalidad.test(trozos[i])&&!accion53(x).verbo){
    if((/^(?:tambi[eé]n|adem[aá]s) /iu.test(trozos[i])||/^(?:un|una|otro|otra|el|la|las|los) /iu.test(x)&&/ (?:un|una|otro|otra|el|la|las|los) /iu.test(pasos.at(-1)))&&inf.test(pasos.at(-1)))pasos.push(pasos.at(-1).split(' ')[0]+' '+x)
    else pasos[pasos.length-1]+=' y '+x
   }else pasos.push(x)
  }
 }
 return {pasos,orden:tramos.length>1}
}
function enumerar(t){
 const cuerpo=contexto(t),base=cuerpo.replace(declaracion,'').replace(ordenExpreso,'')
 // Una pareja de acciones nominales permite reconstruir el núcleo omitido
 // solo con una declaración de pendientes y dos complementos inequívocos.
 const par=cuerpo.match(/^(?:tengo pendientes|me quedan|tengo que hacer|tengo previstas?|tengo previstos?) dos (\p{L}+)s[,;:] +un[oa]? (.+?) y otr[oa] (.+)$/iu)
 if(par&&accion53('la '+par[1]).verbo)return {pasos:[par[1]+' '+par[2],par[1]+' '+par[3]],orden:false}
 const u=base.replace(modalidad,'')
 const primero=inicio.test(u),luego=continuacion.test(u)
 const declarada=declaracion.test(cuerpo)||modalidad.test(base)
 const lista=(primero||luego?u:base).replace(inicio,'').replace(continuacion,'')
 if(!primero&&!luego&&!declarada&&!ordenExpreso.test(cuerpo)&&!enlaces.test(lista))return null
 if(!primero&&!luego&&!declaracion.test(cuerpo)&&!inf.test(u)&&!accion53(u).verbo)return null
 // Un mismo verbo rige objetos sucesivos solo si declaro el orden
 // explícitamente. «Compro sal y harina» sigue siendo una sola acción.
 if(ordenExpreso.test(cuerpo)&&!enlaces.test(lista)){
  const simple=nombre(lista)
  const objetos=simple.split(/[,;] +(?:y |e )?| (?:y|e) /iu)
  const nucleo=objetos[0].split(' ')[0]
  if(objetos.length>1&&objetos[0].includes(' ')&&inf.test(nucleo)&&
     objetos.slice(1).every(x=>x&&!inf.test(x)&&!modalidad.test(x)&&!accion53(x).verbo&&!/^(?:en|a|al|con|hasta|para) /iu.test(x))){
   return {pasos:[objetos[0],...objetos.slice(1).map(x=>nucleo+' '+x)],orden:true,primero,luego}
  }
 }
 const f=fraccionar(lista)
 if(f.pasos.length<2&&!primero&&!luego)return null
 if(!primero&&!luego&&!f.orden&&!f.pasos.every(x=>inf.test(x)||accion53(x).verbo))return null
 return {...f,orden:primero||luego||f.orden||ordenExpreso.test(cuerpo),primero,luego}
}

function sustitucion(t){
 const revision=t.match(/^(?:(?:al final|ahora|mejor)[, ]+)?(?:ya )?no (?:voy a|quiero|har[eé]|pienso) (.+?)[,.;:]+ (?:en su lugar|en vez de eso|mejor|prefiero|ahora)[, ]+(.+)$/iu)
 if(revision)return [revision[1],revision[2]]
 const base=t.replace(/^(?:(?:cambio|cambi[eé]|he cambiado) de (?:idea|planes)|corrijo|rectifico|correcci[oó]n|no)[,.: ]+/iu,'').replace(/^(?:mejor|ahora)[, ]+/iu,'')
 const a=base.replace(modalidad,'').match(/^(?:cambiar?|cambio|sustituye|sustituir|sustituyo|reemplazar?|reemplazo|modificar?|c[aá]mbiame) (.+?) (?:por|con) (.+)$/iu)
 if(a)return [a[1],a[2]]
 const b=base.match(/^(?:en vez|en lugar) de (.+?)(?:[,;] +(?:mejor )?| +(?=(?:quiero|voy a|prefiero|tengo que|vamos a|mejor|me gustar[ií]a) |\p{L}*ré ))(.+)$/iu)
 if(b)return [b[1],b[2].replace(/^mejor /iu,'')]
 const c=base.match(/^(.+?) (?:en vez|en lugar) de (.+)$/iu)
 if(c)return [c[2],c[1]]
 return null
}

function modificar(p,api,[ref,propuesta]){
 const x=api.resolver(p,ref)
 if(!x)return ambiguo(p)
 if(x.hecho)return conflicto('Ese paso ya figura como hecho. ¿Quieres cambiar otro paso?')
 const texto=reemplazo(x.texto,ref,propuesta)
 if(!valido(texto))return ambiguo(p)
 if(p.pasos.some(y=>y.id!==x.id&&clave(y.texto)===clave(texto)))return repetida()
 if(p.meta&&clave(p.meta)===clave(x.texto))p.meta=texto
 // Una sustitución con pronombre conserva el objeto con género y número
 // compatibles. Si se introduce un nuevo objeto, el anterior deja de valer.
 const referencia=x.referente||x.texto.replace(/^\p{L}+ +/u,'')
 const c=n(texto).match(/^(?:ir|\p{L}+(?:ar|er|ir))(lo|la|los|las)\b/u)?.[1]
 const genero={el:'lo',un:'lo',la:'la',una:'la',los:'los',unos:'los',las:'las',unas:'las'}
 const articulo=n(referencia).split(' ')[0]
 if(c&&Object.hasOwn(genero,articulo)&&genero[articulo]===c)x.referente=referencia
 else delete x.referente
 x.texto=texto
 p.cambiado=x.id
 p.foco=x.id
 return salida('Cambié el paso '+(p.pasos.indexOf(x)+1)+'.\n'+api.describir(p),'correccion')
}

// Tanto añadir como mover usan una sola validación. Un paso ya hecho
// conserva su posición y toda dependencia sigue orientada hacia delante.
function organizar(p,api,xs,evento='correccion',sinOrden=false){
 if(xs.length>8)return limite()
 if(new Set(xs.map(x=>clave(x.texto))).size!==xs.length)return repetida()
 if(p.pasos.some((x,i)=>x.hecho&&xs[i]!==x))return conflicto('Ese cambio movería un paso ya hecho. ¿Qué paso pendiente quieres mover?')
 const posicion=id=>xs.findIndex(x=>x.id===id)
 for(const [a,b] of p.enlaces){
  if(posicion(a)>=posicion(b))return conflicto('Antes de '+cita(xs[posicion(b)].texto)+' necesitabas '+cita(xs[posicion(a)].texto)+'. ¿Cambió ese requisito?')
 }
 p.pasos=xs
 p.foco=null
 p.sinOrden=sinOrden
 return salida(api.describir(p),evento)
}

function insertar(p,api,lista,lugar,modo='libre'){
 if(!lista.every(x=>valido(x)||ordinal.test(n(x))||pronombre.test(n(x))))return ambiguo(p)
 // Resolver todas las posiciones en el plan de entrada, nunca en el que
 // resultaría de aplicar solo la mitad de la instrucción.
 const xs=p.pasos
 let id=Math.max(0,...xs.map(x=>x.id))
 const grupo=[]
 for(const texto of lista){
  const existe=xs.find(x=>clave(x.texto)===clave(texto))??(modo!=='añadir'?api.resolver(p,texto):null)
  if(existe&&modo==='añadir')return repetida()
  if(!existe&&(modo==='mover'||!valido(texto)||!/^\p{L}/u.test(texto)||
      !inf.test(texto)&&!accion53(texto).verbo))return ambiguo(p)
  grupo.push(existe??{texto,id:++id,hecho:false})
 }
 if(grupo.includes(lugar.ref)||grupo.includes(lugar.fin))return conflicto('No puedo colocar un paso antes o después de sí mismo. ¿Qué paso quieres mover?')
 const otros=xs.filter(x=>!grupo.includes(x))
 let indice=lugar.inicio?0:otros.length
 if(lugar.ref)indice=otros.indexOf(lugar.ref)+(lugar.antes?0:1)
 if(lugar.fin&&indice!==otros.indexOf(lugar.fin))return duda('¿Entre qué dos pasos consecutivos lo pongo?')
 otros.splice(indice,0,...grupo)
 return organizar(p,api,otros,grupo.every(x=>xs.includes(x))?'correccion':'verificada')
}

const mandar=/^(?:pon|coloca|mete|ubica|mueve|mover|pasa|pasar|deja|dejo|lleva|llevar|poner|adelanta|retrasa|a[ñn]ade|a[ñn]ado|agrego|agrega|a[ñn]adir|agregar|incluye|inserta|suma|incorpora|apunta|anota) /iu
const cambioOrden=/^(?:(?:en realidad|mejor|ahora|prefiero|en cambio|cambio de planes|cambio de orden|por favor)[,.: ]+)+/iu
const principio=/^(?:primero|al primer lugar|al principio|al inicio|en primer lugar|de primero|como primer paso|delante|al comienzo)$/iu
function mover(p,api,t){
 const s=t.replace(cambioOrden,'')
  .replace(/[,.; ]+(?:y )?(?:deja|mant[eé]n|conserva) (?:todo )?(?:el resto|lo dem[aá]s) (?:igual|como est[aá]|sin cambios|en (?:el )?mismo orden)$/iu,'')
  .replace(/ (?:para )?que (?:vaya|quede) (?=(?:justo )?(?:antes|despu[eé]s|al final|al principio))/iu,' ')
  .replace(/ para el (final|principio|inicio)$/iu,' al $1')
 const reverso=s.match(/^(?:hazlo al rev[eé]s|invierte el orden)[,.: ]+(.+?) (?:primero|al principio)$/iu)
 if(reverso){
  if(api.resolver(p,reverso[1])!==p.pasos.at(-1))return ambiguo(p)
  return organizar(p,api,[...p.pasos].reverse())
 }
 if(/^(?:(?:invierte|invertir|dale la vuelta a|cambia|invierte ahora) (?:el |la )?(?:orden|secuencia|lista)(?: de (?:los|las)(?: (?:dos|tres|cuatro|cinco|seis|siete|ocho))? (?:pasos|tareas|acciones))?|(?:hazlo |ponlo )?al rev[eé]s|invierte (?:los pasos|las tareas))$/iu.test(s))return organizar(p,api,[...p.pasos].reverse())
 const intercambio=s.match(/^(?:intercambia|invierte|permuta|cambia de sitio|cambia de lugar|cambia el orden de) (.+?) (?:y|con) (.+)$/iu)
 if(intercambio){
  const a=api.resolver(p,intercambio[1]),b=api.resolver(p,intercambio[2])
  if(!a||!b||a===b)return ambiguo(p)
  return organizar(p,api,p.pasos.map(x=>x===a?b:x===b?a:x))
 }
 const u=s.replace(modalidad,'')
 const modo=/^(?:mueve|mover|pasa|pasar|lleva|llevar|adelanta|retrasa) /iu.test(u)?'mover':
   /^(?:a[ñn]ade|a[ñn]ado|agrego|agrega|a[ñn]adir|agregar|incluye|inserta|suma|incorpora|apunta|anota) /iu.test(u)?'añadir':'libre'
 const base=u.replace(mandar,'').replace(/^(?:un paso |otra tarea )?(?:a|en) (?:mi|el|la) (?:lista|plan|secuencia)[,: ]+/iu,'')
 const orden=mandar.test(u)||t!==s
 const rango=mandar.test(u)&&base.match(/^(.+?) (?:al?|en) (?:la |el )?(primer[oa]?|segund[oa]|tercer[oa]?|cuart[oa]|quint[oa]|sext[oa]|s[eé]ptim[oa]|octav[oa]|[1-8]) (?:lugar|puesto|posici[oó]n)$/iu)
 if(rango&&modo!=='añadir'){
  const x=api.resolver(p,rango[1]),k=n(rango[2])
  const j=/^\d$/.test(k)?Number(k)-1:['primer','segund','tercer','cuart','quint','sext','septim','octav'].findIndex(pref=>k.startsWith(pref))
  if(!x||j<0||j>=p.pasos.length)return ambiguo(p)
  const lista=p.pasos.filter(y=>y!==x)
  lista.splice(j,0,x)
  return organizar(p,api,lista)
 }
 const colocar=(texto,lugar)=>insertar(p,api,fraccionar(texto).pasos,lugar,modo)
 let m
 if((m=base.match(/^(?:entre (?:es[ao]s |l[ao]s |est[ao]s )?(?:dos|amb[ao]s)(?: (?:pasos|cosas|acciones|tareas))?|en (?:el )?medio)[,: ]+(.+)$/iu))){
  if(p.pasos.length!==2)return ambiguo(p)
  return colocar(m[1].replace(mandar,''),{ref:p.pasos[0],fin:p.pasos[1]})
 }
 if((m=base.match(/^(.+?) entre (.+?) y (.+)$/iu))&&orden){
  const ref=api.resolver(p,m[2]),fin=api.resolver(p,m[3])
  return ref&&fin?colocar(m[1],{ref,fin}):ambiguo(p)
 }
 if((m=base.match(/^entre (.+?) y (.+?)(?:[,;:] +| +(?=voy a |quiero |pon |inserta |a[ñn]ade |agrega ))(.+)$/iu))){
  const ref=api.resolver(p,m[1]),fin=api.resolver(p,m[2])
  return ref&&fin?colocar(m[3].replace(mandar,''),{ref,fin}):ambiguo(p)
 }
 if((m=base.match(/^(.+?)(?: va| vaya| ir[aá]| que vaya)? (?:justo |inmediatamente )?(antes|despu[eé]s) (?:de |que |del )(.+)$/iu))&&orden){
  const ref=api.resolver(p,m[3])
  return ref?colocar(m[1],{ref,antes:n(m[2])==='antes'}):ambiguo(p)
 }
 if((m=base.match(/^(?:justo )?(antes|despu[eé]s) (?:de |del )(.+?)[, ]+((?:pon|a[ñn]ade|agrega|inserta|coloca|mueve) .+)$/iu))){
  const ref=api.resolver(p,m[2])
  return ref?mover(p,api,m[3]+' '+m[1]+' de '+m[2]):ambiguo(p)
 }
 if((m=base.match(/^(.+?)(?: (?:va|ir[aá]|que vaya|vaya))? (primero|al principio|al inicio|al comienzo|al primer lugar|en primer lugar|como primer paso|de primero|al final|de [uú]ltimo|por [uú]ltimo|en [uú]ltimo lugar|como [uú]ltimo paso)(?: (?:del plan|de la lista|de todo))?$/iu))&&
    (orden||modalidad.test(s)||/ (?:va|ir[aá]|vaya) /iu.test(base))&&!enlaces.test(m[1]))return colocar(m[1],{inicio:principio.test(m[2])})
 if(mandar.test(u)&&(inicio.test(base)||continuacion.test(base)))return colocar(base.replace(inicio,'').replace(continuacion,''),{inicio:inicio.test(base)})
 if(modo==='añadir')return colocar(base,{})
 return null
}

const terminado=/^(?:ya )?(?:(?:he |hemos )?(?:hecho|terminado|acabado|completado|finalizado)|hice|termin[eé]|acab[eé]|complet[eé]|finalic[eé]|realic[eé]) (?:de |con )?(.+)$/iu
function cerrar(p,api,t){
 t=t.replace(/^(?:list[oa]|hecho|bien|vale|perfecto|bueno)[,.: ]+(?=.+ (?:est[aá]n?|ya) |ya )/iu,'')
 if(/\b(?:no|nunca|ni|aun|todavia|acaso|tal vez|quizas?|casi|creo|parece|pero|aunque|tampoco|si|manana|voy a|luego voy|quiero)\b/.test(n(t)))return null
 const referencias=t.split(/[,.;] +(?:(?:y|e) )?| (?:y|e) (?:(?:luego|despu[eé]s) )?/iu)
 const serie=referencias.length>1
 // La tilde de un pretérito permite actuar sin «ya» y evita que un
 // imperativo homógrafo como «prepare» pase por «preparé».
 if(!serie&&!/^(?:yo |hoy |ayer |por fin |ya |he |acabo de |termin[eé] |complet[eé] |hice |puse |traje |tuve |fui |dije |(?:l[oa]s? |me |le )?\p{L}+[éí](?: |$))| (?:ya |est[aá] |qued[oó] |terminad[oa]|hech[oa]|list[oa])/iu.test(t))return null
 const textos=p.pasos.map(x=>x.texto),grupo=[]
 for(let i=0;i<referencias.length;i++){
  const frase=referencias[i].replace(/^(?:tambi[eé]n|adem[aá]s) /iu,''),explicito=frase.match(terminado)
  const ref=explicito?.[1]??(i&&terminado.test(referencias[0])?frase:null)
  let x=ref?api.resolver(p,ref):null
  if(!x&&/^ya tengo (?!que |previsto |pensado |planeado )/iu.test(frase)){
   // Poseer un recurso satisface «tener X», no «comprar X».
   const presentes=p.pasos.filter(v=>{
    const accion=accion53(v.texto)
    if(accion.verbo==='tener')return indice53(frase,[v.texto])===0
    if(accion.verbo||!p.enlaces.some(([desde])=>desde===v.id))return false
    const objeto=frase.replace(/^ya tengo /iu,'')
    return clave(objeto)===clave(v.texto)
   })
   if(presentes.length===1)x=presentes[0]
   else if(presentes.length>1)return ambiguo(p)
  }
  if(!x){
   const k=cierre53(i&&!/^ya /iu.test(frase)?'Ya '+frase:frase,textos)
   if(k===null&&i===0&&!explicito)return null
   x=p.pasos[k]??(/^ya (?:lo|la) (?:hice|termin[eé]|complet[eé])$/iu.test(frase)?api.resolver(p,'eso'):undefined)
  }
  if(!x)return !serie&&!explicito?null:ambiguo(p)
  if(!grupo.includes(x))grupo.push(x)
 }
 const nuevos=grupo.filter(x=>!x.hecho)
 if(!nuevos.length)return salida('Ya me habías dicho que terminaste '+grupo.map(x=>cita(x.texto)).join(' y ')+'.')
 for(const x of nuevos){
  const previo=p.pasos.find(y=>!y.hecho&&!grupo.includes(y)&&p.enlaces.some(([a,b])=>a===y.id&&b===x.id))
  if(previo)return conflicto('Antes de '+cita(x.texto)+' necesitabas '+cita(previo.texto)+'. ¿Ese requisito ya está hecho o cambió?')
 }
 for(const x of nuevos)x.hecho=true
 if(/^ya tengo /iu.test(t)&&nuevos.length===1&&!accion53(nuevos[0].texto).verbo){
  const otros=p.pasos.filter(x=>!x.hecho&&p.enlaces.some(([a])=>a===x.id))
  return salida('Ya cuentas con '+cita(nuevos[0].texto)+'.'+(otros.length?' Sigue pendiente '+otros.map(x=>cita(x.texto)).join(' y ')+'.':''),'verificada')
 }
 return salida('Según me dices, terminaste '+nuevos.map(x=>cita(x.texto)).join(' y ')+'. '+api.siguiente(p),'verificada')
}

function ejecutar(t,p,api){
 const hay=p.pasos.length>0
 if(hay&&impreciso.test(n(t)))return ambiguo(p)
 if(hay){
  // Una negación sola no revierte un hecho aceptado. Si la persona
  // rectifica, proteger también los hechos que dependen de ese paso.
  const negativa=t.match(/^(?:(corrijo|correcci[oó]n|me equivoqu[eé]|en realidad)[,.: ]+)?(?:todav[ií]a |a[uú]n )?no he ([\p{L} ]+)$/iu)
  if(negativa){
   const j=cierre53('He '+negativa[2],p.pasos.map(x=>x.texto))
   if(j===null)return null
   const paso=p.pasos[j]
   if(!paso)return ambiguo(p)
   if(!paso.hecho)return salida('Sigue pendiente '+cita(paso.texto)+'.')
   if(!negativa[1])return duda('Antes marcaste '+cita(paso.texto)+' como hecho. ¿Quieres corregirlo?')
   const depende=p.pasos.find(x=>x.hecho&&p.enlaces.some(([a,b])=>a===paso.id&&b===x.id))
   if(depende)return conflicto('También figura como hecho '+cita(depende.texto)+', que requiere '+cita(paso.texto)+'. ¿Qué pasó primero?')
   paso.hecho=false
   return salida('Volví a marcar '+cita(paso.texto)+' como pendiente en este plan.','correccion')
  }
  const cierre=t.match(/^(?:para el final|para lo [uú]ltimo|para terminar|para despu[eé]s|de [uú]ltimo)[, ]+(?:dej[eé]|dejo|reserv[eé]|puse|guard[eé]|prefiero|quiero|voy a) (.+)$/iu)
  if(cierre&&inf.test(cierre[1]))return insertar(p,api,fraccionar(cierre[1]).pasos,{})
  // Volver a una acción ya nombrada por participio o por complemento.
  const tras=t.match(/^(una vez(?: que)?|despu[eé]s de|luego de|tras) (.+?)[, ]+(?:voy a|vamos a|debo|tengo que|me toca|quiero|pienso|planeo) (.+)$/iu)
  if(tras){
   const ref=api.resolver(p,tras[2])
   if(ref){
    const xs=fraccionar(tras[3]).pasos
    if(!xs.every(x=>inf.test(x)||accion53(x).verbo))return ambiguo(p)
    const resultado=insertar(p,api,xs,{ref})
    if(n(tras[1]).startsWith('una vez')&&['correccion','verificada'].includes(resultado.evento)){
     const siguiente=p.pasos[p.pasos.indexOf(ref)+1]
     if(!p.enlaces.some(([a,b])=>a===ref.id&&b===siguiente.id))p.enlaces.push([ref.id,siguiente.id])
    }
    return resultado
   }
  }
  const cambio=sustitucion(t)
  if(cambio)return modificar(p,api,cambio)
  const movimiento=mover(p,api,t)
  if(movimiento)return movimiento
  const fin=cerrar(p,api,t)
  if(fin)return fin
 }
 if(/\b(?:si|sin|no|pero|antes de|necesito para|despues de (?!eso\b|esto\b)|luego de (?!eso\b|esto\b)|me falta|me frena|para poder|es obligatorio|tiene que|tienen que|es imprescindible|es necesario|debe ir|han de|ya|termine|hice|complete)\b/.test(n(t))||
   /^(?:para .+ (?:necesito|tengo que|debo|hay que|me hace falta)|(?:tengo que|necesito|debo|hay que) .+ para |(?:quiero|necesito) que |pensemos juntos|vamos a trabajar juntos|quiero .+[.:,] (?:para eso,? )?primero )/iu.test(t))return null
 const f=enumerar(t)
 if(!f)return null
 const lista=f.pasos
 if(lista.length>8)return limite()
 if(lista.some(x=>x.length<2))return salida('Me faltan las acciones completas. ¿Cómo se llama cada paso?','faltan')
 if(!lista.every(valido))return ambiguo(p)
 if(lista.length===1&&!inf.test(lista[0])&&!accion53(lista[0]).verbo)return null
 if(!hay){
  if(f.luego)return null
  const xs=lista.map((texto,i)=>({texto,id:i+1,hecho:false}))
  const mencion=!f.orden&&lista.length>=3
  const salida=organizar(p,api,xs,'verificada',!f.orden&&!mencion)
  if(mencion&&salida.evento==='verificada')salida.texto='Anoté los pasos en el orden en que los mencionaste.\n'+salida.texto
  return salida
 }
 if(f.luego||lista.length===1&&f.primero)return insertar(p,api,lista,{inicio:f.primero})
 const xs=lista.map(t=>p.pasos.find(x=>clave(x.texto)===clave(t))??api.resolver(p,t))
 if(xs.every(Boolean)&&lista.length===p.pasos.length)return organizar(p,api,xs,'correccion',!f.orden&&lista.length<3)
 return duda('¿Quieres añadir esas acciones al plan o empezar otro? Conservo el plan actual.')
}

export function acciones53(t,p,api){
 if(typeof t!=='string'||!t||t.length>900||/[¿?/'"«»“”\p{C}]/u.test(t))return null
 t=limpiar(t).replace(/^(?:y|pues|oye|por favor)[, ]+/iu,'')
 if(/^(?:que|cual|cuales|como|cuando|por que|donde|en que|dime|recuerdame|repite|repiteme|cuanto|quien|si|nunca|me falta|me frena|a donde|pensemos juntos|supongamos)\b/.test(n(t)))return null
 const copia={...p,pasos:p.pasos.map(x=>({...x})),enlaces:p.enlaces.map(x=>[...x])}
 const res=ejecutar(t,copia,api)
 if(res&&['verificada','correccion'].includes(res.evento))Object.assign(p,copia)
 return res
}
