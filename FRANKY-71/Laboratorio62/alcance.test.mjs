import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearCotejo62} from '../codigo37/app/evidencia62.mjs'
function evaluar(...turnos){
 const c=crearCotejo62()
 return turnos.map(q=>c.turno(q)).at(-1)
}
test('Interpreta un color único detrás de un lugar sin inventar un nombre',()=>{
 const s=evaluar('Todos los platos son blancos. En la terraza hay un plato de un solo color, azul.')
 assert.match(s,/contraejemplo.*blanco.*azul/)
 assert.doesNotMatch(s,/de un pertenece/)
})
test('Revisa una acción corregida y mantiene la observación al pedir una conclusión',()=>{
 assert.match(evaluar('Todos los motores giran.','El motor del sótano no gira.','Corrijo, el motor del sótano sí gira.','Tras la corrección, ¿qué deduces?'),/compatible.*gira.*no demuestra/i)
})
test('Una frase sobre el mismo lugar puede negar la propiedad',()=>{
 assert.match(evaluar('Todos los vasos del bar son verdes.','Hay un vaso en el bar que no es verde.','¿Cómo afecta esto al caso?'),/contraejemplo.*no es de color verde/)
 assert.match(evaluar('Todos los vasos del bar son verdes.','En el bar hay un vaso que no es de color verde.'),/contraejemplo.*no es de color verde/)
 for(const texto of ['Vi un vaso azul fuera del bar.','En el barco hay un vaso azul.','En el taller hay un vaso azul.'])
  assert.doesNotMatch(evaluar('Todos los vasos del bar son verdes.',texto)||'',/Hay un contraejemplo/)
})
test('Recupera el razonamiento al pedir una justificación, sin tomar el pedido por un dato',()=>{
 assert.match(evaluar('Todos los narfos son rojos.','Juno es un narfo.','Juno es azul.','Me lo aclaras?'),/contraejemplo.*Juno.*azul/)
 assert.match(evaluar('Todos los motores giran.','Mi motor gira.','¿Puedo generalizar eso?'),/compatible.*no demuestra/)
})
test('Separa dos casos con sustantivo elidido y conserva una descripción compuesta',()=>{
 assert.match(evaluar('Ningún cubo es pesado.','Tengo un cubo ligero y otro pesado.','¿Quién incumple la regla?'),/segundo caso contradice.*compatible/)
 assert.match(evaluar('Todos los cubos son blancos.','Tengo un cubo blanco y azul.'),/más de un color/)
})
test('No captura una pregunta sobre otro tema',()=>{
 assert.equal(evaluar('Todos los dados son azules.','Vi un dado rojo.','¿Cómo cambia la temperatura al subir la montaña?'),null)
})
