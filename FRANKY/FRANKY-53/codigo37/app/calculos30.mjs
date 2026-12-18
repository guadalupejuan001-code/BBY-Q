import {azar30} from './ejercicios30.mjs';
import {rasgos29,atributos29} from './formula29.mjs';
// Prueba aritmética de la función de listas que la edición 29 utiliza en su buscador.
export function controles30(seed,n=256){
 if(!Number.isInteger(n)||n<1||n>4096)throw Error('Cantidad de muestras inválida.');
 const r=azar30(seed),bordes=[-512,-511,-1,0,1,511,512],filas=[[],[0],[-512,512],[4,1,4,1],Array(64).fill(-512),Array(64).fill(512)];
 let controles=0,fallos=0;const ejemplos=[];
 for(let i=0;i<n;i++){
  const x=filas[i]??Array.from({length:i%9===0?64:r(65)},()=>i%2?bordes[r(7)]:r(1025)-512);
  const f=rasgos29(x),a=rasgos29([...x].reverse()),invariantes=[2,3,4,5,6,7,8,9,11,12,13,14,15,17,21,22,23];
  const probar=(op,valor,real,regla)=>{
   controles++;
   if(valor===real)return;
   fallos++;if(ejemplos.length<4)ejemplos.push({x,atributo:atributos29[op],valor,real,regla})
  };
  for(const k of invariantes)probar(k,f[k],a[k],'inversión');
  probar(18,f[18],a[19],'ascensos y descensos');
  probar(19,f[19],a[18],'descensos y ascensos');
  probar(20,f[20]*(x.length%2?1:-1),a[20],'paridad de la alternancia');
  probar(16,(x.length+1)*f[5]-f[16],a[16],'posición reflejada');
  const suma=x.reduce((s,k)=>s+BigInt(k),0n),cuadrados=x.reduce((s,k)=>s+BigInt(k)**2n,0n);
  probar(5,Number(suma),f[5],'enteros de precisión arbitraria');
  probar(12,Number(cuadrados),f[12],'enteros de precisión arbitraria');
  const moda=x.slice().sort((a,b)=>x.filter(t=>t===b).length-x.filter(t=>t===a).length)[0]??0;
  probar(10,moda,f[10],'frecuencia y primer desempate');
  probar(22,x.length-new Set(x).size,f[22],'cantidad de repetidos')
 }
 return {seed,n,controles,fallos,ejemplos}
}
export function calculos30(seed){
 const z=controles30(seed);
 return 'Aritmética de FRANKY · semilla '+seed+'. '+z.n+' listas, '+z.controles+' comprobaciones, '+z.fallos+' diferencias. Usé inversión del orden, relaciones de posición, conteo y sumas independientes.'+(z.fallos?'\n'+JSON.stringify(z.ejemplos):' Las listas comprobadas no agotan todos los casos.')
}
