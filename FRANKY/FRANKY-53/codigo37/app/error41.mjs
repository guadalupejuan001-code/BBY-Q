// Una propuesta ya cerrada produce etiquetas de error. La regla de aviso
// solo puede consultar filas anteriores, incluso al reconstruir un canal.
import {validar41,matriz41,calcular41} from './instrumento41.mjs';

function serie(filas){
 if(!Array.isArray(filas)||!filas.length)throw TypeError('Se espera una serie de filas.');
 const X=[];
 for(let i=0;i<filas.length;i+=256){
  const bloque=matriz41(filas.slice(i,i+256));
  if(X.length&&bloque[0].length!==X[0].length)throw TypeError('Serie irregular.');
  X.push(...bloque)
 }
 return X
}

function etiqueta(X,p,t){
 const fin=p.modo==='predecir'?t:t+1;
 try{
  const y=calcular41(p.a,X.slice(fin-p.ancho,fin));
  if(!Number.isSafeInteger(y))throw TypeError('La propuesta debe dar un valor escalar.');
  return +(y!==X[t][p.objetivo])
 }catch(e){
  if(!(e instanceof RangeError))throw e;
  return 1
 }
}
function dato(X,t,f){
 const i=t-f.retardo,x=X[i][f.canal];
 if(f.tipo==='cambio')return x-X[i-1][f.canal];
 if(f.tipo==='diferencia')return x-X[i][f.otro];
 return x
}
function texto(f){
 const c=j=>'canal '+(j+1)+'[t−'+f.retardo+']';
 let v=c(f.canal);
 if(f.tipo==='cambio')v+=' − canal '+(f.canal+1)+'[t−'+(f.retardo+1)+']';
 if(f.tipo==='diferencia')v+=' − '+c(f.otro);
 return v+' '+f.operador+' '+f.umbral
}
function comprobar(x,op,u){
 return op==='='?x===u:op==='≤'?x<=u:x>=u
}
function medir(aciertos,avisos,fallos,controles){
 const precision=avisos?aciertos/avisos:0,cobertura=fallos?aciertos/fallos:0;
 const tasa=fallos/controles,f1=avisos+fallos?2*aciertos/(avisos+fallos):0;
 return {aciertos,avisos,fallos,controles,precision,cobertura,tasa,f1}
}
function util(m){
 return m.aciertos>=4&&m.precision>=.5&&m.cobertura>=.5&&m.precision-m.tasa>=.2
}

// Un barrido ordenado permite valorar todas las igualdades y los cortes
// inferiores y superiores de una señal sin volver a recorrer cada fila.
function entrenar(X,p,desde,hasta){
 const controles=hasta-desde;
 const errores=Array.from({length:controles},(_,i)=>etiqueta(X,p,desde+i));
 const fallos=errores.reduce((s,x)=>s+x,0);
 if(fallos<4||fallos===controles)return null;
 let mejor=null;
 function buscar(f){
  const grupos=new Map();
  for(let i=0;i<controles;i++){
   const x=dato(X,desde+i,f);
   let g=grupos.get(x);
   if(!g){g={n:0,e:0};grupos.set(x,g)}
   g.n++;g.e+=errores[i]
  }
  function evaluar(operador,umbral,avisos,aciertos){
   if(aciertos<4||aciertos*2<fallos||aciertos*2<avisos)return;
   const m=medir(aciertos,avisos,fallos,controles);
   if(util(m)&&(!mejor||m.f1>mejor.aprendizaje.f1))
    mejor={condicion:{...f,operador,umbral},aprendizaje:m}
  }
  let n=0,e=0;
  for(const u of [...grupos.keys()].sort((a,b)=>a-b)){
   const g=grupos.get(u);
   evaluar('=',u,g.n,g.e);
   evaluar('≥',u,controles-n,fallos-e);
   n+=g.n;e+=g.e;
   evaluar('≤',u,n,e)
  }
 }
 const m=X[0].length;
 for(const tipo of ['valor','cambio'])for(const retardo of [1,2,3])for(let canal=0;canal<m;canal++)
  buscar({tipo,retardo,canal});
 for(let canal=0;canal<m;canal++)for(let otro=canal+1;otro<m;otro++)
  buscar({tipo:'diferencia',retardo:1,canal,otro});
 return mejor
}

export function diagnosticar41(filas,p){
 const X=serie(filas),corte=Math.floor(X.length/2);
 if(!p||!['predecir','reconstruir'].includes(p.modo)||!Number.isInteger(p.ancho)||p.ancho<1||p.ancho>256||
  !Number.isInteger(p.objetivo)||p.objetivo<0||p.objetivo>=X[0].length)throw TypeError('Propuesta inválida.');
 const a=validar41(p.a);
 function revisar(t){
  if(t[0]==='c'&&(t[1]>=X[0].length||p.modo==='reconstruir'&&t[1]===p.objetivo))
   throw TypeError('Canal de propuesta inválido.');
  for(const h of t.slice(1))if(Array.isArray(h))revisar(h)
 }
 revisar(a);
 const propuesta={a,objetivo:p.objetivo,modo:p.modo,ancho:p.ancho};
 const desde=Math.max(4,p.ancho-(p.modo==='reconstruir'?1:0));
 if(corte-desde<8)return null;
 const elegida=entrenar(X,propuesta,desde,corte);
 if(!elegida)return null;
 const f=elegida.condicion;
 let aciertos=0,avisos=0,fallos=0;
 for(let i=corte;i<X.length;i++){
  const aviso=comprobar(dato(X,i,f),f.operador,f.umbral);
  const fallo=etiqueta(X,propuesta,i);
  avisos+=+aviso;fallos+=fallo;
  if(aviso)aciertos+=fallo
 }
 const m=medir(aciertos,avisos,fallos,X.length-corte);
 return util(m)?{regla:texto(f),...elegida,...m,corte,desde}:null
}
