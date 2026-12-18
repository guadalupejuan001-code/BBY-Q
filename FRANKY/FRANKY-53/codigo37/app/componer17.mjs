import {evaluarAlu17} from './reglas17.mjs';
// Enumeración finita con sustitución de la primera salida en la segunda.
// La pregunta siguiente minimiza el peor conjunto residual de programas.
export function sintesis17(modelos){
 const operaciones=[],programas=[],tablas=[];
 for(const nombre of ['ADD','ADC','SUB','SBB','CMP'])for(const b of [0,1,2,3,7,15,31,127]){
  operaciones.push([nombre,b]);
  tablas.push(Uint16Array.from({length:512},(_,x)=>{
    const r=evaluarAlu17(modelos[nombre],8,x&255,b,x>>8);return r.registro+256*r.flags;
  }));
 }
 for(let i=0;i<operaciones.length;i++)programas.push([i]);
 for(let i=0;i<operaciones.length;i++)for(let j=0;j<operaciones.length;j++)programas.push([i,j]);
 const valor=(p,x)=>p.length===1?tablas[p[0]][x]:tablas[p[1]][tablas[p[0]][x]&511];
 const lista=p=>p.map(j=>operaciones[j]);
 let primera;
 function pregunta(ps){
  if(ps===programas&&primera!==undefined)return primera;
  if(ps.length<2)return null;
  let pick=null,loss=ps.length;
  for(let x=0;x<512;x++){
   const grupos=new Map();let peor=0;
   for(const p of ps){
    const y=valor(p,x);let n=(grupos.get(y)||0)+1;
    if(n>peor)peor=n;
    if(peor>=loss)break;
    grupos.set(y,n);
   }
   if(peor<loss){loss=peor;pick=x}
   if(loss===1)break;
  }
  if(ps===programas)primera=pick;return pick;
 }
 function inferir(filas=[],consultar=null){
  if(!Array.isArray(filas)||filas.length>512)throw Error('Usa hasta 512 filas de observaciones.');
  let ps=programas;const historia=[],cortes=[ps.length];
  function aceptar(row){
   if(!Array.isArray(row)||row.length!==4||!row.every((v,k)=>Number.isInteger(v)&&v>=0&&v<=[255,1,255,63][k]))throw Error('Cada fila tiene [AL inicial, CF inicial, AL final, máscara de las seis banderas].');
   const [a,c,r,f]=row,x=a+256*c,y=r+256*f;
   ps=ps.filter(p=>valor(p,x)===y);historia.push(row);cortes.push(ps.length);
  }
  for(const row of filas)aceptar(row);
  let x=pregunta(ps);
  if(consultar)while(x!==null){
   const a=x&255,c=x>>8;
   aceptar([a,c,...consultar(a,c)]);x=pregunta(ps);
  }
  const estado=ps.length===0?'incompatible':x!==null?'pendiente':ps.length>1?'equivalente':'único';
  return {estado,compatibles:ps.length,programa:ps.length?lista(ps[0]):null,alternativa:ps.length>1?lista(ps[1]):null,
   siguiente:x===null?null:[x&255,x>>8],historia,cortes};
 }
 return {inferir};
}
export function componerCpp17(r,id){
 if(!['único','equivalente'].includes(r.estado)||!/^[a-z][a-z0-9_]*$/.test(id))throw Error('No hay una solución cerrada.');
 return 'inline Alu '+id+'(unsigned a, unsigned c){\n'+r.programa.map(([op,b],i)=>{
   if(!['ADD','ADC','SUB','SBB','CMP'].includes(op)||!Number.isInteger(b)||b<0||b>255)throw Error('Operación no válida.');
   return ' auto r'+i+'=op_'+op+'(8,'+(i?'r0.valor':'a')+','+b+','+(i?'r0.flags&1':'c')+');\n';
  }).join('')+' return r'+(r.programa.length-1)+';\n}\n';
}
