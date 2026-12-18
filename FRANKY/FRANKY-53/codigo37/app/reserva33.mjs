import {numeros33,permutar33,mezclar33} from './numeros33.mjs';
// Familias que se reservan fuera de los dos entrenamientos. Solo el corrector recibe esta clave.
export const familias33=['rutas en una cuadrícula','secciones de una encuesta','engranajes acoplados','dos afluentes','bloques de cuatro colores','variación de una cosecha','catálogo astronómico','curva de cuarto grado','presupuesto y ventana de tiempo','pedidos por turno y unidad','dos escalas de una curva','conteo de teselas','rueda de residuos','orden de tres muestras'];
const claves=[[0],[1],[2],[3],[4],[5],[6],[7],[1,3],[2,4],[5,7],[0,7],[],[]];
export function examen33(j,seed){
 const {r,p,fila}=numeros33(seed);
 function lote(){
  let reserva=3000+r(3000);
  const filas=Array.from({length:24},(_,i)=>{
   const f=fila(),[a,b,c,d]=f;
   if(j===0){
    const l=2+r(9),m=2+r(9);
    let fila=Array(l+1).fill(1);
    for(let t=1;t<=m;t++)for(let u=1;u<=l;u++)fila[u]+=fila[u-1];
    let coef=1;for(let k=1;k<=m;k++)coef=coef*(l+k)/k;
    f[2]=fila[l];f[4]=coef
   }
   if(j===1){f[4]=a+b+c+d}
   if(j===2){f[0]=a*19;f[1]=a*23}
   if(j===3){reserva+=a+b;f[2]=reserva}
   if(j===4){f[2]=Math.floor(i/4)+100;f[3]=[41,48,55,62][i%4]}
   if(j===5)f[2]=Math.round(100*(b-a)/a);
   if(j===6)f[0]=(1n<<61n)+BigInt(a*b)*1024n;
   if(j===7){
    const z=r(4)*24+i;f[2]=z;
    f[3]=z**4-3*z**3+z**2+14*z+9
   }
   if(j===8){reserva+=d;f[2]=a+b;f[4]=reserva}
   if(j===9){f[0]=Math.floor(i/3)+171;f[1]=[89,57,44][i%3];f[2]=c*7;f[4]=c*47}
   if(j===10){f[2]=Math.round((b-a)*1000/a);f[3]=i+r(3)*24;f[4]=3*f[3]**3+13*f[3]-4}
   if(j===11){
    const n=i+r(3)*24+1;f[2]=n;f[3]=n*(n+1)*(2*n+1);
    f[4]=0;for(let u=1;u<=n;u++)f[4]+=6*u*u
   }
   if(j===12)f[2]=(a*7+b)%29;
   if(j===13)f[3]=[a,b,c].sort((x,y)=>x-y)[1];
   return f
  });
  return [3,8].includes(j)?filas:mezclar33(filas,r)
 }
 const ref=lote(),bien=lote(),espera=claves[j],cols=[[2],[4],[1],[2],[3],[2],[0],[3],[2,4],[4,1],[2,4],[4,2],[],[]][j];
 const observadas=cols.map((col,h)=>{
  const f=bien.map(t=>t.slice()),k=1+r(23),v=f[k][col];
  if(espera[h]===4)f[k][col]=f[(k+1)%24][col]===v?v+1:f[(k+1)%24][col];
  else if(espera[h]===6)f[k][col]+=BigInt(2*r(128)+1);
  else f[k][col]+=r(2)?1+r(5):-(1+r(5));
  return permutar33(f,p)
 });
 return {referencia:permutar33(ref,p),sana:permutar33(bien,p),espera,observadas}
}
