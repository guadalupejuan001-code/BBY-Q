// Comparaciones de dos observaciones. El único contexto que se conserva es
// el par, sus unidades originales y la pregunta. Nada se guarda en disco.
const escalas={ms:1,s:1000,min:60000,h:3600000};
const nombres=['tareas','consultas','peticiones','solicitudes','operaciones','iteraciones','imagenes','paginas','tokens','archivos','procesos','problemas','casos','pruebas','aciertos','errores','puntos','clientes','km','mb','gb','bytes','fps','rps','unidades','piezas','eventos','mensajes','registros','productos','resultados','palabras','documentos','paquetes','pedidos','trabajos','entregas','ficheros','transacciones'];
const etiquetas={imagenes:'imágenes',paginas:'páginas',pagina:'página',peticion:'petición',operacion:'operación',iteracion:'iteración',transaccion:'transacción',mb:'MB',gb:'GB'};
const tiempo=u=>Object.hasOwn(escalas,u);
const tasa=u=>u.includes('/')||u==='fps'||u==='rps';
const unidadValida=u=>typeof u==='string'&&(u===''||u==='%'||tiempo(u)||nombres.includes(u)||
 (u.split('/').length===2&&nombres.includes(u.split('/')[0])&&tiempo(u.split('/')[1])));
const objetivos=['cambio','porcentaje','puntos','velocidad','factor','diferencia'];
// Los nombres de cantidad se guardan en plural independientemente del valor.
// La misma tabla permite leer «1 pieza/s» e imprimir un singular al responder.
const singularDe=nombre=>/^(?:km|mb|gb|fps|rps)$/.test(nombre)?nombre:
 /(?:ciones|dades|tudes|ores|genes)$/.test(nombre)?nombre.slice(0,-2):nombre.slice(0,-1);
const nombresDeUnidad=new Map(nombres.flatMap(u=>[[u,u],[singularDe(u),u]]));
const magnitud='(?:'+[...nombresDeUnidad.keys()].join('|')+')';
const unItem=new RegExp('\\b(?:un|una) (?='+magnitud+'\\s*/)','g');
const sufijo=new RegExp('^\\s*('+magnitud+'\\s*/\\s*(?:ms|min|s|h)\\b|'+magnitud+'\\b|(?:ms|min|s|h|pp)\\b|%)');
const inicio=/\b(?:antes|anterior(?:mente)?|inicio|inicial(?:mente)?|original|partida|principio|primer[oa]?|parti|partimos|partia|(?:tardaba|hacia|procesaba|resolvia|sacaba|producia|generaba|obtenia)(?:mos)?|costaba|empece|empezamos|empezo|comenzo|solia|era[n]?)\b/g;
const fin=/\b(?:ahora|actual(?:mente)?|hoy|final(?:mente)?|despues|luego|siguiente|nuevo|nueva|termino|terminamos|acabo|quedo|llego|llegue|llegamos)\b/g;
const compara=/\b(?:pas(?:o|e|amos|ar|ando)|subi(?:o|mos|r|da)?|baj(?:o|e|ar|ada)|ca(?:yo|ida)|redu(?:ccion|jo|je|cir)|aument\w*|cambi\w*|variacion|mejor\w*|empeor\w*|aceler\w*|rapi\w*|velocidad|ahorr\w*|gananc\w*|rendimiento|diferencia|crec\w*|increment\w*|disminu\w*|compar\w*|multiplic\w*|latencia|duracion|porcentaje|proporcion|factor|veces|demor\w*|tard\w*)\b/;
const corrige=/\b(?:perdon|corrijo|correccion|rectifico|quise decir|en realidad|me equivoque|mejor dicho|error mio)\b/;
const hipotetico=/\b(?:y si|si (?:fuera|fueran|fuese|fuesen|son|es|fuesemos)|sustituye|reemplaza|cambia el|en vez de|mejor usa|usa ahora)\b/;
const causal=/\b(?:caus\w*|gracias a\w*|demuestra\w*|debido a\w*|se debe|por que(?! (?:factor|porcentaje|cantidad|valor)\b)|culpa|atribu\w*|provoco|(?:por|fue|con) (?:el |la |usar )?(?:flow|flujo|actualizacion|cambio))\b/;
const estorbo=/^\s*(?:hilos?|nucleos?|trabajadores?|maquinas?|equipos?|usuarios?|personas?|version(?:es)?|dias?|meses?|anos?|veces|lotes?|intentos?|ensayos?|muestras?|repeticiones?|rondas?|experimentos?|ejemplos?|mediciones?)\b/;
// Si hay una palabra que parece una unidad desconocida conservamos la
// ambigüedad. La herencia solo sirve cuando la unidad realmente se omitió.
const enlace=/^(?:a|al|de|del|y|o|u|e|en|el|la|los|las|vs|contra|con|por|para|pero|porque|desde|hasta|hacia|ahora|hoy|antes|despues|luego|que|cuant\w*|como|cual|si|no|se|solo|es|son|era|eran|fue|fueron|fueran?|fuesen?|frente|comparad\w*|respecto|gracias|debido|entonces|final\w*|inicial\w*|mas|menos|xd+|jaja\w*|pas\w*|cambi\w*|mejor\w*|empeor\w*|sub\w*|baj\w*|aument\w*|dismin\w*|redu\w*|gan\w*|perd\w*|tard\w*|ahorr\w*|corrijo|perdon|rectifico)$/;
// Un marcador que sigue a una cifra se refiere a esa cifra si cierra la
// cláusula. «80 s ahora, 90 s antes» y «80 s ahora tarda 90 s» son distintos.
function pospuesto(resto){
 const m=resto.match(/^\s*(?:(?:al|en el) (inicio|principio|comienzo|final|cierre)|(?:de )?(antes|ahora|hoy|despues))\b(?=\s*(?:$|[.,;:!?¿]|\b(?:y|pero|con|frente|respecto)\b))/);
 if(!m)return null;
 return {rol:/^(?:inicio|principio|comienzo|antes)$/.test(m[1]??m[2])?'inicio':'fin',largo:m[0].length}
}
function desconocida(derecha,u){
 const resto=derecha.slice(u?.[0].length??0);
 if(pospuesto(resto))return '';
 const periodo=resto.match(/^\s*(?:\/\s*|(?:por|cada|al)\s+)([a-z]+)\b/);
 if(periodo&&!enlace.test(periodo[1]))return periodo[0];
 if(u)return '';
 const palabra=resto.match(/^\s*([a-z][a-z0-9]*|[€$°µ]+)(?:\s*\/\s*[a-z]+)?/);
 return palabra&&!enlace.test(palabra[1])?palabra[0]:''
}
const normal=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 .replace(/\bcero\b/g,'0')
 .replace(/[−–]/g,'-').replace(/(?:→|=>|->)/g,' a ').replace(/(\d),(?=\d)/g,'$1.')
 .replace(/\b(?:por ciento|por cien)\b/g,'%').replace(/\bpuntos? porcentuales?\b|\bp\.\s*p\./g,'pp')
 .replace(/(?<![a-z])(?:milisegundos?|mseg[s]?|msecs?)\b/g,'ms')
 .replace(/(?<![a-z])(?:segundos?|segs?|secs?)\b/g,'s')
 .replace(/(?<![a-z])(?:minutos?|mins?)\b/g,'min').replace(/(?<![a-z])(?:horas?|hrs?)\b/g,'h')
 .replace(/(?<![a-z])(?:kilometros?|kms)\b/g,'km')
 .replace(/\b(?:megabytes?|gigabytes?)\b/g,u=>u.startsWith('m')?'mb':'gb')
 .replace(/\b(?:por|al|cada) (?:un |una )?(ms|s|min|h)\b/g,'/$1')
 .replace(unItem,'1 ')
 .replace(/(\d)\s*\/\s*(ms|s|min|h)\b/g,'$1 unidades/$2')
 .replace(/((?:\d)\s*(?:ms|s|min|h))\s*(?:\/|por )\s*(?:tarea|operacion|consulta|peticion|solicitud)\b/g,'$1')
 .replace(/\b(?:un|una) (?=(?:ms|s|min|h)\b)/g,'1 ')
 .replace(/\bal (?=\d)/g,'a ')
 .replace(/\b(?:una?|los|las) (?=\d)/g,'').replace(/\s+/g,' ').trim();
function objetivo(s,anterior='cambio'){
 const pregunta=s.includes('¿')?s.slice(s.lastIndexOf('¿')):s;
 if(/\b(?:velocidad|mas rapid[oa]s?|rendimiento|productividad|a que ritmo)\b/.test(pregunta)&&
   !/\b(?:cuanto (?:tiempo|tarda)|porcentaje de tiempo)\b/.test(pregunta))return 'velocidad';
 if(/\b(?:veces|factor|multiplico|doble|duplico)\b/.test(pregunta))return 'factor';
 if(/\b(?:pp|en puntos)\b/.test(pregunta)&&!/\d\s*pp\b/.test(pregunta))return 'puntos';
 if(/\b(?:porcentaje|porcentual|relativ[oa]|en %|que %)\b/.test(pregunta)||/\b(?:en|que)\s*%/.test(pregunta))return 'porcentaje';
 if(/\b(?:cuanto tiempo|diferencia|absolut[oa]|cuantos (?:ms|s|min)|cuantas h|ahorr\w*)\b/.test(pregunta)||/\ben (?:ms|s|min|h)\b/.test(pregunta))return 'diferencia';
 if(/\b(?:cuanto|cuanta|que tanto)\b/.test(pregunta))return 'cambio';
 return anterior
}
function rol(contexto){
 const a=[...contexto.matchAll(inicio)],b=[...contexto.matchAll(fin)];
 // «Al final eran 70» no convierte la corrección en una cifra inicial.
 if(b.length&&a.at(-1)?.[0].startsWith('era'))a.pop();
 if(!a.length&&!b.length)return null;
 return (a.at(-1)?.index??-1)>(b.at(-1)?.index??-1)?'inicio':'fin'
}
const valorCorrecto=v=>Number.isFinite(v)&&v>=0&&v<=1e9&&Math.round(v*1e6)/1e6===v;
const valido=v=>v===null||(v&&valorCorrecto(v.valor)&&unidadValida(v.unidad));
function recuperar(valor){
 const x=valor?.datos??valor;
 if(!x||!valido(x.inicio)||!valido(x.fin)||!objetivos.includes(x.objetivo))return null;
 const copia=z=>z&&{valor:z.valor,unidad:z.unidad};
 return {inicio:copia(x.inicio),fin:copia(x.fin),objetivo:x.objetivo,causa:!!x.causa}
}
function numeros(s){
 const out=[];
 let ultimo=0;
 for(const m of s.matchAll(/(?<![a-z0-9.])([+-]?\d+(?:\.\d+)?)(?![\d]|\.\d)/g)){
  const izquierda=s.slice(ultimo,m.index),derecha=s.slice(m.index+m[0].length);
  const u=derecha.match(sufijo);
  let unidad=u?u[1].replaceAll(' ','').split('/').map(k=>nombresDeUnidad.get(k)??k).join('/'):'';
  const valor=Number(m[0]),hasta=m.index+m[0].length+(u?u[0].length:0);
  if(!u&&(estorbo.test(derecha)||/\b(?:version|franky|modelo|lote|prueba|dia|ano|serie|experimento|paso numero)\s*[#-]?\s*$/.test(izquierda)||
    (valor>=1900&&valor<=2100&&/\b(?:en|del|ano)\s*$/.test(izquierda))))continue;
  // «Por minuto salen 3 paquetes» y el orden inverso expresan una tasa.
  // El período solo se toma de la misma cláusula y de la observación actual.
  const pre=izquierda.match(/(?:^|[\s,.;])\/(ms|s|min|h)\b(?:\s+[a-z]+){0,5}\s*$/)?.[1];
  const doble=pre&&unidad.includes('/')&&unidad.split('/')[1]!==pre;
  if(pre&&(!unidad||nombres.includes(unidad)&&!tasa(unidad)))unidad=(unidad||'unidades')+'/'+pre;
  const ajena=doble?' con dos intervalos distintos':desconocida(derecha,u);
  const problema=!valorCorrecto(valor)||/\.\d{7}/.test(m[0])?'rango':ajena?'unidad':null;
  const anterior=out.at(-1);
  if(anterior&&tiempo(anterior.unidad)&&tiempo(unidad)&&escalas[anterior.unidad]>escalas[unidad]&&
     (/^\s*$/.test(izquierda)||/^\s*y\s*$/.test(izquierda)&&!/\b(?:entre|compara|comparar|comparando)\s*$/.test(s.slice(0,anterior.desde)))){
   // «Un minuto y treinta segundos», cuando ambas cantidades están en cifras.
   const multiplicador=escalas[anterior.unidad]/escalas[unidad];
   anterior.valor=(Math.round(anterior.valor*1e6)*multiplicador+Math.round(valor*1e6))/1e6;
   anterior.unidad=unidad;anterior.hasta=hasta;
   anterior.problema||=problema||(!valorCorrecto(anterior.valor)?'rango':null)
  }else out.push({valor,unidad,desde:m.index,hasta:hasta+ajena.length,rol:rol(izquierda),problema,
    desconocida:ajena?((u?.[0]??'')+ajena).trim():null});
  ultimo=hasta
 }
 // Solo interpretamos «20 tareas en 10 s» como una tasa si hay dos
 // observaciones de ese tipo. Un tiempo aislado podría ser la propia medida.
 const grupos=[];
 for(let i=1;i<out.length;i++){
  const cantidad=out[i-1],plazo=out[i];
  if(!tiempo(plazo.unidad)||!/^\s*en\s*$/.test(s.slice(cantidad.hasta,plazo.desde)))continue;
  if(cantidad.unidad&&!nombres.includes(cantidad.unidad))continue;
  grupos.push({i,cantidad,plazo})
 }
 const nombre=grupos.find(g=>g.cantidad.unidad)?.cantidad.unidad;
 if(grupos.length===2&&nombre&&!['fps','rps'].includes(nombre)){
  for(const {i,cantidad,plazo}of grupos.reverse()){
   const numerador=cantidad.unidad||nombre;
   let conversion;
   if(!cantidad.problema&&!plazo.problema&&plazo.valor>0){
    const valor=BigInt(Math.round(cantidad.valor*1e6))*1000000n;
    const divisor=BigInt(Math.round(plazo.valor*1e6))*BigInt(escalas[plazo.unidad]);
    for(const u of [plazo.unidad,'s','min','h']){
     const total=valor*BigInt(escalas[u]);
     if(total%divisor)continue;
     const tasa=Number(total/divisor)/1e6;
     if(valorCorrecto(tasa)){conversion={valor:tasa,unidad:numerador+'/'+u};break}
    }
   }
   Object.assign(cantidad,conversion??{problema:'tasa'},{hasta:plazo.hasta});out.splice(i,1)
  }
 }
 return out
}
const dato=t=>({valor:t.valor,unidad:t.unidad});
// Recupera el sujeto omitido únicamente entre dos observaciones y cuando
// se pregunta por su variación. Si faltan los dos papeles, hace falta una
// transición temporal o un verbo de cambio entre ambas observaciones.
function porContexto(s,lista){
 if(lista.length!==2||!compara.test(s))return null;
 const [x,y]=lista;
 if(!x.unidad&&!y.unidad||x.unidad==='pp'||y.unidad==='pp')return null;
 const antes=s.slice(0,x.desde),entre=s.slice(x.hasta,y.desde),despues=s.slice(y.hasta);
 const px=pospuesto(entre),py=pospuesto(despues);
 const puente=entre.slice(px?.largo??0);
 const a=px?.rol??x.rol,b=py?.rol??rol(puente);
 if(a&&b&&a===b)return null;
 if(/\b(?:o|mas|menos|por cada|sumad\w*|junto|adicional\w*)\b/.test(puente)||
    /^\s*(?:adicional\w*|extra\w*|libres?|restantes?|de margen|de sobra)\b/.test(despues))return null;
 const cambio=/\b(?:pas\w*|qued\w*|dej\w*|sub\w*|baj\w*|cay\w*|aument\w*|redu\w*|dismin\w*|cambi\w*|creci\w*|lleg\w*|termin\w*)\b.{0,27}\b(?:a|en|hasta)\s*$/.test(puente);
 const frontera=/[.,;:]|\b(?:y|pero|hoy|antes|ahora|despues|luego|siguiente)\b/.test(puente);
 if(!cambio&&!frontera&&!px&&!py)return null;
 if(!cambio&&(!a||!b)&&!/\b(?:porcent\w*|relativ\w*|pp|aument\w*|mejor\w*|empeor\w*|cambi\w*|vari\w*|gan\w*|sub\w*|baj\w*|crec\w*|dismin\w*|ahorr\w*|redu\w*|diferen\w*|factor|compar\w*)\b/.test(s))return null;
 if(!a&&!b&&!cambio){
  const imperfecto=/\b[a-z]{2,}(?:aba|ia)(?:n|mos)?\b/.test(antes);
  if(!imperfecto||!/^\s*[,;.]?\s*(?:y |pero )?(?:[a-z]+ ){0,3}[a-z]+ (?:a |en )?\s*$/.test(puente))return null
 }
 // Una cantidad y su plazo describen una sola medición, no dos turnos.
 if(/^\s*(?:en|durante|para)\s*$/.test(puente))return null;
 return a==='fin'||b==='inicio'?[y,x]:[x,y]
}
function eleccion(s,lista){
 const pares=[];
 for(let i=1;i<lista.length;i++){
  const x=lista[i-1],y=lista[i],puente=s.slice(x.hasta,y.desde).trim();
  const inverso=/^(?:,?\s*(?:en vez de|en lugar de|contra los|frente a(?: los)?|comparado con|respecto (?:a|de)))$/.test(puente);
  const directo=/^(?:(?:paso|pase|subio|bajo|se redujo|cayo|cambio|llego) )?(?:a|hasta|hacia|vs\.?|contra|a solo|a tan solo|y ahora(?: tarda)?|y despues|a resolver|a hacer|a tardar)\s*(?:de|en)?$/.test(puente);
  // El indicador puede aparecer entre la primera proporción y el
  // conector de cambio. No se interpreta como una tercera medición.
  if(x.unidad==='%'&&y.unidad==='%'){
   const nombre=puente.match(/^(?:de|del) (?:los |las |la |el )?([a-z]+(?: [a-z]+){0,2}) (?:a|al|hasta|hasta el)$/);
   if(nombre&&!/\b(?:o|y|entre|mas|menos|otro|otra|cambio)\b/.test(nombre[1])){
    const segundo=s.slice(y.hasta).match(/^\s*(?:de|del) (?:los |las |la |el )?([a-z]+)\b/);
    if(segundo&&segundo[1]!==nombre[1].split(' ')[0])
     return {par:true,error:'Los porcentajes se refieren a indicadores distintos. ¿Cuál de ellos quieres comparar?'};
    pares.push([x,y]);continue
   }
  }
  const unido=/^(?:y|con)$/.test(puente)&&/\b(?:entre|compara|comparar|comparando)\s*$/.test(s.slice(0,x.desde));
  if(inverso||directo||unido)pares.push(inverso||x.rol==='fin'&&y.rol==='inicio'?[y,x]:[x,y])
 }
 if(!pares.length){
  const inferido=porContexto(s,lista);
  if(inferido)pares.push(inferido)
 }
 if(pares.length>1)return {par:true,error:'Hay más de una comparación. ¿Qué valor inicial y qué valor final quieres usar?'};
 let [a,b]=pares[0]??[];
 const marcados=lista.filter(t=>t.rol&&t.unidad!=='pp');
 if(!pares.length){
  const [primero,ultimo]=['inicio','fin'].map(r=>marcados.filter(t=>t.rol===r));
  a=primero[0];b=ultimo[0];
  if(!a&&!b&&lista.length===2&&/\b(?:antes|inicial|principio)\b/.test(s.slice(lista[0].hasta,lista[1].desde))&&
    /\b(?:ahora|final|despues)\b/.test(s.slice(lista[1].hasta)))[a,b]=lista;
 }
 const extras=lista.filter(t=>t!==a&&t!==b);
 const afirmacion=extras.find(t=>['%','pp'].includes(t.unidad)&&!t.rol&&
   /\b(?:sub\w*|baj\w*|creci\w*|aument\w*|redu\w*|cay\w*|mejor\w*|dismin\w*|es|son|seria|equivale|supone)\b[^0-9]*$/.test(s.slice(0,t.desde)));
 for(const t of extras){
  if(t===afirmacion)continue;
  if(/\bo\s*$/.test(s.slice(0,t.desde))||/^\s*o\b/.test(s.slice(t.hasta)))
   return {error:'Hay dos valores posibles. ¿Cuál es el correcto?',campo:t.desde<(b?.desde??Infinity)?'inicio':'fin',a,b};
  if(t.rol){
   const otro=t.rol==='inicio'?a:b;
   if(!otro||t.valor!==otro.valor||t.unidad&&otro.unidad&&t.unidad!==otro.unidad)
    return {error:'Veo valores incompatibles para el '+(t.rol==='inicio'?'inicio':'final')+'. ¿Cuál es el correcto?',campo:t.rol,a,b}
  }
 }
 return {a,b,afirmacion,par:pares.length===1}
}

// Cálculo en enteros de precisión arbitraria. Una unidad por segundo
// representa 3600 unidades por hora. Las duraciones siguen la relación inversa.
const escala=u=>tiempo(u)?escalas[u]:u.includes('/')?3600000/escalas[u.split('/')[1]]:1;
const entero=z=>BigInt(Math.round(z.valor*1e6))*BigInt(escala(z.unidad));
const razon=(a,b)=>b===0n?null:Number(a)/Number(b);
function comun(u,v){
 if(u===v)return u;
 if(tiempo(u)&&tiempo(v))return escalas[u]<escalas[v]?u:v;
 if(u.includes('/')&&v.includes('/')&&u.split('/')[0]===v.split('/')[0])
  return escala(u)>escala(v)?u:v;
 return null
}
function reemplazo(s,lista,prev){
 if(!prev||lista.length!==2||lista.some(t=>t.problema||t.unidad==='pp'))return null;
 let [viejo,nuevo]=lista;
 const antes=s.slice(0,viejo.desde),puente=s.slice(viejo.hasta,nuevo.desde).trim();
 if(/^(?:en vez de|en lugar de)$/.test(puente)&&(/\b(?:si|corrijo|perdon|sustituye|cambia)\b/.test(antes)))
  [viejo,nuevo]=[nuevo,viejo];
 else if(!(/\b(?:cambia|sustituye|reemplaza|corrige)\b/.test(antes)&&/^(?:por|a|con)$/.test(puente))&&
    !(/\b(?:en vez de|en lugar de|no eran?)\s*$/.test(antes)&&/^(?:,?\s*(?:eran?|son|fueran?|fuera|usa|pon|sino))$/.test(puente)))return null;
 const campos=['inicio','fin'].filter(k=>{
  const x=prev[k];if(!x)return false;
  const y={valor:viejo.valor,unidad:viejo.unidad||x.unidad};
  return comun(x.unidad,y.unidad)!==null&&entero(x)===entero(y)
 });
 if(campos.length!==1)return {error:'¿Quieres sustituir el valor inicial o el final?'};
 return campos[0]==='inicio'?{a:nuevo}:{b:nuevo}
}
function calcular(a,b,unidad){
 const x=entero(a),y=entero(b),base=BigInt(escala(unidad))*1000000n;
 const porcentaje=razon(100n*(y-x),x),diferencia=razon(y-x,base);
 const duracion=tiempo(unidad);
 const porcentajeRendimiento=duracion?(x&&y?razon(100n*(x-y),y):null):tasa(unidad)?porcentaje:null;
 return {inicio:razon(x,base),fin:razon(y,base),unidad,diferencia,porcentaje,
  puntos:unidad==='%'?diferencia:null,factor:razon(y,x),porcentajeRendimiento,
  factorRendimiento:duracion?(x&&y?razon(x,y):null):tasa(unidad)?razon(y,x):null}
}
// Segunda vía: lleva las observaciones a segundos, vuelve a las unidades
// elegidas y reconstruye el valor final sin usar la resta del cálculo exacto.
function verificar(a,b,c){
 function enSegundos(u){
  switch(u){case 'ms':return .001;case 'min':return 60;case 'h':return 3600;default:return 1}
 }
 function convertir(u,v){
  const [nombre,periodo]=u.split('/');
  return periodo?v/enSegundos(periodo):v*enSegundos(nombre)
 }
 const convertirDato=t=>convertir(t.unidad,t.valor)/convertir(c.unidad,1);
 const x=convertirDato(a),y=convertirDato(b);
 const igual=(i,j,escala=1)=>Number.isFinite(i)&&Number.isFinite(j)&&Math.abs(i-j)<=1e-11*Math.max(escala,Math.abs(i),Math.abs(j));
 return igual(x,c.inicio)&&igual(y,c.fin)&&igual(x+c.diferencia,y,x)&&
  (x===0?c.porcentaje===null&&c.factor===null:igual(c.factor*x,y)&&igual(100*y,100*x+x*c.porcentaje,100*x))&&
  (c.porcentajeRendimiento===null||(tiempo(c.unidad)?
   igual(100*x,100*y+y*c.porcentajeRendimiento,100*y)&&igual(y*c.factorRendimiento,x):
   igual(100*y,100*x+x*c.porcentajeRendimiento,100*x)))
}
const cifra=n=>n.toLocaleString('es-ES',Math.abs(n)>0&&Math.abs(n)<.01?{maximumSignificantDigits:4,useGrouping:false}:{maximumFractionDigits:2,useGrouping:false});
const mostrar=n=>cifra(n).replace('-','−');
const abs=n=>mostrar(Math.abs(n));
const etiqueta=u=>u.split('/').map(k=>etiquetas[k]??k).join('/');
const imp=(n,u)=>{
 const [nombre,periodo]=u.split('/');
 const singular=Math.abs(n)===1&&nombres.includes(nombre)?
  etiqueta(singularDe(nombre))+(periodo?'/'+periodo:''):etiqueta(u);
 const cantidad=n.toLocaleString('es-ES',Math.abs(n)>0&&Math.abs(n)<1e-6?{maximumSignificantDigits:5,useGrouping:false}:{maximumFractionDigits:6,useGrouping:false});
 return cantidad.replace('-','−')+(u?' '+singular:'')
};
const direccion=n=>n<0?'bajó':n>0?'subió':'no cambió';
const cambio=n=>n===0?'no cambió (0 %)':direccion(n)+' un '+abs(n)+' %';
const frasePuntos=d=>d===0?'La diferencia fue de 0 puntos porcentuales.':
 'La proporción '+direccion(d)+' '+abs(d)+(Math.abs(d)===1?' punto porcentual.':' puntos porcentuales.');
function describir(c,datos,afirmacion,s){
 const {inicio:x,fin:y,unidad:u,diferencia:d,porcentaje:p,porcentajeRendimiento:r}=c;
 const {objetivo:q}=datos;
 const sujeto=tiempo(u)?'El tiempo':tasa(u)?'La tasa':u==='%'?'La proporción':'El valor';
 const diferencia=d===0?'No hubo cambio.':sujeto+' '+direccion(d)+' '+imp(Math.abs(d),u)+'.';
 const relativo=p===null?'El cambio porcentual no está definido porque el valor inicial es cero.':
  u==='%'?'El cambio relativo fue del '+mostrar(p)+' %.':sujeto+' '+cambio(p)+'.';
 const velocidad=tiempo(u)?(r===null?'Con un tiempo cero no se puede calcular una velocidad relativa.':
  'Para el mismo trabajo, la velocidad '+cambio(r)+'.'):'';
 const puntos=frasePuntos(d);
 const factor=c.factor===null?'No hay un factor definido respecto a cero.':
  c.factor===1?'El valor final es igual al inicial.':'El valor final es '+mostrar(c.factor)+' veces el inicial.';
 const pideFactor=/\b(?:factor|veces|multiplic\w*|doble|duplic\w*)\b/.test(s);
 const pideVelocidad=/\b(?:velocidad|mas rapid[oa]s?|aceleracion|rendimiento|productividad)\b/.test(s);
 const factorVelocidad=c.factorRendimiento===null?velocidad:
  c.factorRendimiento===1?'Con el mismo trabajo, la velocidad es igual a la inicial.':
  'Para el mismo trabajo, la velocidad es '+mostrar(c.factorRendimiento)+' veces la inicial.';
 let partes;
 if(pideFactor&&pideVelocidad&&tiempo(u)){
  const primeroTiempo=/\b(?:porcentaje de tiempo|cuanto tiempo|ahorr\w*)\b.*\b(?:factor|veces)\b/.test(s);
  partes=primeroTiempo?[relativo,factorVelocidad]:[factorVelocidad,relativo]
 }
 else if(q==='factor'||pideFactor&&tasa(u))partes=[factor,relativo];
 else if(u==='%')partes=q==='porcentaje'?[relativo,puntos]:[puntos,relativo];
 else if(q==='velocidad'&&tiempo(u))partes=[velocidad,relativo];
 else if(q==='diferencia'||p===null&&q!=='porcentaje')partes=p===null?[diferencia,relativo]:
  [d===0?diferencia:diferencia.slice(0,-1)+' ('+abs(p)+' % '+(d<0?'menos':'más')+').'];
 else if(p===null)partes=[relativo,diferencia];
 else partes=[d===0?relativo:relativo.slice(0,-1)+' ('+imp(Math.abs(d),u)+(d<0?' menos).':' más).'),velocidad];
 if(tiempo(u)&&d!==0&&(/\bempeor\w*\b/.test(s)||d>0&&/\bmejor\w*\b/.test(s)))
  partes.unshift(d>0?'Para el mismo trabajo, el rendimiento empeoró.':'Para el mismo trabajo, el rendimiento mejoró.');
 if(afirmacion){
  const prefijo=s.slice(0,afirmacion.desde).split(/\d+/).at(-1);
  const sufijo=s.slice(afirmacion.hasta);
  const rendimiento=tiempo(u)&&/\b(?:velocidad|rendimiento|mas rapido)\b/.test(prefijo+' '+sufijo);
  const medicion=afirmacion.unidad==='pp'?c.puntos:rendimiento?c.porcentajeRendimiento:p;
  if(medicion!==null){
   const signo=/\b(?:baj\w*|redu\w*|dismin\w*|cayo|ahorr\w*)\b/.test(prefijo)||/^\s*menos\b/.test(sufijo)||
     (tiempo(u)&&!rendimiento&&/\bmejor\w*\b/.test(prefijo))?-1:1;
   const propuesto=afirmacion.valor*signo;
   const exacto=Math.abs(medicion-propuesto)<1e-9;
   c.coincideDeclaracion=exacto||cifra(medicion)===cifra(propuesto);
   partes.unshift(exacto?'Sí.':c.coincideDeclaracion?'Sí, redondeando.':'No.')
  }
 }
 if(datos.causa)partes.push('La comparación por sí sola no demuestra la causa. Para aislarla, repite la prueba cambiando solo ese factor.');
 return partes.filter(Boolean).join(' ')
}
function resolver(datos,afirmacion,s){
 const {inicio:a,fin:b}=datos;
 const pedir=(estado,respuesta)=>({estado,respuesta,datos,prueba:''});
 if(!a||!b)return pedir('faltan',!a&&!b?'¿Cuál era el valor inicial y cuál es el final? Indica las unidades.':
   !a?'¿Cuál era el valor inicial'+(b.unidad?' antes de pasar a '+imp(b.valor,b.unidad):'')+'?':
   '¿Cuál fue el valor final'+(a.unidad?' después de '+imp(a.valor,a.unidad):'')+'?');
 a.unidad||=b.unidad;b.unidad||=a.unidad;
 // «200 solicitudes/s y ahora 170 por minuto» conserva el numerador.
 if(a.unidad.includes('/')&&b.unidad.includes('/')){
  if(a.unidad.startsWith('unidades/'))a.unidad=b.unidad.split('/')[0]+'/'+a.unidad.split('/')[1];
  if(b.unidad.startsWith('unidades/'))b.unidad=a.unidad.split('/')[0]+'/'+b.unidad.split('/')[1]
 }
 let u=comun(a.unidad,b.unidad);
 if(u===null)return pedir('conflicto','Las unidades '+etiqueta(a.unidad)+' y '+etiqueta(b.unidad)+' miden cosas distintas. ¿Qué dos valores comparables quieres usar?');
 if(tiempo(u)){
  const peticion=s.match(/\b(?:cuant[oa]s|en) (ms|s|min|h)\b(?!\s*\d)/);
  if(peticion)u=peticion[1]
 }
 if(datos.objetivo==='puntos'&&u!=='%')return pedir('faltan','¿Cuáles son los dos porcentajes que quieres comparar en puntos porcentuales?');
 if(datos.objetivo==='velocidad'&&!tiempo(u)&&!tasa(u)&&/\b(?:velocidad|mas rapid[oa]s?)\b/.test(s))
  return pedir('faltan','¿Son tiempos para el mismo trabajo o cantidades por unidad de tiempo?');
 const c=calcular(a,b,u);
 if(!verificar(a,b,c))return pedir('conflicto','No pude comprobar la cuenta con suficiente precisión. ¿Puedes dar ambas medidas en la misma unidad?');
 const prueba=imp(c.fin,u)+' − '+imp(c.inicio,u)+' = '+imp(c.diferencia,u==='%'?'puntos porcentuales':u)+'. '+
  (c.porcentaje===null?'La base es cero.':'Cambio relativo respecto de '+imp(c.inicio,u)+' = '+mostrar(c.porcentaje)+' %. ')+
  'Comprobé el resultado reconstruyendo la medida final.';
 return {estado:'verificada',datos,calculo:c,respuesta:describir(c,datos,afirmacion,s),prueba}
}
export function medir39(texto,previa=null){
 if(typeof texto!=='string'||texto.length>4000||!texto.trim())return null;
 const s=normal(texto),prev=recuperar(previa),correccion=s.match(corrige);
 if(correccion&&correccion.index>0&&/\d/.test(s.slice(0,correccion.index))&&/\d/.test(s.slice(correccion.index))){
  const anterior=medir39(s.slice(0,correccion.index),prev);
  if(anterior)return medir39(s.slice(correccion.index),anterior.datos)
 }
 const lista=numeros(s),reves=/\b(?:al reves|a la inversa|inviertelo|invertir|inverso)\b/.test(s);
 const seguimiento=/^(?:y |eso |ahora |pero |dime |entonces |medido |el |la |en |que |cuant[oa]s? |cual es |seria |como |cambio |subio |bajo |aumento |disminuyo |de |del |fue |diferencia |hablando |al )*(?:porcentaje|%|pp\b|puntos\b|velocidad|rendimiento|veces|factor|relativ[oa]|absolut[oa]|tiempo|mas rapido|ahorr\w*|mejor\w*)/.test(s.replace(/[¿?¡!,.]/g,' ').replace(/\s+/g,' ').trim());
 const q=objetivo(s);
 const nuevo=()=>({inicio:null,fin:null,objetivo:q,causa:causal.test(s)});
 const pedir=(estado,respuesta,datos=nuevo())=>({estado,respuesta,prueba:'',datos});
 if(!lista.length){
  if(prev&&(reves||seguimiento||/^(?:¿?y )?(?:¿?en )?(?:ms|s|min|h)[?!.]*$/.test(s))){
   if(reves)[prev.inicio,prev.fin]=[prev.fin,prev.inicio];
   prev.objetivo=objetivo(s,prev.objetivo);prev.causa=causal.test(s);
   return resolver(prev,null,s)
  }
  if(/\b(?:cuanto|que porcentaje|que diferencia)\b/.test(s)&&/\b(?:mejor\w*|bajo|subio|cambio|aumento|ahorre|se redujo)\b/.test(s)&&
    /\b(?:tiempo|rendimiento|duracion|tasa|velocidad|latencia|porcentaje)\b/.test(s))return resolver(nuevo(),null,s);
  return null
 }
 const cambio=reemplazo(s,lista,prev);
 if(cambio?.error)return pedir('conflicto',cambio.error,prev);
 const {a,b,par,afirmacion,error,campo}=cambio??eleccion(s,lista);
 const explicita=compara.test(s)||/\b(?:antes|ahora|inicial|final|inicio|principio|despues|en vez de)\b/.test(s);
 const breve=lista.length===1&&/^[¿?!.\s]*(?:y |con |a |son |eran? |fueron )?[+\-]?\d/.test(s)&&
  /^[¿?!.\s]*$/.test(s.slice(lista[0].hasta));
 const continua=!!prev&&(!!correccion||hipotetico.test(s)||breve||!!a||!!b);
 if(!explicita&&!continua&&!(par&&(a?.unidad||b?.unidad||/^(?:de )?\d/.test(s))))return null;
 if(!par&&!continua&&!compara.test(s)&&!(a&&b)&&!error)return null;
 if(error){
  const datos=nuevo();
  if(campo==='inicio'&&b&&unidadValida(b.unidad))datos.fin=dato(b);
  if(campo==='fin'&&a&&unidadValida(a.unidad))datos.inicio=dato(a);
  return pedir('conflicto',error,datos)
 }
 if(!a&&!b&&!continua&&lista.length>1)return null;
 const datos=continua&&!(a&&b)?prev:nuevo();
 datos.objetivo=objetivo(s,datos.objetivo);
 datos.causa=causal.test(s);
 const agregar=(k,t)=>{
  if(t.problema==='rango')return pedir('conflicto','Usa cantidades no negativas de hasta mil millones y seis decimales.');
  if(t.problema==='tasa')return pedir('faltan','¿Puedes expresar cada tasa en cantidades por segundo, minuto u hora con un tiempo positivo?');
  if(t.problema==='unidad'){
   const otra=k==='inicio'?b:a;
   const unidad=otra?.desconocida||otra?.unidad;
   return pedir('conflicto','No puedo comparar «'+t.desconocida+'»'+(unidad?' con «'+etiqueta(unidad)+'»':'')+
    '. No reconozco esa unidad para esta comparación. ¿Puedes dar ambas medidas en la misma unidad?')
  }
  if(t.unidad==='pp')return pedir('conflicto','Necesito dos medidas en unidades comparables. ¿Qué unidad corresponde a cada valor?');
  datos[k]={valor:t.valor,unidad:t.unidad||datos[k]?.unidad||''}
 };
 if(a||b){
  for(const [k,t] of [['inicio',a],['fin',b]])if(t){const problema=agregar(k,t);if(problema)return problema}
 }else if(lista.length===1){
  const t=lista[0];
  if(!continua&&!t.unidad&&!/\b(?:valor|tard\w*|duracion|resultado|rendimiento)\b/.test(s))return null;
  const k=continua&&!datos.inicio&&datos.fin?'inicio':/\b(?:desde|partiendo de|de)\s*$/.test(s.slice(0,t.desde))?'inicio':'fin';
  const problema=agregar(k,t);if(problema)return problema
 }else return pedir('conflicto','¿Qué dato debo cambiar, el inicial o el final?',datos);
 return resolver(datos,afirmacion,s)
}
