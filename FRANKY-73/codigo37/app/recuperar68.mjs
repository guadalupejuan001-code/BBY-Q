import {funcionesAdicionales68} from './transferir68.mjs'
// Semántica local. Separa identificar el referente, seleccionar un predicado
// y comprobar qué argumentos están respaldados por la definición vigente.
import {normal59 as n,raiz59} from './indice59.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {reservado24} from './aprender24.mjs'
import {sinRegistro45} from './habla45.mjs'
import {definiciones57} from './memoria28.mjs'
import {interpretar68,similar68,lemas68,limpiar68,marcas68,hay68} from './intencion68.mjs'
import {conjugar56,flexionNueva59} from './verbos56.mjs'
const contiene=hay68
const sinArt=x=>n(x).replace(/^(?:el|los|la|las|un|una|unos|unas|mi|mis|al|del|su|sus|tu|tus) /,'')
const plural=x=>n(sustantivo56(x)?.basePlural||'')
const separar=s=>s.normalize('NFC').toLowerCase().replace(/[«»“”"']/g,'').replace(/[,;.!? ]+$/g,'').trim()
const util=x=>x?.replace(/\s+/g,' ').trim()
const verbosAccion=v=>lemas68(v).filter(a=>!['ser','estar','decir','querer','tener','hacer','haber','ir'].includes(a))
const compatible=(a,b)=>a&&b&&similar68(a,b)
function analizarDefinicion(texto){
 const d=separar(texto)
 const x=d.replace(/^es /,'').match(/^(?:(.*?) (?:que (?:se (?:usa|utiliza) para |sirve para |permite |puede |tiene la funcion de )?|para |destinad[ao] a |cuya funci[oó]n es )|(?:sirve para |se usa para |permite |usad[ao] para )?)([\p{L}]+)(?: (.+))?$/u)
 if(!x)return null
 const v=x[2]
 let verbo=/(?:ar|er|ir)$/.test(v)?v:verbosAccion(v)[0]
 if(!verbo||!x[1]&&!/^(?:sirve para |se usa para |permite |usad[ao] para )/.test(d)&&v!==verbo)return null
 return {clase:x[1]||'',verbo,objeto:x[3]||''}
}
function descomponer(f){
 const def=f.def||[f.verbo,f.objeto].join(' ')
 const af=analizarDefinicion(def)
 const verbo=f.verbo||af?.verbo||''
 const objeto=util(f.verbo?f.objeto:af?.objeto)||''
 const clase=sinArt(f.clase||af?.clase||'')
 const tema=f.singular||f.nombre
 const nombres=[...new Set([n(tema),n(f.plural),plural(tema)])].filter(Boolean)
 const corto=typeof f.nombre==='string'?n(f.nombre):''
 if(corto&&!nombres.includes(corto))nombres.push(corto)
 const fuente=f.cadena?.at(-1)?.def||def
 const negado=f.negado||/\b(?:sin|no|nunca|ni|salvo|excepto|menos|quizas|tal vez)\b/.test(n(fuente))
 const acciones=[]
 if(verbo&&!negado&&!f.ciclo){
  const partes=objeto.split(/ (?:y|e|pero tambi[eé]n) (?=[\p{L}]+ )/u)
  acciones.push({verbo,objeto:partes.shift()})
  for(const parte of partes){
   const [v,...r]=parte.split(' ')
   const segundo=verbosAccion(v)[0]||(/(?:ar|er|ir)$/.test(v)?v:null)
   if(segundo&&r.length&&!/^(?:el|la|los|las|una?)$/.test(v))acciones.push({verbo:segundo,objeto:r.join(' ')})
   else acciones.at(-1).objeto+=' y '+parte
  }
 }
 return {k:n(tema),nombres,tema,def,fuente,clase,acciones,personal:f.personal,negado,ciclo:f.ciclo,herencia:f.cadena?.length>1?f.cadena.map(g=>g.singular).join(' → '):''}
}
const otras=funcionesAdicionales68().map(f=>descomponer({singular:f.nombre,...f}))
const instrucciones=[
 'FRANKY 70 · Recuperar una idea al cambiar la pregunta',
 'Enséñame un uso. «En mi taller una dova es una pinza que sujeta las láminas».',
 'Prueba «¿Qué sujetan las dovas?», «¿Y para qué sirven?» o «¿Cómo lo sabes?».',
 'Para localizar una herramienta, dime la tarea. «¿Qué usarías para sujetar las láminas?».',
 'Puedo aceptar un verbo propio del hilo. «Cuando digo prensar aquí quiero decir sujetar».',
 'Usa /razon68 para ver la definición detrás de la última respuesta disponible. /nuevo limpia el hilo.',
 'Para conservar una asociación aceptada por la memoria anterior di «Guarda mis asociaciones». Los verbos locales solo duran este hilo.',
 'Para aprender dos sentidos personales por contexto, usa /aprende67 y después /guardar67. /ayuda67 muestra ejemplos.'
].join('\n')
function declaradas(q){
 const salida=[]
 if(/[¿?]/.test(q))return salida
 for(const p of q.split(/[.;!]+/)){
  const reservado=p.toLowerCase().match(/^\s*(?:en|según) [\p{L} ]+?[«“"]([\p{L}]+)[»”"] (?:quiere decir|significa) ([\p{L} ]+)$/u)
  const s=separar(reservado?reservado[1]+' significa '+reservado[2]:p).replace(/,/g,'').replace(/^(?:no |corrijo |rectifico |me equivoqu[eé] |recuerda que |aprende que |te enseño que |ahora )/,'')
  if(!s||/^(?:si |sup[oó]n |imagina |quiz[aá] |tal vez |qu[eé] |c[oó]mo |d[oó]nde |cu[aá]l |ser[ií]a )/u.test(s))continue
  const a=s.match(/^(?:(?:en |para |seg[uú]n |dentro de |aqu[ií] en )[\p{L} ]{2,54}? |cuando (?:yo )?dig[oa] )?(?:una? |el |la |las |los |la palabra |el t[eé]rmino )?([\p{L}]{2,25}(?: [\p{L}]+)?) (?:es|son|significa[n]?|quiere decir|me refiero a|sirve para|se usa para) ([\p{L}\d ]{3,160})$/u)
  const b=s.match(/^(?:[\p{L} ]{2,50}? )?(?:llaman|llamamos|llamo|le decimos|le dicen|llamaremos) ([\p{L}]{2,28}) a (una? [\p{L}\d ]{3,150})$/u)
  const z=b||a
  if(!z||/^(?:esto|eso|que|no|si|cual|quien|cuando|donde|como|yo|ella|el|la|lo|un|una|solo|todo|este|esta)(?: |$)/.test(n(z[1])))continue
  salida.push({tema:z[1],v:z[2],alias:!!b})
 }
 return salida
}
const vaciar=s=>s.replace(/^(?:la|el|los|las|mi|su|una?|tu|mis|sus) /,'')
function evidencia(f){
 return 'Usé '+(f.personal?'tu definición de «'+f.tema+'»':'una función registrada para «'+f.tema+'»')+'. '+(f.herencia?'Seguí '+f.herencia+'. ':'')+'La pista fue «'+f.fuente+'».'
}
function uso(a){return util(a.verbo+' '+a.objeto)}
function numeral(s){return /^(?:un|una)$/.test(s)?1:cantidad56(s)}
function numero(f,t){
 const m=n(f.def).match(/\b(?:con|tiene|lleva|consta de|contiene|incluye|trae|guarda|tiene en total) (\w+) ([a-zñ]+)/)
 if(!m||!/\bcuant[oa]s\b/.test(t)||/\b(?:no|falta|faltan|excepto|quedan|borr\w*|agreg\w*|perdi\w*|sin|mas|menos|retir\w*|rompi\w*|si|sobra\w*|quita\w*)\b/.test(t))return
 const u=sustantivo56(m[2])
 if(!u||!contiene(t,n(u.basePlural)))return
 const p=t.split(' '),i=p.findIndex(x=>f.nombres.includes(x))
 const a=numeral(m[1]),b=numeral(p[i-1]||'')
 if(!a||!b||a*b>1e6||p.filter(x=>numeral(x)!==null).length!==1)return
 return 'Hay '+(a*b)+' '+(a*b===1?u.baseSingular:u.basePlural)+'. Cada '+f.tema+' tiene '+a+'. '+b+' × '+a+' = '+(a*b)+'.'
}
function fraseVerbal(a,plural){
 const v=conjugar56(a.verbo,'presente',3,plural?'plural':'singular')||flexionNueva59(a.verbo,'presente',3,plural?'plural':'singular')
 if(!v)return 'Su función es '+uso(a)+'.'
 return v.charAt(0).toUpperCase()+v.slice(1)+' '+a.objeto+'.'
}
const coincide=(t,f)=>f.nombres.some(k=>contiene(t,k))
const partesLargas=q=>q.split(/[.?!¿¡;]+/).filter(x=>x.trim()).length>1
function preguntaAfirmativa(t){
 return !/\b(?:que|como|cual|cuales|cuando|quienes|quien|donde|cuanto|cuanta|cuantos|cuantas)\b/.test(t)||/^(?:es cierto|es verdad|me confirmas|seguro|puedo asegurar|significa|entonces|puede ser) que /.test(t)
}
function respuestaAtributo(f,campo){
 const patrones={material:/\b(?:de|en|material) (metal|acero|madera|papel|vidrio|aluminio|oro|plastico|tela|cuero|lana|cristal|carton|piedra|hierro|algodon|cobre|goma|barro)\b/,color:/\b(?:roja?|rojo|verde|amarill[oa]|azul|blanc[oa]|negro|negra|rosa|gris|violeta|naranja|marron|morado|morada)\b/,peso:/\b\d+ (?:kg|kilos?|kilogramos?|gramos?)\b/,precio:/\b\d+ (?:euros?|pesos?|dolares?)\b/}
 const dato=patrones[campo]?.exec(n(f.def.split(/ (?:que|para) /)[0]))
 if(dato&&!f.negado)return 'El dato de '+campo+' que diste es «'+(dato[1]||dato[0])+'».'
 return 'No sé '+(campo==='capacidad'?'cuántas unidades caben en':campo==='material'?'de qué material está hecho':'cuál es el '+campo+' de')+' «'+f.tema+'». Ese dato no se deduce de su definición.'
}
function esUsoPersonal(f){return f.personal&&f.acciones.length>0}
export function crearRecuperacion68({red,estado={},perfil={}}){
 let claves=[],pendientes=[],ultimo=null
 const ajustes=new Map(),locales=new Map(),equivalencias=new Map(),descartadas=new Map()
 function soltar(){claves=[];pendientes=[];ultimo=null}
 function borrar(){soltar();locales.clear();equivalencias.clear();descartadas.clear();ajustes.clear()}
 function consulta(){
  const m=new Map()
  for(const x of red.conceptos()){
   const f=descomponer(x)
   if(f.k&&(!m.has(f.k)||f.personal))m.set(f.k,f)
  }
  for(const f of otras)if(!m.has(f.k))m.set(f.k,f)
  for(const [k,x] of locales){
   // Una corrección de la memoria general prevalece sobre una copia del hilo.
   if(!m.get(k)?.personal)m.set(k,x)
  }
  for(const [k,x] of ajustes)if(m.get(k)?.fuente===x.anterior)m.set(k,x.nuevo)
  return [...m.values()]
 }
 function responder(f,r,operacion,razon,pruebas=''){
  claves=[f.k];pendientes=[]
  ultimo={k:f.k,operacion,razon:razon||evidencia(f),fuente:f.fuente}
  return r+(pruebas?' '+ultimo.razon:'')
 }
 function turno(q){
  const r=atender(q)
  if(!r&&(/[?¿]/.test(q)||/^(?:cambiemos de tema|otra cosa|dime|explica|quien|como|cuanto|que) /.test(n(q))))soltar()
  return r
 }
 function atender(q){
  if(q==='/ayuda68')return instrucciones
  if(q==='/razon68')return ultimo?ultimo.operacion+'. '+ultimo.razon:'No tengo una respuesta reciente de este módulo para justificar.'
  if(q.startsWith('/')||q.length>620||reservado24(q)||sinRegistro45(q)){soltar();return null}
  const {t,p,duda,tipo,campo,verbos,por}=interpretar68(q)
  // Si el mismo turno contiene el dato y la pregunta, se razona con una
  // definición temporal sin desplazar la que ya estaba guardada.
  const compuesta=q.match(/^([^?¿!]{5,220}?)[.;]\s*(¿[^¿?]{3,210}\?)$/u)
  if(compuesta&&!/\b(?:no|si|nunca|quizas|tal vez|podria|supongamos|imagina|corrijo)\b/.test(n(compuesta[1]))){
   const defs=declaradas(compuesta[1])
   const pregunta=interpretar68(compuesta[2])
   if(defs.length===1&&['accion','uso','significado'].includes(pregunta.tipo)&&!/\b(?:no|nunca|sin|ni)\b/.test(pregunta.t)){
    const f=descomponer({singular:defs[0].tema,personal:true,def:defs[0].v})
    if(f.acciones.length===1&&(!pregunta.verbos.length||pregunta.verbos.some(v=>compatible(v,f.acciones[0].verbo)))&&(coincide(pregunta.t,f)||pregunta.t.split(' ').length<=3)){
     soltar()
     return 'En ese ejemplo, «'+f.tema+'» sirve para '+uso(f.acciones[0])+'.'
    }
   }
  }
  if(!/[¿?]/.test(q)&&claves.length===1){
   const cambio=q.toLowerCase().trim().match(/^(?:no[, ]+ahora|corrijo[, ]+ahora|rectifico[, ]+ahora|corrijo|en realidad|me equivoqu[eé])[, ]+([\p{L}]+) ([\p{L} ]{2,94})[.!]?$/u)
   if(cambio&&!/\b(?:si|sin|nunca|ni|no|salvo|o|quizas|algunas|tal vez)\b/.test(n(cambio[2]))){
    const f=consulta().find(x=>x.personal&&x.k===claves[0])
    if(f&&f.acciones.length===1&&verbosAccion(cambio[1]).includes(f.acciones[0].verbo)){
     const nuevo={...f,acciones:[{...f.acciones[0],objeto:cambio[2]}]}
     nuevo.def=nuevo.fuente=util((f.clase?'un tipo de '+f.clase+' para ':'')+uso(nuevo.acciones[0]))
     ajustes.set(f.k,{anterior:ajustes.get(f.k)?.anterior||f.fuente,nuevo})
     descartadas.delete(f.k)
     return responder(nuevo,'Actualicé el uso de «'+f.tema+'» en este hilo. Ahora sirve para '+uso(nuevo.acciones[0])+'.','Seguí la corrección de la última acción')
    }
   }
  }
  if(/\b(?:no (?:estoy preguntando|pregunto|hablo|me refiero)|olvida (?:la|el) anterior)\b/.test(t)){
   soltar()
   if(partesLargas(q)&&p!==t&&!/\bno\b/.test(p))return atender('¿'+p+'?')
   return null
  }
  const eq=q.toLowerCase().replace(/[«»"]/g,'').match(/^(?:cuando (?:yo )?digo |en (?:este|mi) (?:taller|proyecto|cuento)[, ]+)([\p{L}]{2,24}(?:ar|er|ir))(?: aqu[ií])?[, ]+(?:quiero decir|significa|es lo mismo que|equivale a) ([\p{L}]{2,24}(?:ar|er|ir))[.!]?$/u)
  if(eq&&eq[1]!==eq[2]&&equivalencias.size<32){
   if(equivalencias.has(eq[2]))return 'Necesito una acción de referencia sin otra equivalencia local.'
   equivalencias.set(eq[1],eq[2])
   return 'En este hilo entenderé «'+eq[1]+'» como «'+eq[2]+'». Lo aplicaré al preguntar por otros objetos.'
  }
  // Una refutación suspende la asociación en este hilo. Nunca se promueve
  // a corrección permanente sin una definición y una petición de guardado.
  const negadas=q.split(/[.?!¿¡;]+/).map(limpiar68).filter(x=>/\b(?:ya no|no|nunca|jamas) [a-zñ]+/.test(x)&&!/\b(?:si|no se|no recuerdo|no quiero|no me|no te|no sirve|no tengo|no hace|no falta|no conozco|no expliques|no entiendo|quiza|creo)\b/.test(x))
  if(negadas.length&&!/^\s*¿/.test(q)){
   for(const x of negadas){
    const partes=x.split(/\b(?:no|nunca|jamas) /),predicado=(partes.at(-1)||'').replace(/^(?:es para |es un[a]? \w+ (?:para |que )|se usa para |sirve para )/,'')
    const vs=verbosAccion(predicado.split(' ')[0])
    if(!vs.length)continue
    const candidatas=consulta().filter(f=>f.personal&&coincide(partes.slice(0,-1).join(' '),f))
    for(const f of candidatas){
     const a=f.acciones.find(z=>vs.some(v=>compatible(v,z.verbo)))
     if(!a)continue
     const pista=marcas68(predicado.split(' ').slice(1).join(' '))
     if(pista.size&&![...pista].every(w=>marcas68(a.objeto).has(w)))continue
     descartadas.set(f.k,f.fuente)
     soltar()
     return 'Esa negación contradice el uso anterior de «'+f.tema+'». Lo dejo en duda en este hilo. ¿Cuál es la función correcta?'
    }
   }
  }
  if(!duda){
   const defs=declaradas(q)
   if(defs.length){
    soltar()
    for(const {tema,v} of defs){
     const f=descomponer({singular:tema,personal:true,def:v})
     claves.push(f.k)
     descartadas.delete(f.k)
     ajustes.delete(f.k)
     if(locales.size<32||locales.has(f.k))locales.set(f.k,f)
    }
    return null
   }
   if(!/^(?:gracias|ok|vale|va|aj[aá]|bien|entendido|si|perfecto|eso es|guarda mis asociaciones)$/.test(t))soltar()
   return null
  }
  if(por&&ultimo&&/^(?:por que|como lo sabes|como lo (?:supiste|averiguaste|comprobaste|dedujiste)|de donde (?:sacaste eso|lo sacaste)|en que te basas|que pista usaste|como llegaste a eso)$/.test(p)){
   const f=consulta().find(x=>x.k===ultimo.k)
   if(f&&f.fuente===ultimo.fuente)return ultimo.razon
   soltar();return null
  }
  if(/\b(?:reglas?|que clase de|que es .* y cuando|que hora|de que color seria|que color seria|cuantas letras|pronuncia|traduce|deletrea|compara|diferencia|en comun|relacion hay|relacion tienen|analogia|metafora|patron|abstrae|repite exactamente|rima|primera letra|plural de|singular de|conjuga|que tiempo|infinitivo|que verbo|cuantos caracteres|haz una frase|en una frase|no me digas|no respondas|no quiero que|no expliques|olvida|si en vez de|supongamos que|imagina que|hipotesis|si fuera|si tuviera otra funcion)\b/.test(t)){soltar();return null}
  const historial=typeof estado==='function'?estado():estado
  const conocidas=definiciones57(historial,perfil)
  const hayDatos=claves.length||locales.size||conocidas.length
  if(!hayDatos&&tipo!=='accion'&&!equivalencias.size)return null
  // Recuperar un verbo inventado a partir del infinitivo o su flexión.
  for(const [verbo,lema] of equivalencias){
   if(t.split(' ').some(w=>w===n(verbo)||['singular','plural'].some(num=>w===n(flexionNueva59(verbo,'presente',3,num))))){
    if(!tipo&&/\b(?:significa|decir|hacer)\b/.test(t))return 'En este hilo «'+verbo+'» significa «'+lema+'».'
    verbos.unshift(lema)
   }
  }
  const meter=/\b(?:meto|meter|meteria|introducir|pongo|poner|colocar)\b/.test(p)&&/\b(?:ahi|alli|dentro|en|aqui|le)\b/.test(p)
  if(meter)verbos.unshift('guardar')
  if(!tipo&&/\b(?:contiene|dentro|adentro|interior)\b/.test(p))verbos.unshift('guardar')
  if(!tipo&&!verbos.length&&!/\b(?:cuantas?|cuantos?|va a hacer|haria|haran|haras|hace|quedo|que puedo|con que|de que sirve|para que)\b/.test(p))return null
  const todas=consulta()
  let explicitas=todas.filter(f=>f.personal&&coincide(t,f))
  if(explicitas.length===1&&/(?:ar|er|ir)$/.test(explicitas[0].k)&&/\b(?:va a hacer|voy a hacer|haran|haria|accion|significa|quiere decir|hacer)\b/.test(p)){
   const f=explicitas[0]
   if(!f.negado&&/^\p{L}+(?:ar|er|ir)(?: |$)/u.test(f.def))return responder(f,'En tu relato, «'+f.tema+'» significa «'+f.def+'».','Recuperé el sentido del verbo que enseñaste',null,por)
  }
  const foco=todas.filter(f=>claves.includes(f.k))
  
  const acciones=verbos.map(v=>equivalencias.get(v)||v)
  const coincidencias=(f)=>f.acciones.filter(a=>acciones.some(v=>compatible(a.verbo,v)))
  if(!explicitas.length&&hayDatos){
   const alusion=foco.filter(f=>f.clase&&(contiene(t,f.clase)||contiene(t,plural(f.clase))))
   if(alusion.length)explicitas=alusion
  }
  const temas=marcas68(t)
  const incluyeObjeto=a=>[...marcas68(a.objeto)].filter(w=>temas.has(w))
  const indagacion=tipo==='inversa'||/^(?:donde|cuales|cual|quien|quienes) /.test(p)||!explicitas.length&&/\b(?:que|cual|quien) (?:de|me|lo|la|us\w*|puedo|necesito)\b/.test(p)
  if(!explicitas.length&&hayDatos&&/^(?:que|cual|cuales|con cual|con que) /.test(p)&&/\b(?:sirv\w+ para|puedo usar para|us\w* para|necesito para|me sirve|me conviene)\b/.test(p)&&!/\b(?:no|sin|nunca|ni)\b/.test(t)){
   const asunto=marcas68(p.split(/\bpara\b/).at(-1))
   const opciones=todas.filter(f=>f.personal&&descartadas.get(f.k)!==f.fuente).flatMap(f=>f.acciones.map(a=>({f,a}))).filter(({a})=>{
    const detalles=[...asunto].filter(x=>!p.split(' ').some(token=>raiz59(token)===x&&verbosAccion(token).some(v=>compatible(v,a.verbo))))
    return detalles.length&&detalles.every(x=>marcas68(a.objeto).has(x))
   })
   if(opciones.length===1){
    const {f,a}=opciones[0]
    return responder(f,'Puedes usar «'+f.tema+'» para '+uso(a)+'.','Comparé la tarea con las funciones que me enseñaste',null,por)
   }
  }
  if(!explicitas.length&&(indagacion||/^que [a-zñ]+ (?:el|la|los|las) .+ (?:con|a|y) /.test(p))&&hayDatos&&acciones.length&&!/\b(?:no|sin|nunca|ni)\b/.test(t)){
   const candidatos=todas.filter(f=>f.personal&&descartadas.get(f.k)!==f.fuente).flatMap(f=>coincidencias(f).map(a=>({f,a,puntos:incluyeObjeto(a).length}))).filter(x=>x.puntos>0).sort((a,b)=>b.puntos-a.puntos)
   if(candidatos.length){
    const {f,a,puntos}=candidatos[0]
    if(/^(?:que|cual) .+ (?:con|a|y) /.test(p)&&[...marcas68(p)].some(w=>!marcas68(a.objeto).has(w)&&!p.split(' ').some(token=>raiz59(token)===w&&lemas68(token).some(v=>acciones.includes(v)))))return null
    if(candidatos.some(x=>x.puntos===puntos&&x.f.k!==f.k))return 'Hay más de una opción compatible. ¿Qué otra propiedad debe tener?'
    return responder(f,'Por tu descripción, «'+f.tema+'» sirve para '+uso(a)+'.','Busqué la herramienta a partir de la función',null,por)
   }
  }
  if(!explicitas.length&&tipo==='accion'&&t.split(' ').length<=9){
   const fijas=todas.filter(f=>!f.personal&&coincide(t,f)&&coincidencias(f).length&&!foco.some(y=>contiene(y.clase,f.k)))
   if(fijas.length===1&&!/\b(?:si|no|sin|ayer|mañana|antes|despues|como|por que|para que|puedo|cuando|cambia)\b/.test(t)&&p.split(' ').length<9&&/^(?:que|cual) /.test(p))explicitas=fijas
  }
  const elipsis=!explicitas.length
  if(elipsis){
   if(!foco.length)return null
   if(pendientes.length&&/\b(?:primer[oa]?|segund[oa]|ultim[oa]|otr[oa])\b/.test(t)){
    const k=/\bprimer/.test(t)?pendientes[0]:pendientes.at(-1)
    explicitas=foco.filter(f=>f.k===k)
   }else{
    const pertinentes=foco.filter(f=>coincidencias(f).length)
    explicitas=pertinentes.length?pertinentes:foco
   }
  }
  if(explicitas.length>1){
   if(elipsis&&partesLargas(q)&&!acciones.length)return null
   if(!elipsis&&/\b(?:y que|ambos|ambas|cada uno|cada una|los dos|las dos)\b/.test(t)&&!/\b(?:no|sin|ni|nunca|o)\b/.test(t)&&explicitas.every(f=>descartadas.get(f.k)!==f.fuente&&coincidencias(f).length===1)){
    claves=explicitas.map(f=>f.k)
    ultimo=null
    return explicitas.map(f=>'«'+f.tema+'» sirve para '+uso(coincidencias(f)[0])+'.').join(' ')
   }
   const filtradas=explicitas.filter(f=>coincidencias(f).length)
   if(filtradas.length===1&&!/\b(?:ambos|las dos|los dos)\b/.test(t))explicitas=filtradas
   else if(acciones.length||tipo==='uso'){
    const opciones=filtradas.length?filtradas:explicitas
    claves=pendientes=opciones.map(x=>x.k)
    ultimo=null
    return 'Veo varias posibilidades. ¿Te refieres a '+opciones.map(x=>'«'+x.tema+'»').join(' o ')+'? Necesito distinguir los objetos.'
   }else return null
  }
  const f=explicitas[0]
  if(!f)return null
  if(!f.personal&&(!f.acciones.length||!acciones.length))return null
  if(descartadas.get(f.k)===f.fuente){
   soltar()
   return 'El uso anterior de «'+f.tema+'» quedó en duda. Necesito que me indiques el correcto.'
  }
  if(elipsis){
   if(tipo==='significado'&&!/\b(?:eso|aquello|uno|una|esa|ese|cable|objeto)\b/.test(p))return null
   // Un sustantivo nuevo explícito no hereda una definición solo por cercanía.
   const indicios=/\b(?:eso|esos|esa|ese|esas|esto|este|estas|esto|ellos|ellas|ello|ambos|ambas|su|sus|uno|una|aquello|cosa|cosas|pieza|piezas|elementos|aparato|aparatos|objeto|objetos|extremos|partes|componente|componentes|conector|dos|le|lo|la|los|las|usarlo|usarlos|utilizarlo|utilizarlos|me|sirve|sirven|otro|otra)\b/.test(p)
   const sust=p.match(/\b(?:el|la|los|las|esa|ese|un|una|mi|mis|estos|estas) ([a-zñ]+)(?:$| (?:para|que|de|en|con|del|a)\b)/)
   const permitido=sust&&(/^(?:uso|funcion|tarea|que|otro|otra|dos|extremos|parte|piezas?|cosas?|aparatos?|objetos?|conector|elementos?|nombre|trabajo|proposito|utilidad|dato|proyecto|conexi[oó]n|medida|definicion|instalo|ocupo|necesito|uso|usarias|utilizo|usan|hago|principal)$/.test(sust[1])||f.acciones.some(x=>contiene(n(x.objeto),sust[1]))||contiene(f.clase,sust[1])||lemas68(sust[1]).length)
   if(sust&&!permitido)return null
   if(!indicios&&p.split(' ').length>7&&!coincidencias(f).length)return null
   if(tipo==='atributo'&&campo!=='capacidad'&&!/\b(?:su|sus|tiene|tienen|es|son|lo|la|el|ellos|ellas)\b/.test(p))return null
  }
  if(f.ciclo)return null
  if(tipo==='atributo'&&(!/[¿?]/.test(q)&&!/^dime |^que |^de que /.test(t)||campo==='color'&&f.clase.match(/\b(?:roj[oa]|verde|azul|naranja|gris|negr[oa]|morado|rosa|amarill[oa])\b/)||campo==='material'&&esUsoPersonal(f)&&!/\b(?:madera|hierro|acero|metal|papel|carton|vidrio|plastico)\b/.test(n(f.def))&&!elipsis))return null
  // Para un envase cuyo contenido ya está cuantificado, 'caben' puede requerir
  // recorrer más de una relación. Ceder la consulta deja al cálculo previo
  // tanto el desglose como la restauración de supuestos temporales.
  if(campo==='capacidad'&&!f.acciones.length&&n(f.def).split(' ').some(w=>!/^(?:un|una)$/.test(w)&&cantidad56(w)>0))return null
  if(campo&&f.personal)return responder(f,respuestaAtributo(f,campo),'Busqué el atributo solicitado',null,por)
  if(/\bcuant[oa]s?\b/.test(t)){
   // Las relaciones de composición sin acción pertenecen al cálculo de la 57.
   // Al resolverlas allí se conserva la regla para variar la cantidad en el turno siguiente.
   if(!f.acciones.length)return null
   const r=numero(f,t)
   return r?responder(f,r,'Multipliqué las unidades por elemento por el número de elementos',null,por):null
  }
  if(f.negado){
   if(!elipsis&&acciones.length&&/\bno\b/.test(n(f.def))&&!/\b(?:no tiene|sin)\b/.test(n(f.def)))return responder(f,'La descripción fue «'+f.def+'». No puedo dar por afirmada una función que está negada.','Revisé una negación')
   return null
  }
  if(!elipsis&&/\b(?:que no|cual no|que nunca)\b/.test(p))return responder(f,'Conozco el uso que me enseñaste, pero eso no me permite enumerar lo que no hace.','Una función no implica prohibiciones')
  if(/\b(?:no|nunca|tampoco|ni)\b/.test(p)&&!/\b(?:no recuerdo|no se|no me acuerdo)\b/.test(p))return null
  if(!f.acciones.length){
   if(f.personal&&tipo==='significado'&&!elipsis&&/^[\p{L}]+(?:ar|er|ir)$/u.test(f.tema))return responder(f,'Según tu explicación, «'+f.tema+'» quiere decir «'+f.def+'».','Consulté el término')
   return null
  }
  if(!elipsis&&/^(?:que|cual) (?:meto|pongo|guardo|introduzco|llevo) (?:dentro de |en )/.test(p)){
   const objeto=f.acciones.find(a=>compatible(a.verbo,'guardar')||compatible(a.verbo,'transportar'))
   if(objeto?.objeto)return responder(f,'Según tu definición, sirve para '+uso(objeto)+'.','Identifiqué qué se coloca dentro del objeto',null,por)
  }
  const afines=coincidencias(f)
  if(/\b(?:vaci[oa]s?|sin nada)\b/.test(t)&&f.acciones.some(a=>compatible('guardar',a.verbo)))return responder(f,'Si está vacío, no contiene nada en ese momento. Su función habitual es '+f.acciones.map(uso).join(' y ')+'.','Distinguí su estado de su uso')
  if(!tipo&&afines.length===1&&/\b(?:adentro|interior|dentro)\b/.test(p))return responder(f,'Sirve para '+uso(afines[0])+'. No sé qué contiene ahora.','Separé el uso de la observación actual')
  if(meter&&afines.length===1)return responder(f,'Puedes poner '+afines[0].objeto+' ahí, según el uso que me enseñaste.','Busqué qué se guarda en el objeto',null,por)
  if(tipo==='accion'&&!afines.length){
   if(elipsis||!f.personal||!/^que |^cuales? |^con que |^a que /.test(p))return null
   return responder(f,'No me consta esa acción. Lo que sí me enseñaste sobre «'+f.tema+'» es que sirve para '+f.acciones.map(uso).join(' y ')+'.','La acción solicitada difiere de la registrada')
  }
  if(tipo==='significado'&&!afines.length&&!elipsis&&f.personal)return responder(f,'Según tu definición, «'+f.tema+'» significa «'+f.def+'».','Recuperé el significado',null,por)
  if(!afines.length&&tipo!=='uso'&&tipo!=='inversa'&&!(tipo==='significado'&&elipsis))return null
  if(tipo==='inversa'&&!afines.length)return null
  if(elipsis&&tipo==='uso'&&/\b(?:en que|para que) (?:sirve|sirven|usamos|necesito|utilizo) [a-zñ]+$/.test(p)&&!/\b(?:esto|estas|esa|eso|ellos|ellas|este|aqui|uno|dos|exactamente|entonces|realmente)$/.test(p))return null
  const usar=afines.length?afines:f.acciones
  if(usar.some(a=>!a.objeto)&&tipo==='accion')return responder(f,'Sé que sirve para '+usar.map(a=>a.verbo).join(' y ')+', pero me falta sobre qué actúa.','Falta el objeto de la acción')
  const accion=usar.map(uso).join(' y ')
  const pluralidad=contiene(t,f.nombres[1])||/\b(?:estos|estas|esos|esas|ellos|ellas|varios|varias|ambos|hacen|unen|sirven)\b/.test(p)||p.split(' ').some(w=>/n$/.test(w)&&verbosAccion(w).some(v=>compatible(v,usar[0].verbo)))
  let salida
  if(preguntaAfirmativa(p)&&afines.length&&tipo==='accion'&&!/^(?:nombra|indica|dime) /.test(p)){
   const tema=new Set([...f.nombres.flatMap(x=>[...marcas68(x)]),...marcas68(f.clase),...usar.flatMap(a=>[...marcas68(a.objeto)])])
   const extras=[...marcas68(p)].filter(w=>!tema.has(w)&&!p.split(' ').some(token=>raiz59(token)===w&&lemas68(token).some(v=>acciones.includes(v)))&&!/^(?:cierto|verdad|seguro|entonces|exactamente|puedo|realmente|tambien|ahi|sirve)$/.test(w))
   salida=extras.length?'No puedo confirmar eso. La función que tengo registrada es '+accion+'.':'Según la definición, sirve para '+accion+'.'
  }else if(afines.length===1&&f.personal&&!f.herencia&&tipo==='accion'&&!/\b(?:ayer|mañana|antes|ahora|podria|habria|si|dicen|voy|hice|hizo)\b/.test(p))salida=fraseVerbal(usar[0],pluralidad)
  else salida=(f.personal?'Según tu definición, ':'Un uso posible de «'+f.tema+'» es ')+(f.personal?(pluralidad?'sirven para ':'sirve para '):'')+accion+'.'
  if(/\b(?:como (?:funciona|funcionaria)|por que (?:un|una|la|el) )/.test(p))salida+=' Conozco el uso descrito. Para explicar el mecanismo me faltan datos.'
  if(f.herencia)salida+=' Lo infiero por '+f.herencia+'.'
  if(/\b(?:ayer|hizo|hicieron|usaron|habria|quedo|fue|hiciste)\b/.test(p))salida+=' La función no demuestra que eso haya ocurrido.'
  return responder(f,salida,'Relacioné el objeto con su función y lo que recibe esa acción',null,por)
 }
 return {turno,borrar,soltar}
}
