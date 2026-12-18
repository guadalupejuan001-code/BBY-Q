'use strict';
// Se incorpora literalmente al lanzador. La referencia está fuera del directorio que se examina.
const fs32=require('node:fs'),p32=require('node:path'),crypto32=require('node:crypto');
const hash32=b=>crypto32.createHash('sha256').update(b).digest('hex');
function comprobar32(dir,huella){
 const inicio=process.hrtime.bigint(),raiz=p32.join(require('node:os').homedir(),'REVERSE');
 const incidencias=[];let revisados=0,esperados=0,bytes=0,extras=0;
 const fin=()=>({edicion:53,estado:!incidencias.length&&revisados===esperados&&esperados>0?'coincide':'detenido',revisados,esperados,bytes,extras,incidencias,ms:Number(process.hrtime.bigint()-inicio)/1e6});
 function registrar(k,motivo){if(incidencias.length<12)incidencias.push({archivo:k,motivo})}
 function privado(s){return (s.mode&0o077)===0&&(!process.getuid||s.uid===process.getuid())}
 function carpeta(path){
  const s=fs32.lstatSync(path);if(!s.isDirectory()||!privado(s))throw Error('carpeta');
 }
 function cargar(path,limite){
  const s=fs32.lstatSync(path);
  if(!s.isFile()||!privado(s)||s.nlink!==1||s.size>limite)throw Error('tipo');
  const h=fs32.openSync(path,fs32.constants.O_RDONLY|fs32.constants.O_NOFOLLOW|fs32.constants.O_NONBLOCK);
  try{
   const f=fs32.fstatSync(h);
   if(f.ino!==s.ino||f.dev!==s.dev||f.size!==s.size||!f.isFile()||!privado(f)||f.nlink!==1)throw Error('cambio');
   const b=Buffer.alloc(f.size);let n=0;
   while(n<f.size){const c=fs32.readSync(h,b,n,f.size-n,null);if(!c)throw Error('corto');n+=c}
   const t=fs32.fstatSync(h);
   if(f.size!==t.size||f.ctimeMs!==t.ctimeMs||f.mtimeMs!==t.mtimeMs)throw Error('cambio');
   return b
  }finally{fs32.closeSync(h)}
 }
 if(p32.dirname(dir)!==p32.join(raiz,'versiones')||!/^53-[a-f0-9]{12}(?:-r[a-f0-9]{12})?$/.test(p32.basename(dir))||!/^[a-f0-9]{64}$/.test(huella||'')){
  registrar('edición','referencia ausente');return fin()
 }
 let tabla;
 try{
  carpeta(raiz);carpeta(p32.dirname(dir));carpeta(dir);
  const raw=cargar(p32.join(dir,'inventario32.json'),128000);
  if(hash32(raw)!==huella)throw Error('referencia');
  tabla=JSON.parse(raw);esperados=Object.keys(tabla).length;
  if(!Object.hasOwn(tabla,'reverse.mjs')||!Object.hasOwn(tabla,'inicio.sh')||esperados>600)throw Error('referencia')
 }catch{registrar('inventario','referencia o directorio no verificable');return fin()}
 const permitidos=new Map([['',new Set(['inventario32.json'])]]);
 for(const k of Object.keys(tabla)){
  let prefijo='';
  for(const parte of k.split('/')){
   if(!/^[a-zA-Z0-9_.-]+$/.test(parte)||parte==='.'||parte==='..'){registrar('inventario','nombre ajeno');return fin()}
   if(!permitidos.has(prefijo))permitidos.set(prefijo,new Set());
   permitidos.get(prefijo).add(parte);prefijo=prefijo?prefijo+'/'+parte:parte
  }
 }
 // Se enumeran únicamente las carpetas incluidas. Las entradas inesperadas solo se cuentan.
 const denegadas=[];
 for(const [rel,permitidosAqui]of [...permitidos].sort((a,b)=>a[0].length-b[0].length)){
  if(denegadas.some(d=>!d||rel.startsWith(d+'/')))continue;
  try{
   const ruta=p32.join(dir,rel);carpeta(ruta);
   const carpetaAbierta=fs32.opendirSync(ruta);
   try{
    for(let i=0;;i++){
     const f=carpetaAbierta.readSync();if(!f)break;
     if(i>=1000){registrar(rel||'edición','límite de entradas');break}
     if(!permitidosAqui.has(f.name)){extras++;if(extras===1)registrar(rel||'edición','entrada adicional')}
    }
   }finally{carpetaAbierta.closeSync()}
  }catch{registrar(rel||'edición','carpeta ausente o no privada');denegadas.push(rel)}
 }
 for(const [k,[n,h]]of Object.entries(tabla)){
  if(denegadas.some(d=>!d||k.startsWith(d+'/')))continue;
  try{
   const b=cargar(p32.join(dir,k),n);
   if(b.length!==n||hash32(b)!==h)registrar(k,'contenido distinto');
   else{revisados++;bytes+=n}
  }catch(e){registrar(k,e.code==='ENOENT'?'ausente':'tipo, permisos o tamaño distintos')}
 }
 return fin()
}
function veredicto32(r){
 if(r.estado==='coincide')return 'Integridad local · '+r.revisados+'/'+r.esperados+' archivos coinciden con la edición instalada. '+r.bytes+' bytes revisados.';
 return 'FRANKY detenida antes de continuar. '+r.incidencias.map(t=>t.archivo+' · '+t.motivo).join(' | ')+'. Conserva la carpeta y revisa el instalador original antes de recuperar.'
}
module.exports={comprobar32,veredicto32,hash32};

