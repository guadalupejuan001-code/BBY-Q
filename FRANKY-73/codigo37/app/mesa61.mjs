// Mesa privada local. Ningún texto leído se interpreta como orden.
// La raíz es configuración del programa. Los nombres los decide el usuario.
import fs, {constants as C} from 'node:fs'
import {homedir} from 'node:os'
import {extname,join,resolve,basename} from 'node:path'
import {createHash,randomBytes} from 'node:crypto'

const maximo=6*1024*1024
const lectura=C.O_RDONLY|C.O_NOFOLLOW|C.O_NONBLOCK
const controles=/[\p{Cc}\p{Cf}\p{Cs}\p{Zl}\p{Zp}]/u
const extensiones=new Set(['.txt','.md','.csv','.json','.html','.htm','.png','.jpg','.jpeg','.webp'])
const esImagen=ext=>['.png','.jpg','.jpeg','.webp'].includes(ext)
class ErrorMesa extends Error {}
function exigir(ok,mensaje){if(!ok)throw new ErrorMesa(mensaje)}
function proteger(fn){
 return (...args)=>{
  try{return fn(...args)}catch(e){
   if(e instanceof ErrorMesa)throw e
   const razon=({ENOENT:'No encontré ese archivo o carpeta.',EEXIST:'Ese nombre ya existe. Prueba con otro para conservar el original.',
    ELOOP:'No sigo enlaces simbólicos.',ENOTDIR:'Esa carpeta no es válida o es un enlace.',
    EACCES:'No tengo permiso para acceder a ese archivo o carpeta.',EPERM:'El sistema no permite esa operación.',
    ENOSPC:'No queda espacio para guardar la copia.'})[e.code]
   throw Object.assign(new ErrorMesa(razon||'No pude completar y verificar la operación de archivos.'),{code:e.code})
  }
 }
}
function extension(n){
 exigir(typeof n==='string'&&n===n.trim()&&Buffer.byteLength(n)<=245&&!/^[.\-]|[\\/:]/u.test(n)&&!controles.test(n),
  'Usa solo el nombre del archivo, sin carpetas, caracteres de control ni puntos iniciales.')
 const ext=extname(n).toLowerCase()
 exigir(extensiones.has(ext),'Admito TXT, MD, CSV, JSON, HTML, PNG, JPEG y WebP.')
 return ext
}
function texto(b){
 let s
 try{s=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(b)}catch{throw new ErrorMesa('Necesito texto codificado en UTF-8.')}
 exigir(!/\r(?!\n)|[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/u.test(s),'El texto contiene caracteres de control no admitidos.')
 return s
}
function verificar(ext,b,importado){
 exigir(Buffer.isBuffer(b),'Necesito los bytes del archivo.')
 exigir(b.length<=maximo,'El archivo supera el límite de 6 MiB.')
 exigir(importado||!['.html','.htm'].includes(ext),'El HTML solo se admite como entrada local. Guarda el resultado como texto .txt.')
 if(esImagen(ext)){
  // Comprueba el contenedor. Para interpretar píxeles se usa el decodificador de visión.
  const valido=ext==='.png' ? b.length>=33 && b.subarray(0,16).toString('hex')==='89504e470d0a1a0a0000000d49484452'
   :ext==='.webp' ? b.length>=20 && b.toString('latin1',0,4)==='RIFF' && b.toString('latin1',8,15)==='WEBPVP8'
   :b.length>=4 && b.subarray(0,3).toString('hex')==='ffd8ff'
  exigir(valido,'La cabecera de la imagen no corresponde a su extensión.')
 }else{
  const s=texto(b)
  if(!importado&&ext==='.json'){
   try{JSON.parse(s.replace(/^\ufeff/,''))}catch{throw new ErrorMesa('La copia no sería un JSON válido. Revisa el cambio o usa .txt.')}
  }
 }
}
const privado=t=>t.uid===process.getuid()&&(t.mode&0o077)===0
const ordinario=t=>t.isFile()&&t.nlink===1&&t.size<=maximo
const mismo=(a,b)=>a.dev===b.dev&&a.ino===b.ino
// En Linux y Termux, el descriptor conserva la carpeta elegida aunque la renombren.
function carpeta(ruta,propia,fn){
 const fd=fs.openSync(ruta,lectura|C.O_DIRECTORY)
 try{
  const t=fs.fstatSync(fd)
  exigir(t.isDirectory()&&(!propia||privado(t)),'La mesa debe ser una carpeta privada tuya, con permisos 0700.')
  const fija='/proc/self/fd/'+fd
  exigir(mismo(fs.statSync(fija),t),'No pude fijar la carpeta de trabajo.')
  return fn(fija)
 }finally{fs.closeSync(fd)}
}
function tomar(ruta,propia){
 const t=fs.lstatSync(ruta)
 exigir(t.isFile()&&t.nlink===1,'Solo leo archivos normales sin enlaces.')
 exigir(t.size<=maximo,'El archivo supera el límite de 6 MiB.')
 const fd=fs.openSync(ruta,lectura)
 try{
  const a=fs.fstatSync(fd)
  exigir(mismo(a,t)&&ordinario(a)&&(!propia||privado(a)),'El archivo cambió o no es privado.')
  const b=Buffer.alloc(a.size)
  let i=0
  while(i<b.length){
   const n=fs.readSync(fd,b,i,b.length-i,i)
   exigir(n>0,'La lectura se interrumpió.')
   i+=n
  }
  const fin=fs.fstatSync(fd)
  exigir(fin.size===a.size&&fin.ctimeMs===a.ctimeMs&&fin.mtimeMs===a.mtimeMs,'El archivo cambió durante la lectura.')
  return b
 }finally{fs.closeSync(fd)}
}
// Solo se aceptan archivos directos. Nunca se normaliza una ruta enviada por chat.
function descarga(ruta){
 const casa=homedir(),local=join(casa,'Downloads'),storage=join(casa,'storage'),termux=join(storage,'downloads')
 const bases=[local,termux,'/sdcard/Download','/storage/emulated/0/Download']
 const error='Indica un archivo directamente en ~/storage/downloads, ~/Downloads, /sdcard/Download o /storage/emulated/0/Download.'
 exigir(typeof ruta==='string'&&!controles.test(ruta),error)
 if(ruta.startsWith('~/'))ruta=casa+ruta.slice(1)
 const nombre=basename(ruta),base=bases.find(d=>ruta===d+'/'+nombre)
 exigir(base,error)
 extension(nombre)
 if(base!==termux)return {base,nombre}
 exigir(fs.lstatSync(storage).isDirectory(),'La carpeta storage no puede ser un enlace.')
 if(!fs.lstatSync(base).isSymbolicLink())return {base,nombre}
 // El enlace creado por termux-setup-storage solo vale si apunta a Descargas.
 const destino=fs.realpathSync(base)
 const raiz=bases.find(d=>{
  if(d===termux)return false
  try{return fs.lstatSync(d).isDirectory()&&fs.realpathSync(d)===destino}catch{return false}
 })
 exigir(raiz,'El enlace de Termux no apunta a una carpeta de descargas permitida.')
 return {base:raiz,nombre}
}
export function mesa61(raiz){
 exigir(typeof raiz==='string'&&raiz.trim()&&!controles.test(raiz),'La ruta de trabajo no es válida.')
 const dir=resolve(raiz)
 exigir(dir!=='/','Usa una carpeta privada para la mesa.')
 function dentro(fn){
  // La configuración puede usar padres aún no creados. No aceptamos atajos bajo HOME.
  const casa=homedir()
  const inicio=dir.startsWith(casa+'/')?casa:'/'
  let p=inicio
  for(const parte of dir.slice(inicio.length).split('/').filter(Boolean)){
   p=join(p,parte)
   if(!fs.lstatSync(p,{throwIfNoEntry:false})){
    try{fs.mkdirSync(p,{mode:0o700})}catch(e){if(e.code!=='EEXIST')throw e}
   }
   exigir(fs.lstatSync(p).isDirectory(),'La ruta de la mesa contiene un enlace o un archivo.')
  }
  return carpeta(dir,true,fn)
 }
 function publicar(nombre,b,importado=false){
  verificar(extension(nombre),b,importado)
  return dentro(base=>{
   const destino=join(base,nombre),tmp=join(base,'.copia-'+randomBytes(16).toString('hex'))
   const fd=fs.openSync(tmp,C.O_CREAT|C.O_EXCL|C.O_WRONLY|C.O_NOFOLLOW,0o600)
   try{
    try{fs.writeFileSync(fd,b);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
    exigir(tomar(tmp,true).equals(b),'La copia no coincidió con la entrada.')
    // link publica todos los bytes de golpe. Si el nombre existe, EEXIST lo conserva.
    fs.linkSync(tmp,destino)
   }finally{fs.unlinkSync(tmp)}
   const resultado=tomar(destino,true)
   exigir(resultado.equals(b),'La comprobación final de la copia falló.')
   return {nombre,bytes:resultado.length,sha256:createHash('sha256').update(resultado).digest('hex')}
  })
 }
 function leer(nombre){
  const ext=extension(nombre)
  const b=dentro(base=>tomar(join(base,nombre),true))
  verificar(ext,b,true)
  return b
 }
 function listar(){
  return dentro(base=>fs.readdirSync(base).filter(n=>{
   try{extension(n);const t=fs.lstatSync(join(base,n));return ordinario(t)&&privado(t)&&(t.mode&0o400)!==0}catch{return false}
  }).sort())
 }
 function editar(origen,buscar,reemplazo,destino){
  exigir(!esImagen(extension(origen))&&!esImagen(extension(destino)),'Esta edición es para archivos de texto.')
  exigir(typeof buscar==='string'&&buscar.length>0&&typeof reemplazo==='string'&&
    !/\p{Cs}/u.test(buscar)&&!/\p{Cs}/u.test(reemplazo)&&Buffer.byteLength(buscar)<=maximo&&Buffer.byteLength(reemplazo)<=maximo,'Dime qué texto exacto quieres cambiar y el nuevo texto.')
  exigir(buscar!==reemplazo,'El cambio no modificaría el archivo.')
  const s=texto(leer(origen)),i=s.indexOf(buscar)
  exigir(i>=0,'No encontré ese texto exacto en el archivo.')
  exigir(s.indexOf(buscar,i+1)<0,'Encontré más de una coincidencia. Incluye algo más de contexto.')
  return publicar(destino,Buffer.from(s.slice(0,i)+reemplazo+s.slice(i+buscar.length)))
 }
 function importar(ruta,nombre){
  const src=descarga(ruta)
  if(nombre===undefined)nombre=src.nombre
  exigir(extension(nombre)===extension(src.nombre),'Conserva la extensión original al importar.')
  const b=carpeta(src.base,false,base=>tomar(join(base,src.nombre),false))
  return publicar(nombre,b,true)
 }
 return Object.freeze({listar:proteger(listar),leer:proteger(leer),guardar:proteger((nombre,b)=>publicar(nombre,b)),
  editar:proteger(editar),importar:proteger(importar)})
}
