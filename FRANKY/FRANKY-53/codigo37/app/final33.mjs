import {numeros33,mezclar33,permutar33} from './numeros33.mjs';
// Segunda reserva independiente. Las claves de corrección nunca se pasan al agente.
export const nombresFinal33=['caracolas y mosaicos','cinco canales de reparto','longitudes de onda','desplazamiento firmado','seis vistas por objeto','rendimiento de huertas','distancias con signo','calibración de una lente','colecciones con escala y total','lecturas emparejadas y variación','copias de una pista de tiempo','distancia circular sin ley aprendida'];
const ids=[[0],[1],[2],[3],[4],[5],[6],[7],[1,2],[4,5],[0,3],[]];
export function final33(j,seed){
 const {r,fila,p}=numeros33(seed);
 function construir(){
  let z=120000+r(9000);
  const datos=Array.from({length:24},(_,i)=>{
   const t=fila(),[a,b,c,d,e]=t;
   if(j===0){let x=a%90+30; t[2]=x*x;t[3]=0;for(let y=0;y<x;y++)t[3]+=2*y+1}
   if(j===1)t[5]=a+b+c+d+e;
   if(j===2){t[1]=b*101;t[2]=b*307}
   if(j===3){t[0]=a%997-497;t[1]=b%887-440;z+=t[1]-t[0];t[5]=z}
   if(j===4){t[2]=Math.floor(i/6)+190;t[3]=51+3*(i%6)}
   if(j===5){t[2]=300+r(700);t[3]=900+r(3000);t[5]=Math.round((t[3]-t[2])*1000/t[2])}
   if(j===6)t[3]=-((1n<<58n)+BigInt(b)*2048n);
   if(j===7){const x=i-12+24*(r(5)-2);t[3]=x;t[0]=7*x**4-11*x**2+17*x-4}
   if(j===8){t[3]=a+b+c;t[4]=e*71;t[5]=e*13}
   if(j===9){t[4]=Math.floor(i/4)+149;t[1]=i%4+11;t[5]=Math.round((d-c)*10000/c)}
   if(j===10){z+=a-b;t[2]=z;t[4]=d}
   if(j===11)t[2]=Math.min((a+50000-b+50000)%50000,(b+50000-a+50000)%50000);
   return t
  });
  return [3,10].includes(j)?datos:mezclar33(datos,r)
 }
 const referencia=construir(),sana=construir(),espera=ids[j];
 const cols=[[3],[5],[2],[5],[3],[5],[3],[0],[3,4],[1,5],[4,2],[]][j];
 const observadas=cols.map((col,h)=>{
  const f=sana.map(a=>a.slice()),k=1+r(23);
  if(espera[h]===6)f[k][col]+=BigInt(1+2*r(32));
  else if(espera[h]===4)f[k][col]=f[k][col]+(j===4?3:1);
  else f[k][col]+=(r(2)?-1:1)*(1+r(4));
  return permutar33(f,p)
 });
 return {referencia:permutar33(referencia,p),sana:permutar33(sana,p),espera,observadas}
}
