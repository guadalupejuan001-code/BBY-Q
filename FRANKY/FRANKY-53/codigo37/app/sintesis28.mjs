import {evaluar,descripcion,lista,validar} from './motor15.mjs';
const base=['unicos','pares','impares','positivos','negativos','sinCeros','doble','cuadrado','absoluto','invertir','asc','desc','deltas','acumular','comprimir'];
const cierre=['suma','cuenta','min','max','primero','ultimo','racha'];
const j=JSON.stringify,igual=(a,b)=>j(a)===j(b);
function exigir(c,m){if(!c)throw Error(m)}
function muestra(x,y){
 lista(x,32);
 if(Array.isArray(y))lista(y,32);else exigir(Number.isSafeInteger(y)&&Math.abs(y)<=1e9,'Solo admito una salida entera o una lista de enteros.');
 return [x,y]
}
function ejemplos(a,min){
 exigir(Array.isArray(a)&&a.length>=min&&a.length<=16,'Necesito de '+min+' a 16 pares [entrada, salida].');
 const vistos=new Map();
 return a.map(t=>{
  exigir(Array.isArray(t)&&t.length===2,'Cada ejemplo debe ser [entrada, salida].');
  const [x,y]=muestra(...t);exigir(!vistos.has(j(x)),igual(vistos.get(j(x)),y)?'No cuentes dos veces la misma entrada.':'Hay respuestas incompatibles para una misma entrada.');
  vistos.set(j(x),y);return [x,y]
 })
}
function calcular(p,x){try{return evaluar(p,x)}catch{return null}}
function grupo(seed,n){
 let a=seed>>>0;
 const r=m=>{a=(Math.imul(a,1664525)+1013904223)>>>0;return Math.floor(a/4294967296*m)};
 const xs=[];
 for(let i=0;i<n;i++){
  let v=Array.from({length:3+r(6)},()=>r(11)-5);
  if(i%2)v[v.length-1]=v[0];if(i%3===0)v[1]=0;xs.push(v)
 }
 return xs
}
// Además de los casos aleatorios, cubrir en orden ternas con cero y ambos signos.
const signo=[0,-2,-1,1,2];
const banco=[[],...signo.flatMap(x=>[[x],...signo.flatMap(y=>[[x,y],...signo.map(z=>[x,y,z])])]),[-1,2,0,2,-3],[4,-4,1,-3,2,4],...grupo(402,25)];
// Conserva todas las composiciones hasta profundidad tres. Las pruebas de control
// se eligen después de fijar la hipótesis. El profesor no es argumento de buscar28.
export function buscar28(rows){
 const a=ejemplos(rows,2),scalar=!Array.isArray(a[0][1]);
 exigir(a.every(x=>Array.isArray(x[1])!==scalar),'No mezcles dos tipos de resultado.');
 const modelos=[];let intentos=0;
 function avanzar(pre){
  for(const op of scalar?cierre:base){
   const p={ops:pre.concat({op})};intentos++;
   if(a.every(([x,y])=>igual(calcular(p,x),y)))modelos.push(p)
  }
  if(pre.length<2)for(const op of base)avanzar(pre.concat({op}))
 }
 avanzar([]);modelos.sort((a,b)=>a.ops.length-b.ops.length);
 const informes={intentos,compatibles:modelos.length,p:modelos[0]??null,consulta:null};
 if(!modelos.length)return informes;
 const vistos=new Set(a.map(t=>j(t[0])));
 let minimo=Infinity;
 for(const x of banco){
  if(vistos.has(j(x)))continue;
  const clases=new Map();let fallo=false;
  for(const p of modelos){const r=calcular(p,x);if(r===null){fallo=true;break}
   const key=j(r);clases.set(key,1+(clases.get(key)||0))}
  if(fallo||clases.size<2)continue;
  const peor=Math.max(...clases.values()),coste=peor+1/clases.size+x.length/100;
  if(coste<minimo){minimo=coste;informes.consulta={x,peor,alternativas:[...clases.keys()].slice(0,3)}}
 }
 return informes
}
export function contrastar28(a,p,controles){
 const b=ejemplos(controles,2);
 const tipos=new Set(a.map(t=>j(t[0])));
 exigir(b.every(t=>!tipos.has(j(t[0]))),'Los controles deben tener entradas distintas a las del ajuste.');
 const resultados=b.map(([x,y])=>({x,y,pred:calcular(p,x)}));
 const fallo=resultados.find(r=>!igual(r.pred,r.y));
 return {n:b.length,fallo:fallo??null}
}
function profesor28(semilla){
 const sem=semilla>>>0;
 const op=(x,i)=>x[i%x.length];
 const ops=[op(['unicos','positivos','pares','impares','sinCeros','invertir','deltas','negativos'],sem),op(['cuadrado','doble','absoluto','unicos','desc','invertir','acumular'],Math.floor(sem/8)),op(['suma','cuenta','asc','doble','max','unicos','deltas','acumular'],Math.floor(sem/56))].map(op=>({op}));
 const p={ops};return x=>evaluar(p,x)
}
export function investigar28(semilla,oraculo=profesor28(semilla)){
 exigir(Number.isSafeInteger(semilla)&&semilla>=0&&semilla<=999999,'Usa una semilla entera entre 0 y 999999.');
 const datos=[[0,2,-1,2,3],[1,-1,4,2,0,-3]].map(x=>[x,oraculo(x)]),pasos=[];
 for(let i=0;i<9;i++){
  const {p,intentos,compatibles,consulta}=buscar28(datos);pasos.push({intentos,compatibles,consulta:consulta?.x||null});
  if(!p)return {estado:'sin candidato',pasos,datos};
  if(consulta){datos.push([consulta.x,oraculo(consulta.x)]);continue}
  const v=new Set(datos.map(t=>j(t[0])));
  const xs=grupo(semilla^0x6cb87,36).filter(x=>{if(v.has(j(x)))return false;v.add(j(x));return true}).slice(0,16);
  const pred=xs.map(x=>calcular(p,x)),control=xs.map(x=>[x,oraculo(x)]);
  const fallo=control.findIndex(([x,y],i)=>!igual(y,pred[i]));
  return {estado:fallo<0?'validada':'refutada',pasos,datos,p,control,pred,fallo:fallo<0?null:control[fallo]}
 }
 return {estado:'presupuesto agotado',datos,pasos}
}
const nombreOk=n=>typeof n==='string'&&/^[a-z][a-z0-9_-]{1,27}$/.test(n)&&!['constructor','prototype','null','true','false'].includes(n);
export function validarSkill28(s){
 exigir(s&&nombreOk(s.nombre)&&Number.isInteger(s.n)&&s.n>=2&&s.n<=16&&Array.isArray(s.ops)&&s.ops.length>0&&s.ops.length<=3&&s.ops.every(t=>t&&[...base,...cierre].includes(t.op)),'Habilidad dañada.');
 const ops=s.ops.map(t=>({op:t.op}));validar({ops});return {nombre:s.nombre,n:s.n,ops}
}
export function sintesis28(q,h,d,anotar){
 const m=q.match(/^\/(investigar|descubre|evidencia|valida|aplica|refuta|retira|habilidades28|ciclos28)\b\s*(.*)$/is);
 if(!m)return null;
 const cmd=m[1],txt=m[2].trim(),[pal]=txt.split(/\s/),nombre=pal.toLowerCase(),raw=txt.slice(pal.length).trim();
 const r=h.busca;
 const instala=(nombre,p,n)=>{
  const s=validarSkill28({nombre,ops:p.ops,n});
  if(d.skills.some(a=>a.nombre===nombre&&j(a.ops)!==j(s.ops)))return 'Ya existe una operación distinta con ese nombre. Usa otro o retira la anterior.';
  if(!d.skills.some(a=>a.nombre===nombre)&&d.skills.length>=24)return 'Las 24 plazas están ocupadas. Retira una antes de guardar otra.';
  d.skills=[s,...d.skills.filter(a=>a.nombre!==nombre)];
  anotar('habilidad comprobada');return 'Registré «'+nombre+'» tras '+n+' controles nuevos. Puedes usar /aplica '+nombre+' [4,-2,4,1] o pedirme un proyecto.'
 };
 if(cmd==='habilidades28')return ['habilidades experimentales',d.skills.map(s=>s.nombre+' · '+descripcion({ops:s.ops})+' · '+s.n+' controles').join('\n')||'Todavía no hay habilidades experimentales en este perfil.'];
 if(cmd==='ciclos28')return ['investigación',h.ciclo?j(h.ciclo.pasos)+'\nControles '+j(h.ciclo.control??[]):'Primero ejecuta /investigar 41.'];
 if(cmd==='investigar'){
  const seed=/^\d{1,6}$/.test(pal)?+pal:NaN,n='ensayo'+seed;
  const a=investigar28(seed);h.ciclo=a;
  return ['investigación por contraste',a.p?'Mi hipótesis consiste en '+descripcion(a.p)+'.':'Resultado del ensayo · '+a.estado+'.',
   a.pasos.map(t=>t.compatibles).join(' → ')+' candidatos. '+(a.pasos.at(-1).compatibles>1?'Las sondas no separaron todas las alternativas. Elegí una de las más cortas. ':'')+(a.estado==='validada'?instala(n,a.p,a.control.length):'Hipótesis '+a.estado+'. No la guardé.'),'Elegí las consultas que minimizan el grupo más grande de candidatos que podrían sobrevivir. Congelé el programa antes de pedir las respuestas de control. El experimento usa un simulador local.']
 }
 if(cmd==='descubre'||cmd==='evidencia'){
  if(cmd==='descubre')exigir(nombreOk(nombre),'Usa un nombre sencillo sin espacios de 2 a 28 caracteres.');else exigir(r,'Primero proporciona ejemplos con /descubre.');
  const datos=cmd==='descubre'?JSON.parse(raw):r.datos.concat([JSON.parse(txt)]);
  const a=buscar28(datos);h.busca={datos,nombre:cmd==='descubre'?nombre:r.nombre,...a};
  if(!a.p)return ['descubrimiento','Agoté las '+a.intentos+' composiciones de hasta tres pasos sin encontrar una que concuerde. Comprueba las salidas con listas de un solo elemento y verifica si cambia el resultado al invertir la entrada. No guardé una regla.'];
  const c=a.consulta;
  return ['descubrimiento','Una hipótesis es '+descripcion(a.p)+'.',a.compatibles+' composiciones compatibles de '+a.intentos+' examinadas. '+(c?'¿Qué devuelve '+j(c.x)+'? Las predicciones incluyen '+c.alternativas.join(' y ')+'. Pasa /evidencia ['+j(c.x)+',salida].':'Mis sondas ya no separan las alternativas. Envíame /valida con dos o más pares nuevos [[entrada,salida],…].'),'Separé la identificación y el control para no validar con los mismos datos.']
 }
 if(cmd==='valida'){
  exigir(r?.p&&!r.consulta,'Necesito una hipótesis sin discrepancias pendientes. Usa /descubre y /evidencia.');
  const c=contrastar28(r.datos,r.p,JSON.parse(txt));h.busca=null;
  if(c.fallo)return ['refutación','Descarté la hipótesis. Para '+j(c.fallo.x)+' predije '+j(c.fallo.pred)+' y observaste '+j(c.fallo.y)+'.'];
  return ['validación por controles',instala(r.nombre,r.p,c.n)]
 }
 const skill=d.skills.find(v=>v.nombre===nombre);exigir(skill,'No encuentro una habilidad aprendida con ese nombre.');
 const p={ops:skill.ops};
 if(cmd==='aplica'){
  const x=lista(JSON.parse(raw));h.ultimoPrograma=p;
  return ['transferencia de habilidad','Resultado · '+j(evaluar(p,x)),descripcion(p)+'.','Usé la operación que superó '+skill.n+' controles. Una discrepancia se revisa con /refuta '+nombre+' [entrada,salida].']
 }
 if(cmd==='refuta'){
  const par=JSON.parse(raw);exigir(Array.isArray(par)&&par.length===2,'Usa [entrada,salida].');
  const [x,y]=muestra(...par),val=evaluar(p,x);
  if(igual(val,y))return ['control adicional','Coincide. El resultado es '+j(val)+'.'];
 }
 d.skills=d.skills.filter(a=>a.nombre!==nombre);h.ultimoPrograma=null;h.proyecto=null;anotar('habilidad retirada');return ['revisión','Retiré «'+nombre+'» del perfil.'+(cmd==='refuta'?' El contraejemplo contradice lo que predije.':'')]
}
