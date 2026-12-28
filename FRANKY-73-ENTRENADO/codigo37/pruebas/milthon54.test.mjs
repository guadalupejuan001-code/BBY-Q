import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync} from 'node:fs'
import {spawnSync} from 'node:child_process'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {clases,rasgos,entrenar54,modelo54,validarModelo54,cargarMilthon,nuevo54,elegir54,vector54} from '../app/criterio54.mjs'
import {milthon54,comparar54} from '../app/milthon54.mjs'
import {taller54} from '../app/taller54.mjs'
const consulta='¿Cómo comparo el rendimiento real de los dos equipos bajo la misma carga?'
function sesion(){
 const m=milthon54(),p={}
 cargarMilthon(p)
 let veces=0
 return {p,m,grabados:()=>veces,t:(s,o)=>m.turno(s,p,()=>veces++,o)}
}
test('Milthon 54 · siete clases, 24 rasgos, pesos reproducibles y etiquetado no ambiguo',()=>{
 assert.equal(clases.length,7)
 assert.equal(rasgos.length,24)
 const filas=JSON.parse(readFileSync(new URL('../../Laboratorio54/ejemplos.json',import.meta.url)))
 const xs=filas.map(r=>[clases.indexOf(r.accion),vector54(r.texto)])
 assert.deepEqual(entrenar54(xs),modelo54().pesos)
 assert.throws(()=>entrenar54([]))
 assert.throws(()=>entrenar54(xs.filter(([y])=>y>0)))
 assert.throws(()=>entrenar54([...xs,[0,[1]]]))
 assert.equal(elegir54(consulta).accion,'contrastar')
})
test('Milthon 54 · rechaza orden, tamaño y pesos no finitos',()=>{
 for(const cambiar of [m=>m.clases.reverse(),m=>m.rasgos.pop(),m=>m.pesos[2].pop(),m=>m.pesos[3][0]=NaN,m=>m.ejemplos[1]=0]){
  const c=structuredClone(modelo54());cambiar(c);assert.throws(()=>validarModelo54(c))
 }
 const m=milthon54(()=>{throw Error('ausente')})
 const p={milthon54:nuevo54()}
 assert.equal(m.turno(consulta,p,assert.fail),null)
 assert.match(m.turno('/milthon',p,assert.fail),/no disponible/)
})
test('Milthon 54 · protege el perfil y revierte escrituras fallidas',()=>{
 const {m,p}=sesion()
 for(const f of [z=>delete z.revision54,z=>z.revision54=2,z=>z.milthon54.estilo='otro',z=>z.milthon54.aciertos++,z=>z.milthon54.ajustes=[[0,[1]]],z=>z.milthon54.texto='dato']){
  const x=structuredClone(p);f(x);assert.throws(()=>cargarMilthon(x))
 }
 const inicial=structuredClone(p)
 assert.throws(()=>m.turno('/milthon modo observar',p,()=>{throw Error('sin espacio')}))
 assert.deepEqual(p,inicial)
})
test('Milthon 54 · una corrección natural cambia el criterio y solo puntúa la valoración una vez',()=>{
 const {t,p,grabados}=sesion()
 assert.match(t(consulta),/· contrastar/)
 assert.match(t('No, aquí toca aislar.'),/Corrección local/)
 assert.match(t(consulta),/· aislar/)
 assert.match(t('/milthon por qué'),/corrección local/)
 t('/milthon bien');t('/milthon bien')
 assert.equal(p.milthon54.aciertos,1);assert.equal(p.milthon54.pruebas,2);assert.equal(grabados(),2)
 assert(!JSON.stringify(p).includes('equipos'))
 t('/milthon borrar')
 assert.deepEqual(p.milthon54,nuevo54())
})
test('Milthon 54 · respeta pausas, instrucciones, privacidad y el turno de otro intérprete',()=>{
 const {t,grabados}=sesion()
 for(const s of ['Hola, ¿qué tal?','Solo escúchame, '+consulta,'No guardes esto, '+consulta,'/plan53','/inventar52 []','/nuevo','¿Cuánto es 17 más 8?'])assert.equal(t(s),null)
 assert.equal(t(consulta,{ocupado:true}),null)
 assert.equal(t(consulta,{suspendido:true}),null)
 assert.match(t('/milthon estilo casual',{suspendido:true}),/pausa/)
 assert.equal(grabados(),0)
})
test('Milthon 54 · observar no interviene, apagar no almacena una propuesta',()=>{
 const {t}=sesion()
 t('/milthon modo observar')
 assert.equal(t(consulta),null)
 assert.match(t('/milthon por qué'),/Estrategia contrastar/)
 t('/milthon modo apagado')
 assert.equal(t(consulta),null)
 t('/milthon modo activo')
 assert.match(t('/milthon por qué'),/Sin propuesta/)
 t('/milthon estilo casual');assert.match(t(consulta),/^Va, X/)
 t('/milthon estilo directo');assert.match(t(consulta),/^Milthon/)
})
test('Milthon 54 · medianas robustas y cambios de sentido o referencia cero',()=>{
 const d={antes:[10,11,200],despues:[8,10,9]}
 assert.match(comparar54(d),/11 a 9 .*Mejora/)
 assert.match(comparar54({...d,mejor:'mayor'}),/Retroceso/)
 assert.match(comparar54({antes:[0],despues:[2]}),/sin porcentaje/)
 assert.throws(()=>comparar54({antes:[],despues:[5]}))
})
test('Milthon 54 · el taller separa ajuste, predicción y controles, y descarta al terminar',()=>{
 const t=taller54().turno
 const pares=Array.from({length:25},(_,i)=>{const x=[i,i*i%11,3*i%7];return [x,x[0]+2*x[1]-x[2]]})
 const orden='/inferir54 '+JSON.stringify({ajuste:pares.slice(0,14)})
 assert.match(t(orden),/Hipótesis/)
 const validar=xs=>t('/validar54 '+JSON.stringify(xs))
 assert.match(validar(pares.slice(8,15)),/ya se utilizó/)
 assert.match(t('/predecir54 '+JSON.stringify(pares[14][0])),/Predicción/)
 assert.match(validar(pares.slice(14,22)),/ya se utilizó/)
 assert.match(validar(pares.slice(15,21)),/6\/6/)
 assert.match(validar(pares.slice(15,21)),/Empieza/)
 t(orden);pares[20][1]++
 assert.match(validar(pares.slice(15,21)),/refutada/)
})
test('Milthon 54 · el chat aprende con un perfil local y mantiene el último plan',t=>{
 const home=mkdtempSync(join(tmpdir(),'perfil54-'))
 t.after(()=>rmSync(home,{recursive:true,force:true}))
 const chat=(...turnos)=>{
  const r=spawnSync(process.execPath,[fileURLToPath(new URL('../app/reverse.mjs',import.meta.url)),'--chat'],
   {cwd:home,env:{HOME:home,PATH:process.env.PATH,XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:''},
    input:[...turnos,'/salir',''].join('\n'),encoding:'utf8',timeout:30000})
  assert.equal(r.status,0,r.stderr);return r.stdout
 }
 const q=consulta.replace('equipos','motores DeltaZoque')
 assert.match(chat('/milthon '+q,'/milthon corregir aislar'),/Corrección local/)
 assert.match(chat('/milthon '+q),/Milthon · aislar/)
 const perfil=readFileSync(join(home,'REVERSE/memoria/aprendizaje.json'),'utf8')
 assert(!perfil.includes('DeltaZoque'))
 assert.equal(JSON.parse(perfil).flujo35.puntos,0)
 assert.match(chat('Para cruzar el río necesito reparar el puente.','/milthon '+q,'¿Qué hago primero?'),/Te toca «reparar el puente»/)
})
