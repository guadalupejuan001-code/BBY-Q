// Modelos pequeños de caja negra. El conjunto de prueba nunca elige la fórmula.
import {cards,run} from './genesis13.mjs';
export function exigir(ok,msg='El dato está incompleto o fuera del intervalo permitido.'){if(!ok)throw Error(msg)}
export function sesion(){
 const pasos=[];
 function ir(n,...values){
   const id='IR-'+String(n).padStart(3,'0'),keys=cards['ir:'+id].run.program.keys;
   exigir(keys.length===values.length,'Cantidad de campos incorrecta en '+id);
   const r=run(id,Object.fromEntries(keys.map((k,i)=>[k,values[i]])));
   pasos.push({id,estado:r.status,resultado:r.value??null});return r.value
 }
 return {pasos,ir}
}
const mod=(v,k)=>((v%k)+k)%k;
export function predecir(m,x){
 exigir(Number.isSafeInteger(x)&&Math.abs(x)<=10000,'Elige una entrada entera entre −10000 y 10000.');
 const {a,b,c=0,modulo,tope}=m;
 const y=c*x*x+a*x+b;
 exigir(Number.isSafeInteger(y),'La salida supera la precisión de este motor.');
 return modulo?mod(y,modulo):tope!=null?Math.min(y,tope):y
}
function formula(m){
 const t=[m.c&&[m.c,'x²'],m.a&&[m.a,'x'],m.b&&[m.b,'']].filter(Boolean);
 const y=t.map(([n,x],i)=>(n<0?(i?' − ':'−'):(i?' + ':''))+(Math.abs(n)===1&&x?'':Math.abs(n))+x).join('')||'0';
 return 'y = '+(m.modulo?'('+y+') mod '+m.modulo:m.tope!=null?'mín('+y+', '+m.tope+')':y)
}
function candidatos(fit){
 const models=[],[[x,y],[u,v],[p,q]]=fit;
 const a=(v-y)/(u-x),b=y-a*x;
 function add(m){
    if(!Object.values(m).every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=1e6))return;
    if(fit.every(([x,y])=>predecir(m,x)===y))models.push(m)
 }
 add({a,b});
 const c=((q-y)*(u-x)-(v-y)*(p-x))/((p-x)*(u-x)*(p-u));
 if(c!==0)add({a:a-c*(x+u),b:b+c*x*u,c});
 const max=Math.max(...fit.map(r=>r[1]));
 if(a>0&&fit.filter(r=>r[1]===max).length>=2&&v<max&&a*fit.at(-1)[0]+b>max)add({a,b,tope:max});
 // Sólo se propone un contador si hay evidencia de al menos una vuelta.
 const rows=new Map(fit);
 if(rows.has(0)&&rows.has(1)&&fit.every(r=>r[1]>=0)&&fit.some((r,i)=>i&&r[1]<fit[i-1][1])){
   for(let m=Math.max(max+1,2);m<=512;m++){
     const slope=mod(rows.get(1)-rows.get(0),m);
     if(slope&&fit.some(([x])=>slope*x+rows.get(0)>=m))add({a:slope,b:rows.get(0),modulo:m})
   }
 }
 return models
}
export function deducir(rows){
 const {ir,pasos}=sesion(),base={tipo:'Caja negra',pasos},seen=new Map(),fit=[],test=[];
 exigir(Array.isArray(rows)&&rows.length<=4096,'Admito hasta 4096 filas.');
 for(const row of rows){
  exigir(Array.isArray(row)&&row.length===3,'Cada fila necesita x, y y grupo.');
  const [x,y,g]=row;
  exigir(Number.isInteger(x)&&Math.abs(x)<=10000&&Number.isInteger(y)&&Math.abs(y)<=1e6&&['ajuste','prueba'].includes(g),'Revisa los enteros o las etiquetas ajuste y prueba.');
  if(seen.has(x))return {...base,estado:'abstención',resumen:seen.get(x)!==y?'Dos salidas distintas para x = '+x+'. Revisa el estado o el ruido.':'Entrada repetida. Separa el ajuste y la prueba por valor de x.',x};
  seen.set(x,y);(g==='prueba'?test:fit).push([x,y])
 }
 fit.sort((u,v)=>u[0]-v[0]);base.ajuste=fit.length;base.prueba=test.length;
 if(fit.length<5)return {...base,estado:'faltan datos',resumen:'Necesito al menos cinco entradas distintas para el ajuste.'};
 const ms=candidatos(fit);
 if(!ms.length)return {...base,estado:'abstención',resumen:'Ninguna regla admitida explica todo el ajuste.'};
 if(ms.length>1){
   let x;
   for(let i=0;i<=10000;i++)if(!seen.has(i)&&new Set(ms.map(m=>predecir(m,i))).size>1){x=i;break}
   return {...base,estado:'ambigua',opciones:ms.slice(0,5).map(formula),resumen:'Quedan '+ms.length+' hipótesis.'+(x==null?'':' Mide x = '+x+' para distinguirlas.')}
 }
 const m=ms[0],f=formula(m);
 if(test.length<3)return {...base,estado:'faltan datos',hipotesis:f,resumen:f+'. Necesito tres entradas de prueba distintas de las de ajuste.'};
 const pred=test.map(([x])=>predecir(m,x));
 if(m.c==null&&m.modulo==null&&m.tope==null){
   const x=test.find(([x])=>x>=0&&x<=1000)?.[0];
   if([m.b,m.a+m.b,x].every(z=>z>=0&&z<=1000))exigir(ir(11,m.b,m.a+m.b,x).pronostico===predecir(m,x),'Desacuerdo con IR-011.');
   const [u,v]=fit.filter(p=>p.every(z=>z>=0&&z<=1e6));
   if(v)exigir(ir(410,u[0],v[0],u[1],v[1])===m.a*1000);
 }
 const errors=[];
 for(let j=0;j<test.length;j+=64){
   const a=test.slice(j,j+64).map(t=>t[1]),b=pred.slice(j,j+64);
   const low=Math.min(...a,...b);
   const gaps=Math.max(...a,...b)-low<=1e6?ir(26,a.map(v=>v-low),b.map(v=>v-low)):a.flatMap((v,i)=>v===b[i]?[]:[i]);
   for(const i of gaps)errors.push({x:test[j+i][0],observado:a[i],predicho:b[i]})
 }
 const n=test.length-errors.length;
 if(errors.length)return {...base,estado:'refutada',hipotesis:f,aciertos:n,fallos:errors.length,testigo:errors[0],resumen:f+' falla en x = '+errors[0].x+'. Observé '+errors[0].observado+' y esperaba '+errors[0].predicho+'.'};
 return {...base,estado:'validada',modelo:m,formula:f,aciertos:n,dominio:[fit[0][0],fit.at(-1)[0]],resumen:f+' · '+n+'/'+test.length+' predicciones exactas en reserva. Es una hipótesis dentro de los modelos ensayados.'}
}
export function leerPares(str){
 const pieces=str.split('|');exigir(pieces.length===2,'Separa los dos grupos con |. Ejemplo /inferir 0,2 1,5 2,8 3,11 4,14 | 5,17 6,20 7,23');
 return pieces.flatMap((s,i)=>s.trim()?s.trim().split(/\s+/).map(z=>{
    exigir(/^-?\d+,-?\d+$/.test(z),'Cada par se escribe x,y.');
    return [...z.split(',').map(Number),i?'prueba':'ajuste']
 }):[])
}
export function retener(profile,name,r,save){
 exigir(/^[a-zA-Z][a-zA-Z0-9_-]{0,30}$/.test(name),'Usa un nombre corto que empiece por letra.');
 if(r.estado!=='validada')return r.resumen+' No guardé el modelo.';
 exigir(!profile.topics?.paused,'Aprendizaje en pausa. Usa /reanuda.');
 const bag=profile.leyes14??={},id='ley_'+name;
 exigir(!Object.hasOwn(bag,id),'Ese nombre ya existe. Usa otro para conservar ambas versiones.');
 exigir(Object.keys(bag).length<128,'Ya hay 128 modelos guardados.');
 bag[id]={modelo:r.modelo,formula:r.formula,dominio:r.dominio,ajuste:r.ajuste,prueba:r.prueba};
 try{save()}catch(e){delete bag[id];throw e}
 return r.resumen+' Guardé '+name+'. Prueba /predice '+name+' 12.'
}
export function conversacionIR(profile,q,save){
 if(q==='/leyes')return Object.entries(profile.leyes14||{}).map(([k,v])=>k.slice(4)+' · '+v.formula+' · '+v.prueba+' pruebas').join('\n')||'Aún no hay leyes personales.';
 const p=q.match(/^\/predice\s+(\S+)\s+(-?\d+)$/);
 if(p){
   const m=profile.leyes14?.['ley_'+p[1]],x=Number(p[2]);exigir(m,'Modelo desconocido. Usa /leyes.');
   return m.formula+' · Para x = '+x+' predigo '+predecir(m.modelo,x)+'.'+(x<m.dominio[0]||x>m.dominio[1]?' Es una extrapolación.':'')
 }
 const cmd=q.match(/^\/(inferir|entrena)\s+(.+)$/);
 if(!cmd)return null;
 const arg=cmd[2].trim(),name=arg.split(/\s+/)[0];
 if(cmd[1]==='inferir')return deducir(leerPares(arg)).resumen;
 return retener(profile,name,deducir(leerPares(arg.slice(name.length))),save)
}
