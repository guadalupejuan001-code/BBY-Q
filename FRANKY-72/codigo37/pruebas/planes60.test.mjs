import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {planes53,admisible53} from '../app/planes53.mjs'

const plan=(...mensajes)=>{
 const a=planes53()
 for(const m of mensajes)assert.ok(a.turno(m),m)
 return a
}
const pregunta=(a,m)=>{
 const r=a.turno(m)
 assert.ok(r?.texto,m)
 return r.texto
}
const comoAntes=a=>pregunta(a,'/plan53')
const nombres=s=>[...s.matchAll(/«([^»]+)»/gu)].map(x=>x[1])

test('60 · asigna el mismo verbo a compras sucesivas solo ante un orden explícito',()=>{
 const a=plan('Voy a comprar maíz, manzanas, avena y leche, en ese orden.')
 assert.deepEqual(nombres(pregunta(a,'¿Qué compro entre las manzanas y la leche?')),['comprar avena'])
 assert.deepEqual(nombres(pregunta(a,'¿Qué compro después del maíz?')),['comprar manzanas'])
 const b=plan('Primero comprar maíz y avena, luego cocinar')
 assert.equal(b.estado().pasos,2)
 assert.deepEqual(nombres(pregunta(b,'¿Qué sigue tras comprar maíz y avena?')),['cocinar'])
})

test('60 · una posición de la lista total y la de las tareas pendientes son distintas',()=>{
 const a=plan('Mis tareas de hoy son doblar ropa, regar y cerrar el taller.','Ya regué.')
 assert.deepEqual(nombres(pregunta(a,'¿Qué queda en segundo lugar?')),['regar'])
 assert.deepEqual(nombres(pregunta(a,'¿Cuál es mi segundo pendiente?')),['cerrar el taller'])
 assert.deepEqual(nombres(pregunta(a,'¿Qué tareas quedan pendientes?')),['doblar ropa','cerrar el taller'])
})

test('60 · el participio retoma una acción, añade pasos y rechaza romper el requisito',()=>{
 const a=plan('Primero preparar la pintura, luego pintar el portón.','Una vez pintado el portón, voy a cerrar la lata.')
 assert.deepEqual(nombres(pregunta(a,'¿Con qué termino?')),['cerrar la lata'])
 const antes=comoAntes(a)
 assert.equal(a.turno('Mueve cerrar la lata al principio.').evento,'conflicto')
 assert.equal(comoAntes(a),antes)
 const b=plan('Primero preparar el cartel y luego forrarlo.','Después de forrarlo me toca colgarlo y por último limpiar.')
 assert.match(pregunta(b,'¿Qué va inmediatamente después de forrarlo?'),/colgarlo/)
})

test('60 · conserva un complemento retomado por pronombre y lo descarta al sustituirlo',()=>{
 const a=plan('Debo imprimir las fotos, envolver el regalo y salir, en ese orden.','Reemplaza imprimir las fotos por guardarlas en el álbum.')
 assert.match(pregunta(a,'¿Qué voy a hacer con las fotos?'),/guardarlas en el álbum/)
 pregunta(a,'Reemplaza el primer paso por llenar un formulario.')
 assert.doesNotMatch(a.turno('¿Qué voy a hacer con las fotos?')?.texto||'',/formulario|guardarlas/)
 const b=plan('Quiero visitar a Tina y después ir al parque.','En lugar de visitar a Tina voy a visitar a mi hermano.')
 assert.deepEqual(nombres(pregunta(b,'¿A quién voy a visitar ahora?')),['visitar a mi hermano'])
})

test('60 · la incertidumbre sobre una tarea terminada persiste al repreguntar y se resuelve con una aclaración',()=>{
 const a=plan('Tengo dos pendientes para hoy, doblar la ropa y sacudir el librero.')
 assert.equal(a.turno('Terminé uno de los dos.').evento,'duda')
 for(const q of ['¿Cuál sigue pendiente?', '¿Qué me falta?']){
  assert.match(pregunta(a,q),/No me dijiste cuál/)
  assert.equal(a.estado().hechos,0)
 }
 pregunta(a,'El segundo')
 assert.equal(a.estado().hechos,1)
 assert.deepEqual(nombres(pregunta(a,'¿Qué sigue?')),['doblar la ropa'])
})

test('60 · el orden no se deduce solo de la mención de dos alternativas',()=>{
 const a=plan('Quiero llamar al taller y visitar el museo. Todavía no decido en qué orden.')
 assert.equal(a.turno('¿Qué hago primero?').evento,'duda')
 assert.match(pregunta(a,'Ya visité el museo.'),/llamar al taller/)
 assert.deepEqual(nombres(pregunta(a,'¿Qué sigue?')),['llamar al taller'])
})

test('60 · condiciones, objetos y recursos conseguidos, incluyendo referencias indirectas',()=>{
 const a=plan('Para publicar un cuento necesito tener la portada y revisar el texto.','Para revisar el texto necesito leer el borrador.')
 assert.match(pregunta(a,'¿Depende publicar un cuento de leer el borrador?'),/leer el borrador.*revisar el texto.*publicar un cuento/)
 assert.match(pregunta(a,'¿Por qué no puedo revisar el texto?'),/leer el borrador/)
 const antes=comoAntes(a)
 assert.match(pregunta(a,'¿Qué podría hacer si completo revisar el texto?'),/Antes de .*revisar el texto.*leer el borrador/)
 assert.equal(comoAntes(a),antes)
 pregunta(a,'Ya tengo la portada.')
 assert.deepEqual(nombres(pregunta(a,'¿Qué me falta para publicar el cuento?')),['leer el borrador','revisar el texto'])
 pregunta(a,'Ya leí el borrador.')
 assert.deepEqual(nombres(pregunta(a,'¿Qué me falta para publicar el cuento?')),['revisar el texto'])
 pregunta(a,'Ya revisé el texto.')
 assert.match(pregunta(a,'¿Qué requisitos faltan?'),/ya se cumplieron/)
 assert.equal(a.estado().hechos,3)
 const b=plan('Para guardar los carteles necesito comprar unos sobres.')
 b.turno('Ya tengo unos sobres.')
 assert.equal(b.estado().hechos,0,'Tener algo no demuestra haberlo comprado')
})

test('60 · 48 árboles de condiciones con alternativas y proyecciones sin efectos secundarios',()=>{
 const acciones=['diseñar','pintar','comprobar','traducir','imprimir','enviar','firmar','archivar']
 let semilla=89763
 const entero=n=>((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)>>>7)%n
 const conjunto=xs=>[...xs].sort()
 for(let caso=0;caso<48;caso++){
  const n=3+entero(6),orden=acciones.slice(0,n)
  for(let k=n-1;k>0;k--){const j=entero(k+1);[orden[j],orden[k]]=[orden[k],orden[j]]}
  const arcos=[]
  const a=planes53()
  for(let j=1;j<n;j++){
   const destino=entero(j)
   arcos.push([j,destino])
   const s='Para '+orden[destino]+' necesito '+orden[j]+'.'
   assert.equal(a.turno(s)?.evento,'verificada',s)
  }
  const hechos=new Set()
  const aptos=hechos=>orden.map((_,j)=>j).filter(j=>!hechos.has(j)&&!arcos.some(([u,v])=>v===j&&!hechos.has(u)))
  while(hechos.size<n){
   const elegibles=aptos(hechos)
   const libres=pregunta(a,'¿Qué puedo adelantar en paralelo?')
   assert.deepEqual(conjunto(nombres(libres)),conjunto(elegibles.map(j=>orden[j])))
   const k=elegibles[entero(elegibles.length)],copia=comoAntes(a)
   const futuro=pregunta(a,'¿Qué podría hacer si termino '+orden[k]+'?')
   const despues=aptos(new Set([...hechos,k])).map(j=>orden[j])
   assert.deepEqual(conjunto(nombres(futuro).slice(1)),conjunto(despues))
   assert.equal(comoAntes(a),copia)
   pregunta(a,'Ya completé '+orden[k]+'.')
   hechos.add(k)
   assert.equal(a.estado().hechos,hechos.size)
  }
 }
})

test('60 · plazos inclusivos y estrictos y horas ambiguas',()=>{
 for(const inclusivo of [true,false]){
  for(const hora of [8,9,10,12,14,16,21]){
   for(const delta of [-1,0,1]){
    const limite=(inclusivo?'a más tardar a las ':'antes de las ')+hora+':00'
    const a=plan('El trabajo debe quedar entregado hoy '+limite+'.')
    const r=a.turno('Lo más pronto que puedo entregarlo hoy es a las '+(hora+delta)+':00.')
    assert.equal(r?.evento,delta<0||inclusivo&&delta===0?'verificada':'conflicto',limite+' '+delta)
    const q=pregunta(a,'¿Llego a tiempo?')
    assert.equal(q.startsWith('No alcanzas'),r.evento==='conflicto')
   }
  }
 }
 const b=plan('El paquete debe quedar entregado antes del mediodía.')
 assert.equal(b.turno('Lo más temprano que puedo entregarlo es a las dos.').evento,'duda')
})

test('60 · horarios simultáneos, días separados y duración desconocida',()=>{
 const a=plan('El viernes tengo reunión presencial en Puebla a las 11:30.')
 assert.equal(a.turno('Ese mismo viernes asistiré a una consulta presencial en León a las once y media de la mañana.').evento,'conflicto')
 assert.match(pregunta(a,'¿Se empalman?'),/11:30.*Puebla.*León/)
 const b=plan('El lunes tengo clase presencial en Oaxaca a las 09:00.')
 assert.equal(b.turno('El martes tengo consulta presencial en Mérida a las 09:00.').evento,'verificada')
 assert.equal(b.turno('¿Se traslapan?').evento,'duda')
 const c=plan('Para el viernes tengo que ir al curso en persona de una a dos.')
 assert.equal(c.turno('A la misma hora tengo que estar en otro lugar.').evento,'conflicto')
})

test('60 · dos compromisos posibles piden identificar cuál cambiar sin actuar en un calendario',()=>{
 const a=plan('El jueves tengo reunión con Ana y también con Sara.')
 const antes=comoAntes(a)
 assert.match(pregunta(a,'Mueve una de esas reuniones al lunes.'),/Cuál.*Ana.*Sara/)
 assert.equal(comoAntes(a),antes)
})

test('60 · las etiquetas de requisitos no admiten información de contacto',()=>{
 const etiqueta='Para asistir me piden una foto y un comprobante de domicilio.'
 const a=plan(etiqueta)
 assert.match(pregunta(a,'¿Cuáles son mis dos requisitos?'),/foto.*comprobante de domicilio/)
 const copia=comoAntes(a)
 for(const dato of [' Calle azul 18',' del titular',' = Ana',' 55555555',' x@ejemplo.org',' sin registrar',' clave 4782']){
  const q=etiqueta.slice(0,-1)+dato+'.'
  assert.equal(admisible53(q),false,q)
  a.turno(q)
  assert.equal(comoAntes(a),copia)
 }
 a.turno('/nuevo')
 assert.equal(a.estado().pasos,0)
 assert.doesNotMatch(comoAntes(a),/foto|domicilio/)
})

test('60 · la meta y el bloqueo se recuperan por separado, y se limpia el estado al pausar',()=>{
 const a=plan('Quiero enviar la invitación. Se cayó la red y por eso no he podido enviarla.')
 assert.deepEqual(nombres(pregunta(a,'¿Qué me está estorbando?')),['Se cayó la red'])
 const b=plan('Mi objetivo es estudiar para el examen de francés.')
 assert.match(pregunta(b,'¿Para qué estoy estudiando?'),/examen de francés/)
 b.turno('/pausa')
 assert.doesNotMatch(comoAntes(b),/francés/)
})

test('60 · chat completo en un proceso temporal, la condición encadenada sobrevive a un supuesto y luego se actualiza',t=>{
 const home=mkdtempSync(join(tmpdir(),'franky60-plan-'))
 t.after(()=>rmSync(home,{recursive:true,force:true}))
 const entrada=fileURLToPath(new URL('../app/reverse.mjs',import.meta.url))
 const q=['Para colocar el letrero necesito perforar la tabla y conseguir los tornillos.',
  'Para perforar la tabla necesito medir la pared.',
  '¿Qué puedo hacer en paralelo?',
  '¿Qué puedo hacer si termino medir la pared?',
  '¿Qué me falta para perforar la tabla?',
  'Ya medí la pared.',
  '¿Qué me falta para colocar el letrero?','/nuevo','/plan53','/salir']
 const r=spawnSync(process.execPath,[entrada,'--chat'],{cwd:home,env:{HOME:home,PATH:process.env.PATH,XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:'',REVERSE_DISTRO:'local'},input:q.join('\n')+'\n',encoding:'utf8',timeout:60000})
 assert.equal(r.status,0,r.stderr)
 const s=r.stdout.split('¿Qué me cuentas?').at(-1)
 assert.match(s,/Puedes hacer .*medir la pared.*conseguir los tornillos/)
 assert.match(s,/Si completas .*medir la pared.*perforar la tabla/)
 assert.match(s,/Te falta «medir la pared»/)
 assert.match(s,/Te faltan «perforar la tabla» y «conseguir los tornillos»/)
 assert.doesNotMatch(s.split('Hilo nuevo').at(-1),/pared|tabla|letrero|tornillos/)
})

test('60 · mover por ordinal mantiene las obligaciones y conserva el plan si la posición no existe',()=>{
 const a=plan('Primero pintar, luego pegar y al final cortar.')
 assert.equal(a.turno('Mueve cortar al segundo puesto.').evento,'correccion')
 assert.deepEqual(nombres(pregunta(a,'¿Qué queda en segundo lugar?')),['cortar'])
 const antes=comoAntes(a)
 assert.equal(a.turno('Pon pintar en el quinto lugar.').evento,'duda')
 assert.equal(comoAntes(a),antes)
 const b=plan('Para armar el avión necesito recortar las alas.')
 assert.equal(b.turno('Mueve armar el avión al primer lugar.').evento,'conflicto')
})

test('60 · un cambio de cita necesita un referente único y tiene efecto solo en el plan local',()=>{
 const a=plan('El miércoles tengo reunión con Marina y también con Teresa.')
 const antes=comoAntes(a)
 assert.equal(a.turno('Cambia una de esas reuniones al sábado.').evento,'duda')
 assert.equal(comoAntes(a),antes)
 assert.equal(a.turno('Cambia una de esas reuniones al sábado.').evento,'duda')
 assert.match(pregunta(a,'La de Marina.'),/en el plan de este chat.*Marina.*sábado/i)
 assert.match(comoAntes(a),/Marina \(sábado\).*Teresa \(miércoles\)/s)
 const b=plan('El lunes tengo reunión con Eva y también con Luis.', 'Mueve una de esas reuniones al viernes.')
 b.turno('/nuevo')
 b.turno('La de Luis.')
 assert.equal(b.estado().pasos,0)
})

test('60 · una rectificación retira un logro sin invalidar silenciosamente pasos posteriores',()=>{
 const a=plan('Para imprimir necesito revisar el texto.','Ya revisé el texto.')
 assert.match(pregunta(a,'¿Puedo imprimir?'),/cumpliste/)
 assert.equal(a.turno('Todavía no he revisado el texto.').evento,'duda')
 assert.equal(a.estado().hechos,1)
 assert.equal(a.turno('Corrijo, todavía no he revisado el texto.').evento,'correccion')
 assert.equal(a.estado().hechos,0)
 assert.match(pregunta(a,'¿Puedo imprimir?'),/antes necesitas .*revisar/)
 pregunta(a,'Ya revisé el texto.')
 pregunta(a,'Ya imprimí.')
 assert.equal(a.turno('Corrijo, no he revisado el texto.').evento,'conflicto')
 assert.equal(a.estado().hechos,2)
 const b=plan('Para entrar me piden una pulsera y un boleto.','Ya tengo una pulsera.')
 assert.deepEqual(nombres(pregunta(b,'¿Qué me falta?')),['un boleto'])
})

test('60 · la hora sin meridiano no basta para afirmar un traslape y el plural de reunión conserva cada cita',()=>{
 const a=plan('Hoy tengo una cita presencial en Madrid a las cinco.')
 assert.equal(a.turno('Hoy tengo una reunión presencial en Lisboa a las 17:00.').evento,'duda')
 const b=plan('Mañana tengo dos reuniones con Luz y con Paula.')
 assert.equal(b.estado().pasos,2)
 assert.match(comoAntes(b),/reunión con Luz.*reunión con Paula/s)
})
