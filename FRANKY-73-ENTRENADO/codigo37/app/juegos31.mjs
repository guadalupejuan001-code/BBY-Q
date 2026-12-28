import {azar30} from './ejercicios30.mjs';
// Contratos cerrados sobre fichas, números y series cortas. Ningún argumento es una función.
export const juegos31=[
 ['reparto','Reparto de colores','semantico','Solo es válido repartir exactamente K piedras entre tres bolsas. El orden no cambia la validez.','datos'],
 ['escalera','Escalones','simbolico','Cada K puntos se sube un escalón. La ficha azul vale el doble que la roja.','cálculo'],
 ['ritmo','Dos campanas','temporal','Cada separación de K pulsos o menos conserva la racha. Se mide su máximo.','tiempo'],
 ['dueto','Dos voces','concurrencia','Solo se forma un acorde por cada pareja de notas de voces distintas. Las notas pendientes esperan su pareja.','orden'],
 ['coste','Collage','recursos','Cada pieza cuesta dos movimientos y cada cambio de color añade uno. El presupuesto es un límite superior.','recursos'],
 ['album','Dos álbumes','distribuido','Ambos álbumes conservan la unión de todas las estampas al terminar la ronda. Las copias repetidas no cambian el conjunto.','integridad'],
 ['paleta','Selector de color','interfaz','Aplicar confirma la muestra. Cancelar restaura el color confirmado. La vista y el color guardado se comprueban al final.','estado'],
 ['rescate','Copia de un mural','recuperacion','Después de una interrupción debe reaparecer la última copia, aunque se haya editado el mural desde entonces.','integridad'],
 ['modelo','Clasificador de figuras','ia','Dos medidas intercambiables deben dar la misma clase. Los empates pertenecen al grupo inferior.','decisión'],
 ['decimal','Redondeo de puntos','precision','Al pasar de milésimas a centésimas se redondea una sola vez y los empates positivos suben.','cálculo'],
 ['jardin','Jardín de cuatro colores','genetico','La puntuación es el número de flores del color solicitado en su posición. Cada acierto vale uno.','datos']
].map(([id,nombre,metodo,ley,impacto],j)=>({id,nombre,metodo,ley,impacto,j,metodos:['azar',metodo,'cobertura','hibrido',...(j===1?['concolico']:[])]}));
const abc=[null,null,null,['sol','luna'],['rojo','azul','verde'],['A recibe sol','A recibe mar','A recibe luz','B recibe sol','B recibe mar','B recibe luz'],['coral','menta','aplicar','cancelar'],['rojo','azul','guardar','interrumpir'],null,null,['lila','menta','coral','azul']];
export function ficha31(j,x){
 return abc[j]?x.map(t=>abc[j][t]).join(' → '):x.join(' · ')
}
const entero=(i,m)=>Number.isInteger(i)&&i>=0&&i<=m;
export function marco31(j,seed){
 if(!entero(j,10)||!entero(seed,4294967295))throw Error('Ejercicio o semilla fuera del conjunto.');
 const r=azar30((seed^Math.imul(j+1,43973))>>>0),k=5+r(8),color=Array.from({length:8},()=>r(4));
 const [base,min,max]=[[k+1,3,3],[4*k+1,2,2],[2*k+2,3,7],[2,4,10],[3,3,10],[6,3,10],[4,3,10],[4,3,10],[2*k+1,2,2],[1000,2,2],[4,8,8]][j];
 const contexto=['K = '+k,'K = '+k+' · puntos = roja + 2 × azul','K = '+k+' pulsos','Dos voces · sol y luna','Tres colores · cada fila comienza sin color','Dos álbumes de tres estampas','Color inicial · gris','Mural y copia iniciales · blanco','Dos medidas de 0 a '+(2*k)+' · centro '+k,'Dos cantidades de 0 a 999 milésimas','Objetivo · '+ficha31(10,color)][j];
 return {j,k,base,min,max,color,contexto,variacion:r(120)}
}
// Ajuste del clasificador de dos centroides a una cuadrícula simétrica, con grupos equiponderados.
function clase31(k,x,v){
 const grupos=[[],[]];
 for(const d of [-2,-1,1,2])for(const b of [-1,1])grupos[+(d>0)].push([k+d+b,k+d-b]);
 const centros=grupos.map(g=>[0,1].map(i=>g.reduce((s,p)=>s+p[i],0)/g.length));
 const distancia=(a,b)=>{
  const w=1+Number(v===1&&a<k)+Number(v===2&&a>=k&&b>=k-2)+Number(v===3&&a%2===1&&b<k)+Number(v===4&&a%3===2&&b%2===1)*2+Number(v===5&&a>b&&a+b<=2*k)+Number(v===6&&a<k&&b>=k)*2+Number(v===7&&a>k&&b<k&&a%2===0)+Number(v===8&&a>b&&a>=k+2&&b%2===0)+Number(v===9&&a>k&&b<k&&a%3===k%3)+Number(v===10&&a>b&&b<k&&a%2!==k%2)*2;
  const ds=centros.map(([p,q])=>w*(a-p)**2+(b-q)**2);return ds[1]<ds[0]?'alto':'bajo'
 };
 return distancia(x[0],x[1])
}
export function medir31(e,v,x){
 const {j,k,min,max,base,color,variacion:u}=e;
 if(!entero(v,10)||!Array.isArray(x)||x.length<min||x.length>max||![...x].every(n=>entero(n,base-1)))throw Error('Ficha fuera del dominio.');
 const [a,b,c]=x,suma=x.reduce((p,t)=>p+t,0),huellas=new Set(),ruta=[],notas=[];
 const marca=t=>huellas.add(String(t));
 let debe,da,aptitud=0;
 if(j===0){
  debe=suma===k;da=c===k-a-b;
  if(v===1&&a===0&&b>0||v===2&&a===b&&c>0||v===3&&c===0&&a!==b||v===4&&a<b&&b<c)da=false;
  if(v===5&&suma===k+1||v===6&&suma===k-1)da=true;
  if(v===7&&suma===k&&b>c&&a>0||v===8&&suma===k&&a>0&&a===c)da=false;
  if(v===9&&suma===k&&x[u%3]===u%(k+1))da=false;
  if(v===10&&suma===k&&c>b&&b>=a)da=false;
  marca(Math.sign(suma-k));marca(a===b?'empate':'distintos');marca('ceros'+x.filter(n=>!n).length);
  notas.push('Total '+suma+' de '+k);aptitud=-Math.abs(suma-k)
 }else if(j===1){
  const z=a+2*b;
  debe=0;for(let t=k;t<=z;t+=k)debe++;
  da=Math.floor(z/k);
  // Se observa el camino de comparaciones de la escalera pública, sin señales del defecto.
  for(let t=k;t<=12*k;t+=k){const sube=z>=t;ruta.push({t,sube});marca(t+'/'+sube);if(!sube)break}
  if(v===1&&z===2*k||v===2&&z===3*k-1||v===3&&z===k+1||v===4&&z===7*k&&a>0||v===5&&z>=4*k&&z<5*k&&a<b||v===6&&z===5*k+1||v===7&&z%k===0&&b>a&&a>0||v===8&&z%k===2&&a>0&&b>0)da++;
  if(v===9&&z%k===u%k&&z>=k)da++;
  if(v===10&&z>2*k&&z<8*k&&a%4===u%4&&b%2===1)da++;
  notas.push('Puntos '+z+' · ancho '+k);aptitud=-Math.min(z%k,k-z%k)
 }else if(j===2){
  let actual=0,pico=0;
  debe=Math.max(...x.map(n=>n<=k?'a':' ').join('').split(' ').map(s=>s.length));da=0;
  for(const [i,t]of x.entries()){
   marca(Math.sign(t-k)+'/'+Math.min(2,actual));
   if(t<=k){
    if(!(v===1&&t===k||v===2&&t===0&&actual||v===3&&t===k-1&&x[i-1]>k||v===4&&t===x[i-1]&&t>0&&t<k-1||v===5&&i>=2&&x[i-2]===0&&t>0&&actual>0||v===6&&t===1&&actual>=1||v===7&&t===k&&i===0||v===8&&i>=2&&t>0&&x[i-2]===t||v===9&&t===u%(k+1)&&i>0||v===10&&t<k&&x[i-1]>k&&t<=Math.floor(k/2)))actual++
   }else actual=0;
   pico=Math.max(pico,actual)
  }
  da=pico;notas.push('Pausas entre notas · '+x.join(' '));aptitud=pico
 }else if(j===3){
  debe=Math.min(suma,x.length-suma);
  let cola=[0,0],acordes=0;
  for(const [i,t]of x.entries()){
   marca(Math.max(-3,Math.min(3,cola[0]-cola[1]))+'/'+t);
   if(cola[1-t]){
    if(!(v===1&&cola[1-t]===3||v===2&&i===x.length-1&&cola[1-t]===2||v===3&&i>=3&&t===0&&x[i-3]===1&&cola[1-t]===1||v===4&&cola[1-t]===5||v===5&&i>=4&&x[i-2]===t&&x[i-1]!==t||v===6&&cola[1-t]===4&&t===0||v===7&&i===1&&t===1||v===8&&t===0&&cola[1-t]===2&&i>3||v===9&&i===2+u%5&&t===u%2||v===10&&x[i-2]===t&&cola[1-t]===1&&i>2))acordes++;
    cola[1-t]--
   }else cola[t]++
  }
  da=acordes;notas.push('Sol '+(x.length-suma)+' · luna '+suma);aptitud=debe
 }else if(j===4){
  const cambios=x.slice(1).filter((n,i)=>n!==x[i]).length;
  const limite=2*x.length+cambios;let trabajo=0,racha=0;
  for(const [i,t]of x.entries()){
   racha=i&&x[i-1]===t?racha+1:1;
   marca(t+'/'+Math.min(4,racha));trabajo+=2+Number(i>0&&racha===1);
   if(v===1&&racha===4||v===2&&i>=4&&t===x[i-2]&&t!==x[i-1]&&x[i-3]===x[i-1]||v===3&&racha===3&&i===x.length-1||v===4&&i>5&&x[i-4]===t&&new Set(x.slice(i-3,i)).size===3||v===5&&i>=4&&racha===2&&x[i-3]!==t||v===6&&i>1&&new Set(x.slice(i-2,i+1)).size===3||v===7&&racha===5&&t===0||v===8&&racha===2&&i===2&&x[0]!==t||v===9&&racha===2+u%4&&t===u%3||v===10&&i>=3&&t===x[i-3]&&x[i-1]!==t&&x[i-2]!==t)trabajo+=x.length
  }
  debe=limite;da=trabajo;notas.push('Límite '+limite+' · movimientos '+trabajo);aptitud=racha
 }else if(j===5){
  const esperadas=[...new Set(x.map(t=>t%3))].sort().join('');
  debe=[esperadas,esperadas];
  const vistos=[new Set(),new Set()];
  for(const t of x){
   const lado=+(t>2),id=t%3,otro=1-lado;
   marca(lado+'/'+vistos[lado].size+'/'+vistos[otro].size);
   if(v===1&&vistos[lado].has(id)&&vistos[otro].size===0)vistos[lado].delete(id);
   else vistos[lado].add(id)
  }
  const recoger=(a,b,i)=>{
   const z=new Set(a);
   for(const t of b){
    if(v===2&&i===1&&a.size===2&&b.size===1||v===3&&i===0&&b.size===3&&a.size===0||v===4&&i===1&&b.size===2&&a.size===2&&a.has(1)&&!b.has(1)||v===5&&i===0&&a.size===1&&b.size===2&&t===2||v===6&&a.size===0&&b.size===2||v===7&&a.size===1&&b.size===1&&i===1||v===8&&i===0&&a.size===1&&b.size===3||v===9&&i===u%2&&a.size===1&&b.size>0&&t===u%3||v===10&&a.size===2&&b.size===3&&i===u%2)continue;
    z.add(t)
   }
   return [...z].sort().join('')
  };
  da=[recoger(vistos[0],vistos[1],0),recoger(vistos[1],vistos[0],1)];
  notas.push('0 sol · 1 mar · 2 luz. Conjuntos después del intercambio simulado.');aptitud=esperadas.length
  }else if(j===7){
  // Copias completas. La interrupción descarta el borrador y lee la copia de mayor generación.
  let validas=['blanco'],ideal='blanco',actual='blanco',version=0;
  const slots=[{n:0,col:'blanco'},null];
  for(const [i,t]of x.entries()){
   marca(Math.min(2,version)+'/'+(actual===validas.at(-1)?'igual':'distinto')+'/'+t);
   if(t<2)actual=ideal=abc[j][t];
   if(t===2){
    validas.push(ideal);version++;
    slots[version%2]={n:version,col:actual}
   }
   if(t===3){
    ideal=validas.at(-1);
    const disponibles=slots.filter(Boolean).sort((a,b)=>b.n-a.n);
    if(v===1&&version>=2&&version%2===0)actual=disponibles[1].col;
    else if(v===2&&version&&actual!==disponibles[0].col)actual='blanco';
    else if(v===3&&version&&x[i-1]===3)actual='blanco';
    else if(v===4&&version===3&&x[i-1]===1)actual=disponibles[1].col;
    else if(v===5&&version===1&&x[i-1]===2&&actual===abc[j][1])actual=disponibles[1].col;
    else if(v===6&&version>=1&&x[i-1]===2&&x[i-2]===0)actual=disponibles[1].col;
    else if(v===7&&version===2&&x[i-1]===0)actual=disponibles[1].col;
    else if(v===8&&version===1&&x[i-1]===3)actual=disponibles[1].col;
    else if(v===9&&version>=1&&x[i-2]===u%2&&x[i-1]===(u+1)%2)actual=disponibles[1].col;
    else if(v===10&&version>=1&&x[i-1]===u%2&&x[i-2]===2)actual=disponibles[1].col;
    else actual=disponibles[0].col
   }
  }
  debe=[validas.at(-1),ideal];da=[slots[version%2].col,actual];aptitud=version;
  notas.push('Copia más reciente y mural actual · '+version+' guardados')
 }else if(j===6){
  // El oráculo recompone el historial de ediciones, la vista probada mantiene dos registros.
  const blanco='gris',val=t=>abc[j][t];
  let confirmada=blanco,vista=blanco,previa=blanco,guardados=0;
  const historia=[],copias=[blanco];
  for(const [i,t]of x.entries()){
   marca((vista===confirmada?'igual':'editada')+'/'+(confirmada===blanco?'inicio':'color')+'/'+t);
   if(t<2){vista=val(t);historia.push(vista)}
   if(t===2){
    copias.push(historia.at(-1)??blanco);guardados++;
    previa=confirmada;
    if(!(v===1&&guardados===2&&vista!==blanco))confirmada=vista
   }
   if(t===3){
    historia.push(copias.at(-1));
    if(v===2&&confirmada!==blanco&&vista!==confirmada)vista=blanco;
    else if(v===3&&i&&x[i-1]===3)vista=previa;
    else if(v===4&&i>3&&guardados===1&&x[i-2]===x[i-1]&&x[i-1]===1)confirmada=vista;
    else if(v===5&&guardados&&vista===confirmada&&x[i-1]===2)vista=blanco;
    else if(v===6&&i===1&&x[0]===0)confirmada=vista;
    else if(v===7&&guardados>1&&x[i-1]===1)vista=blanco;
    else if(v===8&&guardados===1&&x[i-1]===1)confirmada=vista;
    else if(v===9&&x[i-2]===u%2&&x[i-1]===u%2)confirmada=vista;
    else if(v===10&&guardados===1&&x[i-1]===2&&vista===abc[j][u%2])vista=previa;
    else vista=confirmada
   }
  }
  debe=[copias.at(-1),historia.at(-1)??blanco];da=[confirmada,vista];
  notas.push('Orden · confirmado y vista');aptitud=guardados
 }else if(j===8){
  debe=clase31(k,[b,a],v);da=clase31(k,[a,b],v);marca(Math.sign(a+b-2*k));marca(Math.sign(a-b)+'/orden');
  notas.push('Clase tras intercambiar las medidas frente a la original. Una discrepancia por sí sola no decide cuál de las dos es correcta.');aptitud=-Math.abs(a+b-2*k)
 }else if(j===9){
  const total=a+b;debe=Number((BigInt(total)+5n)/10n);da=Math.round(total/10);
  if(v===1)da=Math.round(a/10)+Math.round(b/10);
  if(v===2)da=Math.round((a/1000+b/1000)*100);
  if(v===3&&total%10===5&&da%2)da--;
  if(v===4&&total%100===95&&a<b)da++;
  if(v===5&&a%10===b%10&&a%10>=5||v===6&&total%10===4&&b%10>4||v===7&&total%10===6&&a>b||v===8&&total%10===0&&b%10>0||v===9&&total%10===u%10&&a%2===u%2||v===10&&a%10+b%10>=10&&Math.floor(total/10)%4===u%4)da--;
  marca(total%10);marca('cruce'+(a%10+b%10>=10));notas.push('Milésimas '+total+' · salida en centésimas');aptitud=-Math.abs(5-total%10)
 }else{
  const aciertos=x.map((t,i)=>t===color[i]);
  debe=aciertos.filter(Boolean).length;da=x.reduce((s,t,i)=>s+Number(t===color[i]),0);
  if(v===1&&debe>=6||v===2&&aciertos.slice(0,4).every(Boolean)||v===3&&aciertos.filter((ok,i)=>i%2&&ok).length===4||v===4&&debe===8||v===5&&debe===4&&aciertos[7]||v===6&&debe===3&&aciertos[2]||v===7&&debe===5&&aciertos[0]&&aciertos[4]||v===8&&debe===2&&aciertos[1]&&aciertos[3]||v===9&&debe===1+u%6&&aciertos[u%8]||v===10&&debe>=2&&debe<=5&&aciertos[u%8]&&!aciertos[(u+1)%8])da--;
  aptitud=debe;aciertos.forEach((t,i)=>{if(t)marca('flor'+i)});marca('suma'+debe);
  notas.push('Flores en posición correcta · '+debe)
 }
 return {debe,da,fallo:j===4?da>debe:JSON.stringify(debe)!==JSON.stringify(da),huellas:[...huellas],ruta,aptitud,nota:notas.join(' ')}
}
