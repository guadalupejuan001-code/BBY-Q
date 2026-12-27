import test from 'node:test'
import assert from 'node:assert/strict'
import {planes53} from '../app/planes53.mjs'
import {puente52} from '../app/puente52.mjs'
import {vacio52} from '../app/espejo52.mjs'
import {pulso50} from '../app/pulso50.mjs'

test('Plan 57 · el consejo y la propuesta recuperan la meta y el obstáculo sin alterar el plan',()=>{
 const p=planes53(),t=p.turno
 assert.equal(t('¿Qué harías en mi lugar?'),null)
 t('Quiero que mi taller tenga una impresora. Me preocupa que se nos acabe la tinta.')
 const antes=t('/plan53').texto
 assert.match(t('Ándale, ¿tú qué harías en mi lugar?').texto,/impresora.*tinta.*gasto diario/)
 assert.match(t('Lo de la impresora del taller, ¿cómo le hacemos para ahorrar tinta?').texto,/consumo de tinta/)
 assert.match(t('Bueno ¿qué es lo que me preocupa de la impresora?').texto,/acabe la tinta/)
 assert.match(t('¿Te acuerdas de qué íbamos a hacer?').texto,/impresora/)
 const alternativa=t('Se me ocurrió rellenar los cartuchos. ¿Eso resuelve el problema o se me escapa algo?')
 assert.equal(alternativa.evento,null)
 assert.match(alternativa.texto,/no sé si.*rellenar los cartuchos.*tinta.*Compararía/)
 assert.equal(t('¿Qué me preocupa del viaje?'),null)
 assert.equal(t('¿Cómo puedo ahorrar combustible?'),null)
 assert.equal(t('/plan53').texto,antes)
})

test('Plan 57 · el consejo conserva el paso activo, el avance y los conflictos',()=>{
 const p=planes53(),t=p.turno
 t('Primero preparar la mesa y luego servir la cena')
 t('Ya hice lo primero')
 const antes=p.estado()
 assert.match(t('qué harías tú en mi lugar').texto,/servir la cena/)
 assert.deepEqual(p.estado(),antes)
 p.borrar()
 t('Para encuadernar necesito recortar el papel')
 t('Para recortar el papel necesito encuadernar')
 assert.equal(t('¿Qué harías en mi lugar?').evento,'conflicto')
})

test('Plan 57 · una orden con comprobación retira solo el plan local y no repite el contenido',()=>{
 const p=planes53(),t=p.turno,otro=planes53()
 t('Quiero preparar el festival. Me preocupa el ruido.')
 otro.turno('Mi objetivo es preparar el festival')
 const orden='Ahora olvida lo del festival. Dime si te acuerdas de qué íbamos a hacer.'
 assert.equal(p.temaOlvido(orden),'festival')
 assert.equal(p.estado().objetivo,true)
 assert.match(t(orden).texto,/Descarté.*Ya no tengo/)
 assert.equal(p.temaOlvido(orden),null)
 assert.deepEqual(p.estado(),planes53().estado())
 for(const q of ['Olvida lo del festival.','¿Cuál es mi objetivo?','¿Qué íbamos a hacer?','/plan53']){
  assert.doesNotMatch(t(q).texto,/festival|ruido/)
 }
 assert.match(otro.turno('¿Cuál era mi plan?').texto,/festival/)
 t('Mi meta es preparar la exposición')
 assert.equal(p.temaOlvido('Olvida lo de la exposición.'),'exposicion')
 assert.match(t('Olvida lo de la exposición.').texto,/Descarté/)
 p.borrar()
 assert.equal(t('¿Cuál es mi objetivo?'),null)
})

test('Plan 57 · un tema ajeno, citado, ambiguo o interrogativo no puede borrar el plan',()=>{
 const p=planes53(),t=p.turno
 t('Mi meta es reparar el molino y pintar la puerta')
 const plan=t('/plan53').texto
 for(const q of ['No olvides lo del molino','¿Olvida lo del molino?', 'Olvida lo del molino. ¿Y si no?',
                'Olvida lo de la molienda','Dijo que olvida lo del molino','Olvida lo del molino sin guardar',
                'Olvida la palabra molino','Olvida lo de mi nombre','Olvida lo del molino y borra el diario']){
  assert.equal(p.temaOlvido(q),null,q)
  t(q)
  assert.equal(t('/plan53').texto,plan,q)
 }
 assert.equal(t('Olvida lo del molino').evento,'duda')
 assert.equal(t('/plan53').texto,plan)
 assert.match(t('Olvida mi plan').texto,/Descarté/)
 assert.equal(p.estado().objetivo,false)
})

test('Plan 57 · un mismo nombre en la memoria y el plan obliga a precisar el alcance',()=>{
 const puente=puente52(pulso50())
 const perfil={topics:{},contraste52:vacio52(),asociaciones24:[{tipo:'voz',tema:'feria',k:'feria',v:'bazar'}]}
 const original=structuredClone(perfil)
 const hilo={},loto={pausado:()=>false,abierto:()=>false}
 const chat=q=>puente.turno(q,perfil,hilo,loto,()=>assert.fail('El plan debe seguir siendo temporal'))
 chat('Mi objetivo es montar una feria. Me preocupa el viento.')
 assert.match(chat('Olvida lo de la feria.'),/plan.*memoria.*olvida mi plan/)
 assert.match(chat('¿Cuál era mi plan?'),/feria.*viento/s)
 assert.match(chat('Olvida mi plan'),/Descarté/)
 assert.match(chat('¿Cuál era mi plan?'),/Ya no tengo/)
 assert.deepEqual(perfil,original)
 chat('/nuevo')
 assert.equal(chat('¿Cuál era mi plan?'),null)
})
