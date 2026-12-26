// Reloj compartido por las recompensas, el cuaderno y el presupuesto de
// búsqueda. La hora de origen solo la cambia el validador de cada logro.
const natural=n=>Number.isSafeInteger(n)&&n>=0;
const umbral=.7;
function transcurrido(d,ahora){
 if(!natural(d.racha)||!d.racha||!natural(d.ultima)||!natural(ahora)||ahora<d.ultima||
    !Number.isInteger(d.minutos)||d.minutos<1||d.minutos>1440)return -1;
 const dt=ahora-d.ultima;
 return dt<60000*d.minutos?dt:-1
}

// La primera prueba conserva la caída lineal. Cada logro consecutivo
// aumenta la persistencia con rendimientos decrecientes. Acotar el exponente
// evita convertir una racha larga en un interruptor al final del plazo.
function retencion(n,dt,plazo){
 if(!natural(n)||n===0||dt<0||dt>=plazo)return 0;
 return 1-(dt/plazo)**Math.min(12,1+Math.sqrt(n-1))
}
export function foco35(d,ahora=Date.now()){
 const dt=transcurrido(d,ahora);
 if(dt<0)return {tarea:null,racha:0,restan:0,atencion:0};
 const plazo=60000*d.minutos;
 const atencion=d.racha/(1+d.racha)*retencion(d.racha,dt,plazo);
 return {tarea:d.tarea,racha:d.racha,restan:plazo-dt,atencion}
}
export function ritmo37(d,ahora=Date.now()){
 const dt=transcurrido(d,ahora);
 const n=natural(d.continuidad)?d.continuidad:0;
 const fraccion=retencion(n,dt,60000*d.minutos);
 const intensidad=n/(1+n)*fraccion;
 const capacidad=6+Math.ceil(Math.min(18,2*n)*fraccion);
 return {intensidad,capacidad,exploraciones:1+Math.floor(4*intensidad),combinar:true,refuerzo:intensidad>=umbral}
}

// Primer milisegundo fuera del refuerzo alto. Combinar sigue disponible. Para
// informar del tiempo restante. Usar la propia decisión del motor evita
// discrepancias por redondeo cerca del umbral o del final del intervalo.
export function ventana42(d,ahora=Date.now()){
 const dt=transcurrido(d,ahora);
 if(dt<0)return {refuerzoMs:0,plazoMs:0};
 const plazoMs=d.minutos*60000-dt;
 if(!ritmo37(d,ahora).refuerzo)return {refuerzoMs:0,plazoMs};
 let activo=0,fin=plazoMs;
 while(fin-activo>1){
  const paso=Math.floor((activo+fin)/2);
  if(ritmo37(d,ahora+paso).refuerzo)activo=paso;
  else fin=paso
 }
 return {refuerzoMs:fin,plazoMs}
}
