// Descubrimiento sin etiquetas externas. Toda relación se interpreta como
// predicción o reconstrucción observacional, nunca como efecto causal.
import {calcular41, medir41, validar41} from './instrumento41.mjs';

const entero=Number.isSafeInteger;
function matriz(filas){
 const msg='Se requieren entre 80 y 4096 filas de 2 a 12 canales enteros de −1000000 a 1000000.';
 if(!Array.isArray(filas)||filas.length<80||filas.length>4096)throw TypeError(msg);
 const X=Array(filas.length);
 for(let i=0;i<X.length;i++){
  const f=filas[i];
  if(!Object.hasOwn(filas,i)||!Array.isArray(f)||f.length<2||f.length>12||i&&f.length!==X[0].length)throw TypeError(msg);
  X[i]=Array(f.length);
  for(let j=0;j<f.length;j++){
   const v=f[j];
   if(!Object.hasOwn(f,j)||!entero(v)||Math.abs(v)>1000000)throw TypeError(msg);
   X[i][j]=v||0
  }
 }
 return X
}

const afin=(a,m,b)=>m===1&&b===0?a:['afin',a,m,b];
const paso=modo=>modo==='predecir'?1:0;
function lectura(c,d,ancho){
 let v=['c',c];
 if(d===ancho-1&&d>0)return ['primero',v];
 for(let i=0;i<d;i++)v=['prev',v];
 return ['ultimo',v]
}

// Con una muestra fija del entrenamiento se descartan familias inviables.
// Los coeficientes se deducen de pares de puntos y se exige consenso en el
// resto. La comprobación posterior siempre recorre el tramo completo.
function ajustar(x,y){
 const n=y.length,maxFallos=Math.floor(n/4);
 let mejor=null;
 for(let i=0;i<n;i+=Math.ceil(n/3)){
  let j=(i+1)%n;
  while(x[j]===x[i]&&j!==i)j=(j+1)%n;
  if(j===i)break;
  const m=(y[j]-y[i])/(x[j]-x[i]),b=y[i]-m*x[i];
  if(!m||!entero(m)||!entero(b))continue;
  let fallos=0;
  for(let k=0;k<n;k++){
   const producto=m*x[k];
   if((!entero(producto)||producto+b!==y[k])&&++fallos>maxFallos)break
  }
  if(fallos<=maxFallos&&(!mejor||fallos<mejor.fallos))mejor={m,b:b||0,fallos};
  if(!fallos)break
 }
 return mejor
}

// Para dos señales sin reducir, tres observaciones no colineales permiten
// deducir ambos pesos y el término independiente. Solo se admiten enteros.
function ponderar(x,z,y){
 const n=x.length;
 for(let i=0;i<n;i+=Math.ceil(n/3)){
  const j=(i+1)%n,p=x[j]-x[i],q=z[j]-z[i],r=y[j]-y[i];
  if(!p&&!q)continue;
  for(let k=2;k<n;k++){
   const t=(i+k)%n,s=x[t]-x[i],u=z[t]-z[i],v=y[t]-y[i],det=p*u-q*s;
   if(!det)continue;
   const a=(r*u-q*v)/det,b=(p*v-r*s)/det,c=y[i]-a*x[i]-b*z[i];
   if(!a||!b||!entero(a)||!entero(b)||!entero(c)||Math.abs(a)===Math.abs(b))break;
   let fallos=0;
   for(let l=0;l<n;l++){
    if(a*x[l]+b*z[l]+c!==y[l]&&++fallos>n/4)break
   }
   if(fallos<=n/4)return {a,b,c:c||0,fallos};
   break
  }
 }
 return null
}

function proponer(t,a,ancho,fallos){
 const clave=JSON.stringify(a),coste=clave.length;
 if(t.lista.some(p=>p.ancho===ancho&&p.clave===clave))return;
 t.lista.push({a,ancho,fallos,clave,coste});
 t.lista.sort((u,v)=>u.fallos-v.fallos||u.coste-v.coste||u.ancho-v.ancho);
 if(t.lista.length>8)t.lista.pop()
}

function copia(X,j,modo,tope){
 for(let c=0;c<X[0].length;c++){
  if(c===j)continue;
  for(let d=paso(modo);d<=tope;d++){
   let i=d;
   while(i<X.length&&X[i][j]===X[i-d][c])i++;
   if(i===X.length)return true
  }
 }
 return false
}

// Las tareas no reciben indicaciones sobre el canal ni el tipo de relación.
// Se genera una pareja de preguntas por canal, incluso si luego se descartan.
function explorar(X,modo,flow){
 const n=X.length,m=X[0].length,s=paso(modo);
 const anchoMax=Math.min(Math.floor(n/3),flow?64:8),inicio=anchoMax-1+s;
 const filas=Array.from({length:24},(_,i)=>inicio+Math.floor(i*(n-1-inicio)/23));
 const tareas=X[0].map((_,objetivo)=>{
  const columna=X.map(f=>f[objetivo]);
  const media=Math.trunc(columna.reduce((u,v)=>u+v,0)/n)||0;
  const motivo=columna.every(y=>y===columna[0])?'constante':copia(X,objetivo,modo,anchoMax-1+s)?'copia':null;
  return {objetivo,modo,media,motivo,probadas:0,lista:[],y:filas.map(i=>columna[i])}
 });
 const activas=tareas.filter(t=>!t.motivo);
 if(!activas.length)return tareas;
 function probar(v,mascara,ancho,crear,directa=false){
  for(const t of activas){
   if(!s&&(mascara&(1<<t.objetivo)))continue;
   t.probadas++;
   const r=ajustar(v,t.y);
   if(r&&!(directa&&r.m===1&&r.b===0))proponer(t,afin(crear(),r.m,r.b),ancho,r.fallos)
  }
 }

 const lecturas=[];
 const retardos=[0,1,2,3,4,5,6,7,11,15,23,31];
 const anchos=[2,3,4,5,6,7,8,9,10,12,14,15,16,20,24,30,32,48,60,64];
 const reducciones=['suma','media','bajo','alto','rango','variacion','mediana'];
 for(let c=0;c<m;c++){
  const mascara=1<<c;
  for(const d of retardos){
   if(d>=anchoMax)continue;
   const v=filas.map(i=>X[i-s-d][c]),ancho=d+1;
   probar(v,mascara,ancho,()=>lectura(c,d,ancho),true);
   probar(v.map(Math.abs),mascara,ancho,()=>['abs',lectura(c,d,ancho)]);
   lecturas.push({c,d,v})
  }
  // La última diferencia requiere dos filas incluso al combinarse
  // con una lectura contemporánea de otro sensor.
  const cambios=filas.map(i=>X[i-s][c]-X[i-s-1][c]);
  lecturas.push({c,d:1,v:cambios,delta:true})
  for(const ancho of anchos){
   if(ancho>anchoMax)continue;
   const ventanas=filas.map(i=>X.slice(i-s-ancho+1,i-s+1));
   for(const r of reducciones){
    const a=[r,['c',c]];
    probar(ventanas.map(w=>calcular41(a,w)),mascara,ancho,()=>a)
   }
   const delta=['suma',['delta',['c',c]]];
   probar(ventanas.map(w=>calcular41(delta,w)),mascara,ancho,()=>delta)
  }
 }

 // Las dos lecturas comparten una ventana. El retardo de cada una se
 // mide desde el final de esa ventana, nunca desde el canal objetivo.
 const operaciones=['+','-','*','dist','min','max','/','%','media'];
 for(let i=0;i<lecturas.length;i++)for(let j=i+1;j<lecturas.length;j++){
  const u=lecturas[i],v=lecturas[j],ancho=1+Math.max(u.d,v.d);
  if(u.d!==v.d&&Math.min(u.d,v.d)>7)continue;
  const mascara=(1<<u.c)|(1<<v.c);
  const leer=p=>p.delta?['ultimo',['delta',['c',p.c]]]:lectura(p.c,p.d,ancho);
  const A=()=>leer(u),B=()=>leer(v);
  for(const t of activas){
   if(!s&&(mascara&(1<<t.objetivo)))continue;
   t.probadas++;
   const r=ponderar(u.v,v.v,t.y);
   if(r)proponer(t,['+',afin(A(),r.a,r.c),afin(B(),r.b,0)],ancho,r.fallos)
  }
  for(const op of operaciones){
   const reversible=op==='/'||op==='%';
   for(let sentido=0;sentido<=(reversible?1:0);sentido++){
    const x=sentido?v.v:u.v,z=sentido?u.v:v.v;
    const w=Array(filas.length);
    let k=0;
    for(;k<w.length;k++){
     const a=x[k],b=z[k];
     if(!b&&reversible)break;
     switch(op){
      case '+':w[k]=a+b;break;
      case '-':w[k]=a-b;break;
      case '*':w[k]=a*b;break;
      case 'dist':w[k]=Math.abs(a-b);break;
      case 'min':w[k]=Math.min(a,b);break;
      case 'max':w[k]=Math.max(a,b);break;
      case '/':w[k]=Math.trunc(a/b);break;
      case '%':w[k]=a%b;break;
      case 'media':w[k]=Math.trunc((a+b)/2);break
     }
    }
    if(k===w.length)probar(w,mascara,ancho,()=>{
     if(op==='media')return ['/', ['+',A(),B()],['k',2]];
     return sentido?[op,B(),A()]:[op,A(),B()]
    })
   }
  }
 }
 return tareas
}

// Se mide una fila cada vez. El contexto puede cruzar el corte por la
// izquierda, de modo que ningún control se pierde por falta de historia.
function contrastar(X,t,p,desde,hasta,final=false){
 const {a,ancho}=p,{objetivo,modo,media}=t;
 const controles=hasta-desde,mitad=Math.floor(controles/2);
 let aciertos=0,persistencia=0,promedio=0,indefinidas=0,recientes=0,moda=0,fallosFinales=0;
 const frecuencias=new Map();
 for(let i=desde;i<hasta;i++){
  const fin=i+1-paso(modo),ventana=X.slice(fin-ancho,fin);
  const y=X[i][objetivo],repeticiones=1+(frecuencias.get(y)??0);
  frecuencias.set(y,repeticiones);moda=Math.max(moda,repeticiones);
  persistencia+=+(X[i-1][objetivo]===y);
  promedio+=+(media===y);
  fallosFinales++;
  try{
   // En el examen se usa la interfaz pública. Durante el ajuste los
   // programas y la matriz ya pasaron sus respectivas validaciones.
   const v=final?medir41(a,ventana):calcular41(a,ventana);
   if(v===y){aciertos++;fallosFinales=0;if(i-desde>=mitad)recientes++}
  }catch(e){
   if(!(e instanceof RangeError))throw e;
   indefinidas++
  }
 }
 return {aciertos,controles,base:Math.max(persistencia,promedio),persistencia,promedio,indefinidas,
  moda,recientes,fallosFinales,precision:aciertos/controles}
}

// Exigir mejora sobre las dos referencias y sobre la frecuencia modal
// impide aceptar una predicción constante en señales muy desequilibradas.
function razon(m,previa){
 const n=m.controles;
 if(m.moda===n)return 'constante';
 if(m.indefinidas)return 'fuera_de_dominio';
 if(previa&&(previa.precision-m.precision>.15||m.recientes/Math.ceil(n/2)<.65||
   previa.precision===1&&m.fallosFinales>=3))return 'ruptura';
 if(m.precision<.8)return 'sin_regularidad';
 if(m.aciertos-m.base<Math.ceil(n*.1)||m.aciertos<=m.moda)return 'sin_ventaja';
 return null
}

function seleccionar(X,t,cortes){
 const {objetivo,modo,media,probadas}=t;
 const d={objetivo,modo,media,probadas,propuestas:t.lista.length,motivo:t.motivo??'sin_regularidad'};
 let elegida=null;
 for(const p of t.lista){
  const a=validar41(p.a),ancho=p.ancho;
  const entrenamiento=contrastar(X,t,{a,ancho},Math.max(1,ancho-1+paso(modo)),cortes.seleccion);
  const descartada=razon(entrenamiento);
  if(descartada){if(!d.entrenamiento)d.motivo=descartada;continue}
  const seleccion=contrastar(X,t,{a,ancho},cortes.seleccion,cortes.examen);
  const motivo=razon(seleccion,entrenamiento);
  if(motivo){
   if(!d.entrenamiento)Object.assign(d,{motivo,entrenamiento,seleccion});
   continue
  }
  if(!elegida||seleccion.aciertos>elegida.seleccion.aciertos||
   seleccion.aciertos===elegida.seleccion.aciertos&&entrenamiento.precision>elegida.entrenamiento.precision)
   elegida={a,ancho,entrenamiento,seleccion}
 }
 if(elegida)Object.assign(d,elegida,{motivo:'seleccionada'});
 return d
}

export function descubrir41(filas,{flow=true}={}){
 if(typeof flow!=='boolean')throw TypeError('flow debe ser booleano.');
 const X=matriz(filas),n=X.length,cortes={seleccion:Math.floor(3*n/5),examen:Math.floor(4*n/5)};
 const entrenamiento=X.slice(0,cortes.seleccion),desarrollo=X.slice(0,cortes.examen);
 const tareas=['predecir','reconstruir'].flatMap(modo=>explorar(entrenamiento,modo,flow));
 const detalle=tareas.map(t=>seleccionar(desarrollo,t,cortes));
 // El plan queda cerrado antes del primer acceso a una etiqueta del examen.
 // Se prioriza la ganancia frente a la mejor referencia del tramo interno.
 const plan=detalle.filter(t=>t.a).sort((u,v)=>
  (v.seleccion.aciertos-v.seleccion.base)-(u.seleccion.aciertos-u.seleccion.base));
 const aceptadas=[];
 for(const t of plan){
  const examen=contrastar(X,t,t,cortes.examen,n,true);
  t.examen=examen;
  t.motivo=razon(examen,t.seleccion)??'aceptada';
  if(t.motivo==='aceptada'){
   const {a,ancho,objetivo,modo,media,entrenamiento,seleccion}=t;
   aceptadas.push({a,ancho,objetivo,modo,media,entrenamiento,seleccion,...examen})
  }
 }
 return {tareas:tareas.length,probadas:tareas.reduce((s,t)=>s+t.probadas,0),seleccionadas:plan.length,
  aceptadas,rechazadas:tareas.length-aceptadas.length,cortes,detalle}
}
