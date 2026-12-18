import test from 'node:test'
import assert from 'node:assert/strict'
import {taller41,preparar41,esOrden41,validarPerfil41,balanceDesapego43} from '../app/taller41.mjs'
import {suspendido43} from '../app/desapego43.mjs'
const json=JSON.stringify,copia=x=>JSON.parse(json(x))
const par=i=>[[[i],[4-i],[i*2]],4+i*2]
const mal=i=>[par(i)[0],par(i)[1]+1]
const bloque=(i,n=8)=>Array.from({length:n},(_,k)=>par(i+k))
const ajuste=[-5,0,4,1,3,-2].map(par)
const abrir='/fabricar41 '+json({ajuste,pool:[par(60)[0]]})
const cerrar=v=>'/validar41 '+json(v)
const contraste=v=>'/contrastar43 P1 '+json(v)
const revisar=v=>'/revisar43 P1 '+json(v)
const corregir=v=>'/revisar43 P1 corregir '+json(v)
const leer='/revisar43 P1'
const flujo35={racha:12,puntos:33}
function conectar(p){
 const f=taller41().turno
 return (q,save=()=>{},s={})=>f(q,p,s,save)
}
function aprender(){
 const p={topics:{paused:false},flujo35:copia(flujo35)},f=conectar(p)
 assert.match(f(abrir),/Propuesta/)
 const sonda=JSON.parse(f('/reto41').split('\n').at(-1))
 assert.match(f(cerrar(bloque(6,4))),/P1 guardado/)
 validarPerfil41(p)
 return {p,f,sonda}
}
test('desapego · evidencia, suspensión persistente y reactivación tras repetir y verificar',()=>{
 const {p,f}=aprender()
 assert(esOrden41(contraste(par(20))))
 assert(esOrden41(leer))
 assert(!esOrden41('/revisar431 P1'))
 assert.match(f(contraste(par(18))),/compatible/)
 assert.match(f('/medicion41 P1 '+json(par(20)[0])),/44/)
 assert.match(f(contraste(mal(20))),/Predicción 44 · medición 45 · P1 suspendido/)
 const siguiente=copia(p),g=conectar(siguiente)
 validarPerfil41(siguiente)
 assert.match(g(leer),/1 discrepancia pendiente/)
 assert.match(g('/instrumentos'),/P1 .*suspendido/)
 assert.throws(()=>g('/exportar41 P1'),/suspendido/)
 assert.throws(()=>g('/medicion41 P1 [[10]]'),/suspendido/)
 assert.match(g('/medicion41 M1 [[0,4,0],[2,5,1]]'),/2 tareas/)
 const h=preparar41({ajuste},siguiente)
 assert(!h.candidatas.some(a=>json(a)===json(p.instrumentos41.propios[0].a)))
 assert.match(g(contraste(par(21))),/suspendido/)
 assert.throws(()=>g(revisar(bloque(30))),/sin resolver/)
 assert.throws(()=>g(corregir(par(22))),/pendiente/)
 assert.throws(()=>g(corregir(mal(20))),/contradice/)
 assert.match(g(corregir(par(20))),/suspendido/)
 assert.throws(()=>g(corregir(par(20))),/pendiente/)
 assert.throws(()=>g(revisar(bloque(30,7))),/8 y 40/)
 assert.match(g(revisar(bloque(30))),/8\/8 controles · P1 reactivado/)
 assert.match(g('/medicion41 P1 [[10]]'),/10/)
 assert.match(g('/exportar41 P1'),/function instrumento41/)
 assert.match(balanceDesapego43(siguiente),/1 discrepancia histórica · 1 reactivación/)
 assert.throws(()=>g(revisar(bloque(40))),/activo/)
 assert.deepEqual(siguiente.flujo35,flujo35)
 assert(!json(siguiente).includes(json(par(20)[0])))
 validarPerfil41(copia(siguiente))
})
test('desapego · no recicla ajuste, pool, sondas, consultas, contrastes ni controles abiertos',()=>{
 const {p,f,sonda}=aprender()
 f('/medicion41 P1 '+json(par(90)[0]))
 f(contraste(mal(100)))
 f(corregir(par(100)))
 for(const parPrevio of [ajuste[1],par(60),[sonda,0],par(90),par(100),par(7)]){
  assert.throws(()=>conectar(copia(p))(revisar([parPrevio,...bloque(50,7)])),/inéditos/)
 }
 assert.throws(()=>f(revisar([par(51),...bloque(50,7)])),/repetida/)
 assert.throws(()=>f(contraste(par(100))),/inéditos/)
 const nuevos=bloque(200)
 nuevos[0]=mal(200);nuevos[4]=mal(204)
 assert.match(f(revisar(nuevos)),/6\/8 controles · P1 suspendido/)
 const g=conectar(copia(p))
 assert.match(g(leer),/2 discrepancias pendientes/)
 g(corregir(par(204)))
 assert.throws(()=>g(revisar(bloque(300))),/sin resolver/)
 g(corregir(par(200)))
 assert.throws(()=>g(revisar(bloque(200))),/inéditos/)
 assert.match(g(revisar(bloque(300))),/reactivado/)
})
test('desapego · una validación posterior fallida de la misma expresión previene su reutilización',()=>{
 const {p,f}=aprender()
 f(abrir)
 assert.match(f(cerrar(bloque(10,4))),/4\/4 controles · P1 sigue activo/)
 f(abrir)
 assert.match(f(cerrar([mal(201),...bloque(202,3)])),/3\/4 controles · P1 suspendido/)
 assert.equal(p.instrumentos41.propios.length,1)
 assert(suspendido43(p.instrumentos41.propios[0]))
 assert.match(f(abrir),/Excluí las fórmulas suspendidas/)
 assert.throws(()=>f(cerrar(bloque(201,4))),/inéditos/)
})
test('desapego · errores de escritura revierten suspensión, corrección y reactivación',()=>{
 const {p,f}=aprender()
 const falla=()=>{throw Error('ENOSPC')}
 for(const q of [contraste(mal(101)),corregir(par(101)),revisar(bloque(200))]){
  const anterior=copia(p)
  assert.throws(()=>f(q,falla),/ENOSPC/)
  assert.deepEqual(p,anterior)
  f(q)
  validarPerfil41(copia(p))
 }
 assert.match(f(leer),/P1 · activo/)
})
test('desapego · escucha, pausa, dominio, tipos y registros incompatibles',()=>{
 const {p,f}=aprender(),anterior=copia(p)
 function prohibido(){throw Error('Se intentó escribir durante una pausa')}
 for(const q of [contraste(mal(120)),corregir(par(120)),revisar(bloque(130)),leer]){
  assert.match(f(q,prohibido,{hilo23:{escucha:true}}),/pausa/)
  assert.match(f(q,prohibido,{sesion24:{escucha:true}}),/pausa/)
  p.topics.paused=true;assert.match(f(q,prohibido),/pausa/);p.topics.paused=false
 }
 for(const q of ['/contrastar43 M1 [[[1]],1]','/contrastar43 P2 [[[1]],1]',contraste([[[1,2]],3]),contraste([[[1]],1.2]),contraste([[[1]],'1']),contraste([[[null]],1]),contraste([[[1]],2**53]),contraste([[[1e7]],1]),contraste([[],0]),'/revisar43 P1 ya']){
  assert.throws(()=>f(q))
 }
 assert.deepEqual(p,anterior)
 f(contraste(mal(120)))
 for(const alterar of [
  (d,t)=>{t.revision43=null},
  (d,t)=>{t.revision43[0].fallos=[]},
  (d,t)=>{t.revision43[0].fallos[0].medida=0},
  (d,t)=>{t.revision43[0].fallos[0].i=0},
  (d,t)=>{t.revision43[0].tipo='revision'},
  (d,t)=>{t.revision43.push({tipo:'corregir',i:4,y:0})},
  d=>d.usados.pop(),d=>d.usados.push(d.usados[0]),
  d=>d.exploradas43.push('inválida')
 ]){
  const z=copia(p),d=z.instrumentos41
  alterar(d,d.propios[0])
  assert.throws(()=>validarPerfil41(z))
 }
 const z=copia(anterior)
 z.instrumentos41.propios[0].a=['suma',['delta',['c',0]]]
 assert.throws(()=>conectar(z)(contraste([[[10]],2])),/dominio/)
 assert(!suspendido43(z.instrumentos41.propios[0]))
})
test('desapego · secuencia reproducible con reinicios, registros duplicados y errores de medición',()=>{
 const {p}=aprender()
 let semilla=0x43a600,lectura=300,perfil=p,f=conectar(p)
 const azar=n=>((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)%n)
 let suspendido=false
 const pendientes=[],expuestos=[]
 for(let paso=0;paso<240;paso++){
  if(azar(4)===0){perfil=copia(perfil);validarPerfil41(perfil);f=conectar(perfil)}
  if(expuestos.length&&azar(6)===0){
   const antes=json(perfil)
   assert.throws(()=>f(contraste(par(expuestos[azar(expuestos.length)]))),/inéditos/)
   assert.equal(json(perfil),antes)
  }else if(pendientes.length&&azar(5)!==0){
   f(corregir(par(pendientes.shift())))
  }else if(suspendido&&!pendientes.length){
   const b=bloque(lectura,8+azar(8))
   suspendido=false
   for(const [i] of b.entries()){
    if(azar(17)===0){b[i]=mal(lectura+i);pendientes.push(lectura+i);suspendido=true}
    expuestos.push(lectura+i)
   }
   lectura+=b.length
   f(revisar(b))
  }else{
   const error=azar(5)<2
   if(error){suspendido=true;pendientes.push(lectura)}
   expuestos.push(lectura)
   f(contraste((error?mal:par)(lectura++)))
  }
  assert.equal(suspendido43(perfil.instrumentos41.propios[0]),suspendido)
  assert.equal(perfil.instrumentos41.usados.length,4+expuestos.length)
  assert.deepEqual(perfil.flujo35,flujo35)
 }
 validarPerfil41(copia(perfil))
})
