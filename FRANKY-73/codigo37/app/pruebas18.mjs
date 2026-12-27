import {resolverDatos18,describir18,nombres18} from './registros18.mjs';
function casillas(campos){
 const r=Object.create(null);
 for(const [ruta,y]of campos){
  if(!ruta)continue;
  const keys=ruta.split('.');let o=r;
  for(const key of keys.slice(0,-1)){
   if(!Object.hasOwn(o,key))o[key]=Object.create(null);
   if(!o[key]||typeof o[key]!=='object')return null;
   o=o[key];
  }
  const k=keys.at(-1);if(Object.hasOwn(o,k)&&o[k]&&typeof o[k]==='object')return null;
  o[k]=y;
 }
 return r
}
export function cambios18(p){
 describir18(p);
 const todos=[];
 const add=(nombre,plan)=>todos.push({nombre,plan});
 for(const op of Object.keys(nombres18)){
  if(op===p.op||p.op==='cantidad'&&op!=='lista')continue;
  const otro={...p,op};
  if(op==='cantidad')delete otro.campo;
  if(p.op==='cantidad'){
    if(!p.grupo&&!p.filtro&&!p.orden)continue;
    otro.campo=p.grupo||p.orden||p.filtro.ruta;
  }
  add('Cambiar a '+op,otro)
 }
 if(p.grupo)add('Omitir la agrupación',{...p,grupo:undefined});
 if(p.orden)add('Ignorar el orden',{...p,orden:undefined});
 if(p.filtro){
  add('Quitar el filtro',{...p,filtro:undefined});
  const f=p.filtro;
  for(const cmp of Number.isSafeInteger(f.valor)?['=','!=','<','<=','>','>=']:['=','!=']){
    if(cmp!==f.cmp)add('Usar '+cmp+' en el filtro',{...p,filtro:{...f,cmp}});
  }
 }
 return todos;
}
function muestras(p,extras){
 const casos=[[]];const f=p.filtro,x=f?.valor;
 const lados=Number.isSafeInteger(x)?[x,x-1,x+1].filter(Number.isSafeInteger):[x,typeof x==='boolean'?!x:x===null?'presente':'otro valor'];
 for(const ns of [[0],[1,1],[5,1],[2,-1,2],[3,3,8,2],[1,4,4,7,15],[0,0,1,0,7,20]]){
  for(let k=0;k<7;k++){
   const rows=ns.map((v,i)=>{
    const o=k%2?ns.length-i:i;
    const val=p.op==='avance'?(k===0?12-o:11+o):v;
    const filter=lados[(k<3?k:i+k)%lados.length];
    const grupo=k===0?'Norte':i%2?'Sur':'Norte';
    return casillas([[p.grupo,grupo],[p.orden,o],[p.campo,val],[f?.ruta,filter]])
   });
   if(rows.every(r=>r))casos.push(rows)
  }
 }
 if(Array.isArray(extras)&&extras.length>0&&extras.length<=40)casos.push(extras);
 return casos;
}
export function generarPruebas18(p,extras){
 const cambios=cambios18(p),candidatos=[],seen=new Set();
 for(const rows of muestras(p,extras)){
  const k=JSON.stringify(rows);
  if(seen.has(k))continue;seen.add(k);
  let v;let rechazo=false;
  try{v=resolverDatos18(p,rows)}catch(e){if(!/retrocedió/.test(e.message))continue;rechazo=true}
  const kills=[];
  cambios.forEach((mut,i)=>{
    try{if(JSON.stringify(resolverDatos18(mut.plan,rows))!==JSON.stringify(v))kills.push(i)}
    catch{if(!rechazo)kills.push(i)}
  });
  candidatos.push({datos:rows,esperado:v,kills,rechazo});
 }
 const quedan=new Set(cambios.map((_,i)=>i)),casos=[],rechazos=[],evidencia=[];
 function tomar(t){
  const distintos=t.kills.filter(i=>quedan.has(i));
  distintos.forEach(i=>quedan.delete(i));if(t.rechazo)rechazos.push(t.datos);else casos.push([t.datos,t.esperado]);
  evidencia.push({tipo:t.rechazo?'rechazo':'resultado',numero:t.rechazo?rechazos.length:casos.length,cambios:distintos.map(i=>cambios[i].nombre)});
 }
 tomar(candidatos[0]);
 while(quedan.size&&casos.length<10){
   const ranked=candidatos.map(t=>[t,t.kills.filter(i=>quedan.has(i)).length]).sort(([a,i],[b,j])=>j-i||a.datos.length-b.datos.length);
   if(!ranked[0][1])break;
   tomar(ranked[0][0]);
 }
 const valido=candidatos.find(t=>!t.rechazo&&t.datos.length);if(casos.length===1&&valido)tomar(valido);
 return {casos,rechazos,evidencia,variantes:cambios.length,detectadas:cambios.length-quedan.size,pendientes:[...quedan].map(i=>cambios[i].nombre)};
}
export function notaPruebas18(t){
 if(!t.variantes)return 'Hay '+t.casos.length+' casos de ejemplo. Este contrato no admite mutaciones de la lista definida.';
 return (t.casos.length+t.rechazos.length)+' casos del plan distinguen '+t.detectadas+' de '+t.variantes+' cambios ensayados.'+(t.pendientes.length?' Sin distinguir · '+t.pendientes.join(', ')+'.':'')+' Los resultados esperados salen del mismo plan. Añade una prueba propia para verificar el requisito.';
}
