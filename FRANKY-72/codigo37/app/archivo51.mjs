// El perfil confirma el último bloque inmutable y contiene la cola actual.
// Un bloque suelto tras una interrupción nunca se interpreta como confirmado.
import fs from 'node:fs'
import {join} from 'node:path'
import {createHash,randomBytes} from 'node:crypto'
import {evento28} from './memoria28.mjs'

export const LOTE51=256
export const sinArchivo51=()=>({total:0,cabeza:null})
const sha=s=>createHash('sha256').update(s).digest('hex')
const id=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x)
function exigir(ok){if(!ok)throw Error('El archivo del diario no superó la verificación. Se conserva el perfil.')}
function indice(a){
 exigir(a&&Object.keys(a).length===2&&Number.isSafeInteger(a.total)&&a.total>=0&&a.total%LOTE51===0)
 exigir(a.total===0?a.cabeza===null:id(a.cabeza))
}
function privado(s){
 exigir((!process.getuid||s.uid===process.getuid())&&(s.mode&0o077)===0)
}
function carpeta(dir,crear=false){
 if(crear){try{fs.mkdirSync(dir,{mode:0o700})}catch(e){if(e.code!=='EEXIST')throw e}}
 const s=fs.lstatSync(dir)
 exigir(s.isDirectory());privado(s)
}
function leer(dir,nombre){
 exigir(id(nombre));carpeta(dir)
 const fd=fs.openSync(join(dir,nombre+'.json'),fs.constants.O_RDONLY|fs.constants.O_NOFOLLOW|fs.constants.O_NONBLOCK)
 try{
  const t=fs.fstatSync(fd);privado(t)
  exigir(t.isFile()&&t.nlink===1&&t.size<=65536)
  const raw=fs.readFileSync(fd)
  exigir(raw.length===t.size&&sha(raw)===nombre)
  return raw.toString('utf8')
 }finally{fs.closeSync(fd)}
}
function publicar(dir,nombre,raw){
 carpeta(dir,true)
 const final=join(dir,nombre+'.json')
 if(fs.lstatSync(final,{throwIfNoEntry:false})){
  exigir(leer(dir,nombre)===raw)
  return false
 }
 const temporal=join(dir,'.bloque-'+randomBytes(12).toString('hex'))
 const fd=fs.openSync(temporal,'wx',0o600)
 try{
  try{fs.writeFileSync(fd,raw);fs.fsyncSync(fd)}finally{fs.closeSync(fd)}
  exigir(sha(fs.readFileSync(temporal))===nombre)
  fs.renameSync(temporal,final)
  const fdDir=fs.openSync(dir,fs.constants.O_RDONLY|fs.constants.O_DIRECTORY)
  try{fs.fsyncSync(fdDir)}finally{fs.closeSync(fdDir)}
  return true
 }finally{if(fs.existsSync(temporal))fs.unlinkSync(temporal)}
}
function* paginas(dir,a){
 indice(a)
 for(let fin=a.total,key=a.cabeza;fin>0;fin-=LOTE51){
  const raw=leer(dir,key),v=JSON.parse(raw)
  exigir(v.version===1&&v.hasta===fin&&Array.isArray(v.datos)&&v.datos.length===LOTE51&&v.datos.every(evento28))
  exigir(fin===LOTE51?v.anterior===null:id(v.anterior))
  yield {raw,key,fin,datos:v.datos}
  key=v.anterior
 }
}
export function archivo51(memoria){
 const dir=join(memoria,'diario51'),copia=join(memoria,'resguardo-diario51')
 function verificar(a,origen=dir){
  for(const _ of paginas(origen,a)){/* recorre y comprueba toda la cadena */}
  return a.total
 }
 function trasladar(a,origen,destino){
  for(const b of paginas(origen,a))publicar(destino,b.key,b.raw)
 }
 function recuperar(a){
  // Una copia incompleta nunca sustituye el archivo que se está usando.
  verificar(a,copia)
  for(const {key,raw} of paginas(copia,a)){
   carpeta(dir,true)
   const final=join(dir,key+'.json')
   const s=fs.lstatSync(final,{throwIfNoEntry:false})
   if(s){
    exigir(s.isFile()&&s.nlink===1);privado(s)
    try{if(leer(dir,key)===raw)continue}catch{
     // Se conserva el original dañado fuera de la cadena activa.
     const salvo=join(dir,'.danado-'+randomBytes(12).toString('hex'))
     fs.renameSync(final,salvo)
     try{publicar(dir,key,raw)}catch(e){
      if(!fs.lstatSync(final,{throwIfNoEntry:false}))fs.renameSync(salvo,final)
      throw e
     }
     continue
    }
   }
   publicar(dir,key,raw)
  }
 }
 function confirmar(p,commit){
  const d=p.memoria28,previo=p.archivo51,cola=d.diario
  indice(previo)
  if(cola.length<LOTE51)return commit()
  const nuevos=[]
  try{
   let a=previo
   if(a.total)paginas(dir,a).next()
   let i=0
   while(i+LOTE51<=cola.length){
    const datos=cola.slice(i,i+LOTE51),hasta=a.total+LOTE51
    exigir(datos.every(evento28)&&Number.isSafeInteger(hasta))
    const raw=JSON.stringify({version:1,hasta,anterior:a.cabeza,datos})+'\n'
    const cabeza=sha(raw)
    if(publicar(dir,cabeza,raw))nuevos.push(cabeza)
    a={total:hasta,cabeza}
    i+=LOTE51
   }
   p.archivo51=a;d.diario=cola.slice(i)
   return commit()
  }catch(e){
   p.archivo51=previo;d.diario=cola
   for(const key of nuevos)try{fs.unlinkSync(join(dir,key+'.json'))}catch{}
   throw e
  }
 }
 function tramo(p,inicio,fin){
  // Intervalo [inicio,fin) con numeración interna desde cero.
  const a=p.archivo51,d=p.memoria28.diario
  exigir(Number.isSafeInteger(inicio)&&inicio>=0&&Number.isSafeInteger(fin)&&inicio<=fin&&fin<=a.total+d.length)
  const parte=d.slice(Math.max(0,inicio-a.total),Math.max(0,fin-a.total))
  if(inicio<a.total)for(const b of paginas(dir,a)){
   const desde=b.fin-LOTE51
   if(desde<fin)parte.unshift(...b.datos.slice(Math.max(0,inicio-desde),Math.min(LOTE51,fin-desde)))
   if(desde<=inicio)break
  }
  exigir(parte.length===fin-inicio)
  return parte
 }
 function retirar(a){
  for(const b of paginas(dir,a))fs.unlinkSync(join(dir,b.key+'.json'))
 }
 return {confirmar,tramo,retirar,verificar,
  respaldar:a=>trasladar(a,dir,copia),verCopia:a=>verificar(a,copia),
  recuperar}
}
