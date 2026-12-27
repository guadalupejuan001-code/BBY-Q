// El catálogo es de solo lectura. El único contexto conversacional entra y sale como datos.
import {readFileSync} from 'node:fs';
import {gunzipSync} from 'node:zlib';
import {obtener38} from './entrenamiento38.mjs';
import {entrada29,computar29,forma29,atributos29} from './formula29.mjs';

const leer = nombre => readFileSync(new URL('datos/'+nombre,import.meta.url),'utf8');
const banco = JSON.parse(leer('entrenamiento38.json'));
const normal = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[−–]/g,'-')
 .replace(/[¡!¿?«»]/g,' ').replace(/\s+/g,' ').trim();
const nombres = [...atributos29];
for(const [i,n] of Object.entries({
 6:'cantidad de valores distintos',7:'cantidad de pares',8:'cantidad de positivos',9:'cantidad de negativos',
 12:'suma de cuadrados',16:'suma ponderada por posición desde 1',21:'suma de productos adyacentes',
 22:'repeticiones adicionales',23:'cantidad de ceros'
})) nombres[i] = n;

// Solo se identifica una expresión por su estructura. No se compara por resultados en la lista dada.
// Las sumas conservan el signo de cada término. Los argumentos de max, min y producto conmutan.
function clave(a){
 const [op,b,c] = a;
 if(op==='f')return 'f'+b;
 if(op==='+'||op==='-'){
  const terminos=[];
  function incluir(t,signo){
   if(t[0]==='+'||t[0]==='-'){
    incluir(t[1],signo); incluir(t[2],t[0]==='-'?-signo:signo);
   }else terminos.push((signo===1?'+':'-')+clave(t));
  }
  incluir(a,1);
  return terminos.sort().join('');
 }
 if(['min','max','dist','*'].includes(op))return op+'('+[clave(b),clave(c)].sort().join(',')+')';
 return JSON.stringify(a)
}
function simple(a){
 if(a[0]==='f')return true;
 if(!['+','-','*','max','min','dist'].includes(a[0])||a[2][0]!=='f')return false;
 return a[1][0]==='f'||(['+','-'].includes(a[0])&&['+','-','*','max','min','dist'].includes(a[1][0])
   &&a[1][1][0]==='f'&&a[1][2][0]==='f')
}
// Índice pequeño, compartido y calculado solo si se consulta por descripción. No se carga todo el banco en RAM.
let indice;
function buscar(a){
 if(!indice){
  const mapa = new Map();
  for(const pagina of leer('banco38.b64').trimEnd().split('\n')){
   const filas=JSON.parse(gunzipSync(Buffer.from(pagina,'base64'),{maxOutputLength:4194304}));
   for(const [id,regla] of filas){
    if(!simple(regla))continue;
    const k=clave(regla);
    // null significa que hay más de un identificador con la misma descripción.
    mapa.set(k,mapa.has(k)?null:id)
   }
  }
  indice=mapa
 }
 return indice.get(clave(a))
}

// Segundo cálculo independiente. Usa enteros exactos, sin llamar a los rasgos ni a las operaciones de formula29.
const absoluto = n => n<0n ? -n:n;
const suma = a => a.reduce((s,n)=>s+n,0n);
function comprobar(a,lista){
 const v=lista.map(BigInt),n=v.length,z=[...v].sort((a,b)=>a<b?-1:a>b?1:0);
 const min=z[0]??0n,max=z.at(-1)??0n,distintos=[...new Set(v)];
 const cuenta=pred=>BigInt(v.filter(pred).length);
 const delta=v.slice(1).map((u,i)=>u-v[i]);
 const cantidad=pred=>BigInt(delta.filter(pred).length);
 const frecuencia=u=>cuenta(t=>t===u);
 const moda=distintos.reduce((mejor,u)=>frecuencia(u)>frecuencia(mejor)?u:mejor,v[0]??0n);
 let racha=0n,actual=0n;
 for(let i=0;i<n;i++){
  actual=v[i]===v[i-1]?actual+1n:1n;
  if(actual>racha)racha=actual
 }
 const rasgos=[
  v[0]??0n,v.at(-1)??0n,BigInt(n),min,max,suma(v),BigInt(distintos.length),
  cuenta(u=>u%2n===0n),cuenta(u=>u>0n),cuenta(u=>u<0n),moda,z[Math.floor((n-1)/2)]??0n,
  suma(v.map(u=>u**2n)),suma(delta.map(absoluto)),cantidad(u=>u!==0n),racha,
  suma(v.map((u,i)=>u*BigInt(i+1))),max-min,cantidad(u=>u>0n),cantidad(u=>u<0n),
  suma(v.map((u,i)=>i%2?-u:u)),suma(v.slice(1).map((u,i)=>u*v[i])),
  BigInt(n-distintos.length),cuenta(u=>u===0n)
 ];
 const detalle=new Map();
 function evaluar([op,b,c,d]){
  if(op==='f'){detalle.set(nombres[b],rasgos[b]);return rasgos[b]}
  if(op==='serie')return suma(v.map((u,i)=>u*BigInt(b)**BigInt(n-i-1)));
  const x=evaluar(b);
  if(op==='afin')return x*BigInt(c)+BigInt(d);
  if(op==='abs')return absoluto(x);
  if(op==='cuad')return x**2n;
  const y=evaluar(c);
  switch(op){
   case '+':return x+y;
   case '-':return x-y;
   case '*':return x*y;
   case 'dist':return absoluto(x-y);
   case 'min':return x<y?x:y;
   case 'max':return x>y?x:y;
   default:throw Error('Operación sin segunda comprobación.')
  }
 }
 const valor=evaluar(a);
 return {valor,pasos:[...detalle].map(([k,v])=>k+' = '+v).join(', ')}
}

// Frases completas antes de términos sueltos. No se infiere el operador por el mero parecido de palabras.
const frases=[
 [/\b(?:suma (?:de )?(?:todos )?(?:los )?|sumatoria (?:de )?(?:los )?)?productos (?:de |entre )?(?:los )?(?:(?:pares de )?(?:valores|numeros|elementos) )?(?:vecinos|adyacentes|consecutivos|contiguos)\b/g,21],
 [/\b(?:suma (?:de )?(?:los )?)?(?:cuadrados(?: de (?:cada (?:dato|numero|valor|elemento)|(?:todos )?(?:los )?(?:numeros|valores|elementos)))?|(?:los )?(?:numeros|valores|elementos) al cuadrado)\b/g,12],
 [/\b(?:suma (?:ponderada |pesada )?(?:por (?:su |la )?)?(?:posicion(?:es)?|indice(?:s)?|orden)|(?:suma )?posicional|(?:suma )?ponderada por (?:la |su )?posicion)(?: (?:desde|empezando (?:en|por)) (?:1|uno))?\b/g,16],
 [/\b(?:numero|valor|elemento) maximo\b/g,4],
 [/\b(?:numero|valor|elemento) minimo\b/g,3],
 [/\b(?:numero|valor|elemento) mas (?:grande|alto)\b/g,4],
 [/\b(?:numero|valor|elemento) mas (?:chico|pequeno|bajo)\b/g,3],
 [/\b(?:cantidad|numero|total|conteo) de (?:los )?(?:elementos|numeros|valores|datos)\b(?! (?:positivos|negativos|pares|distintos|unicos|repetidos))/g,2],
 [/\b(?:primer(?:o)?|ultimo) (?:numero|valor|elemento)\b/g,s=>s.startsWith('primer')?0:1],
 [/\b(?:la )?suma (?:de )?(?:todos )?(?:los )?(?:numeros|valores|elementos|datos|la lista)\b(?! (?:positivos|negativos|pares|distintos|repetidos))/g,5],
 [/\b(?:un punto|uno|1) por cada (?:(?:numero|valor|elemento) )?par\b/g,7],
 [/\b(?:numeros? |elementos? |valores? )?(?:distintos|diferentes|unicos)\b/g,6],
 [/\b(?:mediana inferior)\b/g,11],
 [/\b(?:mayor|maximo)(?: (?:valor|numero|elemento))?\b/g,4],
 [/\b(?:menor|minimo)(?: (?:valor|numero|elemento))?\b/g,3],
 [/\b(?:largo|tamano)\b/g,2],
 [/\b(?:suma alterna|suma alternada)\b/g,20],
 [/\b(?:total|sumatoria)\b/g,5]
];
const tokens = new Map(atributos29.map((v,i)=>[normal(v),i]));
const terminos = new RegExp('\\b(?:'+[...tokens.keys()].filter(t=>t!=='suma').join('|')+')\\b','g');
const idRE=/\br[a-z0-9]{6}\b/g;
function identificadores(n){
 const ids=[];
 for(const m of n.matchAll(idRE)){
  // Evita que palabras de siete letras como "resumen" parezcan identificadores.
  const prefijo=n.slice(0,m.index),sufijo=n.slice(m.index+7);
  if(/\d/.test(m[0])||/\b(?:id|identificador|regla|formula|aplica|usa)\s+$/.test(prefijo)||
    !prefijo&&/^\s*\[/.test(sufijo))ids.push(m[0]);
  if(ids.length>1&&ids.at(-1)!==ids[0])break
 }
 return [...new Set(ids)]
}
const fichasRecientes=new Map();
function ficha(id){
 if(fichasRecientes.has(id))return fichasRecientes.get(id);
 const t=obtener38(id);
 if(t){
  if(fichasRecientes.size===24)fichasRecientes.delete(fichasRecientes.keys().next().value);
  fichasRecientes.set(id,t)
 }
 return t
}
const mandatos=/\b(?:aplica(?:la|lo|me)?|usa(?:la|lo)?|prueba(?:la|lo)?|evalua(?:la|lo)?|calcula(?:la|lo|me)?|busca(?:me)?|encuentra|dame|repite|repitelo|aplicar|usar|apliques|probar|haz(?:lo)?|obten|devuelve|dime|ejecuta|muestra(?:me)?|predice|necesito|quiero|puedes|quisiera|podrias|recalcula|procesa|devuelveme|ayudame|seria|da|daria|sale|saldria|cuanto|cuanta|cuantos|que|cual|es|hace|consiste|funciona|explica(?:me)?|describe|tengo|tienes|sabes|utiliza|utilizala|utilizar|ocupala|mira|aplico|usarias|encuentras)\b/g;
const marco=/\b(?:franky|bro|xd|pz|oye|porfa|por favor|una?|del|al|el|la|los|las|mi|mis|te|me|tu|tus|su|sus|le|les|esa|ese|esta|este|para|con|en|sobre|de|a|aqui|ahora|luego|despues|tambien|entonces|finalmente|regla|formula|operacion|catalogo|banco|aprendida|aprendiste|lista|arreglo|vector|datos|numeros|valores|enteros|resultado|calculo|entrada|ejemplo|usando|aplicando|segun|numerica|vale|favor|nueva|nuevos|anterior|misma|mismo|otra vez|solo|bien|correccion|corrijo|corrige|rectifico|corrigiendo|era|son|eran|perdon|quise decir|me equivoque|en realidad|correcta|tenia|mal|mejor)\b/g;

// Solo con un identificador y una lista ya validados. Si queda una operación, una condición,
// otro número o texto sin interpretar, se exige la lectura estructural completa de la descripción.
function consultaDirecta(frase){
 if(/\bnumero de (?:los )?(?:elementos|numeros|datos|valores|enteros)\b/.test(frase))return false;
 const residual=frase
  .replace(/\b(?:vamos a ver|a ver|veamos|vuelvo a|volvemos a|vuelve a|voy a|vamos a|intenta(?:r)? de nuevo|otra vez|de nuevo|una vez mas|esta vez|a continuacion|por favor|porfa|si puedes|si es posible|en este caso)\b/g,' ')
  .replace(/\b(?:calculando|calcular|evaluar|evaluando|aplicando|introducir|probar|pruebo|reintenta|repito|intento|utilizando|emplea|emplear|empleando|ejecutar|halla|hallar|saca|sacar|busco|indicame|cuentame|daria|arroja|arrojaria|ofrece|obtuviste|obtienes|obtenemos|obtendria|produce|produciria|sacas|entrega|devuelve|resulta|queda|quedaria|da|das|sale|sales)\b/g,' ')
  .replace(/\b(?:valor|numero|salida|respuesta|prediccion|cifra|resultado|dato|entrada|secuencia|serie|coleccion|conjunto|arreglo|vector|elementos|muestra|estos|estas|esta|este|esos|esas|siguiente|siguientes|numericos?|exactos?|final|dada|dado)\b/g,' ')
  .replace(mandatos,' ').replace(marco,' ')
  .replace(/[\s,.;:]+/g,'');
 return residual===''
}

function interpretar(frase){
 if(!frase)return {vacia:true};
 if(/\b(?:sumar? (?:de )?(?:los )?(?:(?:numeros|valores|elementos) )?(?:pares|positivos|negativos|ceros)|cuadrados de (?:los )?(?:(?:numeros|valores|elementos) )?(?:pares|positivos|negativos)|cuadrado de la suma)\b/.test(frase))return {ambigua:true};
 // Las introducciones conversacionales no modifican la operación. Se conservan las negaciones y condiciones.
 let s=frase.replace(/^(?:(?:franky|bro|oye|pz|pues|porfa)[, ]+)*(?:vamos a ver|a ver|veamos)\b(?: si puedes)?[, ]*/,'')
  .replace(/\b(?:que|cuanto|cual) (?:resultado )?(?:te )?(?:obtienes|obtenemos|arroja|devuelve|sale|da)\b/g,' ')
  .replace(/\b(?:con la regla que|de tu (?:banco|catalogo) de (?:formulas|reglas)|de las (?:reglas|formulas) que aprendiste|del entrenamiento|si la lista (?:fuera|es)|para la siguiente lista)\b/g,' ')
  .replace(/\b(?:por favor|por ultimo|al final|primero calcula|primero toma|toma|tomando|a continuacion|a eso|para terminar|de nuevo|esta vez|en cambio|vuelve a)\b/g,' ')
  .replace(/\b(?:ahora si|mejor usa|no,? (?:era|eran|quise decir|me referia a)|la lista (?:de )?verdad|era esta|me referia a)\b/g,' ')
  .replace(/\b(?:el )?(?:mayor|maximo|max) (?:valor )?(?:de|entre)\b(?=.*\b(?:y|o)\b)/g,' MAX ')
  .replace(/\b(?:el )?(?:menor|minimo|min) (?:valor )?(?:de|entre)\b(?=.*\b(?:y|o)\b)/g,' MIN ')
  .replace(/\b(?:distancia|diferencia absoluta) entre\b/g,' DIST ')
  .replace(/\bproducto (?:de|entre)\b/g,' PROD ')
  .replace(/\b(?:eleva|elevar) (?:cada (?:valor|elemento|numero)|(?:todos )?(?:los )?(?:valores|numeros|elementos)) al cuadrado[, ]+(?:y )?suma (?:todo|los resultados|los cuadrados)\b/g,' #12 ')
  .replace(/\b(?:cantidad|numero|conteo|cuenta|recuento|total) de (?:los )?(?:(?:numeros|valores|elementos) )?(?=pares|positivos|negativos|ceros|distintos|diferentes|unicos|repetidos)/g,' ')
  .replace(/\bcuantos (?:de (?:ellos|los numeros) )?(?:(?:numeros|valores|elementos) )?(?:son )?(pares|positivos|negativos|ceros|distintos)(?: hay)?\b/g,' $1 ')
  .replace(/\b(?:cuenta|contar) (?:los )?(?:(?:numeros|valores) )?(pares|positivos|negativos|ceros)\b/g,' $1 ')
  .replace(/\b(?:y )?(?:sumale|sumarle|suma(?:r|ndo)?|agrega(?:le|r|ndo)?|anade(?:le|r)?|anadir|adiciona) (?:el |la |los )?(?=cuadrados)/g,' + ')
  .replace(/\b(?:suma (?:de )?(?:los )?cuadrados|suma de los numeros al cuadrado)\b/g,' #12 ');
 for(const [re,codigo] of frases)s=s.replace(re,t=>' #'+(typeof codigo==='function'?codigo(t):codigo)+' ');
 s=s.replace(terminos,t=>' #'+tokens.get(t)+' ');
 // «Con» liga dos atributos únicamente dentro de una suma expresada como combinación.
 // De lo contrario puede introducir la lista, o una combinación cuyo operador no se ha indicado.
 const unir=/\b(?:combina|junta)(?:r|ndo)?\b/;
 if(unir.test(s)){
  if(!/\bsuma(?:r|ndo)?\b/.test(frase)||/\b(?:menos|resta\w*|multiplica\w*|divide\w*|por|o)\b|[-*×/]/.test(s))
   return {ambigua:true};
  s=s.replace(unir,' ').replace(/(#\d{1,2})\s+con\s+(?:(?:el|la|los|las)\s+)?(?=#\d)/g,'$1 + ');
  if((s.match(/#\d+/g)??[]).length<2)return {ambigua:true}
 }
 s=s.replace(/\b(?:la suma|suma total)\b/g,' #5 ')
  .replace(/\b(?:menos|resta(?:le|r|ndo)?|restarle|quita(?:le|r)?|descuenta(?:le)?|sustrae(?:le)?|restandole)\b/g,' - ')
  .replace(/\b(?:mas|suma(?:le|r|ndo)?|sumarle|agrega(?:le|r|ndo)?|anade(?:le|r)?|anadir|adiciona|sumandole)\b/g,' + ')
  .replace(/\b(?:multiplicado por|multiplica por|por)\b/g,' * ').replace(/[×·]/g,' * ')
  .replace(mandatos,' ').replace(marco,' ')
  .replace(/\b(?:y|e)\b|,/g,' & ').replace(/[.:;]/g,' ').replace(/\s+/g,' ').trim()
  .replace(/(?:& )+([+*-])/g,'$1').replace(/(?:& )+/g,'& ').replace(/^(?:[&+] )+/,'').replace(/(?:^| )&$/,'').trim();
 if(!s)return {vacia:true};
 if(s==='+'&&/\bsuma\b/.test(frase))return {a:['f',5]};
 if(!s.includes('#'))return {desconocida:true};
 const partes=s.split(' ');
 if(partes.length>6)return {ambigua:true};
 const rasgo=()=>{
  const cod=partes.shift();
  return /^#\d{1,2}$/.test(cod)?['f',Number(cod.slice(1))]:null
 };
 let a;
 const bin={MAX:'max',MIN:'min',DIST:'dist',PROD:'*'};
 if(Object.hasOwn(bin,partes[0])){
  const op=bin[partes.shift()],x=rasgo(),sep=partes.shift(),y=rasgo();
  if(!x||!y||!['&','o'].includes(sep))return {ambigua:true};
  a=[op,x,y]
 }else a=rasgo();
 if(!a)return {ambigua:true};
 let ultimo='+';
 while(partes.length){
  const sep=partes.shift(),b=rasgo();
  if(!b||!['+','-','&','*'].includes(sep))return {ambigua:true};
  const op=sep==='&'?ultimo:sep;
  if(op==='*'&&a[0]!=='f')return {ambigua:true};
  if(op==='+'&&sep==='&'&&!/\b(?:suma\w*|agrega\w*|anad\w*|mas|total)\b|\+/.test(frase))return {ambigua:true};
  a=[op,a,b];ultimo=op
 }
 return {a}
}

const salida = (estado,respuesta,prueba,datos={})=>({estado,respuesta,prueba,datos:{tipo:'catalogo',...datos}});
function informacion(){
 const n=v=>v.toLocaleString('es-MX');
 return salida('verificada','El banco contiene '+n(banco.reglas)+' fórmulas numéricas. '+n(banco.transferidas)+' se obtuvieron por transferencia. '+
  'La selección habitual usa '+banco.practicas.length+' fórmulas. Puedo aplicar una por su identificador o por una operación precisa.',
  'Registro de entrenamiento de FRANKY 38. Las fórmulas del banco se distinguen por sus predicciones en las pruebas del laboratorio.')
}
function extraer(s){
 const grupos=s.match(/\[[^\[\]]*\]/g)??[];
 if(grupos.length>1)return {error:'Hay varias listas. Dime cuál debo usar.'};
 if(/[\[\]]/.test(s.replace(grupos[0]??'','')))return {error:'Necesito una lista completa entre corchetes.'};
 let texto=grupos[0],resto=texto?s.replace(texto,' '):s;
 if(!texto){
  const coincidencia=s.match(/(?:\b(?:con|para|en|lista|datos|valores|son|eran|sea|es)\s*:?\s*|^)(-?\d{1,4}(?:(?:\s*,\s*|\s+y\s+)-?\d{1,4})+)\s*[?.!]*$/);
  if(!coincidencia)return {resto};
  texto='['+coincidencia[1].replace(/\s+y\s+/g,',')+']';
  resto=s.slice(0,coincidencia.index)
 }
 try{
  if(!/^\[\s*(?:-?\d+\s*(?:,\s*-?\d+\s*)*)?\]$/.test(texto))throw Error();
  const lista=entrada29(JSON.parse(texto));
  return {lista,resto:resto.replace(/\s+/g,' ').trim()}
 }catch{return {error:'Necesito una lista de hasta 64 enteros entre −512 y 512, por ejemplo [4,1,3].'}}
}
const referencia=/\b(?:esa|ese|anterior|misma|mismo|usala|usalo|aplicala|aplicalo|hazlo|repitelo|repite|pruebala|pruebalo|calculalo|recalcula|vuelve a|corrijo|corrige|correccion|me equivoque|mejor|era|eran|ahora|rectifico|perdon|en realidad|quise decir)\b/;
const catalogo=/\b(?:catalogo(?! de (?:productos|ropa|libros|musica)\b)|banco (?:de (?:reglas|formulas)|numerico)|(?:reglas?|formulas?) (?:que aprendiste|del entrenamiento|entrenadas?|aprendidas?))\b/;
const operacion=/\b(?:formula|regla|cuadrados|ponderada|posicional|adyacentes|productos|pares|positivos|negativos|maximo|minimo|distintos|ceros|suma|cuenta|calcula|aplica|prueba|evalua|usa|mayor|menor|longitud|amplitud|repetidos|alternada|resta|primero|ultimo)\b/;
const pideInfo=/\b(?:que (?:hace|es|significa|calcula)|como funciona|explica(?:me)?|muestra(?:me)?|describe(?:me)?|cual es|busca(?:me)?|encuentra|en que consiste)\b/;
const pideId=/\b(?:(?:que|cual|dime|dame|muestrame|busca|identifica|quiero) (?:es )?(?:el )?(?:identificador|id)|como se (?:llama|identifica) (?:la |esa )?(?:formula|regla))\b/;
const sinEvaluar=/\bsin (?:calcular|evaluar|resolver|ejecutar|aplicar)(?:la|lo)?\b/;
const aclaracion=/\bsi no (?:existe|esta|la tienes|la encuentras|lo encuentras)\b[ ,]*(?:dimelo|avisame|dilo|indicame|dime|aclaralo|dime que no)?\b/g;
function desconocida(id,datos){
 return salida('faltan','No encontré '+id+' en el catálogo. ¿Puedes revisar el identificador?','El banco no contiene esa regla.',datos)
}
const conflictiva=/\b(?:no (?:quiero|uses|apliques|sumes|calcules|eval[uú]es|hagas|es)|en vez de|excepto|sin (?:los|el|la|usar|sumar|contar)|en lugar de|ignora|quita el ultimo|cambia el|si fuera|si cambio|antes de|despues de|primero cambia|antes era)\b/;

export function consultar39(texto,previa=null){
 if(typeof texto!=='string'||texto.length>16000||/^\s*\//.test(texto))return null;
 const n=normal(texto);
 const anterior=previa?.datos??previa;
 const previaValida=anterior?.tipo==='catalogo';
 const ids=identificadores(n);
 const conLista=/[\[\]]/.test(n)||/-?\d+(?:\s*,\s*|\s+y\s+)-?\d+/.test(n);
 const deBanco=catalogo.test(n)||/\bcuantas (?:formulas|reglas) (?:aprendiste|tienes|entrenaste)\b/.test(n);
 const retoma=previaValida&&(referencia.test(n)||/^(?:y |con |para |en |(?:prueba|evalua|calcula|hazlo|aplica|usa|repite)(?: (?:con|en|para|a))? \[|\[|la lista|la de |esa |la otra)/.test(n)||conLista&&!anterior.lista);
 const descripcionClara=/\b(?:suma (?:de )?(?:los )?cuadrados|suma posicional|suma ponderada por|productos adyacentes)\b/.test(n);
 const identifica=pideId.test(n)&&operacion.test(n);
 const apunta=ids.length||deBanco||retoma||descripcionClara||identifica||conLista&&/\b(?:usala|usalo|aplicala|aplicalo|pruebala|pruebalo|hazlo|calculalo)\b/.test(n)||conLista&&operacion.test(n)||/\b(?:aplica|busca|usa|evalua|conoces|aprendiste)\b.*\b(?:regla|formula)\b/.test(n);
 if(!ids.length&&!conLista&&/\b(?:habilidades?|especialidades?|genesis|programas?|registros?)\b/.test(n))return null;
 if(!apunta||!ids.length&&!deBanco&&/\b(?:programa|escribe|codigo|python|javascript|funcion|ordena|filtra|convierte|tabla|grafic[oa]|traduce|recuerda)\b/.test(n))return null;
 if(!ids.length&&!conLista&&deBanco&&!identifica&&/\b(?:cuant[oa]s?|tamano|numero de|tienes|contiene|hay|aprendiste|informacion|que sabes|hablame|muestra(?:me)?|resumen)\b/.test(n)&&!(/\b(?:aplica|calcula|evalua|busca|cuadrados|pares|maximo|minimo|posicional)\b/.test(n)))return informacion();
 if(ids.length>1||conflictiva.test(n)||/#\d/.test(n))
  return salida('conflicto','Necesito una sola regla y la lista final. ¿Cuáles uso?','La petición contiene alternativas o cambios que no puedo resolver con seguridad.');
 const idExplicito=ids[0];
 const entrada=extraer(n);
 if(/\[[^\]]*[¿?¡!«»]/.test(texto))entrada.error='Necesito una lista que solo contenga enteros.';
 if(entrada.error)return salida('faltan',entrada.error,'No pude validar la entrada.',idExplicito?{id:idExplicito}:{});
 let {lista,resto}=entrada;
 const datos=lista?{lista}:{};
 // El identificador explícito manda. Una petición de aviso no puede convertir una ficha ausente en otra regla.
 if(idExplicito&&!ficha(idExplicito))return desconocida(idExplicito,datos);
 const descripcion=(idExplicito?resto.replace(idExplicito,' '):resto)
  .replace(aclaracion,' ').replace(sinEvaluar,' ').replace(pideId,' ')
  .replace(/\b(?:(?:el )?id(?:entificador)?|dimelo|explicamela|describela|tiene|lleva|corresponde a)\b/g,' ')
  .replace(/\s+/g,' ').trim();
 const lectura=idExplicito&&lista&&consultaDirecta(descripcion)?{vacia:true}:interpretar(descripcion);
 if(lectura.ambigua||lectura.desconocida){
  const reconocida=lectura.ambigua||idExplicito||deBanco||/\b(?:regla|formula)\b/.test(n);
  if(!reconocida&&(!retoma||!conLista))return null;
  return salida(lectura.ambigua?'conflicto':'faltan','Necesito precisar la operación. Puedes indicar el identificador o explicar qué se suma, resta o multiplica.',
   'No hay una interpretación única de todos los términos.',datos)
 }
 let id=idExplicito;
 if(lectura.a&&!id){
  id=buscar(lectura.a);
  if(!id)return salida(id===null?'conflicto':'faltan',id===null?'Varias reglas tienen esa descripción. Dime el identificador.':'No encontré esa operación exacta. ¿Qué identificador quieres usar?',
   'Comparé la estructura de la operación con el catálogo.',datos)
 }
 if(!id&&retoma&&typeof anterior.id==='string')id=anterior.id;
 if(!id)return salida('faltan','¿Qué regla aplico? Puedo usar un identificador o una operación concreta.','No se ha elegido una fórmula.',datos);
 const t=ficha(id);
 if(!t)return desconocida(id,datos);
 if(lectura.a&&clave(lectura.a)!==clave(t.a))return salida('conflicto','La regla '+id+' y la operación descrita son diferentes. ¿Cuál quieres usar?',id+' corresponde a '+forma29(t.a)+'.',datos);
 datos.id=id;
 const explicacion=id+' · '+forma29(t.a).replace(terminos,v=>nombres[tokens.get(normal(v))]??v);
 if(sinEvaluar.test(n)||identifica||!lista&&pideInfo.test(n)&&!(/\b(?:aplica|evalua)\b/.test(n)))return salida('verificada',explicacion+'.','Identificador consultado en el catálogo de FRANKY 38. Método registrado · '+t.metodo+'.',datos);
 if(!lista&&previaValida&&Array.isArray(anterior.lista)&&(!anterior.id||/\b(?:misma lista|mismos datos|misma entrada|lista anterior|esa lista|esos datos|con esos|con la anterior)\b/.test(n)||/^y (?:con |usando )?/.test(n)&&idExplicito)){
  try{lista=entrada29([...anterior.lista]);datos.lista=lista}catch{}
 }
 if(!lista)return salida('faltan','¿A qué lista aplico '+id+'? Por ejemplo, [4,1,3].',explicacion,datos);
 try{
  const resultado=computar29(t.a,lista);
  const {valor,pasos}=comprobar(t.a,lista);
  if(!Number.isSafeInteger(resultado)||BigInt(resultado)!==valor)throw Error();
  return salida('verificada','El resultado es '+resultado+'. Apliqué '+explicacion+' a '+JSON.stringify(lista)+'.',
   (pasos?pasos+'. ':'')+'El intérprete y el segundo cálculo con enteros exactos coinciden en '+valor+'.',{...datos,resultado})
 }catch{
  return salida('conflicto','No pude confirmar el resultado con exactitud. Prueba con una lista más pequeña.',explicacion,datos)
 }
}
