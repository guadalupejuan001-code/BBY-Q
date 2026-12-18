import {aprendeConcepto29,clasificar29} from './concepto29.mjs';
import {idioma29} from './idioma29.mjs';
// Selección solo sobre la fuente A. La fuente B se carga después de fijar el árbol.
const recorte=(x,keys)=>Object.fromEntries(keys.map(k=>[k,x[k]]));
const pred=(a,x)=>clasificar29(a,recorte(x,a.keys)).y;
const tam=t=>Array.isArray(t)?1+tam(t[3])+tam(t[4]):0;
function explicar(t){
 if(!Array.isArray(t))return t?'positivo':'negativo';
 return '('+t[0]+' ≤ '+String(t[2])+' → '+explicar(t[3])+' | resto → '+explicar(t[4])+')'
}
function puntuar(filas,modelo){
 const base=filas.map(({x,y,id})=>({id,y,p:pred(modelo,x)}));
 const matriz=[[0,0],[0,0]];
 for(const {y,p}of base)matriz[y][p]++;
 const [[vn,fp],[fn,vp]]=matriz;
 return {n:base.length,aciertos:vn+vp,equilibrada:(vp/Math.max(1,fn+vp)+vn/Math.max(1,fp+vn))/2,matriz,errores:base.filter(o=>o.p!==o.y)}
}
export function seleccionarEvento29(filas){
 const ajuste=filas.filter((_,i)=>i%3===0),validar=filas.filter((_,i)=>i%3!==0);
 const vars=Object.keys(ajuste[0].x),recetas=[...vars.map(k=>[k])];
 for(let i=0;i<vars.length;i++)for(let k=0;k<i;k++)recetas.push([vars[k],vars[i]]);
 recetas.push(vars);
 const opciones=recetas.map(keys=>{
  const vistos=new Set();const datos=[];
  for(const fila of ajuste){
   const x=recorte(fila.x,keys),id=JSON.stringify(x);
   if(vistos.has(id+':'+(1-fila.y)))return {keys,exclusion:'contradicción'};
   if(vistos.has(id+':'+fila.y))continue;
   vistos.add(id+':'+fila.y);datos.push([x,fila.y])
  }
  try{
   const modelo=aprendeConcepto29(datos),v=puntuar(validar,modelo);
   return {keys,modelo,nodos:tam(modelo.t),validacion:v}
  }catch(e){return {keys,exclusion:e.message}}
 });
 const r=opciones.filter(o=>o.modelo).sort((a,b)=>b.validacion.equilibrada-a.validacion.equilibrada||a.nodos-b.nodos||a.keys.length-b.keys.length);
 const mayoria=+(filas.filter(f=>f.y).length*2>=filas.length);
 return {ajuste:ajuste.length,validacion:validar.length,opciones,mayoria,elegido:r[0]??null}
}
function construir(frames,objetivo){
 return frames.slice(1,objetivo==='fase'?undefined:-1).map((f,i)=>{
  const previo=frames[i],pasos=f.steps-previo.steps,ppm=k=>Math.round((f[k]-previo[k])*1e6/pasos);
  if(pasos<=0||f.ms<=previo.ms)throw Error('Los contadores deben ser crecientes.');
  const x={traducido:ppm('translated'),interpretado:ppm('interpreted'),ley:ppm('law'),ritmo:Math.round(pasos/(f.ms-previo.ms)),memoria:Math.floor(f.ram/1048576),procesadores:f.started,usb:Math.floor(f.usb/1024),nvme:f.nvme};
  const y=objetivo==='fase'?+(f.stage==='windows_userspace'):+(frames[i+2].ram<f.ram);
  return {x,y,id:f.id}
 })
}
export function estudiar29(cargar,objetivo='fase'){
 const origen=construir(cargar(128),objetivo);
 const plan=seleccionarEvento29(origen);
 if(!plan.elegido)return {objetivo,plan};
 const modelo=JSON.parse(JSON.stringify(plan.elegido.modelo));
 const examen=construir(cargar(129),objetivo),resultado=puntuar(examen,modelo);
 const base=examen.filter(r=>r.y===plan.mayoria).length;
 return {objetivo,plan,resultado,base,regla:explicar(modelo.t)}
}
export function informeEvento29(q,cargar,h){
 const n=idioma29(q);
 if(n==='/errores29'&&h.estudio){
  const r=h.estudio.resultado;
  return ['análisis de errores',r?(r.errores.length?'Fallos por captura · '+r.errores.map(a=>a.id+' predije '+a.p+', observado '+a.y).join(' · '):'No hubo fallos en la segunda serie.'):'No hubo un modelo elegible.']
 }
 if(!['/estudio29','/estudio29 fase','/estudio29 ram','analiza las capturas de reverse windows','reconoce la fase de windows','predice si bajara la ram'].includes(n))return null;
 const ram=n.endsWith('ram'),e=estudiar29(cargar,ram?'ram':'fase'),plan=e.plan;h.estudio=e;
 const inicio=(ram?'Anticipar una bajada de RAM en la siguiente captura':'Reconocer windows_userspace en la captura actual')+' · REVERSE Windows.\nComparé '+plan.opciones.length+' conjuntos de variables de la serie 128. Reservé la serie 129 para el final.';
 if(!plan.elegido)return ['investigación',inicio+'\nMe abstengo. Ningún árbol explicó el ajuste sin contradicciones dentro del límite.'];
 const v=plan.elegido.validacion,r=e.resultado;
 const fin=(r.aciertos>e.base&&r.equilibrada>.5?'Mejoró la referencia en esta serie. Haría falta comprobarlo en otra corrida.':'No supera la referencia de forma suficiente. Descarto su uso automático.');
 return ['investigación',inicio+'\nRegla · '+e.regla+'.\nValidación interna · '+v.aciertos+'/'+v.n+'. En la 129 acerté '+r.aciertos+'/'+r.n+'. Predecir siempre la clase mayoritaria de la 128 habría dado '+e.base+'/'+r.n+'.\nDetecté '+r.matriz[1][1]+' de '+(r.matriz[1][0]+r.matriz[1][1])+' positivos. Hubo '+r.matriz[0][1]+' falsas alarmas. '+fin+'\nPuedes ver /errores29. Son capturas históricas.', 'Elegí por la media de las tasas de acierto de ambas clases en la serie 128. En empate preferí menos decisiones y variables. La fase y las cifras futuras quedaron fuera de los atributos. Los instantes vecinos están correlacionados. No inferí una causa.']
}

