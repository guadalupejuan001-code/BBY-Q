// Visión geométrica local. La geometría se estima por componentes conexos.
// Palabras, formas y usos sugeridos por el usuario son evidencias distintas.
import {spawnSync} from 'node:child_process'
import {decodificar61,codificar61} from './mirada61png.mjs'

const nombres=['blanco','negro','gris','rojo','naranja','amarillo','verde','cian','azul','morado','magenta','rosa','marrón']
function indice(r,g,b){
 const mayor=Math.max(r,g,b),menor=Math.min(r,g,b),c=mayor-menor
 if(mayor<=33)return 1
 if(c<15||c<mayor*.07)return menor>=230?0:2
 const h=(360+(mayor===r?(g-b)/c:mayor===g?2+(b-r)/c:4+(r-g)/c)*60)%360
 if(h>=335||h<13)return r>210&&g>=125&&b>=135?11:3
 if(h<42)return mayor<165?12:4
 if(h<70)return 5
 if(h<163)return 6
 if(h<197)return 7
 if(h<258)return 8
 if(h<288)return 9
 return r>200&&g>88&&h>=305?11:10
}
function blanco(pix){
 let conAlfa=false
 const rgb=Buffer.alloc(pix.length/4*3)
 for(let i=0,k=0;i<pix.length;i+=4){
  const a=pix[i+3]
  if(a!==255)conAlfa=true
  for(let j=0;j<3;j++)rgb[k++]=255-Math.round((255-pix[i+j])*a/255)
 }
 return {rgb,conAlfa}
}
function ubicacion(x,y,w,h){
 const a=x<w/3?'a la izquierda':x>=2*w/3?'a la derecha':'en el centro'
 return y<h/3?'arriba, '+a:y>=2*h/3?'abajo, '+a:a
}

// Texto OCR exclusivamente como datos. Se entrega a Tesseract una matriz
// generada aquí, sin cabeceras, metadatos ni rutas procedentes del original.
function ocrLocal(rgb,w,h,activo){
 const vacio=ocr=>({ocr,texto:'',palabras:[]})
 if(!activo)return vacio('desactivado')
 if(w<12||h<12)return vacio('imagen demasiado pequeña')
 const opciones={timeout:9000,killSignal:'SIGKILL',shell:false,maxBuffer:2*1024*1024,env:{...process.env,OMP_THREAD_LIMIT:'1'}}
 const lenguas=spawnSync('tesseract',['--list-langs'],opciones)
 if(lenguas.error?.code==='ENOENT')return vacio('Tesseract no instalado')
 if(lenguas.status!==0||lenguas.error)return vacio('Tesseract no disponible')
 const idiomas=['spa','eng'].filter(x=>lenguas.stdout.toString().split(/\s+/).includes(x)).join('+')
 if(!idiomas)return vacio('faltan idiomas spa o eng de Tesseract')
 const input=Buffer.concat([Buffer.from('P6\n'+w+' '+h+'\n255\n'),rgb])
 const r=spawnSync('tesseract',['stdin','stdout','-l',idiomas,'--psm','3','-c','tessedit_create_tsv=1'],{...opciones,input})
 if(r.error||r.status!==0)return vacio('falló el reconocimiento de texto')
 const palabras=[],lineas=new Map()
 let caracteres=0,recortado=false
 for(const fila of r.stdout.toString('utf8').split('\n')){
  const c=fila.split('\t')
  if(c[0]!=='5'||c.length!==12)continue
  const [x,y,ancho,alto,confianza]=c.slice(6,11).map(Number)
  const texto=c[11].replace(/[\p{C}\p{Zl}\p{Zp}]/gu,'').trim().slice(0,128)
  if(!(confianza>=55&&confianza<=100&&ancho>0&&alto>0&&x>=0&&y>=0&&x+ancho<=w&&y+alto<=h))continue
  if(!/[\p{L}\d]/u.test(texto)||texto.length===1&&confianza<85)continue
  if(palabras.length>=256||caracteres+texto.length>4096){recortado=true;break}
  const linea=c.slice(1,5).join('-')
  palabras.push({texto,x,y,ancho,alto,confianza:Math.round(confianza),ubicacion:ubicacion(x+ancho/2,y+alto/2,w,h)})
  lineas.set(linea,((lineas.get(linea)||'')+' '+texto).trim())
  caracteres+=texto.length+1
 }
 const ocr='Tesseract '+idiomas+(recortado?' (lectura parcial)':palabras.length?'':' (sin palabras fiables)')
 return {ocr,texto:[...lineas.values()].join('\n'),palabras}
}

// Entre píxeles del mismo color aproximado, medimos la intersección
// sobre la unión con máscaras básicas inscritas en la caja. El ajuste
// es geométrico y no estima la probabilidad de identificar un objeto.
function forma(cola,n,x,y,w,h,W){
 const area=w*h,cobertura=n/area
 const duda={forma:'irregular',ajuste:0}
 if(Math.min(w,h)<4||cobertura<.38)return duda
 const regular=Math.abs(w-h)<=Math.max(w,h)*.07
 const rect=regular?'cuadrado':'rectángulo'
 if(cobertura>.96)return {forma:rect,ajuste:cobertura}
 if(Math.min(w,h)<6)return duda
 let circulo=0,esquinas=0,tri=[0,0,0,0]
 for(let i=0;i<n;i++){
  const p=cola[i],u=2*(p%W-x+.5)/w-1,v=2*(Math.floor(p/W)-y+.5)/h-1
  if(u*u+v*v<=1)circulo++
  if(Math.abs(u)>.65&&Math.abs(v)>.65)esquinas++
  if(2*Math.abs(u)<=1+v)tri[0]++
  if(2*Math.abs(u)<=1-v)tri[1]++
  if(2*Math.abs(v)<=1+u)tri[2]++
  if(2*Math.abs(v)<=1-u)tri[3]++
 }
 if(cobertura>.8&&esquinas>area*.055)return {forma:rect,ajuste:cobertura}
 // Aproximación continua del área de máscara, acotada en figuras diminutas.
 const inter=(p,f)=>Math.min(1,p/(n+Math.max(p,area*f)-p))
 const elipse=inter(circulo,Math.PI/4),pico=inter(Math.max(...tri),.5)
 if(elipse>.87&&cobertura<.89&&esquinas<area*.044)return {forma:regular?'círculo':'elipse',ajuste:elipse}
 if(pico>.84&&cobertura<.64)return {forma:'triángulo',ajuste:pico}
 return duda
}

function segmentar(rgb,w,h,palabras){
 const N=w*h,mapa=new Uint8Array(N),cola=new Uint32Array(N)
 const totales=new Uint32Array(nombres.length),borde=new Uint32Array(nombres.length)
 for(let p=0,k=0;p<N;p++,k+=3){
  const color=indice(rgb[k],rgb[k+1],rgb[k+2])
  mapa[p]=color;totales[color]++
  if(p<w||p>=N-w||p%w===0||p%w===w-1)borde[color]++
 }
 const base=borde.indexOf(Math.max(...borde)),fondo=nombres[base]
 const colores=nombres.map((color,i)=>({color,pixeles:totales[i],porcentaje:+(100*totales[i]/N).toFixed(2)}))
  .filter(r=>r.pixeles).sort((a,b)=>b.pixeles-a.pixeles)
 const regiones=[],umbral=Math.max(12,Math.ceil(N/12000))
 let candidatos=0
 for(let i=0;i<N;i++){
  const clase=mapa[i]
  if(clase===255)continue
  let x1=i%w,x2=x1,y1=Math.floor(i/w),y2=y1,n=1
  cola[0]=i;mapa[i]=255
  for(let k=0;k<n;k++){
   const p=cola[k],x=p%w,y=Math.floor(p/w)
   if(x<x1)x1=x
   if(x>x2)x2=x
   if(y>y2)y2=y
   if(x&&mapa[p-1]===clase){mapa[p-1]=255;cola[n++]=p-1}
   if(x<w-1&&mapa[p+1]===clase){mapa[p+1]=255;cola[n++]=p+1}
   if(y&&mapa[p-w]===clase){mapa[p-w]=255;cola[n++]=p-w}
   if(y<h-1&&mapa[p+w]===clase){mapa[p+w]=255;cola[n++]=p+w}
  }
  if(n<umbral||clase===base&&(x1===0||x2===w-1||y1===0||y2===h-1))continue
  const ancho=x2-x1+1,alto=y2-y1+1
  if(Math.min(ancho,alto)<3)continue
  // No contar como figuras las letras aisladas dentro de una palabra.
  if(palabras.some(t=>x1>=t.x-2&&y1>=t.y-2&&x2<=t.x+t.ancho+1&&y2<=t.y+t.alto+1))continue
  const ajuste=forma(cola,n,x1,y1,ancho,alto,w)
  const centro={x:Math.floor((x1+x2)/2),y:Math.floor((y1+y2)/2)}
  const caja={x:x1,y:y1,ancho,alto,centro,pixeles:n,color:nombres[clase],forma:ajuste.forma,
   ajuste:+ajuste.ajuste.toFixed(3),ubicacion:ubicacion(centro.x,centro.y,w,h)}
  candidatos++
  regiones.push(caja)
  if(regiones.length>32){regiones.sort((a,b)=>b.pixeles-a.pixeles);regiones.length=32}
 }
 regiones.sort((a,b)=>b.pixeles-a.pixeles)
 for(let i=0;i<regiones.length;i++)regiones[i].id=i+1
 for(const t of palabras){
  const x=t.x+t.ancho/2,y=t.y+t.alto/2
  const r=regiones.filter(a=>x>=a.x&&x<a.x+a.ancho&&y>=a.y&&y<a.y+a.alto&&['rectángulo','cuadrado'].includes(a.forma)).at(-1)
  if(r)t.region=r.id
 }
 return {regiones,fondo,colores,candidatos}
}
function nombre(r){
 return (r.forma==='irregular'?'una zona irregular':r.forma==='elipse'?'una elipse':'un '+r.forma)+' de color '+r.color+' (#'+r.id+')'
}
function relacion(a,b){
 const r=[]
 if(a.x+a.ancho<=b.x)r.push('a la izquierda')
 if(b.x+b.ancho<=a.x)r.push('a la derecha')
 if(a.y+a.alto<=b.y)r.push('por encima')
 if(b.y+b.alto<=a.y)r.push('por debajo')
 if(!r.length)return null
 return 'La zona #'+a.id+' ('+a.color+') está '+r.join(' y ')+' de la #'+b.id+' ('+b.color+').'
}
// Completar un contorno es una conjetura. Se compara lo que quedaría
// visible de una elipse con los dos fragmentos. Los píxeles tapados se
// excluyen del ajuste y la hipótesis no se añade a la lista de regiones.
function continuidad(regiones,rgb,W){
 const grupo=regiones.slice(0,16),partes=grupo.filter(r=>r.forma==='irregular'&&Math.min(r.ancho,r.alto)>=7)
 const barras=grupo.filter(r=>r.forma==='rectángulo'&&r.ajuste>.9)
 const hipotesis=[]
 let intentos=0
 for(let i=0;i<partes.length;i++)for(const b of partes.slice(i+1)){
  const a=partes[i]
  if(a.color!==b.color)continue
  const x=Math.min(a.x,b.x),y=Math.min(a.y,b.y)
  const w=Math.max(a.x+a.ancho,b.x+b.ancho)-x,h=Math.max(a.y+a.alto,b.y+b.alto)-y
  for(const c of barras){
   if(a.color===c.color)continue
   const vertical=c.y<=y&&c.y+c.alto>=y+h&&c.ancho<=w*.58&&
    Math.abs(Math.min(a.x+a.ancho,b.x+b.ancho)-c.x)<=2&&Math.abs(Math.max(a.x,b.x)-c.x-c.ancho)<=2
   const horizontal=c.x<=x&&c.x+c.ancho>=x+w&&c.alto<=h*.58&&
    Math.abs(Math.min(a.y+a.alto,b.y+b.alto)-c.y)<=2&&Math.abs(Math.max(a.y,b.y)-c.y-c.alto)<=2
   if(!(vertical||horizontal))continue
   if(++intentos>24)return hipotesis
   let union=0,coinciden=0
   const dx=Math.ceil(w/112),dy=Math.ceil(h/112)
   for(let j=0;j<h;j+=dy)for(let k=0;k<w;k+=dx){
    const X=x+k,Y=y+j
    if(X>=c.x&&X<c.x+c.ancho&&Y>=c.y&&Y<c.y+c.alto)continue
    const p=3*(Y*W+X)
    const visto=nombres[indice(rgb[p],rgb[p+1],rgb[p+2])]===a.color
    const predicho=((2*k+1)/w-1)**2+((2*j+1)/h-1)**2<=1
    if(visto||predicho)union++
    if(visto&&predicho)coinciden++
   }
   const ajuste=coinciden/union
   if(!(ajuste>.93))continue
   const forma=Math.abs(w-h)<=Math.max(w,h)*.07?'círculo':'elipse'
   const texto='Las zonas #'+a.id+' y #'+b.id+' encajarían en '+(forma==='círculo'?'un círculo':'una elipse')+
    ' de color '+a.color+' si la zona #'+c.id+' ocultara una parte de la figura. También podrían ser dos partes independientes.'
   hipotesis.push({forma,color:a.color,fragmentos:[a.id,b.id],barra:c.id,ajuste:+ajuste.toFixed(3),texto})
   if(hipotesis.length===3)return hipotesis
  }
 }
 return hipotesis
}

export function mirar61(buffer,{ocr=true}={}){
 const {ancho,alto,pix,formato}=decodificar61(buffer)
 const {rgb,conAlfa}=blanco(pix)
 const lectura=ocrLocal(rgb,ancho,alto,ocr)
 const datos=segmentar(rgb,ancho,alto,lectura.palabras)
 const {fondo,regiones,candidatos}=datos
 const relaciones=[],hipotesis=continuidad(regiones,rgb,ancho)
 for(let i=0;i<Math.min(5,regiones.length);i++){
  for(const b of regiones.slice(i+1,5)){
   const r=relacion(regiones[i],b)
   if(r)relaciones.push(r)
  }
 }
 let resumen=formato+' de '+ancho+' × '+alto+' píxeles. '+(conAlfa?'Compuse la transparencia sobre blanco. ':'')+'En el borde predomina el '+fondo+'. '
 if(!regiones.length)resumen+='No distinguí zonas separadas de tamaño suficiente.'
 else{
  resumen+='Separé '+candidatos+(candidatos===1?' zona. ':' zonas. ')
  const principales=regiones.slice(0,3).map(r=>nombre(r)+' '+r.ubicacion)
  resumen+='Por su contorno, parece haber '+principales.join(' y ')+'.'
  if(hipotesis.length)resumen+=' '+hipotesis[0].texto
  else if(relaciones.length)resumen+=' '+relaciones[0]
 }
 if(lectura.palabras.length)resumen+=' El OCR sugiere '+lectura.palabras.length+(lectura.palabras.length===1?' palabra.':' palabras.')
 else if(ocr)resumen+=' OCR · '+lectura.ocr+'.'
 return {ancho,alto,formato,resumen,conAlfa,...datos,...lectura,relaciones,hipotesis}
}

// Una sustitución de texto requiere dos cajas coincidentes y cambios reales
// de color dentro de su intersección. No se inventa la palabra que falte.
function contrasteOCR(A,B,w,h){
 const cambios=[]
 const a=ocrLocal(blanco(A).rgb,w,h,true)
 if(!a.palabras.length)return cambios
 const b=ocrLocal(blanco(B).rgb,w,h,true)
 const tomadas=new Set()
 for(const p of a.palabras){
  if(p.confianza<75)continue
  for(const q of b.palabras){
   if(tomadas.has(q)||q.confianza<75||q.texto===p.texto)continue
   const x=Math.max(p.x,q.x),y=Math.max(p.y,q.y)
   const finX=Math.min(p.x+p.ancho,q.x+q.ancho),finY=Math.min(p.y+p.alto,q.y+q.alto)
   if(x>=finX||y>=finY||(finX-x)*(finY-y)<.6*Math.max(p.ancho*p.alto,q.ancho*q.alto))continue
   let delta=0
   exterior:for(let j=y;j<finY;j++)for(let i=x;i<finX;i++){
    const k=4*(j*w+i)
    if(A.readUInt32LE(k)!==B.readUInt32LE(k)&&++delta>=4)break exterior
   }
   if(delta<4)continue
   cambios.push({antes:p.texto,despues:q.texto,x,y,confianza:Math.min(p.confianza,q.confianza)})
   tomadas.add(q)
   if(cambios.length===12)return cambios
   break
  }
 }
 return cambios
}

export function comparar61(antes,despues,{ocr=false}={}){
 const a=decodificar61(antes),b=decodificar61(despues)
 const {ancho:w,alto:h}=a
 if(w!==b.ancho||h!==b.alto)return {iguales:false,cambiados:null,porcentaje:null,caja:null,cambiosTexto:[],
  resumen:'Las dimensiones cambiaron de '+w+' × '+h+' a '+b.ancho+' × '+b.alto+'. No alineé los píxeles.'}
 let x1=w,x2=-1,y1=h,y2=-1,cambiados=0
 const A=a.pix,B=b.pix
 for(let i=0,p=0;i<A.length;i+=4,p++){
  if(A[i]===B[i]&&A[i+1]===B[i+1]&&A[i+2]===B[i+2]&&A[i+3]===B[i+3])continue
  const x=p%w,y=Math.floor(p/w)
  if(x<x1)x1=x
  if(x>x2)x2=x
  if(y<y1)y1=y
  y2=y;cambiados++
 }
 const caja=cambiados?{x:x1,y:y1,ancho:x2-x1+1,alto:y2-y1+1}:null
 const porcentaje=+(100*cambiados/(w*h)).toFixed(6)
 let resumen=!cambiados?'Coinciden los '+w*h+' píxeles RGBA a 8 bits por canal.':
  (cambiados===1?'Cambió 1 píxel':'Cambiaron '+cambiados+' píxeles')+' RGBA a 8 bits por canal ('+porcentaje+' %). Los cambios caben en '+caja.ancho+' × '+caja.alto+' desde ('+x1+', '+y1+').'
 const cambiosTexto=cambiados&&ocr?contrasteOCR(A,B,w,h):[]
 if(cambiosTexto.length)resumen+=' Según el OCR, donde antes leí «'+cambiosTexto[0].antes+'» ahora parece decir «'+cambiosTexto[0].despues+'».'
 return {iguales:!cambiados,cambiados,porcentaje,caja,resumen,cambiosTexto}
}

export function editarImagen61(buffer,op){
 const {ancho:w,alto:h,pix}=decodificar61(buffer)
 if(op?.modo==='gris'){
  for(let i=0;i<pix.length;i+=4){
   const tono=Math.round(.299*pix[i]+.587*pix[i+1]+.114*pix[i+2])
   pix[i]=pix[i+1]=pix[i+2]=tono
  }
  return codificar61(w,h,pix)
 }
 if(op?.modo!=='recorte')throw Error('Elige gris o recorte.')
 const {x,y,ancho,alto}=op
 if(![x,y,ancho,alto].every(Number.isSafeInteger)||x<0||y<0||ancho<1||alto<1||x+ancho>w||y+alto>h)
  throw Error('El recorte debe tener medidas enteras y quedar dentro de la imagen de '+w+' × '+h+'.')
 const nuevo=Buffer.alloc(ancho*alto*4)
 for(let j=0;j<alto;j++){
  const inicio=((j+y)*w+x)*4
  pix.copy(nuevo,j*ancho*4,inicio,inicio+ancho*4)
 }
 return codificar61(ancho,alto,nuevo)
}
