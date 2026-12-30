import test from 'node:test'
import assert from 'node:assert/strict'
import {crearConversacion73} from '../../../codigo37/app/conversar73.mjs'
const iniciar=()=>crearConversacion73({},()=>{throw Error('La charla no autoriza persistir el hilo')}).turno

test('El nombre informal sobrevive a un inciso y desaparece en el corte',()=>{
 for(const [nombre,objeto] of [['caballito','tranvía'],['papiro','portón'],['ruleta','sillón']]){
  const t=iniciar()
  assert.match(t('Le decimos '+nombre+' al '+objeto),new RegExp(nombre))
  t('Ayer salí a mirar las montañas')
  const q='¿Cómo le decimos al '+objeto+'?'
  assert.match(t(q),new RegExp(nombre))
  t('/nuevo')
  assert.ok(!t(q)?.includes(nombre))
 }
})
test('Dos apodos iguales en dos contextos requieren aclaración',()=>{
 const t=iniciar()
 t('Mi amiga le dice tortuga a la furgoneta')
 t('Mi tío le dice tortuga al coche')
 assert.match(t('¿Qué es tortuga?'),/¿.*coche.*furgoneta/)
 assert.doesNotMatch(t('¿Cuánto vale el coche?')||'',/tortuga/)
})
test('La atribución mantiene el hablante y se respeta la pausa',()=>{
 const t=iniciar()
 t('Mi vecina le dice fantasma a la escalera')
 assert.match(t('¿Quién le puso ese nombre a la escalera?'),/vecina.*fantasma/)
 t('/pausa')
 t('Mi tío le dice oro al tejado',true)
 assert.equal(JSON.parse(t('/charla estado')).turnos,0)
 assert.doesNotMatch(t('¿Qué es fantasma?')??'',/escalera/)
})
test('Escuchar no debe perder el motivo ni la meta',()=>{
 const t=iniciar()
 t('Quiero ir a la feria pero me preocupa gastar dinero')
 assert.match(t('¿Qué entendiste?'),/ir a la feria.*gastar dinero/)
})
test('Una coletilla al final puede pedir asentimiento',()=>{
 const t=iniciar()
 t('Oye te quiero contar algo')
 assert.match(t('Más que enojo era decepción, ¿sabes?'),/decepción/)
 assert.doesNotMatch(t('Solo quiero alguien que me oiga'),/[?¿]/)
 assert.match(t('A ver, ¿cómo así?'),/sin que/)
})
test('Los cambios de permiso se aplican a la anécdota y al cierre',()=>{
 const t=iniciar()
 t('Le decimos chicle al sofá')
 t('No me hagas preguntas')
 assert.doesNotMatch(t('Porque te quedas pegado'),/[?¿]/)
 assert.doesNotMatch(t('Cuídate, hablamos al rato'),/[?¿]/)
 assert.equal(JSON.parse(t('/charla estado')).ultimo.origen,'despedida')
})
test('La salida en primera persona puede tener destino y no ser una despedida',()=>{
 const t=iniciar()
 const r=t('Me voy al cine mañana con mi madre')
 assert.doesNotMatch(r,/cómo fue|hasta luego/i)
 assert.notEqual(JSON.parse(t('/charla estado')).ultimo.origen,'despedida')
})

test('La aclaración y la meta posterior a un cambio de asunto se conservan juntas',()=>{
 for(const entrada of ['Por cierto,','A propósito,','Cambiando de tema,']){
  const t=iniciar()
  t('Quiero aprender a correr pero me preocupa cansarme')
  t(entrada+' planeo estudiar dibujo pero me preocupa gastar dinero')
  const r=t('¿Qué entendiste?')
  assert.match(r,/estudiar dibujo.*gastar dinero/)
  assert.doesNotMatch(r,/correr|cansar/)
 }
})
test('La persona gramatical de una anécdota no se decide solo por la terminación',async()=>{
 const {sucesos73}=await import('../../../codigo37/app/vivencia73.mjs')
 assert.equal(sucesos73('Hoy llevé mi trompeta al parque')[0].exp,'llevaste tu trompeta al parque')
 assert.equal(sucesos73('Me encontré una bici en el patio')[0].exp,'te encontraste una bici en el patio')
 for(const q of ['Ella llevó mi mochila al taller','Miraba las estrellas','No compré la chaqueta','Compraría ese vestido'])
  assert.deepEqual(sucesos73(q),[])
})
test('La voz conserva la dirección de la comparación sin igualar los dos sentidos',()=>{
 const t=iniciar()
 assert.match(t('Fíjate que me dio más gusto que tristeza.'),/alegría/)
 assert.match(t('En cambio me dio más tristeza que gusto.'),/tristeza/)
})
