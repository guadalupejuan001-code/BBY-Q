// Consultas escolares de relaciones. Solo se retiene el referente de la última consulta.
// Las fichas, los elementos y los cambios de fase proceden de los resolutores anteriores.
import {conceptosVida59} from './vida59.mjs'
import {conceptosFisica59} from './fisica59.mjs'
import {elemento60,conceptosQuimica59,resolverQuimica59,continuarQuimica59} from './quimica59.mjs'
import {cantidad56} from './numero56.mjs'

const fichas=new Map([...conceptosVida59,...conceptosFisica59,...conceptosQuimica59].map(x=>[x.id,x]))
const leer=(id,campo='explicacion')=>fichas.get(id)[campo]
const normal=q=>q.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim()
const may=s=>s[0].toUpperCase()+s.slice(1)
const salida=(texto,operacion,datos,prueba,estado='recuperado')=>({texto,operacion,datos,prueba,estado})
const ficha=(id,campo,operacion,extra='')=>salida(leer(id,campo)+extra,operacion,fichas.get(id).nombre,id+' · '+campo)
const duda=(texto,operacion,datos)=>salida(texto,operacion,datos,'Falta una relación inequívoca.','pendiente')
const contrario=/\b(?:invers[oa]|contrari[oa]|reves|opuesto|invierto)\b/
const cambio=/\b(?:solid[oa]|hielo|escarcha|gas|gaseos[oa]|vapor|liquid[oa])\b/g
function fases(q,t,ant,guardar){
 const estados=t.match(cambio)||[]
 if(estados.length!==2&&!(ant?.fase&&!estados.length&&contrario.test(t)))return null
 const r=estados.length?resolverQuimica59(q):continuarQuimica59(q,{q:'Cambio de estado',r:ant.fase})
 if(!r?.estados)return null
 guardar({fase:r})
 const ejemplo=r.estados.join(' ')==='líquido gas'&&/agua|evapora/.test(t)?' '+leer('cie-evaporacion'):''
 return salida(r.respuesta+ejemplo,'Relacionar los dos estados en orden',r.estados.join(' → '),'quimica59 · '+r.metodo)
}

const familias={1:'metales alcalinos',2:'metales alcalinotérreos',13:'familia del boro',14:'familia del carbono',15:'familia del nitrógeno',16:'calcógenos',17:'halógenos',18:'gases nobles'}
const serie=e=>e.grupo?null:e.z<=71?'lantánidos':'actínidos'
const nombre=e=>e.nombre+' ('+e.sim+')'
const posicion=e=>e.grupo?'grupo '+e.grupo+(e.z!==1&&familias[e.grupo]?' · '+familias[e.grupo]:''):'serie de los '+serie(e)
const temaQ=/\b(?:elementos?|simbolo|letra|atomos?|proton(?:es)?|tabla periodica|numero atomico|quimic[ao]|periodo|grupo|familia)\b/
const mismo=/\b(?:mism[oa]|igual|comparten|coinciden|tambien)\b/
const nprotones=t=>{
 const tokens=t.split(' '),i=tokens.findIndex(x=>/^proton(?:es)?$/.test(x))
 if(i>0)for(let n=Math.min(i,4);n>0;n--){
  const v=cantidad56(tokens.slice(i-n,i).join(' '))
  if(v!==null)return v
 }
 const m=t.match(/\b(?:z|numero atomico)(?: de| es| vale)? (\d+)\b/)
 return m?Number(m[1]):null
}
function tabla(q,t,ant,guardar){
 const tabla=/\b(?:tabla periodica|sistema periodico)\b/.test(t)
 if((tabla||ant?.eje)&&/\b(?:filas?|columnas?|renglones?|horizontales|verticales)\b/.test(t)&&!/[0-9]|cuant|contiene|ejemplo/.test(t)){
  guardar({eje:true})
  return ficha('qui-tabla','explicacion','Distinguir filas y columnas')
 }
 if(/\belementos?\b/.test(t)&&/\bcompuestos?\b/.test(t)&&/\b(?:diferencia\w*|disting\w*|compara\w*|contrasta\w*|distint\w*)\b/.test(t)){
  return salida('Un elemento contiene un solo tipo de átomo, con el mismo número de protones. Un compuesto reúne átomos de dos o más elementos distintos unidos químicamente. Por ejemplo, las moléculas de O₂ contienen solo oxígeno y las de H₂O contienen hidrógeno y oxígeno.','Contrastar los tipos de átomos','O₂ contiene O. H₂O contiene H y O.','qui-elemento · qui-sustancia · qui-formula')
 }
 if(!temaQ.test(t)&&!ant?.elemento&&!/\bz \d+\b/.test(t))return null
 const quimica=/\b(?:atomos?|elementos?|tabla periodica|quimic[ao]|protones?|simbolo|numero atomico)\b/.test(t)
 if(!quimica&&!ant?.elemento&&!/\b(?:que|cual|mism[oa]|pertenec\w*|comparten) (?:es (?:la |el )?)?(?:familia|grupo|periodo)\b/.test(t)&&!/\bz \d+\b/.test(t))return null
 if(/\b(?:isotopos?|ion(?:es)?|carga|masico|peso|masa|neutrones?|electrones?|enlaces?|configuracion|mezclas?|moleculas?|formula|valencia|oxidacion|reaccion|temperatura|concentracion|abundante|descubrio|variable|estudio|clasificacion|tabla de datos|pronombre|abecedario|alfabeto|antes|despues|excepto|sin|vecino|anterior|siguiente|arriba|abajo|derecha|izquierda)\b/.test(t))return null
 if(/\bno\b/.test(t)&&!(/\bNo\b/.test(q)&&quimica))return null
 const campo=/\b(?:simbolo|letra)\b/.test(t)?'simbolo':/\b(?:grupo|familia|columna)\b/.test(t)?'grupo':/\b(?:periodo|fila)\b/.test(t)?'periodo':/\b(?:protones|numero atomico|z)\b/.test(t)?'z':null
 const palabras=q.normalize('NFC').match(/\p{L}+/gu)||[]
 const elegidos=new Set()
 for(const [i,p] of palabras.entries()){
  // «Al final», «Si un átomo» o «Y el...» no nombran aluminio, silicio ni itrio.
  if(/^(Al|Si|Es|La|He|Te|No|Se|Y|Os|O)$/.test(p)&&i+1<palabras.length&&
     (i===0||!/^([Ee]s|[Tt]iene|[Pp]ertenece|[Rr]epresenta|[Yy]|[Cc]omparten)$/.test(palabras[i+1]))&&
     !(i===0&&/^(es|tiene|pertenece|representa)$/.test(palabras[1])))continue
  const e=elemento60(p)
  if(e)elegidos.add(e)
 }
 if(elegidos.size>2)return null
 const z=nprotones(t)
 const posicionPedida=t.match(/\b(grupo|periodo) (\d+)\b/)
 if((t.match(/\b\d+\b/g)||[]).length>1)return null
 if(/\d/.test(t)&&z===null&&!posicionPedida)return null
 if(z!==null&&(/\d[.,]\d|[-−]\s*\d/.test(q)||/\b(?:mas|menos|doble|mitad|entre)\b/.test(t)))return null
 if(z!==null&&!elemento60(z))return duda('Mi tabla de elementos cubre los números atómicos del 1 al 118. ¿Cuál consultamos?','Identificar por protones','Z = '+z)
 let [a,b]=elegidos
 if(b&&z!==null)return null
 if(a&&z!==null&&a.z!==z)return salida('Los datos no coinciden. '+may(nombre(a))+' tiene '+a.z+' protones. Con '+z+' se identifica '+nombre(elemento60(z))+'.','Contrastar el elemento con los protones',nombre(a)+' y Z = '+z,'Tabla periódica · comparar '+a.z+' con '+z,'deducido')
 if(!a&&z!==null)a=elemento60(z)
 if(a&&!b&&posicionPedida){
  const [,prop,n]=posicionPedida,valor=a[prop]
  if(valor===null)return duda('Mi tabla deja el grupo abierto para la serie de los '+serie(a)+'.','Comparar grupo',nombre(a))
  const eje=prop==='grupo'?'grupo':'período'
  guardar({elemento:a,campo:prop})
  return salida((+n===valor?'Sí. ':'No. ')+may(nombre(a))+' está en el '+eje+' '+valor+'.','Comparar una posición propuesta',nombre(a)+' · '+eje,'Tabla periódica · '+valor+' frente a '+n,'deducido')
 }
 if(!a&&/\bnumero atomico\b/.test(t)&&/\b(?:que es|que significa|representa|define|indica|explica|mide)\b/.test(t))return ficha('qui-z','explicacion','Interpretar el número atómico')
 if(!a&&ant?.elemento&&campo&&/^(?:y |ahora |a que |en que |que |cual |cuantos )/.test(t)){
  // Completar un sujeto elíptico solo si no se ha nombrado otro objeto.
  const resto=t.replace(/\b(?:y|ahora|a|de|en|que|cual|cuantos|el|la|su|es|los|se|este|ese|elemento|simbolo|pertenece|encuentra|ocupa|esta|tiene|numero|atomico|protones|periodo|tabla|periodica|grupo|familia|fila|columna|ubica|situa|quimico)\b/g,'').trim()
  if(!resto)a=ant.elemento
 }
 if(!a)return null
 const op=campo||ant?.campo||'identidad'
 if(!b&&ant?.elemento&&mismo.test(t)&&a!==ant.elemento)b=ant.elemento
 if(b&&op==='simbolo'&&/\bes\b/.test(t)&&!mismo.test(t)&&!t.includes(' o ')){
  return salida('Son elementos distintos. El símbolo de '+a.nombre+' es '+a.sim+' y el de '+b.nombre+' es '+b.sim+'.','Comparar identidad y símbolo',nombre(a)+' y '+nombre(b),'Tabla periódica · Z = '+a.z+' frente a Z = '+b.z,'deducido')
 }
 if(b){
  if(!mismo.test(t)||!['grupo','periodo'].includes(op))return null
  const eje=op==='grupo'?'grupo':'período'
  if(!a[op]||!b[op])return duda('Para esta serie dejo el número de grupo abierto. Puedo comparar los períodos.','Comparar posiciones',nombre(a)+' y '+nombre(b))
  const comp=a[op]===b[op],exc=op==='grupo'&&/familia/.test(t)&&comp&&a.z!==b.z&&(a.z===1||b.z===1)
  guardar({elemento:a,campo:op})
  const texto=exc?'Comparten el grupo 1, pero el hidrógeno no es un metal alcalino.':(comp?'Sí. ':'No. ')+may(nombre(a))+' y '+nombre(b)+(comp?' pertenecen al '+(op==='grupo'?posicion(a):eje+' '+a[op])+'.':' están en '+eje+'s distintos, '+a[op]+' y '+b[op]+', respectivamente.')
  return salida(texto,'Comparar '+eje+'s',nombre(a)+' y '+nombre(b),'Tabla periódica · '+a[op]+' frente a '+b[op],'deducido')
 }
 if(!temaQ.test(t)&&!/^y |^ahora |^tambien |^el |^la |^del |^de |^[a-z]+$/.test(t))return null
 if(!campo&&!ant?.elemento&&z===null&&!/\b(?:elemento|tabla periodica|atomo)\b/.test(t))return null
 guardar({elemento:a,campo:op})
 const texto=op==='simbolo'?'El símbolo de '+a.nombre+' es '+a.sim+'.':may(nombre(a))+' tiene número atómico '+a.z+' ('+a.z+(a.z===1?' protón':' protones')+'). Se ubica en el período '+a.periodo+', '+posicion(a)+'.'+(a.z===1&&op==='grupo'?' El hidrógeno no es un metal alcalino.':'')
 return salida(texto,'Consultar la tabla periódica',nombre(a)+' · Z = '+a.z,'elemento60 · período '+a.periodo+', '+posicion(a))
}

// Relaciones de orden. La distancia es orbital media al Sol. El tamaño se ordena por diámetro.
const planetas=['Mercurio','Venus','Tierra','Marte','Júpiter','Saturno','Urano','Neptuno']
const porTamano=[0,3,1,2,7,6,5,4].map(i=>planetas[i])
const ordinales=['primer','segundo','tercer','cuarto','quinto','sexto','septimo','octavo']
const capas=['corteza','manto','núcleo externo','núcleo interno']
function tierra(t,ant,guardar){
 if(/\b(?:ficcion|imagin\w+|invent\w+|cuento|historia|simula|si fuera|si tuviera|si dejara|supongamos|otro sistema|exoplaneta)\b/.test(t))return null
 const planeta=/\b(?:planeta[s]?|sistema solar)\b/.test(t)
 const otro=/\b(?:marte|venus|mercurio|jupiter|saturno|urano|neptuno|pluton)\b/.test(t)
 const nuestro=/\b(?:tierra|terrestre|nuestro planeta)\b/.test(t)
 const luna=/\b(?:luna|lunar)\b/.test(t)
 const sol=/\bsol\b/.test(t)
 if(!otro&&!luna&&/\bgalaxia\b/.test(t)&&(nuestro||sol||/sistema solar|nuestra galaxia|vivimos|nos encontramos|estamos/.test(t)||ant?.astro==='planetas')&&!/\b(?:mas|otra|colision|vecina|cercana|lejos|distancia|cuant\w*)\b/.test(t)){
  return ficha('cie-galaxia','ejemplo','Localizar el sistema solar')
 }
 const siguePlanetas=ant?.astro==='planetas'&&/^(?:y|ahora|entonces|cual|el) /.test(t)&&!/\d/.test(t)&&!/(?:ciudad|arbol|pais|animal|cercano a (?!nuestro sol)|continente|coche|numero|estrella|vecino)/.test(t)
 if((planeta||siguePlanetas)&&!otro&&!/\b(?:entre|desde|comparad\w*|que la tierra|a la tierra|de la tierra|estrella|luna|enano|rocoso|gas(?:eoso)?|habitable|gigante|caliente|frio|pesado|masa|brillante|sateli\w*|vida|anillos|despues|antes|sin|excepto)\b/.test(t)){
  const tam=/\b(?:grande|mayor|pequeno|chico|menor|grandeza|tamano|diametro)\b/.test(t)
  const lejos=/\b(?:lejano|alejado|distante|lejos|ultimo)\b/.test(t)
  const cerca=/\b(?:cerca|cercano|proximo)\b/.test(t)
  const ord=ordinales.findIndex((x,i)=>new RegExp('\\b(?:'+x+([0,2].includes(i)?'o?':'')+'|'+(i+1)+')\\b').test(t))
  const lista=tam?porTamano:planetas
  if(tam&&(lejos||cerca&&ord<0)||lejos&&cerca)return null
  if(!tam&&!lejos&&!cerca&&ord<0){
   if(!/\b(?:cuantos|orden|cuales|nombres)\b/.test(t))return null
   guardar({astro:'planetas'})
   return ficha('cie-sistema','explicacion','Ordenar los planetas por distancia media al Sol')
  }
  if(/\b(?:men[oa]s|no|sin|cuanto|mide|distancia|cuantos|cuanta|cuantas)\b/.test(t)&&!/(?:por|segun su) distancia/.test(t))return null
  const creciente=tam?/\b(?:pequeno|chico|menor)\b/.test(t):!lejos
  const orden=creciente?lista:[...lista].reverse()
  const i=Math.max(0,ord)
  const etiqueta=tam?(creciente?'menor':'mayor')+' diámetro':(creciente?'menor':'mayor')+' distancia media al Sol'
  guardar({astro:'planetas'})
  return salida(orden[i]+' ocupa el puesto '+(i+1)+' si ordenamos los ocho planetas empezando por el de '+etiqueta+'.','Ordenar planetas',orden.join(' → '),tam?'Orden por diámetro de los ocho planetas.':'cie-sistema · distancia media orbital','deducido')
 }
 if(otro)return null
 const agua=/\b(?:oceanos?|aguas?|mares?|rios?)\b/.test(t)
 const aire=/\b(?:atmosfera|aire)\b/.test(t)
 if(aire&&!luna&&!agua&&!/\b(?:sol|solar|invernadero|otro|exterior|nubes|humo|humedad|ozono|contamin\w*)\b/.test(t)&&/\b(?:abundante|predomina\w*|principal|mayoritario|comun|proporcion|porcentaje|composicion|compone|compone\w*|mayor parte)\b/.test(t)){
  if(!nuestro&&!/\baire\b/.test(t)&&/\b(?:de|del) (?!la atmosfera|los gases|la tierra|nuestro planeta)\w+/.test(t))return null
  return salida('En el aire seco de la Tierra, el gas más abundante es el nitrógeno (N₂), cerca del 78 % en volumen. Le sigue el oxígeno (O₂), alrededor del 21 %.','Comparar la abundancia de gases','Aire seco terrestre · fracción en volumen','Composición aproximada del aire seco. La humedad cambia las proporciones.')
 }
 if(!aire&&!agua&&!luna&&!sol&&!/\b(?:celula|arbol|cerebro|cerebral|fruta|piel|pieles|corteza de (?!la tierra)|placas|litosfera|rocas|tectonica)\b/.test(t)){
  const indices=capas.flatMap((x,i)=>t.includes(normal(x))?[i]:[])
  const fuera=/\b(?:externa|superficial|exterior|afuera|superficie)\b/.test(t)
  const dentro=/\b(?:profunda|interior|interna|centro)\b/.test(t)
  const dir=/\b(?:debajo|bajo|sigue|inferior|despues)\b/.test(t)?1:/\b(?:encima|arriba|sobre|superior|antes)\b/.test(t)?-1:0
  const i=indices[0]??ant?.capa
  if((nuestro||ant?.capa!=null||/\b(?:manto|corteza|nucleo externo|nucleo interno)\b/.test(t))&&indices.length<=1&&/\b(?:capa|capas|debajo|encima|bajo|sobre|inferior|superior|sigue|externa|profunda|despues|antes|centro)\b/.test(t)){
   const j=dir&&i!=null?i+dir:fuera?0:dentro?3:null
   if(j!=null&&capas[j]){
    guardar({capa:j})
    return salida('La capa es '+(j?'el ':'la ')+capas[j]+'. De la superficie al centro, el orden es corteza, manto, núcleo externo y núcleo interno.','Situar una capa de la Tierra',capas.join(' → '),'cie-tierra · orden interior, distinguiendo las dos partes del núcleo.',dir?'deducido':'recuperado')
   }
   if(nuestro&&/\bcapas\b/.test(t)&&!dir)return ficha('cie-tierra','explicacion','Reconocer las capas de la Tierra')
  }
 }
 const sigueLuna=ant?.astro==='luna'&&!/\b(?:el sol|el planeta|la estrella|el satelite artificial|una lampara|el foco|el fuego)\b/.test(t)
 if(luna||sigueLuna||nuestro&&/\bsatelite natural\b/.test(t)){
  if((luna||sigueLuna)&&/\b(?:brilla|brillo|reflej\w*|luz propia|emite luz|ilumina\w*)\b/.test(t)&&!/(?:estrella|tierra|planeta|eclipse|color)/.test(t)||nuestro&&/\bsatelite natural\b/.test(t)&&!/(?:cuanto|tarda|lejos|distancia|masa|gravedad|tamano|orbita|fase)/.test(t)){
   guardar({astro:'luna'})
   return ficha('cie-luna','explicacion','Relacionar satélite y luz reflejada')
  }
 }
 if(luna||aire||agua||/\b(?:orbita de|eclipse|solsticio|equinoccio|estrella|mar|marea|sateli\w*)\b/.test(t))return null
 const giro=/\b(?:rotacion|eje|si misma|sobre si|giro terrestre)\b/.test(t)
 const orbita=/\b(?:traslacion|orbita|ano terrestre)\b/.test(t)||sol&&/\b(?:alrededor|en torno|vuelta|gira\w*)\b/.test(t)
 if(/\bdia\b/.test(t)&&/\bnoche\b/.test(t)&&/\b(?:altern\w*|suce\w*|por que|causa\w*|explic\w*|produce\w*|origen|gira\w*|rotacion|debe\w*)\b/.test(t)&&!/(?:duracion|cuant|horas|mas larg|igual|polar|estacion|verano|invierno|dos dias)/.test(t)){
  guardar({astro:'tierra'})
  return ficha('cie-tierra','ejemplo','Vincular el giro con la alternancia',' Al girar sobre su eje, un lugar entra y sale de la parte iluminada por el Sol.')
 }
 if(nuestro||ant?.astro==='tierra'||/\b(?:rotacion|traslacion) terrestre\b/.test(t)){
  if(/\b(?:causa|porque|por que|origen|deben|explica)\b/.test(t)&&/\bestaciones\b/.test(t))return ficha('cie-estaciones','explicacion','Relacionar inclinación y traslación')
  if((orbita||giro)&&/\b(?:tiempo|tarda|dura\w*|cuant\w*|vuelta|dias|horas|que es|girar|define)\b/.test(t)&&!/(?:velocidad|rapidez|distancia|kilometros|angulo|pasaria|cambia|deja|dejara)/.test(t)){
   guardar({astro:'tierra'})
   if(orbita&&giro)return salida(leer('cie-rotacion')+' '+leer('cie-rotacion','ejemplo')+' '+leer('cie-traslacion'),'Comparar movimientos de la Tierra','Rotación sobre el eje y traslación alrededor del Sol.','cie-rotacion · cie-traslacion')
   const id=orbita?'cie-traslacion':'cie-rotacion'
   const extra=orbita?' Es aproximadamente un año terrestre.':' '+leer(id,'ejemplo')
   return ficha(id,'explicacion','Distinguir el giro sobre el eje y la órbita',extra)
  }
 }
 return null
}

const unidades=[
 ['potencia','vatio','W','J/s'],['energia|trabajo|calor','julio','J','N·m'],
 ['fuerza|peso','newton','N','kg·m/s²'],['masa','kilogramo','kg'],
 ['presion','pascal','Pa','N/m²'],['frecuencia','hercio','Hz','1/s'],
 ['tiempo|duracion','segundo','s'],['longitud|distancia','metro','m'],
 ['velocidad|rapidez','metro por segundo','m/s'],['aceleracion','metro por segundo cuadrado','m/s²'],
 ['corriente|intensidad de corriente','amperio','A'],['tension|voltaje|diferencia de potencial','voltio','V'],
 ['resistencia','ohmio','Ω'],['carga','culombio','C'],['temperatura','kelvin','K'],
 ['densidad','kilogramo por metro cúbico','kg/m³'],['volumen','metro cúbico','m³'],
 ['cantidad de sustancia','mol','mol'],['area|superficie','metro cuadrado','m²']
].map(([magnitud,nombre,sim,equiv])=>[new RegExp('\\b(?:'+magnitud+')\\b'),nombre,sim,equiv])
const acentos={energia:'energía',presion:'presión',duracion:'duración',aceleracion:'aceleración',tension:'tensión',area:'área'}
function fisica(t,ant,guardar){
 if(/\d|\b(?:electrones?|ion(?:es)?|neutrones?|protones?|elementales|instrumento|carrera|calcul\w*|valor|cuanto|velocidad de la luz|conversion|convierte|transforma|ingles|imperial|cgs|potencia de|especific\w+|molar|potencial gravitatorio|relativ\w+|ejemplos|ejercicios)\b/.test(t))return null
 const luz=/\b(?:luz|ondas? electromagneticas?)\b/.test(t)
 const sonido=/\b(?:sonido|ondas? (?:sonoras?|acusticas?))\b/.test(t)
 if((luz||sonido)&&(/\b(?:vacio|espacio vacio|sin aire|sin (?:un )?medio material)\b/.test(t)||ant?.vacio&&/^(?:y |tambien |pero )/.test(t))&&!/\b(?:color|densidad|rapidez|velocidad|agua|metal|madera|solido|necesita aire|medir|frecuencia|longitud|refleja|rojo|azul|onda de)\b/.test(t)){
  if(t.includes('sin aire')&&!t.includes('vacio'))return null
  guardar({vacio:true})
  const explicacion='El sonido necesita un medio material para transmitir la vibración, así que no viaja en el vacío.'
  const optica='La luz sí puede viajar en el vacío porque es una onda electromagnética.'
  return salida([sonido&&explicacion,luz&&optica].filter(Boolean).join(' '),'Distinguir ondas mecánicas y electromagnéticas','Propagación en el vacío','fis-luz · '+leer('fis-luz')+' El sonido es una onda mecánica.',sonido?'deducido':'recuperado')
 }
 if(/\bmasa\b/.test(t)&&/\bpeso\b/.test(t)&&/\b(?:diferenci\w*|distint\w+|compara\w*|mismo|igual\w*|disting\w*)\b/.test(t))return salida(leer('fis-masa')+' '+leer('fis-peso'),'Contrastar masa y peso','Masa en kg y peso en N.','fis-masa · fis-peso')
 if(/\b(?:angular|lineal de carga|carga de trabajo|grupo|familia|humana|social|poblacion|moneda|mexicano|argentino|precio|monetaria|densidad de (?!masa)|esfuerzo|temperatura del color|resistencia (?:al|del|de los)|carga de un camion|tension arterial)\b/.test(t))return null
 if(!/\b(?:unidad(?:es)?|se mide|se miden|se expresa|medimos|se usa para medir)\b/.test(t)&&!(ant?.unidad&&/^(?:y |ahora )/.test(t)&&!/(?:que |como |por que |donde |cuando )/.test(t)))return null
 const candidatas=unidades.filter(([pat])=>pat.test(t))
 if(candidatas.length!==1)return null
 const [pat,nombre,sim,eq]=candidatas[0],magnitud=t.match(pat)[0]
 guardar({unidad:true})
 return salida('La unidad del SI para '+(acentos[magnitud]||magnitud)+' es el '+nombre+' ('+sim+').'+(eq?' 1 '+sim+' = 1 '+eq+'.':''),'Vincular magnitud y unidad',magnitud+' → '+sim,magnitud==='potencia'?leer('fis-potencia'):'Unidades del Sistema Internacional.')
}

export function crearCiencia64(){
 let anterior=null
 function borrar(){anterior=null}
 function turno(q){
  const ant=anterior
  borrar()
  if(typeof q!=='string'||q.length>350||/[\r\n\0<>~{}]|^\s*\/|https?:|\.\w{2,}\b/.test(q))return null
  const t=normal(q)
  if(!t||/\b(?:aprende|recuerda|olvida|corrijo|repite|guarda|escribe|archivo|carpeta|web|lee|crea|abre|navega|foto|imagen|codigo|programa|agente|chatgpt|capitan|fabric\w+|prepar\w+|sintetiz\w+|mezcl\w+|dosis|laboratorio|cultivo|protocolo|peligro\w*|experimento|receta|segun mi|juego|mundo imaginario|traduce|traduccion|como se dice|en ingles|en frances|poema|personaje|cancion|cuento|historia|narracion)\b/.test(t))return null
  if(!/[?¿]/.test(q)&&!/^(?:y |ahora |que |cual|quien |como |cuant|en que |a que |por que |por donde |explica|dime|compara|diferencia|define|simbolo |unidad |numero atomico |puede |es |tiene )/.test(t))return null
  const guardar=x=>{anterior=x}
  return fases(q,t,ant,guardar)??tierra(t,ant,guardar)??fisica(t,ant,guardar)??tabla(q,t,ant,guardar)
 }
 return {turno,borrar}
}
