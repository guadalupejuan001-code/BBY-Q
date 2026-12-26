import test from 'node:test'
import assert from 'node:assert/strict'
import {ventana60} from '../app/ventana60.mjs'
import {crearCiencias59} from '../app/ciencias59.mjs'
test('Ventana local de ocho turnos, sin órdenes, datos reservados, ni cruces entre hilos',()=>{
 const a=ventana60(),b=ventana60()
 for(let k=1;k<=11;k++)a.registrar('Tengo '+k+' sellos.')
 const t=a.registrar('Una pregunta más')
 assert.equal(t.length,8)
 assert.equal(t[0],'Tengo 4 sellos.')
 assert.equal(t.at(-1),'Tengo 11 sellos.')
 assert.deepEqual(b.registrar('Una pregunta más'),[])
 assert.equal(a.registrar('/mapa60'),null)
 assert.equal(a.registrar('No guardes estos datos'),null)
 assert.deepEqual(a.registrar('Hola'),[])
 a.registrar('Ahora otro dato')
 a.registrar('/nuevo')
 assert.deepEqual(a.registrar('Otra cosa'),[])
 a.registrar('Mi contraseña es falsa.')
 assert.deepEqual(a.registrar('Dame otro ejemplo'),[])
})
test('Volver por nombre usa el registro confirmado y respeta /nuevo',()=>{
 const e=crearCiencias59(),perfil={}
 const q=t=>e.turno(t,{perfil,save(){}})
 q('Aprende la regla tulipa: 1→5, 2→9, 3→13')
 q('Para 4 da 17')
 q('Para 5 da 21')
 q('¿Qué es la evaporación?')
 assert.match(q('Volvamos a tulipa. ¿Qué predices para 12?'),/49/)
 q('/nuevo')
 assert.match(q('¿Recuerdas la regla tulipa? ¿Cuánto da para 12?'),/No tengo registrada/)
})
