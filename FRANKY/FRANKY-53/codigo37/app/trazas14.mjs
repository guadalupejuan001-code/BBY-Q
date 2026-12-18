import {exigir,sesion,deducir} from './deduccion14.mjs';
const nat=s=>{exigir(/^\d{1,16}$/.test(s)&&Number.isSafeInteger(+s),'Contador inválido.');return +s};
const number=s=>{exigir(/^-?\d{1,9}$/.test(s),'Se requieren enteros.');return +s};
function contabilidad(rows,cols){
 // Busca una suma mínima entre los contadores variables del primer tramo.
 const n=Math.floor(rows.length/2),a=rows.slice(0,n),b=rows.slice(n);
 if(n<4)return {estado:'faltan datos'};
 const nums=cols.filter(k=>a.some(r=>r[k]>0)&&a.every(r=>r[k]<=r.steps));
 if(nums.length>18)return {estado:'demasiadas variables'};
 const matches=[];
 let min=7,operaciones=0;
 function buscar(sum,i,fields){
   if(fields.length>min||sum>a[0].steps||++operaciones>100000)return;
   if(fields.length&&sum===a[0].steps&&a.every(r=>fields.reduce((s,k)=>s+r[k],0)===r.steps)){
     if(fields.length<min)matches.length=0;
     min=fields.length;matches.push(fields);return
   }
   if(fields.length===min)return;
   for(let j=i;j<nums.length;j++)buscar(sum+a[0][nums[j]],j+1,[...fields,nums[j]])
 }
 buscar(0,0,[]);
 if(operaciones>100000)return {estado:'límite de búsqueda'};
 if(matches.length!==1)return {estado:matches.length?'ambigua':'sin ajuste',opciones:matches.length};
 const campos=matches[0],fallos=b.filter(r=>campos.reduce((s,k)=>s+r[k],0)!==r.steps);
 return {estado:fallos.length?'refutada':'validada',campos,ajuste:n,reserva:b.length,aciertos:b.length-fallos.length,primerFalloMs:fallos[0]?.ms}
}
function traza(data,cols){
 const {ir,pasos}=sesion(),t=cols.filter(k=>!['ms','id','steps','frame','stage'].includes(k));
 exigir(['steps','stage','ms'].every(k=>cols.includes(k))&&data.length>=2,'Hacen falta ms, steps, stage y al menos dos registros.');
 const rows=data.map(r=>Object.fromEntries(cols.map((k,i)=>[k,['id','frame','stage'].includes(k)?r[i]:nat(r[i])])));
 const hit=[],stages=[],codes=new Map();
 for(const [i,r]of rows.entries()){
   exigir(/^[a-zA-Z0-9_.-]{1,48}$/.test(r.stage),'Nombre de fase inesperado.');
   if(i)exigir(r.ms>rows[i-1].ms&&r.steps>=rows[i-1].steps,'Hay una inversión de tiempo o un reinicio. Separa las sesiones.');
   if(!codes.has(r.stage))codes.set(r.stage,codes.size);
   if(!i||rows[i-1].stage!==r.stage){
     hit.push({fase:r.stage,ms:r.ms,msPrevios:i?rows[i-1].ms:null,pasos:r.steps});stages.push(codes.get(r.stage))
   }
 }
 exigir(hit.length<=512,'Demasiados cambios de fase.');
 if(stages.length<=64){
   ir(419,stages);if(hit.at(-1).ms<=1e9)ir(183,hit.map((s,i)=>[stages[i],Math.floor(s.ms/1000)]))
 }
 const last=rows.at(-1),balance=contabilidad(rows,t);
 const medidos=hit.map(r=>r.fase+' a '+(r.ms/1000)+' s').join(' → ');
 const observation=balance.estado==='validada'?' La suma '+balance.campos.join(' + ')+' explica steps en '+balance.aciertos+'/'+balance.reserva+' filas reservadas.':' Balance '+balance.estado+'.';
 return {tipo:'Traza de arranque',estado:'observada',resumen:rows.length+' mediciones. '+medidos+'.'+observation,muestras:rows.length,fases:hit,ultimaMs:last.ms,pasosTotales:last.steps,contadores:Object.fromEntries(t.map(k=>[k,last[k]])),balance,pasos,limite:'Cada tiempo es la primera muestra de la fase. El cambio pudo ocurrir después de la medición anterior. Las muestras consecutivas están correlacionadas.'}
}
function logica(cols,data){
 const {ir,pasos}=sesion(),n=cols.length-1;
 exigir(n>=1&&n<=6&&data.length<=64,'Admito de una a seis entradas binarias.');
 const truth=new Array(2**n).fill(null);
 for(const row of data){
   exigir(row.every(x=>x==='0'||x==='1'),'Se requieren bits.');
   const i=parseInt(row.slice(0,n).join(''),2),y=+row[n];
   if(truth[i]!==null&&truth[i]!==y)return {tipo:'Lógica',estado:'abstención',resumen:'Salidas contradictorias para una misma combinación.',pasos};
   truth[i]=y
 }
 const missing=truth.flatMap((x,i)=>x==null?[i.toString(2).padStart(n,'0')]:[]);
 if(missing.length)return {tipo:'Lógica',estado:'faltan datos',pendientes:missing,resumen:'Faltan '+missing.length+' combinaciones. Prueba '+missing[0]+'.',pasos};
 const m=truth.slice();
 for(let k=1;k<m.length;k*=2)for(let i=0;i<m.length;i++)if(i&k)m[i]^=m[i^k];
 const terms=m.flatMap((x,i)=>x?[i]:[]);
 const expr=terms.map(i=>cols.slice(0,n).filter((_,j)=>i&(1<<(n-j-1))).join('·')||'1').join(' ⊕ ')||'0';
 const rebuilt=truth.map((_,i)=>terms.reduce((a,b)=>a^Number((i&b)===b),0));
 exigir(ir(380,truth,rebuilt).length===0);if(n===2&&['1000','1001','1110','0111','0110','0001'].includes(truth.join('')))ir(373,truth.join(''));
 return {tipo:'Lógica',estado:'reconstruida',resumen:'y = '+expr+' · '+truth.length+' combinaciones verificadas.',formula:expr,entradas:cols.slice(0,n),pasos,limite:'Supone una función booleana sin memoria. La tabla se comprueba por reconstrucción.'}
}
export function csv14(str){
 const lines=str.trim().split(/\r?\n/);exigir(lines.length>=2&&lines.length<=10001&&lines.every(s=>s.length<=4096),'Revisa el número y la longitud de las filas.');
 const cols=lines.shift().toLowerCase().split(',').map(x=>x.trim());
 exigir(cols.length<=32&&new Set(cols).size===cols.length&&cols.every(k=>/^[a-z][a-z_0-9]{0,31}$/.test(k)),'Cabecera CSV incorrecta o repetida.');
 const data=lines.map(s=>s.split(',').map(x=>x.trim()));
 exigir(data.every(row=>row.length===cols.length),'Hay una fila con columnas incompletas o adicionales.');
 if(cols.join()==='vuelta,desplazamiento,x,y,factor,sesgo'){
   exigir(data.length>=8&&data.length<=64,'Usa de 8 a 64 filas del registro de instrumentación.');
   const raw=data.map(r=>r.map(s=>nat(s)));exigir(raw.flat().every(v=>v<=1e6));
   const {pasos,ir}=sesion(),n=raw.length-Math.max(3,Math.floor(raw.length/3));
   const r=deducir(raw.map((row,i)=>[row[2],row[3],i<n?'ajuste':'prueba']));
   const paso=ir(125,raw.map(row=>row[1])),iguales=ir(147,raw[0],raw.at(-1)).map(j=>cols[j]);
   return {tipo:'Registro de calibración',estado:r.estado,resumen:'Paso común de '+paso+' bytes. '+r.resumen,datos:{paso,coincidenciasExtremos:iguales},ajuste:r,pasos:[...pasos,...r.pasos]}
 }
 if(cols.join()==='x,y,grupo')return deducir(data.map(([x,y,g])=>[number(x),number(y),g]));
 if(cols.at(-1)==='y')return logica(cols,data);
 if(cols.includes('steps'))return traza(data,cols);
 throw Error('Usa x,y,grupo, una tabla de bits terminada en y o una traza de arranque.')
}
export function compararTrazas(a,b){
 const seen=new Set(),deltas=[];
 for(const row of a.fases){
   const v=b.fases.find(r=>r.fase===row.fase);
   if(!v||seen.has(row.fase))continue;
   seen.add(row.fase);
   deltas.push({fase:row.fase,primeraMs:row.ms,segundaMs:v.ms,deltaMs:v.ms-row.ms,ventanasSeparadas:row.msPrevios!=null&&v.msPrevios!=null&&(row.ms<=v.msPrevios||v.ms<=row.msPrevios)})
 }
 const cambios=b.balance.campos?.filter(k=>!a.balance.campos?.includes(k));
 return {tipo:'Comparación de trazas',estado:'observada',resumen:deltas.map(r=>r.fase+' '+(r.deltaMs>0?'+':'')+r.deltaMs/1000+' s').join(' · '),deltas,nuevosSumandos:a.balance.estado==='validada'&&b.balance.estado==='validada'?cambios:undefined,limite:'Segunda menos primera, según la primera observación de cada fase. Dos sesiones no prueban que una modificación cause la diferencia.'}
}
