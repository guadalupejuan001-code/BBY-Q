import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtemp,writeFile,rm,access} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {pathToFileURL} from 'node:url'
import {crear66,verificar66} from '../codigo37/app/crear66.mjs'

const nombres=['index.html','estilos.css','motor.js','interfaz.js','pruebas.cjs','opciones.json','package.json','LEEME.md'].sort()
test('Las ocho variantes generan un proyecto completo y vuelven a superar sus pruebas',async()=>{
 for(const tema of ['claro','oscuro'])for(const historial of [true,false])for(const porcentaje of [true,false]){
  const opciones={tema,historial,porcentaje,titulo:'Mis cuentas de navegación'}
  const {archivos,pruebas}=await crear66(opciones)
  assert.deepEqual(Object.keys(archivos).sort(),nombres)
  assert.deepEqual(JSON.parse(archivos['opciones.json']),opciones)
  assert.equal(pruebas,91+Number(historial)*2+Number(porcentaje)*5)
  assert.doesNotMatch(archivos['interfaz.js']+archivos['motor.js'],/\.replaceAll\(/)
  const html=archivos['index.html']
  assert.equal(html.includes('data-tecla="%"'),porcentaje)
  assert.equal(html.includes('<aside'),historial)
  assert.equal(html.includes('data-tema="'+tema+'"'),true)
  assert.ok(html.includes('Mis cuentas de navegación'))
  assert.match(html,/<link rel="stylesheet" href="estilos.css">/)
  for(const s of ['motor','interfaz'])assert.ok(html.includes('<script src="'+s+'.js"></script>'))
  assert.doesNotMatch(Object.values(archivos).join('\n'),/\beval\s*\(|new Function\(|https?:\/\/|\bfetch\s*\(/)
  const ver=await verificar66(archivos)
  assert.equal(ver.ok,true);assert.equal(ver.pruebas,pruebas)
 }
})
test('El título es texto, no marcado. Las opciones imprecisas se rechazan',async()=>{
 const titulo='<script>alert("X")</script> & café'
 const {archivos}=await crear66({titulo})
 const html=archivos['index.html']
 assert.ok(html.includes('&lt;script&gt;alert(&quot;X&quot;)&lt;/script&gt; &amp; café'))
 assert.equal((html.match(/<script\b/g)||[]).length,2)
 assert.ok((await verificar66(archivos)).ok)
 for(const k of [null,'ok',[],{tema:'rosa'},{titulo:'\n'},{titulo:'x'.repeat(49)}, {porcentaje:'no'},{historial:1},{extras:null}])
  await assert.rejects(crear66(k))
})
test('Los archivos modificados, faltantes o añadidos no se ejecutan al comprobar',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'prueba-franky-'))
 try{
  const marca=join(dir,'registro')
  const codigo='require("node:fs").writeFileSync('+JSON.stringify(marca)+',"ejecución")'
  const {archivos}=await crear66()
  for(const k of nombres){
   const copia=Object.assign(Object.create(null),archivos)
   delete copia[k]
   for(const cambios of [copia,{...archivos,[k]:codigo}]){
    const verificadas=await verificar66(cambios)
    assert.equal(verificadas.ok,false);assert.equal(verificadas.pruebas,0)
   }
  }
  assert.equal((await verificar66({...archivos,'otro.js':codigo})).ok,false)
  let acceso=false
  const conAccesor={...archivos}
  Object.defineProperty(conAccesor,'motor.js',{get(){acceso=true;return archivos['motor.js']}})
  assert.equal((await verificar66(conAccesor)).ok,false)
  assert.equal(acceso,false)
  await assert.rejects(access(marca),{code:'ENOENT'})
 }finally{await rm(dir,{force:true,recursive:true})}
})
// Copias generadas aquí. Ningún fichero externo se carga en esta prueba.
async function conMotor(fn,opciones={}){
 const dir=await mkdtemp(join(tmpdir(),'prueba-franky-'))
 const claves=['document','CalculadoraFRANKY']
 const antes=claves.map(k=>Object.getOwnPropertyDescriptor(globalThis,k))
 try{
  const {archivos}=await crear66(opciones)
  for(const k of nombres)await writeFile(join(dir,k),archivos[k])
  const cargar=k=>import(pathToFileURL(join(dir,k)).href)
  await cargar('motor.js')
  await fn(globalThis.CalculadoraFRANKY,()=>cargar('interfaz.js'),archivos['index.html'])
 }finally{
  claves.forEach((k,i)=>{if(antes[i])Object.defineProperty(globalThis,k,antes[i]);else delete globalThis[k]})
  await rm(dir,{force:true,recursive:true})
 }
}
test('Nuevas cuentas con cancelación exacta entre divisiones, porcentajes y excepciones',async()=>{
 await conMotor(({calcular,sesion})=>{
  let seed=66017
  function azar(n){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n}
  for(let i=0;i<350;i++){
   const a=azar(2001)-1000,b=azar(104)+1,c=azar(65)-32
   const f='(('+a+'/'+b+')+'+c+')*'+b
   assert.equal(calcular(f),String(a+b*c))
   assert.equal(calcular('('+a+'*100)+'+b+'%'),String(a*(100+b)))
  }
  const t=sesion()
  for(const k of '1/7=')t.pulsar(k)
  assert.equal(t.vista().aproximado,true)
  for(const k of '*7=')t.pulsar(k)
  assert.equal(t.vista().resultado,'1')
  assert.equal(t.vista().aproximado,false)
  for(const s of [''.padStart(181,'1'),'('.repeat(17)+'1'+')'.repeat(17),'1/0.0','123/(3*3-9)','1+.2.4','Infinity','0/0','1e4','1÷(2-2)','1/'.repeat(90)+'1'])
   assert.throws(()=>calcular(s))
 })
})
test('Interacción de teclado, pantalla, historial y contraste en un DOM de prueba',async()=>{
 for(const [historial,antiguo] of [[true,false],[true,true],[false,false]])await conMotor(async(_motor,cargar,html)=>{
  const listeners={}
  function nodo(){return {children:[],dataset:{},classList:{toggle(){}},closest(){return this},matches(){return true},setAttribute(k,v){this[k]=v},replaceChildren(){this.children=[]},append(...items){this.children.push(...items)}}}
  const elementos=new Map([...html.matchAll(/ id="([^"]+)"/g)].map(m=>[m[1],nodo()]))
  const obtener=id=>elementos.get(id)
  if(antiguo){
   const lista=obtener('historial')
   delete lista.replaceChildren
   Object.defineProperty(lista,'textContent',{set(v){assert.equal(v,'');this.children=[]}})
  }
  const root=nodo();root.dataset.tema='oscuro'
  globalThis.document={documentElement:root,getElementById:obtener,createElement:nodo,addEventListener:(k,f)=>{listeners[k]=f}}
  await cargar()
  const objetivo=nodo()
  const boton=k=>{objetivo.dataset.tecla=k;listeners.click({target:objetivo})}
  const teclado=key=>listeners.keydown({key,target:objetivo,preventDefault(){}})
  assert.equal(obtener('resultado').textContent,'0')
  boton('9');teclado('/');teclado('0');teclado('Enter')
  assert.match(obtener('aviso').textContent,/cero/)
  teclado('Backspace');teclado('3');teclado('Enter')
  assert.equal(obtener('resultado').textContent,'3')
  assert.equal(obtener('ans').disabled,false)
  teclado('x');teclado('4');boton('=')
  assert.equal(obtener('resultado').textContent,'12')
  if(historial){
   assert.equal(obtener('historial').children.length,2)
   listeners.click({target:obtener('historial').children[1].children[0]})
   assert.equal(obtener('resultado').textContent,'3')
   boton('vaciar')
   assert.equal(obtener('historial').children.length,0)
  }else assert.equal(obtener('historial'),undefined)
  const t=obtener('tema');t.id='tema'
  listeners.click({target:t})
  assert.equal(root.dataset.tema,'claro')
  teclado('Escape')
  assert.equal(obtener('resultado').textContent,'0')
 },{historial})
})
