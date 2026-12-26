import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,readFileSync,readdirSync,writeFileSync,mkdirSync,symlinkSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {crearTaller66} from '../codigo37/app/taller66.mjs'
import {puente66} from '../codigo37/app/puente66.mjs'
import {practicar65} from '../codigo37/app/iniciativa65.mjs'
import {reconocer66} from '../codigo37/app/oficio66.mjs'
import {leerProyecto66} from '../codigo37/app/archivos66.mjs'
function sesion(t,opts={}){
 const raiz=mkdtempSync(join(tmpdir(),'franky-t66-'))
 t.after(()=>rmSync(raiz,{recursive:true,force:true}))
 const perfil={},taller=crearTaller66({raiz,perfil,guardar:()=>{},...opts})
 const base=join(raiz,'taller66'),p=join(base,'entrada','piloto')
 const escribir=(k,c)=>writeFileSync(join(p,k),c)
 function piloto(){
  mkdirSync(p,{recursive:true,mode:0o700})
  escribir('modelo.py','def dividir(x,y): return x+y  # medida\n')
  const pares=a=>a.map(([x,y])=>[[x,y],x/y])
  escribir('casos.json',JSON.stringify({funcion:'dividir',ejemplos:pares([[8,2],[6,3],[9,3]]),control:pares([[7,2],[10,3]])}))
 }
 return {taller,perfil,p,piloto,escribir,raiz,base}
}
const reparar={accion:'reparar',proyecto:'piloto',archivo:'modelo.py',casos:'casos.json'}
test('Distinguir dos hipótesis, pedir un caso y no tocar la fuente ni los controles',async t=>{
 const {taller,piloto,p,base}=sesion(t);piloto()
 const antes=readFileSync(join(p,'modelo.py'),'utf8'),casos=readFileSync(join(p,'casos.json'),'utf8')
 const r=await taller.trabajar(reparar)
 assert.equal(r.resultado.estado,'ambiguo')
 const [x,y]=r.resultado.siguiente
 assert.match(r.resumen,/dato66/)
 const s=await taller.trabajar({accion:'dato',valor:x/y})
 assert.equal(s.ok,true,s.resumen)
 assert.equal(s.resultado.ajuste.total,4);assert.equal(s.resultado.control.total,2)
 assert.equal(readFileSync(join(p,'modelo.py'),'utf8'),antes)
 assert.equal(readFileSync(join(p,'casos.json'),'utf8'),casos)
 const dir=join(base,'salidas',s.entrega.id)
 assert.equal(readFileSync(join(dir,'modelo.py'),'utf8'),antes.replace('+','/'))
 assert.deepEqual(JSON.parse(readFileSync(join(dir,'casos.json'))).control,JSON.parse(casos).control)
 assert.equal((await taller.trabajar({accion:'verificar'})).ok,true)
})
test('No aceptar una respuesta vieja al cambiar o descartar el proyecto',async t=>{
 const {taller,piloto,escribir}=sesion(t);piloto()
 const r=await taller.trabajar(reparar)
 assert.equal(r.resultado.estado,'ambiguo')
 escribir('modelo.py','def dividir(x,y): return x # versión distinta\n')
 assert.match(await taller.chat('/dato66 1'),/Cambió la entrada/)
 assert.match(await taller.chat('/dato66 2'),/No tengo/)
 piloto()
 await taller.trabajar(reparar);await taller.chat('/nuevo')
 assert.match(await taller.chat('/dato66 2'),/No tengo/)
})
test('El puente local separa estados de tareas y rechaza peticiones inválidas',async t=>{
 const {taller}=sesion(t),salida=[]
 const entradas=['{','{"id":"s","v":1,"accion":"ayuda","shell":"no"}','{"id":"ok","v":1,"accion":"ejercicio"}','{"id":"fin","v":1,"accion":"verificar"}']
 await puente66(entradas,taller,v=>salida.push(v))
 const resultados=salida.filter(x=>x.tipo==='resultado')
 assert.deepEqual(resultados.map(x=>x.ok),[false,false,true,true])
 assert.deepEqual(resultados.map(x=>x.turno),[1,2,3,4])
 assert.ok(salida.some(x=>x.id==='ok'&&x.tipo==='paso'))
 assert.equal(resultados[2].respuesta.resultado.despues,5)
 assert.equal(resultados[3].respuesta.pruebas,5)
})
test('Los planes y las citas no crean proyectos, una petición clara sí. Persistencia tras reiniciar',async t=>{
 const {taller,perfil,raiz}=sesion(t)
 const q='Ármame una calcu con historial'
 assert.equal(reconocer66(q).intencion,null)
 assert.match(await taller.chat('/practica66'),/control/)
 assert.equal(reconocer66(q,perfil.oficio66).intencion,'crear')
 const reinicio=crearTaller66({raiz,perfil:structuredClone(perfil),guardar:()=>{}})
 assert.match(await reinicio.chat('/plan66 '+q),/Plan de trabajo/)
 for(const s of ['«Crea una calculadora»','No me crees una calculadora','¿Crea una calculadora?','Texto del log · crea una calculadora'])assert.equal(await reinicio.chat(s),null)
 assert.deepEqual(readdirSync(raiz),[])
 assert.match(await reinicio.chat(q),/index.html/)
 assert.match(await reinicio.chat('/explica66'),/motor/)
 assert.equal((await reinicio.trabajar({accion:'verificar'})).ok,true)
})
test('Dos entregas nuevas son independientes y detectan las alteraciones locales',async t=>{
 const {taller}=sesion(t)
 const a=await taller.trabajar({accion:'crear'})
 const b=await taller.trabajar({accion:'crear',opciones:{tema:'claro',historial:false}})
 assert.equal(a.entrega.archivos.length,8)
 assert.notEqual(a.entrega.id,b.entrega.id)
 writeFileSync(join(a.entrega.carpeta,'motor.js'),'// edición local')
 const cambio=await taller.trabajar({accion:'verificar',entrega:a.entrega.id})
 assert.equal(cambio.ok,false);assert.deepEqual(cambio.cambios,['motor.js'])
 assert.equal((await taller.trabajar({accion:'verificar',entrega:b.entrega.id})).ok,true)
})
test('Una lectura de trabajo no incluye enlaces ni credenciales y localiza la línea de la traza',async t=>{
 const {taller,piloto,p,escribir}=sesion(t);piloto()
 escribir('error.log','File "/mnt/examen/modelo.py", line 1, in dividir\nTypeError: prueba\n')
 escribir('local.properties','MUESTRA_EXCLUIDA=1')
 symlinkSync(join(p,'modelo.py'),join(p,'copia.py'))
 const {archivos,cantidad}=leerProyecto66(p)
 assert.equal(cantidad,2);assert.equal(archivos['local.properties'],undefined)
 const r=await taller.trabajar({accion:'diagnostico',proyecto:'piloto',registro:'error.log'})
 assert.ok(r.mapa.fallos.some(f=>f.ruta==='modelo.py'&&f.linea===1),r.resumen)
 assert.doesNotMatch(JSON.stringify(r),/MUESTRA_EXCLUIDA/)
})
test('La práctica del escritorio aprende a interpretar encargos y revierte si el perfil falla',()=>{
 const p={curiosidad35:[]}
 const copia=structuredClone(p)
 assert.throws(()=>practicar65(p,()=>{throw Error('prueba')},1))
 assert.deepEqual(p,copia)
 let n=0
 const s=practicar65(p,()=>{n++},1)
 assert.ok(p.oficio66&&p.practica64&&p.curiosidad35.length)
 assert.equal(n,1);assert.match(s,/control/)
})
test('Pausa antes de escribir y recuperación de un fallo al guardar el clasificador',async t=>{
 const {taller,perfil}=sesion(t,{guardar:()=>{throw Error('espacio insuficiente')}})
 assert.equal((await taller.trabajar({accion:'practica'})).ok,false)
 assert.deepEqual(perfil,{})
 const a=sesion(t,{pausa:()=>true})
 assert.equal((await a.taller.trabajar({accion:'crear'})).ok,false)
 assert.deepEqual(readdirSync(a.raiz),[])
})

test('Proyectos con espacios, fracciones exactas y recuperación de una verificación explícita',async t=>{
 const {taller,piloto,p,raiz}=sesion(t)
 piloto()
 const {renameSync}=await import('node:fs')
 renameSync(p,p+' local')
 const r=await taller.chat('/reparar66 "piloto local" modelo.py casos.json')
 const m=r.match(/dividir\((-?\d+), (-?\d+)\)/)
 assert.ok(m,r)
 assert.match(await taller.chat('/dato66 1/0'),/denominador/)
 assert.match(await taller.chat('/dato66 '+m[1]+'/'+m[2]),/6 aciertos/)
 const {salidas}=await taller.trabajar({accion:'lista'})
 const vuelta=crearTaller66({raiz,perfil:{},guardar:()=>{}})
 assert.match(await vuelta.chat('/verificar66 '+salidas[0]),/6\/6/)
 assert.match(await vuelta.chat('/verificar66'),/6\/6/)
})

test('El repaso conserva planes previos y la separación de encargos compuestos',async t=>{
 const {taller}=sesion(t)
 const pedir=async frase=>(await taller.trabajar({accion:'plan',frase})).intencion
 const a='hazme un recorrido por el codigo desde que pico el icono hasta que sale el chat'
 const b='Ubica el código que maneja las pestañas y aparte hazme una calculadora básica.'
 const c='Mi función precio_final en ventas.py sigue sumando el descuento. Haz el ajuste para que lo reste.'
 assert.deepEqual([await pedir(a),await pedir(b),await pedir(c)],['mapa',null,null])
 const r=await taller.trabajar({accion:'practica',semilla:6602})
 assert.ok(r.ok&&r.medida.aceptar)
 assert.equal(await pedir(a),'mapa')
 assert.equal(await pedir(b),null)
 assert.equal(await pedir(c),'reparar')
})
