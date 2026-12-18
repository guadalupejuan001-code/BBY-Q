// Dos operaciones locales. No abren bases de datos ni escriben en las réplicas.
import {normal26} from './asociar26.mjs';
const sin=(id,etiqueta,texto)=>({id,etiqueta,status:'invalid',x:{},texto});
const secuencia=(operacion,entradas,salidas)=>({operacion,entradas,salidas});
const esNombre=n=>typeof n==='string'&&/^[\p{L}_][\p{L}\d_]{0,40}$/u.test(n)&&!['constructor','__proto__','prototype'].includes(n);
const quitar=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
const formas=s=>{
 const a=quitar(s);return new Set([a,a.replace(/s$/,''),a.replace(/es$/,''),a.replace(/ces$/,'z')]);
};
function esquema(q){
 const tablas=[];
 for(const m of q.matchAll(/([\p{L}_][\p{L}\d_]*)\s*\(([^()]*)\)/gu)){
  const nombre=m[1],cols=m[2].split(',').map(a=>a.trim());
  if(!esNombre(nombre)||!cols.length||!cols.every(esNombre)||new Set(cols.map(quitar)).size!==cols.length)return [];
  tablas.push({nombre,cols});
 }
 return tablas;
}
function ausencias(q){
 const id='ausencia-sql',etiqueta='Filas sin coincidencia',falta=t=>sin(id,etiqueta,t);
 const tablas=esquema(q);
 if(tablas.length!==2||quitar(tablas[0].nombre)===quitar(tablas[1].nombre))return falta('Necesito dos tablas distintas con sus campos. Por ejemplo, equipos(id) y equipos_activos(id, equipo_id).');
 const objetivos=[];
 const frase=quitar(q).replace(/[\p{L}_][\p{L}\d_]*\s*\([^()]*\)/gu,' ');
 for(const [i,a] of tablas.entries()){
  const b=tablas[1-i],sujeto=quitar(a.nombre),objeto=quitar(b.nombre);
  const forma=new RegExp('(?:^|[^a-z0-9_])'+sujeto+'\\s+(?:que\\s+)?(?:sin|no tienen|no tengan|no aparecen en|no figuran en|sin ningun|sin ninguna)\\s+(?:registros? en |filas? en |datos en |la tabla )?'+objeto+'(?:[^a-z0-9_]|$)','u');
  if(!forma.test(frase))continue;
  const pk=a.cols.find(n=>quitar(n)==='id');
  if(!pk)continue;
  const fk=b.cols.filter(k=>[...formas(sujeto)].some(z=>[z+'_id','id_'+z].includes(quitar(k))));
  if(fk.length===1)objetivos.push({principal:a.nombre,asociada:b.nombre,pk,fk:fk[0]});
 }
 if(objetivos.length!==1)return falta('No puedo deducir una relación única. Indica qué filas buscas, por ejemplo «equipos sin tareas», y una clave de referencia como equipo_id.');
 const x=objetivos[0],{principal:a,asociada:b,pk,fk}=x;
 const value='SELECT a.*\nFROM "'+a+'" AS a\nWHERE NOT EXISTS (\n  SELECT 1 FROM "'+b+'" AS b\n  WHERE b."'+fk+'" = a."'+pk+'"\n);';
 const texto=value+'\nSupongo que '+b+'.'+fk+' hace referencia a '+a+'.'+pk+'. Una clave nula no coincide con ningún identificador. Para probarlo, usa los identificadores 1 y 2 con referencias 1, 1 y NULL. Solo debe salir el 2.';
 return {id,x,status:'answer',etiqueta,value,texto,steps:[secuencia('Relacionar tablas',tablas,x),secuencia('Conservar filas sin coincidencia',x,value)]};
}
const plano=o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length<=30&&Object.entries(o).every(([k,v])=>esNombre(k)&&(v===null||typeof v==='boolean'||typeof v==='string'&&v.length<=200||Number.isSafeInteger(v)));
export function fusionar26(x){
 if(!x||!['base','local','remota'].every(k=>plano(x[k]))||Object.keys(x).length!==3)throw Error('Usa tres objetos planos llamados base, local y remota. Cada campo admite texto breve, entero, booleano o null.');
 const {base,local,remota}=x,union=new Set([...Object.keys(base),...Object.keys(local),...Object.keys(remota)]);
 const leer=(d,k)=>Object.hasOwn(d,k)?d[k]:undefined;
 const vistos=v=>v===undefined?{presente:false}:{presente:true,valor:v};
 const combinado={},conflictos=[],pasos=[];
 for(const k of union){
  const b=leer(base,k),a=leer(local,k),c=leer(remota,k);
  const origen=a===c?'coinciden':a===b?'remota':c===b?'local':'conflicto';
  if(origen==='conflicto')conflictos.push({campo:k,base:vistos(b),local:vistos(a),remota:vistos(c)});
  else {const v=origen==='remota'?c:a;if(v!==undefined)combinado[k]=v}
  pasos.push(secuencia(k,{base:vistos(b),local:vistos(a),remota:vistos(c)},{origen}));
 }
 return {value:{combinado,conflictos,pendiente:conflictos.length>0},steps:pasos};
}
export function datos26(q){
 const t=normal26(q),sql=/\bsql\b/.test(t)&&/\b(?:sin|no tienen|no tengan|no aparecen|no figuran)\b/.test(t);
 if(sql)return ausencias(q);
 const directa=/^\/fusiona(?:\s|$)/.test(q);
 if(!directa&&!( /(?:sin conexion|offline|sincroniz|simultane|concurrente|dos dispositivos)/.test(t)&&/(?:edit|perder cambios|sobrescrib|modific|versiones)/.test(t)))return null;
 const id='fusion',etiqueta='Comparar dos ediciones con su versión común';
 const ejemplo={base:{titulo:'A',color:'azul'},local:{titulo:'B',color:'azul'},remota:{titulo:'C',color:'verde'}};
 try{
  const x=directa?JSON.parse(q.slice(8).trim()):ejemplo;
  const r=fusionar26(x),v=r.value;
  const texto=directa?'Campos resueltos · '+JSON.stringify(v.combinado)+'\n'+(v.pendiente?'Conflicto pendiente. Conserva ambas versiones hasta elegir.\n'+JSON.stringify(v.conflictos):'Las ediciones son compatibles.'):
  'Guarda la versión común y las dos ediciones hasta confirmar la sincronización. Compara cada campo. Si solo una persona lo cambió, conserva su cambio. Si las dos escribieron valores distintos, muestra las dos opciones y pide una decisión antes de guardar. Al confirmar, verifica que la revisión siga vigente. Si cambió, repite la comparación.\nPrueba local · Dos dispositivos parten del título A sin conexión. Uno escribe B y otro C. El segundo también cambia el color a verde. Al reconectar, el título debe quedar pendiente con ambas opciones y el color debe pasar a verde.\nResultado simulado · '+v.conflictos.map(c=>c.campo+' pendiente entre '+c.local.valor+' y '+c.remota.valor).join(', ')+'. Color '+v.combinado.color+'.\nPuedes probar otra edición con /fusiona '+JSON.stringify(ejemplo);
  return {id,x,etiqueta,status:'answer',texto,...r};
 }catch(e){return sin(id,etiqueta,'Escribe /fusiona seguido de un JSON como '+JSON.stringify(ejemplo))}
}

