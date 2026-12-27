// Un enunciado de apoyo, efímero. Analizar todas las formas antes de elegir
// una respuesta evita que el último verbo tape los anteriores.
import {normal59 as n} from './indice59.mjs'
import {analizarVerbo56,conjugar56} from './verbos56.mjs'
import {sustantivo56} from './numero56.mjs'
import {reservado24} from './aprender24.mjs'
const tiempos={pasado:'Ayer',presente:'Hoy',futuro:'Mañana'}
const fechas={ayer:'pasado',antes:'pasado',hoy:'presente',ahora:'presente',mañana:'futuro'}
const formas=x=>analizarVerbo56(x).filter(v=>!v.sinTilde&&v.modo==='simple')
function serie(frase){
 const grupos=new Map()
 let fecha=null
 for(const p of frase.toLowerCase().match(/[\p{L}]+|[.!?;]/gu)||[]){
  if(fechas[p]||p.length===1){fecha=fechas[p]||null;continue}
  const opciones=formas(p)
  const vistos=new Set()
  for(const v of opciones){
   if(fecha&&v.tiempo!==fecha&&opciones.some(x=>x.tiempo===fecha))continue
   const k=v.lema+' '+v.tiempo
   if(vistos.has(k))continue
   vistos.add(k)
   if(!grupos.has(v.lema))grupos.set(v.lema,[])
   grupos.get(v.lema).push(v)
  }
 }
 return grupos
}
function leerSerie(frase,t){
 const g=serie(frase)
 const grupos=[...g].filter(([lema,a])=>new Set(a.map(x=>x.forma)).size>=2||t.split(' ').includes(n(lema)))
 if(!grupos.length)return null
 return grupos.map(([lema,a])=>'El verbo es «'+lema+'». '+a.map(v=>'«'+v.forma+'» está en '+v.tiempo).join(', ')+'.').join('\n')
}
const contieneNombre=(t,o)=>(' '+t+' ').includes(' '+n(o.baseSingular)+' ')
function transformar(frase,t){
 const x=frase.trim().toLowerCase().replace(/^(?:ayer|hoy|mañana|ahora)[ ,]+/,'').replace(/[.!]+$/,'')
 const m=x.match(/^((?:el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus) [\p{L}]+(?: [\p{L}]+)??) ([\p{L}]+)(?: ((?:(?:el|la|los|las|un|una|unos|unas|mi|mis|tu|tus|su|sus) )?[\p{L}]+(?: [\p{L}]+)?))?$/u)
 if(!m||/^(?:en|con|por|a|sin|desde|sobre|de|y|pero|si|hoy|ayer|mañana|al|del)(?: |$)/.test(m[3]||''))return null
 if(/\b(?:ayer|anoche|antes)\b/.test(t))t+=' pasado'
 if(/\b(?:manana|despues)\b/.test(t))t+=' futuro'
 if(/\b(?:una sola|un solo|solo un|solo una)\b/.test(t))t+=' singular'
 if(/\b(?:varios|varias)\b/.test(t))t+=' plural'
 const s=sustantivo56(m[1]),o=m[3]&&sustantivo56(m[3])
 if(!s||m[3]&&!o)return null
 const opciones=formas(m[2]).filter(v=>v.persona===3&&v.numero===s.numero)
 if(!opciones.length||new Set(opciones.map(x=>x.lema)).size>1)return null
 const v=opciones[0],soloObjeto=/\b(?:solo |unicamente )(?:el |los )?(?:objeto|complemento)/.test(t)
 const nums=['plural','singular'].filter(a=>t.includes(a))
 const tt=Object.keys(tiempos).filter(a=>t.includes(a))
 const obj=o&&n(o.basePlural||'')
 const ambos=soloObjeto||/\b(?:todo|toda|ambos|ambas|tambien el objeto|sujeto y (?:el )?objeto)\b/.test(t)||obj&&(' '+t+' ').includes(' '+obj+' ')
 const indicaUno=/\b(?:un solo|una sola) /.test(t)
 const lineas=[]
 for(const tiempo of tt.length?tt:[v.tiempo]){
  for(const numero of nums.length?nums:[s.numero]){
   const sn=soloObjeto?s.numero:numero
   const on=(ambos||indicaUno&&o&&contieneNombre(t,o))&&nums.length?numero:o?.numero
   const verbo=conjugar56(v.lema,tiempo,3,sn)
   if(!verbo||!s[sn]||o&&!o[on])return null
   const objeto=o?.[on]
   const objetoFinal=indicaUno&&o&&on==='singular'&&contieneNombre(t,o)?(o.genero==='f'?'una ':'un ')+o.baseSingular:objeto
   const quien=indicaUno&&sn==='singular'&&contieneNombre(t,s)?(s.genero==='f'?'una ':'un ')+s.baseSingular:s[sn]
   lineas.push([tiempos[tiempo],quien,verbo,objetoFinal].filter(Boolean).join(' ')+'.')
   if(o&&!ambos&&sn!==s.numero&&on!==sn&&!/solo|sujeto/.test(t))lineas.push('Si cambia también el objeto, sería «'+[tiempos[tiempo],s[sn],verbo,o[sn]].join(' ')+'».')
  }
 }
 return lineas.join(' ')
}
function comprobar(frase,t,q){
 if(!/\b(?:podemos (?:afirmar|asegurar|concluir|decir)|es (?:cierto|seguro)|sabemos (?:si|que)|se puede (?:afirmar|asegurar)|ya (?:lo |la )?(?:hizo|termino|cumplio)|significa que|hay pruebas? de)\b/.test(t))return null
 const g=serie(frase),preg=serie(q)
 const candidatos=[...g].filter(([lema,a])=>a.some(v=>v.tiempo==='futuro')&&(preg.has(lema)||/\b(?:lo hizo|lo cumplio|ya termino)\b/.test(t)))
 if(candidatos.length!==1)return null
 const [lema,a]=candidatos[0]
 const v=a.find(x=>x.tiempo==='futuro')
 if(a.some(x=>x.tiempo!=='futuro')||/\b(?:luego|despues|finalmente|al final) (?:si |lo |la )*(?:hizo|cumplio|termino|acabo)\b/.test(n(frase)))return null
 return 'No podemos asegurarlo. «'+v.forma+'» expresa una acción futura de «'+lema+'». Anunciarla no demuestra que ocurrió. Me falta un dato posterior que confirme o descarte que se realizó.'
}
// Una escena se reduce a objeto, atributo y lugar. Solo se admite la
// construcción declarativa concreta. Nunca pasa al perfil personal.
function objeto(frase){
 const m=frase.match(/\b(?:dej[oó]|puso|metió|colocó|guardó|escondió) (?:una?|el|la) ([\p{L}]+) (?:de color )?(azul|roj[oa]|verde|amarill[oa]|marrón|blanc[oa]|negr[oa]|morado|morada|gris|naranja|rosa|violeta|dorado|dorada) ((?:dentro de|debajo de|encima de|tras|sobre|en|bajo|junto a) (?:el|la|una?|su|mi) [\p{L}]+(?: [\p{L}]+)?)[.! ]*$/iu)
 return m?{nombre:m[1].toLowerCase(),color:m[2].toLowerCase(),lugar:m[3].toLowerCase()}:null
}
export function crearEscenas67(){
 let frase='',ficha=null
 function borrar(){frase='';ficha=null}
 function observar(q){
  borrar()
  if(/[¿?]/.test(q)||q.startsWith('/')||q.length>560||reservado24(q))return
  frase=q
  if(!/\b(?:no|nunca|si|quizas|tal vez|o)\b/.test(n(q)))ficha=objeto(q)
 }
 function turno(q){
  if(q.startsWith('/'))return null
  const t=n(q).replace(/^(?:(?:y|oye|ahora|entonces|por favor|pz) )+/,'')
  // Una fórmula de ficción puede introducir un relato independiente.
  // No conservar el preámbulo ni aceptar credenciales u otros datos.
  const ficcion=q.match(/^(?:te voy a (?:contar|decir) |te cuento )?(?:un[oa]? )?(?:secreto|cuento|relato|historia) inventad[oa](?: para (?:esta|una) historia)?[.:] +(.+)$/iu)
  if(ficcion&&!reservado24(ficcion[1])){
   observar(ficcion[1])
   frase=''
   if(ficha)return 'En la historia, el objeto de color '+ficha.color+' quedó '+ficha.lugar+'.'
  }
  const par=q.split(/(?:[.;!]\s*¿?|¿)/u).map(x=>x.trim()).filter(Boolean)
  if(par.length>1&&!reservado24(q)&&!/\b(?:si|supongamos|imagina|nunca|sin|no)\b/.test(t)){
   const pregunta=n(par.at(-1))
   if(/\b(?:verbos?|tiempos?)\b/.test(pregunta)&&/\b(?:repite|aparece|aparecen|estan|identifica|en cada|cada vez)\b/.test(pregunta)){
    const cuerpo=par.slice(0,-1).join('. '),r=leerSerie(cuerpo,pregunta)
    if(r){observar(cuerpo);return r}
   }
   if(par.length===2&&/\b(?:plural|singular|futuro|pasado|presente)\b/.test(pregunta)&&/^(?:y |ahora )?(?:dilo|pasa|cambia|pon|reescribe|transforma|convierte|como lo dirias|en )/.test(pregunta)){
    const r=transformar(par[0],pregunta)
    if(r){observar(par[0]);return r}
   }
  }
  const contexto=par.length>1?par.slice(0,-1).join('. '):frase
  const pregunta=n(par.at(-1)||'')
  if(contexto&&!reservado24(q.replace(/(?:sonó|sonaba|suena) (?:el |un )?teléfono/giu,''))&&/\b(?:termino|acabo|finalizo|completo|terminada|terminado|completa|ya lo hizo|hasta el final)\b/.test(pregunta)&&/\b(?:podemos|asegura|significa|implica|demuestra|seguro|sabemos|se puede|es cierto)\b/.test(pregunta)){
   const transcurso=contexto.match(/\b(?:estaba|estaban|estuvo|siguió|seguía|estoy|están|estamos) [\p{L}]+(?:ando|iendo|yendo)\b/iu)
   if(transcurso&&!/\b(?:termino|acabo|completo|finalizo|si pudo|logro|hasta el final|no estaba)\b/.test(n(contexto)))return 'No se puede asegurar. «'+transcurso[0]+'» describe una acción en curso. Falta una señal de que llegó al final.'
  }
  if(contexto&&/\b(?:accion|acciones|verbo|verbos|forma|formas|suceso|hecho)\b/.test(pregunta)&&/\b(?:que|cual|identifica|dime)\b/.test(pregunta)&&!reservado24(q)){
   const tiempo=/\bfutur[oa]s?\b/.test(pregunta)?'futuro':/\bpasad[oa]s?\b/.test(pregunta)?'pasado':/\bpresentes?\b/.test(pregunta)?'presente':null
   if(tiempo){
    const verbos=[...serie(contexto).values()].flat().filter(x=>x.tiempo===tiempo)
    const pistas=Object.keys(fechas).filter(k=>fechas[k]===tiempo&&(' '+n(contexto)+' ').includes(' '+k+' '))
    if(verbos.length&&pistas.length)return 'En '+tiempo+' encuentro '+[...new Set(verbos.map(v=>'«'+v.forma+'» de «'+v.lema+'»'))].join(' y ')+'. La pista temporal es «'+pistas[0]+'».'
   }
  }
  if(ficha){
   const esObjetivo=t.includes(n(ficha.nombre))||/^(?:de )?que color (?:era|es|tenia|tiene)$|^donde (?:esta|quedo|lo dejo|la dejo)$/.test(t)
   if(esObjetivo&&/^(?:de )?que color\b/.test(t))return 'En la historia, «'+ficha.nombre+'» es de color '+ficha.color+'.'
   if(esObjetivo&&/^donde\b/.test(t))return 'Según la historia, quedó '+ficha.lugar+'.'
  }
  if(!frase)return null
  if(/\b(?:verbo|tiempo|tiempos|formas verbales|verbos)\b/.test(t)&&/\b(?:se repite|se repiten|se usa|usaste|estan|cada (?:vez|uno|forma)|aparece|aparecen|identifica|reconoce|encuentra|conjugaciones|distintos tiempos|en comun|en cada|los tres)\b/.test(t))return leerSerie(frase,t)
  if(/^(?:dilo|dimelo|pasa |pasalo|pasala|cambialo|cambiala|cambia|ponlo|ponla|convierte|transforma|reescribe|escribelo|escribela|expresalo|como (?:lo |la )?(?:dirias|dices|digo|seria)|en |al )/.test(t)&&/\b(?:presente|pasado|futuro|plural|singular|un solo|una sola|varias|varios|ayer|manana)\b/.test(t))return transformar(frase,t)
  return comprobar(frase,t,q)
 }
 return {borrar,turno,observar}
}
