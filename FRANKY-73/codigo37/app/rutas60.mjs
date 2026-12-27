// Recuperar una etiqueta, ejecutar una instancia y conocer el tema son
// afirmaciones distintas. El catálogo es de solo lectura. La conversación,
// incluidas las equivalencias que aporte el usuario, viaja en "estado".
import {readFileSync} from 'node:fs'
import {cards,codes,titles,run,total,portable} from './genesis13.mjs'
import {buscar26} from './asociar26.mjs'
import {normal59,terminos59} from './indice59.mjs'
import {fichas30} from './lecciones30.mjs'
import {fichas31} from './lecciones31.mjs'
import {obtener38} from './entrenamiento38.mjs'
import {computar29,forma29} from './formula29.mjs'
import {buscarBanco40} from './banco40.mjs'
import {computar40,forma40} from './lenguaje40.mjs'
import {aplicar41} from './eventos41.mjs'
import {evaluar42} from './primitiva42.mjs'

const n=normal59, leer=archivo=>JSON.parse(readFileSync(new URL('datos/'+archivo+'.json',import.meta.url),'utf8'))
const tiene=(o,k)=>Object.hasOwn(o,k), lista=o=>Object.keys(o), unicos=xs=>[...new Set(xs.filter(Boolean))]
const etiqueta=id=>id+' · '+titles[id]
const tipo=id=>/^[OR]\d\d$/.test(id)?'especialidad':'habilidad'
const ficha=id=>cards[codes[id]]
const etiquetaValida=id=>typeof id==='string'&&tiene(codes,id)
const ids=lista(codes)
const especiales=ids.filter(id=>tipo(id)==='especialidad')
const mismoRegistro=new Map(),titulos=new Map()
function poner(m,k,d){if(!m.has(k))m.set(k,[]);m.get(k).push(d)}
for(const id of ids){
 poner(mismoRegistro,codes[id],id)
 poner(titulos,n(titles[id]),id)
}
// Sólo se cuentan como una composición las llamadas efectivas. La lista
// histórica de dependencias de una familia incluye también otras prácticas.
const pasos=new Map(),compone=new Map()
for(const id of especiales){
 const ps=(ficha(id).run?.steps||[]).map(s=>Array.isArray(s)?s[1]:codes[s.id]).filter(k=>k&&cards[k])
 pasos.set(id,ps)
 for(const k of ps)poner(compone,k,id)
}
const codigo=k=>cards[k]?.code||mismoRegistro.get(k)?.[0]||k
function variante(id,k){
 // Cinco llamadas internas usan una versión unit: con el mismo título
 // académico que la versión base:. Conservar la diferencia de contrato.
 return codes[id]===k||k==='unit:'+id&&titles[id]===cards[k]?.name
}
const nombrePaso=k=>codigo(k)+' ('+cards[k].name.toLowerCase()+')'
// Algunas etiquetas académicas usan el mismo programa. Se agrupan por su
// prefijo oficial, aunque el programa compartido pertenezca a otro bloque.
const bloque=new Map('I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX'.split(' ').map((s,i)=>[s,'O'+String(i+1).padStart(2,'0')]))
const familia=id=>tipo(id)==='especialidad'?id:id.startsWith('IR-')?ficha(id).group:bloque.get(id.split('-')[0])
export function listado60(){
 return ids.map(id=>({id,titulo:titles[id],registro:codes[id],disponible:!!ficha(id).run,tipo:tipo(id)}))
}
let conjunto
function archivo(){
 if(conjunto)return conjunto
 const seis=leer('curso06'),nueve=leer('curso09'),temas=leer('temas23')
 const voces=new Map(),material=new Map(),palabras=new Map()
 function agregar(clave,titulo,alias,idea,ejemplo,limite,fuente){
  material.set(clave,{titulo,idea,ejemplo,limite,fuente})
  for(const a of unicos([titulo,...alias].map(n)))poner(voces,a,clave)
 }
 for(const [k,t] of Object.entries(seis.topics))agregar('tema:'+k,t.title,t.aliases,t.short,t.example,t.why,'curso 06')
 agregar('tema:estadistica','estadística',[], 'La estadística reúne métodos para describir datos y razonar sobre su variación.',ficha('V-11').domain,'El ejercicio V-11 trabaja con dos observaciones.','Genesis · V-11')
 for(const [k,t] of Object.entries(nueve.cards))agregar('x:'+k,t.name,[...t.aliases,...(['ia','semilla','meta','todo','nueva','mundo','estado','entrega','aprender','logica','equipo','unidad','historia','etapa','marca','energia','medio','tele','xi'].includes(k)?[]:[k])],t.idea,'Prueba propuesta · '+t.plan,t.limit,'curso 09 · notas históricas')
 for(const [i,t] of temas.entries())agregar('hilo:'+i,t.title,t.aliases,t.short,t.example,t.why,'conversación 23')
 for(const [k,[a,,b,c]] of Object.entries(fichas30))agregar('juego:'+k,a,[],b,'Ejercicio local · '+c,'Se practica en el juego de fichas.','lecciones 30')
 for(const [k,[a,b]] of Object.entries(fichas31))agregar('juego:'+k,a,[],b,'Ejercicio local · '+b,'La simulación se limita al juego descrito.','lecciones 31')
 for(const [k,datos] of Object.entries(seis.portable))poner(palabras,n(k),[k,datos])
 conjunto={seis,nueve,material,voces,palabras,temas,medidas:leer('instrumentos41'),operaciones:leer('primitivas42'),
   reglas:leer('entrenamiento38').reglas,programas:leer('inventos40').programas.length,windows:leer('windows16').lecciones.length}
 return conjunto
}
export function inventario60(){
 const {seis,nueve,temas,medidas,operaciones,reglas,programas,windows}=archivo()
 return {
  genesis:{registros:total,programas:portable,soloConsulta:total-portable,habilidades:ids.length-especiales.length,
   generales:ids.filter(i=>!/^(?:IR-|[OR]\d)/.test(i)).length,inversa:ids.filter(i=>i.startsWith('IR-')).length,
   especialidades:especiales.length,etiquetas:ids.length,destinos:mismoRegistro.size,
   etiquetasConPrograma:ids.filter(i=>ficha(i).run).length,composiciones:[...pasos.values()].filter(v=>v.length).length,
   pasos:[...pasos.values()].flat().length},
  lenguaje:{diccionario:lista(seis.portable).length,basicos:lista(seis.basics).length,polisemia:lista(seis.cards).length,modismos:lista(seis.idioms).length,chat:lista(seis.chat).length,verbos:seis.verbs.length},
  lecciones:{temas06:lista(seis.topics).length,proyectos09:lista(nueve.cards).length,enlaces09:lista(nueve.links).length,windows16:windows,temas23:temas.length,juegos30:lista(fichas30).length,juegos31:lista(fichas31).length},
  laboratorios:{reglas38:reglas,programas40:programas,mediciones41:medidas.length,secuencias42:operaciones.length}
 }
}
function panorama(){
 const {genesis:g,lenguaje:d,lecciones:l,laboratorios:b}=inventario60()
 return ['Genesis reúne '+g.habilidades+' habilidades ('+g.generales+' generales y '+g.inversa+' de ingeniería inversa) y '+g.especialidades+' especialidades.',
  'Las '+g.etiquetas+' etiquetas apuntan a '+g.destinos+' registros distintos. '+g.etiquetasConPrograma+' tienen un ejemplo en el intérprete común. R48 requiere otro intérprete.',
  'Contando también piezas internas, hay '+g.programas+' programas en '+g.registros+' registros. Un ejemplo resuelto acredita ese ejercicio. El dominio general sigue por comprobar.',
  'También hay '+d.diccionario+' entradas de diccionario, '+(l.temas06+l.temas23)+' temas de conversación y '+l.proyectos09+' notas históricas. Los bancos de laboratorio contienen '+b.reglas38+' reglas, '+b.programas40+' programas de listas, '+b.mediciones41+' instrumentos y '+b.secuencias42+' operaciones sobre secuencias. Estas cantidades se solapan.',
  'Puedes pedirme «Conecta cálculo diferencial y cálculo integral», «Dame un ejemplo de O05» o «¿Qué otras habilidades usaste?»'].join('\n')
}
const crear=(texto,estado,tema,razon,respaldo=false)=>({texto,estado,tema,razon,respaldo})
const limpio=s=>s.replaceAll('_',' ')
const valor=x=>typeof x==='boolean'?(x?'sí':'no'):typeof x==='string'?limpio(x):Array.isArray(x)?JSON.stringify(x):x&&typeof x==='object'?Object.entries(x).map(([k,v])=>limpio(k)+' = '+valor(v)).join(', '):String(x)
const fragmento=(s,tope=450)=>s.length>tope?s.slice(0,tope-1)+'…':s
function alcance(id){
 const c=ficha(id),titulo=titles[id],etiquetas=mismoRegistro.get(codes[id])
 if(!c.run)return 'Aquí solo puedo consultar la ficha. La demostración de R48 está fuera del intérprete común.'
 const t=c.question||c.scope||(c.domain!==titulo&&c.domain!==c.name&&!/^(?:numeric|binary|real_vector64)$/.test(c.domain)?c.domain:'')
 const salida=t||'La ficha contiene un ejercicio de entradas restringidas. Su resultado aislado no mide el dominio de «'+titulo+'».'
 const origen=etiquetas.length>1?' Comparte la misma implementación con '+etiquetas.filter(i=>i!==id).join(', ')+'.':''
 return salida+origen
}
function dependencias(id){
 const ps=pasos.get(id),proyectos=compone.get(codes[id])||[]
 if(ps?.length)return 'En el ejercicio se combinan '+ps.map(nombrePaso).join(', ')+'.'
 if(proyectos.length)return 'Este registro participa en '+proyectos.map(etiqueta).join(', ')+'.'
 const f=familia(id)
 if(!etiquetaValida(f)||f===id)return ''
 return 'Pertenece al área de '+etiqueta(f)+'. La relación es temática. Este registro no figura entre los pasos directos de ese ejercicio.'
}
function buscarPadre(a,b){
 for(const [grupo,claves] of pasos){
  if((grupo===a||claves.some(u=>variante(a,u)))&&(grupo===b||claves.some(u=>variante(b,u))))return grupo
 }
}
function explicar(id){
 return [etiqueta(id),alcance(id),dependencias(id)].filter(Boolean).join('\n')
}
function fuente(id){return 'Genesis · '+id+' → '+codes[id]+'. '+(ficha(id).run?'Hay un ejercicio local en el intérprete.':'Solo consulta en esta ruta.')}
function rasgos(id){
 const c=ficha(id),ej=c.example
 if(Array.isArray(ej)&&Array.isArray(c.run?.fields)&&ej.length===c.run.fields.length&&ej.every(v=>typeof v==='number'))return c.run.fields
 if(ej&&typeof ej==='object'&&!Array.isArray(ej))return lista(ej).filter(k=>typeof ej[k]==='number'||typeof ej[k]==='boolean')
 return []
}
function literal(q){
 const r=q.indexOf('[')
 if(r<0)return null
 const fin=q.lastIndexOf(']')
 if(fin===-1||/[^.?!\s]/.test(q.slice(fin+1)))return false
 try{
  const s=q.slice(r,fin+1)
  if(!/^[[\]\s,\d-]+$/.test(s)||s.includes('[[['))return false
  const x=JSON.parse(s)
  const enteros=v=>Array.isArray(v)&&v.length<=256&&v.every(Number.isSafeInteger)
  if(enteros(x)||Array.isArray(x)&&x.length<=256&&x.every(enteros))return x
 }catch{}
 return false
}
const esPrivado=/\b(?:privado|privada|no aprendas|no analices|sin registrar|no registres|solo escucha|no recuerdes|no memorices|sin consejos|no guardes|no anotes|solo escucha|solo leeme)\b/
const fuera=/\b(?:ataques?|malware|exploit|ransomware|hackear|reventar|contraseñas?|credenciales?|romper|descifrar|evadir|vulnerar|bypass|saltar|saltarse|saltarme|desactivar|cript[oó]analisis|cultivar|patogenos?|formula letal)\b/
const restringido=id=>/^(?:R\d|IR-|O13|XIII-|XI-(?:1[24789]|2[012]|34|35|36|37|38))/.test(id)
const tarea=/\b(?:habilidad(?:es)?|especialidad(?:es)?|skills?|genesis|catalogo|capacidad(?:es)?|sabes hacer|puedes hacer|que dominas|que aprendiste|que has aprendido|demuestrame|muestrame como (?:usas|funciona)|que sabes usar)\b/
const enlazar=/\b(?:compara(?:r|s)?|relacion(?:es|ar|a|as|an)?|relacionad[oa]s?|vincul(?:o|os|a|as|an|ar)|vinculad[oa]s?|conect(?:o|a|as|an|ar|ando|arlo|ala)|conexi(?:on|ones)|combina(?:s|n|r|lo|las)?|junta(?:s|r|las)?|mezcla|apoyan|en comun|ver con|combinarias|conectarias|ligas|enlaza)\b/
const ensayar=/\b(?:ejemplos?|ejercicio|practica|demostracion|demuestrame|demuestra|muestra(?:me)? como|pon(?:lo|la|las) a prueba|prueba(?:lo|la)?|ejecuta(?:la|lo|las)?|usa(?:lo|las|la)?|aplica(?:la|las|lo)?|simula|hazlo|hazla|resuelve|calcula|corre|enseñame como|con numeros)\b/
const origen=/^(?:(?:y|pero|entonces|oye|ahora) )*(?:de donde (?:sale|sacas|sacaste|viene|lo sacaste|lo sabes|lo obtuviste|lo aprendiste)(?: eso)?|(?:cual es |dame |dime )?(?:la |tu )?fuente|(?:me )?dices la fuente|como lo sabes|en que te basaste|de que curso viene|que (?:registro|ficha|curso|modulo) usaste)$/
const prefijo='(?:(?:y|oye|pues|pz|ahora|entonces|ya|pero|franky|bien|bueno|eso|vale|ok|otra vez|hazlo|usa|prueba|dime|muestra|muestrame|me|das|dame|puedes darme|ponme|la|el|con|por favor|quiero|un|una) )*'
const repetir=new RegExp('^'+prefijo+'(?:ejemplo(?: mas| concreto| distinto| nuevo| practico| del banco)?|otro ejemplo|otro caso|demostracion|ponlo a prueba|practica|demuestralo|ejecutala|ejecutalo|hazlo|como funciona|aplicala|aplicalo|pruebalo|pruebala|otra vez|mas facil|una frase|en una frase|en una oracion|una oracion|en contexto)(?: por favor| porfa| ahora| de eso| con eso| con numeros)?$')
const causas=/^(?:(?:y|pero|entonces|ahora) )*(?:por que(?: eso| ese resultado| elegiste eso| hiciste eso)?|como (?:lo )?(?:hiciste|calculaste|resolviste|comprobaste|decidiste)|explicame (?:como|los pasos|el resultado)|que (?:pasos|habilidades|metodos|herramientas|datos|operaciones|habilidad) (?:usaste|usas|combinaste|conectaste|necesitaste)|que (?:necesita|necesitas)|cuales son (?:sus |los )?limites|que limite tiene|que significa (?:eso|el resultado))$/
const seguir=/^(?:(?:y|ahora|entonces|mejor|prueba|pero|hazlo|repite|recalcula|calcula|aplicalo|otra vez) )*(?:si |con |cambia |sustituye |pon |usa |para |sube |baja |deja |fija |que pasa si |que pasaria si |en vez de |corrige |corrijo |te corrijo )/
const numeros=s=>s.match(/(?<![\p{L}\d])[+−-]?\d+(?:[.,]\d+)?(?![\p{L}\d])/gu)||[]
function codigos(q,activo=false){
 const encontrados=[]
 for(const m of q.toUpperCase().matchAll(/(?<![\p{L}\d])(?:(?:X{0,2}(?:IX|IV|V?I{1,3}|V)|X{1,2}|IR)[\-‑– ]\d{2,3}|[OR]\d\d)(?![\p{L}\d])/gu)){
  const id=m[0].replace(/[‑– ]/,'-')
  if(etiquetaValida(id)&&(activo||!m[0].includes(' ')))encontrados.push(id)
 }
 return unicos(encontrados)
}
function sinIds(q){return q.replace(/(?<![\p{L}\d])(?:(?:[ivx]{1,5}|ir)[\-‑– ]\d{2,3}|[or]\d\d)(?![\p{L}\d])/giu,' ')}
const desambiguar=new Map([['calculo de integrales','V-08'],['calculo de derivadas','V-07'],['derivadas','V-07'],['integrales','V-08'],['la pendiente','V-07'],['hipotesis puntual','X-05'],['derivacion','V-07'],['derivada','V-07'],['integral','V-08'],['derivar','V-07'],['integrar','V-08'],['analisis de argumentos','O15'],['curva cuadratica','O05'],['evaluacion del aprendizaje','O20'],['predicciones experimentales','O10'],['practica de aprendizaje','O03'],['contraejemplos','X-06'],['contrastacion de hipotesis','X-05']])
function quitar(s){
 return s.replace(/^(?:(?:oye|pz|franky|dime|cuentame|ensename|enseñame|acerca de|de|me|la|el|los|las|un|una|que es|una habilidad|habilidades?|especialidad|concepto|tema|lo de|sobre|ejemplo de|tu|tus|con|del|quiero|algo|entiendes por|se trata de|ese|este|en|hay) )+/,'').replace(/(?: porfa| por favor| de tu catalogo| de genesis| con un ejemplo| en la practica| en una frase| en palabras simples| con ejemplos| en tu catalogo| en un ejemplo| en una demostracion| en un ejercicio| con un ejemplo numerico| con datos| xd)+$/,'').trim()
}
function aptitud(s){
 const a=quitar(s),resultado=titulos.get(a)||[]
 if(resultado.length===1)return resultado[0]
 if(desambiguar.has(a))return desambiguar.get(a)
 return null
}
function consultaTitulo(s){
 const a=s.replace(/^(?:(?:oye|franky|por favor|me|ahora|y|pz|que|cual|cuales|como|las|tu|tus|el|la|una|del|con|puedes|sabes|se|de|usar|hace|sirve|funciona|funcionan|tienes|relacionada|relacionadas|sobre|para|en|muestrame|quiero|ver|explicame|dime|dame|muestra|enseñame|demuestra|aplica|aplicarias|probemos|habilidad(?:es)?|especialidad(?:es)?|hacer|prueba|un|ejemplo|ejercicio|skill|genesis|ficha|conoces|ejecuta|ponme|todo|esta|lo|es) )+/,'')
 return quitar(a)
}

// Los nombres de los argumentos proceden del ejercicio. Una cifra suelta no
// identifica una variable. Si el usuario empieza desde cero se piden todos los
// campos. Sólo un ejemplo pedido o ya mostrado permite arrastrar valores.
const sinonimos={
 punto:['x','valor de x'],cuadratico:['coeficiente cuadratico','coeficiente de x al cuadrado'],cubico:['coeficiente cubico','coeficiente de x al cubo'],lineal:['coeficiente lineal'],
 pendiente_maxima:['tope de pendiente','limite de pendiente'],seis_area_maxima:['limite de seis veces el area','tope de seis veces el area'],
 valor_declarado:['valor esperado','resultado declarado'],postulado:['predicho','esperado','prediccion','pronostico','valor esperado','valor postulado','hipotesis'],observado:['observe','observo','medi','mido','obtuve','lectura','medido','valor observado','observacion'],
 minimo:['minimo de casos','minimo requerido','necesarias'],observadas:['observaciones','disponibles'],confirmaciones:['confirmacion'],contraejemplos:['contraejemplo'],
 errores_repaso:['errores de repaso','fallos de repaso','errores al repasar'],errores_explorar:['errores al explorar','fallos al explorar','errores de exploracion'],
 fallos_exploracion:['errores al explorar','fallos de exploracion'],fallos_repaso:['errores al repasar','fallos de repaso'],
 inedita:['prueba inedita','prueba nueva'],mismo_presupuesto:['presupuesto igual','igual presupuesto'],datos_separados:['datos independientes','conjuntos separados'],
 aciertos_antes:['antes'],aciertos_despues:['despues'],comunes:['repetidos','en comun'],repetidos:['comunes','en comun'],
 ciclo_previo:['ciclo anterior'],rama_a:['primera rama'],rama_b:['segunda rama'],metodo_a:['primer metodo'],metodo_b:['segundo metodo']
}
const ajustar=s=>s.normalize('NFC').toLowerCase().replace(/[áéíóúü]/g,c=>c.normalize('NFD')[0]).replaceAll('−','-').replace(/_/g,' ').replace(/[^\p{L}\d .,/+=-]/gu,' ').replace(/\s+/gu,' ').trim()
const valorExacto=t=>t==='si'||t==='true'||t==='verdadero'?true:t==='no'||t==='false'||t==='falso'?false:Number(t)
function recoger(id,q,base){
 const nombres=rasgos(id),campos=new Map()
 for(const k of nombres){
  const nombre=n(k)
  campos.set(nombre,k)
  for(const sinonimo of sinonimos[nombre.replaceAll(' ','_')]||[])if(!campos.has(sinonimo))campos.set(sinonimo,k)
 }
 const t=ajustar(sinIds(q)),cifras=numeros(t)
 if(!nombres.length)return {cambios:{},desconocidos:cifras.length}
 const patrones=[...campos.keys()].sort((a,b)=>b.length-a.length).join('|')
 const dato='(?:-?\\d+|si|no|true|false|verdadero|falso)'
 const relacion='(?:(?:es|seria|sea|son|vale|valga|fuera|fueran|seran|pasa a|pasan a|sube a|baja a|queda en|cambia a|ahora es|a|de|en|por|igual a|es de|estuviera en|llega a|fue|fueron|tiene|hay|da|hasta)\\s+|=\\s*)?'
 const halladas=[],intervalos=[]
 function tomar(m,k,v){
  if(intervalos.some(([i,j])=>i<m.index+m[0].length&&m.index<j))return
  intervalos.push([m.index,m.index+m[0].length]);halladas.push([k,v])
 }
 for(const m of t.matchAll(new RegExp('(?<![\\p{L}\\d])('+patrones+')(?:\\s+|(?==))'+relacion+'('+dato+')(?![\\p{L}\\d]|[.,/]\\d)','gu'))){
  tomar(m,campos.get(m[1]),valorExacto(m[2]))
 }
 for(const m of t.matchAll(new RegExp('(?<![\\p{L}\\d./+-])(-?\\d+) (?:de |en |para |como )?(?:el |la )?('+patrones+')(?![\\p{L}\\d])','gu'))){
  tomar(m,campos.get(m[2]),valorExacto(m[1]))
 }
 for(const m of t.matchAll(new RegExp('(?:^| )((?:duplico|duplica|dobla|doblo|triplico|triplica|reduzco a la mitad|reduce a la mitad)) (?:el |la |los |las )?('+patrones+')(?![\\p{L}\\d])','gu'))){
  const k=campos.get(m[2]);if(typeof base?.[k]==='number')tomar(m,k,base[k]*(m[1].startsWith('tri')?3:m[1].includes('mitad')?.5:2))
 }
 for(const m of t.matchAll(new RegExp('(?:^| )('+patrones+') (?:se |al |a la )?(duplica|duplican|dobla|doble|triplica|triplican|triple|reduce a la mitad|mitad)(?![\\p{L}\\d])','gu'))){
  const k=campos.get(m[1])
  if(typeof base?.[k]==='number')tomar(m,k,base[k]*(m[2].startsWith('tri')?3:m[2].includes('mitad')?.5:2))
 }
 const cambios={},errores=[]
 for(const [k,v] of halladas){
  if(tiene(cambios,k)&&cambios[k]!==v)errores.push('Hay dos valores para '+limpio(k)+'.')
  const ejemplo=ficha(id).example
  if(typeof (Array.isArray(ejemplo)?ejemplo[nombres.indexOf(k)]:ejemplo[k])!==typeof v||
     typeof v==='number'&&!Number.isSafeInteger(v))errores.push('Revisa el tipo y el valor de '+limpio(k)+'.')
  cambios[k]=v
 }
 let resto=t
 for(const [i,j] of intervalos.sort((a,b)=>b[0]-a[0]))resto=resto.slice(0,i)+' '+resto.slice(j)
 return {cambios,errores,desconocidos:numeros(resto).length}
}
function lectura(id,x,r){
 if(id==='IR-043'&&r.value==='NaN')return 'La salida es el nombre de una categoría de punto flotante. El exponente es 255 y la fracción es distinta de cero.'
 if(id==='X-05')return 'La diferencia absoluta es '+Math.abs(x[1]-x[0])+' y la tolerancia es '+x[2]+'. '+(r.value?'Rechazo la hipótesis puntual con este criterio.':'Esta medida no basta para rechazar la hipótesis.')
 if(id==='X-06')return x[1]?'Basta un contraejemplo válido para refutar la proposición universal.':'Las confirmaciones por sí solas no prueban una proposición universal.'
 if(id==='II-06')return 'Observaciones que aún faltan · '+r.value+'.'
 if(id==='III-25')return 'Quedan '+r.value+' registros distintos al descontar los repetidos una vez.'
 if(id==='III-03')return 'El doble del centro vale '+r.value.doble_centro+'. Si la progresión es aritmética, el valor oculto es '+(r.value.doble_centro/2)+'.'
 if(id==='V-07')return 'En x = '+x.punto+', la pendiente es '+r.value.pendiente+' y la segunda derivada es '+r.value.segunda_derivada+'.'
 if(id==='V-08')return 'La integral entre 0 y '+x.extremo+' vale '+r.value.seis_integral+'/6. La altura final es '+r.value.altura+'.'
 if(id==='O05')return 'En x = '+x.x+', el valor es '+r.steps[0].value.valor+', la pendiente es '+r.steps[1].value.pendiente+' y seis veces la integral vale '+r.steps[2].value.seis_integral+'.'
 if(id==='O20')return 'En este ejercicio los métodos '+(r.signals.comparable?'son comparables.':'no son comparables.')+' La penalización es '+r.signals.deuda+' con tope '+x.tope+'.'
 if(id==='O06')return 'El ciclo tarda '+r.signals.ciclo+' y termina en '+(x.inicio+r.signals.ciclo)+'. El plazo es '+x.plazo+'.'
 if(id==='XI-01')return 'Momento lineal · '+r.value+' en las unidades correspondientes a masa × velocidad.'
 if(id==='X-28')return 'La comparación depende de que el objeto y las unidades de ambas lecturas correspondan.'
 return ''
}
function desglosar(id,r){
 if(!r.steps?.length)return ''
 return r.steps.slice(0,5).map(s=>fragmento([s.key,limpio(s.label||''),valor(s.value)].filter(Boolean).join(' · '),200)).join('\n')
}
function ejecutar(id,q,anterior,modo,nombrados=[]){
 const c=ficha(id),ej=c.example,campos=rasgos(id)
 const crearEstado=(extra={})=>({tipo:'ficha',id,...extra})
 const devolver=(texto,estado,razon='Ejercicio local de Genesis')=>crear(texto,estado,titles[id],razon)
 const fallo=(motivo,estado=anterior||crearEstado())=>devolver(etiqueta(id)+' · '+motivo,estado,'Petición de datos o revisión del dominio')
 if(!c.run)return fallo(alcance(id))
 const vector=literal(q)
 const usaEjemplo=modo==='ejemplo'
 const usarPrevio=!!anterior&&anterior.id===id&&anterior.entrada!=null&&modo!=='reiniciar'
 const heredado=usarPrevio?anterior.entrada:null
 const base=heredado??(usaEjemplo?structuredClone(ej):null)
 const baseObjeto=Array.isArray(base)?Object.fromEntries(campos.map((k,i)=>[k,base[i]])):base
 const muestra=usaEjemplo&&!usarPrevio||usarPrevio&&anterior.muestra
 const encabezado=etiqueta(id)
 if(vector===false)return fallo('Necesito una sola lista de enteros entre corchetes.')
 const {cambios,errores=[],desconocidos}=recoger(id,q,baseObjeto)
 if(restringido(id)&&(vector||lista(cambios).length||desconocidos>0))return fallo('Solo muestro la demostración cerrada del banco para esta ficha.')
 if(errores.length)return fallo(errores[0])
 let x=base,ejemplo=muestra
 if(vector){
  if(!Array.isArray(ej)||vector.length!==ej.length||!vector.every(Number.isSafeInteger)||!ej.every(Number.isSafeInteger))return fallo('La lista no corresponde al formato de este ejercicio.')
  if(numeros(sinIds(q.slice(0,q.indexOf('[')))).length)return fallo('Envía una sola lista de valores.')
  x=vector;ejemplo=false
 }else if(desconocidos>0){
  return fallo('No puedo asociar cada cifra a una entrada sin adivinar. '+(campos.length?'Nombra cada dato · '+campos.map(limpio).join(', ')+'.':Array.isArray(ej)?'Prueba una lista de '+ej.length+' enteros.':'Puedes pedirme una demostración del banco.'))
 }else if(lista(cambios).length){
  const parciales={...anterior?.parciales,...cambios}
  if(!base){
   if(!campos.length||!Array.isArray(ej)&&lista(ej).length!==campos.length)return fallo('El ejercicio también requiere datos de otro tipo. Empieza con un ejemplo del banco.')
   const faltan=campos.filter(k=>!tiene(parciales,k))
   if(faltan.length)return fallo('Falta completar · '+faltan.map(limpio).join(', ')+'.',crearEstado({parciales}))
  }
  x=Array.isArray(ej)?campos.map(k=>parciales[k]??baseObjeto[k]):{...baseObjeto,...parciales}
  if(campos.every(k=>tiene(parciales,k))&&(Array.isArray(ej)||lista(ej).length===campos.length))ejemplo=false
 }else if(!x||modo==='cambio'){
  return fallo(campos.length?'Indica qué dato deseas cambiar · '+campos.map(limpio).join(', ')+'.':'Pídeme un ejemplo de este ejercicio.')
 }
 if(id==='III-25'&&x[2]>Math.min(x[0],x[1]))return fallo('La intersección no puede superar el menor de los dos bancos.')
 let r
 try{r=run(id,x)}catch{return fallo('Ese cambio queda fuera del dominio del ejercicio. Conservé el caso anterior.')}
 if(r.status!=='answer')return fallo(r.status==='ask'?'Faltan datos · '+(r.missing||[]).join(', ')+'.':'No puedo decidir con esos datos.')
 const cambiosAplicados=usarPrevio&&(lista(cambios).length||vector)
 const camposEntrada=Array.isArray(x)&&campos.length?Object.fromEntries(campos.map((k,i)=>[k,x[i]])):x
 const respuesta=[encabezado,alcance(id),ejemplo?'Datos del ejemplo'+(cambiosAplicados||lista(cambios).length?' con tus cambios':'')+' · '+fragmento(valor(camposEntrada)):'Datos aportados · '+fragmento(valor(camposEntrada)),
  cambiosAplicados?'Resultado anterior · '+fragmento(valor(anterior.salida),140):'',
  anterior?.desde&&!tiene(cambios,'postulado')&&!vector?'Predicción conservada · '+anterior.desde:'',
  desglosar(id,r),lectura(id,x,r),'Resultado · '+fragmento(valor(r.value))]
 if(!usarPrevio&&!r.steps?.length&&compone.has(codes[id]))respuesta.push(dependencias(id))
 if(campos.length&&!restringido(id)&&!usarPrevio)respuesta.push('Puedes cambiar '+campos.slice(0,3).map(limpio).join(', ')+(campos.length>3?' y otros campos.':'.'))
 return devolver(respuesta.filter(Boolean).join('\n'),crearEstado({entrada:x,salida:r.value,muestra:!!ejemplo,componentes:nombrados,...(anterior?.desde&&!tiene(cambios,'postulado')&&!vector?{desde:anterior.desde}:{})}),'Evalué '+id+(r.steps?.length?' y sus pasos internos':'')+' mediante Genesis.')
}

// Estos puentes describen actividades comprobables. Una ruta indirecta se
// presenta como propuesta, nunca como prueba de una implicación transitiva.
const enlaces=[
 ['tema:metacognicion','tema:aprendizaje','anota qué respuesta esperas y con qué confianza, corrige el método tras un fallo y vuelve a medir','usa preguntas distintas con la misma dificultad y el mismo tiempo para comparar los dos métodos','O20'],
 ['tema:memoria','tema:aprendizaje','guarda una pista y comprueba si recuperas la regla en un problema expresado con otras palabras','retira la pista y compara los aciertos con un grupo de preguntas nuevas','O03'],
 ['tema:memoria','tema:imaginacion','recupera dos detalles de un recuerdo y cámbiale uno al escenario que imaginas','marca por separado qué detalle venía del recuerdo y cuál añadiste al imaginar'],
 ['hilo:2','tema:imaginacion','conserva una relación del caso original e imagina un objeto distinto que pueda cumplirla','busca un cambio que conserve la regla y otro que la rompa'],
 ['tema:creatividad','tema:imaginacion','imagina varios usos para un objeto y elige uno que resuelva una restricción concreta','prueba si sigue funcionando al cambiar el objeto'],
 ['tema:programacion','tema:estadistica','programa un cálculo de dispersión y compara el resultado con un cálculo independiente','para dos datos, cuatro veces la varianza poblacional equivale al cuadrado de su diferencia','V-11'],
 ['tema:programacion','tema:matematicas','expresa una regla matemática como función y predice su salida antes de ejecutarla','cambia una entrada y compara con el cálculo a mano','V-07'],
 ['tema:programacion','tema:aprendizaje','registra el caso que falló y ajusta el método que lo resolvía','repite la prueba original y otra nueva para comprobar si la corrección se transfiere','O20'],
 ['tema:programacion','juego:propiedades','busca una relación que deba cumplir tu función para cualquier entrada del dominio','comprueba casos pequeños y los extremos permitidos antes de ampliar la muestra'],
 ['tema:causalidad','tema:probabilidad','compara la frecuencia de un evento al cambiar una condición y mantener las demás','evalúa si un factor común explicaría ambas variaciones antes de inferir causalidad'],
 ['tema:conciencia','tema:identidad','distingue lo que alguien dice experimentar de los criterios usados para reconocer su identidad','plantea dos historias con la misma conducta y relatos internos distintos. La conducta por sí sola no resuelve la cuestión','O15'],
 ['tema:conciencia','hilo:14','separa el comportamiento medible de una afirmación sobre experiencia subjetiva','si dos explicaciones predicen la misma conducta, esa observación no permite elegir entre ellas','O15'],
 ['tema:metacognicion','tema:memoria','registra tu predicción antes de conocer la respuesta','compárala con lo que recuerdas haber predicho. Una diferencia exige revisar la reconstrucción'],
 ['tema:metacognicion','x:resortera','anota qué esperas del cambio y qué hecho te haría regresar al método inicial','contrasta ambos métodos en casos nuevos, con las mismas condiciones','O20'],
 ['tema:atencion','tema:memoria','selecciona una pista y después intenta recuperar el dato que la acompañaba','compara pistas exclusivas y pistas que coinciden con varios recuerdos'],
 ['tema:musica','tema:memoria','usa dos melodías con el mismo comienzo y detente al llegar a la parte que cambia','mide si una nota distintiva basta para decidir cuál continúa'],
 ['tema:musica','tema:matematicas','representa la duración de las notas como fracciones de un compás','suma las duraciones y verifica si completan el compás'],
 ['tema:musica','tema:programacion','describe un ritmo con una lista y una regla de repetición','reproduce la regla con otra lista y verifica las duraciones'],
 ['tema:amistad','hilo:9','antes de proponer una solución aclara si tu amigo necesita ideas o compañía','pregunta qué ayuda quiere y respeta lo que te diga'],
 ['hilo:5','tema:aprendizaje','identifica la predicción que contradijo el resultado y revisa solo la parte que la produjo','pon a prueba la revisión en un caso nuevo','O02'],
 ['tema:simulacion','tema:imaginacion','propón un escenario alternativo, fija el estado inicial y cambia una sola condición','separa las consecuencias de la regla de los detalles inventados y contrasta con una observación'],
 ['tema:aprendizaje','x:entreno','aprende una relación con unos casos y resérvate otros para comprobarla','compara el primer intento y el resultado tras la corrección sin confundir ambos','O20']
]
let grafo
function mapa(){
 if(grafo)return grafo
 const {nueve,material}=archivo(),a=new Map()
 function unir(x,y,idea,prueba,id,fuente){
  if(!material.has(x)||!material.has(y))return
  poner(a,x,{destino:y,idea,prueba,id,fuente})
  poner(a,y,{destino:x,idea,prueba,id,fuente})
 }
 for(const [k,[idea,prueba]] of Object.entries(nueve.links)){
  const [x,y]=k.split(' ');unir('x:'+x,'x:'+y,idea,prueba,null,'curso 09')
 }
 for(const [x,y,idea,prueba,id] of enlaces)unir(x,y,idea,prueba,id,'enlace temático 60')
 grafo=a;return a
}
function rutasCortas(desde,hasta){
 const cola=desde.map(v=>({camino:[v],relaciones:[]})),visitados=new Set(desde)
 for(let i=0;i<cola.length;i++){
  const {camino,relaciones}=cola[i],v=camino.at(-1)
  if(hasta.includes(v)&&camino.length>1)return cola[i]
  if(camino.length>=4)continue
  for(const r of mapa().get(v)||[]){
   if(visitados.has(r.destino))continue
   visitados.add(r.destino);cola.push({camino:[...camino,r.destino],relaciones:[...relaciones,r]})
  }
 }
 return null
}
function conocido(s){
 const {voces}=archivo(),k=quitar(s)
 const claves=voces.get(k)||[]
 return unicos([...claves,...(k==='semilla'?['x:semilla']:[]),...(k==='ia'||k==='franky'?['x:ia']:[])])
}
function deTexto(s){
 const a=quitar(s),id=aptitud(a)
 if(id)return id
 return null
}
function nexos(a,b,solicitud){
 if(!a||!b)return null
 const {material}=archivo()
 const c=rutasCortas(a,b)
 if(!c)return null
 const nombres=c.camino.map(v=>material.get(v).titulo)
 const ruta=nombres.join(' → '),pasos=c.relaciones
 const h=pasos.map((r,i)=>(pasos.length>1?nombres[i]+' y '+nombres[i+1]+' · ':'')+r.idea+'.')
 const fuentes=unicos(pasos.map(r=>r.fuente)).join(', ')
 const id=pasos.find(r=>r.id)?.id
 const texto=[ruta,pasos.length>1?'Propongo esta cadena de actividades. Cada vínculo necesita su propia comprobación.':'',...h,
  'Cómo comprobarlo · '+pasos.map(r=>r.prueba+'.').join(' '),id?'Ejercicio relacionado · '+etiqueta(id)+'.':''].filter(Boolean).join('\n')
 const estado={tipo:'nexo',temas:c.camino,id,fuentes}
 if(ensayar.test(solicitud)&&id){
  const x=ejecutar(id,'',null,'ejemplo')
  return {...x,texto:texto+'\n'+x.texto}
 }
 return crear(texto,estado,ruta,'Enlaces recuperados de '+fuentes+'.')
}
function pareja(s,previo){
 const quitarInicio=a=>a.replace(/^(?:(?:y|oye|franky|quiero|comparar|compara|por favor|entonces|ahora|como|podrias|puedes|me|tienen|tiene|aplica|explicame|puedo|se|una|entre|dime|cual|que|en|hay|existe|es|la|los|las|eso|esto|ver|comun|conecta(?:s|n|r|rias|lo|la)?|combin(?:a|an|as|ar|arias|alas|alo)|junta|mezcla|liga|relacion(?:es|ar|a|as|an|arias)?|conexion(?:es)?|vincul(?:o|os|a|as|an|ar)|hay entre|tendria|todo esto) )+/,'')
 const t=quitarInicio(s).replace(/ (?:se )?(?:relacionan|estan conectados|estan conectadas|en comun|en tu catalogo|usando tus habilidades)$/,'')
 function alternativas(izq,der){
  const a=quitar(izq),b=quitar(der)
  if(!a||!b)return null
  const porNombre=z=>codigos(z,true)[0]||previo?.alias?.find(([k])=>k===z)?.[1]||deTexto(z)
  const x=porNombre(a),y=porNombre(b)
  if(x&&y&&x!==y)return [x,y]
  const p=nexos(conocido(a),conocido(b),s)
  if(p)return p
  return null
 }
 for(const m of t.matchAll(/ (?:y|con|e|entre) /g)){
  const p=alternativas(t.slice(0,m.index),t.slice(m.index+m[0].length))
  if(p)return p
 }
 if(previo){
  const ult=t.match(/(?:^| )(?:con|a) (.+)$/)?.[1]??t
  const claves=previo.tipo==='tema'?[previo.clave]:previo.tipo==='nexo'?[previo.temas.at(-1)]:[]
  if(claves.length){
   const x=nexos(claves,conocido(ult),s)
   if(x)return x
  }
  const d=aptitud(ult)
  if(d&&previo.tipo==='ficha'&&previo.id!==d)return [previo.id,d]
 }
 return null
}
function dos(ids,q){
 const [a,b]=ids,grupo=buscarPadre(a,b)
 if(grupo){
  const alternativas=ids.filter(k=>k!==grupo&&!pasos.get(grupo).includes(codes[k]))
  const nota=alternativas.map(k=>'Para '+k+' el ejercicio llama a unit:'+k+' en lugar de la ficha principal '+codes[k]+'.').join(' ')
  const parte=[explicar(grupo),nota].filter(Boolean).join('\n')
  if(ensayar.test(n(q))){
   const x=ejecutar(grupo,sinIds(q),null,'ejemplo',ids)
   return {...x,texto:[dependencias(grupo),nota,x.texto].filter(Boolean).join('\n')}
  }
  return crear(parte+'\nPuedo ejecutar un ejemplo de la combinación.',{tipo:'ficha',id:grupo,componentes:ids},titles[grupo],'Encontré ambas operaciones en los pasos de '+grupo+'.')
 }
 const texto=[etiqueta(a)+' · '+alcance(a),etiqueta(b)+' · '+alcance(b),codes[a]===codes[b]?'Son dos etiquetas del mismo registro.':familia(a)===familia(b)?'Comparten la familia '+familia(a)+'. No consta que ese ejercicio integre las dos operaciones directamente.':'Puedo recuperar ambas fichas. Me falta una relación comprobada entre la salida de una y la entrada de la otra.'].join('\n')
 return crear(texto,{tipo:'par',ids},titles[a]+' y '+titles[b],'Comparación del índice de dependencias de Genesis.')
}
function historico(s,previo){
 const definicion=s.match(/^(?:(?:oye|y|ahora|entonces|franky|pz) )*(?:que sabes de|que significa|que quiere decir|que es|que son|que entiendes por|hablame de|cuentame de|explicame|define|dame (?:la |una )?definicion de|para que sirve|como entiendes|que aprendiste de|que sabes sobre|que es para ti|como funciona|recuerdas que es|como definirias) (.+)$/)
 const diccionario=s.match(/^(?:(?:oye|y|ahora|entonces|franky|pz) )*(?:busca en (?:el|tu) diccionario|del diccionario|define la palabra|que significa la palabra|dame (?:una|la) acepcion de|que otras acepciones tiene|que significa la expresion|que significa el modismo|que significa la abreviatura|pon (?:la palabra )?)(.+?)(?: en una frase| en una oracion| en (?:el|tu) diccionario)?$/)
 const seguimiento=previo&&['tema','palabra'].includes(previo.tipo)&&(repetir.test(s)||causas.test(s)||origen.test(s)||/^(?:y )?(?:otra acepcion|otro sentido|otro significado|que otro sentido tiene|otra frase|como se usa|usala en una frase|otro|otra|otra interpretacion|otro ejemplo|mas ejemplos|con que se relaciona|con que se conecta)$/.test(s))
 if(!definicion&&!diccionario&&!seguimiento)return null
 const {material,seis,palabras}=archivo()
 const k=seguimiento?previo.clave:quitar((diccionario||definicion)[1].trim()).replace(/^la palabra /,'')
 const juego=k.match(/^(?:tecnica|leccion|juego|practica|metodo) (?:de |del |sobre )?(.+)$/)?.[1]
 const clave=seguimiento&&previo.tipo==='tema'?previo.clave:!seguimiento&&!diccionario?(juego&&conocido(juego).find(v=>v.startsWith('juego:')))||conocido(k)[0]:null
 if(clave&&material.has(clave)){
  const f=material.get(clave),estado={tipo:'tema',clave}
  let texto=seguimiento?origen.test(s)?'Recuperé «'+f.titulo+'» de '+f.fuente+'.':causas.test(s)?f.limite:f.ejemplo:f.titulo+' · '+f.idea
  if(seguimiento&&enlazar.test(s)){
   const opciones=(mapa().get(clave)||[]).map(i=>material.get(i.destino).titulo)
   texto=opciones.length?'Puedo conectar '+f.titulo+' con '+opciones.join(', ')+'.':'Aún no tengo un vínculo comprobado para '+f.titulo+'.'
  }
  if(clave.startsWith('x:')&&!seguimiento)texto='En las notas anteriores, «'+f.titulo+'» · '+f.idea+'. '+f.limite+'.'
  return crear(texto,estado,f.titulo,f.fuente,!seguimiento&&!clave.startsWith('juego:'))
 }
 const acepciones=[]
 if(tiene(seis.cards,k))for(const [desc,,ejemplo] of seis.cards[k])acepciones.push({idea:desc,ejemplo})
 if(tiene(seis.idioms,k)){const [idea,ejemplo]=seis.idioms[k];acepciones.push({idea,ejemplo})}
 if(tiene(seis.chat,k)){const [idea,,ejemplo]=seis.chat[k];acepciones.push({idea,ejemplo})}
 if(tiene(seis.basics,k)){const [nombre,idea,ejemplo]=seis.basics[k];acepciones.push({nombre,idea,ejemplo})}
 if(!acepciones.length&&(diccionario||seguimiento||s.includes('significa'))){
  const xs=palabras.get(k)||[]
  for(const [nombre,v] of xs)for(const j of v)if(j.d)acepciones.push({nombre,idea:j.p+' · '+j.d})
 }
 if(!acepciones.length){
  const h=aptitud(k)
  if(h&&!seguimiento&&!diccionario&&/^(?:(?:y|oye|franky) )*(?:que sabes de|que sabes sobre|que aprendiste de|hablame de|cuentame de|que entiendes por) /.test(s)){
   return crear('En el catálogo practiqué este ejercicio limitado.\n'+explicar(h),{tipo:'ficha',id:h},titles[h],'Fichas de Genesis.',true)
  }
  return null
 }
 const turno=seguimiento&&/\b(?:otr[oa]|otras|mas)\b/.test(s),i=seguimiento?(previo.indice||0)+(turno?1:0):0
 const a=acepciones[i],estado={tipo:'palabra',clave:k,indice:Math.min(i,acepciones.length-1)}
 if(!a)return crear('La ficha de «'+k+'» no trae otra acepción.',estado,k,'Vocabulario del curso 06.')
 if(seguimiento&&origen.test(s))return crear('Vocabulario del curso 06 · '+k+'.',estado,k,'Vocabulario del curso 06.')
 const pideFrase=seguimiento||/\b(?:frase|oracion)\b/.test(s)
 const entrada=acepciones.length>1&&!pideFrase?'«'+k+'» tiene varias acepciones en esta ficha. '+acepciones.slice(0,3).map((v,j)=>(j+1)+'. '+v.idea).join(' ')+' ¿En qué contexto aparece?':
  '«'+(a.nombre||k)+'» · '+a.idea+(pideFrase?'\n'+(a.ejemplo||'La ficha no trae una frase de ejemplo.'):'')
 return crear(entrada,estado,k,'Vocabulario del curso 06.',!seguimiento&&!diccionario)
}

// Los cuatro bancos no comparten representación. Se reutilizan los
// intérpretes originales, sus límites y la forma nativa del dato.
function operacionLista(id){
 if(id.startsWith('r')){
  const f=obtener38(id)
  if(f)return {titulo:forma29(f.a),calculo:x=>computar29(f.a,x),fuente:'banco 38'}
 }else if(id.startsWith('B')){
  const a=buscarBanco40(id)
  if(a)return {titulo:forma40(a),calculo:x=>computar40(a,x),fuente:'banco 40'}
 }
 return null
}
// Dos reglas de las ediciones 38 y 40 admiten una lista de enteros. Se
// puede contrastar su comportamiento sin convertirlas al mismo lenguaje.
function compararListas(q,s,par){
 const estado={tipo:'comparacion',par},tema=par.join(' y ')
 const salida=t=>crear(t,estado,tema,'Comparación de dos programas de listas sobre una entrada común.')
 const ejercicios=par.map(operacionLista)
 if(!ejercicios.every(Boolean))return salida('No pude identificar ambas reglas de listas. Revisa los nombres.')
 const encabezado=ejercicios.map((f,i)=>par[i]+' · '+f.fuente+' · '+f.titulo)
 const resolver=x=>ejercicios.map(f=>f.calculo(x))
 let dato=literal(q),hallazgo
 if(dato===false)return salida('Usa una sola lista de enteros para las dos reglas.')
 if(!dato&&/\b(?:difieren|diferencias?|discrepan|contraejemplo|distingue|distinguir|distintos?|distintas?|separar|distinguirlas|distinga)\b/.test(s)){
  // Como máximo 85 sondas cortas. Una discrepancia refuta la equivalencia.
  // Ni siquiera 85 coincidencias demostrarían que son la misma regla.
  let casos=0
  for(let i=0;i<85;i++){
   const x=[]
   for(let j=i;j>0;j=Math.floor((j-1)/4))x.push((j-1)%4)
   try{
    const [a,b]=resolver(x)
    casos++
    if(a!==b){dato=x;hallazgo='Encontré una diferencia tras '+casos+' pruebas válidas.';break}
   }catch{/* Dominio incompatible en esta entrada. */}
  }
  if(!dato)return salida([...encabezado,'Sin diferencias en '+casos+' casos válidos. Esto deja abierta la equivalencia en otras listas.'].join('\n'))
 }
 if(!dato&&/\bejemplo\b/.test(s))dato=[2,4,6]
 if(!dato)return salida([...encabezado,'Dame una lista común o pídeme «busca un contraejemplo».'].join('\n'))
 try{
  const resultados=resolver(dato)
  estado.entrada=dato;estado.resultados=resultados
  return salida([...encabezado,hallazgo,'Lista · '+JSON.stringify(dato),par.map((k,i)=>k+' = '+resultados[i]).join(' · '),
   resultados[0]===resultados[1]?'Coinciden en esta lista. Puedes pedirme «busca un contraejemplo».':'Las reglas difieren en este caso.'].filter(Boolean).join('\n'))
 }catch{return salida('La entrada no es válida para ambos programas. Usa hasta 64 enteros entre −512 y 512.')}
}
function laboratorio(q,s,previo){
 const encontrados=[...s.matchAll(/\b(b[1-9]\d{0,6}|m[1-9]\d?|r(?=[a-z\d]{0,5}\d)[a-z\d]{6}|o[1-5]|r\d{3})\b/g)]
 const m=encontrados[0]
 const normalizar=t=>t.length===7&&t[0]==='r'?t:t.toUpperCase()
 const par=unicos(encontrados.map(t=>normalizar(t[1])))
 if(par.length>1){
  if(par.length===2&&par.every(k=>/^(?:B|r)/.test(k))&&/\b(?:contrasta|compara|diferencia|coinciden|difieren|equivalentes|distingue|contraejemplo|distintas|distintos)\b/.test(s))return compararListas(q,s,par)
  return null
 }
 if(!m&&previo?.tipo==='comparacion'&&(seguir.test(s)||repetir.test(s)||q.trim().startsWith('[')||/\b(?:contraejemplo|donde difieren|donde discrepan|una diferencia|donde son distintos|se distinguen)\b/.test(s)))return compararListas(q,s,previo.par)
 const repite=previo?.tipo==='laboratorio'&&(repetir.test(s)||causas.test(s)||origen.test(s)||seguir.test(s)||q.trim().startsWith('['))
 if(!m&&!repite)return null
 if(m&&!/\b(?:programa|instrumento|medicion|laboratorio|herramienta|regla|secuencia|operacion|operador|banco|catalogo)\b/.test(s)&&!(q.includes('[')&&/\b(?:aplica|calcula|usa|prueba|ejecuta|mide|evalua|con)\b/.test(s)))return null
 const id=m?normalizar(m[1]):previo.id
 const estado={tipo:'laboratorio',id}
 const ins=archivo()
 let titulo,calculo,ej,fuente
 if(/^(?:r|B)/.test(id)){
  const f=operacionLista(id)
  if(!f)return crear('No encontré ese identificador en el banco de reglas.',estado,id,'Consulta del banco de listas.')
  titulo=f.titulo;calculo=f.calculo;ej=[2,4,6];fuente=f.fuente
 }else if(id.startsWith('M')){
  const p=ins.medidas.find(t=>t.id===id)
  if(!p)return null
  titulo=p.titulo+'. Columnas · '+p.canales.join(', ');fuente='instrumentos 41'
  calculo=x=>{
   if(x?.[0]?.length!==p.canales.length||id==='M1'&&x.some(f=>f[1]<f[0]))throw Error()
   const v=aplicar41(p.a,x)
   return v+' '+(v===1?p.unidad.replace(/^(tarea|hilo|trabajo|byte)s$/,'$1'):p.unidad)
  }
  ej=Array.from({length:3},(_,i)=>Array.from({length:p.canales.length},(_,j)=>2*i+2*j))
 }else{
  const p=ins.operaciones.find(t=>t.id===id)
  if(!p)return null
  titulo=p.nombre+'. Símbolos · '+p.tabla.alfabeto.join(', ');fuente='secuencias 42'
  calculo=x=>evaluar42(p.tabla,x,/\b(?:traza|prefijos|pasos)\b/.test(s))
  ej=p.tabla.alfabeto.slice(0,4)
 }
 const dato=literal(q)
 const anterior=repite&&previo.id===id?previo.entrada:null
 const x=dato??(repetir.test(s)||/\bejemplo\b/.test(s)?ej:causas.test(s)?anterior:null)
 const lineas=[id+' · '+fuente+' · '+titulo]
 if(x===false||x===null&&numeros(q.replace(id,'')).length&&s.includes(' con '))lineas.push('Necesito una lista entre corchetes. Ejemplo de formato · '+JSON.stringify(ej))
 if(x){
  try{
   const salida=calculo(x)
   estado.entrada=x
   lineas.push((dato?'Datos aportados · ':'Ejemplo · ')+JSON.stringify(x)+'\nResultado · '+valor(salida))
  }catch{lineas.push('La entrada queda fuera del dominio de esta operación. Revisa el número de columnas o los valores admitidos.')}
 }else if(anterior)estado.entrada=anterior
 return crear(lineas.join('\n'),estado,id,fuente)
}
function nexoPersonal(q,s,previo){
 const mostrar=alias=>q.normalize('NFC').match(/\p{L}+/gu)?.find(a=>n(a)===alias)||alias
 const nombres=previo?.alias||[]
 const olvido=s.match(/^(?:olvida|borra|elimina) (?:la |el )?(?:pista|alias|apodo|nombre) (\p{L}+)$/u)
 if(olvido&&nombres.some(x=>x[0]===olvido[1])){
  return crear('Retiré «'+mostrar(olvido[1])+'» de las pistas de habilidades de este hilo.',{tipo:'pistas',alias:nombres.filter(x=>x[0]!==olvido[1])},'Equivalencias','Retiro local de un alias.')
 }
 const m=s.match(/^(?:(?:oye|franky|ahora|en este hilo|por favor) )*(?:llama|llamemos|llamare|nombra|asocia|llamale|voy a llamar) (\p{L}{3,23}) (?:a|con) (?:la |el )?(?:habilidad |especialidad |skill |ejercicio |ficha )?(.+)$/u)
 const p=s.match(/^(?:para mi |en este hilo )?(\p{L}{3,23}) (?:es|sera|significa|se refiere a) (?:la |el )?(?:habilidad|especialidad|ficha|skill) (.+)$/u)
 const r=m||p
 if(!r)return null
 const [_,alias,objetivo]=r
 const referencias=codigos(objetivo,true)
 if(referencias.length>1)return crear('Una pista identifica una sola habilidad. ¿Con cuál la relaciono?',previo||{tipo:'pistas'},'Equivalencias','Hay más de una posibilidad.')
 const id=referencias[0]||aptitud(objetivo)||(/^(?:esa|esta|anterior|actual|ultima|la anterior)(?: habilidad| especialidad)?$/.test(objetivo)?previo?.id:null)
 if(!etiquetaValida(id))return null
 const xs=nombres.find(x=>x[0]===alias)
 if(xs&&xs[1]!==id)return crear('En este hilo «'+mostrar(alias)+'» ya apunta a '+etiqueta(xs[1])+'. Puedes decir «olvida el alias '+mostrar(alias)+'» antes de cambiarlo.',previo,titles[xs[1]],'Conflicto entre dos pistas.')
 const {seis,voces}=archivo()
 if(titulos.has(alias)||voces.has(alias)||tiene(seis.cards,alias)||tiene(seis.basics,alias)||desambiguar.has(alias)||/^(?:ejemplo|otra|este|aqui|siempre|ahora|primero|segundo|fecha|dime|hola|gracias|fuente|datos|pista|pistas|ejecuta|cambia|aclarar|tarea|origen|cuanto|porque|franky|luego|energia|velocidad|masa|luz|tiempo|conecta|hipotesis|estado)$/.test(alias))return crear('«'+mostrar(alias)+'» ya tiene otro uso. Dame un nombre distintivo para la habilidad.',previo||{tipo:'pistas'},titles[id],'Protección de términos registrados.')
 if(!xs&&nombres.length>=16)return crear('Ya hay 16 pistas en este hilo. Retira una antes de crear otra.',previo,titles[id],'Límite de pistas temporales.')
 return crear('En este hilo relacioné «'+mostrar(alias)+'» con '+etiqueta(id)+'. Puedes pedirme «Dame un ejemplo de '+mostrar(alias)+'».',{tipo:'ficha',id,alias:xs?nombres:[...nombres,[alias,id]]},titles[id],'Equivalencia proporcionada por el usuario para esta sesión.')
}
function familiaPag(pagina,id){
 const visible=id?ids.filter(k=>familia(k)===id&&k!==id):especiales
 const inicio=pagina*8,v=visible.slice(inicio,inicio+8)
 return crear([(id?'Habilidades del grupo '+id:'Especialidades de Genesis')+' · '+visible.length,...v.map(etiqueta),inicio+8<visible.length?'Dime «siguientes» para continuar.':'Fin de la lista.'].join('\n'),{tipo:'lista',pagina,id,fin:inicio+8>=visible.length,opciones:v},'Inventario de Genesis','Agrupación por especialidad.')
}
function catalogo(s,previo){
 if(previo?.tipo==='lista'&&/^(?:(?:y|las|los|dame|ver|otras|otros|muestra|muestrame) )*(?:siguientes|siguiente|mas|continua|sigue|resto|demas|otras|otros)$/.test(s))return previo.fin?crear('Ya llegamos al final de esta lista.',previo,'Inventario','Fin de lista.'):familiaPag(previo.pagina+1,previo.id)
 if(/^(?:(?:oye|franky|pues|bueno|dime|y|pz|ahora|muestrame|quiero ver) )*(?:cuales son |lista |enumera |dame |dime |muestra |muestrame |ver )?(?:tus |las |todas las |todas tus )?(?:68 )?especialidades(?: de genesis| que tienes| con las que cuentas)?$/.test(s))return familiaPag(0,null)
 if(codigos(s,true).length)return null
 if(/\b(?:cuantas? (?:habilidades|especialidades|skills|registros|programas|entradas|reglas|conocimientos|capacidades)|cuanto (?:conocimiento|sabes en total)|que (?:habilidades|skills|especialidades|capacidades) (?:hay|tienes|conoces|dominas|puedes usar|has aprendido|puedes ejecutar)(?: (?:hoy|en total|en genesis|ya|hasta ahora))?$|todo (?:tu|el) conocimiento|todo lo que (?:sabes|has aprendido)|inventario de (?:tus )?(?:habilidades|especialidades|conocimientos|genesis)|tu inventario|que sabes hacer(?: ahora| hoy| en total| hasta ahora)?$|dominas todas tus habilidades|cuantas dominas|que parte de (?:todo )?tu conocimiento)\b/.test(s))return crear(panorama(),{tipo:'inventario'},'Inventario','Datos cargados de Genesis, cursos y bancos.')
 return null
}
function porHabilidad(q,s,id,previo){
 const enlazado=previo?.tipo==='ficha'&&id===previo.id?previo:null
 if(tipo(id)==='especialidad'&&/\b(?:lista|enseña|todas|cuantas|muestrame|dime|cuales|cuales son|que) (?:las |sus )?habilidades\b/.test(s)&&!/(?:usa|usaste|usan|integra|combina|utiliza|aplica|necesita|necesito|reune|conecta)/.test(s))return familiaPag(0,id)
 // Los números de un título registrado no son argumentos numéricos.
 const sinCodigo=consultaTitulo(s)===n(titles[id])?'':sinIds(q)
 if(/^(?:cual es |dame |dime |muestrame |muestro )?(?:el |la )?(?:origen de|fuente de|registro de|de donde|de que curso)\b/.test(s)&&!ensayar.test(s))return crear(fuente(id),enlazado||{tipo:'ficha',id},titles[id],'Referencia del registro interno.')
 if(ensayar.test(s)&&!/\b(?:no|sin) (?:quiero |me des |un )?(?:ejemplo|ejercicio|ejecutar|ejecutarlo|ejecutarla|ejecutarlo|ejecutes|ejecutar nada|aplicar|pruebas?)\b/.test(s)&&!/\b(?:que|cuales|cuantas) (?:otras )?(?:habilidades|pasos|registros|operaciones)\b/.test(s)){
  const ejemplo=/\b(?:ejemplo|ejercicio|muestra|demostracion|demuestrame|demuestra|practica|pruebalo)\b/.test(s)
  const faltan=/\b(?:que datos|que entrada|que valores|faltan datos|hace falta)\b/.test(s)&&!numeros(sinCodigo).length
  if(!faltan)return ejecutar(id,sinCodigo,enlazado,ejemplo||!numeros(sinCodigo).length?'ejemplo':'entrada')
 }
 if(/\[|=/.test(q)||/\b(?:con|para|si)\b/.test(s)&&numeros(sinCodigo).length)return ejecutar(id,sinCodigo,enlazado,'entrada')
 return crear(explicar(id),enlazado||{tipo:'ficha',id},titles[id],'Registro de Genesis · '+codes[id]+'.')
}
// Antes de atribuir un cambio de resultado a una condición, correr de
// nuevo el ejercicio con una sola entrada distinta y admisible.
function explorar(p,otra){
 const {id,entrada:x}=p,campos=rasgos(id)
 const salir=texto=>crear(texto,p,titles[id],'Búsqueda acotada de un cambio válido.')
 if(restringido(id)||!campos.length||x==null)return salir('No tengo otra variante comprobada de esta ficha en el hilo.')
 const opciones=[]
 for(const [j,k] of campos.entries()){
  const antes=Array.isArray(x)?x[j]:x[k]
  if(typeof antes==='boolean')opciones.push([k,j,antes,!antes,1])
  else if(Number.isSafeInteger(antes))for(let d=1;d<=6;d++)for(const v of [antes+d,antes-d])opciones.push([k,j,antes,v,d])
 }
 let alternativa
 for(const [k,j,antes,v] of opciones.sort((a,b)=>a[4]-b[4]).slice(0,60)){
  const dato=Array.isArray(x)?x.map((n,i)=>i===j?v:n):{...x,[k]:v}
  if(id==='III-25'&&dato[2]>Math.min(dato[0],dato[1]))continue
  try{
   const r=run(id,dato)
   if(r.status!=='answer')continue
   if(otra&&p.recientes?.includes(JSON.stringify(dato)))continue
   const diferente=JSON.stringify(r.value)!==JSON.stringify(p.salida)
   const cambio={k,antes,v,dato,r,diferente}
   if(diferente){alternativa=cambio;break}
   alternativa??=cambio
  }catch{/* No usar entradas que el intérprete rechaza. */}
 }
 if(!alternativa||!otra&&!alternativa.diferente)return salir('No encontré un cambio de una sola entrada que altere el resultado en las variantes comprobadas.')
 const {k,antes,v,dato,r,diferente}=alternativa
 const estado=otra?{...p,entrada:dato,salida:r.value,muestra:true,recientes:[...(p.recientes||[]),JSON.stringify(x)].slice(-6)}:p
 const mensaje=[etiqueta(id),
  'Varié solo '+limpio(k)+' de '+valor(antes)+' a '+valor(v)+'. Conservé los demás datos.',
  'Antes · '+valor(p.salida),lectura(id,dato,r), 'Resultado · '+valor(r.value),
  !diferente?'El resultado coincide en ambos ejemplos.':'',otra?'El nuevo ejemplo queda activo.':'Conservo el caso inicial.'].filter(Boolean).join('\n')
 return crear(mensaje,estado,titles[id],'Comparé dos ejecuciones de '+id+' que difieren en una entrada.')
}
function continuar(q,s,p){
 if(!p)return null
 if(p.tipo==='lista'||p.tipo==='opciones'){
  const i=s.match(/^(?:(?:muestrame|dame|abre|usa|prueba|enseñame|ejecuta|un|ejemplo|de|la|el|opcion|quiero|ver|y|con|para) )*(primer[oa]|segunda|segundo|tercer[oa]|cuart[oa]|quint[oa]|sext[oa]|septim[oa]|octav[oa]|[1-8])(?: porfa)?$/)?.[1]
  if(i){
   const indice=/^\d$/.test(i)?Number(i)-1:['primer','segund','tercer','cuart','quint','sext','septim','octav'].indexOf(i.slice(0,-1))
   const id=p.opciones[indice]
   if(id)return porHabilidad(s.replace(i,' '),s,id)
  }
 }
 if(p.tipo==='nexo'){
  if(origen.test(s))return crear('Esta relación viene de '+p.fuentes+'.',p,'Conexión','Procedencia de los vínculos.')
  if(p.id&&/^(?:y )?que (?:datos|entradas|valores) (?:utiliza|usa|necesitas|necesito|necesita|faltan|hacen falta)$/.test(s))return crear(etiqueta(p.id)+' · '+rasgos(p.id).map(limpio).join(', ')+'.',{tipo:'ficha',id:p.id},titles[p.id],fuente(p.id))
  if((repetir.test(s)||/^(?:y )?(?:me das|puedes darme|me muestras|ponme) un ejemplo$/.test(s))&&p.id)return ejecutar(p.id,'',null,'ejemplo')
  if(causas.test(s)||repetir.test(s))return nexos([p.temas[0]],[p.temas.at(-1)],s)
 }
 if(p.tipo!=='ficha'||!etiquetaValida(p.id))return null
 if(p.entrada!=null&&/^(?:(?:y|entonces|ahora|pero|me|das|dame|puedes darme|muestra|muestrame|ponme|un|una) )*(?:otro caso|otro ejemplo|ejemplo distinto|ejemplo diferente|ejemplo nuevo|otra prueba|variante)(?: por favor| porfa)?$/.test(s))return explorar(p,true)
 if(p.entrada!=null&&/^(?:(?:y|pero|entonces|ahora) )?(?:que (?:(?:dato|condicion|entrada|cambio) )?(?:cambiaria|cambia|altera|alteraria|haria cambiar) (?:el|la) (?:resultado|respuesta|veredicto|decision)|que habria que cambiar|que tendria que cambiar|busca un contraejemplo|puede cambiar el resultado)$/.test(s))return explorar(p,false)
 const id=p.id
 if(p.contraste){
  const nombre=quitar(s)
  const r=run(id,p.entrada)
  for(const d of [r.value,...(r.steps||[]).map(t=>t.value)])if(d&&typeof d==='object'){
   const campo=lista(d).find(k=>n(k)===nombre&&Number.isSafeInteger(d[k]))
   if(campo)return cotejar(p,nombre,d[campo],...p.contraste)
  }
  const paso=r.steps?.find(t=>n(t.label)===nombre&&Number.isSafeInteger(t.value))
  if(paso)return cotejar(p,nombre,paso.value,...p.contraste)
 }
 if(origen.test(s))return crear([fuente(id),p.desde?'Predicción anterior · '+p.desde:''].filter(Boolean).join('\n'),p,titles[id],'Registro de Genesis.')
 if(causas.test(s)||/^(?:(?:y|dime|ahora|entonces) )*(?:de que depende|con que (?:otras )?(?:habilidades )?se (?:conecta|relaciona)|que otras habilidades usaste|que habilidades (?:combina|usa|conecta)|sus dependencias|como se conectan|que combina|que hace|que datos (?:le faltan|faltan|necesito|necesita|necesitas))$/.test(s)){
  let detalle=''
  if(p.entrada!=null){
   const r=run(id,p.entrada)
   detalle=[lectura(id,p.entrada,r),desglosar(id,r),r.basis?.length?'Datos que intervinieron · '+r.basis.map(limpio).join(', '):''].filter(Boolean).join('\n')
  }else if(rasgos(id).length)detalle='Campos · '+rasgos(id).map(limpio).join(', ')+'.'
  return crear([explicar(id),detalle,fuente(id)].filter(Boolean).join('\n'),p,titles[id],'Revisé las dependencias y los pasos del ejercicio.')
 }
 if(repetir.test(s)||/^(?:(?:y|ahora|entonces|por favor|me) )*(?:ponme|dame|muestrame|me das|darias|das|muestras|puedes darme|prueba|haz|usa|aplica) (?:un |el |otro )?(?:ejemplo|ejercicio|caso|ejemplo numerico|ejemplo concreto|ejemplo de eso|ejemplo del banco|caso practico)(?: porfa| de eso| con eso| en la practica)?$/.test(s))return ejecutar(id,'',p,'ejemplo',p.componentes)
 const vActual=!!(p.entrada!=null||p.parciales)
 const susceptible=/\[|=/.test(q)||numeros(q).length||/\b(?:si|no|verdadero|falso|duplico|triplico|triplica|duplica|doble|triple|mitad)\b/.test(s)
 if(vActual&&susceptible&&(seguir.test(s)||/\[|=/.test(q)||rasgos(id).some(k=>(' '+s+' ').includes(' '+n(k)+' '))))return ejecutar(id,q,p,'cambio',p.componentes)
 return null
}
// Selección por la forma de los datos. No se escoge un programa con los
// mismos números de una prueba previa. Exigimos los nombres de los campos,
// coincidencia de los tipos y una única ficha compatible con el objetivo.
let firmas
function indiceDeEntradas(){
 if(firmas)return firmas
 const indice=new Map()
 for(const id of ids){
  if(restringido(id))continue
  const c=ficha(id),campos=rasgos(id)
  if(campos.length<2||campos.length!==lista(c.example).length)continue
  if(campos.some(x=>n(x).length<2)||campos.some(x=>/\d/.test(x)))continue
  for(const [pos,k] of campos.entries()){
   const formas=[n(k),...(sinonimos[n(k).replaceAll(' ','_')]||[])]
   for(const v of formas)poner(indice,v,{id,pos,total:campos.length})
  }
 }
 firmas=indice;return indice
}
function porDatos(q,s){
 if(!/\b(?:que habilidad|que ejercicio|que metodo|cual habilidad|elige|selecciona|decide|deduce|aplica|que puedes hacer|que sabes hacer|averigua|tus habilidades|combina tus|usa lo que sabes|usa tus|resuelve con|con estos datos|que concluyes|que se deduce|que se obtiene|que resultado|que recomiendas|como lo resuelves|cual es tu veredicto)\b/.test(s))return null
 if(numeros(q).length<2||/[\[\]]/.test(q)||/\b(?:niega|no quiero|sin resolver|sin calcular|solo dime|sin ejecutar)\b/.test(s))return null
 const encontradas=new Map(),indice=indiceDeEntradas(),palabras=s.split(' ')
 for(let p=0;p<palabras.length;p++){
  for(let j=p+1;j<=Math.min(palabras.length,p+5);j++){
   const campo=palabras.slice(p,j).join(' ')
   for(const {id,pos,total} of indice.get(campo)||[]){
    if(!encontradas.has(id))encontradas.set(id,{total,campos:new Set()})
    encontradas.get(id).campos.add(pos)
   }
  }
 }
 const compatibles=[]
 for(const [id,{total,campos}] of encontradas){
  if(campos.size!==total)continue
  const fila=recoger(id,q,null)
  if(!fila.desconocidos&&!fila.errores.length&&lista(fila.cambios).length===total)compatibles.push(id)
 }
 if(!compatibles.length)return null
 if(compatibles.length>1){
  const opciones=compatibles.slice(0,4)
  return crear(['Varias habilidades aceptan esos datos. ¿Qué quieres obtener?',...opciones.map((id,i)=>(i+1)+'. '+etiqueta(id)+' · '+alcance(id))].join('\n'),{tipo:'opciones',opciones},'Consulta de habilidades','Coinciden varias entradas.')
 }
 const [id]=compatibles,x=ejecutar(id,q,null,'entrada')
 if(x.estado?.entrada==null)return x
 return {...x,texto:'Elegí '+id+' porque reconozco todos sus datos de entrada.\n'+x.texto,razon:'Asocié '+rasgos(id).map(limpio).join(', ')+' con el ejercicio de '+titles[id]+'.'}
}

// Una medida permite llevar el resultado de otro programa al contraste X-05.
// Si hay varias salidas distintas, el usuario elige por nombre. Nunca se
// conserva como observación una predicción calculada por el mismo programa.
function contrastar(q,s,p){
 if(!p||p.tipo!=='ficha'||p.id==='X-05'||p.entrada==null||restringido(p.id))return null
 if(!/\b(?:tolerancia|observado|observe|medido|medi|medicion|dato real)\b/.test(s)||!(/\b(?:tolerancia|coincide|concuerda|cuadra|contrasta|compara|contrastar|compatible|rechaza|acepta|correcto|compatible|verifica|confronta)\b/.test(s)))return null
 if(!/\btolerancia\b/.test(s)||!(/\b(?:observado|observe|medido|medi|medicion|dato real|obtuve)\b/.test(s)))return null
 const r=run(p.id,p.entrada)
 if(r.status!=='answer')return null
 const x=new Map()
 function tomar(salida,clave){
  if(Number.isSafeInteger(salida)){
   if(x.has(clave)&&x.get(clave)!==salida)x.set(clave,null)
   else x.set(clave,salida)
  }else if(salida&&typeof salida==='object'&&!Array.isArray(salida)){
   for(const [k,v] of Object.entries(salida))tomar(v,n(k))
  }
 }
 tomar(r.value,'resultado')
 for(const t of r.steps||[])tomar(t.value,n(t.label))
 const campos=[...x.keys()].filter(k=>x.get(k)!==null).sort((a,b)=>b.length-a.length)
 if(!campos.length)return null
 const datos=ajustar(q).replace(/\b(?:mi )?(?:dato real|medicion)\b/g,'observado')
 const m=datos.match(/\b(?:observado|observe|medido|medi|obtuve) (?:una? |el |la )?(?:[a-zñ]+ (?:de |igual a ))?(?:(?:fue|es|de|vale) )?(\d+)\b/)
 const t=datos.match(/\btolerancia (?:de |es |igual a |vale )?(\d+)\b/)
 if(!m||!t||numeros(q).length!==2||/[.,]\d|[+−-]\d/.test(q))return null
 let clave
 if(campos.length===1)clave=campos[0]
 else{
  const elegidos=campos.filter(k=>(' '+s+' ').includes(' '+k+' '))
  const candidatos=elegidos.filter(k=>!elegidos.some(z=>z!==k&&(' '+z+' ').includes(' '+k+' ')))
  if(candidatos.length===1)clave=candidatos[0]
 }
 if(!clave)return crear('¿Qué salida de '+p.id+' quieres contrastar? Puedes elegir entre '+campos.join(', ')+'.',{...p,contraste:[+m[1],+t[1]]},titles[p.id],'Hay varias medidas candidatas.')
 return cotejar(p,clave,x.get(clave),+m[1],+t[1])
}
function cotejar(p,clave,prediccion,observacion,tolerancia){
 if(![prediccion,observacion,tolerancia].every(x=>Number.isInteger(x)&&x>=0&&x<=32))return crear('El ejercicio X-05 acepta enteros de 0 a 32. Conservé la operación anterior.',p,titles[p.id],'El dato sale del dominio de X-05.')
 const z=ejecutar('X-05',JSON.stringify([prediccion,observacion,tolerancia]),null,'entrada')
 const desde=p.id+' · '+clave+' = '+prediccion
 return {...z,estado:{...z.estado,desde},texto:'Tomé '+desde+' como predicción para X-05.\n'+z.texto.replace('Datos aportados','Predicción y datos de la medición'),razon:'Pasé la salida «'+clave+'» de '+p.id+' al contraste X-05.'}
}
function desambiguarPalabra(s,p){
 if(p?.tipo!=='palabra')return null
 const opciones=archivo().seis.cards[p.clave]
 if(!opciones?.length)return null
 const m=s.match(/^(?:(?:y|con|en|ahora|la|el|dame|un|ejemplo|de|ese|esa|opcion) )*(primer[oa]|segund[oa]|tercer[oa]|cuart[oa]|[1-4])(?: acepcion| sentido| significado)?$/)
 let i
 if(m)i=/^\d$/.test(m[1])?+m[1]-1:['primer','segund','tercer','cuart'].indexOf(m[1].slice(0,-1))
 else if(/^(?:(?:y|ahora) )?(?:en|es|era|por|para|con|hablo de|me refiero|queria decir|hablaba del|dije|si digo|del|como|quiero decir) /.test(s)&&s.length<140){
  const votos=opciones.map(([,pistas])=>pistas.filter(w=>(' '+s+' ').includes(' '+n(w)+' ')).length)
  i=votos.indexOf(Math.max(...votos))
  if(!votos[i]||votos.filter(v=>v===votos[i]).length!==1)return null
 }
 if(i===undefined)return null
 if(!opciones[i])return crear('Esa ficha no trae la acepción solicitada.',p,p.clave,'Vocabulario del curso 06.')
 const [idea,,ejemplo]=opciones[i]
 return crear('«'+p.clave+'» · '+idea+'.\n'+ejemplo,{...p,indice:i},p.clave,'Seleccioné una acepción por las pistas del contexto en el curso 06.')
}

function responder(q,s,previo){
 const a=nexoPersonal(q,s,previo)
 if(a)return a
 const general=catalogo(s,previo)
 if(general)return general
 const lab=laboratorio(q,s,previo)
 if(lab)return lab
 const peticion=tarea.test(s)
 const presentes=unicos([...codigos(q,peticion||enlazar.test(s)),...(previo?.alias||[]).filter(([k])=>(' '+s+' ').includes(' '+k+' ')&&(peticion||enlazar.test(s)||ensayar.test(s)||s===k||/\b(?:que es|que hace|muestra|que significa)\b/.test(s))).map(([,id])=>id)])
 if(presentes.length>2)return crear('Elige dos habilidades para revisar sus dependencias directas.',previo||{tipo:'inventario'},'Conexiones','La comparación requiere un par.')
 if(presentes.length===2)return dos(presentes,q)
 if(presentes.length===1){
  if(enlazar.test(s)){
   const par=pareja(s,previo)
   if(Array.isArray(par))return dos(par,q)
  }
  if(previo?.tipo==='ficha'&&previo.id!==presentes[0]&&/\b(?:conectalo|conectala|combinala|combinalo|combina eso|conecta eso|se combina|se conecta|se relaciona|y) con\b/.test(s))return dos([previo.id,presentes[0]],q)
  return porHabilidad(q,s,presentes[0],previo)
 }
 if(enlazar.test(s)||previo&&/^(?:y|ahora) con /.test(s)){
  const p=pareja(s,previo)
  if(p)return Array.isArray(p)?dos(p,q):p
 }
 if(peticion&&/\b(?:(?:ir|[ivx]{1,5}) \d{2,3}|[or]\d{2})\b/.test(s))return crear('No encontré ese identificador de habilidad. Puedes darme su título.',previo||{tipo:'inventario'},'Aclaración','Revisé el catálogo de Genesis.')
 const ajuste=desambiguarPalabra(s,previo)||contrastar(q,s,previo)||porDatos(q,s)
 if(ajuste)return ajuste
 const cont=continuar(q,s,previo)
 if(cont)return cont
 if(peticion){
  const titulo=consultaTitulo(s),exacta=aptitud(titulo)
  if(exacta)return porHabilidad(q,s,exacta,previo)
  const t=s.replace(/\b(?:habilidad(?:es)?|especialidad(?:es)?|que|cual|cuales|sirve|podrias|usar|usa|usarias|usaria|conoces|sabes|tienes|sobre|en|catalogo|para|encontrar|ejercicio|busca|buscar|ayuda|necesito|genesis|propon|dame|ejemplo|muestro|muestrame|demuestra|ejecuta|resolver|los|las|una|un|con|como|tus|de|del|mi|por|me|la|el|quiero|mi|alguna|ver|sirven|muestra|demuestrame|tendrias|ensename|enseñame|puedes|aplicar|hacer|funciona|aplica|segun|podria|franky|sabes|capacidad(?:es)?)\b/g,' ').replace(/\s+/g,' ').trim()
  if(!t)return null
  const c=aptitud(t)
  if(c)return porHabilidad(q,s,c,previo)
  const pares=titulos.get(titulo)||titulos.get(t)
  if(pares?.length>1)return crear(['Hay varias fichas con ese título. ¿Cuál te interesa?',...pares.map((id,i)=>(i+1)+'. '+etiqueta(id)+' · '+alcance(id))].join('\n'),{tipo:'opciones',opciones:pares},'Aclaración de título','Coincidencia exacta con más de una etiqueta.')
  if(!t.includes(' ')&&t.length<4||/\b(?:(?:ir|[ivx]+) \d+|[or]\d+)\b/.test(t))return null
  const temas=terminos59(t)
  const candidatas=buscar26(t,12).filter(({id})=>{
   const f=ficha(id),vocabulario=new Set(terminos59([titles[id],f.domain,f.question,f.scope].join(' ')))
   return temas.some(w=>w.length>3&&vocabulario.has(w))
  })
  if(candidatas.length&&candidatas[0].peso>0.7){
   const opciones=candidatas.slice(0,4).map(z=>z.id)
   return crear(['Encontré estas posibilidades. ¿Cuál quieres probar?',...opciones.map((id,i)=>(i+1)+'. '+etiqueta(id))].join('\n'),{tipo:'opciones',opciones},'Habilidades relacionadas','Búsqueda de títulos y descripciones en el índice 26.',true)
  }
 }
 return historico(s,previo)
}
export function rutas60(q,previo=null){
 if(typeof q!=='string'||!q.trim()||q.trim().startsWith('/')||q.length>1700)return null
 const s=n(q)
 if(/^busca en (?:tu|el) diccionario \p{L}{1,35}$/u.test(s))return historico(s,null)
 if(!s||esPrivado.test(s)||fuera.test(s)||/^(?:olvida todo|otra cosa|cambiemos de tema|cambia de tema|solo escucha|no me respondas|no quiero que|no ejecutes|no uses|no hagas|no apliques)\b/.test(s))return null
 const x=responder(q,s,previo)
 if(x&&previo?.alias?.length&&!x.estado.alias)x.estado={...x.estado,alias:previo.alias}
 return x
}
