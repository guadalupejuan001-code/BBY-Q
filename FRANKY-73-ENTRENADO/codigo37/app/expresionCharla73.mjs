// Un turno puede presentar un nombre, una referencia o una equivalencia.
// Se conserva la grafía del hablante. Los índices de las reglas sólo señalan
// fragmentos de su texto. No hay un vocabulario de equivalencias iniciales.
import {lemas56,flexionNueva59,conjugar56} from './verbos56.mjs'
import {sustantivo56} from './numero56.mjs'
import {tu24} from './lengua24.mjs'

export const normal=s=>s.toLowerCase().replace(/[áéíóúü]/gu,c=>'aeiouu'['áéíóúü'.indexOf(c)])
const comillas=/^[«“"'‘]([^«»“”"'‘’]*)[»”"'’]$/u
const limpiar=s=>s.trim().replace(/^[¿¡,.:! ]+|[,.:!? ]+$/gu,'').replace(comillas,'$1').trim()
export function preparar(s){
 return limpiar(s.normalize('NFC').replace(/\s+/gu,' ').replace(/[\p{Extended_Pictographic}\ufe0f]+$/gu,''))
  .replace(/^(?:(?:oye|mira|bro|pues|dale|franky|a ver|por favor)[, ]+)+/iu,'')
  .replace(/(?:[, ]+(?:porfa|por favor|bro|xd+|(?:ja|je){2,}))+$/iu,'').trim()
}
const infinitivo=/^([\p{L}]{1,26}(?:ar|er|ir))(l[oa]s?|les?)?$/iu
const comunes=new Set(lemas56().map(normal))
// Ampliación léxica limitada a la detección de novedades. No se alteran
// los paradigmas ni se asigna significado alguno a estos verbos.
const usuales=new Set(('acarrear balancear bombardear bucear canjear chatear colorear coquetear '+
 'deletrear desbloquear emplear escasear estropear forcejear golpear gotear idear juguetear mapear marear '+
 'ojear olfatear ondear parpadear patear patalear pelear plantear rastrear recrear regatear rodear '+
 'saborear saquear sortear teclear tantear telefonear trastear trocear voltear zapatear').split(' '))
const nombre=/^(?:a|al|el|la|los|las|una?|unas|unos|[ts]us?|mis?|est[aeo]s?|es[aeo]s?|nuestr[oa]s?) .+/iu
const conectores=/^(?:a|de|al|del|y|o|si|donde|porque|que|con|para|por|en) /u
const marco=/^(?:para (?:mi|nosotros|nosotras)|en (?:mi|nuestro|nuestra) [\p{L}-]+|aqui|aca|entre nosotros|en casa)[ ,]+/u
const presentacion=/^(?:cuando (?:yo )?(?:te )?(?:digo|dije|diga|decimos|hablo de|uso)|con(?: lo de)?|al decir|por|lo de|eso de) /u
const etiqueta=/^(?:el termino|la expresion|la palabra|el verbo|la frase) /u
const rectificar=/^(?:(?:no,|perdon|rectifico|corrijo|correccion|me equivoque|mejor dicho|en realidad|mas bien|quise decir que)[,.: ]+)+/u
const enlace=/(?:^|[, ]+)(?:lo digo para|significa|equivale a|quiere decir|se refiere a|(?:me refiero|me referia|nos referimos) a|(?:quiero|queria|quise|queremos) decir|es (?:mi |nuestra |otra )?(?:forma|manera) de decir|lo uso para|es decir|o sea|(?:es|seria) como decir)[,: ]+/u
const comparacion=/(?:^|[, ]+)(?:(?:l[oa] (?:digo|decia|uso)|es|seria|viene|me refiero a) )?(?:como en|como (?:se dice|lo dicen|lo usan) en|como (?:(?:la|el) )?(?:concepto|expresion|termino|idea|mecanica|uso|palabra|nocion|metafora) (?:de|del|en)|en el sentido de|igual que en)[, ]+/u
const inseguro=/(?:^|[ ,])(?:quiza|quizas|tal vez|puede que|creo que|parece que|a lo mejor|podria|no se si|supongamos que|imagina que|si|dudo que|no estoy segur[oa]) /u
const interrogacion=/^(?:que|quien|dime|sabes|cual|como(?! en )|donde|cuando es|por que|te acuerdas|recuerdas|quiero saber) /u
const quitar=(s,re)=>s.slice(normal(s).match(re)?.[0].length??0)
const lema=s=>s.match(infinitivo)?.[1]?.toLowerCase()||s

function etiquetaDe(s){
 s=quitar(s,etiqueta)
 const cita=comillas.test(s)
 s=limpiar(s)
 const [palabra,...resto]=s.split(' '),objeto=resto.join(' ')
 if(!cita&&palabra.match(infinitivo)&&nombre.test(objeto)&&!comunes.has(normal(lema(palabra))))
  return {termino:lema(palabra),objeto}
 return {termino:lema(s),objeto:''}
}
export function valida(termino){
 return termino.length<=55&&/^[\p{L}][\p{L}\p{N}-]+(?: [\p{L}\p{N}-]+){0,5}$/u.test(termino)&&
 !/^(?:que|eso|esto|no|si|como|por que|nada|yo|tu|algo|me|lo|la|el|se|es|era|dice|dijo|creo|esa|esa palabra|ese termino|esa expresion|mi|mis|cuando)(?:$| )/u.test(normal(termino))
}
const sinPronombre=s=>s.replace(/^(?:eso|esto|lo|esa palabra|esa expresi[oó]n|ese t[eé]rmino)$/iu,'')

// No basta con que el inventario de verbos sea incompleto. Se pide una
// cita explícita o la terminación productiva -ear en posición verbal.
// El resto del vocabulario sigue aprendible si la persona lo explica.
export function desconocido(s){
 const n=normal(s)
 const m=/(?:^| )(?:(?:ponte|vamos|voy|vas|hay que empezar|ayudame|empieza|quiero empezar|volvamos) a |(?:podemos|puedes|podrias|quiero|quisiera|hay que|toca|necesito) )[«“"']?([a-zñ]{3,24}(?:ar|er|ir)(?:l[oa]s?)?)[»”"']?(?: |$)/du.exec(n)
  ??/^([a-zñ]{3,23}ear(?:l[oa]s?)?)(?: |$)/du.exec(n)
 if(!m||comunes.has(lema(m[1]))||inseguro.test(n)||/^(?:no |que |como |cuanto |por que )/u.test(n))return null
 const [i,j]=m.indices[1],citado=i>0&&comillas.test(s.slice(i-1,j+1))
 if(!citado&&(!lema(m[1]).endsWith('ear')||usuales.has(lema(m[1]))))return null
 const objeto=limpiar(s.slice(j+Number(citado))).split(/ (?:para|durante|porque|sin) /iu)[0]
 if(objeto&&!nombre.test(objeto)||!objeto&&!/(?:ear|l[oa]s?)$/u.test(m[1]))return null
 return {termino:lema(s.slice(i,j)),objeto}
}

// Mientras se aclara el sentido, la morfología vincula la nueva mención
// al infinitivo que la originó. El ámbito y el carácter figurado no aportan
// por sí solos una equivalencia que pueda enseñarse al perfil.
export function alusion(s,foco){
 if(!foco?.pendiente||foco.opciones)return null
 const n=normal(s)
 if(inseguro.test(n)||/\b(?:no (?:es|era|lo digo)|significa|equivale a|quiere decir)\b/u.test(n))return null
 const familias=formas(foco.termino)
 const variante=(s.match(/[\p{L}-]+/gu)??[]).find(w=>familias.has(normal(w))||familias.has(w.toLowerCase()))
 const figurada=/\b(?:metafora|metaforic[ao]|metaforicamente|analogia|analog[oa]|sentido figurado|en figurado|comparacion|no literal|equivalente)\b/u.test(n)
 const dominio=comparacion.exec(n)
 if(!dominio&&!figurada)return null
 if(!variante&&!/^(?:(?:no|perdon|mas bien)[, ]+)?(?:lo |la |me refiero |como |en |es |era |hablo |una metafora|metaforicamente|en sentido )/u.test(n))return null
 if(!variante&&dominio&&dominio.index>0&&!/^(?:eso|esto|lo|esa palabra|ese termino)$/u.test(n.slice(0,dominio.index)))return null
 const referencia=dominio?limpiar(s.slice(dominio.index+dominio[0].length)):foco.referencia
 if(dominio&&(!referencia||referencia.length>80))return null
 return {...foco,variante:variante||foco.variante,referencia,figurada:figurada||foco.figurada,meta:''}
}

export function ensenanza(texto,foco){
 const s=quitar(texto,rectificar),corregir=s!==texto
 if(inseguro.test(normal(s))||interrogacion.test(normal(s)))return null
 const cuerpo=quitar(s,marco)
 const base=quitar(cuerpo,presentacion)
 const n=normal(base)
 const usar=/^(?:yo )?(?:uso|utilizo|usamos|empleo) (.+?) para (?:decir |referirme a |referirnos a |nombrar |describir )?(.+)$/du.exec(n)
 const llamar=/^(?:(?:yo|nosotros) )?(?:le )?(?:llamo|llamamos|decimos) (.+?) a (.+)$/du.exec(n)
 const par=usar??llamar
 let izquierda,derecha,referencia=false
 if(par){
  if(usar&&!/para (?:decir|referirme a|referirnos a|nombrar|describir) |la palabra |el termino |la expresion |[«“"']/u.test(n)&&s===cuerpo)return null
  izquierda=base.slice(...par.indices[1])
  derecha=base.slice(...par.indices[2])
 }else{
  const contexto=comparacion.exec(n)
  const definicion=enlace.exec(n)
  const copula=(s!==cuerpo||cuerpo!==base&&!/^(?:por|con) /u.test(normal(cuerpo))||corregir||/^[«“"']/u.test(n)||foco?.pendiente&&/^(?:es|era|seria) /u.test(n)||foco&&n.startsWith(normal(foco.termino)+' '))&&
   /(?:^|[, ]+)(?:es|era|seria|ahora es|ahora significa|en realidad es|es mas bien|=)[, ]+/u.exec(n)
  const m=[contexto,definicion,copula].filter(Boolean).sort((a,b)=>a.index-b.index)[0]
  if(!m){
   if(!foco||foco.opciones||!corregir&&!foco.pendiente)return null
   // Un infinitivo que responde a una petición de sentido, sin nexo.
   const verbo=base.split(' ')[0]
   if(!infinitivo.test(verbo)||normal(lema(verbo))===normal(foco.termino)||/[,.;]/.test(base))return null
   izquierda='';derecha=base
  }else{
   referencia=m===contexto
   izquierda=sinPronombre(base.slice(0,m.index).trim())
   derecha=base.slice(m.index+m[0].length)
   if(referencia&&s===base&&izquierda&&!/lo digo|lo uso|lo decia|en el sentido/u.test(n)&&normal(izquierda)!==normal(foco?.termino??''))return null
   if(/(?:^| )no$/u.test(normal(izquierda))){
    const sino=/[, ]+sino (?:que )?/u.exec(normal(derecha))
    if(!sino)return null
    izquierda=izquierda.slice(0,-2).trim()
    derecha=derecha.slice(sino.index+sino[0].length)
    if(m[0].endsWith(' a '))derecha=derecha.replace(/^a /iu,'')
   }
  }
 }
 izquierda=izquierda.replace(/[, ]+(?:para m[ií]|ahora)$/iu,'')
 const d=izquierda?etiquetaDe(izquierda):foco&&{termino:foco.termino,objeto:foco.objeto}
 if(!d||!valida(d.termino)||/\b(?:dice|dijo|pregunto|pregunta|conto|comenta|asegura|dije|segun|creemos|cuando|hablan|dijeron|escribio|cree|dicen)\b/u.test(normal(d.termino)))return null
 if(foco?.pendiente&&formas(foco.termino).has(normal(d.termino)))d.termino=foco.termino
 derecha=limpiar(derecha.replace(/[, ]+no (?:es |significa )?.+$/iu,'').replace(/^(?:que |m[aá]s bien )/iu,''))
 if(!referencia&&/^(?:(?:una?|el|la|su) )?(?:metafora|analogia|equivalente metaforico|sentido figurado)(?: |$)/u.test(normal(derecha)))return null
 if(!derecha||derecha.length>116||!/[\p{L}]/u.test(derecha)||/^(?:no|nunca|quizas?|nada|otra cosa|eso|esto)(?: |$)/u.test(normal(derecha))||
  /[;.!?]|(?:^| )sino | (?:significa|quiere decir|me refiero a|dijo que|dice que) /iu.test(derecha)||normal(derecha)===normal(d.termino))return null
 return {...d,corregir:corregir||!izquierda||/ ahora | sino /u.test(n),[referencia?'referencia':'significado']:derecha}
}

function concordar(resto,objeto){
 const rasgos=sustantivo56(objeto)
 if(!rasgos||!resto)return resto
 // Sólo se flexiona un predicativo simple tras intensificadores.
 return resto.replace(/^((?:(?:[\p{L}]+mente|m[aá]s|menos|muy|tan|bien|poco|bastante|mucho) )*)([\p{L}]+)$/iu,(texto,antes,adjetivo)=>{
  if(/^(?:despacio|pronto|mucho|poco|arriba|abajo|alto|lejos|m[aá]s|menos|bien|mal|mejor|peor)$/iu.test(adjetivo)&&!antes)return texto
  const f=sustantivo56(adjetivo)
  if(!f)return texto
  let base=f.lema
  if(rasgos.genero)base=base.replace(/[oa]$/u,rasgos.genero==='f'?'a':'o')
  return antes+(rasgos.numero==='plural'?sustantivo56(base)?.basePlural??base:base)
 })
}

// El complemento de la nueva frase ocupa el hueco del pronombre o de «algo».
// Si la definición ya fija su propio complemento, se conserva tal cual.
export function aplicar(d,objeto){
 const s=d.significado
 if(!s||!objeto||!infinitivo.test(d.termino))return ''
 const [primera,...xs]=s.split(' '),verbo=primera.match(infinitivo)
 const resto=xs.join(' ')
 if(/\b(?:algo|alguien)\b/iu.test(s))
  return s.replace(/\b(?:algo|alguien)\b/iu,()=>objeto).replace(/\ba el /u,'al ').replace(/\bde el /u,'del ')
 if(!verbo)return ''
 const [,raiz,pronombre]=verbo
 if(/^les?$/iu.test(pronombre??'')){
  const beneficiario=objeto.replace(/^a /iu,'').replace(/^al /iu,'el ')
  const contenido=d.contexto?resto.replace(/ (?:a|al) .+$/iu,''):resto
  if(/ (?:a|al) /iu.test(contenido))return ''
  return [raiz+(sustantivo56(beneficiario)?.numero==='plural'?'les':'le'),contenido,'a',beneficiario].filter(Boolean).join(' ').replace(/\ba el /u,'al ')
 }
 if(d.contexto&&!pronombre&&/^una?s? \p{L}+$/iu.test(resto))return raiz+' '+objeto
 if(!pronombre&&resto&&!conectores.test(resto)&&!/^(?:m[aá]s|menos|muy|[\p{L}]+mente) /iu.test(resto))return ''
 const complemento=/^(?:volver|dejar|hacer|poner|mantener|tornar)$/iu.test(raiz)?concordar(resto,objeto):resto
 return [raiz,objeto,complemento].filter(Boolean).join(' ')
}

function formas(termino){
 const mapa=new Map([[normal(termino),null]])
 const [verbo,...cola]=termino.toLowerCase().split(' ')
 // En una locución sólo cambia el verbo. Se exige la cola completa para
 // evitar confundir, por ejemplo, el verbo aislado con toda la expresión.
 if(cola.length&&infinitivo.test(verbo)){
  const generar=comunes.has(normal(verbo))?conjugar56:flexionNueva59
  for(const tiempo of ['presente','pasado','futuro'])for(const persona of [1,2,3])for(const numero of ['singular','plural']){
   const palabra=generar(verbo,tiempo,persona,numero)
   if(palabra)mapa.set(normal([palabra,...cola].join(' ')),null)
  }
 }
 if(infinitivo.test(termino)){
  for(const clitico of ['lo','la','los','las'])mapa.set(normal(termino)+clitico,null)
  const base=normal(termino).slice(0,-2),vocal=termino.endsWith('ar')?'a':'i'
  for(const sufijo of ['do','da','dos','das'])mapa.set(base+vocal+sufijo,null)
  mapa.set(base+(vocal==='a'?'ando':'iendo'),null)
  if(!comunes.has(normal(termino)))for(const tiempo of ['presente','pasado','futuro'])for(const persona of [1,2,3])for(const numero of ['singular','plural']){
   const palabra=flexionNueva59(termino,tiempo,persona,numero)
   if(!palabra)continue
   const filas=mapa.get(palabra)??[]
   filas.push({tiempo,persona,numero})
   mapa.set(palabra,filas)
  }
 }
 return mapa
}

export function usos(s,voces){
 const palabras=s.match(/[\p{L}\p{N}-]+/gu)??[],n=palabras.map(normal)
 const hallados=[]
 for(const d of voces){
  const formasPosibles=formas(d.termino),cantidad=d.termino.split(' ').length
  for(let i=0;i+cantidad<=n.length;i++){
   const expresion=palabras.slice(i,i+cantidad).join(' ')
   const clave=formasPosibles.has(expresion.toLowerCase())?expresion.toLowerCase():normal(expresion)
   if(!formasPosibles.has(clave))continue
   const antes=n.slice(0,i).join(' ')
   const resto=palabras.slice(i+cantidad).join(' ').replace(/(?:^| )(?:para m[ií]|aqu[ií]|en mi idioma)$/iu,'').split(/ (?:para|durante|porque|sin|cuando|si|pero|mientras|seg[uú]n) /iu)[0]
   const flexiones=formasPosibles.get(clave)
   const objeto=infinitivo.test(d.termino)&&nombre.test(resto)?(flexiones?resto:tu24(resto)):''
   if(flexiones&&!objeto&&!/\b(?:significa|decir|entiendes|entiendes por|interpreta|interpretas)\b/u.test(antes))continue
   let parafrasis=aplicar(d,objeto)
   // Sin una conjugación segura de la subordinada devolvemos sólo la glosa.
   if(flexiones&&/\bque\b/iu.test(parafrasis))parafrasis=''
   if(flexiones&&parafrasis){
    const t=/\b(?:ayer|anoche|antes)\b/u.test(antes)?'pasado':/\b(?:hoy|ahora)\b/u.test(antes)?'presente':null
    const opciones=new Set(flexiones.filter(f=>!t||t===f.tiempo).map(f=>conjugar56(parafrasis.split(' ')[0],f.tiempo,f.persona,f.numero)))
    if(opciones.size===1&&[...opciones][0])parafrasis=parafrasis.replace(/^\S+/u,[...opciones][0])
    else parafrasis=''
   }
   hallados.push({d,expresion,objeto,parafrasis,antes,resto})
  }
 }
 return hallados
}
