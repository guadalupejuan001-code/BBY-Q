import fs from 'node:fs';
import {join} from 'node:path';
import {randomBytes,createHash} from 'node:crypto';
const digesto=s=>createHash('sha256').update(s).digest('hex');
const nuevo=()=>randomBytes(8).toString('hex');
const max=2_000_000;
function existente(p){
 try{return fs.lstatSync(p)}catch(e){if(e.code==='ENOENT')return null;throw e}
}
function privado(p,limite){
 const s=existente(p);
 if(!s||!s.isFile()||s.nlink!==1||s.mode&0o077||s.size>limite||process.getuid&&s.uid!==process.getuid())throw Error('No pude verificar el tipo o la privacidad del archivo.');
 const fd=fs.openSync(p,fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK);
 try{
  const t=fs.fstatSync(fd);
  if(t.ino!==s.ino||t.dev!==s.dev||t.size!==s.size||!t.isFile())throw Error('El archivo cambió.');
  const b=fs.readFileSync(fd);if(b.length!==s.size||b.length>limite||fs.fstatSync(fd).ctimeMs!==s.ctimeMs)throw Error('Lectura incompleta.');
  return b
 }finally{fs.closeSync(fd)}
}
function escribir(p,contenido){
 const fd=fs.openSync(p,'wx',0o600);
 try{fs.writeFileSync(fd,contenido);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
}
function reemplazar(dir,p,bytes){
 const tmp=join(dir,'.temporal-'+nuevo());
 escribir(tmp,bytes);
 try{
  if(!privado(tmp,bytes.length).equals(bytes))throw Error('Copia intermedia inconsistente.');
  fs.renameSync(tmp,p)
 }finally{if(existente(tmp))fs.unlinkSync(tmp)}
}
export function resguardo32(dir,archivo51=null){
 const ruta=join(dir,'aprendizaje.json'),archivo=join(dir,'resguardo32.json');
 function leer(){
  const raw=privado(archivo,3_000_000);
  let r;
  try{r=JSON.parse(raw.toString('utf8'))}catch{throw Error('Copia ilegible. No se alteró el perfil.')}
  if(r?.edicion!==32||typeof r.contenido!=='string'||!Number.isSafeInteger(r.bytes)||r.bytes<1||r.bytes>max||typeof r.sha256!=='string')throw Error('Copia incompatible.');
  const b=Buffer.from(r.contenido,'base64');
  if(b.length!==r.bytes||b.toString('base64')!==r.contenido||digesto(b)!==r.sha256)throw Error('Integridad de la copia incorrecta.');
  let d;try{d=JSON.parse(b.toString('utf8'))}catch{throw Error('Memoria ilegible.')}
  if(d?.version!==12||!d.topics||!Array.isArray(d.dialogo23)||!d.work||!d.tasks)throw Error('Perfil no reconocido.');
  return b
 }
 function validar(){
  if(!existente(archivo))return 'Sin copia de la edición 32. Usa /defensa copia para crearla.';
  const b=leer(),previa=JSON.parse(b.toString('utf8'))
  if(previa.archivo51)archivo51?.verCopia(previa.archivo51)
  const igual=existente(ruta)&&privado(ruta,max).equals(b);
  return 'Copia de aprendizaje verificada · '+b.length+' bytes. '+(igual?'Coincide con el perfil actual.':'El estado actual es distinto o todavía no se guardó. Un cambio puede ser legítimo.')
 }
 function guardar(perfil){
  const b=existente(ruta)?privado(ruta,max):Buffer.from(JSON.stringify(perfil)+'\n');
  if(b.length>max)throw Error('Perfil demasiado grande.');
  const r=JSON.parse(b.toString('utf8'));
  if(r?.version!==12||!r.topics||!r.work||!r.tasks)throw Error('Estado incompatible.');
  if(r.archivo51)archivo51?.respaldar(r.archivo51)
  if(existente(archivo)){
   const anterior=leer();if(anterior.equals(b))return 'Copia idéntica ya conservada.';
   const previa=join(dir,'resguardo32-anterior.json');
   if(existente(previa))privado(previa,3000000);
   reemplazar(dir,previa,privado(archivo,3000000))
  }
  reemplazar(dir,archivo,Buffer.from(JSON.stringify({edicion:32,sha256:digesto(b),bytes:b.length,contenido:b.toString('base64')})));
  if(!leer().equals(b))throw Error('La lectura posterior falló.');
  return 'Copia privada verificada · '+b.length+' bytes. Conserva los datos de aprendizaje sin cifrar en la carpeta de memoria.'
 }
 function restaurar(cargar){
  const b=leer();
  cargar(b.toString('utf8')); // Validación completa en memoria antes de tocar el perfil activo.
  const anterior=existente(ruta)?privado(ruta,max):null;
  if(anterior?.equals(b))return 'El perfil ya coincide con la copia verificada.';
  let nombre;
  if(anterior){
   nombre='previo-a-restaurar-'+nuevo()+'.json';escribir(join(dir,nombre),anterior);
   if(!privado(join(dir,nombre),max).equals(anterior)||!privado(ruta,max).equals(anterior))throw Error('El perfil cambió. No se restauró.')
  }
  reemplazar(dir,ruta,b);
  if(!privado(ruta,max).equals(b)){
   if(anterior)reemplazar(dir,ruta,anterior);
   throw Error('Falló la verificación posterior a la recuperación.')
  }
  return 'Memoria restaurada y verificada.'+(nombre?' Estado previo conservado en '+nombre+'.':'')
 }
 return {guardar,validar,restaurar}
}

