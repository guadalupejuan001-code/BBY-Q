import {jvm14,wasm14,contrastar32} from './polinomio14.mjs';
// Sólo metadatos. No evalúa, carga, extrae ni ejecuta el contenido.
import {sesion,exigir} from './deduccion14.mjs';
import {csv14,compararTrazas} from './trazas14.mjs';
export const maxBytes=64*1024*1024;
const table=Array.from({length:256},(_,i)=>{let c=i;for(let j=0;j<8;j++)c=c&1?0xedb88320^(c>>>1):c>>>1;return c>>>0});
function crc(buf){let c=0xffffffff;for(const b of buf)c=(c>>>8)^table[(c^b)&255];return (~c)>>>0}
const hex=(n,size=2)=>n.toString(16).toUpperCase().padStart(size,'0');
const texto=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
function lectura(b){
 exigir(b instanceof Uint8Array&&b.length&&b.length<=maxBytes,'Usa un archivo local entre 1 byte y 64 MiB.');
 const {pasos,ir}=sesion(),n=b.length,d=new DataView(b.buffer,b.byteOffset,n);
 const span=(i,l)=>exigir(i>=0&&l>=0&&Number.isSafeInteger(i+l)&&i+l<=n,'El archivo está truncado o declara regiones fuera de sus límites.');
 const sub=(i,l)=>{span(i,l);return b.subarray(i,i+l)};
 const str=(i,l)=>String.fromCharCode(...sub(i,l)),u16=(i,le=true)=>d.getUint16(i,le),u32=(i,le=true)=>d.getUint32(i,le);
 const u64=(i,le=true)=>{const x=Number(d.getBigUint64(i,le));exigir(Number.isSafeInteger(x));return x};
 const ok=(tipo,resumen,datos,limite='Lectura estructural parcial. No se comprueba el comportamiento ni la autenticidad.')=>({tipo,estado:'observada',resumen,datos,pasos,limite});
 const sig=Array.from(b.subarray(0,4),v=>hex(v)).join('');
 if(sig==='7F454C46'){
   ir(46,sig);exigir([1,2].includes(b[4])&&[1,2].includes(b[5])&&b[6]===1);
   const is64=b[4]===2,le=b[5]===1,h=is64?64:52;
   span(0,h);exigir(u32(20,le)===1&&u16(h-12,le)===h);
   const machine=u16(18,le),arch=({3:'386',40:'ARM',62:'X86_64',183:'AARCH64',243:'RISCV'})[machine]||'máquina '+machine;
   const encoding=ir(64,hex(b[4])+'_'+hex(b[5])),tag=encoding.slice(0,5)+'_'+arch;
   if(['ELF64_X86_64','ELF64_AARCH64','ELF32_386'].includes(tag))ir(47,tag);
   const t=u16(16,le),kind=['','ET_REL','ET_EXEC','ET_DYN','ET_CORE'][t],type=kind?ir(48,kind):t;
   const seg=u16(h-8,le),sec=u16(h-4,le),po=is64?u64(32,le):u32(28,le),so=is64?u64(40,le):u32(32,le);
   exigir(sec||!so,'El recuento extendido de ELF queda fuera del lector.');
   if(seg){exigir(po>=h&&u16(h-10,le)===(is64?56:32));span(po,seg*u16(h-10,le))}
   if(sec){exigir(so>=h&&u16(h-6,le)===(is64?64:40));span(so,sec*u16(h-6,le))}
   return ok('ELF',encoding+' · '+arch+' · '+sec+' secciones · '+seg+' segmentos.',{arquitectura:arch,clase:encoding,tipo:type,secciones:sec,segmentos:seg})
 }
 if(sig.startsWith('4D5A')){
   ir(46,'4D5A');span(0,64);const p=u32(60);span(p,24);exigir(p>=64&&str(p,4)==='PE\0\0','MZ presente. Falta una cabecera PE válida.');ir(46,'50450000');
   const machine=hex(u16(p+4),4),sec=u16(p+6),size=u16(p+20),mag=u16(p+24),wide=mag===0x20b;
   exigir([0x10b,0x20b].includes(mag)&&size>=(wide?112:96)&&sec>0&&sec<=4096);
   span(p+24,size+40*sec);
   const symbolStart=u32(p+12),symbolCount=u32(p+16);
   if(symbolStart||symbolCount){
     exigir(symbolStart>=p+24+size+40*sec);
     const labels=symbolStart+18*symbolCount;span(labels,4);const length=u32(labels);
     exigir(length>=4);span(labels,length)
   }
   let named=ir(55,machine)||'máquina '+machine;
   if(machine==='8664'&&wide)ir(47,'PE32PLUS_AMD64');if(machine==='014C'&&!wide)ir(47,'PE32_I386');
   for(let i=0;i<sec;i++){const off=p+24+size+i*40,len=u32(off+16);if(len)span(u32(off+20),len)}
   return ok('PE',(wide?'PE32+':'PE32')+' · '+named+' · '+sec+' secciones.',{arquitectura:named,bits:wide?64:32,secciones:sec})
 }
 if(['CFFAEDFE','FEEDFACF','CEFAEDFE','FEEDFACE'].includes(sig)){
   const le=sig.endsWith('EDFE'),wide=['CFFAEDFE','FEEDFACF'].includes(sig);
   let p=wide?32:28;span(0,p);const cpu=u32(4,le),total=u32(16,le),len=u32(20,le),end=p+len;span(p,len);exigir(total<=16384);
   for(let i=0;i<total;i++){
     const op=u32(p,le),z=u32(p+4,le);exigir(z>=8&&p+z<=end);
     if(op===2){
       exigir(z>=24);span(u32(p+8,le),u32(p+12,le)*(wide?16:12));span(u32(p+16,le),u32(p+20,le))
     }
     if(op===1||op===25){
       exigir(z>=(op===1?56:72));if(op===1)span(u32(p+32,le),u32(p+36,le));
       else span(u64(p+40,le),u64(p+48,le))
     }
     p+=z
   }
   exigir(p===end);
   const a=({7:'x86',12:'ARM',16777223:'x86_64',16777228:'ARM64'})[cpu]||String(cpu);
   ir(73,[cpu&65535]);
   return ok('Mach-O',a+' · '+total+' comandos.',{arquitectura:a,bits:wide?64:32,comandos:total})
 }
 if(sig==='CAFEBABE'){
   span(0,10);const v=u16(6,false),pool=u16(8,false);
   exigir(v>=45&&v<=150&&pool>0,'CAFEBABE ambiguo o versión de clase no admitida.');
   let p=10;const tags=new Map();
   for(let i=1;i<pool;i++){
     const k=b[p++],len=k===1?u16(p,false)+2:({3:4,4:4,5:8,6:8,7:2,8:2,9:4,10:4,11:4,12:4,15:3,16:2,17:4,18:4,19:2,20:2})[k];
     exigir(len!=null);span(p,len);if(k===1&&len<=20)tags.set(i,str(p+2,len-2));p+=len;if(k===5||k===6)exigir(++i<pool)
   }
   span(p,14);exigir(u16(p+2,false)>0&&u16(p+2,false)<pool);ir(239,sig);const calculo=jvm14(b,p,tags);
   return ok('JVM','Clase Java · versión '+v+' · '+(pool-1)+' posiciones de constantes.'+(calculo?' '+calculo.formula+' (32 bits).':''),{calculo,version:v,posiciones:pool-1})
 }
 if(sig==='6465780A'){
   span(0,112);const v=str(4,3);exigir(/^\d{3}$/.test(v)&&b[7]===0&&u32(32)===n&&u32(36)===112&&u32(40)===0x12345678);
   ir(239,sig);const count=u32(96);span(u32(100),count*32);
   return ok('DEX','DEX '+v+' · '+count+' clases declaradas.',{version:v,clases:count})
 }
 if(sig==='0061736D'){
   exigir(u32(4)===1);ir(239,sig);
   let p=8;const ids=[],sections=new Map();
   while(p<n){
     const id=b[p++];exigir(id<=13&&ids.length<2048);let len=0;
     for(let i=0;;i++){exigir(p<n&&i<5);const z=b[p++];len+=(z&127)*128**i;if(z<128)break}
     span(p,len);if(id){exigir(!sections.has(id));sections.set(id,len<=512?sub(p,len):null)}p+=len;ids.push(id)
   }
   if(ids.length&&ids.length<=64)ir(253,ids.map((id,i)=>[id,i]));
   const calculo=wasm14(sections);return ok('WebAssembly','Versión 1 · '+ids.length+' secciones.'+(calculo?' '+calculo.formula+' (32 bits).':''),{calculo,secciones:ids.length,tipos:[...new Set(ids)]})
 }
 if(sig==='504B0304'||sig==='504B0506'){
   if(sig==='504B0304')ir(46,sig);
   let pos=n-22;
   for(;pos>=Math.max(0,n-65557);pos--)if(u32(pos)===0x06054b50&&pos+22+u16(pos+20)===n)break;
   exigir(pos>=Math.max(0,n-65557),'No encontré el cierre del directorio ZIP.');
   const count=u16(pos+10),len=u32(pos+12);let p=u32(pos+16);
   exigir(u32(pos+4)===0&&u16(pos+8)===count&&count<=50000&&p+len===pos,'ZIP dividido, ZIP64, extensión no admitida o directorio inconsistente.');
   const abis=new Set(),items=new Set(),flags=new Set();let dex=0,compressed=0,expanded=0,duplicates=0;
   for(let i=0;i<count;i++){
     span(p,46);exigir(u32(p)===0x02014b50);const nam=u16(p+28),ext=u16(p+30),comment=u16(p+32),c=u32(p+20),lf=u32(p+42);
     exigir(nam>0&&nam<=4096);const bytes=sub(p+46,nam),name=new TextDecoder().decode(bytes);
     span(lf,30);exigir(u32(lf)===0x04034b50&&u16(lf+26)===nam&&u16(lf+8)===u16(p+10)&&bytes.every((x,i)=>x===b[lf+30+i]));
     exigir(lf+30+nam+u16(lf+28)+c<=u32(pos+16));
     if(items.has(name))duplicates++;items.add(name);compressed+=c;expanded+=u32(p+24);
     if(/^classes(?:[2-9]|\d{2,})?\.dex$/.test(name))dex++;
     const m=name.match(/^lib\/([a-zA-Z0-9_-]{1,32})\/[^/]+\.so$/);if(m)abis.add(m[1]);
     if(name.startsWith('assets/'))flags.add('assets');if(name.endsWith('.class'))flags.add('class');
     p+=46+nam+ext+comment;exigir(p<=pos)
   }
   exigir(p===pos);const apk=items.has('AndroidManifest.xml')&&(dex||items.has('resources.arsc'));
   if(apk){
     for(const s of ['AndroidManifest.xml','classes.dex','resources.arsc'])if(items.has(s))ir(229,s);
     for(const s of ['assets','lib'])if(s==='assets'?flags.has(s):abis.size)ir(229,s);
     for(const a of abis)if(['arm64-v8a','armeabi-v7a','x86','x86_64'].includes(a))ir(232,a)
   }
   const tipo=apk?'APK':flags.has('class')&&items.has('META-INF/MANIFEST.MF')?'JAR':items.has('[Content_Types].xml')&&items.has('word/document.xml')?'DOCX':'ZIP';
   return ok(tipo,tipo+' · '+count+' entradas'+(apk?' · '+dex+' DEX · '+abis.size+' ABI nativas':'')+'.',{entradas:count,dex,abi:[...abis].sort().slice(0,32),duplicados:duplicates,comprimidos:compressed,declarados:expanded},'Inventario del contenedor según sus cabeceras. No se descomprime el contenido ni se valida la firma.')
 }
 if(n>=16&&str(0,16)==='SQLite format 3\0'){
   span(0,101);const size=u16(16,false)===1?65536:u16(16,false),pages=u32(28,false);
   exigir(size>=512&&size<=65536&&!(size&(size-1))&&n%size===0&&[1,2].includes(b[18])&&[1,2].includes(b[19])&&[5,13].includes(b[100]));
   const head=ir(307,hex(b[100]));
   return ok('SQLite',n/size+' páginas físicas de '+size+' bytes.',{bytesPagina:size,paginasFisicas:n/size,paginasDeclaradas:pages,raiz:head},'Sólo se observa el archivo principal. Un diario WAL separado puede contener cambios pendientes.')
 }
 if(sig==='89504E47'){
   exigir(str(4,4)==='\r\n\x1a\n'&&u32(8,false)===13&&str(12,4)==='IHDR');
   ir(46,sig);const w=u32(16,false),h=u32(20,false);exigir(w&&h);let p=8,end=false,img=false,k=0;
   while(p<n){exigir(++k<=100000);const l=u32(p,false),t=str(p+4,4);span(p,12+l);
     exigir(crc(sub(p+4,4+l))===u32(p+8+l,false),'El CRC de un bloque PNG no coincide.');
     p+=12+l;if(t==='IDAT')img=true;if(t==='IEND'){exigir(l===0&&p===n);end=true}
   }
   exigir(end&&img);return ok('PNG',w+' × '+h+' píxeles · '+k+' CRC correctos.',{ancho:w,alto:h,bloques:k},'CRC de bloques comprobados. Sin decodificar píxeles.')
 }
 if(n>=12&&str(0,4)==='RIFF'&&str(8,4)==='WAVE'){
   exigir(u32(4)+8===n);let p=12,rate,channels,width,align,off,len,blocks=0;
   while(p<n){exigir(++blocks<=8192);const type=str(p,4),z=u32(p+4);p+=8;span(p,z);
     if(type==='fmt '){exigir(z>=16&&u16(p)===1,'Sólo audio PCM entero.');channels=u16(p+2);rate=u32(p+4);width=u16(p+14);align=u16(p+12);exigir(channels&&rate&&align===channels*width/8&&u32(p+8)===align*rate&&[8,16,24,32].includes(width))}
     if(type==='data'){exigir(!off);off=p;len=z}p+=z+z%2
   }
   exigir(off&&align&&len&&len%align===0&&p===n);
   const frames=len/align,cross=[];let prev;
   for(let i=0;i<Math.min(frames,rate*2,200000);i++){
      const high=b[off+i*align+width/8-1],positive=width===8?high>=128:high<128;
      if(positive&&prev===false)cross.push(i);
      prev=positive
   }
   const freq=cross.length>=4?Math.round((cross.length-1)*rate/(cross.at(-1)-cross[0])*100)/100:null;
   if(cross.length>1){
     const periods=cross.slice(1,65).map((x,i)=>x-cross[i]);ir(399,periods);
     const tones=periods.map(t=>Math.round(rate/t));if(tones.every(x=>x<=1e6))ir(356,tones)
   }
   return ok('WAV',rate+' Hz · '+channels+' canal(es) · '+frames+' muestras por canal.'+(freq?' Cruces ascendentes ≈ '+freq+' Hz.':''),{muestreo:rate,canales:channels,bits:width,muestras:frames,segundos:frames/rate,crucesHz:freq},'La tasa de cruces del primer canal aproxima el tono de una señal sinusoidal simple. No identifica el timbre.')
 }
 if(n>=1024&&str(512,8)==='EFI PART'){
   exigir(n%512===0);const last=n/512-1;
   function gpt(k,other){
     const p=k*512,l=u32(p+12);
     exigir(str(p,8)==='EFI PART'&&l>=92&&l<=512&&u64(p+24)===k&&u64(p+32)===other);
     const header=Uint8Array.from(sub(p,l));header.fill(0,16,20);exigir(crc(header)===u32(p+16),'CRC incorrecto en la cabecera GPT.');
     const start=u64(p+40),end=u64(p+48),table=u64(p+72),count=u32(p+80),size=u32(p+84);
     exigir(start<=end&&end<last&&count>0&&count<=16384&&size>=128&&size%8===0);
     const entries=sub(table*512,count*size);exigir(crc(entries)===u32(p+88),'CRC de tabla GPT incorrecto.');
     exigir(k===1?table>=2&&table+Math.ceil(entries.length/512)<=start:table>end&&table+Math.ceil(entries.length/512)<=last);
     const spans=[];
     for(let i=0;i<count;i++)if(entries.subarray(i*size,i*size+16).some(x=>x)){
       const off=table*512+i*size,lo=u64(off+32),hi=u64(off+40);
       exigir(start<=lo&&hi>=lo&&hi<=end);spans.push([lo,hi])
     }
     spans.sort((a,b)=>a[0]-b[0]);exigir(spans.every(([x],i)=>!i||spans[i-1][1]<x));
     return {entries,start,end,partes:spans.length,guid:str(p+56,16)}
   }
   const a=gpt(1,last),v=gpt(last,1);
   exigir(a.guid===v.guid&&a.start===v.start&&a.end===v.end&&a.entries.length===v.entries.length&&a.entries.every((x,i)=>v.entries[i]===x),'Las dos copias GPT no concuerdan.');
   ir(327,'DEVICE');ir(328,'EFI_PART','EFI_PART',true,true);
   return ok('GPT',a.partes+(a.partes===1?' partición':' particiones')+' · cabeceras y tablas concordantes.',{particiones:a.partes,sectores:last+1,sector:512,crc:4},'Imagen de disco de sectores de 512 bytes. No se montan particiones.')
 }
 if(n<=2097152&&/^[a-zA-Z#\s]/.test(str(0,1))){
   const s=texto(b).trim();
   if(s.startsWith('v ')||s.startsWith('#')&&s.includes('\nv '))return mesh(s,ir,ok);
   if(s.slice(0,256).split('\n')[0].includes(','))return csv14(s)
 }
 return {tipo:'Desconocido',estado:'abstención',resumen:'Falta una estructura reconocible. No infiero el formato por su nombre.',pasos}
}
function mesh(s,ir,ok){
 const vs=[],edges=new Map(),pairs=[];let f=0,vol=0;
 const lines=s.split(/\r?\n/);exigir(lines.length<=50000);
 for(const l of lines){
   const [k,...v]=l.replace(/#.*/,'').trim().split(/\s+/);
   if(!k||['g','o','s','vt','vn','usemtl','mtllib'].includes(k))continue;
   if(k==='v'){exigir(v.length===3&&v.every(x=>Number.isFinite(+x)&&Math.abs(+x)<1e9));vs.push(v.map(Number));continue}
   exigir(k==='f'&&v.length===3&&v.every(x=>/^[1-9]\d*(?:\/\d*){0,2}$/.test(x)),'Sólo OBJ de triángulos con índices positivos.');
   const ids=v.map(x=>Number(x.split('/')[0])-1);exigir(new Set(ids).size===3&&ids.every(i=>i<vs.length));
   const [a,b,c]=ids.map(i=>vs[i]);
   vol+=a[0]*(b[1]*c[2]-b[2]*c[1])+a[1]*(b[2]*c[0]-b[0]*c[2])+a[2]*(b[0]*c[1]-b[1]*c[0]);
   for(let j=0;j<3;j++){
     const x=ids[j],y=ids[(j+1)%3],key=Math.min(x,y)+','+Math.max(x,y);
     if(!edges.has(key))edges.set(key,{i:edges.size,n:0,signo:0});
     const e=edges.get(key);e.n++;e.signo+=x<y?1:-1;if(pairs.length<=64)pairs.push([e.i,f])
   }
   f++
 }
 exigir(f>0);const irr=[...edges.values()].filter(e=>e.n!==2).length;
 if(pairs.length<=64)exigir(ir(394,pairs).length===irr);
 const cerrada=!irr&&[...edges.values()].every(e=>e.signo===0),volume=cerrada?Math.abs(vol/6):null;
 return ok('OBJ',vs.length+' vértices · '+f+' caras · '+irr+' aristas irregulares.'+(cerrada?' Volumen orientado absoluto '+volume+'.':''),{vertices:vs.length,caras:f,aristas:edges.size,irregulares:irr,orientacionCoherente:cerrada,volumen:volume},'El volumen supone una superficie cerrada, orientada y sin autointersecciones. Unidades cúbicas del modelo.')
}
export function analizar(buf){
 try{return {...lectura(buf),bytes:buf.length}}
 catch(e){return {tipo:'Sin confirmar',estado:'abstención',resumen:e instanceof RangeError?'Archivo truncado o medida fuera de rango.':e.message,bytes:buf?.length,pasos:[]}}
}
export function comparar(a,b){
 const antes=analizar(a),despues=analizar(b);
 if(antes.tipo==='Traza de arranque'&&antes.tipo===despues.tipo)return {...compararTrazas(antes,despues),antes,despues};
 if(!(a?.length&&b?.length&&a.length<=maxBytes&&b.length<=maxBytes))throw Error('Tamaño fuera de los límites.');
 let diff=Math.abs(a.length-b.length),first=null;
 const n=Math.min(a.length,b.length);
 for(let i=0;i<n;i++)if(a[i]!==b[i]){diff++;first??=i}
 if(a.length!==b.length)first??=n;
 const {ir,pasos}=sesion();
 const start=first===null||first>=n?0:Math.max(0,first-16);
 const offs=ir(26,[...a.subarray(start,Math.min(n,start+64))],[...b.subarray(start,Math.min(n,start+64))]);
 if(first!=null&&first<n)exigir(start+offs[0]===first);
 const calculo=antes.datos?.calculo&&despues.datos?.calculo?contrastar32(antes.datos.calculo,despues.datos.calculo,ir):undefined;
 return {tipo:'Comparación binaria',calculo,estado:'observada',resumen:calculo?calculo.resumen:diff?diff+' posiciones distintas. Primera diferencia en el byte '+first+' (base cero).':'Los bytes son idénticos.',diferencias:diff,primera:first,antes,despues,pasos,limite:'Comparación por posición, sin realinear inserciones ni deducir equivalencia semántica.'}
}
