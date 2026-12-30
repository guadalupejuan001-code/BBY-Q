import test from 'node:test'
import assert from 'node:assert/strict'
import {resolverEsquemaRelacional73 as resolver} from '../../../codigo37/app/resolverEsquemaRelacional73.mjs'
const filas=xs=>xs.map((s,j)=>({s,j:j+1,i:1}))
const reglas=['Cada libro nurpa un solo signo','Cada signo emite un sonido','Ese sonido se llama dul de un libro']
const pregunta='Cuál es el dul de Andén'
test('El orden de los hechos no sustituye la identidad del argumento',()=>{
 const r=resolver(pregunta,filas([...reglas,'Luz emite Eco','Andén nurpa Luz','Mar emite Rayo']))
 assert.equal(r.valor,'Eco')
 assert.equal(r.evidencia.length,5)
 assert.ok(!r.evidencia.some(f=>f.contenido.includes('Rayo')))
})
test('Una arista diferente no rellena el hueco',()=>{
 const r=resolver(pregunta,filas([...reglas,'Andén nurpa Luz','Luz mira Eco','Mar emite Rayo']))
 assert.equal(r.estado,'desconocido')
 assert.match(r.pregunta,/Luz.*emite/)
})
test('La unicidad impide elegir un elemento de una coordinación',()=>{
 const r=resolver(pregunta,filas([...reglas,'Andén nurpa tanto Luz como Mar','Luz emite Eco','Mar emite Rayo']))
 assert.equal(r.estado,'contradiccion')
 assert.equal(r.valor,null)
})
test('La voz pasiva conserva agente y paciente en una cadena relativa',()=>{
 const r=resolver('Quién es el torbe de Tinta',filas(['El torbe de un diario es quien pintó el retrato de ese diario','El retrato de Tinta es Nube','Nube fue pintado por Ada']))
 assert.equal(r.valor,'Ada')
})
test('Una consulta sin definición local se delega',()=>{
 assert.equal(resolver(pregunta,filas(['Andén nurpa Luz','Luz emite Eco'])),null)
})
