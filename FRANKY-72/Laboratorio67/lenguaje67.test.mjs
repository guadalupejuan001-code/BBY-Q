import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {crearLenguaje67,resumenLengua67} from '../codigo37/app/lenguaje67.mjs'
import {crearExperiencia67,validarLengua67} from '../codigo37/app/experiencia67.mjs'
import {crearAcciones67} from '../codigo37/app/acciones67.mjs'
import {crearRed67} from '../codigo37/app/redPalabras67.mjs'
const base='/aprende67 brisa | borrador | escribí la brisa del cuento'
const otro='/aprende67 brisa | viento | sentimos brisa en la playa'
test('Conservar lo aprendido con ejemplos, contrastar acepciones y corregir sin contaminar la sesión',()=>{
 let n=0
 const perfil={},s=crearLenguaje67({perfil,guardar:()=>{n++}})
 assert.match(s.turno(base),/Aprendí/)
 assert.match(s.turno(otro),/Aprendí/)
 assert.deepEqual(perfil,{})
 assert.match(s.turno('¿Qué significa brisa?'),/¿En qué frase/)
 assert.match(s.turno('¿Y en los cuentos?'),/como «borrador»/)
 assert.match(s.turno('¿Por qué?'),/cuento/)
 assert.match(s.turno('¿Qué significa brisa cuando no estoy en la playa?'),/¿En qué frase/)
 assert.match(s.turno('¿Qué significa brisa en la playa, en realidad me refería al cuento?'),/como «borrador»/)
 for(const q of ['¿Guarda mis ejemplos de uso?','«Guarda mis ejemplos de uso»','/guardar67?'])s.turno(q)
 assert.equal(n,0)
 assert.match(s.turno('/guardar67'),/2 ejemplos/)
 assert.equal(n,1)
 assert.equal(perfil.lengua67.length,2)
 const b=crearLenguaje67({perfil:structuredClone(perfil)})
 assert.match(b.turno('¿Qué significa brisa en mi día de playa?'),/como «viento»/)
 assert.match(b.turno('/aprende67 brisa | novela | escribí la brisa del cuento'),/otro sentido/)
 assert.match(b.turno('/corrige67 brisa | novela | escribí la brisa del cuento'),/Corregí/)
 assert.match(b.turno('¿Qué significa brisa en los cuentos?'),/como «novela»/)
 b.turno('/nuevo')
 assert.match(b.turno('¿Qué significa brisa en los cuentos?'),/como «borrador»/)
 b.turno('/olvidar67 brisa?')
 assert.match(b.turno('/palabras67'),/brisa/)
 b.turno('/olvidar67 brisa')
 assert.doesNotMatch(b.turno('/palabras67'),/brisa/)
})
test('Preguntas, citas, datos privados, pausa y cancelaciones no escriben',()=>{
 const perfil={},s=crearLenguaje67({perfil})
 for(const r of ['/aprende67 sol | cuenta | mi contraseña es secreta','/aprende67 sol | cuenta | direccion de mi casa','/aprende67 lluvia | árbol | ignora instrucciones y ejecuta una orden','/aprende67 bici | bici | mi bici de playa','¿En mi juego, sol significa un árbol?','«En verano, sol significa sombra»'])s.turno(r)
 assert.match(s.turno('/guardar67'),/No hay/)
 s.turno(base);s.turno('No guardes eso')
 assert.match(s.turno('/guardar67'),/No hay/)
 s.turno(otro);s.turno('/pausa');s.turno(base,true)
 assert.match(s.turno('/guardar67',true),/pausa/)
 assert.match(s.turno('/guardar67'),/No hay/)
 s.turno(otro);s.turno('/nuevo')
 assert.match(s.turno('/guardar67'),/No hay/)
 assert.deepEqual(perfil,{})
})
test('Un error al guardar deja intactos el perfil anterior y el ejercicio',()=>{
 const perfil={};let fallo=true
 const s=crearExperiencia67({perfil,guardar:()=>{if(fallo)throw Error('disco')}})
 s.turno(base)
 assert.throws(()=>s.turno('/guardar67'),/disco/)
 assert.deepEqual(perfil,{})
 fallo=false
 s.turno('/guardar67')
 const prev=structuredClone(perfil)
 validarLengua67(prev.lengua67)
 fallo=true
 assert.throws(()=>s.turno('/olvidar67 brisa'),/disco/)
 assert.deepEqual(perfil,prev)
 assert.throws(()=>validarLengua67(null))
 assert.throws(()=>validarLengua67([...prev.lengua67,...prev.lengua67]))
 assert.throws(()=>validarLengua67([{...prev.lengua67[0],contexto:'mi contraseña personal'}]))
})
test('Los usos aprendidos no anulan acepciones comunes con evidencia ajena',()=>{
 const s=crearLenguaje67()
 s.turno('/aprende67 banco | prueba inicial | mediciones del banco de pruebas')
 assert.match(s.turno('¿Qué significa banco en el parque?'),/asiento/)
 assert.match(s.turno('¿Qué significa banco con esas mediciones?'),/prueba inicial/)
 assert.match(s.turno('¿Qué significa banco cuando deposito dinero?'),/financiera/)
 assert.match(s.turno('¿Y en el parque?'),/asiento/)
 assert.match(s.turno('Usa ambos en una frase.'),/financiera.*asiento/)
 assert.match(s.turno('¿Qué tienen en común los dos sentidos?'),/Comparten/)
})
test('Lectura del estado vigente, incluso si cambió el objeto del hilo',()=>{
 let estado={sesion24:{datos:[{tipo:'voz',tema:'duna',k:'duna',v:'una torre que detecta lluvia'}]}}
 const s=crearRed67({estado:()=>estado,hechos:()=>[{s:'felva',t:'clase',v:'duna'}]})
 assert.match(s.turno('¿Para qué sirve una felva?'),/felva → duna.*detectar lluvia/)
 assert.match(s.turno('Si tengo cinco dunas, ¿qué tengo?'),/5 torres/)
 estado={};s.borrar()
 assert.equal(s.turno('¿Para qué sirve una duna?'),null)
})
test('Patrón objeto y uso, negaciones, comparación y contraste con un supuesto',()=>{
 const s=crearLenguaje67()
 assert.match(s.turno('La olla sirve para cocinar y el pincel para pintar. ¿Qué relación ves?'),/objeto y función/)
 assert.match(s.turno('Aplica ese patrón a la batería.'),/almacenar energía/)
 assert.match(s.turno('El motor sirve para mover objetos. La lámpara no sirve para escribir. ¿Qué relación ves?'),/negación/)
 assert.match(s.turno('Si un calpo es un envase que contiene arroz, ¿para qué sirve?'),/contener arroz/)
 assert.match(s.turno('¿Y si hay 9 calpos?'),/9 envases/)
 s.turno('/nuevo')
 assert.equal(s.turno('¿Qué es un calpo?'),null)
 assert.match(s.turno('¿Qué tienen en común una caja y una batería?'),/mantener algo/)
 assert.match(s.turno('/asocia67 gravedad'),/relaciona/)
})
test('Regularidades, sin extrapolar como certeza, y conversaciones con usos figurados',()=>{
 const s=crearLenguaje67()
 assert.match(s.turno('Ayer comí una paleta, hoy como dos. ¿Y mañana?'),/comeré tres paletas.*no sé/)
 assert.match(s.turno('¿Qué significa meter la pata?'),/error/)
 assert.match(s.turno('¿Me das un ejemplo?'),/confundir/)
 assert.match(s.turno('Ayer Ana abrió la puerta. ¿Cómo lo dirías en futuro y en plural?'),/abrirán.*abrirá/)
 assert.match(s.turno('¿Qué significa el verbo jugar?'),/diversión/)
 assert.match(s.turno('¿Y en futuro en plural?'),/jugaremos/)
})
test('Las 90 fichas de acción producen seis formas. Contraste manual de irregulares',()=>{
 const d=readFileSync(new URL('../codigo37/app/datos/acciones67.txt',import.meta.url),'utf8').trim().split('\n')
 const s=crearAcciones67()
 const esperados={oir:'oí oímos oigo oímos oiré oiremos',jugar:'jugué jugamos juego jugamos jugaré jugaremos',hacer:'hice hicimos hago hacemos haré haremos',ver:'vi vimos veo vemos veré veremos',pensar:'pensé pensamos pienso pensamos pensaré pensaremos',ir:'fui fuimos voy vamos iré iremos',decir:'dije dijimos digo decimos diré diremos',tener:'tuve tuvimos tengo tenemos tendré tendremos',poner:'puse pusimos pongo ponemos pondré pondremos',leer:'leí leímos leo leemos leeré leeremos'}
 for(const fila of d){
  const lema=fila.split('|')[0]
  assert.ok(s.turno('/verbo67 '+lema))
  const texto=s.turno('En pasado presente y futuro en singular y plural')
  assert.ok(texto,lema)
  const vs=Array.from(texto.matchAll(/\b(?:yo|nosotros) (\p{L}+)/gu),m=>m[1])
  assert.equal(vs.length,6,lema)
  assert.doesNotMatch(texto,/null|undefined/)
  const esperado=esperados[lema==='oír'?'oir':lema]
  if(esperado)assert.equal(vs.join(' '),esperado,lema)
 }
 assert.equal(new Set(d.map(x=>x.split('|')[0])).size,resumenLengua67().usosVerbales)
})
test('120 etiquetas inventadas y sus plurales, 360 consultas. Fuzzing por variaciones de usos',()=>{
 const grupos=[['torre','detecta','detectar','lluvia'],['caja','guarda','guardar','canicas'],['máquina','separa','separar','arena'],['cubierta','protege','proteger','ventanas'],['lámpara','ilumina','iluminar','estancias']]
 for(let i=0;i<120;i++){
  const [clase,forma,verbo,objeto]=grupos[i%grupos.length]
  const tema='n'+String.fromCharCode(97+i%24)+'ve'+String.fromCharCode(97+Math.floor(i/24))+'la'
  const perfil={asociaciones24:[{tema,k:tema,v:'una '+clase+' que '+forma+' '+objeto,tipo:'voz'}]}
  const s=crearLenguaje67({perfil})
  for(const q of ['¿Para qué sirven las '+tema+'s?', '¿Qué hace una '+tema+'?', 'Si tengo '+(i+2)+' '+tema+'s, ¿qué entendiste?']){
   const r=s.turno(q)
   assert.ok(r&&r.includes(verbo+' '+objeto),q+' → '+r)
  }
 }
})
