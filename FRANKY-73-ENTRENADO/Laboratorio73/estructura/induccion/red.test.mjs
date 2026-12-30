import {test} from 'node:test'
import assert from 'node:assert/strict'
import {inducirRed73,predecirRed73,preguntarRed73,agregarRed73} from '../../../codigo37/app/inducirRed73.mjs'
import {analogiaRed73,transferirRed73} from '../../../codigo37/app/analogiaRed73.mjs'
import {investigarRed73} from '../../../codigo37/app/aplicarRed73.mjs'
import {crearAprendiz73,validar73} from '../../../codigo37/app/aprendiz73.mjs'
import {plan72} from '../../../codigo37/app/planes72.mjs'
import {cerrarOrden73,compararOrden73,extremosOrden73} from '../../../codigo37/app/ordenParcial73.mjs'
const cadena=(a,b,c)=>({hechos:[[a,'r',b],[c,'s',b]],entrada:a,salida:c})
const muestras=[cadena('Sol','Rin','Paz'),cadena('Teo','Uva','Oro')]
const consulta={hechos:[['Luz','r','Cielo'],['Mar','s','Cielo'],['Luz','r','Sur']],entrada:'Luz'}
const alias=(x,y)=>({...x,hechos:[...x.hechos,[x.entrada,'z',y??x.salida]]})
const rivales=muestras.map(e=>alias(e))
test('Componer roles opuestos, incluso cuando el primer paso admite varios destinos',()=>{
 const m=inducirRed73(muestras)
 const r=predecirRed73(m,consulta)
 assert.equal(r.valor,'Mar')
 assert.deepEqual(r.evidencia,[consulta.hechos.slice(0,2)])
 assert.equal(r.programa[0].pasos[1].inverso,true)
 assert.equal(predecirRed73(m,{...consulta,hechos:consulta.hechos.slice(0,1)}).valor,null)
 assert.throws(()=>predecirRed73(m,{...consulta,entrada:['Luz','Cielo']}))
})
test('Un atajo accidental no decide y una nueva observación separa las hipótesis',()=>{
 const m=inducirRed73(rivales),q=alias(consulta,'Sur')
 assert.equal(m.estado,'ambiguo')
 assert.equal(predecirRed73(m,q).valor,null)
 assert.equal(preguntarRed73(m,[alias(consulta,'Mar'),q]).indice,1)
 for(const salida of ['Mar','Sur']){
  const banco=[{...alias(consulta,'Mar'),salida:'Sur'},{...q,salida}]
  const r=investigarRed73(rivales,banco)
  assert.deepEqual(r.ensayos.map(t=>t.indice),[1])
  assert.equal(r.datos.length,3)
  const otra=alias(cadena('Duo','Ema','Tal'),'Ema')
  delete otra.salida
  assert.equal(predecirRed73(inducirRed73(r.datos),otra).valor,salida==='Mar'?'Tal':'Ema')
 }
})
test('Observar localmente sólo la respuesta del experimento elegido',()=>{
 const primera={...alias(consulta,'Mar'),get salida(){throw Error('Fuga de etiqueta')}}
 const r=investigarRed73(rivales,[primera,{...alias(consulta,'Sur'),salida:'Mar'}])
 assert.equal(r.ensayos[0].indice,1)
})
test('Una intersección depende de dos entradas y conserva ambas pruebas',()=>{
 const e=i=>({hechos:[['a'+i,'r','b'+i],['a'+i,'r','c'+i],['d'+i,'s','c'+i],['d'+i,'s','f'+i]],entrada:['a'+i,'d'+i],salida:'c'+i})
 const m=inducirRed73([e(1),e(2)]),{salida,...q}=e(5)
 const r=predecirRed73(m,q)
 assert.equal(r.valor,salida);assert.equal(r.evidencia.length,2)
 assert.equal(predecirRed73(m,{...q,hechos:[...q.hechos,['d5','s','b5']]}).valor,null)
})
test('Detectar una longitud variable, extender, rechazar ciclos o bifurcaciones',()=>{
 const e=n=>({entrada:'N0',hechos:Array.from({length:n},(_,i)=>['N'+i,'sigue','N'+(i+1)]),salida:'N'+n})
 const m=inducirRed73([e(2),e(5)]),{salida,...q}=e(23)
 const r=predecirRed73(m,q)
 assert.equal(r.valor,salida);assert.equal(r.evidencia[0].length,23)
 for(const [a,b] of [['N23','N1'],['N7','N21']])assert.equal(predecirRed73(m,{...q,hechos:[...q.hechos,[a,'sigue',b]]}).valor,null)
})
test('Demostraciones contradictorias se retienen hasta la rectificación explícita',()=>{
 const mal={...muestras[0],salida:'Rin',hechos:[...muestras[0].hechos].reverse()}
 const doble=agregarRed73(muestras,[mal])
 assert.equal(inducirRed73(doble).estado,'contradiccion')
 assert.equal(inducirRed73(agregarRed73(doble,[muestras[0]],true)).estado,'hipotesis')
 assert.throws(()=>agregarRed73(muestras,[cadena('B','Q','R')],true))
 assert.equal(inducirRed73([mal,mal]).estado,'insuficiente')
})
test('Traducir un programa entre vocabularios desconocidos por estructura',()=>{
 const origen=[['A','r','B'],['B','s','C']],destino=[['H','toma','K'],['K','abre','P']]
 const m=inducirRed73(muestras)
 const res=transferirRed73(m,{origen,destino,consulta:{hechos:[['Z','toma','R'],['J','abre','R'],['Q','abre','L']],entrada:'Z'}})
 assert.equal(res.valor,'J')
 assert.deepEqual(res.correspondencia,[['r','toma'],['s','abre']])
 assert.equal(analogiaRed73({origen,destino,foco:'B'}).valor,'K')
 const simetria={origen:[['X','p','Y'],['X','p','Z']],destino:[['p','q','q'],['p','q','t']]}
 assert.equal(analogiaRed73({...simetria,foco:'X'}).valor,'p')
 assert.deepEqual(analogiaRed73({...simetria,foco:'Y'}).candidatos,['q','t'])
 assert.equal(analogiaRed73({...simetria,origen,foco:'A'}).estado,'incompatible')
})
test('Separar entidad y predicado con el mismo rótulo, aun en bucles',()=>{
 const r=analogiaRed73({origen:[['a','a','a'],['a','a','b']],destino:[['k','j','j'],['k','j','k']],foco:'a'})
 assert.equal(r.valor,'k')
})
test('Memoria transaccional, pausa, borrado, límites y paso # en planes',()=>{
 const perfil={}
 const guardar=new Error('falló la escritura')
 assert.throws(()=>crearAprendiz73(perfil,()=>{throw guardar}).turno('/red73 ruta '+JSON.stringify(muestras)),guardar)
 assert.equal(perfil.memoria73,undefined)
 const g=crearAprendiz73(perfil,()=>{})
 g.turno('/red73 ruta '+JSON.stringify(muestras),true)
 assert.equal(perfil.memoria73,undefined)
 g.turno('/red73 ruta '+JSON.stringify(muestras))
 validar73(perfil.memoria73)
 const plan={datos:consulta,meta:'nombre',pasos:[{id:'#ruta',usa:['hechos','entrada'],da:'nombre'}]}
 assert.equal(plan72(perfil,null,plan).valor,'Mar')
 const lectura=JSON.parse(g.turno('/inferirred73 ruta '+JSON.stringify(consulta)))
 assert.ok(lectura.referenciaSintetica.muestras>0)
 assert.throws(()=>g.turno('/red73 ruta '+JSON.stringify([{...muestras[0],salida:'Ausente'}])))
 assert.throws(()=>g.turno('/red73 ruta '+JSON.stringify([{...muestras[0],extra:'x'}])))
 g.turno('/borrar73 ruta confirmar')
 assert.equal(plan72(perfil,null,plan).valor,null)
})
test('Comparación transitiva, incomparabilidad y ciclos en un orden parcial',()=>{
 const r=cerrarOrden73([2,8,8,0])
 assert.equal(compararOrden73(r,0,3),-1)
 assert.equal(compararOrden73(r,1,2),0)
 assert.equal(compararOrden73(r,3,2),1)
 assert.equal(cerrarOrden73([2,4,1]),null)
 assert.equal(cerrarOrden73([1]),null)
 assert.throws(()=>cerrarOrden73([4,0]))
 assert.deepEqual(extremosOrden73(['A','B','C'],[['B','A'],['A','C']],['B','C'],false),['C'])
})
