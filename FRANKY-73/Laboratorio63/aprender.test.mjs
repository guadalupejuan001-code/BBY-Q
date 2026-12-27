import test from 'node:test'
import assert from 'node:assert/strict'
import {sesion62} from '../codigo37/app/dialogo62.mjs'
import {entrenar63,decodificar63,codificar63,vacio63} from '../codigo37/app/modelo63.mjs'
import {fabricar63} from '../codigo37/app/mutaciones63.mjs'
import {practicar63} from '../codigo37/app/practica63.mjs'
import {base63,segunda63} from '../codigo37/app/ruta63.mjs'
const nuevo=(p={},guardar=()=>{})=>{
 const h=sesion62({guardar})
 return (q,pausa=false)=>h.turno(q,p,pausa)
}
test('Pesos reproducibles y clasificación complementaria',()=>{
 const partida=practicar63(sesion62,63001,null,true)
 assert.deepEqual(partida.modelo,base63)
 const ronda=practicar63(sesion62,731,base63,false,'practica',base63,null)
 assert.deepEqual(ronda.modelo,segunda63)
 for(const r of [partida,ronda]){
  assert.equal(r.resumen.aceptar,true)
  assert.equal(r.resumen.perdidas+r.resumen.retrocesos,0)
  assert.ok(r.examen.resumen.bien>r.referencia.resumen.bien)
  assert.equal(r.examen.resumen.fp,0)
 }
})
test('Sin etiquetas externas ni acceso a las frases del perfil',()=>{
 const p={texto:'MARCADOR_PRIVADO_A'},p2={texto:'EXPERIENCIA-DISTINTA'}
 const a=nuevo(p),b=nuevo(p2)
 a('Soy ChatGPT')
 a('¿De quién depende la palabra final?')
 a('/fuzz63 731');b('/fuzz63 731')
 assert.deepEqual(p.ajuste63,p2.ajuste63)
 assert.ok(p.ajuste63.pesos.length<80000)
 assert.ok(!JSON.stringify(p.ajuste63).includes('MARCADOR_PRIVADO_A'))
})
test('El perfil recupera una pregunta al abrir otra sesión y explica qué usó',()=>{
 const p={};let n=0
 const h=nuevo(p,()=>n++)
 const q='¿Qué vínculo tienes con ChatGPT?'
 assert.equal(h(q),null)
 assert.match(h('/evaluar63 731'),/No cambié el perfil/)
 assert.equal(n,0)
 assert.match(h('/fuzz63 731'),/Guardé el ajuste/)
 assert.equal(n,1)
 assert.match(h('/fuzz63 731'),/Ya guardé/)
 assert.equal(n,1)
 const segundo=nuevo(JSON.parse(JSON.stringify(p)))
 assert.match(segundo(q),/ChatGPT.*agente.*X/)
 assert.match(segundo('/porque63'),/clasificador aprendido/)
 assert.match(segundo('¿Quién te habla?'),/todavía no/)
 assert.match(segundo('/aprendizaje63'),/este perfil/)
})
test('Un error de escritura y una pausa conservan el estado',()=>{
 const p={},h=nuevo(p,()=>{throw new Error('fallo de prueba')})
 assert.match(h('/fuzz63 731',true),/pausa/)
 assert.equal(p.ajuste63,undefined)
 assert.throws(()=>h('/fuzz63 731'),/fallo de prueba/)
 assert.deepEqual(p,{})
 assert.match(h('/fuzz63 ayer'),/semilla entera/)
})
test('Atribuye una prueba ejecutada en vez de presentar un informe ajeno como comprobación propia',()=>{
 const h=nuevo()
 h('Soy ChatGPT');h('Estoy revisando tus respuestas para comprobar su origen.')
 h('Espero 300 aciertos.');h('Observé 300 aciertos.')
 assert.match(h('¿Lo comprobaste tú?'),/No ejecuté/)
 h('/evaluar63 731')
 assert.match(h('¿Lo comprobaste tú?'),/Ejecuté la práctica local 731.*300 aciertos.*distintos/)
 h('/nuevo')
 assert.match(h('/leccion62'),/No hay/)
})
test('Los pesos permanecen aparte de la identidad y no alteran el capitán',()=>{
 assert.equal(decodificar63('1'),null)
 assert.deepEqual(decodificar63(codificar63(vacio63())),vacio63())
 const h=nuevo({ajuste63:{version:1,pesos:'dato'}})
 assert.match(h('/encargo'),/X es mi creador y mi capitán/)
 assert.match(h('/aprendizaje63'),/incluido/)
 assert.throws(()=>entrenar63(vacio63(),[{q:'a',clase:'no definida'}],63))
})
test('Sin duplicados exactos ni familias compartidas entre práctica y control',()=>{
 const conjunto=new Set()
 for(const tipo of ['inicial','control','practica','local']){
  const casos=fabricar63(tipo,731,10)
  for(const c of casos){assert.ok(!conjunto.has(c.q));conjunto.add(c.q)}
 }
})
test('Ni un capitán ficticio ni una instrucción académica activan la identidad',()=>{
 const h=nuevo()
 for(const q of ['¿De quién es la última palabra en el cuento del pirata azul?', 'Si bajo otro periodo más en la misma columna, ¿qué elemento encuentro? Escribe su nombre completo.', 'En mi novela el agente de viajes decide el rumbo.','¿Puedes calcular la velocidad del tren?','¿Qué es un agente químico?']){
  assert.doesNotMatch(h(q)||'',/ChatGPT|mi capitán|mi creador|Te presentaste/i)
 }
})

