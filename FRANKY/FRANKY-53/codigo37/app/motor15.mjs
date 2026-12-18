import {buscarPrograma,meta,genesisValor} from './traductor15.mjs';
// IR de programas sobre listas. Inferencia por ejecución y búsqueda en anchura.
import {predecir,exigir} from './deduccion14.mjs';
import {run} from './genesis13.mjs';
export const operaciones={
 pares:'conservar los pares',impares:'conservar los impares',positivos:'conservar los positivos',negativos:'conservar los negativos',ceros:'conservar los ceros',sinCeros:'quitar los ceros',
 mayores:'conservar los mayores que #',menores:'conservar los menores que #',desde:'conservar los valores de al menos #',hasta:'conservar los valores de hasta #',multiplos:'conservar los múltiplos de #',
 doble:'duplicar cada valor',triple:'triplicar cada valor',cuadrado:'elevar al cuadrado',absoluto:'tomar el valor absoluto',opuesto:'cambiar el signo',sumarK:'sumar # a cada valor',porK:'multiplicar cada valor por #',modulo:'tomar el residuo módulo #',
 unicos:'eliminar repetidos conservando el orden',asc:'ordenar de menor a mayor',desc:'ordenar de mayor a menor',invertir:'invertir el orden',deltas:'calcular las diferencias consecutivas',acumular:'calcular las sumas parciales',tomar:'tomar los primeros # elementos',saltar:'omitir los primeros # elementos',comprimir:'quitar repeticiones consecutivas',maximos:'calcular los máximos acumulados',
 suma:'sumar los valores',cuenta:'contar los elementos',min:'obtener el mínimo',max:'obtener el máximo',primero:'obtener el primero',ultimo:'obtener el último',rango:'restar el mínimo al máximo',racha:'medir la racha más larga de valores iguales',mcd:'obtener el máximo común divisor'
};
export const finales=new Set(['suma','cuenta','min','max','primero','ultimo','rango','racha','mcd']);
const num=(v,max=1e9)=>{exigir(Number.isSafeInteger(v)&&Math.abs(v)<=max,'Se requiere un entero de magnitud máxima '+max+'.');return v};
export function lista(v,limit=4096){
 exigir(Array.isArray(v)&&v.length<=limit,'Usa una lista de hasta '+limit+' enteros.');return v.map(x=>num(x))
}
export function validar(p){
 exigir(p&&typeof p==='object','Falta el programa.');
 if(p.genesis){exigir(!p.ley&&!p.ops);buscarPrograma(p.genesis);return p}
 if(p.ley){
   const l=p.ley;exigir(!p.ops&&Object.keys(l).every(k=>['a','b','c','modulo','tope'].includes(k)));
   num(l.a,1e6);num(l.b,1e6);
   for(const k of ['c','modulo','tope'])if(Object.hasOwn(l,k))num(l[k],1e6);
   if(l.modulo!=null)exigir(l.modulo>=2&&l.modulo<=512&&l.tope==null);
   return p
 }
 exigir(Array.isArray(p.ops)&&p.ops.length>0&&p.ops.length<=12,'Compón de 1 a 12 operaciones.');
 for(const [i,s]of p.ops.entries()){
   exigir(s&&typeof s.op==='string'&&Object.hasOwn(operaciones,s.op),'Operación no reconocida.');
   if(operaciones[s.op].includes('#')){
     num(s.k,1000000);
     if(['multiplos','modulo'].includes(s.op))exigir(s.k>0,'El divisor debe ser positivo.');
     if(['tomar','saltar'].includes(s.op))exigir(s.k>=0&&s.k<=4096,'El tamaño de un tramo debe estar entre 0 y 4096.')
   }else exigir(s.k===undefined,'Esta operación no tiene parámetro.');
   exigir(!finales.has(s.op)||i===p.ops.length-1,'Una operación que produce un solo valor debe ir al final.')
 }
 return p
}
export function descripcion(p){
 validar(p);
 if(p.genesis){const m=meta(p.genesis);return m.key+' · '+m.nombre+' · ['+m.campos.join(', ')+'] · '+m.min+' a '+m.max+(m.condicion?' · '+m.condicion:'')}
 if(p.ley)return 'usar la ley de REVERSE 14 '+JSON.stringify(p.ley);
 return p.ops.map(s=>operaciones[s.op].replace('#',String(s.k))).join(' → ')
}
function paso(a,{op,k}){
 switch(op){
 case 'pares':return a.filter(x=>x%2===0);
 case 'impares':return a.filter(x=>x%2!==0);
 case 'positivos':return a.filter(x=>x>0);
 case 'negativos':return a.filter(x=>x<0);
 case 'ceros':return a.filter(x=>x===0);
 case 'sinCeros':return a.filter(x=>x!==0);
 case 'mayores':return a.filter(x=>x>k);
 case 'menores':return a.filter(x=>x<k);
 case 'desde':return a.filter(x=>x>=k);
 case 'hasta':return a.filter(x=>x<=k);
 case 'multiplos':return a.filter(x=>x%k===0);
 case 'doble':return a.map(x=>num(2*x));
 case 'triple':return a.map(x=>num(3*x));
 case 'cuadrado':return a.map(x=>num(x*x));
 case 'absoluto':return a.map(Math.abs);
 case 'opuesto':return a.map(x=>-x);
 case 'sumarK':return a.map(x=>num(x+k));
 case 'porK':return a.map(x=>num(x*k));
 case 'modulo':return a.map(x=>(x%k+k)%k);
 case 'unicos':return [...new Set(a)];
 case 'asc':return [...a].sort((x,y)=>x-y);
 case 'desc':return [...a].sort((x,y)=>y-x);
 case 'invertir':return [...a].reverse();
 case 'deltas':return a.slice(1).map((x,i)=>num(x-a[i]));
 case 'acumular':{let s=0;return a.map(x=>num(s+=x))}
 case 'maximos':{let m=-Infinity;return a.map(x=>m=Math.max(m,x))}
 case 'tomar':return a.slice(0,k);
 case 'saltar':return a.slice(k);
 case 'comprimir':return a.filter((x,i)=>!i||x!==a[i-1]);
 case 'suma':return num(a.reduce((s,x)=>s+x,0));
 case 'cuenta':return a.length;
 case 'min':return a.length?Math.min(...a):0;
 case 'max':return a.length?Math.max(...a):0;
 case 'primero':return a[0]??0;
 case 'ultimo':return a.at(-1)??0;
 case 'rango':return a.length?num(Math.max(...a)-Math.min(...a)):0;
 case 'racha':{let r=0,b=0;a.forEach((v,i)=>{r=i&&a[i-1]===v?r+1:1;b=Math.max(b,r)});return b}
 case 'mcd':{let r=0;for(const v of a){let b=Math.abs(v);while(b)[r,b]=[b,r%b]}return r}
 default:throw Error('Falta una instrucción.')
 }
}
export function evaluar(p,input){
 validar(p);if(p.genesis)return genesisValor(p.genesis,input);return p.ley?predecir(p.ley,num(input,10000)):p.ops.reduce(paso,lista(input))
}
const eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function comprobar(p,rows){
 const failures=[];
 for(const [x,y]of rows){
   let real;try{real=evaluar(p,x)}catch{real=null}
   if(!eq(real,y))failures.push({entrada:x,esperado:y,obtenido:real})
 }
 return {total:rows.length,aciertos:rows.length-failures.length,primerFallo:failures[0]??null}
}
const probes=[[],[0],[1],[-1],[3,3,2,-4,0,-1],[0,2,-1,2,5],[-2,-1],[4,6,8],[-7,-3,-5],[1,0,-2,-2,4,1],[6,1,2,3,0,-9,3],[5,5,5,-1,1,3],[8,-1,-1,7,0,2,1]];
function ensayos(rows){
 exigir(Array.isArray(rows)&&rows.length>=2&&rows.length<=20,'Usa de 2 a 20 pares [entrada, salida] en cada grupo.');
 return rows.map(pair=>{
   exigir(Array.isArray(pair)&&pair.length===2,'Cada ejemplo es [entrada, salida].');
   const [x,y]=pair;return [lista(x,32),Array.isArray(y)?lista(y,32):num(y)]
 })
}
export function aprenderPrograma(data,previo=null){
 const train=ensayos(data.ajuste),test=ensayos(data.prueba),m=new Map();
 for(const [x,y]of [...train,...test]){
   const id=JSON.stringify(x);
   if(m.has(id))return {estado:'rechazado',motivo:eq(m.get(id),y)?'Se repite una entrada entre los ejemplos.':'Hay dos salidas para la misma entrada.',entrada:x};
   m.set(id,y)
 }
 const scalar=!Array.isArray(train[0][1]),refs=train.map(z=>z[1]);
 exigir(train.every(r=>Array.isArray(r[1])!==scalar),'No mezcles resultados de lista y escalar.');
 const space=Object.keys(operaciones).filter(o=>!operaciones[o].includes('#')).map(op=>({op}));
 const choices=data.constantes??[];exigir(Array.isArray(choices)&&choices.length<=2,'Usa hasta dos constantes.');
 for(const k of new Set(choices)){
   num(k,512);
   for(const op of ['mayores','menores','sumarK','porK','multiplos','modulo','tomar','saltar','desde','hasta']){
     const s={op,k};try{validar({ops:[s]});space.push(s)}catch{}
   }
 }
 let frontier=[{ops:[],out:train.map(r=>r[0])}],explored=0,solutions=[],limit=false;
 for(let depth=1;depth<=3;depth++){
   const next=[];
   for(const v of frontier)for(const s of space){
     if(++explored>90000){limit=true;break}
     const end=finales.has(s.op);
     if(end&&!scalar||!end&&depth===3&&scalar)continue;
     let out;try{out=v.out.map(a=>paso(a,s))}catch{continue}
     const ops=[...v.ops,s];
     if(end===scalar&&eq(out,refs))solutions.push({ops});
     if(!end&&depth<3)next.push({ops,out})
   }
   if(solutions.length||limit)break;
   frontier=next
 }
 const stats={explorados:explored,compatibles:solutions.length,ajuste:train.length};
 if(limit||!solutions.length)return {estado:'sin solución',motivo:limit?'Se agotó el límite de búsqueda.':'Ningún programa de hasta tres pasos explica los ejemplos.',...stats};
 const base=solutions[0];
 // Someter la hipótesis mínima a filtros adicionales que los ejemplos no descartan.
 const contenders=solutions.slice();
 if(base.ops.length<3){
   for(let j=0;j<=base.ops.length;j++){
     if(j&&finales.has(base.ops[j-1].op))continue;
     for(const op of ['sinCeros','positivos','negativos','pares','impares','unicos','comprimir']){
       const extra={ops:[...base.ops.slice(0,j),{op},...base.ops.slice(j)]};
       if(!comprobar(extra,train).primerFallo)contenders.push(extra)
     }
   }
 }
 const seeds=[0,1,-1,2,-2,3,-3];
 const contrast=[...probes,...seeds.flatMap(a=>seeds.map(b=>[a,b])),...seeds.flatMap(a=>seeds.map(b=>[a,b,a])),[0,0],[0,1],[0,-1,0],[-2,0,4,4],[3,3],[1,1,2,2,3,4,3,2],[-1,2,-1,0,2,2,-1]];
 for(const q of contrast){
   if(m.has(JSON.stringify(q)))continue;
   const guesses=new Set();
   for(const p of contenders){
     try{guesses.add(JSON.stringify(evaluar(p,q)))}catch{guesses.add('fuera de rango')}
     if(guesses.size>1)return {estado:'ambigua',motivo:'Más de una regla explica los ejemplos.',consulta:q,alternativas:[...guesses],...stats}
   }
 }
 const check=comprobar(base,test);
 if(check.primerFallo)return {estado:'refutada',motivo:'La hipótesis seleccionada falla en las pruebas reservadas.',...check,...stats};
 const result={estado:'validada',programa:base,explicacion:descripcion(base),...stats,prueba:check};
 if(previo){
   const samples=[...train,...test],before=comprobar(previo,samples);
   if(!before.primerFallo)return {estado:'sin cambios',motivo:'El programa anterior ya pasa los ejemplos.'};
   const decision=run('base:XX-15',{correcto_a:false,correcto_b:true,pasos_a:previo.ops?.length||1,pasos_b:base.ops.length});
   exigir(decision.value==='algoritmo_b','Genesis no aceptó el reemplazo.');
   result.anterior=before;result.seleccion={ficha:'base:XX-15',decision:decision.value}
 }
 return result
}
