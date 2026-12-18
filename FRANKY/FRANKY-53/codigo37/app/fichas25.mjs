// Juegos aritméticos internos. Una fila tiene de 1 a 5 fichas entre 0 y 5.
// Los dos contadores implementan la misma definición por caminos diferentes.
import {run} from './genesis13.mjs';
export const juegos25=['Rachas','Escaleras','Espejos','Extremos'];
export const metodos25=['Al azar','Cambiar un bit','Repetir','Dar pasos','Reflejar','Probar bordes'];
export const reglas25=[
 'Todas las fichas tienen el mismo valor.',
 'Cada paso sube uno o cada paso baja uno.',
 'Se lee igual en ambas direcciones y hay dos o más valores distintos.',
 'Los extremos son 0 y 5 en cualquier orden. El interior solo contiene valores del 1 al 4.'
];
const rango=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
function comprobar(ok){if(!ok)throw Error('Ejercicio de fichas fuera de su dominio.')}
export function resultado25(j,k,v,a){
 comprobar(rango(j,0,3)&&rango(k,3,5)&&rango(v,0,8)&&Array.isArray(a)&&rango(a.length,1,5));
 for(const t of a)comprobar(rango(t,0,5));
 // Oráculo por ventanas completas, independiente de la variante.
 let esperado=0;
 for(let i=0;i+k<=a.length;i++){
  const w=a.slice(i,i+k),x=w[0],y=w[k-1];
  const ok=j===0?new Set(w).size===1:
   j===1?w.every((n,p)=>n===x+p)||w.every((n,p)=>n===x-p):
   j===2?new Set(w).size>1&&w.join('')===w.slice().reverse().join(''):
   ((x===0&&y===5)||(x===5&&y===0))&&w.slice(1,-1).every(n=>n>=1&&n<=4);
  esperado+=Number(ok);
 }
 // Contador por posición de llegada. La edición 0 siempre es el control.
 // Las variantes 1 y 2 omiten un punto. Las 3 y 4 cuentan dos veces.
 // Las 5 y 6 omiten solo ventanas desplazadas a la derecha.
 // Las 7 y 8 otorgan un segundo punto según la paridad de la ficha posterior.
 let observado=0;
 for(let p=k-1;p<a.length;p++){
  const b=p-k+1;
  let ok=true,distinto=false;
  const d=a[b+1]-a[b];
  for(let i=b;i<=p;i++){
   distinto||=a[i]!==a[b];
   if(j===0&&a[i]!==a[p])ok=false;
   if(j===1&&i>b&&(Math.abs(d)!==1||a[i]-a[i-1]!==d))ok=false;
   if(j===2&&a[i]!==a[p-i+b])ok=false;
   if(j===3&&i>b&&i<p&&(a[i]===0||a[i]===5))ok=false;
  }
  if(j===2&&!distinto||j===3&&Math.abs(a[b]-a[p])!==5)ok=false;
  if(!ok)continue;
  const cambiar=v>=7?p+1<a.length&&(v===7)===(a[p+1]%2===0):v!==0&&(v<5||b>0)&&((v%2===1)===(a[b]<3));
  observado+=cambiar?(v===3||v===4||v>=7?2:0):1;
 }
 return {esperado,observado};
}
// Estas tres tablas pequeñas se obtienen de ejercicios ya aprendidos en Genesis.
const seis=[0,1,2,3,4,5];
const pasos=seis.map(limite=>run('IR-022',{limite,paso:1}).value);
const bits=seis.map(n=>[1,2,4].map(m=>run('unit:VI-43',[n,m]).value).filter(t=>rango(t,0,5)));
const bordes=seis.map(centro=>Object.values(run('VI-43',{centro,distancia:1,salto:1}).value).filter(t=>rango(t,0,5)));
export function tablas25(){return {pasos,bits,bordes}}
export function azar25(s){
 comprobar(rango(s,0,4294967295));
 return n=>{
  s=(s+0x6d2b79f5)>>>0;
  let t=Math.imul(s^(s>>>15),s|1);
  t^=t+Math.imul(t^(t>>>7),t|61);
  return Math.floor((((t^(t>>>14))>>>0)/4294967296)*n);
 }
}
// El generador recibe el ancho público, un método y su secuencia aleatoria.
// No lee la variante del contador ni la referencia.
export function fila25(m,k,r,forma=0){
 comprobar(rango(m,0,5)&&rango(k,3,5));
 comprobar(rango(forma,0,2));
 const n=forma?Math.min(k+1,5):k+r(6-k),b=forma===1?n-k:forma===2?0:r(n-k+1);
 const a=Array.from({length:n},()=>r(6));
 if(m===0)return a;
 if(m===1){
  const t=b+r(k),opciones=bits[a[t]];
  a[t]=opciones[r(opciones.length)];
 }
 if(m===2)a.fill(a[b],b,b+k);
 if(m===3){
  const dir=r(2);
  a[b]=r(7-k)+(dir?0:k-1);
  for(let i=1;i<k;i++)a[b+i]=pasos[a[b+i-1]][dir?'superior':'inferior'];
 }
 if(m===4)for(let i=0;i<Math.floor(k/2);i++)a[b+k-i-1]=a[b+i];
 if(m===5){
  const dir=r(2);
  a[b]=dir?bordes[0][0]:bordes[5].at(-1);
  a[b+k-1]=5-a[b];
  for(let i=1;i<k-1;i++)a[b+i]=1+r(4);
 }
 return a;
}
export function reducir25(j,k,v,fila){
 let a=fila.slice(),consultas=0;
 const dif=x=>{consultas++;const q=resultado25(j,k,v,x);return Math.sign(q.observado-q.esperado)};
 const signo=dif(a);
 comprobar(signo!==0);
 // Prueba las subfilas contiguas de menor longitud antes de simplificar valores.
 // Se comprueba el signo en cada simplificación y se repite al final.
 outer:for(let n=k;n<=fila.length;n++)for(let i=0;i+n<=fila.length;i++){
  const w=fila.slice(i,i+n);
  if(dif(w)===signo){a=w;break outer}
 }
 for(let i=0;i<a.length;i++){
  for(let t=0;t<a[i];t++){
   const w=a.slice();w[i]=t;
   if(dif(w)===signo){a=w;break}
  }
 }
 comprobar(dif(a)===signo);
 const limpio=resultado25(j,k,0,a);
 comprobar(limpio.esperado===limpio.observado);
 return {fila:a,...resultado25(j,k,v,a),control:limpio.observado,consultas:consultas+2};
}
