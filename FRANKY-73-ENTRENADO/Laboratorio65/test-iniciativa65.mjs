import {test} from 'node:test'
import assert from 'node:assert/strict'
import {setTimeout as esperar} from 'node:timers/promises'
import {opciones65,iniciativa65,practicar65,validarDiario65,recuperar65} from '../codigo37/app/iniciativa65.mjs'
import {navegador65} from '../codigo37/app/local65.mjs'
import {panel65,panelQt65} from '../codigo37/app/panel65.mjs'
import {decidir65,investigar65,preguntas65} from '../codigo37/app/orquesta65.mjs'
import {muestras65,reproducir65} from '../codigo37/app/muestra65.mjs'
import {sesion64} from '../codigo37/app/dialogo64.mjs'
const direcciones=muestras65.map(m=>m[0])
function laboratorio(extra={}){
 const datos={perfil:{curiosidad35:[]},consultas:[],promociones:0,diario:undefined,pausa:false,mensajes:[]}
 const s=iniciativa65({perfil:datos.perfil,guardar:()=>datos.promociones++,leerDiario:()=>datos.diario,escribirDiario:x=>{datos.diario=x},
  decir:x=>datos.mensajes.push(x),pausa:()=>datos.pausa,abrir:async()=>navegador65({visible:false,descargar:reproducir65}),
  buscar:async q=>{datos.consultas.push(q);return direcciones.map(url=>({url,titulo:'La profundidad'}))},...extra})
 return {datos,s}
}
async function hasta(f){for(let i=0;i<400;i++){if(f())return;await esperar(5)}throw Error('No llegó la transición')}
test('Una ronda sin preguntas del usuario cambia el lector y deja citas recuperables tras reiniciar',async()=>{
 const {datos,s}=laboratorio()
 const pregunta='Recuenta las cifras de “Osa 49”'
 assert.notEqual(sesion64().turno(pregunta,{},false),'2 dígitos.')
 const e=await s.iniciar(opciones65(['--rondas','1','--sin-ventana']),false)
 assert.equal(e.pico,4);assert.equal(e.documentos,4);assert.equal(datos.promociones,1)
 assert.deepEqual(datos.consultas,[preguntas65[0]])
 assert.equal(datos.perfil.curiosidad35.length,1)
 const reinicio=JSON.parse(JSON.stringify(datos.perfil))
 assert.equal(sesion64().turno(pregunta,reinicio,false),'2 dígitos.')
 const historial=validarDiario65(JSON.parse(JSON.stringify(datos.diario)))
 assert.match(recuperar65(historial,'triangulación'),/https:\/\//)
 assert.match(await s.chat('¿Qué investigaste mientras yo no estaba?'),/4 lecturas/)
 assert.match(await s.chat('¿Qué leíste sobre triangulación?'),/https:\/\//)
 assert.equal(s.abierto(),false)
})
test('En espera no se duplican rondas. Un segundo ciclo nace de lo leído y mejora la prioridad',async()=>{
 const reloj=[]
 const {datos,s}=laboratorio({reloj:(f,t)=>{reloj.push({f,t});return reloj.length},cancelar:()=>{}})
 await s.chat('/escritorio65')
 await hasta(()=>reloj.length)
 assert.equal(reloj[0].t,900000)
 await assert.rejects(s.chat('/escritorio65'),/Ya hay/)
 await reloj[0].f()
 assert.equal(datos.consultas.length,2)
 const [a,b]=datos.diario.historial
 assert.equal(b.tema,a.ampliacion);assert.notEqual(b.tema,a.tema)
 assert.ok(b.fuentes[0].utilidad>a.fuentes[0].utilidad)
 await s.chat('/alto65')
 await reloj[1].f()
 assert.equal(datos.consultas.length,2)
 assert.equal(s.abierto(),false)
})
test('Sin acceso a Internet detiene la búsqueda, aumenta la espera y conserva una duda',async()=>{
 const reloj=[]
 const {datos,s}=laboratorio({buscar:async()=>{throw Error('Servicio de prueba sin conexión.')},reloj:(f,t)=>reloj.push({f,t}),cancelar:()=>{}})
 await s.chat('/escritorio65')
 await hasta(()=>reloj.length)
 await reloj[0].f()
 assert.equal(reloj[1].t,2*reloj[0].t)
 assert.equal(datos.diario.historial[0].ideas.length,0)
 assert.match(await s.chat('/informe65'),/No tengo evidencia/)
 datos.pausa=true;await reloj[1].f()
 assert.equal(datos.diario.historial.length,2);assert.equal(s.abierto(),false)
 await assert.rejects(s.chat('/escritorio65'),/en pausa/)
})
test('Cierre durante una consulta, sin guardar resultados parciales',async()=>{
 let esperando,abortado=false
 const {datos,s}=laboratorio({buscar:(_q,{signal})=>new Promise((resolve,reject)=>{
  signal.addEventListener('abort',()=>{abortado=true;reject(Error('Cancelada'))});esperando=true
 })})
 await s.chat('/escritorio65')
 await hasta(()=>esperando)
 await Promise.all([s.detener(),s.detener()]);await esperar(5)
 assert.ok(abortado);assert.equal(datos.diario,undefined);assert.equal(datos.promociones,0)
})
test('Las consultas directas no escapan al buscador ni a la siguiente ronda por omisión',async()=>{
 const {datos,s}=laboratorio()
 const c=opciones65(['--tema','El ángulo de la cámara artesanal','--url',direcciones[0],'--rondas','1'])
 await s.iniciar(c,false)
 assert.deepEqual(datos.consultas,[])
 assert.ok(!decidir65(datos.diario.historial).tema.includes('artesanal'))
 const antes=JSON.stringify(datos.diario)
 await s.chat('/ensayo65');await hasta(()=>s.ultimo()?.siguiente)
 assert.equal(JSON.stringify(datos.diario),antes)
 assert.match(await s.chat('/lectura65 triangulación'),/Demostración|Lectura de/)
 await s.chat('/alto65');await s.chat('/borrar65 confirmar')
 assert.equal(datos.diario.historial.length,0)
})
test('Una fuente que no abre no invalida las demás y el bloqueo detiene la segunda ola',async()=>{
 let n=0
 const motor=await navegador65({visible:false,descargar:reproducir65})
 try{
  const e=await investigar65({motor,buscar:async()=>{if(n++)throw Error('Bloqueo');return [{url:direcciones[0],titulo:'Imagen'}]}})
  assert.equal(e.estado,'Lectura parcial');assert.equal(e.consultas.length,2)
  assert.notEqual(decidir65([e]).tema,e.consultas[1])
 }finally{await motor.cerrar()}
})
test('Opciones, cancelación antes de iniciar y validación del diario',async()=>{
 for(const args of [['--url',direcciones[0]],['--tema','clave: oculta'],['--motor','externo'],['--rondas','0'],['--intervalo','10'],['--demo','--tema','texto público']])assert.throws(()=>opciones65(args))
 assert.throws(()=>validarDiario65({version:1,historial:[{numero:1,inicio:9e30}]}))
 const perfil={curiosidad35:[]}
 assert.throws(()=>practicar65(perfil,()=>{throw Error('No cabe')},1),/No cabe/)
 assert.deepEqual(perfil,{curiosidad35:[]})
})
test('Tableros sin marcado externo, direcciones de lectura locales y actualización opcional',async()=>{
 const {s}=laboratorio()
 const e=await s.iniciar(opciones65(['--demo']),false)
 e.tema='<script>undefined</script>'
 e.fuentes[0].titulo='<img src=x>'
 e.vistasLocales=['R1P1']
 for(const vista of [panel65(e),panelQt65(e)]){
  assert.ok(!/<(?:script|img|iframe|form)\b/i.test(vista))
  assert.ok(vista.includes('&lt;script&gt;'))
 }
 assert.match(panel65(e,{enVivo:true}),/http-equiv="refresh"/)
 assert.doesNotMatch(panel65(e),/http-equiv="refresh"/)
 assert.equal(panel65(e).split('href="./pagina/').length,2)
})

