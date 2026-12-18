import {texto28} from './selector28.mjs';
import {lista} from './motor15.mjs';
import {nombre28} from './proyecto28.mjs';
import {proponer27,calcular27,formula27} from './hipotesis27.mjs';
// Analizador de expresiones aritméticas. No expone funciones ni propiedades del anfitrión.
export function expresion28(s,id='x'){
 const toks=s.match(/\d+|[A-Za-z_]\w*|\*\*|\/\/|==|!=|>=|<=|\S/g)??[];
 if(!toks.length||toks.length>60)throw Error('Necesito una expresión de hasta 60 símbolos.');
 let pos=0;const levels={'==':1,'!=':1,'>':1,'<':1,'>=':1,'<=':1,'+':2,'-':2,'*':3,'%':3,'//':3,'**':5};
 function expr(min){
  let u=toks[pos++],e;
  if(u===id)e=x=>x;
  else if(/^\d+$/.test(u)&&+u<=1e9)e=()=>+u;
  else if(u==='-'){const f=expr(4);e=x=>-f(x)}
  else if(u==='('){e=expr(1);if(toks[pos++]!==')')throw Error('Falta cerrar un paréntesis.')}
  else throw Error('Solo interpreto enteros, la variable declarada y operadores aritméticos o relacionales.');
  while(Object.hasOwn(levels,toks[pos])&&levels[toks[pos]]>=min){
   const a=e,op=toks[pos++],j=levels[op],b=expr(op==='**'?j:j+1);
   e=x=>{const l=a(x),r=b(x);if(typeof l!=='number'||typeof r!=='number')throw Error('Separa las comparaciones encadenadas.');
    if((op==='%'||op==='//')&&r===0)throw Error('División por cero para '+id+' = '+x+'.');
    if(op==='**'&&(r<0||r>8))throw Error('Admito exponentes de 0 a 8.');
    const y=op==='+'?l+r:op==='-'?l-r:op==='*'?l*r:op==='**'?l**r:op==='//'?Math.floor(l/r):op==='%'?l-r*Math.floor(l/r):op==='>'?l>r:op==='<'?l<r:op==='>='?l>=r:op==='<='?l<=r:op==='!='?l!==r:l===r;
    if(typeof y==='number'&&!Number.isSafeInteger(y))throw Error('Se sale de la aritmética entera segura.');return y}
  }return e
 }
 const f=expr(1);if(pos!==toks.length)throw Error('Hay operadores que no puedo interpretar.');return f
}
function python(q,h){
 const s=q.replaceAll('\x60','').trim(),def=s.match(/\bdef\s+([A-Za-z_]\w*)\s*\(\s*([A-Za-z_]\w*)\s*\)\s*:\s*return\s+\2\[\s*(-?\d+)\s*\](?!\s*[-+*%\/\[])/);
 if(def){
  const [,fn,v,i]=def,k=+i;
  if(nombre28('def '+fn)!==fn||nombre28('def '+v)!==v||Math.abs(k)>4095)throw Error('Prueba nombres de variables sencillos y un índice pequeño.');
  const nr=k<0?-k:k+1;
  const vacio=/dev(?:olver|uelva|uelve) (?:un )?(?:0|cero)/i.test(s)?'0':'None';
  return ['acceso por índice','Con [] no existe el índice '+k+'. Python lanza IndexError porque el acceso requiere al menos '+nr+' elemento'+(nr===1?'':'s')+'.','def '+fn+'('+v+'):\n    return '+v+'['+k+'] if len('+v+') >= '+nr+' else '+vacio+'\n\nassert '+fn+'([]) '+(vacio==='None'?'is None':'== 0')+'\nassert '+fn+'([7] * '+nr+') == 7','Probé por separado la condición de existencia del índice y el valor que se pide cuando falta.']
 }
 const start=s.match(/\bsum\s*\(/);
 if(!start&&!(h.suma&&/^(?:(?:ahora |y )?(?:si )?(?:\w+\s*(?:=|vale|es)\s*)?)\[/i.test(s)))return null;
 let forma=h.suma;
 if(start){
  h.suma=null;let pos=start.index+start[0].length,l=1,end=pos;
  for(;end<s.length&&l;end++)l+=s[end]==='('?1:s[end]===')'?-1:0;
  const m=!l&&s.slice(pos,end-1).match(/^\s*(.+?)\s+for\s+([A-Za-z_]\w*)\s+in\s+([A-Za-z_]\w*|\[[,\s\d-]*\])(?:\s+if\s+(.+?))?\s*$/);
  if(!m||/^\s*[-+*/%]/.test(s.slice(end)))throw Error('Puedo evaluar sum(expresión for variable in lista if condición) con enteros.');
  forma={expr:m[1],v:m[2],xs:m[3],cond:m[4]||'1'}
 }
 const {expr,v,xs,cond}=forma,f=expresion28(expr,v),g=expresion28(cond,v);
 const inline=xs.startsWith('[');
 const listas=s.match(/\[\s*(?:-?\d+(?:\s*,\s*-?\d+)*)?\s*\]/g)||[];
 const asignado=!inline&&s.match(new RegExp('\\b'+xs+'\\s*(?:(?:vale|es|=|toma|contiene)\\s*)?(\\[[\\d,\\s-]*\\])'));
 const datos=inline?xs:asignado?.[1]||(!start&&listas.length===1?listas[0]:null);h.suma=forma;
 if(!datos)return ['comprensión de Python','¿Qué valores tiene '+xs+'? Pasa una lista de enteros para calcular la suma.'];
 const a=lista(JSON.parse(datos)),b=a.filter(g),c=b.map(x=>+f(x)),r=c.reduce((a,x)=>{if(!Number.isSafeInteger(a+x))throw Error('La suma excede la precisión segura.');return a+x},0);
 const par=cond.replace(/\s/g,'')===v+'%2==0'?' (pares)':cond.replace(/\s/g,'')===v+'%2==1'?' (impares)':'';
 const fmt=t=>t.length>14?JSON.stringify(t.slice(0,14))+' …':JSON.stringify(t);
 return ['comprensión de Python','El resultado es '+r+'.','La condición '+cond+par+' selecciona '+fmt(b)+'. Al aplicar '+expr+' obtengo '+fmt(c)+'. '+(c.length<=14&&c.length?c.join(' + ')+' = '+r+'.':!c.length?'La suma vacía es 0.':''),'Filtré antes de transformar. Solo evalué operaciones enteras de la expresión.']
}
export function sql28(q){
 const t=texto28(q);
 if(!/\bsql\b|tabla \w+\s*\(/.test(t)||!/suma|sum\(|promedio|media|conteo|cuenta|maximo|minimo/.test(t))return null;
 const m=q.match(/(?:tabla\s+|de\s+|^|\s)([A-Za-z_]\w*)\s*\(\s*([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)+)\s*\)/i);
 if(!m)throw Error('Dime el esquema con tabla(grupo, valor) y la condición para los grupos.');
 const cols=m[2].split(/\s*,\s*/),cl=q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().split(')').slice(1).join(')');
 const medida=t.replace(/\b(?:como|al) (?:maximo|minimo)\b/g,'');
 const agg=/promedio|media\b/.test(medida)?'AVG':/suma|sum\(/.test(medida)?'SUM':/maximo/.test(medida)?'MAX':/minimo/.test(medida)?'MIN':'COUNT';
 const explicit=cl.match(/(?:agrup\w* por|para cada|por cada|por) (?:la |el )?(\w+)/)?.[1],norm=s=>s.toLowerCase().replace(/s$/,'');
 const is=word=>cols.find(x=>word&&norm(x)===norm(word));
 const target=cl.match(/(?:suma|sum|media|promedio|maximo|minimo)(?:\s+(?:de|del))?(?:\s+los)?[\s(]+(\w+)/)?.[1];
 const valor=is(target),grupo=is(explicit)||cols.find(x=>x!==valor&&cl.split(/\W+/).some(w=>norm(x)===norm(w)))||(cols.length===2?cols.find(x=>x!==valor):null);
 const col=valor||(cols.length===2?cols.find(x=>x!==grupo):null);
 if(!grupo||agg!=='COUNT'&&(!col||grupo===col))throw Error('Indica la columna de agrupación y la medida que debo agregar.');
 const cmp=cl.match(/(>=|<=|>|<|al menos|como minimo|como maximo|no (?:supere|supera)|super\w*|exced\w*|mayor(?:es)? (?:que|a)|mas de|menor(?:es)? (?:que|a)|menos de|inferior a|por encima de|por debajo de)\s*(?:los\s+)?(-?\d+(?:\.\d+)?)/);
 if(!cmp||/distint|distinct|where|entre |unir|join|exclu/.test(cl))throw Error('Precisa una sola comparación sobre el valor agregado de cada grupo.');
 const signo=/^(?:>=|al menos|como minimo)/.test(cmp[1])?'>=':/^(?:<=|como maximo|no )/.test(cmp[1])?'<=':/^(?:<|menor|menos|inferior|por debajo)/.test(cmp[1])?'<':'>';
 const quoted=s=>/^(?:group|order|limit|index|values|select|from|as|by|table|where|date|key|count|total|having|join|union|default|when|case|end|desc|asc|and|or|not|null|user|sum|name|value)$/i.test(s)?'"'+s+'"':s;
 const g=quoted(grupo),func=agg+'('+(agg==='COUNT'?'*':quoted(col))+')';
 return ['agregación SQL','Agrupo por '+grupo+' y aplico el umbral al conjunto de cada grupo.','SELECT '+g+', '+func+' AS resultado\nFROM '+quoted(m[1])+'\nGROUP BY '+g+'\nHAVING '+func+' '+signo+' '+cmp[2]+';','HAVING comprueba el agregado después de agrupar. Un filtro sobre filas individuales perdería grupos que superan el umbral al combinar sus filas.']
}
export function verbal28(q,h){
 const n=texto28(q);
 if(/\b(sum\s*\(|def\s+\w+)|^\[/.test(q)||h.suma&&q.includes('[')){const y=python(q,h);if(y)return y}
 const sql=sql28(q);if(sql)return sql;
 const m=n.replace(/al cuadrado/g,'**2').replace(/al cubo/g,'**3').replace(/²/g,'**2').replace(/\^/g,'**').replace(/(\d)x/g,'$1*x').match(/(?:^| )([0-9x*+\-/()% ]*x[0-9x*+\-/()% ]*) o ([0-9x*+\-/()% ]*x[0-9x*+\-/()% ]*)/);
 if(m&&/disting|diferenc|separar|probari|prueba|discrimin|descartar|medir/.test(n)){
  const [a,b]=m.slice(1).map(x=>x.trim()),f=expresion28(a),g=expresion28(b),vistos=new Set((n.split(m[0]).at(-1).split(/que numero|que entrada|que valor/)[0].match(/-?\d+/g)||[]).map(Number));
  for(const x of [2,3,-1,0,1,4,-2,5,6,7,8,9,10]){
   if(vistos.has(x))continue;
   let y,z;try{y=f(x);z=g(x)}catch{continue}
   if(y!==z)return ['experimento discriminante','Probaría x = '+x+'.',a+' devuelve '+y+' y '+b+' devuelve '+z+'. Si observas otro valor, descarta las dos.','Elegí una entrada no medida donde las dos predicciones difieren.']
  }
  return ['experimento discriminante','Estas fórmulas coinciden en las entradas nuevas que probé. Necesito otra prueba o ampliar el dominio.']
 }
 const fuente=q.split(/\b(?:predice|estima|extrapola|pronostica|predecir|cu[aá]nto|qu[eé] (?:valor|salida)|calcula)\b/i)[0];
 let pares=[...fuente.matchAll(/(-?\d+)\s+(?:para|cuando\s+x\s*=|al recibir|con entrada)\s+(-?\d+)/gi)].map(m=>[+m[2],+m[1]]);
 for(const m of fuente.matchAll(/(-?\d+)\s*(?:→|->|=>|da|produce|devuelve)\s*(-?\d+)|\bf\(\s*(-?\d+)\s*\)\s*=\s*(-?\d+)/gi))pares.push([+(m[1]??m[3]),+(m[2]??m[4])]);
 const pred=n.match(/(?:predice|predecir|calcula|cuanto|salida|daria|resulta|valor|y si)\b.*?(?:para |con |x\s*=\s*|f\(|en |al recibir )(-?\d+)/)||n.match(/(?:para|con|en|x\s*=|f\()\s*(-?\d+)\)?$/);
 if(pares.length<3&&!(h.pares&&/^(?:y |ahora |entonces |predice|corrijo|me equivoque|agrega|para |prueba |calcula )/.test(n)&&(pares.length||pred)))return null;
 if(pares.length<3){
  const anteriores=h.pares;
  if(/corrijo|me equivoque/.test(n))pares=[...anteriores.filter(([x])=>!pares.some(e=>e[0]===x)),...pares];else pares=anteriores.concat(pares)
 }
 const prop=proponer27(pares);h.pares=pares;
 if(!prop.mejor)return ['búsqueda de reglas','No encontré una regla compatible en mi familia de fórmulas. Revisa las observaciones o amplía la familia.'];
 const x=pred?+pred[1]:null,ley=formula27(prop.mejor);
 const texto=x!=null&&Math.abs(x)<=1000?' Para x = '+x+' predigo '+calcular27(prop.mejor,x)+'.'+(Math.abs(x)>24?' Es extrapolación.':''):'';
 return ['inferencia numérica','Una regla sencilla es f(x) = '+ley+'.'+texto,'No es la única explicación posible. '+(prop.n>1?'Encontré '+prop.n+' comportamientos compatibles. Otra fórmula es '+formula27(prop.segunda)+'. Probaría x = '+prop.proxima.x+' para separar candidatos.':'Es la única en la familia y el dominio que comparé. Fuera de ellos pueden existir otras.'),'Contrasté '+prop.intentos+' combinaciones con '+pares.length+' observaciones. Cualquier múltiplo del producto de (x − entrada) se anula en todos los puntos observados.']
}
