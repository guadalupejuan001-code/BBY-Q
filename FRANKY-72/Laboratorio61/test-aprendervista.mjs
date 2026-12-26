import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {codificar61} from '../codigo37/app/mirada61png.mjs'
import {validarVista61,ensenar61,predecir61,explicarVista61,olvidarVista61} from '../codigo37/app/aprenderVista61.mjs'

const digest = b => createHash('sha256').update(b).digest('hex')
const huella = n => digest(String(n))
const r = (forma='círculo',color='azul',lado=26) =>
 ({x:42,y:17,ancho:lado,alto:lado,color,forma,pixeles:351,ubicacion:'arriba',ajuste:0.98})
const figuras = [r(),r('cuadrado'),r('círculo','rojo'),r('cuadrado','rojo')]
const ensenar = (m,i,n,si=true,etiqueta='boya') => ensenar61(m,etiqueta,figuras[i],huella(n),si).memoria
const candidatos = m => predecir61(m,figuras).map(p => p.indice)

test('Los duplicados y los ejemplos del mismo archivo no alcanzan el umbral',()=>{
 const uno = ensenar({},0,1)
 const otro = ensenar61(uno,'BOYA',r(undefined,undefined,77),huella(1).toUpperCase())
 assert.deepEqual(otro.memoria,uno)
 assert.notEqual(otro.memoria.ejemplos[0],uno.ejemplos[0])
 assert.match(otro.resumen,/Ya conté.*otro archivo/)
 const dos = ensenar(uno,2,1)
 assert.deepEqual(candidatos(dos),[])
 assert.match(explicarVista61(dos),/2 ejemplos positivos de 1 archivo/)
 assert.deepEqual(candidatos(ensenar(dos,0,77)),[1,3])
})

test('Si las hipótesis discrepan, solo se propone el caso común y se pide contraste',()=>{
 let m = ensenar(ensenar({},0,1),0,2)
 const sugerencia = explicarVista61(m,'boya')
 assert.match(sugerencia,/3 reglas posibles.*misma forma.*otro color.*el mismo color en otra forma/)
 assert.deepEqual(candidatos(m),[1])
 m = ensenar(m,1,1,false)
 assert.deepEqual(candidatos(m),[1])
 assert.match(explicarVista61(m),/2 reglas posibles.*misma forma de otro color/)
 m = ensenar(m,2,3,false)
 assert.deepEqual(candidatos(m),[1])
 assert.equal(predecir61(m,figuras)[0].alternativas,1)
 assert.match(explicarVista61(m),/Cada rasgo por separado/)
})

test('Descubre por separado color y forma, conserva ambas etiquetas si se superponen',()=>{
 let m = ensenar(ensenar({},0,1),1,2)
 assert.deepEqual(candidatos(m),[1,2])
 m = ensenar(ensenar(m,0,1,true,'sol'),2,2,true,'SOL')
 assert.deepEqual(predecir61(m,figuras).map(e=>[e.indice,e.etiqueta,e.rasgos]),
  [[1,'boya',['color']],[1,'sol',['forma']],[2,'boya',['color']],[3,'sol',['forma']]])
 const antes = JSON.parse(JSON.stringify(m))
 const suspendida = ensenar(m,1,3,false)
 assert.deepEqual(candidatos(suspendida),[1,3])
 assert.match(explicarVista61(suspendida,'Boya'),/a favor y en contra.*Suspendo/)
 assert.deepEqual(m,antes)
 const resto = olvidarVista61(suspendida,'BOYA')
 assert.deepEqual(candidatos(resto),[1,3])
 assert.match(explicarVista61(resto,'boya'),/Todavía no tengo/)
 assert.deepEqual(olvidarVista61(resto,'Sol'),{})
})

test('Una contradicción en el mismo archivo no se borra silenciosamente',()=>{
 const m = ensenar(ensenar(ensenar({},0,1),2,2),2,2,false)
 assert.match(explicarVista61(m),/Suspendo/)
 assert.deepEqual(candidatos(m),[])
 const n = ensenar(ensenar({},0,1),3,2)
 assert.match(explicarVista61(n),/Ninguna regla/)
 assert.deepEqual(candidatos(n),[])
 assert.match(explicarVista61(ensenar({},1,1,false)),/Muéstrame/)
})

test('La memoria contiene únicamente rasgos, etiqueta, polaridad y huella',()=>{
 const region = {...r(),texto:'no se almacena',archivo:'/ruta',url:'https://example.org/'}
 const {memoria:m} = ensenar61({},'  Águila  Azul-2 ',region,huella(2))
 assert.deepEqual(m,{version:1,ejemplos:[{etiqueta:'Águila Azul-2',forma:'círculo',color:'azul',positivo:true,huella:huella(2)}]})
 assert.match(explicarVista61(m,'A\u0301guila azul-2'),/1 ejemplo/)
 assert.ok(validarVista61(JSON.parse(JSON.stringify(m))))
 assert.ok(validarVista61())
 assert.ok(validarVista61({}))
 const e = m.ejemplos[0]
 for (const alterada of [null,[],false,{...m,version:2},{...m,archivo:'no'}, {...m,ejemplos:[e,e]},
   ...[{positivo:0},{huella:'x'},{forma:'irregular'},{color:'miel'},{etiqueta:'!'}, {pixeles:352}, {etiqueta:null}]
   .map(x=>({...m,ejemplos:[{...e,...x}]}))]) {
  assert.throws(()=>validarVista61(alterada),/incompatible/)
 }
})

test('Los rasgos dudosos, etiquetas inválidas y tamaños extremos se rechazan',()=>{
 const m = ensenar(ensenar({},0,1),2,2)
 const malas = [r('irregular'),r('círculo','otro'),r('círculo','rojo',5),{...r(),ancho:NaN},null,{}]
 assert.deepEqual(predecir61(m,[...malas,r()]).map(p=>p.indice),[malas.length+1])
 for (const z of malas) assert.throws(()=>ensenar61({},'faro',z,huella(2)),/región/)
 for (const a of [123,'__proto__','/comando','hola\n','prue\u200bba','a'.repeat(49),'']) {
  assert.throws(()=>ensenar61({},a,r(),huella(2)),/etiqueta/)
 }
 assert.throws(()=>ensenar61({},'faro',r(),'xx'),/huella/)
 assert.throws(()=>ensenar61({},'faro',r(),huella(2),1),/positivo/)
})

test('Los límites de memoria no descartan registros previos',()=>{
 let m = {}
 for (let i=0;i<48;i++) m=ensenar(m,0,i,true,'v'+i)
 assert.throws(()=>ensenar(m,0,9,true,'otra'),/48 etiquetas/)
 for (let i=48;i<256;i++) m=ensenar(m,0,i,true,'v0')
 assert.throws(()=>ensenar(m,0,257,true,'v0'),/256 ejemplos/)
 assert.deepEqual(m,ensenar(m,0,255,true,'v0'))
 assert.ok(validarVista61(m))
})

test('Las 81 asignaciones de una cuadrícula de cuatro ejemplos concuerdan con un oráculo enumerado',()=>{
 const formas=['círculo','cuadrado','elipse'], colores=['azul','rojo','verde']
 const casos=formas.flatMap(f=>colores.map(c=>r(f,c)))
 const leyes=[...formas.map(f=>x=>x.forma===f),...colores.map(c=>x=>x.color===c),
  ...casos.map(e=>x=>x.forma===e.forma && x.color===e.color)]
 for(let n=0;n<81;n++){
  const signos=figuras.map((_,i)=>Math.floor(n/(3**i))%3)
  let m={}
  signos.forEach((s,i)=>{if(s)m=ensenar(m,i,i,s===1)})
  const viables=leyes.filter(f=>figuras.every((z,i)=>!signos[i] || f(z)===(signos[i]===1)))
  const indices=casos.flatMap((z,i)=>viables.length && signos.filter(s=>s===1).length>=2 &&
   viables.every(f=>f(z))?[i+1]:[])
  assert.deepEqual(predecir61(m,casos).map(p=>p.indice),indices,'asignación '+n)
 }
})

// Las pruebas anteriores aíslan la inferencia. Esta recorre el PNG real en
// memoria, desde sus bytes hasta una etiqueta aplicable a un archivo nuevo.
test('Transferencia visual sobre PNG a color, tamaño y posición nuevos',async()=>{
 const {mirar61} = await import('../codigo37/app/mirada61.mjs')
 function escena(ox,oy,lado,rgb,cuadrado=false) {
  const pix = Buffer.alloc(200*160*4,255)
  for (let y=0;y<lado;y++) for (let x=0;x<lado;x++) {
   if (cuadrado || (x+.5-lado/2)**2+(y+.5-lado/2)**2 <= (lado/2)**2) pix.set(rgb,4*((oy+y)*200+ox+x))
  }
  const b=codificar61(200,160,pix)
  const {regiones} = mirar61(b,{ocr:false})
  assert.equal(regiones.length,1)
  assert.equal(regiones[0].forma,cuadrado?'cuadrado':'círculo')
  return {huella:digest(b),regiones}
 }
 const a=escena(8,10,48,[255,0,0]), b=escena(95,75,72,[0,0,255])
 const c=escena(120,18,30,[0,180,0]), d=escena(41,85,52,[0,180,0],true)
 let m = {}
 for (const {regiones,huella} of [a,b]) m=ensenar61(m,'nuba',regiones[0],huella).memoria
 const persistida = JSON.parse(JSON.stringify(m))
 assert.equal(predecir61(persistida,c.regiones)[0].etiqueta,'nuba')
 assert.deepEqual(predecir61(persistida,d.regiones),[])
 assert.deepEqual(predecir61({},c.regiones),[])
 const freno = ensenar61(persistida,'nuba',c.regiones[0],c.huella,false)
 assert.deepEqual(predecir61(freno.memoria,a.regiones),[])
})

test('60 escenas PNG nuevas contrastan 5 etiquetas de forma y 6 de color',async()=>{
 const {mirar61}=await import('../codigo37/app/mirada61.mjs')
 // El generador usa coordenadas geométricas y RGB. Las etiquetas inventadas
 // no le dan al aprendiz pistas sobre el nombre del color o de la figura.
 const rgb=[[246,12,8],[0,12,228],[10,191,32],[0,222,234],[228,230,5],[15,15,15]]
 const forma=['gam','rib','cor','lis','fal'], color=['ust','tim','nov','kim','bim','sar']
 function png(f,c,d) {
  const w=180,h=146,b=Buffer.alloc(w*h*4,255)
  const ancho=[48,63,33,72][d],alto=(f===2||f===4)?Math.floor(ancho*.6):ancho
  const ox=[5,40,133,97][d],oy=[6,30,87,63][d]
  for (let y=0;y<alto;y++) for (let x=0;x<ancho;x++) {
   const u=(x+.5)/ancho,v=(y+.5)/alto
   if ((f===1 || f===2) && (u-.5)**2+(v-.5)**2>.25) continue
   if (f===3 && 2*Math.abs(u-.5)>(d===2?1-v:v)) continue
   b.set(rgb[c],4*((oy+y)*w+ox+x))
  }
  const bytes=codificar61(w,h,b), {regiones}=mirar61(bytes,{ocr:false})
  assert.equal(regiones.length,1)
  return {region:regiones[0],huella:digest(bytes)}
 }
 let m={}
 const vistos=new Set()
 function entrenar(f,c,d,e){
  const a=png(f,c,d)
  vistos.add(a.huella)
  m=ensenar61(m,e,a.region,a.huella).memoria
 }
 forma.forEach((e,f)=>{entrenar(f,0,0,e);entrenar(f,1,1,e)})
 color.forEach((e,c)=>{entrenar(0,c,0,e);entrenar(1,c,1,e)})
 const controles=new Set()
 for (const d of [2,3]) for (const [f,formaEsperada] of forma.entries()) for (const [c,colorEsperado] of color.entries()) {
  const {region,huella}=png(f,c,d)
  assert.ok(!vistos.has(huella))
  controles.add(huella)
  assert.deepEqual(predecir61(m,[region]).map(x=>x.etiqueta),[formaEsperada,colorEsperado])
  assert.deepEqual(predecir61({},[region]),[])
 }
 assert.equal(controles.size,60)
})
