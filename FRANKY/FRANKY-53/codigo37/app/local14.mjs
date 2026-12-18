import {readFileSync,openSync,fstatSync,closeSync,readSync,constants} from 'node:fs';
import {resolve} from 'node:path';
import {homedir} from 'node:os';
import {createHash} from 'node:crypto';
import {analizar,comparar,maxBytes} from './archivo14.mjs';
import {retener,exigir} from './deduccion14.mjs';
function entrada(path){
 exigir(typeof path==='string'&&path.trim().length&&path.length<=4096,'Indica la ruta de un archivo regular.');
 const p=path.trim().replace(/^"(.+)"$/,'$1').replace(/^'(.+)'$/,'$1').replace(/^~\//,homedir()+'/');
 let fd;
 try{
    fd=openSync(resolve(p),constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
    const stat=fstatSync(fd);
    exigir(stat.isFile()&&stat.size>0&&stat.size<=maxBytes,'Usa un archivo regular entre 1 byte y 64 MiB.');
    const b=Buffer.alloc(stat.size);let i=0;
    while(i<b.length){const z=readSync(fd,b,i,b.length-i,i);exigir(z>0,'Lectura incompleta.');i+=z}
    const fin=fstatSync(fd);exigir(fin.size===stat.size&&fin.mtimeMs===stat.mtimeMs,'El archivo cambió durante la lectura.');
    return b
 }catch(e){
    if(e.code)throw Error('No pude leer el archivo ('+e.code+'). Comprueba la ruta y el acceso en este entorno.');
    throw e
 }finally{if(fd!==undefined)closeSync(fd)}
}
const hash=b=>createHash('sha256').update(b).digest('hex');
export function leerLocal(paths){
 exigir(paths.length===1||paths.length===2,'Indica uno o dos archivos.');
 const bs=paths.map(entrada);
 return {...(bs.length===1?analizar(bs[0]):comparar(...bs)),sha256:bs.map(hash)}
}
export function ordenarLocal(q,profile,save){
 const m=q.match(/^\/(analiza|compara|aprende-csv)\s+(.+)$/);
 if(!m)return null;
 if(m[1]==='aprende-csv'){
   const v=m[2].match(/^(\S+)\s+(.+)$/);exigir(v,'Usa /aprende-csv nombre ruta');
   const r=leerLocal([v[2]]);exigir(r.tipo==='Caja negra','Usa un CSV con x,y,grupo y etiquetas ajuste y prueba.');
   return retener(profile,v[1],r,save)
 }
 const paths=m[1]==='compara'?m[2].split(/\s*\|\s*/):[m[2]];
 exigir(paths.length===(m[1]==='compara'?2:1),'Usa /compara ruta1 | ruta2.');
 const r=leerLocal(paths);
 return [r.tipo+' · '+r.estado,r.resumen,r.calculo?.limite||r.limite,r.pasos?.length?'Fichas · '+[...new Set(r.pasos.map(s=>s.id))].join(' · '):null].filter(Boolean).join('\n')
}

export function demostrar(){
 const files=JSON.parse(readFileSync(new URL('datos/muestras14.json',import.meta.url),'utf8'));
 const one=k=>Buffer.from(files[k],'base64');
 const a=one('Escala.class');
 return [analizar(one('caja-2.csv')),analizar(one('caja-4.csv')),comparar(a,one('escala.wasm')),comparar(a,one('EscalaB.class')),analizar(one('circuito.csv')),analizar(one('piramide.obj'))]
}
export function demoTexto(){
 const names=['Función cuadrática','Saturación','Java y WebAssembly','Cambio de versión','Tabla de verdad','Pieza triangular'];
 return ['FRANKY · Módulo 14 · Seis pruebas locales',...demostrar().map((r,i)=>(i+1)+'. '+names[i]+' · '+r.resumen),'Usa /familias o /practica R02 para profundizar.'].join('\n')
}
