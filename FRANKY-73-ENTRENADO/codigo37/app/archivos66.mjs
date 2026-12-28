// Taller privado. La entrada es solo de lectura. Toda entrega usa un nombre
// nuevo y deja un recibo fuera de la carpeta generada, tras releer los bytes.
import fs,{constants as C} from 'node:fs'
import {join,resolve} from 'node:path'
import {createHash} from 'node:crypto'
const verificar=(cond,m)=>{if(!cond)throw Error(m)}
const lectura=C.O_RDONLY|C.O_NOFOLLOW|C.O_NONBLOCK
const omitidas=new Set(['node_modules','build','out','dist','target','vendor','__pycache__','venv','coverage','Pods','bin','obj','generated'])
const fuente=/(?:\.(?:kt|kts|java|groovy|gradle|xml|mk|toml|json|mjs|js|jsx|cjs|ts|tsx|vue|html?|css|py|rs|go|cpp|c|cc|hh|hpp|h|cmake|sh|bash|md|txt|log|yaml|yml|properties|cfg|dart|swift)|^(?:gradlew|Makefile|Dockerfile|LICENSE|README))$/i
const reserva=/(?:^|[_.-])(?:id_rsa|api[-_]?key|secret[s]?|password[s]?|passwd|local\.properties|token[s]?|credencial(?:es)?|credentials?|key(?:store)?|google-services|service-account|private|signing|release-key|auth|session)(?:[_.-]|$)/i
const validarNombre=n=>typeof n==='string'&&n.length<=180&&n===n.trim()&&!/^(?:[.-]|__proto__$|prototype$|constructor$)|[\\/:*?"<>|\p{C}]/u.test(n)
const idValido=s=>typeof s==='string'&&/^[\p{L}\d_][\p{L}\d._ -]{0,95}$/u.test(s)&&validarNombre(s)
function rutaValida(n){
 return typeof n==='string'&&n.length>0&&n.length<=512&&n.split('/').length<=20&&n.split('/').every(x=>validarNombre(x)&&!reserva.test(x)&&!omitidas.has(x))&&fuente.test(n.split('/').at(-1))
}
const bytes=s=>Buffer.byteLength(s,'utf8')
const suma=s=>createHash('sha256').update(s).digest('hex')
function texto(b){
 const t=new TextDecoder('utf-8',{fatal:true,ignoreBOM:true}).decode(b)
 verificar(!/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f\u202a-\u202e\u2066-\u2069]/u.test(t),'Archivo binario o con controles.')
 return t
}
const limite=1024*1024
function comprobarArchivos(m){
 verificar(m&&typeof m==='object'&&!Array.isArray(m),'Necesito un conjunto de archivos.')
 const f=Object.keys(m).sort()
 verificar(f.length>0&&f.length<=2048,'Se admiten entre 1 y 2048 archivos de texto.')
 let n=0
 for(const nombre of f){
  verificar(rutaValida(nombre)&&typeof m[nombre]==='string','Archivo fuera del formato admitido.')
  const tam=bytes(m[nombre]);n+=tam
  verificar(tam<=limite&&n<=12*limite,'Proyecto demasiado grande para el lector de texto.')
  verificar(texto(Buffer.from(m[nombre]))===m[nombre],'Texto no válido.')
 }
 return f
}
export function huellas66(m){
 return Object.fromEntries(comprobarArchivos(m).map(k=>[k,suma(m[k])]))
}
function abrirDirectorio(path,pedirPrivado,fn){
 const fd=fs.openSync(path,lectura|C.O_DIRECTORY)
 try{
  const a=fs.fstatSync(fd)
  verificar(a.isDirectory()&&(!pedirPrivado||((a.mode&0o077)===0&&a.uid===process.getuid())),'Usa una carpeta privada de tu propiedad.')
  const dir='/proc/self/fd/'+fd,b=fs.statSync(dir)
  verificar(b.dev===a.dev&&b.ino===a.ino,'No pude confirmar la carpeta.')
  return fn(dir)
 }finally{fs.closeSync(fd)}
}
function leerTexto(path,maximo=limite){
 const a=fs.lstatSync(path)
 verificar(a.isFile()&&a.nlink===1&&a.size<=maximo,'Se requiere un archivo regular sin enlaces y de tamaño limitado.')
 const fd=fs.openSync(path,lectura)
 try{
  const b=fs.fstatSync(fd)
  verificar(b.dev===a.dev&&b.ino===a.ino&&b.isFile()&&b.nlink===1&&b.size===a.size,'El archivo cambió antes de leerlo.')
  const buf=Buffer.alloc(b.size)
  let n=0
  while(n<b.size){const k=fs.readSync(fd,buf,n,b.size-n,n);verificar(k>0,'Lectura incompleta.');n+=k}
  const c=fs.fstatSync(fd)
  verificar(c.mtimeMs===b.mtimeMs&&c.ctimeMs===b.ctimeMs&&c.size===b.size,'Cambio simultáneo durante la lectura.')
  return texto(buf)
 }finally{fs.closeSync(fd)}
}
function nuevo(path,t){
 const fd=fs.openSync(path,C.O_CREAT|C.O_EXCL|C.O_WRONLY|C.O_NOFOLLOW,0o600)
 try{fs.writeFileSync(fd,t);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
 verificar(leerTexto(path)===t,'La copia no conserva el texto.')
}
function guardarEn(base,piezas,t){
 if(piezas.length===1)return nuevo(join(base,piezas[0]),t)
 const p=join(base,piezas[0])
 if(!fs.lstatSync(p,{throwIfNoEntry:false}))fs.mkdirSync(p,{mode:0o700})
 abrirDirectorio(p,true,sub=>guardarEn(sub,piezas.slice(1),t))
}
function recorrer(base,estricto=false){
 const m={},excluidos={directorios:0,archivos:0,enlaces:0,ilegibles:0}
 let n=0,k=0,cuenta=0
 function entrar(p,r){
  const lista=fs.readdirSync(p,{withFileTypes:true})
  n+=lista.length;verificar(n<=8192,'Demasiadas entradas. Selecciona un subproyecto.')
  for(const f of lista.sort((a,b)=>a.name<b.name?-1:a.name>b.name?1:0)){
   const nombre=f.name,ruta=r+nombre,completa=join(p,nombre)
   if(f.isSymbolicLink()){excluidos.enlaces++;continue}
   if(f.isDirectory()){
    if(!validarNombre(nombre)||omitidas.has(nombre)||reserva.test(nombre)||ruta.length>480||ruta.split('/').length>=20){excluidos.directorios++;continue}
    abrirDirectorio(completa,false,sub=>entrar(sub,ruta+'/'))
    continue
   }
   if(!f.isFile()||!rutaValida(ruta)){excluidos.archivos++;continue}
   if(fs.lstatSync(completa).nlink!==1){excluidos.enlaces++;continue}
   let t
   try{t=leerTexto(completa)}catch{excluidos.ilegibles++;continue}
   k+=bytes(t);cuenta++
   verificar(k<=12*limite&&cuenta<=2048,'Límite de lectura. Selecciona un subproyecto de hasta 12 MiB y 2048 archivos.')
   m[ruta]=t
  }
 }
 entrar(base,'')
 const cantidad=Object.values(excluidos).reduce((a,b)=>a+b,0)
 if(estricto)verificar(!cantidad,'La entrega contiene entradas distintas de las publicadas. No se ejecutó.')
 verificar(cuenta>0,'No encontré archivos de texto admitidos.')
 return {archivos:m,excluidos,cantidad,bytes:k}
}
const zona=(b,n,fn)=>{
 const d=join(b,n)
 try{fs.mkdirSync(d,{mode:0o700})}catch(e){if(e.code!=='EEXIST')throw e}
 return abrirDirectorio(d,true,fn)
}
export function tallerArchivos66(raiz){
 const base=resolve(raiz)
 function usar(n,fn){return abrirDirectorio(base,true,b=>zona(b,'taller66',t=>zona(t,n,fn)))}
 function preparar(){
  for(const n of ['entrada','salidas','recibos'])usar(n,()=>{})
  return join(base,'taller66')
 }
 function leer(nombre,esSalida=false){
  verificar(idValido(nombre),'El proyecto debe ser el nombre de una carpeta, sin ruta.')
  return usar(esSalida?'salidas':'entrada',d=>abrirDirectorio(join(d,nombre),esSalida,b=>recorrer(b,esSalida)))
 }
 function listar(){
  return Object.fromEntries(['entrada','salidas'].map(n=>[n,usar(n,d=>fs.readdirSync(d,{withFileTypes:true}).filter(v=>v.isDirectory()&&idValido(v.name)).map(v=>v.name).sort().slice(-60))]))
 }
 function publicar(tipo,m,datos={}){
  verificar(['calculadora','reparacion','ejercicio'].includes(tipo),'Entrega no reconocida.')
  const inventario=huellas66(m)
  const id=usar('salidas',d=>{
   const nuevoDir=fs.mkdtempSync(join(d,tipo+'-'))
   abrirDirectorio(nuevoDir,true,b=>{
    for(const ruta of Object.keys(inventario))guardarEn(b,ruta.split('/'),m[ruta])
    const control=recorrer(b,true)
    verificar(JSON.stringify(inventario)===JSON.stringify(huellas66(control.archivos)),'Los archivos cambiaron antes de publicar.')
   })
   return nuevoDir.split('/').at(-1)
  })
  const r={version:1,id,tipo,inventario,datos}
  const raw=JSON.stringify(r)+'\n'
  verificar(bytes(raw)<=limite,'El recibo excede el espacio de control.')
  usar('recibos',d=>nuevo(join(d,id+'.json'),raw))
  return {id,tipo,carpeta:join(base,'taller66','salidas',id),archivos:Object.keys(inventario)}
 }
 function revisar(id){
  verificar(idValido(id),'Nombre de entrega no válido.')
  const r=usar('recibos',d=>JSON.parse(leerTexto(join(d,id+'.json'))))
  verificar(r.version===1&&r.id===id&&['calculadora','reparacion','ejercicio'].includes(r.tipo),'Recibo de trabajo no reconocido.')
  const m=leer(id,true).archivos
  const actual=huellas66(m)
  const cambios=[...new Set([...Object.keys(actual),...Object.keys(r.inventario)])].filter(k=>actual[k]!==r.inventario[k])
  return {recibo:r,archivos:m,cambios}
 }
 return {preparar,leer,listar,publicar,revisar}
}
// Solo para la terminal del propietario. El puente de la APK no acepta rutas absolutas.
export function leerProyecto66(directorio){
 verificar(typeof directorio==='string'&&directorio.trim()&&resolve(directorio)!=='/','Selecciona la carpeta de un proyecto.')
 const d=resolve(directorio)
 verificar(fs.realpathSync(d)===d,'Selecciona la ruta real del proyecto, sin enlaces.')
 return abrirDirectorio(d,false,b=>recorrer(b))
}

