// Anotación de constituyentes, sin pares de preguntas y respuestas.
// s = entidad, v = valor, r = relación literal, o = enlace gramatical.
// p = pertenencia, l = lugar, c = color, m = material, n = nombre.
// Los papeles se mantienen en las preguntas aunque falte un argumento.
import {recursosRelato72 as api} from '../../../codigo37/app/relato72.mjs'

const ajuste={
 personas:['Nela','Aro','Simón','Mica','Inés Paz','Adrián','Érica','Brais Sanz','Ulma','Jon'],
 objetos:['la guitarra','el remolque','la maleta gris','el cuenco pequeño','la puerta del patio','el farol de cobre','mi toalla','el violín','la cajita de plata','la rueda azul','el vaso','la cinta roja','el mural del pasillo','el cuaderno de Álvaro','la consola','el marco','la bicicleta','la silla grande','el mantel de lino','el bosque'],
 nominales:['la guía','el cocinero','la sobrina','el vecino','la editora','el socio','la prima','el fundador','la delegada','el tutor','la jefa','el aprendiz'],
 conceptos:['el emblema','la bandera','el lema','la moneda','el símbolo','el distintivo','la señal','el código','la clave','el apellido'],
 valores:['luna','botón violeta','zafiro','lirio','Sol Alto','estela','alfiler','perla'],
 lugares:['el ático','la sala de lectura','el lago','la cocina','la torre','Villaluz','la plaza del mercado','un cajón'],
 ubicaciones:['en','se encuentra en','se halla en','está en','está situada en','está ubicado en'],
 colores:['rojo','azul','amarilla','morada','verde','rosa','blanco','gris','negro'],
 sustancias:['madera','latón','yeso','cera','cobre','mármol','lino'],
 acciones:['pinta','repara','diseña','usa','vende','limpia','estudia','observa','protege','cuida','administra','dibuja','prepara','vigila','recoge','construye','visita','restaura','prefiere','atesora','conserva','desea','necesita','elige','comparte','busca','enarbola','colecciona','custodia','transporta'],
 vinculos:['admira','conoce','saluda','acompaña','ayuda','apoya','representa','defiende','visita','invita','asesora','inspira']
}
const desarrollo={
 personas:['Ernesto','Beatriz','Jule','Fidel','Polo Gil','Lila','Orson'],
 objetos:['la antena','el mapa celeste','el teatro del puerto','mi máquina','la nave de Celi','el lienzo','la llave dorada','la casa de campo'],
 nominales:['la consejera','el entrenador','la médica','el secretario'],
 conceptos:['la insignia','el uniforme','la matrícula','el estandarte'],
 valores:['calavera','estrella negra','ramo','Piedra Fina'],
 lugares:['la arboleda','el altillo','San Lorca','la cueva'],
 ubicaciones:ajuste.ubicaciones,
 colores:['carmesí','naranja','violeta'],
 sustancias:['bronce','acero','papel'],
 acciones:['dirige','encuaderna','borda','examina','arregla','esculpe','dona','coordina','revisa','alquila'],
 vinculos:['interroga','persigue','felicita','emplea']
}
function plantillas(a,i){
 let semilla=Math.imul(i+9131,2654435761)
 const elegir=lista=>{
  semilla=(Math.imul(1664525,semilla)+1013904223)>>>0
  return lista[Math.floor((semilla>>>0)/4294967296*lista.length)]
 }
 const P=elegir(a.personas),T=elegir(a.personas.filter(t=>t!==P)),X=elegir(a.objetos),R=elegir(a.nominales)
 const A=elegir(a.acciones),B=elegir(a.vinculos),Y=elegir(a.lugares),F=elegir(a.conceptos)
 const C=elegir(a.colores),M=elegir(a.sustancias),Z=elegir(a.valores)
 const D=elegir(['dueña','propietario','titular','propietaria','dueño'])
 const L=elegir(a.ubicaciones.slice(1))
 const O=X.startsWith('el ')?'del '+X.slice(3):'de '+X
 const J=elegir(['habla','colabora','trabaja','viaja','juega'])
 return [
  's:'+X+' p:pertenece o:a v:'+P,
  's:'+X+' p:es o:de v:'+P,
  's:'+X+' o:es p:propiedad o:de v:'+P,
  's:'+X+' o:le p:pertenece o:a v:'+P,
  'v:'+P+' p:posee s:'+X,
  'v:'+P+' o:es p:'+D+' s:'+O,
  'v:'+P+' o:es la p:dueña s:'+O,
  'o:el p:'+D+' s:'+O+' o:es v:'+P,
  'o:a v:'+P+' o:le p:pertenece s:'+X,
  '?o:a quién p:pertenece s:'+X,
  '?o:a quién le p:pertenece s:'+X,
  '?o:de quién p:es s:'+X,
  '?o:quién p:posee s:'+X,
  '?o:quién es el p:'+D+' s:'+O,
  '?o:quién es p:'+D+' s:'+O,
  '?o:qué p:posee v:'+P,
  '?o:qué objeto p:pertenece o:a v:'+P,
  '?o:qué le p:pertenece o:a v:'+P,
  '?o:qué p:es o:de v:'+P,
  '?o:de quién p:es s:'+X+' de '+T,
  's:'+X+' de '+T+' p:es o:de v:'+P,
  's:'+X+' de '+T+' c:es v:'+C,
  's:'+X+' de '+T+' m:es o:de v:'+M,
  's:'+X+' de '+T+' p:pertenece o:a v:'+P,
  's:'+P+' r:'+A+' v:'+X,
  's:'+P+' r:'+A+' v:'+Z,
  's:'+P+' r:tiene v:'+X,
  '?o:quién r:tiene v:'+X,
  '?o:qué r:tiene s:'+P,
  's:'+X+' p:pertenece o:a v:la familia de '+P,
  's:'+X+' o:es p:propiedad o:de v:la cooperativa',
  's:'+X+' p:es o:de v:'+T,
  'v:'+T+' o:es el p:dueño s:'+O,
  's:'+X+' l:está o:en v:'+Y,
  's:'+P+' r:'+B+' o:a v:'+T,
  's:'+P+' r:'+J+' o:con v:'+T,
  '?o:quién r:'+A+' v:'+X,
  '?o:qué r:'+A+' s:'+P,
  '?o:qué objeto r:'+A+' s:'+P,
  '?o:a quién r:'+B+' s:'+P,
  '?o:quién r:'+B+' o:a v:'+T,
  '?o:con quién r:'+J+' s:'+P,
  '?o:quién r:'+J+' o:con v:'+T,
  'r:'+R+' o:de s:'+T+' o:es v:'+P,
  'r:'+R+' o:de s:'+T+' o:se llama v:'+P,
  'v:'+P+' o:es r:'+R+' o:de s:'+T,
  'v:'+P+' o:es r:'+R.split(' ')[1]+' o:de s:'+T,
  '?o:quién es r:'+R+' o:de s:'+T,
  '?o:quién es r:'+R.split(' ')[1]+' o:de s:'+T,
  '?o:cómo se llama r:'+R+' o:de s:'+T,
  '?o:de quién es r:'+R.split(' ')[1]+' v:'+P,
  'r:'+F+' o:de s:'+P+' o:es v:'+Z,
  'r:'+F+' s:'+O+' o:es v:'+Z,
  'r:'+F+' s:'+O+' o:es v:'+P,
  'r:'+R+' s:'+O+' o:se llama v:'+P,
  'r:'+R+' s:'+O+' o:es v:'+P,
  'v:'+P+' o:es r:'+R+' s:'+O,
  '?o:quién es r:'+R+' s:'+O,
  '?o:cuál es r:'+F+' o:de s:'+P,
  '?o:cuál es r:'+F+' s:'+O,
  '?o:qué r:'+F.split(' ')[1]+' o:tiene s:'+P,
  's:'+X+' l:'+L+' v:'+Y,
  's:'+X+' l:está o:en v:'+Y,
  '?l:dónde o:está s:'+X,
  '?l:dónde o:se halla s:'+X,
  '?l:dónde o:se encuentra s:'+X,
  's:'+X+' c:es v:'+C,
  's:'+X+' o:es de c:color v:'+C,
  'o:el c:color s:'+O+' o:es v:'+C,
  '?o:de qué c:color o:es s:'+X,
  '?o:qué c:color o:tiene s:'+X,
  '?o:cuál es el c:color s:'+O,
  's:'+X+' m:es o:de v:'+M,
  's:'+X+' o:está m:hecha o:de v:'+M,
  's:'+X+' o:está m:fabricado o:de v:'+M,
  '?o:de qué m:material o:es s:'+X,
  '?o:de qué m:material o:está hecho s:'+X,
  's:'+X+' o:se n:llama v:'+P,
  'o:el n:nombre s:'+O+' o:es v:'+P,
  '?o:cómo se n:llama s:'+X,
  '?o:cuál es el n:nombre s:'+O,
 ]
}
function anotacion(frase){
 const pregunta=frase.startsWith('?')
 const xs=[],ys=[]
 for(const trozo of frase.slice(+pregunta).split(/ (?=[a-z]:)/u)){
  let y=trozo[0]
  const grupo=api.leer(trozo.slice(2))
  for(const [i,t] of grupo.entries()){
   let etiqueta=y
   if(i===0&&['del','de'].includes(t.k))etiqueta='o'
   if(y==='r'&&['el','la'].includes(t.k))etiqueta='o'
   if(y==='l'&&['se','en','situada','ubicado'].includes(t.k))etiqueta='o'
   xs.push(t)
   ys.push(etiqueta)
  }
 }
 return {xs,ys,pregunta}
}
export function corpus(tipo){
 const entrenar=tipo==='ajuste',a=entrenar?ajuste:desarrollo
 const conjunto=new Map()
 for(let i=0;i<(entrenar?340:48);i++)for(const frase of plantillas(a,i)){
  const f=anotacion(frase)
  const id=Number(f.pregunta)+' '+f.xs.map(t=>t.t).join(' ')
  conjunto.set(id,f)
 }
 return [...conjunto.values()]
}
