// El estado contiene hechos del episodio, no respuestas de examen.
// Todas las flechas de la red van del alimento a quien lo consume. Cada
// consulta deriva de nuevo los niveles a partir de los productores conocidos.
import { sustantivo56 } from './numero56.mjs'
import { conceptosVida59 } from './vida59.mjs'
import { conceptosEcologia59, resolverEcologia59 } from './ecologia59.mjs'
import { razonarVida59 } from './razonarVida59.mjs'
import { resolverAdicionalBio59 } from './ampliacionBio59.mjs'

const fichas=new Map([...conceptosVida59,...conceptosEcologia59].map(x=>[x.nombre,x]))
const normal=s=>s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/gu,c=>c.normalize('NFD')[0])
const plano=s=>normal(s).replace(/[^\p{L}0-9%]+/gu,' ').trim()
const palabras=s=>s.match(/\p{L}+/gu)??[]
const raiz=x=>sustantivo56(x)?.baseSingular??x
const clave=x=>normal(raiz(x))
const mayus=s=>s[0].toUpperCase()+s.slice(1)
const distintos=xs=>[...new Set(xs)]
const lista=xs=>xs.length<=1?xs.join(''):xs.slice(0,-1).join(', ')+' y '+xs.at(-1)
const fmt=x=>Number(x.toPrecision(10)).toString()
function salida(estado,tema,texto,razon,fuente=fichas.get(tema)?.fuente){
 if(texto)texto=texto.replace(/\ba el /gu,'al ').replace(/\bde el /gu,'del ').replace(/\. el porcentaje/gu,'. El porcentaje')
 if(estado?.tipo==='red60'&&!estado.etiquetas)estado={...estado,etiquetas:['cadena','cadena trófica','cadena alimentaria','cadena alimenticia','red trófica','red alimentaria','red alimenticia','niveles tróficos']}
 return {texto,estado,tema,razon:/[.!?]$/u.test(razon)?razon:razon+'.',...(fuente?{fuente}:{})}
}

// Se reconoce el papel, no una posición fija en la frase. Cuando la historia
// inventa un organismo basta declarar que es productor o que hace fotosíntesis.
const vegetales=new Set('pasto hierba planta productor fitoplancton alga hoja lechuga arbol grama maiz trigo zacate vegetal arbusto pino semilla flor cesped graminea nopal alfalfa avena musgo helecho bambu trebol lenteja roble encino eucalipto pastura vegetacion cactus'.split(' '))
const orgVegetal=new Set(['hoja','semilla','flor'])
const tramas=/\b(?:trofic[oa]s?|alimentari[oa]s?|alimentici[oa]s?|cadena de alimentacion|consumidor(?:a|es|as)?|productor(?:a|es|as)?|depredador(?:es|a|as)?|herbivor[oa]s?|ecosistema|habitat|eslabones?|herbivoria|autotrof[oa]s?)\b/u
const contextos=/\b(?:especies?|pradera|pantano|laguna|bosque|selva|lago|plantas?|animales?|presas?|depredadores?|alimentacion|ecologia)\b/u
const excluir=/^(?:quien|quienes|que|como|cuando|donde|cual|cuales|cuanto|cuantos|por|para|a|de|el|un|la|las|los|hay|esta|en|con|sin|mi|su|todo|nada|algo|nadie|entre|es|son|no|si|mas|o|y|e|se|al|le|lo|solo|tambien|ambos|ambas|otro|otra|primero|ultimo|tercero|primario|secundario|terciario|consumidor|consumidora|quiza|luego|despues|ademas|asi|este|esa|ella|ellas|ellos|ese|esas|estos|esos|esto|ellos|nosotros|tu|yo|igual|menos|primera|segunda)$/u
const descarta=/\b(?:traduce|conjuga|inventa|cuento|poema|chiste|codigo|programa|solo escucha|olvida|privado|memoriza|guarda(?! \d)|aprende que|significado de la palabra|sintaxis|objeto directo|sujeto gramatical|cambia de tema|recuerda que)\b/u
const cambio=/\b(?:si|ademas|ahora|tambien|agrega|anade|añade|incorpora|sumamos|incluir|incluye|misma|mismo|ese|esa|esos|esas|otra vez|corrijo|correccion|equivoque|sino|nuevo consumidor)\b/u
const nuevo=/\b(?:otra|nueva|siguiente) (?:red|cadena|historia|pradera)|\b(?:otro|nuevo) (?:ejemplo|caso|ecosistema|bosque|lago|relato)\b/u
const regresar=/\b(?:(?:red|cadena|escenario|relato|ejemplo|caso|situacion|historia|modelo) (?:de antes|inicial|real|original|verdader[oa])|en (?:la |el )?(?:realidad|original|real)|sin (?:esa |la |el |ese )?(?:supuesto|hipotesis|cambio)|(?:descarta|quita|olvida) (?:esa |la |el |ese )?(?:supuesto|hipotesis|cambio)|antes de ese cambio|volvamos al inicio|de verdad)\b/u
const suponer=/\b(?:si|imagina|supongamos|supon|hipotesis|hipoteticamente|seria|pasaria|podria|habria|en caso de que)\b/u
const otroTema=/\b(?:cine|pelicula|productor musical|bienes|consumidor final|economia|economico|comercio|oferta|mercado|precios?|industria|bateria|videojuego|idioma|reproduccion musical|productividad|empleo|salario|capacitacion|educacion|escuela|fisica cuantica|nivel del mar|cadena de texto|red social|cadena de caracteres|producto cartesiano)\b/u
const otraMagnitud=/\b(?:descuentos?|aumentos? de precio|costos?|intereses?|dinero|pesos?|euros?|dolares?|cin[eé]tica|potencial|velocidad|rapidez|masa|temperatura|aceleracion|altura|kg|m\/s|km\/h|voltios?|amperios?|voltaje|ohm|trabajo mecanico|potencia|eficiencia termica|energia solar|calor especifico|quimica|fraccion molar|concentracion|eficiencia de un motor|carga electrica)\b/u
const guia=/\b(?:quien(?:es)?|que (?:tipo|papel|rol|nivel|eslabon|posicion|lugar|clase|consume|come|organismo|animal)|cual(?:es)?|cuantos niveles|identifica|clasifica|ordena|dime|nombra|explica|por que|a quien)\b/u
const topes={nodos:24,enlaces:40}
const peticion=/[¿?]|(?:^|[.!;,])\s*(?:(?:entonces|ahora|y) )?(?:(?:a|de|con) )?(?:quien(?:es)?|que|cuant[oa]s?|cual(?:es)?|como|identifica|dime|clasifica|calcula|determina|explica|muestra|indica)\b/u
function nombrarBase(t,formas,bases){
 return t.replace(/\b(plantas?|arbol(?:es)?|arbustos?|matas?|algas?) de (\p{L}+)\b/gu,(m,tipo,x)=>{
  if(excluir.test(x)||/^(?:energia|reciclaje|produccion|tratamiento|procesamiento|agua|generacion|electricidad|residuos|montaje|fabricacion|luz)$/u.test(x))return m
  const base=raiz(formas.get(tipo)??tipo)
  bases.set(clave(x),base+' de '+raiz(formas.get(x)??x))
  return x
 })
}

function preguntaDe(t){
 // El ejemplo puede ir antes o después de la pregunta.
 const ss=t.split(/[¿?!.;:,]/u).map(plano).filter(Boolean)
 const foco=ss.filter(s=>guia.test(s)||/\b(?:que pasa\w*|que ocurre\w*|que suced\w*|cuanta|cuantos|cuanto)\b/u.test(s))
 return (foco.at(-1)??ss.at(-1)??'').split(/\b(?:en|segun|para) (?:esta|esa|la|una) (?:cadena|red)\b/u)[0].trim()
}

function sujeto(nombre){
 if(nombre.length<2)return nombre
 if(/^(?:serpiente|liebre|lombriz|perdiz|nuez|vid)$/u.test(nombre))return 'la '+nombre
 if(/^(?:águila|alga|águila real|agua)$/u.test(nombre))return 'el '+nombre
 return sustantivo56('el '+nombre)?.singular??nombre
}
const etiqueta=(s,id)=>id.length===1?id.toUpperCase():raiz(s)
const plural=nombre=>nombre.length<2?nombre:/^(?:fitoplancton|maíz|trigo|césped|pasto|vegetación|alfalfa|hierba|grama|zacate)$/u.test(nombre)?nombre:(sustantivo56(nombre)?.basePlural??nombre)

// Extrae relaciones nuevas. Nunca trata «¿quién se come al zorro?» como
// una afirmación. Las etiquetas con nombres desconocidos se conservan.
function hechos(q,t,previo){
 const etiquetas=new Map(),tipos=new Set(),vegetacion=new Set(),enlaces=[],quitar=[]
 const formas=new Map(palabras(q).map(x=>[normal(x),x.toLowerCase()]))
 const letras=new Set(palabras(q).filter(x=>/^[A-Z]$/u.test(x)).map(normal))
 function registrar(x){
  if(!x||x.length>35||excluir.test(x)&&!letras.has(x))return null
  const original=formas.get(x)??x
  const id=clave(original)
  if(!id||id.length>35||id==='constructor'||id==='prototype')return null
  etiquetas.set(id,etiqueta(original,id))
  return id
 }
 function une(a,b,neg=false){
  const origen=registrar(a),destino=registrar(b)
  if(origen&&destino)(neg?quitar:enlaces).push([origen,destino])
 }
 const bases=new Map()
 let aclarar
 function pronombre(frase,sujeto,pronombre,verbo,indice,texto){
  // «Se lo come» puede referirse a cualquiera de dos nombres anteriores.
  // Sólo resolver la referencia cuando coincide una única flexión nominal.
  const antes=texto.slice(0,indice)
  const ultimo=[...antes.matchAll(/(?<!\p{L})(\p{L}+) (?:se )?(?:comen?|devoran?|consumen?|alimentan? de|alimentan? a|cazan?) (?:(?:a|al|del) )?(?:los |las |el |la |un |una |unos |unas )?(\p{L}+)/gu)].at(-1)
  const opciones=ultimo?distintos([ultimo[1],ultimo[2]]):previo?.foco?[previo.foco]:[]
  const genero=pronombre.includes('a')?'f':'m',numero=pronombre.endsWith('s')?'plural':'singular'
  const compatibles=opciones.filter(x=>{
   const lema=bases.get(clave(x))??formas.get(x)??new Map(previo?.nombres??[]).get(x)??x
   const f=sustantivo56(lema)
   return (!f?.genero||f.genero===genero)&&(!ultimo||!f?.numero||f.numero==='ambiguo'||f.numero===numero)
  })
  if(compatibles.length===1)return sujeto+' '+verbo+' '+compatibles[0]
  if(opciones.length&&!excluir.test(sujeto)){
   const actor=formas.get(sujeto)??sujeto
   aclarar={actor:raiz(actor),opciones:opciones.map(clave),pronombre}
  }
  return frase
 }
 // El complemento individualiza al productor. Dos plantas distintas
 // siguen teniendo identificadores diferentes en la misma red.
 const z=nombrarBase(t,formas,bases).replace(/(?:->|=>|–>|⇒|→)/gu,' → ')
  .replace(/\b(?:al|a la|a las|a los) (\p{L}+) (?:tambien )?(?:se )?(?:lo|la|los|las) (?:comen?|comio|devoran?|cazan?) (?:un |una |unos |unas |el |la |los |las )?(\p{L}+)/gu,'$1 es presa de $2')
  .replace(/\b(\p{L}+) se (lo|la|los|las) (comen?|comio|devoran?)\b/gu,pronombre)
  .replace(/\b(?:al|del)\b/gu,p=>p==='al'?'a':'de')
  .replace(/\b(?:y|,|que) (?:este|esta|estos|estas) (?:ultim[oa]s? )?(?=(?:se )?(?:come|alimenta|devora|consume|caza))/gu,'y que ')
  .replace(/\b(?:el|la|las|los|un|una|unos|unas|ese|esa|esos|esas|este|esta|estos|estas|dicho|dicha)\b/gu,' ')
  .replace(/\s+/gu,' ').trim()
 const hayFlecha=z.includes('→')
 for(const m of z.matchAll(/(?=(?<!\p{L})(\p{L}+) → (\p{L}+))/gu))une(m[1],m[2])
 if(!hayFlecha){
  const grupo=z.match(/\bcadena(?: (?:alimentaria|trofica|alimenticia))?(?: de|:)? ((?:\p{L}+, ){1,10}\p{L}+ y \p{L}+)/u)
  if(grupo){
   const ruta=grupo[1].split(/, | y /u)
   if(vegetales.has(clave(ruta[0]))||/productor|trofica|alimentaria|alimenticia/.test(z)){
    for(let i=1;i<ruta.length;i++)une(ruta[i-1],ruta[i])
   }
  }
 }
 // Verificar «¿M come N?» no equivale a declarar el enlace.
 for(const grupo of z.matchAll(/([^!.;?¿¡]+)([!.;?¿¡]|$)/gu)){
  let s=grupo[1].trim()
  if(!s)continue
  if((z[grupo.index-1]==='¿'||grupo[2]==='?')&&!suponer.test(s)&&!guia.test(s))continue
  // Separamos también cuando faltan los signos de apertura.
  if(/^(?:y )?(?:(?:(?:a|de|con) )?(?:quien(?:es)?|que|cual(?:es)?|cuantos?|como|por que|dime|explica|identifica|clasifica)|es|son)\b/u.test(s))continue
  s=s.split(/\b(?:quien(?:es)?|cual(?:es)?|en que nivel|dime|que papel|que tipo|que nivel|cuantos niveles)\b/u)[0]
  s=s.replace(/\b(\p{L}+) (?:ya )?no (?:se )?(?:comen?|alimentan? de|consumen?) (?:a )?\p{L}+, (?:ahora )?(?=(?:se )?(?:comen?|alimentan? de|consumen?) )/gu,(trozo,nombre)=>trozo+nombre+' ')
  // Se pueden aportar las raíces más tarde, después de una aclaración.
  for(const m of s.matchAll(/(?<!\p{L})(\p{L}+) (?:es|son|actua como|hace de) (?:productor(?:a|es|as)?|autotrof[oa]s?|plantas?|algas?)\b|(?<!\p{L})(\p{L}+) (?:hacen? fotosintesis|realizan? (?:la )?fotosintesis|producen? su (?:propio )?alimento)\b|\bproductor(?:a)?(?: primari[oa])? es (\p{L}+)/gu)){
   const id=registrar(m[1]??m[2]??m[3])
   if(id)tipos.add(id)
   if(id&&/\bfotosintesis|plantas?|algas?/.test(m[0]))vegetacion.add(id)
  }
  let anterior
  // En «B come A» y «A alimenta a B» la misma flecha apunta hacia B.
  const regla=/(?<!\p{L})(\p{L}+) (?:(?:tambien|ademas|ahora) )?(?:(ya no|no) )?(?:se )?(comen?|comio|comieron|comera|comeran|devoran?|consumen?|cazan?|depredan?|alimentan? de|nutren? de|viven? de|alimentan? a|sirven? de alimento (?:a|para)|(?:es|son) (?:presa(?:s)? de|(?:consumid|comid|devorad|cazad)[oa]s? por)) (?:a )?(\p{L}+)(?: y (\p{L}+) a (\p{L}+)| y (?:a )?(\p{L}+)(?=\s*$|,)|,? sino (?:a )?(\p{L}+))?/gu
  for(const m of s.matchAll(regla)){
   // La relativa puede introducir un consumidor recién mencionado,
   // aunque el verbo principal no describa alimentación.
   const antecedente=m[1]==='que'?s.slice(0,m.index).match(/(\p{L}+),? $/u)?.[1]:null
   const sujeto=m[1]==='que'?(antecedente&&!excluir.test(antecedente)?antecedente:anterior):m[1]
   const directa=/alimentan? a|sirven? de alimento|^(?:es|son) /.test(m[3])
   const enlazar=(a,b,neg)=>directa?une(a,b,neg):une(b,a,neg)
   const conjunto=s.slice(0,m.index).match(/(?:^|, )(\p{L}+) y $/u)
   if(conjunto&&/n(?: |$)|^son /.test(m[3]))enlazar(conjunto[1],m[4],!!m[2])
   enlazar(sujeto,m[4],!!m[2])
   if(m[6])enlazar(m[5],m[6],!!m[2])
   if(m[7])enlazar(sujeto,m[7],!!m[2])
   if(m[8]&&m[2])enlazar(sujeto,m[8],false)
   anterior=m[4]
  }
 }
 for(const [id,nombre] of bases){
  if(!tipos.has(id)&&!enlaces.some(([origen])=>origen===id))continue
  etiquetas.set(id,nombre)
  tipos.add(id)
  vegetacion.add(id)
 }
 return {etiquetas,tipos,vegetacion,enlaces,quitar,hayFlecha,aclarar}
}

// Una sustitución cambia la identidad en todas las aristas del relato. No
// atribuye al nuevo organismo las propiedades biológicas del reemplazado.
function editar(q,t,previo){
 if(!/\b(?:en vez|en lugar|reemplaz\w*|sustitu\w*|cambia\w*|cambio|corrijo|correccion|equivoque|quise decir|no era\w*|sino|ocup\w* el lugar)\b/u.test(t))return null
 const nombres=new Map(previo.nombres)
 const formas=new Map(palabras(q).map(x=>[normal(x),x.toLowerCase()]))
 const bases=new Map()
 let s=nombrarBase(t,formas,bases).replace(/\b(?:del|al)\b/gu,x=>x==='del'?'de':'a')
  .replace(/\b(?:el|la|las|los|un|una|unos|unas|esa|ese|esas|esos)\b/gu,' ')
  .replace(/\s+/gu,' ').trim().replace(/ y (?=dime |quien |cual |que nivel )/gu,', ')
 const porPapel=s.match(/\b(?:cambia|cambiar|cambio|sustituye|sustituir|sustituyo|reemplaza|reemplazar|reemplazo|en (?:lugar|vez) de) (?:a )?((?:primer|segundo|tercer|cuarto|quinto|sexto) (?:eslabon|nivel|consumidor)|consumidor(?:a)? (?:primari|secundari|terciari|cuaternari)[ao]|productor(?:a)?)(?=,? (?:por|con|va|van|debe|hay|es|pon|entra) )/u)
 let resuelto
 if(porPapel){
  const g=analizar(previo),i=nivel(porPapel[1])
  const candidatos=g.ids.filter(x=>g.nodos.get(x).rutas.has(i))
  if(candidatos.length!==1)return {error:'No hay un único organismo con ese papel. ¿Cuál quieres sustituir?',estado:previo}
  resuelto=candidatos[0]
  s=s.replace(porPapel[1],resuelto)
 }
 const ida=s.match(/\ben (?:vez|lugar) de (\p{L}+),? (?:ahora )?(?:va|van|iba|iban|hay|pon|ponemos|entra|aparece|es|son|era|eran|debe ir|deberia ir|debe estar|debe decir|decia|quise decir|ponte|coloca|puse|queria decir) (\p{L}+)(?=$|[,.¿?!;]| en )/u)
  ??s.match(/\b(?:cambia|cambio|cambiar|cambiamos|cambiemos|reemplaza|reemplazo|reemplazar|reemplazamos|sustituye|sustituyo|sustituir|sustituimos|sustituyamos) (?:a )?(\p{L}+) (?:por|con) (\p{L}+)(?=$|[,.¿?!;]| en )/u)
  ??s.match(/\b(?:no (?:era|es|eran|son)|donde (?:puse|dije)|dije) (\p{L}+),? (?:sino |en realidad )?(?:era|es|eran|son|quise decir|queria decir|debe decir|pon) (\p{L}+)(?=$|[,.¿?!;]| en )/u)
  ??s.match(/\bno (?:era|es|eran|son) (\p{L}+),? sino (\p{L}+)(?=$|[,.¿?!;]| en )/u)
 const vuelta=ida?null:s.match(/(?<!\p{L})(\p{L}+) (?:(?:reemplaza|sustituye) a|en (?:lugar|vez) de|ocupa (?:el )?lugar de) (\p{L}+)(?=$|[,.¿?!;]| en )/u)
 if(!ida&&!vuelta)return null
 const anterior=ida?.[1]??vuelta[2],actual=ida?.[2]??vuelta[1]
 const viejo=resuelto??clave(formas.get(anterior)??anterior),nombre=formas.get(actual)??actual
 const id=clave(nombre)
 if(!nombres.has(viejo)){
  if(!nombres.has(id)&&!tramas.test(t))return null
  return {error:'No encuentro el eslabón que quieres sustituir. ¿Cuál de los organismos de la red debo cambiar?',estado:previo}
 }
 const consulta=/^\s*¿/u.test(t)||/^[^.¿?]*\?$/u.test(t)
 if(consulta&&!suponer.test(t)&&!/\b(?:puedes|podrias|quiero|corrijo|equivoque|cambiemos)\b/u.test(t))
  return {error:'Hasta ahora aparece '+sujeto(nombres.get(viejo))+'. ¿Quieres cambiar ese eslabón? Indica «sustituye» si es una corrección.',estado:previo}
 if(id.length>35||excluir.test(id)&&id.length>1||/^(?:constructor|prototype|quien|come|estaba|esta|aparece)$/u.test(id))
  return {error:'Necesito un nombre para sustituir a ese organismo.',estado:previo}
 if(nombres.has(id)&&viejo!==id)return {error:'Ese organismo ya aparece en la red. ¿Qué enlace quieres corregir sin fusionar dos eslabones?',estado:previo}
 const editarId=x=>x===viejo?id:x
 const etiquetas=previo.nombres.map(([k,v])=>k===viejo?[id,bases.get(id)??etiqueta(nombre,id)]:[k,v])
 const enlaces=previo.enlaces.map(par=>par.map(editarId))
 const estado={tipo:'red60',nombres:etiquetas,enlaces,productores:previo.productores.filter(x=>x!==viejo||viejo===id),
  vegetacion:(previo.vegetacion??[]).filter(x=>x!==viejo||viejo===id)}
 if(bases.has(id)){
  if(!estado.productores.includes(id))estado.productores.push(id)
  if(!estado.vegetacion.includes(id))estado.vegetacion.push(id)
 }
 if(previo.foco)estado.foco=editarId(previo.foco)
 if(previo.energia&&previo.enlaces.some(([,b])=>b===viejo))estado.energia={...previo.energia}
 return {estado,nueva:true,edicion:true}
}

function construir(q,t,previo){
 if(nuevo.test(t))previo=null
 if(previo?.incompleto){
  const respuesta=plano(t).match(/^(?:(?:me referia|quise decir|es|era|come|se come) )?(?:a |al |a la |a los |a las |el |los |la |las )?(\p{L}+)$/u)
  const id=respuesta&&clave(respuesta[1])
  const {incompleto,...base}=previo
  if(id&&incompleto.opciones.includes(id)&&new Map(base.nombres).has(id)){
   // La respuesta corta aporta el argumento que faltaba. Validar el nuevo
   // enlace igual que si el usuario hubiera escrito una oración completa.
   const declarada=incompleto.actor+' se come a '+new Map(base.nombres).get(id)+'.'
   return construir(declarada,normal(declarada),base)
  }
 }
 if(previo){
  const correccion=editar(q,t,previo)
  if(correccion)return correccion
 }
 if(previo?.pendiente&&/^(?:si|si lo es|correcto|asi es|(?:si )?(?:es (?:un |una )?(?:productor(?:a)?|planta|alga|autotrof[oa])|(?:hace|realiza) (?:la )?fotosintesis|produce su (?:propio )?alimento))$/u.test(plano(t))){
  const sinBase=analizar(previo).falta
  if(sinBase.length===1){
   const id=sinBase[0]
   const estado={...previo,productores:distintos([...previo.productores,id]),pendiente:null}
   if(/planta|alga|fotosintesis/.test(t))estado.vegetacion=distintos([...(previo.vegetacion??[]),id])
   return {estado,nueva:true,pendiente:previo.pendiente}
  }
 }
 const h=hechos(q,t,previo)
 const hayDatos=h.enlaces.length||h.quitar.length||h.tipos.size
 if(!hayDatos)return previo?{estado:previo,nueva:false,aclarar:h.aclarar}:null
 const viejas=new Map(previo?.nombres??[])
 const compartido=[...h.etiquetas.keys()].some(x=>viejas.has(x))
 const prosigue=!!previo&&(compartido||cambio.test(t)||/^y /.test(plano(t)))
 const bio=tramas.test(t)||contextos.test(t)||h.tipos.size||/\bcadena\b/u.test(t)
 const base=h.enlaces.some(([a])=>vegetales.has(a))
 const natural=/^(?:el|la|las|los|un|una|unos|unas) \p{L}+ (?:se )?(?:comen?|alimentan? de|devoran?|consumen?) (?:el |la |las |los )?\p{L}+[.!]?$/u.test(t)&&!/\b(?:niñ[ao]s?|abuel[oa]s?|padres?|mama|papa|madres?|persona|hombre|mujer|joven|gente|familia)\b/u.test(t)
 if(!prosigue&&!bio&&!(base&&(h.hayFlecha||h.enlaces.length>1||natural||h.aclarar)))return null
 if(!prosigue&&!h.enlaces.length&&(!h.tipos.size||!tramas.test(t)))return null
 if(!prosigue||h.hayFlecha&&h.enlaces.length>1&&!cambio.test(t))previo=null
 const nombres=new Map(previo?.nombres??[])
 for(const [id,forma] of h.etiquetas)if(!nombres.has(id))nombres.set(id,forma)
 const productores=distintos([...(previo?.productores??[]),...h.tipos])
 const enlaces=(previo?.enlaces??[]).filter(([a,b])=>!h.quitar.some(([x,y])=>x===a&&y===b))
 for(const [a,b] of h.enlaces)if(!enlaces.some(([x,y])=>x===a&&y===b))enlaces.push([a,b])
 const activos=new Set([...enlaces.flat(),...productores])
 for(const k of nombres.keys())if(!activos.has(k))nombres.delete(k)
 if(nombres.size>topes.nodos||enlaces.length>topes.enlaces)
  return {error:'La red es demasiado grande para identificar las rutas con seguridad. Dame un tramo con menos organismos.'}
 if(!nombres.size)return {error:'Falta una relación de alimentación afirmativa. ¿Qué organismo consume a cuál?'}
 const estado={tipo:'red60',nombres:[...nombres],productores,enlaces}
 estado.vegetacion=distintos([...(previo?.vegetacion??[]),...h.vegetacion])
 if(previo?.energia)estado.energia={...previo.energia}
 if(previo?.foco&&nombres.has(previo.foco))estado.foco=previo.foco
 return {estado,nueva:true,negaciones:h.quitar.length,pendiente:h.tipos.size||h.enlaces.length?previo?.pendiente:null,aclarar:h.aclarar}
}

// Orden topológico. Un consumidor puede ocupar varios niveles en una red.
// Guardamos un camino por longitud y destino y evitamos enumerar todas las
// rutas posibles. Una raíz sin evidencia nunca se convierte en productor.
function analizar(estado){
 const nombres=new Map(estado.nombres),ids=[...nombres.keys()]
 const nodos=new Map(ids.map(id=>[id,{alimentos:[],consumidores:[],rutas:new Map()}]))
 for(const [a,b] of estado.enlaces){
  nodos.get(a).consumidores.push(b)
  nodos.get(b).alimentos.push(a)
 }
 const cola=ids.filter(x=>!nodos.get(x).alimentos.length)
 const falta=cola.filter(id=>!vegetales.has(id)&&!estado.productores.includes(id))
 for(const x of cola)if(!falta.includes(x))nodos.get(x).rutas.set(0,[x])
 const entradas=new Map(ids.map(x=>[x,nodos.get(x).alimentos.length]))
 for(const x of cola){
  const nx=nodos.get(x)
  for(const y of nx.consumidores){
   const ny=nodos.get(y)
   for(const [i,r] of nx.rutas)if(!ny.rutas.has(i+1))ny.rutas.set(i+1,[...r,y])
   entradas.set(y,entradas.get(y)-1)
   if(!entradas.get(y))cola.push(y)
  }
 }
 const nombre=x=>nombres.get(x)
 const ruta=xs=>xs.map(nombre).join(' → ')
 const refiere=s=>distintos(palabras(s).map(clave).filter(x=>nombres.has(x)))
 return {nodos,nombre,ruta,refiere,ids,falta,ciclo:cola.length!==ids.length}
}

const ordenes=['productor','primario','secundario','terciario','cuaternario','quinto','sexto']
const funcionProductor=/\b(?:autotrof[oa]s?|(?:producen?|fabrican?|elaboran?) su (?:propio )?alimento|base de (?:esta |la )?cadena)\b/u
const fotosintesis=/\b(?:hacen?|realizan?|puede hacer|pueden hacer) (?:la )?fotosintesis\b/u
function rol(i,femenino=false){
 if(i===0)return 'productor'
 const orden=ordenes[i]??'de orden '+i
 return femenino?'consumidora '+orden.replace(/o$/u,'a'):'consumidor '+orden
}
function nivel(s){
 const ord=s.match(/\b(primer|segundo|tercer|cuarto|quinto|sexto) (?:consumidor|orden)\b/u)
 if(ord){
  return ['','primer','segundo','tercer','cuarto','quinto','sexto'].indexOf(ord[1])
 }
 if(/\bproductor(?:a|as|es)?\b/u.test(s)||funcionProductor.test(s))return 0
 const i=ordenes.findIndex((x,j)=>j&&new RegExp('\\b'+x.slice(0,-1)+'[ao]s?\\b').test(s))
 if(i!==-1&&!/\bnivel/.test(s))return i
 const n=s.match(/\b(?:nivel|eslabon)(?: trofico)? (?:numero )?(\d+)\b/u)?.[1]
 if(n)return +n-1
 const o=s.match(/\b(primer|primero|segundo|tercer|tercero|cuarto|quinto|sexto) (?:nivel|eslabon)\b/u)
 if(o)return ['primero','segundo','tercero','cuarto','quinto','sexto'].indexOf(o[1].replace(/r$/u,'ro'))
 if(/\bherbivor[oa]s?\b/u.test(s))return 1
 return null
}
function vinculos(estado,g){
 if(!g.ciclo&&g.ids.length===estado.enlaces.length+1&&g.ids.every(x=>g.nodos.get(x).alimentos.length<=1&&g.nodos.get(x).consumidores.length<=1)){
  const ruta=[g.ids.find(x=>!g.nodos.get(x).alimentos.length)]
  while(g.nodos.get(ruta.at(-1)).consumidores.length)ruta.push(g.nodos.get(ruta.at(-1)).consumidores[0])
  return g.ruta(ruta)
 }
 return estado.enlaces.map(([a,b])=>g.ruta([a,b])).join(', ')
}

// Buscar un camino sin suponer que existe una relación directa. Si ninguna
// de las dos direcciones sirve, aún pueden compartir alimento o consumidor.
function vincular(g,a,b,s){
 if(g.ciclo)return 'Hay un ciclo. ¿Por qué tramo de esta red quieres seguir el flujo de energía?'
 function buscar(inicio,fin){
  const cola=[[inicio]],vistos=new Set([inicio])
  for(const camino of cola){
   for(const siguiente of g.nodos.get(camino.at(-1)).consumidores){
    if(siguiente===fin)return [...camino,fin]
    if(vistos.has(siguiente))continue
    vistos.add(siguiente)
    cola.push([...camino,siguiente])
   }
  }
  return null
 }
 const ruta=buscar(a,b)??buscar(b,a)
 const comun=k=>g.nodos.get(a)[k].filter(x=>g.nodos.get(b)[k].includes(x)).map(g.nombre)
 const recursos=comun('alimentos'),consumidores=comun('consumidores')
 const comparte=/comparten|comun|mismo alimento|misma presa/.test(s)
 if(comparte&&!recursos.length&&/alimento|presa|comida/.test(s))return 'No hay un alimento en común registrado para ambos en esta red.'
 if(comparte&&!consumidores.length&&/depredador|consumidor/.test(s))return 'No hay un consumidor en común registrado para ambos en esta red.'
 if(ruta&&!comparte){
  const alimento=g.nombre(ruta[0]),destino=sujeto(g.nombre(ruta.at(-1)))
  if(ruta.length===2)return 'Hay un vínculo directo. '+mayus(destino)+' se alimenta de '+plural(alimento)+'. '+g.ruta(ruta)+'.'
  const intermedios=lista(ruta.slice(1,-1).map(g.nombre).map(sujeto))
  return 'Hay una conexión indirecta. La energía pasa de '+sujeto(alimento)+' a '+destino+' a través de '+intermedios+'. '+g.ruta(ruta)+'.'
 }
 const datos=[]
 if(recursos.length)datos.push('Comparten alimento. Ambos consumen '+lista(recursos.map(plural))+'. La competencia dependería de si ese recurso es limitado.')
 if(consumidores.length)datos.push('Comparten '+(consumidores.length>1?'varios consumidores. ':'un consumidor. ')+mayus(lista(consumidores.map(sujeto)))+(consumidores.length>1?' se alimentan':' se alimenta')+' de ambos.')
 if(datos.length)return datos.join(' ')
 const caminos=g.ids.filter(x=>x!==a&&x!==b).map(x=>[buscar(x,a),buscar(x,b)])
  .filter(([p,q])=>p&&q).sort(([p,q],[r,s])=>p.length+q.length-r.length-s.length)
 if(caminos.length){
  const [izq,der]=caminos[0]
  return 'Hay una fuente común indirecta. Ambas rutas parten de '+sujeto(g.nombre(izq[0]))+'. Sigo '+g.ruta(izq)+' y '+g.ruta(der)+'.'
 }
 return 'No encontré una cadena que los una ni un organismo vecino en común. Puede haber otros vínculos fuera del relato.'
}
function inicioIncierto(estado,g){
 if(g.ciclo)return 'Hay un ciclo en las relaciones. Para numerar los niveles necesito una ruta sin ciclos desde un productor.'
 if(estado.productores.some(x=>g.nodos.get(x).alimentos.length))return 'Un productor declarado también recibe alimento. ¿Quieres separar sus dos papeles o corregir un enlace?'
 if(g.falta.length)return 'Falta la base de la cadena. ¿'+mayus(lista(g.falta.map(g.nombre)))+' '+(g.falta.length===1?'es un productor? Si se alimenta':'son productores? Si se alimentan')+' de otro organismo, dime de cuál.'
 return null
}

// El signo del cambio se propaga por una cadena simple solo como hipótesis
// cualitativa. Una red con vías alternativas exige datos adicionales.
function impacto(t,g,estado){
 const baja=/\b(?:se van|se va|disminuy\w*|escase\w*|desaparec\w*|se reduc\w*|se pierd\w*|quedan? (?:poc\w*|menos)|hay menos|se exting\w*|quito|quitamos|eliminamos|faltan?|baja\w*)\b/u
 const sube=/\b(?:aument\w*|llegan? mas|hay mas|se duplic\w*|crece\w*|se triplic\w*|sube\w*)\b/u
 const inicio=t.match(/^.*[.;,] *(?=¿?si )/u)
 if(inicio)t=t.slice(inicio[0].length)
 if(estado.efecto&&/^(?:y |ahora |entonces |(?=que ))(?:que (?:(?:le|les) )?(?:pasaria|sucederia|ocurriria|pasa|sucede|ocurre) )?(?:(?:a|con) )?(?:los |las |el |la |al )?\w+$/u.test(plano(t))&&g.refiere(t).length===1){
  t='si '+(estado.efecto.reducir?'disminuye ':'aumenta ')+estado.efecto.origen+', que pasa con '+t
 }
 let ambiguo=false
 const reemplazar=papel=>{
  const i=nivel(papel)
  const ids=g.ids.filter(x=>g.nodos.get(x).rutas.has(i))
  if(ids.length===1)return ids[0]
  ambiguo=true
  return papel
 }
 t=t.replace(/\b(?:productor(?:a|es|as)?(?: primari[oa]s?)?|(?:consumidor(?:a|es|as)? )?(?:primari|secundari|terciari|cuaternari)[oa]s?)\b/gu,reemplazar)
 const s=plano(t),reducir=baja.test(s)
 if(!reducir&&!sube.test(s))return null
 if(ambiguo)return 'No puedo asignar ese papel a un único organismo. ¿Cuál de ellos cambia?'
 const refs=g.refiere(s)
 if(!refs.length||!/(?:si |que pasa|pasaria|ocurre|ocurriria|afecta|efecto|tendencia|sucede)/u.test(s))return null
 if(sube.test(s)&&reducir||g.ciclo||refs.length>2||/\b(?:cuant[oa]s?|exact\w*|no)\b/.test(s))
  return 'Sin más datos no puedo estimar un cambio concreto. ¿Qué población cambia y qué otra quieres comparar manteniendo lo demás constante?'
 const fragmento=t.split(/[¿?,;.]/gu).find(x=>baja.test(x)||sube.test(x))
 const situacion=fragmento?.split(/\bsi\b/u).at(-1)
 const origen=g.refiere(situacion??'')[0]??refs[0]
 const destino=refs.find(x=>x!==origen)
 const directa=g.nodos.get(origen)
 const fin=texto=>({texto,efecto:{origen,reducir}})
 const nombres=xs=>lista(xs.map(g.nombre).map(plural))
 if(!destino){
  const pistas=[]
  if(directa.alimentos.length)pistas.push('la presión de consumo sobre '+nombres(directa.alimentos)+' podría '+(reducir?'disminuir':'aumentar'))
  if(directa.consumidores.length)pistas.push('la disponibilidad de alimento para '+nombres(directa.consumidores)+' podría '+(reducir?'disminuir':'aumentar'))
  return fin(pistas.length?'Si lo demás no cambia, '+pistas.join(' y ')+'. Es una hipótesis sobre los efectos directos.':'Me falta una relación de alimentación para estimar el efecto.')
 }
 const cola=[[origen]],vistos=new Set([origen])
 let camino
 for(const ruta of cola){
  const x=ruta.at(-1)
  if(x===destino){camino=ruta;break}
  const n=g.nodos.get(x)
  for(const y of [...n.alimentos,...n.consumidores]){
   if(vistos.has(y))continue
   vistos.add(y)
   cola.push([...ruta,y])
  }
 }
 if(!camino)return 'No tengo una ruta que conecte a esas dos poblaciones.'
 if(camino.some(id=>g.nodos.get(id).alimentos.length>1||g.nodos.get(id).consumidores.length>1))
  return 'Hay varias vías de alimentación. Con esta red sola no puedo estimar el efecto neto sobre '+sujeto(g.nombre(destino))+'. Necesito la importancia de cada vínculo.'
 let efecto=reducir?-1:1
 const pasos=[]
 for(let i=1;i<camino.length;i++){
  const x=camino[i],come=g.nodos.get(camino[i-1]).alimentos.includes(x)
  if(come)efecto=-efecto
  if(i!==camino.length-1)pasos.push('la cantidad de '+plural(g.nombre(x))+' tendería a '+(efecto>0?'aumentar':'disminuir'))
 }
 const consume=directa.alimentos.includes(camino[1])
 const siguiente=camino[1],nombre=sujeto(g.nombre(siguiente))
 // La flecha aislada no prueba caza. Separar la herbivoría, de modo que
 // nunca se trate la desaparición del herbívoro como caza de una planta.
 const depreda=consume&&!vegetales.has(siguiente)&&!g.nodos.get(siguiente).rutas.has(0)&&
  [...g.nodos.get(siguiente).rutas.keys()].some(i=>i>0)&&
  ![origen,siguiente].some(id=>/parasito|detrito|carroñ|descompon|hong[oa]|resto|cadaver|bacteri|materia/.test(id))
 const causa=depreda?(reducir?'disminuye':'aumenta')+' la cantidad de '+plural(g.nombre(origen))+' y hay '+(reducir?'menor':'mayor')+' depredación sobre '+nombre:
  (reducir?'disminuye':'aumenta')+(consume?' la presión de consumo sobre ':' la disponibilidad de alimento para ')+nombre
 const condicion=depreda?'Si el vínculo es de depredación y lo demás sigue igual':'Si lo demás se mantiene igual'
 const tendencia=efecto>0?'aumentar':'disminuir'
 return fin(condicion+', la cantidad de '+plural(g.nombre(destino))+' podría '+tendencia+' porque '+causa+'. '+
  (camino.length>2?'Es un posible efecto indirecto. En el tramo intermedio '+pasos.join(' y ')+'. ':'Es una tendencia inicial. ')+
  'Otros alimentos o depredadores pueden cambiar el resultado.')
}

// Reutiliza la fórmula de la edición 59 con la distancia que se acaba de
// deducir de la red. La eficiencia debe venir del ejercicio.
function transferencia(t,s,estado,g,refs,i){
 const a=t.replace(/(?<=\d),(?=\d)/gu,'.').replace(/(?<=\d) (?=\d{3}(?!\d))/gu,'')
 if(otraMagnitud.test(a))return null
 const magnitudes=[...a.matchAll(/\b(\d+(?:\.\d+)?) *(kj|j|kcal|cal|mj)\b/gu)]
 const tasas=[...a.matchAll(/\b(\d+(?:\.\d+)?) *(?:%|por ciento)/gu)]
 if(!magnitudes.length&&!tasas.length&&!estado.energia)return null
 const elipsis=estado.energia&&/^y (?:al |a |para |hasta )/.test(s)&&(refs.length||i!==null)
 const nuevaTasa=estado.energia&&/^(?:(?:y|si|con|ahora|solo|en cambio|es|fuera|son|seria|el|tiene) )*\d+(?:[.,]\d+)? *(?:%|por ciento|kj|mj|j|cal|kcal)(?: (?:por nivel|por paso))?$/u.test(a.replace(/[?¿!¡.]+$/u,'').replace(/^¿/u,''))
 if(estado.energia&&!elipsis&&!nuevaTasa&&!/energ|transf|recib|llega|pas[ae]|conserv|eficiencia|nivel|porcentaje/.test(a))return null
 if(!magnitudes.length&&!tasas.length&&!elipsis&&!/\b(?:energia|transfer\w*|recibe\w*|llega\w*|kj|j|cal|kcal|mj)\b/.test(s))return null
 if(!estado.energia&&!/energ|transf|recib|lleg|pas[ae]|conserv|eficiencia|nivel/.test(a))return null
 const fin=(texto,datos=estado)=>salida(datos,'flujo de energía en ecosistemas',texto,'Número de transferencias desde un productor y fracción por nivel')
 if(tasas.length>1||magnitudes.length>1||/[−-]\s*\d/u.test(a)||/\b(?:doble|mitad|dos veces|no se)\b/.test(a))return fin('Necesito una sola energía inicial y una fracción uniforme por paso para este modelo.')
 const datos={...estado.energia}
 if(magnitudes.length){
  const [,n,u]=magnitudes[0]
  datos.n=+n
  datos.unidad=({j:'J',kj:'kJ',kcal:'kcal',cal:'cal',mj:'MJ'})[u]
 }
 if(tasas.length)datos.tasa=/pierde|perdida/.test(a)?100-Number(tasas[0][1]):Number(tasas[0][1])
 if(datos.tasa<0||datos.tasa>100||datos.n>Number.MAX_SAFE_INTEGER)
  return fin('Necesito una energía inicial válida y una transferencia entre 0 % y 100 %.')
 const actualizado={...estado,energia:datos}
 if(inicioIncierto(estado,g))return fin(inicioIncierto(estado,g),actualizado)
 const objetivo=refs.at(-1)
 let grado=i===0&&objetivo&&/\bsi (?:el )?productor\b/.test(s)?null:i
 if(grado===null&&objetivo){
  const rutas=g.nodos.get(objetivo).rutas
  if(rutas.size>1)return fin('Hay varias rutas hasta '+g.nombre(objetivo)+'. ¿Por cuál pasa la energía?',actualizado)
  grado=[...rutas.keys()][0]
 }
 if(grado==null&&datos.pasos!==undefined&&(/^y |^si |^ahora /.test(plano(a))||tasas.length||magnitudes.length))grado=datos.pasos
 if(datos.n===undefined||datos.tasa===undefined){
  if(grado!=null)datos.pasos=grado
  return fin(datos.n===undefined?'¿Qué energía tiene el productor?':'¿En cada paso qué porcentaje de la energía se transfiere?',actualizado)
 }
 if(!g.ids.some(x=>g.nodos.get(x).rutas.has(grado)))return fin('¿Qué consumidor de esta red recibe la energía que quieres calcular?',actualizado)
 datos.pasos=grado
 if(!grado)return fin('El productor parte de '+fmt(datos.n)+' '+datos.unidad+'.',actualizado)
 const r=razonarVida59('Una cadena recibe '+datos.n+' '+datos.unidad+' y transfiere el '+datos.tasa+' % en cada nivel. ¿Cuánta energía queda después de '+grado+' transferencias?')
 if(!r?.respuesta)return fin('No pude verificar la energía en esa ruta. ¿Cuáles son los datos por paso?',actualizado)
 return fin((objetivo?mayus(g.nombre(objetivo))+' · ':'')+r.respuesta.replace('1 transferencias.','1 transferencia.'),actualizado)
}

function responderVecino(g,a,alimento){
 const cerca=g.nodos.get(a)[alimento?'alimentos':'consumidores']
 const consulta={a,alimento}
 if(!cerca.length)return ['Tu relato no indica '+(alimento?'de qué se alimenta ':'quién consume a ')+sujeto(g.nombre(a))+'. ¿Qué vínculo falta?','Falta una relación directa',{foco:a,consulta,grado:null},'red trófica']
 const pares=cerca.map(b=>g.ruta(alimento?[b,a]:[a,b]))
 const texto=mayus(lista(cerca.map(g.nombre).map(sujeto)))+'. Las flechas van del alimento a quien lo consume. '+mayus(pares.join(', '))+'.'
 return [texto,'Vecinos directos en el sentido solicitado',{foco:cerca.length===1?cerca[0]:null,grado:null,consulta},'red trófica']
}

function resolverRed(q,t,previo,consulta){
 const d=construir(q,t,previo)
 if(!d)return null
 if(d.error)return salida(d.estado??null,'red trófica',d.error,'Límite de la red o de la evidencia')
 const {estado,nueva}=d,g=analizar(estado),s=preguntaDe(t),pl=plano(t)
 const refs=g.refiere(s).filter(x=>x.length>1||palabras(q).includes(x.toUpperCase()))
 const ligado=refs.length||tramas.test(pl)||funcionProductor.test(s)||fotosintesis.test(s)||/\b(?:primari[oa]s?|secundari[oa]s?|terciari[oa]s?|cuaternari[oa]s?|eslabon|consume|consumen|come|comen|niveles|nivel|se alimenta|cadena|quien caza|quien sigue|quien se lo come|quien se la come|energia|eficiencia)\b/u.test(pl)
 const extremo=/^(?:y )?(?:(?:(?:quien|cual) es|que nivel (?:ocupa|tiene)) )?(?:el |la )?(?:ultim[oa]|primer[oa])(?: de (?:todos|la cadena))?$/u.test(pl)
 const explicar=/^(?:y )?(?:por que|como lo sabes|como lo dedujiste|explica(?:me)?(?: eso)?|como llegaste a eso)$/u.test(pl)
 const avanzar=/^(?:y )?(?:luego|despues|quien sigue|(?:el |la )?siguiente|(?:el |la )?que sigue)$/u.test(pl)
 if(!nueva&&!ligado&&!explicar&&!avanzar&&!extremo&&!estado.energia&&!consulta)return null
 if(!nueva&&/^(?:define|que (?:es|son) (?:un|una|la|los|las)|explica (?:el|la|que es)) /u.test(pl)&&!refs.length)return null
 const fin=(texto,razon,extra={},tema='nivel trófico')=>{
  const actualizado={...estado,...extra}
  if(!extra.efecto)delete actualizado.efecto
  if(!extra.pendiente)delete actualizado.pendiente
  if(!extra.consulta)delete actualizado.consulta
  if(!extra.incompleto)delete actualizado.incompleto
  return salida(actualizado,tema,texto,razon)
 }
 if(consulta&&g.nodos.has(consulta.a))return fin(...responderVecino(g,consulta.a,consulta.alimento))
 if(!nueva&&refs.length===2&&/[¿?]/u.test(t)&&!suponer.test(t)&&!guia.test(t)){
  const ver=hechos(q,t.replace(/[?¿]/gu,''),previo)
  if(ver.enlaces.length===1){
   const [a,b]=ver.enlaces[0]
   if(g.nodos.has(a)&&g.nodos.has(b)){
    const exacto=g.nodos.get(a).consumidores.includes(b)
    const inverso=g.nodos.get(b).consumidores.includes(a)
    const texto=exacto?'Sí, según el relato, '+g.ruta([a,b])+'.':inverso?'El relato indica el sentido opuesto, '+g.ruta([b,a])+'.':'No tengo registrado ese vínculo en tu relato.'
    return fin(texto,'Comparo el sentido de la afirmación con los enlaces sin añadir datos',{},'red trófica')
   }
  }
 }
 const grado=extremo?(/ultim/u.test(pl)?Math.max(0,...g.ids.flatMap(x=>[...g.nodos.get(x).rutas.keys()])):0):nivel(s)
 if(d.aclarar){
  const {actor,opciones,pronombre}=d.aclarar
  const nombres=opciones.filter(id=>g.nodos.has(id)).map(g.nombre).map(sujeto)
  const alternativas=nombres.length>1?', '+nombres.join(' o '):''
  const texto='¿Qué come '+sujeto(actor)+alternativas+'? Necesito el nombre al que se refiere «'+pronombre+'».'
  return fin(texto,'Mantengo las relaciones seguras y pregunto por el referente dudoso',
   {incompleto:d.aclarar,pendiente:grado!==null?{grado,s}:null},'red trófica')
 }
 if(d.pendiente&&!peticion.test(t)&&(!d.pendiente.quien||g.nodos.has(d.pendiente.quien))){
  const r=accion(estado,g,d.pendiente.s,d.pendiente.quien,d.pendiente.grado,true,false,pl)
  if(r)return fin('Retomo tu pregunta. '+r[0],...r.slice(1))
 }
 if(nueva&&estado.enlaces.length&&!peticion.test(t)&&!g.ciclo){
  const razon=d.edicion?'Sustituyo el organismo en los dos extremos de cada enlace afectado':'Integro las relaciones nuevas con las del mismo relato'
  const inicio=d.edicion?'La red corregida es ':'Según tu relato, '
  return fin(inicio+vinculos(estado,g)+'. Las flechas van del alimento a quien lo consume.',razon,{},'red trófica')
 }
 const cuant=transferencia(t,s,estado,g,refs,grado)
 if(cuant)return cuant
 if(estado.energia&&!nueva&&!ligado&&!explicar&&!avanzar&&!extremo)return null
 const efecto=impacto(t,g,estado)
 if(efecto)return fin(efecto.texto??efecto,'Propagación cualitativa según el sentido de cada relación',{efecto:efecto.efecto},efecto.texto?.includes('depredación')?'depredación':'red trófica')
 if(refs.length===2&&/\b(?:conexio\w*|enlaz\w*|entre|vincul\w*|relacion\w*|conect\w*|intermediari\w*|comparten|directamente|indirectamente|en comun)\b/u.test(s))
  return fin(vincular(g,...refs,s),'Sigo las dos direcciones posibles y busco vecinos compartidos',{},'red trófica')
 if(/\b(?:depredador(?:es)? (?:tope|final|apical|de la cima)|cima de la cadena|ultimo eslabon|nivel (?:trofico )?(?:mas alto|superior|maximo))\b/u.test(s)){
  if(g.ciclo)return fin(inicioIncierto(estado,g),'Revisión de ciclos')
  const finales=g.ids.filter(x=>!g.nodos.get(x).consumidores.length&&g.nodos.get(x).alimentos.length)
  if(finales.length)return fin(mayus(lista(finales.map(g.nombre).map(sujeto)))+(finales.length===1?' ocupa el último eslabón':' ocupan los últimos eslabones')+' en lo descrito. El relato puede omitir otros consumidores.','Busco consumidores sin otro consumidor registrado',{},'red trófica')
 }
 const porNombre=refs.length===1?refs[0]:null
 const flechas=vinculos(estado,g)
 const mostrar='Las flechas van del alimento a quien lo consume.'
 const listaRed=()=>fin('Según tu relato, '+flechas+'. '+mostrar,'Relaciones de alimentación explícitas',{},'red trófica')
 if(fotosintesis.test(s)&&/\b(?:quien|quienes|que organismo|cual|cuales)\b/u.test(s)){
  const ids=g.ids.filter(x=>g.nodos.get(x).rutas.has(0)&&(vegetales.has(x)&&x!=='productor'||estado.vegetacion?.includes(x)))
  const nombres=ids.map(x=>orgVegetal.has(x)?'la planta que produce '+plural(g.nombre(x)):sujeto(g.nombre(x)))
  return fin(ids.length?mayus(lista(nombres))+'. En esta cadena, esa producción de materia orgánica utiliza la energía de la luz.':
    'Ser productor no basta para afirmar que utiliza luz. ¿Qué organismo de la red hace fotosíntesis o es una planta?',
    'Relaciono el origen de la materia orgánica con la fuente de energía declarada',{foco:ids.length===1?ids[0]:null},'fotosíntesis')
 }
 if(/quien (?:se )?come a quien|quien (?:consume|caza) a quien|quien se alimenta de quien|(?:muestrame|dime|ordena|repite|dibuja|cual es|como queda|como es) (?:la |esa |esta )?(?:red|cadena)/u.test(s)&&estado.enlaces.length){
  const relaciones=estado.enlaces.map(([a,b])=>sujeto(g.nombre(b))+' se alimenta de '+plural(g.nombre(a)))
  return fin('En este modelo, '+lista(relaciones)+'. '+mostrar+' '+mayus(flechas)+'.','Relaciones expresas, del alimento al consumidor',{},'cadena trófica')
 }
 const tipoGrafo=/\b(?:nivel|papel|orden|tipo|lugar|eslabon|rol|posicion|clase)\b/u.test(s)
 const todos=/\b(?:(?:orden\w*|lista|enumera|todos) (?:los )?(?:niveles|eslabones|consumidores)|son (?:los )?consumidores|(?:papel|rol) (?:tiene|ocupa) cada)\b/u.test(s)
 if(todos&&grado===null&&!refs.length){
  const duda=inicioIncierto(estado,g)
  if(duda)return fin(duda,'Verificación de la base de la red')
  const inicial=s.includes('consumidores')?1:0
  const filas=[]
  for(let i=inicial;i<g.ids.length;i++){
   const ids=g.ids.filter(x=>g.nodos.get(x).rutas.has(i))
   if(ids.length)filas.push('Nivel '+(i+1)+' · '+rol(i)+' · '+lista(ids.map(g.nombre)))
  }
  if(filas.length)return fin(filas.join('\n'),'Agrupo los organismos por el número de pasos desde un productor')
 }
 if(tipoGrafo&&refs.length>1&&!/\b(?:mismo|distinto|mayor|menor)\b/u.test(s)){
  const roles=refs.map(id=>accion(estado,g,s,id,null,true,false,pl))
  return fin(distintos(roles.map(r=>r[0])).join(' '),'Comparo los caminos que llegan a cada organismo')
 }
 const alimento=/\b(?:(?:de|con) que se alimentan?|que (?:se )?(?:comen?|consumen?|devoran?|cazan?)|a quien(?:es)? (?:se )?(?:comen?|consumen?|cazan?)|presas? (?:de|del)|sus? presas?|alimento (?:de|del))\b/u.test(s)
 const come=/\b(?:come|comen|consum[en]+|caza|cazan|depredador(?:a|es)?|devora|devoran|se alimenta|se alimentan)\b/u.test(s)
 if((alimento||come)&&!tipoGrafo){
  const ids=grado===null?[]:g.ids.filter(x=>g.nodos.get(x).rutas.has(grado))
  if(grado!==null&&ids.length!==1)return fin('Necesito identificar un único organismo en ese papel. ¿A cuál te refieres?', 'Ambigüedad al convertir un papel en un organismo')
  const a=ids[0]??porNombre??(!refs.length&&/\b(?:el|ella|lo|la|ese|esa|este|esta|sus?|le)\b/u.test(s)?estado.foco:null)
  if(a)return fin(...responderVecino(g,a,alimento))
 }
 const rama=avanzar&&Number.isInteger(estado.grado)?estado.grado+1:grado
 const quien=porNombre??(explicar?estado.foco:null)
 const datos=accion(estado,g,s,quien,rama,tipoGrafo,explicar,pl)
 if(datos)return fin(...datos)
 if(nueva){
  if(!estado.enlaces.length)return fin('Tomo '+lista(estado.productores.map(g.nombre))+' como base. ¿Quién consume al productor?','Base declarada',{},'productor primario')
  if(g.ciclo)return fin(inicioIncierto(estado,g),'Verificación de ciclos',{},'red trófica')
  if(guia.test(pl)&&!d.negaciones)return null
  return listaRed()
 }
 return null
}

// Como máximo se conserva un mundo base y la rama activa. Trabajar sobre
// una copia evita tanto mutar el episodio real como anidar cada hipótesis.
function conEscenario(q,t,anterior){
 if(otroTema.test(t))return null
 const base=anterior?.original
 const vuelve=!!base&&(regresar.test(t)||/^(?:y )?(?:originalmente|antes|como era antes|como estaba antes|antes del cambio|al inicio)$/u.test(plano(t)))
 const alternativa=!!base&&/\b(?:en lugar de|en vez de|otra hipotesis|otro supuesto|alternativa)\b/u.test(t)
 const previo=vuelve||alternativa?base:anterior
 let r=resolverRed(q,t,previo)
 if(!r&&vuelve){
  if(anterior.consulta)r=resolverRed('','',base,anterior.consulta)
  if(!r&&Number.isInteger(anterior.grado))r=resolverRed('','¿Quién ocupa el nivel '+(anterior.grado+1)+'?',base)
  if(!r)r=salida(base,'red trófica','La red original incluye '+vinculos(base,analizar(base))+'.','Recuperación del escenario anterior')
  return r
 }
 if(!r||!r.estado||!previo||nuevo.test(t)||vuelve)return r
 const cambia=previo.enlaces!==r.estado.enlaces||previo.energia!==r.estado.energia
 if(base||cambia&&suponer.test(t)){
  if(!r.estado.nombres.some(([x])=>previo.nombres.some(([y])=>x===y)))return r
  const texto=r.texto.replace(/^(?:El |La |Hay |Tu |En |Según |Las |Los |Si |Falta )/u,x=>x.toLowerCase())
  return {...r,estado:{...r.estado,original:base??previo},texto:texto===r.texto?'En ese supuesto · '+texto:'En ese supuesto, '+texto}
 }
 return r
}

function accion(estado,g,s,quien,grado,tipoGrafo,explicar,pl){
 const duda=inicioIncierto(estado,g)
 if(/cuantos (?:niveles|eslabones)/u.test(s)){
  if(duda)return [duda,'La red no permite numerar los niveles con certeza']
  const n=Math.max(...g.ids.flatMap(x=>[...g.nodos.get(x).rutas.keys()]))+1
  return ['Hay '+n+' niveles en la ruta más larga. Cuento al productor como nivel 1.','Longitud máxima del camino desde un productor']
 }
 const genero=/\bconsumidora(?:s)?\b/u.test(s)
 const abreviada=/^(?:y )?(?:el |la |los |las )?[a-zñ]+$/u.test(pl)
 const preguntaDeRol=tipoGrafo||/\b(?:consumidor(?:a|as|es)?|productor(?:a|as|es)?|herbivor[oa]s?|clasifica)\b/u.test(s)
 if(quien&&(explicar||preguntaDeRol||abreviada||grado!==null)){
  const rutas=g.nodos.get(quien).rutas
  if(duda&&(!rutas.size||g.ciclo||!g.falta.length))return [duda,'Revisión de productores y rutas',{pendiente:{quien,grado,s}}]
  const respuestas=[...rutas].sort(([a],[b])=>a-b).map(([i,r])=>rol(i,genero)+' en el nivel trófico '+(i+1)+' por la ruta '+g.ruta(r))
  const cierra=rutas.size>1?' Su papel depende del camino.':duda?' Hay enlaces sin clasificar.':' El productor ocupa el primer nivel.'
  const extra={foco:quien,grado:rutas.size===1?[...rutas.keys()][0]:null}
  return [mayus(sujeto(g.nombre(quien)))+' tiene el papel de '+lista(respuestas)+'.'+cierra,'Cuento los enlaces desde un productor para cada ruta que llega a ese organismo',extra]
 }
 if(grado===null)return null
 if(duda&&(g.ciclo||!g.falta.length))return [duda,'Revisión de las relaciones']
 const candidatos=g.ids.filter(x=>g.nodos.get(x).rutas.has(grado))
 if(!candidatos.length)return [duda??'La red descrita no llega a ese nivel. ¿Qué organismo consume al último de la cadena?','No atribuyo papeles sin un camino desde un productor',duda?{pendiente:{grado,s}}:{}]
 const ruta=g.ids.flatMap(x=>[...g.nodos.get(x).rutas.values()]).sort((a,b)=>b.length-a.length)
 const trayectos=distintos(candidatos.map(id=>g.ruta(ruta.find(r=>r[grado]===id))))
 const razon='El productor ocupa el nivel 1. Cada flecha hacia un consumidor añade un nivel.'
 const detalle=(candidatos.length===1?' tiene':' tienen')+' el papel de '+rol(grado,genero)
 const matiz=duda?' Hay ramas sin productor identificado.':candidatos.some(x=>g.nodos.get(x).rutas.size>1)?' El mismo organismo también aparece a otro nivel.':''
 const organismos=candidatos.map(x=>grado===0&&orgVegetal.has(x)?'la planta que produce '+plural(g.nombre(x)):sujeto(g.nombre(x)))
 const trayecto=(trayectos.length===1?' Sigo la ruta ':' Sigo las rutas ')+lista(trayectos)
 return [mayus(lista(organismos))+detalle+' en el nivel '+(grado+1)+'.'+trayecto+'.'+matiz,razon,{foco:candidatos.length===1?candidatos[0]:null,grado}]
}

// Otras conexiones escolares. La secuencia de etapas y la posición en
// la secuencia son datos separados para poder cambiar de pregunta.
function desarrollo(t,previo){
 const p=plano(t)
 const oruga=/\borugas?\b/u.test(p),pupa=/\b(?:pupas?|crisalidas?)\b/u.test(p)
 const larva=oruga||/\blarvas?\b/u.test(p),ninfa=/\bninfas?\b/u.test(p)
 const adulto=/\b(?:adult[oa]s?|mariposas?|escarabajos?|polillas?|abejas?)\b/u.test(p)
 const niega=/\b(?:sin|no (?:hay|tiene|forma|pasa por|se forma|aparece)) (?:una |la |fase de |etapa de )?(?:pupa|crisalida)\b/u.test(p)
 const conocida=previo?.tipo==='ciclo60'
 const pista=oruga&&/mariposa|polilla/u.test(p)||larva&&pupa||ninfa&&adulto||pupa&&adulto
 const tema=/\bmetamorfosis\b/u.test(p)
 const sigue=conocida&&/\b(?:antes|despues|sigue|luego|siguiente|anterior|etapas?|fases?|orden|pupa|crisalida|larva|oruga|ninfa|adulto|incompleta|completa)\b/u.test(p)
 if(!pista&&!tema&&!sigue)return null
 if(/\b(?:kafka|personaje|novela|literatura|renacuajo|rana|sapo|anfibio|metafora|metamorfic\w*)\b/u.test(p))return null
 const incompleta=niega||ninfa||/\bincompleta\b/.test(p)
 const variante=incompleta?'incompleta':pista||pupa||/\bcompleta\b/.test(p)?'completa':previo?.variante
 const fuente='https://askabiologist.asu.edu/'+(variante==='incompleta'?'incomplete':'complete')+'-metamorphosis'
 const serie=variante==='incompleta'?['huevo','ninfa','adulto']:['huevo','larva','pupa','adulto']
 const estado={tipo:'ciclo60',variante}
 const fin=texto=>salida(estado,'metamorfosis',texto,'Etapas identificadas y orden del desarrollo de los insectos',fuente)
 if(incompleta&&pupa&&!niega&&ninfa)return fin('Hay pistas de dos ciclos. ¿La ninfa pasa directamente a adulta o aparece una fase de pupa?')
 if(!variante)return fin('La metamorfosis es una transformación del cuerpo durante el desarrollo. En insectos, una pupa entre la larva y el adulto indica metamorfosis completa.')
 const ali=p.replace(/\bcrisalida\b/gu,'pupa').replace(/\boruga\b/gu,'larva')
 const direccion=/\b(?:antes|anterior|precede)\b/u.test(p)?-1:/\b(?:despues|sigue|siguiente|luego|sale de)\b/u.test(p)?1:0
 const menciona=serie.map((x,i)=>palabras(ali).includes(x)?i:-1).filter(x=>x!==-1)
 const indice=menciona.length===1?menciona[0]:conocida&&previo.variante===variante&&!menciona.length?previo.fase:undefined
 const ruta=serie.join(' → ')
 if(direccion&&indice!==undefined&&serie[indice+direccion]&&!/como se llama|nombre|proceso|transformacion/.test(p)){
  estado.fase=indice+direccion
  return fin((direccion>0?'Después de la etapa de ':'Antes de la etapa de ')+serie[indice]+' viene la fase de '+serie[estado.fase]+'. '+ruta+'.')
 }
 if(indice!==undefined)estado.fase=indice
 const motivo=incompleta?'La ninfa pasa a adulta sin una etapa de pupa.':'Hay una etapa de pupa entre la larva y el adulto.'
 const ejemplo=variante==='completa'&&/oruga|mariposa|crisalida/.test(p)?' En una mariposa, la oruga es la larva y la crisálida es la pupa.':''
 return fin('Es metamorfosis '+variante+'. '+mayus(ruta)+'. '+motivo+ejemplo)
}

function polen(t,previo){
 const p=plano(t)
 const pista=/\bpolen\b/u.test(p)&&/\b(?:estigma|flor(?:es)?|antera|polinizador\w*)\b/u.test(p)&&
  /\b(?:lleg\w*|pasa\w*|transp\w*|traslad\w*|transfi\w*|llev\w*|deposita\w*|muev\w*|paso|transferencia|qued\w*|cae\w*|puso|llevo)\b/u.test(p)
 const sigue=previo?.tipo==='polen60'&&/\b(?:semillas?|fecundacion|ovulo|polen|estigma|polinizacion|despues|luego|viento|abejas?)\b/u.test(p)
 if(!pista&&!sigue&&!/\bpolinizacion\b/u.test(p))return null
 if(/\b(?:alerg\w*|simbol\w*|azar|alelo|genet\w*|genico|contamin\w*|ecosistemic\w*|transferencia de genes|dosis|mutualismo|competencia|simbiosis)\b/u.test(p))return null
 if(!sigue&&!pista&&!/\b(?:semilla|fecundacion|ovulo)\b/u.test(p))return null
 const estado={tipo:'polen60'}
 const r=texto=>salida(estado,'polinización',texto,'Transportar polen y fecundar un óvulo son sucesos diferentes')
 if(/\b(?:no (?:se )?(?:transfiere|llega|lleva|deposita|pasa)|sin (?:llegar|transportar|depositar))\b/u.test(p))
  return r('Sin evidencia de que el polen llegue al estigma de una flor no puedo afirmar que hubo polinización.')
 if(/\b(?:semillas?|ovulos?|fecundacion|fecundar|despues|sigue|luego)\b/u.test(p)){
  const paso=resolverAdicionalBio59('¿Qué relación hay entre polen, polinización y semillas de una planta con flores?')
  if(paso?.respuesta)return salida(estado,paso.tema,paso.respuesta,paso.metodo,paso.fuente)
 }
 const origen=fichas.get('polinización')
 if(!pista&&sigue&&/\b(?:abejas?|viento)\b/u.test(p))
  return r(origen.ejemplo+' '+origen.limite)
 const condicion=!p.includes('estigma')?' Para confirmarlo, el polen debe llegar al estigma.':''
 return r((condicion?'Puede ser polinización. ':'Es la polinización. ')+origen.explicacion+condicion+' '+origen.limite)
}

// Una especie o subgrupo en relación con el recuento completo. El cociente
// es parte / total. No se trata de un cambio temporal entre dos cantidades.
const censos=/\b(?:animales|aves|peces|reptiles|mamiferos|anfibios|ejemplares|arboles|plantas|insectos|especies|individuos|poblacion|arbolado|manada|bandada|especimenes|flores|reserva natural|bosque|fauna|colonias?)\b/u
function proporcion(q,t,previo){
 const anterior=previo?.tipo==='parte60'?previo:null
 const p=plano(t)
 const pedido=/\b(?:porcentaje|proporcion|fraccion|parte del total|abundancia relativa|por ciento|cuantos?|cuantas?)\b|%/u.test(p)
 if(!anterior&&(!censos.test(p)||!pedido))return null
 if(/\b(?:crecimiento|aument\w*|disminu\w*|nacieron|llegaron|murieron|cambio|cambiaron|redujo|subio|bajo|descuento|probabilidad|cada|doble|mitad|tasa|perdio|inicial|diferencia|menos de|mas de|aproximad\w*|promedio|alelo|genetica|dominante|recesiv\w*|cruz\w*|densidad|metros?|km|precio|repart\w*)\b/u.test(p))return null
 if(/[−-]\s*\d|\d[,.]\d|\d+\s*%|\d+\s+por ciento/u.test(t))return null
 const cifras=[...p.matchAll(/\b\d+\b/gu)]
 if(cifras.length>2||cifras.some(x=>!Number.isSafeInteger(+x[0])))return null
 const originales=new Map(palabras(q).map(x=>[normal(x),x.toLowerCase()]))
 let estado
 if(cifras.length===2){
  if(!censos.test(p)||!/porcentaje|proporcion|fraccion|parte del total|abundancia relativa|por ciento|%/u.test(p))return null
  const [a,b]=cifras
  const entre=p.slice(a.index+a[0].length,b.index).trim()
  const despues=p.slice(b.index+b[0].length).trim()
  const antes=p.slice(0,a.index).trim()
  let inverso=false
  if(/^(?:de|de los|de las|del total de)$/.test(entre)||/^\p{L}+ (?:de|del)(?: los| las| un total de| total de)?$/u.test(entre))inverso=true
  else if(!/\b(?:de|entre|sobre|total de|grupo de) (?:las |los |esos |esas )?$/u.test(antes+' ')&&!/\b(?:de los cuales|de las cuales|en total|de ellos|de ellas|de esas|de esos|en conjunto)\b/u.test(entre)&&
   !(/\b(?:contamos|observamos|hay|registramos|censamos|censo de|tenemos|habia)$/u.test(antes)&&/^(?:son|eran|fueron) /u.test(despues)))return null
  const grupo=(inverso?despues:entre).split(' ')[0]
  const parte=(inverso?entre.match(/^(\p{L}+) del?\b/u)?.[1]??despues.match(/\b(?:son|eran|fueron|hay) (\p{L}+)/u)?.[1]:
   despues.match(/^(?:(?:son|eran|fueron|resultaron ser|corresponden a|de ellas son|de ellos son|de ellas eran|de ellos eran|son de la especie) )?(\p{L}+)/u)?.[1])
  if(!grupo||!parte||!censos.test(grupo)||/^(?:de|del|por|que|y|las|los|en|eran|son|hay|no|cual|si|el|la|un|una|otros|otras|mismo|total)$/u.test(parte))return null
  estado={tipo:'parte60',grupo:originales.get(grupo)??grupo,nombre:originales.get(parte)??parte,total:+(inverso?b:a)[0],parte:+(inverso?a:b)[0]}
 }else if(anterior){
  if(!pedido&&!/^(?:y |ahora |si |entonces |el resto|los demas|las demas|los otros|las otras)/u.test(p))return null
  const contiene=xs=>palabras(p).some(x=>clave(x)===clave(xs))
  const base=contiene(anterior.grupo)||/\btotal\b/u.test(p)
  const parte=contiene(anterior.nombre)
  if(!base&&!parte&&!/^(?:y |ahora |entonces )?(?:el |la |los |las )?(?:resto|demas|otras|otros|restantes|que porcentaje|que fraccion|que proporcion|el porcentaje)\b/u.test(p))return null
  estado={...anterior}
  if(cifras.length===1){
   if(base===parte)return salida(anterior,'abundancia relativa','¿Qué cambia, el recuento total o el de '+anterior.nombre+'?','Hay dos cifras posibles')
   estado[base?'total':'parte']=+cifras[0][0]
  }
 }else return null
 const {nombre,total,parte,grupo}=estado
 if(!total||parte>total)return salida(anterior,'abundancia relativa','La parte debe estar entre cero y el total, y el total debe ser positivo. ¿Puedes revisar los recuentos?','Validación del recuento')
 const resto=/\b(?:resto|restantes|otras|otros|demas|no son|no eran|no fueron)\b/u.test(p)
 const n=resto?total-parte:parte
 const texto=resto?'Quedan '+n+' de '+total+' fuera del grupo de '+nombre+'. ':'Del total de '+total+' '+grupo+', '+parte+' corresponden a '+nombre+'. '
 return salida(estado,'abundancia relativa',texto+'El porcentaje es '+fmt(n/total*100)+' %. Calculo '+n+' ÷ '+total+' × 100.','Parte del recuento dividida entre el total')
}

// Las fichas de ecología ya calculan los índices de una muestra. Se conserva
// exclusivamente la serie, de modo que otra métrica no arrastre la anterior.
function recuentos(q,t,previo){
 const p=plano(t)
 const muestra=previo?.tipo==='muestra60'
 const porcentaje=muestra&&/\b(?:porcentaje|proporcion)\b/u.test(p)
 if(!porcentaje&&!/\b(?:simpson|shannon|pielou|riqueza|abundancia|mas abundantes?|equitatividad|diversidad|biodiversidad)\b/u.test(p))return null
 const serie=q.match(/\[\s*\d+(?:\s*[,;]\s*\d+){1,59}\s*\]/gu)
 if(serie?.length===1){
  const r=resolverEcologia59(q)
  if(!r?.respuesta)return null
  return salida({tipo:'muestra60',serie:serie[0]},r.tema,r.respuesta,r.metodo,r.fuente)
 }
 // Comparamos los datos extraídos por el método ya existente antes y después
 // de separar las cantidades para no arrastrar comparaciones entre dos sitios.
 if(!serie&&/\d/.test(t)){
  const filas=[...q.toLowerCase().matchAll(/\b(\d+)\s+(\p{L}{2,30})\b/gu)]
  if(filas.length<2||filas.length>60)return null
  const r=resolverEcologia59(q)
  if(!r?.respuesta||!r.datos?.[0])return null
  const serie=filas.map(m=>m[0]).join(', ')
  const prueba=resolverEcologia59('Calcula la riqueza de especies con '+serie)
  if(prueba?.datos?.[0]!==r.datos[0])return null
  return salida({tipo:'muestra60',serie,nombres:filas.map(m=>m[2])},r.tema,r.respuesta,r.metodo,r.fuente)
 }
 if(!muestra||/\d|\[|\]|\botr[oa]|\bnuev[ao]|\b(?:humana|riqueza personal|economica|linguistica|cultural)\b/u.test(t))return null
 let solicitud=p.replace(/\bmas abundantes\b/u,'mas abundante')
 if(porcentaje){
  if(!previo.nombres)return null
  const menciona=previo.nombres.filter(x=>palabras(p).some(y=>clave(y)===clave(x)))
  if(menciona.length!==1||/\b(?:variacion|cambio|pierde|no|sin|excluye|menos|mas de|resto)\b/u.test(p))return null
  solicitud='la abundancia relativa de '+menciona[0]
 }
 const r=resolverEcologia59('Calcula '+solicitud+' para los recuentos '+previo.serie)
 return r?.respuesta?salida(previo,r.tema,r.respuesta,r.metodo,r.fuente):null
}

export function redes60(q,previo=null){
 if(typeof q!=='string'||!q.trim()||q.length>1200||q.trimStart().startsWith('/')||/[\p{C}]/u.test(q))return null
 const t=normal(q).replace(/\s+/gu,' ').trim()
 if(descarta.test(t)&&!regresar.test(t))return null
 const ciencia=desarrollo(t,previo)??polen(t,previo)??proporcion(q,t,previo)??recuentos(q,t,previo)
 if(ciencia)return ciencia
 const memoria=previo?.tipo==='red60'?previo:null
 if(!memoria&&!tramas.test(t)&&!/→|=>|->|⇒|–>|\b(?:cadena|comen?|comio|comieron|comera|alimentan?|devoran?|consumen?|cazan?|presa|fotosintesis|autotrof[oa])\b/u.test(t))return null
 return conEscenario(q,t,memoria)
}
