import assert from 'node:assert/strict'
import {consultar} from '../../../Laboratorio73/profundizacion/enlaces/comprobar.mjs'

let n=0
function comprobar(turnos,valor,estado=valor?'hipotesis':'desconocido',pasos=1){
 const r=consultar(turnos)
 assert.equal(r?.estado,estado,turnos.join(' '))
 assert.equal(r.valor,valor)
 assert(r.evidencia.length>=pasos)
 for(const e of r.evidencia)assert(turnos[e.turno-1].includes(e.contenido))
 n++
}
const reglas='Si un animal tiene cola, es tibio. Si es tibio, lleva una capa azul. Si tiene capa azul, emite sil.'
comprobar([reglas,'El animal Sol tiene cola. ¿Qué emite Sol?'],'sil','hipotesis',4)
assert.equal(consultar([reglas,'El animal Sol tiene cola. ¿Qué emite Vega?']),null)
const transferencia='La guía de cada viajero es la madre de su tutor. La madre de Azul es Paz y la de Nilo es Luz.'
for(const [tutor,v] of [['Nilo','Luz'],['Azul','Paz'],['Nieves',null]]){
 comprobar([transferencia,'El tutor de Eloy es '+tutor+'. ¿Quién es la guía de Eloy?'],v)
}
const robot='Cada robot con al menos tres ojos lleva insignia azul. Cada robot con menos de tres ojos lleva insignia roja.'
for(const [cuantos,v] of [['dos','roja'],['tres','azul'],['cuatro','azul'],['entre dos y cuatro',null]]){
 comprobar([robot+' El robot Ano tiene '+cuantos+' ojos. ¿Qué insignia lleva Ano?'],v)
}
const perfil='Todo objeto de base lisa vibra lento. Todo objeto de base curva vibra rápido.'
for(const [forma,v] of [['curva','rápido'],['lisa','lento'],['dorada',null]]){
 comprobar([perfil,'El objeto Cuen tiene base '+forma+'. ¿Cómo vibra Cuen?'],v)
}
const ramas='Los cristales encerados emiten una luz amarilla y los cristales húmedos emiten una luz verde. Cada cristal emite una sola luz.'
comprobar([ramas,'El cristal Olmo está húmedo.','Perdón, quise decir que el cristal Olmo está encerado. ¿Qué luz emite Olmo?'],'amarilla')
comprobar([ramas,'El cristal Olmo está húmedo y está encerado. ¿Qué luz emite Olmo?'],null,'contradiccion')
assert.equal(consultar(['Si es frágil, es claro. Si es claro, es frágil. Si es claro, lleva marca azul.','Zen es pesado. ¿Qué marca lleva Zen?']),null)
assert.equal(consultar(['Todos los viajeros usan el color local. El viajero Zen está en Lima. ¿Qué color usa Zen?']),null)
comprobar([reglas,'El animal Sol tiene cola. Sol no tiene cola. ¿Qué emite Sol?'],null,'contradiccion',5)
console.log(n+' verificaciones con evidencia y 3 abstenciones del módulo.')
