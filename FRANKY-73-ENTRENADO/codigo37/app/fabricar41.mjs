// Síntesis supervisada sobre canales de telemetría. La función no recibe
// metadatos, respuestas de control ni el generador de ningún problema.
import {medir41,matriz41,validar41,calcular41,operar41,forma41} from './instrumento41.mjs';
const j=JSON.stringify,ok=Number.isSafeInteger;
const medidas=['suma','primero','ultimo','bajo','alto','rango','media','positivos','ceros','negativos','energia','variacion','longitud','ascensos','descensos','cambios','racha','pico','distintos','mediana'];
const operaciones=['+','-','*','dist','min','max','>','==','/','%'];
const asimetrica=op=>['-','>','/','%'].includes(op);
function exigir(b,m){if(!b)throw Error(m)}
export function muestra41(pares,minimo=6,maximo=40){
 exigir(Array.isArray(pares)&&pares.length>=minimo&&pares.length<=maximo,'Se necesitan entre '+minimo+' y '+maximo+' pares [matriz,entero].');
 const vistos=new Set();
 let columnas;
 return Array.from(pares,par=>{
  exigir(Array.isArray(par)&&par.length===2&&ok(par[1]),'Cada ejemplo necesita una matriz y un resultado entero.');
  const x=matriz41(par[0]),k=j(x);
  columnas??=x[0].length;
  exigir(x[0].length===columnas,'Cambió el número de canales.');
  exigir(!vistos.has(k),'Una matriz repetida no cuenta como evidencia nueva.');
  vistos.add(k);return [x,par[1]]
 })
}
function longitud(a){
 if(a[0]==='c')return 1;
 if(a[0]==='k')return 1+.03*Math.log2(1+Math.abs(a[1]));
 if(a[0]==='afin')return longitud(a[1])+1.5+(a[2]!==1?.4:0)+(a[3]!==0?.4:0)+.05*Math.log2(1+Math.abs(a[2])+Math.abs(a[3]));
 return 1+a.slice(1).reduce((n,b)=>n+longitud(b),0)
}
function indice(a){
 const v=new Set();
 function mirar(b){if(!Array.isArray(b))return;if(b[0]==='c')v.add(b[1]);else for(let k=1;k<b.length;k++)mirar(b[k])}
 mirar(a);return [...v].sort((a,b)=>a-b)
}
function coincide(u,v){for(let i=0;i<u.length;i++)if(u[i]!==v[i])return false;return true}
function convertir(a,x){try{return calcular41(a,x)}catch{return NaN}}
function firma(v){
 let h=0x71a221;
 for(let i=0;i<Math.min(6,v.length);i++)h=Math.imul(h^(v[i]|0),0x1000193);
 return h
}
function calcular(op,x,y){
 switch(op){
 case '+':return x+y; case '-':return x-y;case '*':return x*y;case 'dist':return Math.abs(x-y);
 case 'min':return Math.min(x,y);case 'max':return Math.max(x,y);
 case '>':return +(x>y);case '==':return +(x===y);
 case '/':return y?Math.trunc(x/y):NaN; case '%':return y?x%y:NaN
 }
 return NaN
}
// La calibración estima enteros en una parte de la muestra y se rechaza en
// cuanto falla una fila adicional. Se valida el árbol original antes de usarlo.
function banco(pares,{memoria=[],flow=true,ampliar=false}={}){
 const X=pares.map(p=>p[0]),Y=pares.map(p=>p[1]),n=X.length,w=X[0][0].length;
 const corte=n-Math.min(3,Math.floor(n/3)),interes=Y.findIndex(t=>t!==Y[0]);
 const propuestas=new Map(),rasgos=[],rapidos=[],tabla=new Map(),fases=[];
 let evaluadas=0,refutadas=0,primeras=0;
 function emitir(a,via){
  const key=j(a);if(propuestas.has(key)||propuestas.size>=512)return;
  if(!X.every((x,i)=>convertir(a,x)===Y[i]))return;
  try{
   const limpio=validar41(a),canales=indice(limpio);
   if(!canales.length)return;
   propuestas.set(key,{a:limpio,via,canales,coste:longitud(limpio)+.09*canales.length})
  }catch{}
 }
 function probar(a,v,via){
  evaluadas++;
  if(!v.every(ok))return;
  let mul=1,des=0;
  if(v[0]!==Y[0]||interes>=0&&v[interes]!==Y[interes]){
   if(interes<0||interes>=corte||v[interes]===v[0])return;
   mul=(Y[interes]-Y[0])/(v[interes]-v[0]);des=Y[0]-mul*v[0];
   if(!ok(mul)||!mul||Math.abs(mul)>4096||!ok(des)||Math.abs(des)>1e9)return
  }
  for(let i=0;i<corte;i++)if(mul*v[i]+des!==Y[i])return;
  primeras++;
  for(let i=corte;i<n;i++)if(mul*v[i]+des!==Y[i]){refutadas++;return}
  emitir(mul===1&&!des?a:['afin',a,mul,des],mul===1&&!des?via:'calibración')
 }
 for(const a of memoria.slice(0,flow?48:6)){
  const t=validar41(a);
  probar(t,X.map(x=>convertir(t,x)),'memoria')
 }
 const bases=[];
 for(let i=0;i<w;i++)bases.push({a:['c',i],v:X.map(x=>x.map(r=>r[i]))});
 const cuerpo=(op,A,B)=>{
  const a=B?[op,A.a,B.a]:[op,A.a];
  try{
   const v=A.v.map((x,i)=>operar41(op,x,B?.v[i]));
   if(v.some(z=>!Array.isArray(z)||!z.length))return null;
   return {a,v}
  }catch{return null}
 };
 function reducir(f,lista,temprana=false){
  if(!f)return;
  for(const op of lista){
   const a=[op,f.a];let v;
   try{v=f.v.map(x=>operar41(op,x))}catch{continue}
   probar(a,v,'reducción');
   if(!v.every(ok)||v.every(x=>x===v[0]))continue;
   const h=firma(v),anteriores=tabla.get(h);
   if(anteriores?.some(b=>coincide(b.v,v)))continue;
   const t={a,v};rasgos.push(t);
   if(temprana)rapidos.push(t);
   if(anteriores)anteriores.push(t);else tabla.set(h,[t])
  }
 }
 const breves=medidas.slice(0,12);
 for(const base of bases)reducir(base,medidas,true);
 fases.push('canales');
 const diferencias=[],anteriores=[],siguientes=[];
 for(const raw of bases){
  const delta=cuerpo('delta',raw);diferencias.push(delta);
  anteriores.push(cuerpo('prev',raw));siguientes.push(cuerpo('sig',raw));
  reducir(delta,medidas,true);
  for(const op of ['abs','cuad','signo','acum','centrar','prev','sig'])reducir(cuerpo(op,raw),medidas);
  if(delta)for(const op of ['abs','cuad','delta','signo'])reducir(cuerpo(op,delta),medidas)
 }
 fases.push('tiempo');
 function paresDeCanales(U,W,misma,ops,lista){
  for(const op of ops)for(let i=0;i<U.length;i++)for(let k=0;k<W.length;k++){
   if(!U[i]||!W[k]||misma&&(i===k||i>k&&!asimetrica(op)))continue;
   const f=cuerpo(op,U[i],W[k]);
   reducir(f,lista);
   if(f&&misma&&['-','+','*'].includes(op))reducir(cuerpo('abs',f),breves)
  }
 }
 const haySimple=()=>[...propuestas.values()].some(p=>p.coste<=3.25);
 if(!haySimple()||ampliar||w<=6){
  paresDeCanales(bases,bases,true,operaciones,medidas);fases.push('cruces')
 }
 // Búsqueda por inversión. Se comprueban todos los valores incluso en caso
 // de colisión de la huella. Las expresiones no se evalúan como texto.
 function invertir(){
  const z=Array(n);
  for(const t of rasgos){
   for(const op of ['+','-','*']){
    let posible=true;evaluadas++;
    for(let i=0;i<n;i++){
     const x=t.v[i],y=Y[i];
     const v=op==='+'?y-x:op==='-'?x-y:y/x;
     if(!ok(v)){posible=false;break}z[i]=v
    }
    if(!posible)continue;
    const opciones=tabla.get(firma(z));
    if(opciones)for(const r of opciones)if(coincide(r.v,z))emitir([op,t.a,r.a],'síntesis inversa')
   }
  }
 }
 invertir();fases.push('inversión');
 if((ampliar||!propuestas.size)&&w<=8){
  paresDeCanales(anteriores,siguientes,false,['-','dist','+','*','>','=='],breves);
  paresDeCanales(diferencias,diferencias,true,['-','dist','+','*','min','max'],breves);
  for(const f of bases)for(const op of ['abs','acum','cuad','signo','centrar']){
   const q=cuerpo(op,f);if(q)reducir(cuerpo('delta',q),medidas)
  }
  // Máscaras de eventos e integración discreta. Se decide qué pareja
  // sincronizar por compatibilidad de las series, sin nombres de canal.
  const estadisticas=['suma','bajo','alto','media','rango','pico','variacion','energia','positivos','negativos','racha'];
  for(let i=0;i<w;i++)for(let k=0;k<w;k++){
   const A=bases[i],B=bases[k],D=diferencias[i];
   if(D&&anteriores[k]&&siguientes[k]){
    for(const op of ['*','+','-','dist','>']){
     reducir(cuerpo(op,D,anteriores[k]),estadisticas);
     reducir(cuerpo(op,D,siguientes[k]),estadisticas)
    }
    if(diferencias[k])for(const op of ['*','dist','-'])reducir(cuerpo(op,cuerpo('abs',D),diferencias[k]),estadisticas)
   }
   if(i===k)continue;
   for(const op of ['-','+','*','>','dist']){
    const v=cuerpo(op,A,B);
    if(!v)continue;
    for(const m of ['delta','acum'])reducir(cuerpo(m,v),estadisticas);
    if(op==='>')for(const f of bases)reducir(cuerpo('*',v,f),['suma','bajo','alto','energia'])
   }
  }
  invertir();fases.push('desfases y cambios conjuntos')
 }
 if(!haySimple()||ampliar){
  const base=rapidos.slice(0,flow?190:80);
  // Fuerza bruta con rechazo temprano para operaciones no invertibles.
  for(const op of operaciones)for(let i=0;i<base.length;i++)for(let k=asimetrica(op)?0:i;k<base.length;k++){
   evaluadas++;const A=base[i],B=base[k];let t=0;
   for(;t<n;t++)if(calcular(op,A.v[t],B.v[t])!==Y[t])break;
   if(t===n)emitir([op,A.a,B.a],'composición');
   else if(t>=corte)refutadas++;
  }
  fases.push('composición de lecturas')
 }
 // Cuando no hay ajuste elemental, ensayar combinaciones lineales de dos
 // canales reducidos. Los coeficientes se infieren con dos contrastes.
 if((!propuestas.size||ampliar)&&interes>=0&&interes<corte){
  const R=rapidos.slice(0,160),p=interes;
  for(let i=0;i<R.length;i++)for(let k=i+1;k<R.length;k++){
   const A=R[i].v,B=R[k].v,u=A[p]-A[0],v=B[p]-B[0],s=Y[p]-Y[0];
   evaluadas++;
   for(let q=1;q<corte;q++){
    const a=A[q]-A[0],b=B[q]-B[0],y=Y[q]-Y[0],det=u*b-v*a;
    if(!det)continue;
    const m=(s*b-v*y)/det,h=(u*y-s*a)/det,d=Y[0]-m*A[0]-h*B[0];
    if(ok(m)&&ok(h)&&m&&h&&Math.abs(m)<=128&&Math.abs(h)<=128&&ok(d)&&Math.abs(d)<=1e8&&A.every((x,l)=>x*m+B[l]*h+d===Y[l])){
     const iz=m===1&&!d?R[i].a:['afin',R[i].a,m,d],der=h===1?R[k].a:['afin',R[k].a,h,0];
     emitir(['+',iz,der],'calibración combinada')
    }
    break
   }
  }
  fases.push('combinación lineal')
 }
 if(!propuestas.size||ampliar){
  // Fracciones de pequeñas constantes y escalas de los relojes.
  const escala=[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,20,24,25,30,32,50,60,64,100,128,256,512,1000,1024];
  for(const t of rapidos)for(const op of ['/','%','+','-','*'])for(const c of escala){
   let k=0;evaluadas++;
   for(;k<n;k++)if(calcular(op,t.v[k],c)!==Y[k])break;
   if(k===n)emitir([op,t.a,['k',c]],'escala')
  }
  fases.push('escalas')
 }
 const candidatos=Array.from(propuestas.values()).sort((a,b)=>a.coste-b.coste||a.canales.length-b.canales.length||j(a.a).localeCompare(j(b.a)));
 return {candidatos:candidatos.slice(0,96),evaluadas,primeras,refutadas,fases,rasgos:rasgos.length}
}
export function fabricar41(ajuste,opciones={}){
 const pares=muestra41(ajuste);
 return banco(pares,opciones)
}
export function proyectar41(candidatos,pool,usadas=[]){
 const disponibles=pool.map((_,i)=>i).filter(k=>!usadas.includes(k));
 let mejor=null;
 for(const i of disponibles){
  const votos=new Map();let total=0;
  for(const c of candidatos){
   const y=convertir(c.a,pool[i]),peso=1/(1+c.coste);
   votos.set(y,(votos.get(y)||0)+peso);total+=peso
  }
  const fracciones=[...votos.values()].map(n=>n/total);
  if(fracciones.length<2)continue;
  const g=1-fracciones.reduce((s,x)=>s+x*x,0);
  if(!mejor||g>mejor.g)mejor={i,g,opciones:votos.size}
 }
 return mejor
}
export async function investigar41({ajuste,pool=[]},medir,{memoria=[],flow=true,maximo=4,alFijar=null}={}){
 const pares=muestra41(ajuste,6,32),ancho=pares[0][0][0].length,unicas=new Set(pares.map(([x])=>j(x)));
 exigir(Array.isArray(pool)&&pool.length<=64&&ok(maximo)&&maximo>=0&&maximo<=8,'Presupuesto de medición inválido');
 const opciones=Array.from(pool,u=>{
  const x=matriz41(u),k=j(x);
  exigir(x[0].length===ancho&&!unicas.has(k),'Hay una entrada repetida o de otro formato');
  unicas.add(k);return x
 });
 let r=banco(pares,{memoria,flow}),lista=r.candidatos;
 const consultas=[],pasos=[],inicial=lista.length,primera=pares.every(([,y])=>y===pares[0][1])?null:lista[0]?.a??null;
 if(alFijar)await alFijar(structuredClone(primera));
 let pregunta=null,reevaluada=false;
 while(lista.length&&consultas.length<maximo){
  let eleccion=proyectar41(lista,opciones,consultas.map(e=>e.i));
  // Aun en aparente consenso, buscar una medición fuera del rango ya visto
  // cuando haya una referencia disponible. Nunca se obtiene su etiqueta por adelantado.
  if(!eleccion&&!consultas.length&&medir&&opciones.length){
   const valores=pares.map(p=>p[1]),mi=Math.min(...valores),ma=Math.max(...valores);
   let distancia=-1;
   for(let i=0;i<opciones.length;i++){
    const y=convertir(lista[0].a,opciones[i]);
    const d=ok(y)?Math.max(mi-y,y-ma,Math.min(...valores.map(v=>Math.abs(v-y)))):Infinity;
    if(d>distancia){distancia=d;eleccion={i}}
   }
  }
  if(!eleccion)break;
  const {i}=eleccion,antes=lista.length;
  if(!medir){pregunta=i;break}
  const y=await medir(i);
  if(y==null){pregunta=i;break}
  exigir(ok(y),'Medición inválida');
  consultas.push({i,y});pares.push([opciones[i],y]);
  lista=lista.filter(c=>convertir(c.a,opciones[i])===y);
  pasos.push({i,antes,despues:lista.length});
  if(!lista.length&&!reevaluada){
   reevaluada=true;
   const nuevo=banco(pares,{memoria,flow,ampliar:true});lista=nuevo.candidatos;
   r.evaluadas+=nuevo.evaluadas;r.refutadas+=nuevo.refutadas;r.fases.push('refutación y reconstrucción',...nuevo.fases)
  }
 }
 const queda=proyectar41(lista,opciones,consultas.map(e=>e.i))!=null;
 const constante=pares.every(([,y])=>y===pares[0][1]);
 const mejor=lista[0],a=!mejor||queda||constante?null:mejor.a;
 if(a&&!pares.every(([x,y])=>medir41(a,x)===y))throw Error('La validación de la lectura falló');
 return {a,primera,consultas,pasos,pregunta,reevaluada,inicial,restantes:lista.length,
  estado:constante?'sin variación':!lista.length?'sin instrumento':queda?'ambigua':'provisional',
  via:a?mejor.via:null,canales:a?mejor.canales:[],forma:a?forma41(a):null,
  evaluadas:r.evaluadas,refutadas:r.refutadas,fases:r.fases,rasgos:r.rasgos}
}
