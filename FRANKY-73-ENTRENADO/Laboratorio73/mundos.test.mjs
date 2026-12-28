import test from 'node:test'
import assert from 'node:assert/strict'
import {crearRelato72,recursosRelato72 as api} from '../codigo37/app/relato72.mjs'
import {mundos73} from '../codigo37/app/mundos73.mjs'
import {crearGenesis72} from '../codigo37/app/genesis72.mjs'

function relato(...ss){
 const m=crearRelato72()
 for(const s of ss)m.turno(s)
 return q=>m.turno(q)
}
function local(ss,q){
 return mundos73(ss.map((s,i)=>({s,i:i+1,j:1})),api.leer(q),api)
}
test('La misma variable liga hechos separados, con la regla antes o después del dato',()=>{
 const reglas=['Todos los nufos reciben un broche.','Si alguien recibe un broche y tiene mapa, obtiene un remo.']
 for(const [s,t] of [['Yema','Tavi'],['Inés','Dani'],['Neri','Sora']]){
  const a=s+' es un nufo.',b=s+' tiene mapa.'
  for(const partes of [[...reglas,a,b],[a,b,...reglas],[b,reglas[1],a,reglas[0]]]){
   const r=relato(...partes)('¿Qué obtiene '+s+'?')
   assert.equal(r.valor,'remo')
   assert.deepEqual(r.evidencia.map(e=>e.turno).sort(),[1,2,3,4])
   for(const e of r.evidencia)assert.equal(e.contenido,partes[e.turno-1].slice(0,-1))
  }
  const incompleto=relato(...reglas,a,t+' tiene mapa.')('¿Qué obtiene '+s+'?')
  assert.equal(incompleto.estado,'desconocido')
  assert.match(incompleto.pregunta,/mapa/)
 }
})
test('La intervención sustituye una premisa sin modificar el siguiente turno',()=>{
 const p=relato('Si hay escarcha, aparece cobre. Si no hay escarcha, aparece lino.','Hay escarcha.')
 assert.equal(p('¿Qué aparece?').valor,'cobre')
 assert.equal(p('¿Qué aparece si no hay escarcha?').valor,'lino')
 assert.equal(p('Si no hay escarcha, ¿qué aparece?').valor,'lino')
 assert.equal(p('¿Qué aparece?').valor,'cobre')
})
test('Causa compuesta y cadena verbal. Ausencia de una causa no refuta su consecuencia',()=>{
 const p=relato('El humo provoca calor.','El calor causa una alarma.','Si hay alarma, se enciende el piloto.')
 assert.equal(p('¿Qué se enciende si hay humo?').valor,'piloto')
 assert.equal(p('¿Hay alarma si hay humo?').valor,true)
 assert.equal(p('¿Hay alarma si no hay humo?').estado,'desconocido')
 assert.equal(p('¿Hay alarma si hay humo y no hay calor?').estado,'desconocido')
 assert.equal(p('¿Hay alarma si hay humo?').valor,true)
})
test('La polaridad llega al resultado, una contradicción impide elegir una rama',()=>{
 const p=relato('Si hay sal, no se activa la luz.','Hay sal.')
 assert.equal(p('¿Se activa la luz?').valor,false)
 const q=relato('Si hay sal, sale turquesa.','Hay sal. No hay sal.')
 assert.equal(q('¿Qué sale?').estado,'contradiccion')
})
test('Los verbos en subjuntivo permiten ensayar dos saltos y consultar uno intermedio',()=>{
 const p=relato('Si llueve, se enciende el farol.','Si se enciende el farol, se abre el portón.')
 assert.equal(p('¿Qué se abre si lloviera?').valor,'portón')
 assert.equal(p('¿Qué se enciende si lloviera?').valor,'farol')
 assert.equal(p('¿Qué se abre?')?.valor??null,null)
})
test('La pertenencia por sí sola no asigna la residencia del grupo',()=>{
 const ss=['Cada duma pertenece a la tribu Eri','Los Eri viven en islotes','Sena es un duma']
 assert.equal(local(ss,'¿Dónde vive Sena?'),null)
 const r=local([...ss,'Sena vive con su tribu'],'¿Dónde vive Sena?')
 assert.equal(r.valor,'islotes')
 assert.equal(r.evidencia.length,4)
})
test('Aplicación de una transición por señal y cambio de origen',()=>{
 const reglas='Cuando vibra la red, quien está en olmo pasa a roca, quien está en roca pasa a sal y quien está en sal pasa a olmo.'
 const estados=['olmo','roca','sal']
 for(const [i,lugar] of estados.entries())for(const n of [1,2,3,5,7,61]){
  const p=relato(reglas,'Nela empieza en '+lugar+'.','Vibra la red '+n+' veces.')
  const r=p('¿Dónde queda Nela?')
  assert.equal(r.valor,estados[(i+n)%3])
  assert.equal(r.evidencia[0].metodo.split(' → ').length,n+1)
 }
})
test('Dos señales y una bifurcación desconocida',()=>{
 const regla='Cuando suena un timbre, zeta pasa a arco. Cuando cae una hoja, arco pasa a brisa.'
 const p=relato(regla,'Irma empieza en zeta.','Suena un timbre.','Cae una hoja.')
 assert.equal(p('¿Dónde queda Irma?').valor,'brisa')
 const r=relato(regla,'Irma empieza en zeta.','Suena un timbre dos veces.')('¿Dónde queda Irma?')
 assert.equal(r.estado,'desconocido')
 assert.match(r.pregunta,/arco/)
})
test('Un calendario cíclico permite avanzar y retroceder, sin cierre implícito',()=>{
 const ss=['Los días siguen un ciclo','Tal, Neri, Fuli, Dori y Mic','Hoy es Neri']
 assert.equal(local(ss,'¿Qué día será pasado mañana?').valor,'Dori')
 assert.equal(local(ss,'¿Qué día fue anteayer?').valor,'Mic')
 assert.equal(local(ss.slice(1),'¿Qué día fue ayer?'),null)
})
test('Diccionario local con orden de lectura y significados incompatibles',()=>{
 const a='En el código, pazu quiere decir té y elto quiere decir menta'
 const b='Veo escrito «pazu elto»'
 const q='¿Cuál es la primera palabra del mensaje?'
 assert.equal(local([a,b],q).valor,'té')
 assert.equal(local([a,'Se lee en orden inverso',b],q).valor,'menta')
 assert.equal(local([a,'Pazu significa nube',b],q).estado,'ambiguo')
 assert.equal(local([a,'No he visto pazu'],q),null)
})
test('Abstención ante conjeturas, sujeto ajeno, preguntas irrelevantes y límites',()=>{
 const ss=['Si Max tiene un farol, recibe seda','Max tiene un farol']
 assert.equal(local(ss,'¿Qué recibe Eva?'),null)
 assert.equal(local(ss,'¿Dónde está Max?'),null)
 assert.equal(local([ss[0],'Creo que Max tiene un farol'],'¿Qué recibe Max?'),null)
 assert.equal(local(Array(25).fill(ss[0]),'¿Qué recibe Max?'),null)
})
test('La sesión publica evidencia y la borra sin escribir el perfil',async()=>{
 const perfil={}
 const m=crearGenesis72(perfil,()=>assert.fail('No se debe persistir'))
 await m.turno('Si hay brisa, aparece ópalo. Si no hay brisa, aparece lino.')
 await m.turno('Hay brisa.')
 assert.equal(await m.turno('¿Qué aparece si no hay brisa?'),'lino.')
 const r=JSON.parse(await m.turno('/evidencia72'))
 assert.match(r.evidencia[0].metodo,/no hay brisa/)
 assert.equal(await m.turno('¿Qué aparece?'),'ópalo.')
 await m.turno('/nuevo')
 assert.notEqual(await m.turno('¿Qué aparece?'),'ópalo.')
 assert.deepEqual(perfil,{})
})
test('Los límites inclusivos distinguen la igualdad, el solapamiento y el hueco',()=>{
 const ss=['Con menos de 13 plumas recibe marca amatista','Con 13 o más recibe marca ámbar']
 for(const n of [3,12,13,14,25]){
  const r=local([...ss,'Mi ficha tiene '+n+' plumas'],'¿Qué marca recibe?')
  assert.equal(r.valor,n<13?'amatista':'ámbar')
 }
 assert.equal(local([...ss,'Mi ficha tiene 13 velas'],'¿Qué marca recibe?'),null)
 const dato='Mi ficha tiene 13 plumas'
 assert.equal(local([ss[0],'Con más de 13 plumas recibe marca ámbar',dato],'¿Qué marca recibe?').estado,'desconocido')
 assert.equal(local(['Con hasta 13 plumas recibe marca amatista',ss[1],dato],'¿Qué marca recibe?').estado,'ambiguo')
})
test('Los cambios de entidad, la intervención contradictoria y la señal repetida sin número no se inventan',()=>{
 const reglas=['Si hay aceite, se abre la ventana']
 assert.equal(local(reglas,'¿Qué se abre si hay aceite y no hay aceite?').estado,'desconocido')
 assert.equal(local(['Tiva significa salir','Dora grita Tiva'],'¿Qué ordena Lía?'),null)
 assert.equal(local(['Cuando hay ruido, pino pasa a lago','Meli empieza en pino','Hay ruido varias veces'],'¿Dónde queda Meli?'),null)
})
