// Flexión nominal local. No atribuye una cantidad exacta a «los», «unos»
// ni a un plural desnudo. Las cifras se guardan aparte de la flexión.
const lista=s=>s.trim().split(/\s+/u)
const grupo=s=>new Set(lista(s))
const normal=s=>s.normalize('NFC').toLowerCase().trim().replace(/\s+/gu,' ')
const sinTilde=s=>s.replace(/[áéíóú]/g,c=>'aeiou'['áéíóú'.indexOf(c)])
const acentuar=c=>'áéíóú'['aeiou'.indexOf(c)]

const bajos=new Map()
for(const [i,t] of lista(`cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince
 dieciseis diecisiete dieciocho diecinueve veinte veintiuno veintidos veintitres veinticuatro veinticinco
 veintiseis veintisiete veintiocho veintinueve`).entries())bajos.set(t,i)
for(const t of ['un','una','veintiun','veintiuna'])bajos.set(t,t.startsWith('v')?21:1)
for(const [i,t] of lista('treinta cuarenta cincuenta sesenta setenta ochenta noventa').entries()){
 const d=(i+3)*10
 bajos.set(t,d)
 for(const [u,n] of bajos)if(n>0&&n<10)bajos.set(t+' y '+u,d+n)
}
const centenas=new Map([['ciento',100]])
for(const [i,t] of lista('doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos').entries()){
 centenas.set(t,(i+2)*100)
 centenas.set(t.replace(/os$/,'as'),(i+2)*100)
}
function hasta999(t){
 if(t==='cien')return 100
 if(bajos.has(t))return bajos.get(t)
 const [primero,...resto]=t.split(' ')
 const c=centenas.get(primero)
 if(!c)return null
 if(!resto.length)return c===100?null:c
 const n=bajos.get(resto.join(' '))
 return n?c+n:null
}
// Cardinales escritos hasta 999 999 y cifras enteras representables sin pérdida.
// Nunca se interpreta solo el prefijo de una cadena recibida por esta API.
export function cantidad56(texto){
 if(typeof texto!=='string'||texto.length>160)return null
 const t=sinTilde(normal(texto))
 if(/^\d+$/.test(t))return Number.isSafeInteger(+t)?+t:null
 const partes=t.split(/(?:^| )mil(?: |$)/)
 if(partes.length===1)return hasta999(t)
 if(partes.length!==2)return null
 const [a,b]=partes
 const miles=a?hasta999(a):1,resto=b?hasta999(b):0
 if(!miles||a&&miles===1||b&&!resto)return null
 return miles*1000+resto
}

const invariables=grupo(`lunes martes miércoles jueves viernes crisis análisis síntesis hipótesis tesis dosis
 oasis virus campus atlas tórax clímax fénix dúplex bíceps tríceps cactus paraguas cumpleaños sacapuntas
 abrelatas parabrisas lavaplatos rompecabezas saltamontes limpiaparabrisas portafolios microondas
 ómnibus estatus paréntesis glotis brindis gratis tenis caries
 rascacielos salvavidas cortauñas cascarrabias fórceps`)
// Los cambios de acento no regulares y los plurales preferidos de algunos
// préstamos se almacenan como pares. Para el resto basta con conocer el lema.
const excepciones=new Map(Object.entries({
 carácter:'caracteres',régimen:'regímenes',espécimen:'especímenes',
 joven:'jóvenes',imagen:'imágenes',examen:'exámenes',orden:'órdenes',origen:'orígenes',
 margen:'márgenes',volumen:'volúmenes',resumen:'resúmenes',
 dictamen:'dictámenes',certamen:'certámenes',crimen:'crímenes',abdomen:'abdómenes',
 álbum:'álbumes',menú:'menús',club:'clubes',jersey:'jerséis',champú:'champús'
}))
const finalS=grupo('gris plus vals res dios adiós compás cortés revés autobús')
const tildes=grupo(`espíritu rubí jabalí colibrí bambú ají baúl interés inglés francés japonés río fácil difícil
 útil débil frágil césped cárcel azúcar héroe estación prisión ilusión solución lección oración
 dirección acción colección decisión reunión`)
// En -es caben tanto llave + s como papel + es. Se registran las terminaciones
// de lectura doble y se generan ambas direcciones a partir del mismo lema.
const enE=grupo(`clase base frase fase pase envase dulce enlace roce cruce avance índice cómplice vértice hélice
 especie serie coche noche nube sobre traje viaje puente fuente diente billete paquete padre madre
 nombre leche parque llave calle valle cable mueble doble libre alegre grande verde fuerte suave
 triste amable inteligente enorme presente frente elefante tomate juguete estudiante gente agente
 hombre peine cine carne cisne accidente jefe aire parte borde tigre torre sangre liebre transporte nave sede filete estuche
 tarde chocolate detalle desfile uniforme corte baile sauce`)
const masculinos=grupo(`mapa problema sistema tema programa poema clima planeta idioma sofá día papá fantasma drama esquema
 tranvía lápiz pez papel reloj árbol sol mes pan tren rey color animal hombre padre coche camión
 avión corazón balón jardín juguete chocolate paquete dulce sobre nombre viaje café puente billete
 diente parque tomate elefante jueves lunes martes miércoles viernes paraguas análisis virus
 sacapuntas cumpleaños atlas autobús país pie gas álbum tórax examen móvil cartel pincel ratón león
 botón cajón cajetín calcetín dragón melón limón bombón montón maíz bebé buey as bus azúcar avestruz
 césped uniforme pastel farol taller rubí espíritu carácter compás origen resumen teléfono cuaderno
 cojín sillón pájaro`)
const femeninos=grupo(`mano foto moto radio mamá flor luz mujer miel sal ley voz vez cruz nariz raíz llave noche leche nube
 clase calle tarde madre parte carne gente frente pared red sed paz crisis tesis hipótesis síntesis
 dosis imagen razón canción piel nieve torre sangre fuente base serie ave nuez tos cárcel reunión
 unión región religión opinión rebelión cuestión gestión sede`)
const aTonica=grupo('águila agua hacha alma hambre arma aula hada área ala arpa ágora ancla ansia ave')
const comunes=grupo('artista atleta estudiante periodista cantante agente dentista turista colega testigo joven cometa juez')
function generoDe(w){
 if(comunes.has(w))return null
 if(femeninos.has(w)||aTonica.has(w))return 'f'
 if(masculinos.has(w))return 'm'
 if(/(?:a|ción|sión|dad|tad|tud|ez|umbre|itis)$/.test(w))return 'f'
 if(/(?:o|or|ón|aje|án|ín|és)$/.test(w))return 'm'
 return null
}
const invariante=w=>invariables.has(w)||/(?:itis|sis)$/.test(w)
function pluralDe(w){
 if(invariante(w))return w
 if(excepciones.has(w))return excepciones.get(w)
 if(/[aeiouáéó]$/.test(w))return w+'s'
 if(/[íú]$/.test(w))return w+'es'
 if(/z$/.test(w))return w.slice(0,-1)+'ces'
 if(/[áéíóú][ns]$/.test(w)&&!/[aeo][íú][ns]$/.test(w))return sinTilde(w)+'es'
 if(/[lrndjsy]$/.test(w))return w+'es'
 return w+'s'
}
const indice=new Map()
for(const w of new Set([...invariables,...finalS,...excepciones.keys(),...tildes,...enE,...masculinos,...femeninos,...aTonica,...comunes])){
 const p=pluralDe(w)
 for(const forma of [w,p])indice.set(forma,{lema:w,plural:p,numero:w===p?'ambiguo':forma===w?'singular':'plural'})
}
// En «sedes», la lectura usual del plural es sede, no sed.
for(const w of enE)indice.set(w+'s',{lema:w,plural:w+'s',numero:'plural'})
for(const [k,v] of indice)if(k!==sinTilde(k)&&!indice.has(sinTilde(k)))indice.set(sinTilde(k),v)

// -ones, -anes, -ines... recuperan la tilde de la aguda si tiene varias
// sílabas. No se añade a «pan», «tren» ni «bien».
function singularDe(w){
 if(/ajes$/.test(w))return w.slice(0,-1)
 if(/ces$/.test(w))return w.slice(0,-3)+'z'
 if(/(?:[aeiouáéíóú][lrndj]|[aeiou]y|[íú])es$/.test(w)){
  const raiz=w.slice(0,-2)
  if(/[aeiou]n$/.test(raiz)&&!/[áéíóú]/.test(raiz)&&/(?:[aeiou][^aeiou]+[aeiou]*|[aeo][aeo])n$/.test(raiz))
   return raiz.slice(0,-2)+acentuar(raiz.at(-2))+'n'
  return raiz
 }
 return w.slice(0,-1)
}
function forma(w){
 if(indice.has(w))return indice.get(w)
 if(invariante(w))return {lema:w,plural:w,numero:'ambiguo'}
 if(!w.endsWith('s')||/[áéíóú]s$/.test(w))return {lema:w,plural:pluralDe(w),numero:'singular'}
 const lema=singularDe(w)
 return {lema,plural:w,numero:'plural'}
}

const determinantes=new Map()
for(const fila of ['el la los las','un una unos unas','este esta estos estas','ese esa esos esas',
 'aquel aquella aquellos aquellas','nuestro nuestra nuestros nuestras','vuestro vuestra vuestros vuestras',
 'mi mi mis mis','tu tu tus tus','su su sus sus']){
 const formas=lista(fila)
 formas.forEach((t,i)=>determinantes.set(t,{formas,numero:i<2?'singular':'plural',
  genero:formas[0]===formas[1]?null:i%2?'f':'m'}))
}
const noNombre=grupo(`a al y e o u ni pero porque si que como con sin de del para por entre en desde hacia hasta contra
 tras dónde donde cuándo cuando quién quien qué cuál cual cómo cuánto cuánta cuántos cuántas hay está
 están es son fue eran será tiene tienen tenía tenían tengo da dio quiere quiero veo compró quedan
 queda lleva recibe recibió yo tú él ella nosotros vosotros ellos ellas se eso esto lo le les me te
 nos nada nadie no sí más menos muy ya también solo aquí allí`)
const previos=grupo(`pequeño pequeña gran grande buen bueno buena mal malo mala nuevo nueva viejo vieja
 primer primero primera último última otro otra mismo misma bonito bonita bello bella alto alta
 mayor menor mejor peor largo larga antiguo antigua hermoso hermosa siguiente único única`)
const apocopes=new Map([['gran','grande'],['buen','bueno'],['mal','malo'],['primer','primero']])
const apocopar=new Map([...apocopes].map(([a,b])=>[b,a]))
function generoAdjetivo(t){
 if(/^(?:rosa|naranja|violeta|malva|lila|turquesa)$/.test(t))return null
 return t.endsWith('o')?'m':t.endsWith('a')?'f':null
}
const esNumeral=t=>/^[0-9]+$/.test(t)||bajos.has(sinTilde(t))||centenas.has(t)||/^(?:mil|cien)$/.test(t)
// Estos símbolos tienen número gramatical aunque no añaden una ese.
// La flexión no convierte unidades.
const simbolos=grupo('g kg mg mm cm dm m km ml mL cl cL dl dL l L min h s ms')
const esPalabra=t=>/^[a-záéíóúüñ]{2,44}$/u.test(t)&&!noNombre.has(t)&&!determinantes.has(t)&&!esNumeral(t)
function separarCantidad(xs){
 if(!esNumeral(xs[0]))return null
 for(let i=Math.min(xs.length-1,9);i>0;i--){
  const t=xs.slice(0,i).join(' ')
  const n=cantidad56(t)
  if(n!==null){
   xs.splice(0,i)
   return {n,t}
  }
 }
 return null
}

// Devuelve las dos formas completas y las dos bases sin determinante. «numero»
// describe el núcleo recibido. Si este es invariable, lo resuelve la concordancia.
// Los complementos introducidos por preposición conservan su número propio.
export function sustantivo56(texto,simboloSuelto=false){
 if(typeof texto!=='string'||texto.length>240||/[\n\r]/.test(texto))return null
 const t=normal(texto)
 if(!t||cantidad56(t)!==null)return null
 const xs=t.split(' ')
 const det=determinantes.get(xs[0])
 if(det)xs.shift()
 if(!xs.length)return null
 const cifra=separarCantidad(xs)
 if(cifra&&det?.formas[0]==='un')return null
 const cantidad=cifra?.n??(det?.formas[0]==='un'&&det.numero==='singular'?1:null)
 const j=xs.findIndex(w=>/^(?:de|del|con|sin)$/.test(w))
 const complemento=j<0?[]:xs.splice(j)
 if(complemento.length&&(complemento.length===1||complemento.length>7||
    !esPalabra(complemento.at(-1))||complemento.slice(1).some(w=>!esPalabra(w)&&!determinantes.has(w)&&!esNumeral(w))))return null
 if(xs.length===1&&(cantidad!==null||simboloSuelto===true)){
  const original=texto.normalize('NFC').trim().split(/\s+/u).at(-1-complemento.length)
  if(simbolos.has(original)){
   const lema=original.replace(/l$/,'L')
   const base=[lema,...complemento].join(' ')
   const numero=cantidad===null?(det?.numero??'ambiguo'):cantidad===1?'singular':'plural'
   const correcto=!det||det.numero===numero
   return {singular:det?det.formas[0]+' '+base:base,plural:det?det.formas[2]+' '+base:base,
    baseSingular:base,basePlural:base,numero,lema,genero:null,cantidad,correcto}
  }
 }
 if(!xs.length||xs.length>4||!xs.every(esPalabra))return null
 const partes=xs.map(forma)
 let k=0
 while(k+1<partes.length&&previos.has(partes[k].lema))k++
 const {lema,numero:base}=partes[k]
 const adjetivos=partes.filter((_,i)=>i!==k)
 const genero=generoDe(lema)??det?.genero??adjetivos.map(a=>generoAdjetivo(a.lema)).find(Boolean)??null
 const especial=k===0&&aTonica.has(lema)&&['el','un'].includes(det?.formas[0])
 const pistas=[base,det?.numero,cantidad===null?null:cantidad===1?'singular':'plural',
  ...adjetivos.map(a=>a.numero)].filter(n=>n&&n!=='ambiguo')
 const numero=pistas[0]??'ambiguo'
 const fem=genero==='f'
 let correcto=pistas.every(n=>n===numero)
 if(cifra){
  const cardinal=sinTilde(cifra.t)
  if(/uno$/.test(cardinal)||genero&&(/una$|cientas\b/.test(cardinal)&&!fem||
   /un$/.test(cardinal)&&fem&&!aTonica.has(lema)||/cientos\b/.test(cardinal)&&fem))correcto=false
 }
 // «El agua fría» conserva el femenino en los modificadores y en «las aguas».
 const artSing=det?.formas[Number(fem&&!especial)],artPlur=det?.formas[2+Number(fem)]
 if(det?.genero&&det.genero!==genero&&!(especial&&det.numero==='singular'))correcto=false
 if(especial&&det.numero==='singular'&&det.genero==='f'&&det.formas[0]==='el')correcto=false
 for(const [i,entrada] of partes.entries()){
  if(i===k)continue
  let adj=entrada.lema
  if(i<k)adj=apocopes.get(adj)??adj
  const g=generoAdjetivo(adj)
  if(g&&genero&&g!==genero){
   correcto=false
   adj=adj.slice(0,-1)+(fem?'a':'o')
  }
  const corta=i<k?apocopar.get(adj):null
  partes[i]={lema:corta??adj,plural:pluralDe(adj)}
 }
 const baseSingular=[...partes.map(p=>p.lema),...complemento].join(' ')
 const basePlural=[...partes.map(p=>p.plural),...complemento].join(' ')
 return {singular:det?artSing+' '+baseSingular:baseSingular,plural:det?artPlur+' '+basePlural:basePlural,
  baseSingular,basePlural,numero,lema,genero,cantidad,correcto}
}
