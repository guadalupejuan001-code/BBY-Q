// Programas de medición. Cada columna se lee en el orden de las filas.
// Todos los datos intermedios son enteros exactos o vectores no vacíos.
export const transformaciones41=Object.freeze([
 'delta','abs','neg','cuad','signo','acum','inv','centrar','prev','sig'
]);
export const reductores41=Object.freeze([
 'suma','media','bajo','alto','rango','primero','ultimo','longitud','mediana',
 'positivos','ceros','negativos','variacion','distintos','energia','ascensos',
 'descensos','cambios','racha','pico'
]);
export const binarios41=Object.freeze(['+','-','*','dist','min','max','/','%','>','==']);

// Una matriz es rectangular y densa. Se copia para independizar la medición
// de los métodos y propiedades adicionales del objeto de entrada.
export function matriz41(x){
 const msg='Se esperan de 1 a 256 filas de 1 a 16 canales con enteros entre −1000000 y 1000000.';
 if(!Array.isArray(x)||x.length<1||x.length>256)throw TypeError(msg);
 const copia=new Array(x.length);
 let ancho=0;
 for(let i=0;i<copia.length;i++){
  const fila=x[i];
  if(!Object.hasOwn(x,i)||!Array.isArray(fila)||fila.length<1||fila.length>16)throw TypeError(msg);
  if(i===0)ancho=fila.length;
  if(fila.length!==ancho)throw TypeError('Todas las filas deben tener el mismo número de canales.');
  const valores=new Array(ancho);
  for(let j=0;j<ancho;j++){
   const n=fila[j];
   if(!Object.hasOwn(fila,j)||!Number.isSafeInteger(n)||Math.abs(n)>1000000)throw TypeError(msg);
   valores[j]=n===0?0:n;
  }
  copia[i]=valores;
 }
 return copia;
}

// tipo = -1 para un escalar. En un vector, tipo indica cuántas filas pierde
// respecto a la matriz. Esto permite detectar longitudes incompatibles antes
// de disponer de muestras. La raíz ocupa el primer nivel.
function analizar41(a,soloEscalar){
 let cuenta=0;
 function entero(n){
  if(!Number.isSafeInteger(n))throw TypeError('Se esperaba un entero exacto.');
  return n===0?0:n;
 }
 function visitar(nodo,nivel){
  if(++cuenta>63||nivel>12)throw RangeError('El programa supera los 63 nodos o los 12 niveles.');
  const msg='Operador o aridad de instrumento inválidos.';
  if(!Array.isArray(nodo)||nodo.length<2||nodo.length>4)throw TypeError(msg);
  for(let i=0;i<nodo.length;i++)if(!Object.hasOwn(nodo,i))throw TypeError(msg);
  const op=nodo[0],izq=nodo[1];
  if(op==='c'||op==='k'){
   if(nodo.length!==2)throw TypeError(msg);
   const n=entero(izq);
   if(op==='c'&&(n<0||n>15))throw RangeError('El índice del canal debe estar entre 0 y 15.');
   return {ast:[op,n],tipo:op==='c'?0:-1};
  }
  if(op==='afin'&&nodo.length===4){
   const a=visitar(izq,nivel+1);
   if(a.tipo!==-1)throw TypeError('La transformación afín requiere un escalar.');
   return {ast:[op,a.ast,entero(nodo[2]),entero(nodo[3])],tipo:-1};
  }
  if(binarios41.includes(op)&&nodo.length===3){
   const a=visitar(izq,nivel+1),b=visitar(nodo[2],nivel+1);
   if(a.tipo!==b.tipo)throw TypeError('Se requieren dos escalares o dos vectores de igual longitud.');
   return {ast:[op,a.ast,b.ast],tipo:a.tipo};
  }
  if(nodo.length!==2||!(transformaciones41.includes(op)||reductores41.includes(op)))throw TypeError(msg);
  const a=visitar(izq,nivel+1);
  if(a.tipo===-1&&op!=='abs')throw TypeError('El operador '+op+' requiere un vector.');
  const recorte=op==='delta'||op==='prev'||op==='sig';
  const tipo=reductores41.includes(op)?-1:a.tipo+(recorte?1:0);
  return {ast:[op,a.ast],tipo};
 }
 const raiz=visitar(a,1);
 if(soloEscalar&&raiz.tipo!==-1)throw TypeError('La medición debe producir un escalar.');
 return raiz.ast;
}

export function validar41(a){return analizar41(a,false)}

function exacto41(n){
 if(!Number.isSafeInteger(n))throw RangeError('Desbordamiento del intervalo de enteros exactos.');
 return n===0?0:n;
}

// La división trunca hacia cero. El resto tiene el signo del dividendo.
// Las relaciones de orden e igualdad producen 1 o 0.
function combinar41(op,a,b){
 switch(op){
  case '+':return exacto41(a+b);
  case '-':return exacto41(a-b);
  case '*':return exacto41(a*b);
  case 'dist':return exacto41(Math.abs(a-b));
  case 'min':return Math.min(a,b)||0;
  case 'max':return Math.max(a,b)||0;
  case '/':case '%':
   if(b===0)throw RangeError('División por cero.');
   return exacto41(op==='/'?Math.trunc(a/b):a%b);
  case '>':return +(a>b);
  case '==':return +(a===b);
  default:throw TypeError('Operador binario inválido.');
 }
}

function aplicar41(op,a,b,d){
 if(op==='afin')return exacto41(exacto41(a*b)+d);
 if(!Array.isArray(a))return op==='abs'?Math.abs(a):combinar41(op,a,b);
 const n=a.length;
 if(b!==undefined){
  if(b.length!==n)throw RangeError('Los vectores deben tener igual longitud.');
  const r=new Array(n);
  for(let i=0;i<n;i++)r[i]=combinar41(op,a[i],b[i]);
  return r;
 }
 let s=0;
 switch(op){
  case 'primero':return a[0]||0;
  case 'ultimo':return a[n-1]||0;
  case 'longitud':return n;
  case 'suma':case 'media':
   for(let i=0;i<n;i++)s=exacto41(s+a[i]);
   return op==='media'?Math.trunc(s/n)||0:s;
  case 'bajo':case 'alto':case 'rango':{
   let min=a[0],max=a[0];
   for(let i=1;i<n;i++){if(a[i]<min)min=a[i];if(a[i]>max)max=a[i]}
   if(op==='rango')return exacto41(max-min);
   return (op==='bajo'?min:max)||0;
  }
  case 'mediana':return a.slice().sort((x,y)=>x-y)[(n-1)>>1]||0;
  case 'distintos':return new Set(a).size;
  case 'positivos':for(let i=0;i<n;i++)s+=+(a[i]>0);return s;
  case 'ceros':for(let i=0;i<n;i++)s+=+(a[i]===0);return s;
  case 'negativos':for(let i=0;i<n;i++)s+=+(a[i]<0);return s;
  case 'variacion':for(let i=1;i<n;i++)s=exacto41(s+Math.abs(a[i]-a[i-1]));return s;
  case 'energia':for(let i=0;i<n;i++)s=exacto41(s+a[i]*a[i]);return s;
  case 'ascensos':for(let i=1;i<n;i++)s+=+(a[i]>a[i-1]);return s;
  case 'descensos':for(let i=1;i<n;i++)s+=+(a[i]<a[i-1]);return s;
  case 'cambios':for(let i=1;i<n;i++)s+=+(a[i]!==a[i-1]);return s;
  case 'racha':{
   let actual=1,mejor=1;
   for(let i=1;i<n;i++){
    actual=a[i]===a[i-1]?actual+1:1;
    if(actual>mejor)mejor=actual;
   }
   return mejor;
  }
  case 'pico':for(let i=0;i<n;i++)s=Math.max(s,Math.abs(a[i]));return s;
 }
 // delta[i] = a[i+1] − a[i]. prev y sig dan los dos términos de
 // cada par consecutivo. Ningún operador puede producir un vector vacío.
 const recorta=op==='prev'||op==='sig'||op==='delta';
 if(recorta&&n<2)throw RangeError('La operación dejaría el vector vacío.');
 const r=new Array(recorta?n-1:n);
 switch(op){
  case 'delta':for(let i=0;i<n-1;i++)r[i]=exacto41(a[i+1]-a[i]);break;
  case 'prev':for(let i=0;i<n-1;i++)r[i]=a[i]||0;break;
  case 'sig':for(let i=0;i<n-1;i++)r[i]=a[i+1]||0;break;
  case 'abs':for(let i=0;i<n;i++)r[i]=Math.abs(a[i]);break;
  case 'neg':for(let i=0;i<n;i++)r[i]=-a[i]||0;break;
  case 'cuad':for(let i=0;i<n;i++)r[i]=exacto41(a[i]*a[i]);break;
  case 'signo':for(let i=0;i<n;i++)r[i]=Math.sign(a[i])||0;break;
  case 'acum':for(let i=0;i<n;i++){s=exacto41(s+a[i]);r[i]=s}break;
  case 'inv':for(let i=0;i<n;i++)r[i]=a[n-i-1]||0;break;
  case 'centrar':for(let i=0;i<n;i++)r[i]=exacto41(a[i]-a[0]);break;
  default:throw TypeError('Transformación inválida.');
 }
 return r;
}

// Interfaz para combinar resultados ya calculados. La operación afín acepta
// tanto (op, valor, [multiplicador, desplazamiento]) como los dos enteros sueltos.
function operando41(a){
 if(Number.isSafeInteger(a))return false;
 if(!Array.isArray(a)||a.length<1||a.length>256)throw TypeError('Se esperaba un entero o un vector de 1 a 256 enteros.');
 for(let i=0;i<a.length;i++)if(!Object.hasOwn(a,i)||!Number.isSafeInteger(a[i]))throw TypeError('Vector de enteros inválido.');
 return true;
}

export function operar41(op,A,B,d){
 if(op==='afin'){
  if(Array.isArray(B)&&B.length===2&&arguments.length===3){d=B[1];B=B[0]}
  if(arguments.length>4||!Number.isSafeInteger(A)||!Number.isSafeInteger(B)||!Number.isSafeInteger(d))
   throw TypeError('Se requieren un escalar, un multiplicador y un desplazamiento enteros.');
  return aplicar41(op,A,B,d);
 }
 if(arguments.length>3)throw TypeError('Demasiados operandos.');
 const vector=operando41(A);
 if(binarios41.includes(op)){
  if(vector!==operando41(B))throw TypeError('No se pueden mezclar vectores y escalares.');
 }else{
  if(B!==undefined||!(transformaciones41.includes(op)||reductores41.includes(op)))throw TypeError('Operador o aridad inválidos.');
  if(!vector&&op!=='abs')throw TypeError('Se requiere un vector.');
 }
 return aplicar41(op,A,B);
}

// Ruta interna rápida. El árbol y la matriz deben estar validados de antemano.
// Se conservan las comprobaciones que dependen de los datos durante el cálculo.
export function calcular41(a,x){
 const op=a[0],hijo=a[1];
 if(op==='k')return hijo;
 if(op==='c'){
  if(hijo>=x[0].length)throw RangeError('El canal no está presente en la matriz.');
  const columna=new Array(x.length);
  for(let i=0;i<x.length;i++)columna[i]=x[i][hijo];
  return columna;
 }
 const v=calcular41(hijo,x);
 if(op==='afin')return aplicar41(op,v,a[2],a[3]);
 return aplicar41(op,v,a.length===3?calcular41(a[2],x):undefined);
}

export function medir41(a,x){return calcular41(analizar41(a,true),matriz41(x))}

const etiquetas41={
 delta:'diferencias consecutivas',signo:'signo',acum:'suma acumulada',inv:'orden inverso',
 centrar:'restar el primero',prev:'sin el último',sig:'sin el primero',
 suma:'suma',media:'media truncada',bajo:'mínimo',alto:'máximo',rango:'rango',
 primero:'primero',ultimo:'último',longitud:'longitud',mediana:'mediana inferior',
 positivos:'cantidad de positivos',ceros:'cantidad de ceros',negativos:'cantidad de negativos',
 variacion:'variación total',distintos:'cantidad de valores distintos',energia:'suma de cuadrados',
 ascensos:'ascensos',descensos:'descensos',cambios:'cambios',racha:'racha más larga de iguales',
 pico:'máximo absoluto',min:'mínimo',max:'máximo','/':'cociente truncado','%':'resto'
};
const simbolos41={'+':'+','-':'−','*':'·','>':'>','==':'='};
export function forma41(a){
 function mostrar([op,hijo,b,d]){
  if(op==='c')return 'canal '+(hijo+1);
  if(op==='k')return hijo<0?'('+hijo+')':String(hijo);
  const u=mostrar(hijo);
  if(op==='afin')return '('+b+' · '+u+(d<0?' − '+(-d):' + '+d)+')';
  if(op==='abs')return '|'+u+'|';
  if(op==='neg')return '−('+u+')';
  if(op==='cuad')return '('+u+')²';
  if(!b)return etiquetas41[op]+'('+u+')';
  const v=mostrar(b);
  if(op==='dist')return '|'+u+' − '+v+'|';
  if(simbolos41[op])return '('+u+' '+simbolos41[op]+' '+v+')';
  return etiquetas41[op]+'('+u+', '+v+')';
 }
 return mostrar(validar41(a));
}

// El código queda cerrado sobre un árbol normalizado, sin interpolar nombres
// de usuario. El camino de ejecución es el mismo que en medir41.
export function exportar41(a){
 const datos=JSON.stringify(analizar41(a,true));
 return [
  'function instrumento41(x){',"'use strict';",matriz41.toString(),exacto41.toString(),
  combinar41.toString(),aplicar41.toString(),calcular41.toString(),
  'return calcular41('+datos+',matriz41(x));','}'
 ].join('\n');
}
