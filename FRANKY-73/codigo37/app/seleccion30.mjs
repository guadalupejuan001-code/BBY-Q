import {mesas30,azar30} from './ejercicios30.mjs';
import {ensayo30} from './muestreo30.mjs';
// Cada fila resume cuándo apareció la primera contradicción, o 0 si no se observó.
// Las curvas se calculan sin incluir la identidad de la variante en los predictores.
export function practicar30(seed){
 let total=0,intentos=0,aciertos=0;
 const filas=mesas30.map(({metodos},j)=>[1,2].map(v=>metodos.map(m=>{
  const res=ensayo30(j,v,seed,m,null,32,false);intentos+=res.n;total++;aciertos+=+res.hallado;
  return res.hallado?res.n:0
 })));
 return {filas,intentos,total,aciertos}
}
export function agregar30(datos,otras){
 return datos.map((x,j)=>x.concat(otras[j]))
}
function construir(muestras,mesa){
 const {metodos}=mesa,r=metodos.map(()=>0),horario=[];
 let activas=muestras.slice();
 // Se elige el bloque que resuelve más ejemplos pendientes por intento invertido.
 // El primer éxito puede ser tardío. Se contemplan bloques del presupuesto restante completo.
 while(horario.length<32){
  let valor=0,vista=0,cual=-1,ancho=1;
  for(const [i]of metodos.entries()){
   const cuenta=new Uint16Array(33);
   for(const f of activas)if(f[i]>r[i])cuenta[f[i]-r[i]]++;
   let acum=0;
   for(let b=1;b<=32-horario.length;b++){
    acum+=cuenta[b];
    const v=acum/b;
    if(v>valor||v===valor&&acum>vista){valor=v;vista=acum;cual=i;ancho=b}
   }
  }
  if(cual===-1){
   // Si queda presupuesto sin evidencia marginal, diversificar según las curvas globales.
   const posibles=metodos.map((m,i)=>({i,p:muestras.reduce((a,t)=>a+(t[i]?1/(t[i]+3):0),0)/(1+r[i])}));
   cual=posibles.sort((a,b)=>b.p-a.p)[0].i
  }
  for(let t=0;t<ancho;t++)horario.push(metodos[cual]);
  r[cual]+=ancho;
  activas=activas.filter(t=>!t[cual]||t[cual]>r[cual])
 }
 return horario
}
export function plan30(datos){
 return mesas30.map((m,j)=>construir(datos[j],m))
}
export function compactar30(plan){
 const sec=[];
 for(const m of plan){
  if(sec.at(-1)?.m===m)sec.at(-1).n++;
  else sec.push({m,n:1})
 }
 return sec
}
export function reto30(seed){
 const r=azar30(seed);
 // El orden cambia incluso entre las dos mesas de control. El método recibe solo la mesa.
 const orden=mesas30.map((_,i)=>i);
 for(let i=orden.length-1;i>0;i--){const k=r(i+1);[orden[i],orden[k]]=[orden[k],orden[i]]}
 return orden.map((j,i)=>({j,v:i<2?0:1+r(3),seed:r(4294967296)}))
}
export function campana30(plan,seed,modo='plan'){
 const casos=reto30(seed).map(({j,v,seed:s})=>({v,...ensayo30(j,v,s,modo,plan)}));
 return {seed,modo,casos,resumen:resumir30(casos)}
}
export function resumir30(casos){
 const errores=casos.filter(z=>z.v>0),descubiertos=errores.filter(r=>r.hallado),limpios=casos.filter(z=>!z.v);
 return {ensayos:casos.length,defectos:errores.length,detectados:descubiertos.length,controles:limpios.length,falsas:limpios.filter(r=>r.hallado).length,intentos:casos.reduce((s,r)=>s+r.n,0),alPrimero:descubiertos.filter(r=>r.n===1).length,masCortos:descubiertos.filter(r=>r.caso?.reducido?.length<r.caso?.original?.length).length}
}

