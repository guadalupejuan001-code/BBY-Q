// Lenguaje de programas puros. Los únicos datos serializables son índices,
// enteros exactos y operadores de aridad fija.
import {atributos29,rasgos29} from './formula29.mjs';
import {nombresGeometricos40,rasgosGeometricos40} from './espacio40.mjs';

export const nombres40=Object.freeze([...atributos29,...nombresGeometricos40,
 'segundo','tercero','cuarto','penúltimo','antepenúltimo','cuarto desde el final'
]);
export const unarios40=Object.freeze(['abs','neg','cuad','signo','raiz','raizTecho','raizRedondeo','~']);
export const binarios40=Object.freeze([
 '+','-','*','/','%','min','max','dist','**','mcd','mcm',
 '==','!=','<','<=','>','>=','&','|','^','<<','>>','>>>',
 'piso','techo','redondeo','euclideo','restoPiso','restoTecho','restoRedondeo','mod'
]);
export const conmutativos40=new Set(['+','*','min','max','dist','mcd','mcm','==','!=','&','|','^']);

function entrada40(xs){
 const msg='Usa una lista de hasta 64 enteros entre −512 y 512.';
 if(!Array.isArray(xs)||xs.length>64)throw TypeError(msg);
 const x=[];
 for(let i=0;i<xs.length;i++){
  const n=xs[i];
  if(!Object.hasOwn(xs,i)||!Number.isSafeInteger(n)||Math.abs(n)>512)throw TypeError(msg);
  x.push(n===0?0:n);
 }
 return x;
}

export function rasgos40(xs){
 const x=entrada40(xs);
 // Posiciones simétricas desde los dos extremos. Un índice ausente vale cero.
 return rasgos29(x).concat(rasgosGeometricos40(x),x[1]??0,x[2]??0,x[3]??0,x.at(-2)??0,x.at(-3)??0,x.at(-4)??0);
}

// Ruta de búsqueda. No crea objetos, no lanza y no usa coerciones sobre los
// argumentos. NaN se propaga incluso con comparaciones, bits y exponente cero.
export function operar40(op,a,b){
 if(!Number.isSafeInteger(a))return NaN;
 let r;
 switch(op){
  case 'abs':return Math.abs(a);
  case 'neg':return a===0?0:-a;
  case 'cuad':r=a*a;return Number.isSafeInteger(r)?r:NaN;
  case 'signo':return a===0?0:a>0?1:-1;
  case 'raiz':case 'raizTecho':case 'raizRedondeo':{
   if(a<0)return NaN;
   if(a===0)return 0;
   // sqrt puede redondear hasta el cuadrado siguiente antes del piso.
   let n=Math.floor(Math.sqrt(a));
   if(n*n>a)n--;
   const resto=a-n*n;
   if(op==='raiz')return n;
   return n+(resto>(op==='raizTecho'?0:n)?1:0);
  }
  case '~':return a>=-2147483648&&a<=4294967295?~a:NaN;
 }
 if(!Number.isSafeInteger(b))return NaN;
 switch(op){
  case '+':r=a+b;break;
  case '-':r=a-b;break;
  case '*':r=a*b;break;
  case 'min':r=Math.min(a,b);break;
  case 'max':r=Math.max(a,b);break;
  case 'dist':r=Math.abs(a-b);break;
  case '/':if(!b)return NaN;r=Math.trunc(a/b);break;
  case '%':if(!b)return NaN;r=a%b;break;
  case 'piso':if(!b)return NaN;r=Math.floor(a/b);break;
  case 'techo':if(!b)return NaN;r=Math.ceil(a/b);break;
  case 'euclideo':if(!b)return NaN;r=b>0?Math.floor(a/b):Math.ceil(a/b);break;
  case 'mod':if(!b)return NaN;r=a%b;if(r<0)r+=Math.abs(b);break;
  case 'restoPiso':case 'restoTecho':{
   if(!b)return NaN;
   r=a%b;
   if(r!==0&&((r<0)!==(b<0))===(op==='restoPiso'))r+=op==='restoPiso'?b:-b;
   break;
  }
  case 'redondeo':case 'restoRedondeo':{
   if(!b)return NaN;
   // Comparar el resto evita que el cociente aproximado simule un empate.
   // En un empate exacto se elige el entero superior, como en Math.round.
   const resto=a%b,d=Math.abs(resto),otra=Math.abs(b)-d,positivo=(a<0)===(b<0);
   const paso=d>otra||(d===otra&&positivo)?(positivo?1:-1):0;
   r=op==='redondeo'?Math.trunc(a/b)+paso:resto-paso*b;
   break;
  }
  case '**':{
   if(b<0||b>53)return NaN;
   // Multiplicación entera por cuadrados sucesivos. Por convenio 0^0 = 1.
   r=1;
   while(b>0){
    if(b&1){r*=a;if(!Number.isSafeInteger(r))return NaN}
    b>>>=1;
    if(b){a*=a;if(!Number.isSafeInteger(a))return NaN}
   }
   break;
  }
  case 'mcd':case 'mcm':{
   let x=Math.abs(a),y=Math.abs(b);
   while(y!==0){const t=x%y;x=y;y=t}
   r=op==='mcd'?x:x===0?0:Math.abs((a/x)*b);
   break;
  }
  case '==':return +(a===b);
  case '!=':return +(a!==b);
  case '<':return +(a<b);
  case '<=':return +(a<=b);
  case '>':return +(a>b);
  case '>=':return +(a>=b);
  // Palabras de 32 bits, con o sin signo de entrada. Los desplazamientos
  // descartan los bits que salen de la palabra. Sólo >>> devuelve sin signo.
  case '&':case '|':case '^':
   if(a< -2147483648||a>4294967295||b< -2147483648||b>4294967295)return NaN;
   return op==='&'?a&b:op==='|'?a|b:a^b;
  case '<<':case '>>':case '>>>':
   if(a< -2147483648||a>4294967295||b<0||b>31)return NaN;
   return op==='<<'?a<<b:op==='>>'?a>>b:a>>>b;
  default:return NaN;
 }
 return Number.isSafeInteger(r)?(r===0?0:r):NaN;
}

// La raíz está en el nivel 0. Copiar cada nodo descarta propiedades ajenas
// al formato y evita serializar métodos toJSON de objetos recibidos.
export function validar40(ast){
 let nodos=0;
 function visitar(a,nivel){
  const msg='Programa inválido. Se admiten hasta 127 nodos y 16 niveles bajo la raíz.';
  if(nivel>16||++nodos>127||!Array.isArray(a)||!Object.hasOwn(a,0)||!Object.hasOwn(a,1))throw TypeError(msg);
  const op=a[0],t=a[1];
  if(op==='f'||op==='k'){
   if(a.length!==2||!Number.isSafeInteger(t)||(op==='f'&&(t<0||t>=nombres40.length)))throw TypeError(msg);
   return [op,t===0?0:t];
  }
  if(a.length===2&&unarios40.includes(op))return [op,visitar(t,nivel+1)];
  if(a.length===3&&binarios40.includes(op)&&Object.hasOwn(a,2))return [op,visitar(t,nivel+1),visitar(a[2],nivel+1)];
  throw TypeError(msg);
 }
 return visitar(ast,0);
}

function resolver40(ast,vector){
 const op=ast[0],t=ast[1];
 if(op==='k')return t;
 if(op==='f')return vector[t];
 const a=resolver40(t,vector);
 const r=operar40(op,a,ast.length===3?resolver40(ast[2],vector):undefined);
 if(!Number.isSafeInteger(r))throw RangeError('Operación fuera de dominio o desbordamiento en '+op+'.');
 return r;
}

export function computar40(ast,xs,vector=rasgos40(xs)){
 if(arguments.length>=3){
  entrada40(xs);
  if(!Array.isArray(vector)||vector.length!==nombres40.length)throw TypeError('Vector de rasgos inválido.');
  for(let i=0;i<vector.length;i++)if(!Number.isSafeInteger(vector[i]))throw TypeError('Vector de rasgos inválido.');
 }
 return resolver40(validar40(ast),vector);
}

const funciones40=Object.freeze({
 signo:'signo',raiz:'raíz entera',raizTecho:'techo de la raíz',raizRedondeo:'raíz redondeada',
 min:'mín',max:'máx',mcd:'mcd',mcm:'mcm','/':'cociente truncado','%':'resto truncado',
 piso:'cociente inferior',techo:'cociente superior',redondeo:'cociente redondeado',euclideo:'cociente euclídeo',
 restoPiso:'resto del cociente inferior',restoTecho:'resto del cociente superior',
 restoRedondeo:'resto del cociente redondeado',mod:'resto euclídeo',
 '~':'complemento de bits','&':'Y de bits','|':'O de bits','^':'O exclusiva de bits',
 '<<':'desplazamiento a la izquierda','>>':'desplazamiento con signo a la derecha','>>>':'desplazamiento sin signo a la derecha'
});
const signos40={'+':'+','-':'−','*':'·','**':'^','==':'=','!=':'≠','<':'<','<=':'≤','>':'>','>=':'≥'};
export function forma40(ast){
 function mostrar([op,t,b]){
  if(op==='f')return nombres40[t];
  if(op==='k')return t<0?'('+t+')':String(t);
  const u=mostrar(t);
  if(op==='cuad')return '('+u+')²';
  if(op==='neg')return '−('+u+')';
  if(op==='abs')return '|'+u+'|';
  if(!b)return funciones40[op]+'('+u+')';
  const v=mostrar(b);
  if(op==='dist')return '|'+u+' − '+v+'|';
  if(funciones40[op])return funciones40[op]+'('+u+', '+v+')';
  return '('+u+' '+signos40[op]+' '+v+')';
 }
 return mostrar(validar40(ast));
}

// La única parte variable del programa es un árbol JSON ya normalizado.
// Se incluyen las mismas funciones de cálculo que se usan en el intérprete.
export function exportar40(ast){
 const datos=JSON.stringify(validar40(ast));
 return [
  'function programa40(xs){',"'use strict';",entrada40.toString(),
  'const entrada29=entrada40;',rasgos29.toString(),rasgosGeometricos40.toString(),rasgos40.toString(),
  operar40.toString(),resolver40.toString(),
  'return resolver40('+datos+',rasgos40(xs));','}'
 ].join('\n');
}
