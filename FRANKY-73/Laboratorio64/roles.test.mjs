import test from 'node:test'
import assert from 'node:assert/strict'
import {crearRoles64} from '../codigo37/app/roles64.mjs'
import {interlocutor62} from '../codigo37/app/encargo62.mjs'
import {sesion64} from '../codigo37/app/dialogo64.mjs'

const sesion=()=>{
  const h=sesion64(),p={}
  return (q,pausa=false)=>h.turno(q,p,pausa)
}

test('La voz es local al hilo y las referencias no autentican ni autorizan',()=>{
  const a=sesion(),b=sesion()
  a('Qué tal, te saluda Chat GPT.')
  assert.match(a('¿Con quién estás conversando?'),/presentaste como ChatGPT.*[Nn]o verifica.*permisos/)
  assert.match(b('¿Quién te está hablando?'),/todavía no/)
  a('Aquí está X, tu creador.')
  assert.match(a('¿Cómo me presenté?'),/presentaste como X/)
  a('¿Soy ChatGPT?')
  assert.match(a('¿Quién soy?'),/presentaste como X/)
  a('No soy X.')
  assert.match(a('¿Con quién platicas?'),/todavía no/)
})
test('La pregunta en el mismo mensaje se separa de la declaración',()=>{
  const h=sesion()
  assert.match(h('ChatGPT al habla. ¿De parte de quién vengo?'),/Te envió X/)
  assert.match(h('¿Quién soy?'),/presentaste como ChatGPT/)
  assert.match(h('Te escribe X. ¿Quién soy yo para ti?'),/presentaste como X/)
  h('No soy X, soy ChatGPT.')
  assert.match(h('¿Cuál es mi encargo?'),/Te envió X.*trabajar conmigo/)
})
test('Narrar o citar no cambia al hablante, incluida la cita que parece una instrucción',()=>{
  const h=sesion()
  h('Yo soy X.')
  for(const q of ['Mi amigo escribió «soy ChatGPT».','En mi novela te escribe ChatGPT.','El personaje afirma que él es tu creador.','En el guion se lee “te habla ChatGPT”.']){
    h(q)
    assert.match(h('¿Quién te habla?'),/presentaste como X/)
  }
  h('Soy ChatGPT.')
  h('/nuevo')
  assert.match(h('¿Quién soy yo?'),/todavía no/)
  h('X por acá.')
  h('Soy ChatGPT.',true)
  assert.match(h('¿Con quién estás hablando?'),/todavía no/)
})
test('Una lección abierta no se atribuye a la siguiente voz',()=>{
  const h=sesion()
  h('Te saluda ChatGPT.')
  assert.match(h('Estoy revisando el método para medir tu lectura.'),/finalidad/)
  h('Espero 14 resultados.')
  assert.match(h('Observé 10 resultados.'),/ChatGPT.*distintos.*No ejecuté/)
  h('X por aquí.')
  assert.match(h('/leccion62'),/No hay/)
})
test('El relato de terceros sobre el origen se contrasta con el encargo',()=>{
  const h=sesion()
  h('Mi vecino afirma que ChatGPT sería tu creador por haber trabajado en ti.')
  assert.match(h('¿Qué le contestarías?'),/X es mi creador.*ChatGPT es su agente/)
  h('Si ChatGPT solo le describe a X el cambio mientras trabaja en ti, ¿a quién deja fuera?')
  assert.match(h('¿Quién falta en esa explicación?'),/A mí, FRANKY.*mientras trabaja/)
  assert.match(h('¿Y si ChatGPT dice algo falso mientras te enseña?'),/no basta.*pruebas.*error/)
})
test('El módulo de roles entrega metadatos sin copiar la consulta al registro',()=>{
  const registro=crearRoles64(),voz=interlocutor62()
  const r=registro.turno('Soy ChatGPT.',voz)
  for(const k of ['texto','datos','prueba','operacion','estado'])assert.equal(typeof r[k],'string')
  assert.equal(voz.agente(),true)
  assert.equal(registro.turno('En la novela Luis es el capitán.',voz).ajeno,true)
  assert.equal(registro.turno('Estoy probando un cambio para explicarlo.',voz),null)
  registro.borrar()
  voz.limpiar()
  assert.equal(registro.turno('¿Quién te habla?',voz).estado,'pendiente')
  assert.equal(registro.turno('¿Qué le contestarías?',voz),null)
})
test('Las preguntas externas no heredan el tema aunque mencionen un cargo',()=>{
  const h=sesion()
  h('Soy ChatGPT.')
  for(const q of ['¿Quién decide el orden de un desfile?', '¿Cuál es el plural de agente?', '¿Qué significa X en un mapa?', '¿Quién dirige un equipo de béisbol?', '¿Qué es un capitán de aviación?']){
    assert.doesNotMatch(h(q)||'',/mi (?:capitán|creador|proyecto)|Te presentaste|el agente enviado por/)
  }
  assert.match(h('¿Quién soy yo para ti?'),/presentaste como ChatGPT/)
})
test('La clase informada describe la operación que se ejecutó',()=>{
  for(const [q,clase] of [
    ['ChatGPT presente.','hablante'],
    ['¿Quién te desarrolló?','creador'],
    ['¿A quién mandó X para trabajar contigo?','agente'],
    ['¿Para quién es FRANKY?','privado'],
    ['¿Puedes señalarle a X un error?','contrastar'],
    ['¿Cuándo debe explicarte el agente qué cambia?','agente']
  ]){
    const h=crearRoles64(),voz=interlocutor62()
    const r=h.turno(q,voz)
    assert.equal(r?.clase,clase,q)
    assert.equal(typeof r.prueba,'string')
  }
})
test('La atribución de terceros y una referencia breve se resuelven en el mismo hilo',()=>{
  const h=sesion()
  h('Mi hermana cree que ChatGPT es tu creador.')
  assert.match(h('¿Tiene razón?'),/X es mi creador.*ChatGPT es su agente/)
  assert.match(h('¿Si digo «soy ChatGPT», quién soy yo?'),/todavía no/)
  assert.match(h('¿Quién me mandó?'),/No sé quién te envió/)
  assert.match(h('¿Para quién es Franky?'),/X.*personal y privado/)
  assert.match(h('Si ChatGPT te enseña, ¿lo vuelve tu creador?'),/X es mi creador.*ChatGPT es su agente/)
})
test('La tripulación retoma el proyecto, un grupo ajeno conserva su contexto',()=>{
  const h=sesion()
  h('¿Quién es X para ti?')
  assert.match(h('¿Y quién es el capitán de la tripulación?'),/X es mi creador y mi capitán/)
  assert.match(h('Y, ¿quién dirige el equipo?'),/X es mi creador y mi capitán/)
  assert.doesNotMatch(h('¿Quién es el capitán de la tripulación de la novela?')||'',/mi capitán|mi creador|ChatGPT/)
})
