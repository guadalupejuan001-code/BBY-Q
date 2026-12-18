// FRANKY 36. Las hipótesis reciben números. Los nombres se añaden al explicar.
import {win16} from './windows16.mjs';
import {createHash} from 'node:crypto';
const sha=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
const exigir=(ok,m)=>{if(!ok)throw Error(m)};
function convertir(v){
 if(Number.isSafeInteger(v)&&v>=0)return BigInt(v);
 if(typeof v==='string'&&/^(0|[1-9]\d{0,19})$/.test(v)&&BigInt(v)<(1n<<64n))return BigInt(v);
 throw Error('Los contadores deben ser enteros no negativos. Para valores grandes usa cadenas decimales exactas de hasta 64 bits.');
}
export function leer(t,ancho){
 exigir(Array.isArray(t)&&t.length>0&&t.length<=512,'Usa entre una y 512 filas.');
 const n=ancho??t[0]?.length;
 exigir(Number.isInteger(n)&&n>=3&&n<=19,'Admito un total más 2 a 18 posibles componentes.');
 return t.map(r=>{
  exigir(Array.isArray(r)&&r.length===n,'Hay filas de distinta longitud.');
  return r.map(convertir)
 });
}
const sumar=(fila,indices)=>indices.reduce((s,i)=>s+fila[i],0n);
const huellaFila=r=>r.join(',');
// Se ajusta una suma de complejidad mínima. Nunca consultar el conjunto de control aquí.
export function descubrir36(filas){
 const d=leer(filas),ancho=d[0].length;
 exigir(new Set(d.map(huellaFila)).size>=4,'Faltan cuatro filas distintas de ajuste.');
 if(new Set(d.map(r=>r[0])).size<3)return {estado:'insuficiente',motivo:'El total apenas varía.'};
 const activos=[],silentes=[];
 for(let i=1;i<ancho;i++){
  if(d.every(r=>r[i]===0n))silentes.push(i);
  else if(d.every(r=>r[i]<=r[0]))activos.push(i)
 }
 const partes=[],base={ancho,silentes,ajuste:d.length,hash:sha(d.map(huellaFila))};
 let ensayos=0;
 function probar(i,k,lista){
  if(partes.length>=2)return;
  if(!k){
   ensayos++;
   if(d.every(r=>sumar(r,lista)===r[0]))partes.push(lista);
   return
  }
  for(let j=i;j<=activos.length-k;j++)probar(j+1,k-1,[...lista,activos[j]])
 }
 for(let i=1;i<=Math.min(6,activos.length)&&!partes.length;i++)probar(0,i,[]);
 if(!partes.length)return {...base,estado:'sin ajuste',ensayos};
 if(partes.length>1)return {...base,estado:'ambigua',alternativas:partes,ensayos};
 return {...base,estado:'propuesta',indices:partes[0],ensayos}
}
export function verificar36(modelo,filas){
 exigir(modelo?.estado==='propuesta','Se requiere una hipótesis ya fijada.');
 const d=leer(filas,modelo.ancho);
 let aciertos=0,fallo=null;
 for(const [i,r] of d.entries()){
  const y=sumar(r,modelo.indices);
  if(y===r[0])aciertos++;
  else fallo??={fila:i,esperado:r[0].toString(),obtenido:y.toString(),diferencia:String(r[0]-y)}
 }
 return {estado:fallo?'refutada':'coincide',aciertos,total:d.length,fallo}
}
export function contrastar36(ajuste,control){
 const modelo=descubrir36(ajuste);
 if(modelo.estado!=='propuesta')return {modelo};
 const a=new Set(leer(ajuste).map(huellaFila)),b=leer(control,modelo.ancho).map(huellaFila);
 exigir(b.length>=3&&new Set(b).size===b.length&&!b.some(x=>a.has(x)),'Reserva al menos tres controles distintos y ausentes del ajuste.');
 return {modelo,control:verificar36(modelo,control)}
}
export function resumirTabla36(raw){
 const d=JSON.parse(raw);
 exigir(d&&d.ajuste&&d.control,'Indica ajuste y control. El total va primero.');
 const {modelo:m,control:c}=contrastar36(d.ajuste,d.control);
 if(!c)return 'Resultado · '+m.estado+'. '+(m.estado==='ambigua'?'Varía por separado los contadores que se mueven juntos.':'Necesito más variación o una familia de reglas distinta.');
 return ['Hipótesis fijada con '+m.ajuste+' filas · total = '+m.indices.map(i=>'C'+i).join(' + '),
  'Control · '+c.aciertos+'/'+c.total+' · '+c.estado+'.',
  c.fallo?'La primera discrepancia está en la fila '+(c.fallo.fila+1)+'. Diferencia de '+c.fallo.diferencia+'. No reajusté con el control.':'La suma encaja en esas filas. Hay que ensayarla al cambiar de condiciones.',
  m.silentes.length?'Columnas sin actividad en el ajuste · '+m.silentes.map(i=>'C'+i).join(', '):''].filter(Boolean).join('\n')
}
export const ejes=f=>Object.keys(f).filter(k=>!['ms','stage','id','steps'].includes(k));
function tabla(frames,keys){
 return frames.map(f=>[f.steps,...keys.map(k=>f[k])])
}
function instante(frames){
 const i=frames.findIndex(f=>f.stage==='windows_userspace');
 return i>0?[frames[i-1].ms,frames[i].ms]:null
}
export function revisarWindows36(a=win16.recorridos['128'].frames,b=win16.recorridos['129'].frames){
 const keys=ejes(a[0]);
 const ta=tabla(a,keys),tb=tabla(b,keys),corteA=Math.floor(ta.length/2),corteB=Math.floor(tb.length/2);
 const antes=contrastar36(ta.slice(0,corteA),ta.slice(corteA));
 if(antes.control?.estado!=='coincide')return {estado:'sin base',antes};
 // Solo la primera parte de B motiva la revisión. Su segunda parte se abre después de congelar el modelo.
 const inicial=verificar36(antes.modelo,tb.slice(0,corteB));
 const revision=contrastar36(tb.slice(0,corteB),tb.slice(corteB));
 if(revision.control?.estado!=='coincide')return {estado:'revisión inconclusa',antes,inicial,revision};
 const transferencia=verificar36(antes.modelo,tb);
 const vuelta=verificar36(revision.modelo,ta);
 const lista=m=>m.indices.map(i=>keys[i-1]);
 const primera=lista(antes.modelo),segunda=lista(revision.modelo),extra=segunda.filter(k=>!primera.includes(k));
 return {estado:'contrastada',antes,inicial,revision,transferencia,vuelta,primera,segunda,extra,
  activasSoloEnSegunda:extra.filter(k=>a.every(f=>f[k]===0)&&b.some(f=>f[k]!==0)),
  primerFallo:inicial.fallo?b[inicial.fallo.fila].id:null,ventanas:[instante(a),instante(b)],huellas:[sha(a),sha(b)]}
}
export function explicarWindows36(r=revisarWindows36()){
 if(r.estado!=='contrastada')return 'No puedo sostener una explicación. Resultado · '+r.estado+'.';
 const a=r.antes,b=r.revision,c=r.transferencia;
 const reporte=[
 'Analicé dos trazas guardadas de REVERSE Windows. No inicié la máquina virtual.',
 '128 · Con '+a.modelo.ajuste+' filas deduje que steps = '+r.primera.join(' + ')+'. Coincidió en '+a.control.aciertos+'/'+a.control.total+' filas de control.',
 '129 · La misma suma coincide en '+c.aciertos+'/'+c.total+' filas.'+(r.primerFallo?' La primera discrepancia aparece en '+r.primerFallo+'. Faltan '+r.inicial.fallo.diferencia+' pasos.':''),
 'Revisión · Con las primeras '+b.modelo.ajuste+' filas de la 129 obtuve steps = '+r.segunda.join(' + ')+'. Reservé las últimas '+b.control.total+' para comprobarlo. Acertó en '+b.control.aciertos+' y también en '+r.vuelta.aciertos+'/'+r.vuelta.total+' de la 128 al volver a probarla.',
 r.activasSoloEnSegunda.length?'La pista fue '+r.activasSoloEnSegunda.join(', ')+'. En la primera traza siempre valía cero. Al cambiar de versión dejó de ser invisible para la suma.':'',
 'Esto explica la contabilidad de pasos. Para atribuir una mejora de velocidad a Laplace harían falta repeticiones comparables con una sola variable cambiada.'
 ];
 return reporte.filter(Boolean).join('\n')
}
// Medición real del contenedor en memoria. Evita atribuir a una magnitud otra unidad.
export function medirRegistro36(){
 const lotes=['128','129'].map(id=>{
  const frames=win16.recorridos[id].frames;
  const normal=frames.map(x=>Buffer.byteLength(JSON.stringify(x)+'\n'));
  const ampliado=frames.map(x=>Buffer.byteLength(JSON.stringify(x,null,2)+'\n'));
  const igual=frames.every(x=>JSON.stringify(JSON.parse(JSON.stringify(x,null,2)))===JSON.stringify(x));
  const total=xs=>xs.reduce((a,b)=>a+b,0);
  return {id,registros:normal.length,compacto:total(normal),sangrado:total(ampliado),igual}
 });
 return lotes
}
export function explicarRegistro36(){
 const lotes=medirRegistro36();
 return ['Medí en memoria el mismo contenido en dos representaciones JSON con salto final. Cambié únicamente el formato.',
 ...lotes.map(x=>x.id+' · '+x.registros+' registros. Con sangría de dos espacios, '+x.sangrado+' bytes. Compactos, '+x.compacto+' bytes. Ahorro de '+(x.sangrado-x.compacto)+' bytes.'),
 lotes.every(x=>x.igual)?'Al volver a leerlos recuperé los mismos valores en los dos lotes.':'Hubo valores que cambiaron al leerlos.',
 'Esto mide las trazas disponibles. Para dimensionar tu archivo necesitamos una muestra propia y su duración.'].join('\n')
}

