// Decodificación acotada a RGBA de 8 bits. Ningún nombre, enlace o comando
// procedente del archivo llega al intérprete ni a los procesos opcionales.
import {inflateSync, deflateSync} from 'node:zlib'
import {spawnSync} from 'node:child_process'
import {analizar} from './archivo14.mjs'
const MAX=4194304, LADO=8192, FIRMA=Buffer.from('89504e470d0a1a0a','hex')
function exigir(ok,m='PNG incompleto o incompatible.'){if(!ok)throw Error(m)}
function dimensiones(w,h){
 exigir(w>0&&h>0&&w<=LADO&&h<=LADO&&w*h<=MAX,'Admito hasta 4 194 304 píxeles y 8192 por lado.')
}
function paeth(a,b,c){
 const x=Math.abs(b-c),y=Math.abs(a-c),z=Math.abs(a+b-2*c)
 return x<=y&&x<=z?a:y<=z?b:c
}
const canales={0:1,2:3,3:1,4:2,6:4}
const profundidades={0:[1,2,4,8,16],2:[8,16],3:[1,2,4,8],4:[8,16],6:[8,16]}
const pasadas=[[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]]
function png(b){
 // Se conserva el lector histórico de cabeceras y su comprobación CRC.
 const cab=analizar(b)
 exigir(cab.tipo==='PNG',cab.resumen)
 const {ancho:w,alto:h}=cab.datos
 dimensiones(w,h)
 const d=b[24],tipo=b[25],c=canales[tipo],stride=Math.ceil(c*d/8)
 exigir(profundidades[tipo]?.includes(d)&&!b[26]&&!b[27]&&b[28]<2)
 exigir(cab.datos.bloques<=8192,'Demasiados bloques en el PNG.')
 let pal,tr,fin=false
 const trozos=[]
 for(let p=33;p<b.length;){
  const n=b.readUInt32BE(p),t=b.toString('latin1',p+4,p+8),dato=b.subarray(p+8,p+8+n)
  p+=12+n
  exigir(/^[a-zA-Z]{4}$/.test(t))
  exigir(!['acTL','fcTL','fdAT'].includes(t),'Necesito una imagen estática.')
  if(t==='IDAT'){exigir(!fin);trozos.push(dato);continue}
  if(trozos.length)fin=true
  if(t==='PLTE'){
   exigir(!fin&&!pal&&!tr&&tipo!==0&&tipo!==4&&n>=3&&n<=768&&n%3===0&&(tipo!==3||n<=3*(1<<d)))
   pal=dato
  }else if(t==='tRNS'){
   exigir(!fin&&!tr&&(tipo===0&&n===2||tipo===2&&n===6||tipo===3&&pal&&n&&n<=pal.length/3))
   tr=dato
  }else exigir(t==='IEND'||/^[a-z]/.test(t),'Bloque PNG crítico no admitido.')
 }
 exigir(tipo!==3||pal)
 const filas=(b[28]?pasadas:[[0,0,1,1]]).filter(([x,y])=>x<w&&y<h).map(([x,y,dx,dy])=>{
  const cols=Math.ceil((w-x)/dx),len=Math.ceil(cols*c*d/8)
  return {x,y,dx,dy,cols,len,bytes:(len+1)*Math.ceil((h-y)/dy)}
 })
 const tope=filas.reduce((s,r)=>s+r.bytes,0)
 let raw
 try{
  const a=Buffer.concat(trozos),res=inflateSync(a,{maxOutputLength:tope,info:true})
  exigir(res.buffer.length===tope&&res.engine.bytesWritten===a.length)
  raw=res.buffer
 }catch{throw Error('Datos PNG dañados o mayores que lo declarado.')}
 const pix=Buffer.alloc(4*w*h),max=(1<<d)-1
 let p=0
 for(const {x,y,dx,dy,cols,len} of filas){
  let prev=Buffer.alloc(len)
  for(let j=y;j<h;j+=dy){
   const f=raw[p++],linea=raw.subarray(p,p+len)
   p+=len
   exigir(f<=4,'Filtro PNG no admitido.')
   for(let k=0;f&&k<len;k++){
    const a=k<stride?0:linea[k-stride],b=prev[k],c=k<stride?0:prev[k-stride]
    linea[k]+=f===1?a:f===2?b:f===3?(a+b)>>1:paeth(a,b,c)
   }
   const muestra=i=>d===8?linea[i]:d===16?linea.readUInt16BE(i*2):(linea[(i*d)>>3]>>(8-d-(i*d%8)))&max
   const ocho=v=>Math.round(255*v/max)
   for(let i=0;i<cols;i++){
    const q=4*(j*w+x+i*dx),u=i*c,r=muestra(u)
    let alpha=255
    if(tipo===3){
     exigir(r*3<pal.length,'Índice PNG fuera de la paleta.')
     pix[q]=pal[r*3];pix[q+1]=pal[r*3+1];pix[q+2]=pal[r*3+2];alpha=tr?.[r]??255
    }else if(tipo===0||tipo===4){
     pix[q]=pix[q+1]=pix[q+2]=ocho(r)
     if(tipo===4)alpha=ocho(muestra(u+1))
     else if(tr&&r===tr.readUInt16BE(0))alpha=0
    }else{
     const g=muestra(u+1),a=muestra(u+2)
     pix[q]=ocho(r);pix[q+1]=ocho(g);pix[q+2]=ocho(a)
     if(tipo===6)alpha=ocho(muestra(u+3))
     else if(tr&&r===tr.readUInt16BE(0)&&g===tr.readUInt16BE(2)&&a===tr.readUInt16BE(4))alpha=0
    }
    pix[q+3]=alpha
   }
   prev=linea
  }
 }
 return {ancho:w,alto:h,pix,formato:'PNG'}
}
// Rechazar tamaños excesivos antes de pedir memoria al códec externo.
// Las dimensiones se vuelven a comprobar después de la orientación EXIF.
function comprobarJPEG(b){
 const error='Cabecera JPEG incompleta.'
 for(let i=2,k=0;i<b.length&&k<8192;k++){
  exigir(b[i]===255,error)
  while(b[i]===255)i++
  const marcador=b[i++]
  exigir(i+2<=b.length&&marcador!==0xda&&marcador!==0xd9,error)
  const n=b.readUInt16BE(i)
  exigir(n>=2&&i+n<=b.length,error)
  if(marcador>=0xc0&&marcador<=0xcf&&![0xc4,0xc8,0xcc].includes(marcador)){
   exigir(n>=8,error)
   dimensiones(b.readUInt16BE(i+5),b.readUInt16BE(i+3))
   return
  }
  i+=n
 }
 throw Error(error)
}
function comprobarWebP(b){
 const error='Cabecera WebP incompleta.'
 exigir(b.readUInt32LE(4)+8===b.length,error)
 let datos=false
 for(let i=12,k=0;i<b.length;k++){
  exigir(i+8<=b.length&&k<8192,error)
  const t=b.toString('latin1',i,i+4),n=b.readUInt32LE(i+4),p=i+8
  i=p+n+(n%2)
  exigir(i<=b.length,error)
  exigir(!['ANIM','ANMF'].includes(t)&&!(t==='VP8X'&&(b[p]&2)),'Necesito un WebP estático.')
  if(t==='VP8X'){
   exigir(k===0&&n===10,error)
   dimensiones(b.readUIntLE(p+4,3)+1,b.readUIntLE(p+7,3)+1)
  }else if(t==='VP8L'){
   exigir(!datos&&n>=5&&b[p]===47,error)
   const z=b.readUInt32LE(p+1)
   dimensiones((z&16383)+1,((z>>>14)&16383)+1)
   datos=true
  }else if(t==='VP8 '){
   exigir(!datos&&n>=10&&b.readUIntBE(p+3,3)===0x9d012a,error)
   dimensiones(b.readUInt16LE(p+6)&16383,b.readUInt16LE(p+8)&16383)
   datos=true
  }
 }
 exigir(datos,error)
}
function externo(b,formato){
 if(formato==='JPEG')comprobarJPEG(b)
 else comprobarWebP(b)
 const args=['-limit','thread','1','-limit','time','6','-limit','width','8192','-limit','height','8192',
  '-limit','area',String(MAX),'-limit','memory','160MiB','-limit','disk','0','-limit','map','0',
  formato+':-[0]','-auto-orient','-colorspace','sRGB','-alpha','set','-type','TrueColorAlpha','-depth','8','PAM:-']
 const leer=bin=>spawnSync(bin,args,{input:b,timeout:8000,killSignal:'SIGKILL',maxBuffer:4*MAX+512,shell:false})
 let r=leer('magick')
 if(r.error?.code==='ENOENT')r=leer('convert')
 exigir(r.error?.code!=='ENOENT','Este formato necesita ImageMagick. También puedo leer un PNG directamente.')
 exigir(!r.error&&r.status===0&&!r.stderr.length,'No pude decodificar el '+formato+' con ImageMagick dentro de mis límites.')
 const m=/^P7\nWIDTH (\d+)\nHEIGHT (\d+)\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n/.exec(r.stdout.toString('latin1',0,256))
 exigir(m,'No entendí la salida de ImageMagick.')
 const w=+m[1],h=+m[2]
 dimensiones(w,h)
 const pix=r.stdout.subarray(m[0].length)
 exigir(pix.length===4*w*h,'Datos de imagen incompletos.')
 return {ancho:w,alto:h,pix,formato}
}
export function decodificar61(bytes){
 exigir(bytes instanceof Uint8Array&&bytes.length&&bytes.length<=12*1024*1024,'Necesito una imagen de hasta 12 MiB.')
 const b=Buffer.from(bytes.buffer,bytes.byteOffset,bytes.length)
 if(b.subarray(0,8).equals(FIRMA))return png(b)
 if(b[0]===255&&b[1]===216&&b[2]===255)return externo(b,'JPEG')
 if(b.toString('latin1',0,4)==='RIFF'&&b.toString('latin1',8,12)==='WEBP')return externo(b,'WEBP')
 throw Error('Necesito datos de una imagen PNG, JPEG o WebP estática.')
}
const tabla=Uint32Array.from({length:256},(_,i)=>{
 for(let j=0;j<8;j++)i=(i&1?0xedb88320:0)^(i>>>1)
 return i
})
function bloque(t,b){
 const z=Buffer.alloc(12+b.length)
 z.writeUInt32BE(b.length);z.write(t,4);b.copy(z,8)
 let crc=-1
 for(let i=4;i<8+b.length;i++)crc=(crc>>>8)^tabla[(crc^z[i])&255]
 z.writeUInt32BE(~crc>>>0,8+b.length)
 return z
}
export function codificar61(w,h,pix){
 dimensiones(w,h)
 exigir(Number.isInteger(w)&&Number.isInteger(h)&&Buffer.isBuffer(pix)&&pix.length===4*w*h,'Necesito una matriz RGBA válida.')
 const head=Buffer.alloc(13),ancho=4*w,b=Buffer.alloc((ancho+1)*h)
 head.writeUInt32BE(w);head.writeUInt32BE(h,4);head[8]=8;head[9]=6
 for(let y=0;y<h;y++)pix.copy(b,y*(ancho+1)+1,y*ancho,(y+1)*ancho)
 const png=Buffer.concat([FIRMA,bloque('IHDR',head),bloque('IDAT',deflateSync(b)),bloque('IEND',Buffer.alloc(0))])
 exigir(png.length<=12*1024*1024,'El resultado supera los 12 MiB. Haz un recorte más pequeño.')
 return png
}
