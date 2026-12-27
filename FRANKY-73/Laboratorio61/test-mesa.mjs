import {test} from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {createHash} from 'node:crypto'
import {mesa61} from '../codigo37/app/mesa61.mjs'

function caso(nombre,ejecutar){
 test(nombre,()=>{
  const casa=fs.mkdtempSync(join(tmpdir(),'mesa61-')),anterior=process.env.HOME
  try{
   process.env.HOME=casa
   const carpeta=join(casa,'REVERSE','trabajos'),descargas=join(casa,'Downloads')
   fs.mkdirSync(descargas,{mode:0o700})
   ejecutar({m:mesa61(carpeta),casa,carpeta,descargas})
  }finally{
   if(anterior===undefined)delete process.env.HOME
   else process.env.HOME=anterior
   fs.rmSync(casa,{force:true,recursive:true})
  }
 })
}
const bytes=s=>Buffer.from(s)
const hash=b=>createHash('sha256').update(b).digest('hex')
caso('Crea una carpeta privada, conserva bytes UTF-8 y emite un recibo verificable',({m,carpeta})=>{
 assert.deepEqual(m.listar(),[])
 const nombre='Mi café y té 🫖.txt',b=bytes('\ufeffHola, X.\r\n')
 assert.deepEqual(m.guardar(nombre,b),{nombre,bytes:b.length,sha256:hash(b)})
 assert.equal(fs.statSync(carpeta).mode&0o777,0o700)
 assert.equal(fs.statSync(join(carpeta,nombre)).mode&0o777,0o600)
 assert.deepEqual(mesa61(carpeta).leer(nombre),b)
 assert.deepEqual(m.listar(),[nombre])
})
caso('Reemplaza literalmente sin expandir secuencias especiales ni cambiar BOM o CRLF',({m})=>{
 const b=bytes('\ufeffHola, X.\r\n')
 m.guardar('1.md',b)
 const resultado=m.editar('1.md','X','$&$1 🌿','2.md')
 assert.equal(resultado.sha256,hash(bytes('\ufeffHola, $&$1 🌿.\r\n')))
 assert.deepEqual(m.leer('1.md'),b)
 assert.equal(m.leer('2.md').toString(),'\ufeffHola, $&$1 🌿.\r\n')
 m.editar('2.md',' 🌿','','3.md')
 assert.throws(()=>m.editar('2.md','\ud83c','\udf3f','4.md'))
 assert.equal(m.leer('3.md').toString(),'\ufeffHola, $&$1.\r\n')
})
caso('Rechaza cambios ambiguos incluso solapados, inexistentes, nulos o idénticos',({m})=>{
 m.guardar('a.txt',bytes('aaaaaFin'))
 for(const [a,b] of [['aaaa','una'],['a','2'],['A','a'],['','añadir'],['Fin','Fin'],['Fin',null],['Fin','\udc00']]){
  assert.throws(()=>m.editar('a.txt',a,b,'b.txt'))
 }
 assert.deepEqual(m.listar(),['a.txt'])
})
caso('Ninguna vía puede sobrescribir un archivo anterior',({m,descargas,carpeta})=>{
 m.guardar('a.txt',bytes('a'))
 fs.writeFileSync(join(descargas,'a.txt'),'b')
 assert.throws(()=>m.guardar('a.txt',bytes('c')),/ya existe/)
 assert.throws(()=>m.editar('a.txt','a','c','a.txt'),/ya existe/)
 assert.throws(()=>m.importar('~/Downloads/a.txt'),/ya existe/)
 assert.deepEqual(fs.readdirSync(carpeta),['a.txt'])
 assert.equal(m.leer('a.txt').toString(),'a')
})
caso('Excluye rutas, archivos ocultos, caracteres de control y extensiones ejecutables',({m,casa})=>{
 for(const n of ['../a.txt','x/../a.txt',join(casa,'a.txt'),'a\\b.txt','nu\0lo.txt','\x1b[31m.txt','x\n.txt','x\u202e.txt','a.sh','.privado.txt','-x.txt','x:e.txt','a'.repeat(242)+'.txt']){
  assert.throws(()=>m.guardar(n,bytes('x')))
  assert.throws(()=>m.leer(n))
 }
 assert.deepEqual(m.listar(),[])
 assert.equal(fs.existsSync(join(casa,'a.txt')),false)
})
caso('Los tipos guardados coinciden con su cabecera y el HTML es solo de entrada',({m,descargas})=>{
 for(const n of ['a.jpg','a.jpeg','a.webp','a.png','a.html','a.htm'])assert.throws(()=>m.guardar(n,bytes('x')))
 const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=','base64')
 m.guardar('uno.PNG',png)
 assert.deepEqual(m.leer('uno.PNG'),png)
 assert.throws(()=>m.editar('uno.PNG','a','b','uno.txt'))
 const fuente='<h1>Nombre</h1><script>throw Error()</script>'
 fs.writeFileSync(join(descargas,'local.htm'),fuente)
 m.importar('~/Downloads/local.htm')
 assert.equal(m.leer('local.htm').toString(),fuente)
 assert.throws(()=>m.editar('local.htm','Nombre','X','dos.htm'))
 m.editar('local.htm','Nombre','X','dos.txt')
 assert.ok(m.leer('dos.txt').toString().includes('<h1>X</h1>'))
})
caso('Rechaza UTF-8 inválido, controles y JSON roto sin publicar copias',({m})=>{
 for(const b of [Buffer.from([0xff]),bytes('\x00'),bytes('\x1b[2J'),bytes('\u009b'),bytes('a\u202eb'),bytes('texto\rpisado')])assert.throws(()=>m.guardar('b.txt',b))
 m.guardar('ejemplo.json',bytes('{"X":1}'))
 assert.throws(()=>m.editar('ejemplo.json','1','no','b.json'),/JSON/)
 assert.deepEqual(m.listar(),['ejemplo.json'])
})
caso('Respeta el límite de 6 MiB en lectura, guardado, edición e importación',({m,descargas})=>{
 const max=6*1024*1024
 const b=Buffer.alloc(max,65);b[0]=66
 assert.equal(m.guardar('grande.txt',b).bytes,max)
 assert.deepEqual(m.leer('grande.txt'),b)
 assert.throws(()=>m.guardar('b.txt',Buffer.alloc(max+1,65)),/6 MiB/)
 assert.throws(()=>m.editar('grande.txt','B','BB','b.txt'),/6 MiB/)
 fs.writeFileSync(join(descargas,'b.txt'),Buffer.alloc(max+1,65))
 assert.throws(()=>m.importar('~/Downloads/b.txt'),/6 MiB/)
 assert.deepEqual(m.listar(),['grande.txt'])
})
caso('Acepta un archivo directo en Descargas y el enlace inicial válido de Termux',({m,casa,descargas})=>{
 const n='Carta de X.txt',ruta=join(descargas,n)
 fs.writeFileSync(ruta,'Carta')
 fs.mkdirSync(join(casa,'storage'))
 fs.symlinkSync(descargas,join(casa,'storage/downloads'))
 assert.equal(m.importar('~/storage/downloads/'+n,'otra.txt').nombre,'otra.txt')
 assert.equal(m.importar(ruta).sha256,hash(bytes('Carta')))
 assert.equal(m.leer(n).toString(),'Carta')
 assert.equal(m.leer('otra.txt').toString(),'Carta')
})
caso('Rechaza destinos arbitrarios, enlaces y rutas indirectas de importación',({m,casa,descargas})=>{
 const ruta=join(casa,'privado.txt')
 fs.writeFileSync(ruta,'privado')
 fs.writeFileSync(join(descargas,'a.txt'),'otro')
 fs.symlinkSync(ruta,join(descargas,'enlace.txt'))
 fs.linkSync(ruta,join(descargas,'duro.txt'))
 fs.mkdirSync(join(casa,'storage'))
 fs.symlinkSync(casa,join(casa,'storage/downloads'))
 for(const r of [ruta,'~/Downloads/../privado.txt','~/Downloads//a.txt','~/Downloads/./a.txt','~/Downloads/enlace.txt','~/Downloads/duro.txt','~/storage/downloads/privado.txt','a.txt']){
  assert.throws(()=>m.importar(r,'b.txt'))
 }
 assert.throws(()=>m.importar('~/Downloads/a.txt','a.png'))
 assert.deepEqual(m.listar(),[])
})
caso('Excluye archivos externos, enlaces y copias compartidas de la mesa',({m,casa,carpeta})=>{
 m.listar()
 const ruta=join(casa,'privado.txt')
 fs.writeFileSync(ruta,'privado',{mode:0o600})
 fs.symlinkSync(ruta,join(carpeta,'enlace.txt'))
 fs.linkSync(ruta,join(carpeta,'duro.txt'))
 fs.writeFileSync(join(carpeta,'comun.txt'),'texto')
 fs.chmodSync(join(carpeta,'comun.txt'),0o644)
 for(const n of ['enlace.txt','duro.txt','comun.txt']){
  assert.throws(()=>m.leer(n))
  assert.throws(()=>m.guardar(n,bytes('cambio')))
 }
 assert.deepEqual(m.listar(),[])
 assert.equal(fs.readFileSync(ruta,'utf8'),'privado')
})
caso('Revalida la carpeta privada en cada operación',({m,casa,carpeta,descargas})=>{
 m.listar()
 fs.chmodSync(carpeta,0o755)
 assert.throws(()=>m.listar())
 fs.rmdirSync(carpeta)
 fs.symlinkSync(descargas,carpeta)
 assert.throws(()=>m.guardar('a.txt',bytes('x')))
 const alias=join(casa,'alias')
 fs.symlinkSync(descargas,alias)
 assert.throws(()=>mesa61(join(alias,'nueva')).listar())
 assert.deepEqual(fs.readdirSync(descargas),[])
})
test('Cuatro escritores simultáneos publican una sola copia íntegra',async()=>{
 const {Worker}=await import('node:worker_threads')
 const ruta=fs.mkdtempSync(join(tmpdir(),'mesa61-compartida-'))
 try{
  const modulo=new URL('../codigo37/app/mesa61.mjs',import.meta.url).href
  const inicio=new SharedArrayBuffer(4),trabajos=[]
  for(let id=0;id<4;id++)trabajos.push(new Promise((ok,fallo)=>{
   const w=new Worker(`
    const {workerData:d,parentPort}=require('node:worker_threads')
    import(d.modulo).then(({mesa61})=>{
     const barrera=new Int32Array(d.inicio),m=mesa61(d.ruta)
     const bytes=Buffer.alloc(65536,65+d.id)
     if(Atomics.add(barrera,0,1)===3)Atomics.notify(barrera,0)
     while(Atomics.load(barrera,0)<4){
      const n=Atomics.load(barrera,0)
      if(n<4&&Atomics.wait(barrera,0,n,5000)==='timed-out')throw Error('Espera agotada')
     }
     try{parentPort.postMessage({id:d.id,recibo:m.guardar('comun.csv',bytes)})}
     catch(e){parentPort.postMessage({id:d.id,error:e.code})}
    })
   `,{eval:true,workerData:{id,ruta,modulo,inicio}})
   w.once('message',ok)
   w.once('error',fallo)
  }))
  const resultados=await Promise.all(trabajos),exitos=resultados.filter(r=>r.recibo)
  assert.equal(exitos.length,1)
  assert.equal(resultados.filter(r=>r.error==='EEXIST').length,3)
  const b=Buffer.alloc(65536,65+exitos[0].id)
  assert.deepEqual(mesa61(ruta).leer('comun.csv'),b)
  assert.equal(exitos[0].recibo.sha256,hash(b))
  assert.deepEqual(fs.readdirSync(ruta),['comun.csv'])
 }finally{fs.rmSync(ruta,{force:true,recursive:true})}
})
