// Reproducir con node --test Laboratorio61/test-mirada.mjs.
// Las escenas se construyen aquí con matrices, sin depender del nombre del archivo.
import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync,execFileSync} from 'node:child_process'
import {readFileSync,existsSync} from 'node:fs'
import {deflateSync} from 'node:zlib'
import {mirar61,comparar61,editarImagen61} from '../codigo37/app/mirada61.mjs'
import {decodificar61,codificar61} from '../codigo37/app/mirada61png.mjs'
import {analizar} from '../codigo37/app/archivo14.mjs'
const local=b=>mirar61(b,{ocr:false})
const lienzo=(w,h,f)=>{
 const p=Buffer.alloc(w*h*4,255)
 for(let j=0;j<h;j++)for(let i=0;i<w;i++) {
  const c=f(i,j)
  if(c)p.set(c,4*(j*w+i))
 }
 return codificar61(w,h,p)
}
const roja=[236,23,42],verde=[40,170,60],azul=[25,78,195],amarilla=[247,213,15],negro=[0,0,0],cian=[0,250,255]
const panel=lienzo(310,180,(x,y)=>x>=10&&x<50&&y>=15&&y<55?azul:Math.hypot(x-234.5,y-110.5)<42?roja:null)
const u32=v=>{const b=Buffer.alloc(4);b.writeUInt32BE(v);return b}
function bloque(n,b){
 const p=Buffer.concat([Buffer.from(n),Buffer.from(b)])
 let c=0xffffffff
 for(const x of p){
  c^=x
  for(let i=0;i<8;i++)c=c&1?(c>>>1)^0xedb88320:c>>>1
 }
 return Buffer.concat([u32(b.length),p,u32(~c>>>0)])
}
function muestra(w,h,d,t,raw,extra=[],inter=0){
 const cab=Buffer.concat([u32(w),u32(h),Buffer.from([d,t,0,0,inter])])
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),bloque('IHDR',cab),...extra,
  bloque('IDAT',deflateSync(Buffer.from(raw))),bloque('IEND',[])])
}
test('El lector histórico valida el PNG y se interpretan después los píxeles',()=>{
 const meta=analizar(panel),v=local(panel)
 assert.equal(meta.tipo,'PNG')
 assert.match(meta.limite,/Sin decodificar/)
 assert.equal(v.ancho,310)
 assert.equal(v.alto,180)
 assert.equal(v.fondo,'blanco')
 assert.equal(v.colores.reduce((a,b)=>a+b.pixeles,0),310*180)
 assert.deepEqual(v.regiones.map(r=>[r.forma,r.color,r.x,r.y,r.ancho,r.alto]),
  [['círculo','rojo',193,69,84,84],['cuadrado','azul',10,15,40,40]])
 assert.match(v.relaciones[0],/derecha.*debajo/)
 assert.deepEqual(v.palabras,[])
 assert.equal(v.ocr,'desactivado')
})
test('120 imágenes generadas con tamaños, posiciones y colores distintos',()=>{
 const variantes=[[roja,'rojo'],[verde,'verde'],[azul,'azul'],[amarilla,'amarillo'],[negro,'negro'],[cian,'cian']]
 let n=0
 for(const [color,esperado] of variantes)for(const r of [9,15,21,26])for(const forma of ['cuadrado','círculo','elipse','rectángulo','triángulo']){
  const a=forma==='elipse'||forma==='rectángulo'?2*r:r,b=r,left=(n%19)+1,top=(n%27)+1
  const img=lienzo(152,90,(x,y)=>{
   const u=(x-left+.5-a)/a,v=(y-top+.5-b)/b
   if(Math.abs(u)>1||Math.abs(v)>1)return null
   if((forma==='círculo'||forma==='elipse')&&u*u+v*v>1)return null
   if(forma==='triángulo'&&2*Math.abs(u)>1+v)return null
   return color
  })
  const datos=local(img)
  assert.equal(datos.regiones.length,1)
  const z=datos.regiones[0]
  assert.equal(z.forma,forma)
  assert.equal(z.color,esperado)
  assert.ok(z.ajuste>.8)
  assert.ok(Math.abs(z.x-left)<=1&&Math.abs(z.y-top)<=1)
  n++
 }
 assert.equal(n,120)
})
test('Las hipótesis de oclusión se distinguen de los píxeles medidos',()=>{
 for(const vertical of [false,true])for(const eliptica of [false,true]){
  const b=lienzo(240,240,(x,y)=>{
   if(!vertical)[x,y]=[y,x]
   if(x>=101&&x<139&&y>=15&&y<225)return roja
   return ((x-119.5)/80)**2+((y-119.5)/(eliptica?52:80))**2<1?verde:null
  })
  const v=local(b)
  assert.equal(v.regiones.filter(r=>r.forma==='irregular').length,2)
  assert.equal(v.hipotesis.length,1)
  assert.equal(v.hipotesis[0].forma,eliptica?'elipse':'círculo')
  assert.equal(v.hipotesis[0].color,'verde')
  assert.equal(v.regiones.some(r=>r.forma===v.hipotesis[0].forma),false)
  assert.match(v.resumen,/independientes/)
 }
 const no=lienzo(240,240,(x,y)=>x>=105&&x<135&&y>=10&&y<230?verde:
  Math.abs(x-120)+Math.abs(y-120)<92?azul:null)
 assert.deepEqual(local(no).hipotesis,[])
})
test('No se infieren figuras de fondos uniformes ni del RGB invisible',()=>{
 const b=lienzo(90,90,(x,y)=>x<70&&y>20?[250,55,12,0]:null)
 const v=local(b)
 assert.equal(v.conAlfa,true)
 assert.deepEqual(v.regiones,[])
 assert.deepEqual(v.colores,[{color:'blanco',pixeles:8100,porcentaje:100}])
 assert.equal(local(lienzo(40,40,()=>verde)).fondo,'verde')
})
test('Comparación exacta RGBA8, una diferencia mínima y tamaños incompatibles',()=>{
 const p=decodificar61(panel),q=Buffer.from(p.pix)
 q[4*(6*p.ancho+30)+2]--
 const b=codificar61(p.ancho,p.alto,q)
 assert.equal(comparar61(panel,panel).iguales,true)
 let c=comparar61(panel,b)
 assert.equal(c.cambiados,1)
 assert.ok(c.porcentaje>0)
 assert.deepEqual(c.caja,{x:30,y:6,ancho:1,alto:1})
 c=comparar61(panel,codificar61(1,1,Buffer.alloc(4)))
 assert.equal(c.iguales,false)
 assert.equal(c.caja,null)
 assert.equal(c.cambiados,null)
})
test('Gris y recorte conservan el original, el alfa y los píxeles seleccionados',()=>{
 const p=Buffer.from([0,1,2,3,255,0,0,255,21,91,33,255,118,22,47,127]),b=codificar61(2,2,p)
 const copia=Buffer.from(b)
 const gris=decodificar61(editarImagen61(b,{modo:'gris'})).pix
 assert.deepEqual([...gris.slice(4,8)],[76,76,76,255])
 assert.equal(gris[15],127)
 const rec={modo:'recorte',ancho:1,alto:2,x:1,y:0}
 assert.deepEqual(decodificar61(editarImagen61(b,rec)).pix,Buffer.concat([p.slice(4,8),p.slice(-4)]))
 for(const mal of [{x:-1},{y:1},{x:.7},{ancho:0},{alto:Infinity},{modo:'copiar'}])
  assert.throws(()=>editarImagen61(b,{...rec,...mal}))
 assert.deepEqual(b,copia)
})
test('Muestras de uno, dos y cuatro bits, paleta, alfa y transparencia',()=>{
 for(const d of [1,2,4]){
  const gris=decodificar61(muestra(2,1,d,0,[0,((1<<d)-1)<<(8-2*d)],[bloque('tRNS',[0,0])]))
  assert.deepEqual([...gris.pix],[0,0,0,0,255,255,255,255])
  const pal=decodificar61(muestra(2,1,d,3,[0,1<<(8-2*d)],[bloque('PLTE',[...roja,...verde]),bloque('tRNS',[60])]))
  assert.deepEqual([...pal.pix],[...roja,60,...verde,255])
 }
 const gris16=decodificar61(muestra(1,1,16,4,[0,128,128,0,0]))
 assert.deepEqual([...gris16.pix],[128,128,128,0])
 const rgb=decodificar61(muestra(1,1,8,2,[0,...roja],[bloque('tRNS',roja.flatMap(x=>[0,x]))]))
 assert.deepEqual([...rgb.pix],[...roja,0])
})
test('Filtros PNG de izquierda, arriba, media y Paeth',()=>{
 const b=muestra(3,5,8,0,[0,10,20,30,1,10,10,10,2,0,0,0,3,5,5,5,4,0,0,0])
 const p=decodificar61(b).pix
 assert.deepEqual([...p].filter((_,i)=>i%4===0),Array(5).fill([10,20,30]).flat())
})
test('Adam7 reconstruye filas y columnas aun cuando se omiten pasadas vacías',()=>{
 const p=decodificar61(muestra(3,3,8,0,[0,1,0,3,0,7,9,0,2,0,8,0,4,5,6],[],1)).pix
 assert.deepEqual([...p].filter((_,i)=>i%4===0),[1,2,3,4,5,6,7,8,9])
})
test('Se rechazan CRC incorrecto, píxeles excesivos, corrupción y animación',()=>{
 const alterado=Buffer.from(panel)
 alterado[17]^=1
 assert.throws(()=>local(alterado),/CRC/)
 assert.throws(()=>local(muestra(2049,2048,8,0,[0])),/píxeles/)
 assert.throws(()=>local(muestra(8193,1,8,0,[0])),/píxeles/)
 assert.throws(()=>local(Buffer.from([255,216,255,192,0,8,8,255,255,0,1,0])),/píxeles/)
 assert.throws(()=>local(Buffer.from('5249464612000000574542505650384c050000002fffffffff00','hex')),/píxeles/)
 assert.throws(()=>local(Buffer.from('524946460c00000057454250414e494d00000000','hex')),/estático/)
 for(const mal of [muestra(1,1,8,0,[0]),muestra(1,1,8,0,Buffer.alloc(50000)),muestra(1,1,8,0,[5,50]),
  muestra(1,1,8,3,[0,2],[bloque('PLTE',[1,2,3])]),muestra(1,1,8,0,[0,0],[bloque('acTL',[0,0,0,2,0,0,0,0])]),
  muestra(1,1,4,6,[0,0]),muestra(1,1,8,6,[0,0,0,0,0],[bloque('NUEV',[])]),
  Buffer.from('<svg></svg>'),panel.slice(0,-1),Buffer.alloc(0)])assert.throws(()=>local(mal))
})
test('Sin comandos externos quedan disponibles la geometría y la edición PNG',()=>{
 const old=process.env.PATH
 try{
  process.env.PATH='/franky-prueba-sin-binarios'
  const v=mirar61(panel)
  assert.equal(v.regiones.length,2)
  assert.match(v.ocr,/no instalado/)
  assert.deepEqual(v.palabras,[])
  assert.ok(editarImagen61(panel,{modo:'gris'}).length)
  assert.throws(()=>mirar61(Buffer.from([255,216,255,192,0,8,8,0,1,0,1,0])),/ImageMagick/)
 }finally{process.env.PATH=old}
})
const magick=['magick','convert'].find(x=>spawnSync(x,['-version']).status===0)
test('JPEG, WebP y PNG entrelazado producidos por un codificador independiente',{skip:!magick},()=>{
 for(const fmt of ['jpeg','webp','png']){
  const b=execFileSync(magick,['PNG:-',...fmt==='png'?['-interlace','PNG']:[],fmt+':-'],{input:panel})
  const v=local(b)
  assert.equal(v.formato,fmt.toUpperCase())
  assert.ok(v.regiones.some(r=>r.forma==='círculo'&&r.color==='rojo'))
  assert.ok(v.regiones.some(r=>r.forma==='cuadrado'&&r.color==='azul'))
  if(fmt==='png')assert.ok(comparar61(panel,b).iguales)
 }
})
const capturas=['panel','cambio'].map(x=>new URL('./escenas/'+x+'.png',import.meta.url))
const idiomas=spawnSync('tesseract',['--list-langs']).stdout?.toString().split(/\s+/)||[]
test('Lectura y comparación de dos capturas sin usar el HTML',{skip:!capturas.every(existsSync)||!idiomas.includes('eng')},()=>{
 const [a,b]=capturas.map(r=>readFileSync(r))
 const v=mirar61(a)
 assert.match(v.texto,/Masa\s+36\s*g/i)
 assert.match(v.texto,/Volumen\s+9\s*mL/i)
 const m=v.palabras.find(p=>p.texto==='Masa')
 assert.ok(m.confianza>=55&&m.x>=0&&m.y>=0)
 const d=comparar61(a,b,{ocr:true})
 assert.ok(d.cambiados>0)
 assert.ok(d.cambiosTexto.some(r=>r.antes.includes('36')&&r.despues.includes('45')))
})
