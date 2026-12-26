import test from 'node:test'
import assert from 'node:assert/strict'
import {crearGenesis72,validarPerfil72} from '../codigo37/app/genesis72.mjs'
import {fuente72,publica72,proxima72,aplicar72} from '../codigo37/app/agenda72.mjs'
import {perfilFlujo35} from '../codigo37/app/flujo35.mjs'
import {plan72} from '../codigo37/app/planes72.mjs'
import {crearSemantica72} from '../codigo37/app/semantica72.mjs'
import {contrastar72} from '../codigo37/app/critica72.mjs'
import {practicar65} from '../codigo37/app/iniciativa65.mjs'

function abrir(p={},opts={}){
 let memoria
 const motor=crearGenesis72(p,()=>{memoria=JSON.stringify(p)},opts)
 return {...motor,p,reiniciar:()=>abrir(JSON.parse(memoria))}
}
const lineal='/aprende72 uno -2→-3,0→1,2→5,4→9'
const curva='/aprende72 dos -7→49,-4→16,0→0,1→1,3→9,5→25'
const tabla='/tabla72 tiempo [[0,1],[1,3],[2,5],[3,7],[4,9],[5,11],[6,13],[7,15]]'
test('Aprende por conversación explícita, conserva el desacuerdo y acepta una corrección con historial',async()=>{
 const m=abrir()
 await m.turno('Aprende y guarda la regla lino: 0→4, 2→22, 3→31, 7→67')
 assert.match(await m.turno('¿Y para 11?'),/= 103 /)
 await m.turno('Observa 2→23')
 const n=m.reiniciar()
 assert.match(await n.turno('/predice72 lino 9'),/contradiccion/)
 await n.turno('Corrijo 2→22')
 const k=n.reiniciar()
 assert.match(await k.turno('/predice72 lino 17'),/= 157 /)
 assert.deepEqual(k.p.genesis72.diario.at(-1).sustituidos,[[2,22],[2,23]])
})
test('Descubre un programa de dos reglas sin indicar el orden. Comprueba el control antes de publicar',async()=>{
 const m=abrir()
 await m.turno(curva);await m.turno(lineal)
 const spec={usar:['dos','uno'],ajuste:[[1,9],[2,25],[-2,9]],control:[[6,169],[7,225]]}
 await m.turno('/sintetiza72 nuevo '+JSON.stringify(spec))
 assert.equal(aplicar72(m.reiniciar().p,'nuevo',8).valor,289)
 spec.control[1][1]++
 assert.match(await m.turno('/sintetiza72 malo '+JSON.stringify(spec)),/refutada/)
 assert.doesNotMatch(await m.turno('/memoria72'),/malo/)
 await assert.rejects(m.turno('/olvida72 dos confirmar'),/depende/)
 await m.turno('/observa72 uno 2→8')
 assert.equal(aplicar72(m.p,'nuevo',8).valor,null)
})
test('Pausa, secreto, fallo de disco y ciclo no destruyen memoria',async()=>{
 const m=abrir()
 await m.turno(lineal)
 const antes=JSON.stringify(m.p)
 await m.turno('/olvida72 uno confirmar',true)
 await m.turno('No guardes esto. La clave es privada.')
 await assert.rejects(m.turno('/hecho72 ["correo","es","secreto"]'))
 const fallo=crearGenesis72(m.p,()=>{throw Error('disco')})
 await assert.rejects(fallo.turno('/corrige72 uno 2→8'),/disco/)
 assert.equal(JSON.stringify(m.p),antes)
 const copia=structuredClone(m.p)
 copia.genesis72.conceptos[0].origen='uno'
 assert.throws(()=>validarPerfil72(copia))
})
test('El selector de mediciones no depende de las etiquetas ocultas',async()=>{
 const a=abrir(),b=abrir()
 await a.turno(tabla)
 const xs=a.p.genesis72.conceptos[0].fuente.filas
 await b.turno('/tabla72 tiempo '+JSON.stringify(xs.map(([x,y])=>[x,y*y])))
 assert.deepEqual(proxima72(a.p,a.p.genesis72),proxima72(b.p,b.p.genesis72))
})
test('Aprende de controles prospectivos, actualiza flow y evita duplicar recompensa',async()=>{
 const m=abrir({flujo35:perfilFlujo35()})
 await m.turno(tabla);await m.turno('/investiga72 8')
 const r=JSON.parse(await m.turno('/balance72'))
 assert.equal(r.aciertos,5);assert.equal(r.abstenciones,3);assert.equal(r.errores,0)
 assert.equal(perfilFlujo35(m.p.flujo35).puntos,1)
 await m.turno(tabla.replace('tiempo','otra'));await m.turno('/investiga72 8')
 assert.equal(perfilFlujo35(m.p.flujo35).puntos,1)
})
test('Detener preserva el último experimento completado y la agenda de la 65 revierte un fallo',async()=>{
 const p={flujo35:perfilFlujo35()}
 let cancelar=false
 const m=abrir(p,{detener:()=>cancelar})
 await m.turno(tabla)
 const x=crearGenesis72(p,()=>{cancelar=true},{detener:()=>cancelar})
 await x.turno('/investiga72 8')
 assert.equal(p.genesis72.diario.length,1)
 const antes=JSON.stringify(p)
 assert.throws(()=>practicar65(p,()=>{throw Error('disco')},2),/disco/)
 assert.equal(JSON.stringify(p),antes)
 practicar65(p,()=>{},3)
 assert.equal(p.genesis72.diario.length,2)
})
test('Una analogía gana dos controles prospectivos y mejora la cobertura del ajuste local',async()=>{
 const m=abrir()
 await m.turno(curva)
 await m.turno('/tabla72 tiempo [[0,1],[1,3],[2,9],[3,19],[4,33],[5,51],[6,73],[7,99]]')
 await m.turno('/investiga72 8')
 const p=m.reiniciar().p
 assert.equal(p.genesis72.conceptos[1].origen,'dos')
 assert.equal(aplicar72(p,'tiempo',11).valor,243)
 const r=p.genesis72.diario.find(e=>e.adoptada)
 assert.ok(r.analogias.some(a=>a.valor===r.y))
})
test('Fuentes públicas. Validación antes de consultar, tamaños y tipo de contenido con transporte de prueba',async()=>{
 let lecturas=0
 const leer=async url=>{lecturas++;return {url,tipo:'application/json',buffer:Buffer.from('[[1,2],[3,4]]'),bytes:13}}
 for(const url of ['http://example.org','https://localhost/a','https://example.org/?key=privada','https://example.org/login','https://example.org/a?x=y']){
  await assert.rejects(publica72(url,leer))
 }
 assert.equal(lecturas,0)
 const url='https://example.org/muestras.json'
 assert.deepEqual(await publica72(url,leer),fuente72([[1,2],[3,4]],url))
 await assert.rejects(publica72(url,async u=>({...await leer(u),tipo:'text/html'})))
 await assert.rejects(publica72(url,async u=>({...await leer(u),bytes:33000})))
 await assert.rejects(publica72(url,async u=>({...await leer(u),buffer:Buffer.from('[["x",1]]')})))
})
test('Abstracción relacional con dos caminos posibles y un contraejemplo separador',async()=>{
 const m=abrir()
 for(const [a,b,c] of [['leo','luz','cobre'],['iris','paz','zinc'],['alma','ines','cloro']]){
  m.grafo.hecho(a,'inspira',b);m.grafo.hecho(b,'emplea',c)
  m.grafo.hecho(a,'propone',a==='alma'?'hierro':c)
 }
 await m.turno('/guardar72 origen')
 await m.turno('/enlace72 ruta origen [["leo","cobre"],["iris","zinc"],["alma","hierro",false]]')
 const n=m.reiniciar()
 n.grafo.hecho('nora','inspira','sol');n.grafo.hecho('sol','emplea','oxígeno')
 const plan={datos:{agente:'nora'},meta:'z',pasos:[
  {id:'elemento',usa:['mineral'],da:'z',campo:'z'},{id:'^ruta',usa:['agente'],da:'mineral'}]}
 assert.equal(plan72(n.p,n.grafo,plan).valor,8)
 await assert.rejects(n.turno('/olvida72 origen confirmar'))
 n.grafo.hecho('sol','emplea','yodo')
 assert.equal(plan72(n.p,n.grafo,plan).estado,'pendiente')
})
test('Desacuerdos, ciclos y fallos de dominio quedan visibles en los planes',()=>{
 const m=abrir(),op={datos:{a:5,b:3,z:0},meta:'total',pasos:[
  {id:'I-07',usa:['a','b','z','z'],da:'total'},{id:'I-07',usa:['b','b','z','z'],da:'total'}]}
 assert.match(plan72(m.p,m.grafo,op).motivo,/Contradicción/)
 op.pasos[0].usa[0]='total'
 const r=plan72(m.p,m.grafo,op)
 assert.equal(r.valor,6);assert.match(r.fallos[0].motivo,/Ciclo/)
 assert.equal(plan72({},m.grafo,{datos:{a:20,z:0},meta:'y',pasos:[{id:'VII-38',usa:['a','z','a'],da:'y'}]}).valor,null)
})
test('Objeciones circulares sin apoyo se distinguen de una defensa fundada',()=>{
 const xs=['decidir','coste','consentimiento'],ciclo=[['decidir','coste'],['coste','decidir']]
 assert.equal(contrastar72(xs,ciclo,'decidir').valor,'indecidida')
 assert.equal(contrastar72(xs,[...ciclo,['consentimiento','coste']],'decidir').valor,'admisible')
})
test('La cobertura limita la confianza en una interpolación con huecos grandes',async()=>{
 const {inducir72,predecir72}=await import('../codigo37/app/induccion72.mjs')
 const muestra=xs=>inducir72(xs.map(x=>[x,7*x+9]))
 const a=predecir72(muestra([-200,-170,-80,0,63,180,220,250]),2)
 const b=predecir72(muestra(Array.from({length:64},(_,i)=>i-30).filter(x=>x!==2)),2)
 assert.ok(a.pregunta&&a.confianza<b.confianza&&a.confianza<.6&&b.confianza>.8)
 assert.equal(a.valor,b.valor)
})
test('Las fuentes incompletas y el cierre mínimo tienen semánticas distintas ante ciclos',()=>{
 const g=crearSemantica72()
 g.hecho('inicio','causa','a');g.hecho('a','causa','b');g.hecho('b','causa','a')
 const cerrado={cerrado:true}
 assert.equal(g.predecir('b',cerrado).valor,false)
 assert.equal(g.predecir('b',{...cerrado,fuentesCompletas:false}).valor,null)
 assert.equal(g.predecir('b',{...cerrado,presentes:['inicio']}).valor,true)
 assert.equal(g.predecir('b',{...cerrado,presentes:['inicio'],ausentes:['a']}).valor,false)
 g.hecho('a','causa','b',{positivo:false})
 assert.equal(g.predecir('b',cerrado).estado,'contradiccion')
})
test('Analogía larga con inversión, ambigüedad y vigencia temporal',()=>{
 const g=crearSemantica72()
 for(const [u,v,w] of [['uno','dos','tres'],['cuatro','cinco','seis']]){
  g.hecho(u,'asigna',v)
  g.hecho(w,'compone',v)
 }
 assert.equal(g.analogia('uno','tres','cuatro').valor,'seis')
 g.hecho('siete','compone','cinco',{tiempo:1})
 assert.equal(g.analogia('uno','tres','cuatro').estado,'ambiguo')
 assert.equal(g.analogia('uno','tres','cuatro',{tiempo:0}).valor,'seis')
})
test('Investigación local sin tabla ni etiquetas adelantadas. Una sonda no concede premios personales',async()=>{
 const {revelar72}=await import('../codigo37/app/sondas72.mjs')
 const p={flujo35:perfilFlujo35()},m=abrir(p)
 const resultado=await m.turno('/explora72 7')
 assert.match(resultado,/lab_/)
 const q=m.reiniciar(),c=q.p.genesis72.conceptos[0]
 assert.equal(c.datos.length,7);assert.equal(c.fuente.filas,undefined)
 await q.turno('/investiga72 5')
 assert.equal(q.p.genesis72.diario.length,12)
 for(const e of q.p.genesis72.diario)assert.equal(revelar72(c.fuente,e.x),e.y)
 assert.equal(q.p.flujo35.puntos,0)
 const copia=structuredClone(q.p)
 copia.genesis72.conceptos[0].fuente.receta[0].peso=20
 assert.throws(()=>validarPerfil72(copia))
})
