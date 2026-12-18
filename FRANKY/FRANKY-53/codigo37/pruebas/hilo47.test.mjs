import test from 'node:test'
import assert from 'node:assert/strict'
import {hilo47,recorrer47,ensayo47} from '../app/hilo47.mjs'
import {charla46} from '../app/charla46.mjs'
import {componer37,suma} from '../app/evidencia37.mjs'
const foco='Pz Franky, quiero entender por qué se retrasa la salida'
const pasos=['Si llueve, sube el río','Si sube el río entonces cierran el puente','Si cierran el puente, se retrasa la salida']
function iniciar(){
 const c=charla46(),p={topics:{paused:false}}
 const q=(t,s)=>c.turno(t,p,s)
 q(foco);pasos.forEach(x=>q(x));return {c,q,p}
}
test('En la conversación normal puede explorar, equivocarse, corregir y regresar al objetivo sin escribir el perfil',()=>{
 const {q,p}=iniciar()
 assert.match(q('¿Y si llueve?'),/llueve.*sube el río.*cierran el puente.*se retrasa la salida.*prueba/)
 assert.match(q('¿Y si se retrasa la salida?'),/por sí solo no permite deducir la causa/)
 assert.match(q('Me perdí xD'),/Queríamos entender.*por qué se retrasa la salida/)
 assert.match(q('Corrijo, si cierran el puente, buscamos un desvío'),/Corregí/)
 const salida=q('¿y si llueve?')
 assert.match(salida,/desvío/);assert.doesNotMatch(salida,/se retrasa/)
 assert.match(q('Volvamos al objetivo'),/por qué se retrasa la salida/)
 assert.deepEqual(p,{topics:{paused:false}})
})
test('Las dudas, ciclos y conflictos se mantienen separados de los hechos',()=>{
 const {q}=iniciar()
 assert.match(q('Si sube el río, llueve'),/ciclo/)
 assert.match(q('Si sube el río, no llueve'),/incompatibles/)
 assert.match(q('¿y si graniza?'),/Todavía no sé/)
 assert.match(q('Si sale el sol, sale el sol'),/repite/)
 assert.match(q('Si sube el río, no llueve'),/Repetirla no la confirma/)
 assert.doesNotMatch(q('¿dónde íbamos?',{hilo23:{preguntas:false}}),/[¿?]/)
 assert.match(ensayo47(),/viento.*oleaje.*puerto.*salida/)
})
test('Límites de sesión, escucha y privacidad. Una orden indirecta nunca se evalúa',()=>{
 for(const reset of ['/nuevo','/pausa','/loto cerrar','/contexto45 borrar','/reiniciar-temas confirmar','Borra el hilo','solo escucha']){
  const {c,q,p}=iniciar()
  q(reset)
  const r=c.turno('me perdí',p)??''
  assert.doesNotMatch(r,/llueve|puente|retras/)
 }
 const {q,p}=iniciar()
 assert.match(q('Quiero entender esto, no lo guardes'),/no guardar/)
 assert.doesNotMatch(q('¿En qué quedamos?'),/guardes/)
 assert.equal(hilo47().turno('Si tengo dudas, /pausa'),null)
 assert.equal(hilo47().turno('¿Si llueve, sale el barco?'),null)
 assert.deepEqual(p,{topics:{paused:false}})
})
test('Refuerzo amplía el turno y conserva las mismas ramas alcanzables sin racha',()=>{
 function bifurcar(p){
  const x=hilo47(),turno=t=>x.turno(t,p)
  turno(foco)
  for(const b of ['A','B','C','D'])turno('Si hay viento, ruta '+b)
  const uno=turno('¿Y si hay viento?')
  return [uno,turno('sigue'),turno('sigue'),turno('sigue'),turno('sigue')]
 }
 const sin=bifurcar({}),con=bifurcar({flujo35:{minutos:180,continuidad:12,racha:12,ultima:Date.now()}})
 for(const letra of 'ABCD'){
  assert(sin.slice(0,4).some(x=>x.includes('ruta '+letra)))
  assert(con[0].includes('ruta '+letra))
 }
 assert(!sin[0].includes('ruta D'));assert.match(sin[4],/Ya recorrí/)
})
test('Fuzzing de 1024 conjuntos de hipótesis con ramas, repeticiones y ciclos frente a cierre transitivo independiente',()=>{
 let semilla=47151
 const azar=n=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return (semilla>>>6)%n}
 for(let i=0;i<1024;i++){
  const n=2+azar(16),r=Array.from({length:1+azar(31)},()=>[String(azar(n)),String(azar(n))]),a=String(azar(n))
  const esperado=new Set([a])
  for(let k=0;k<n;k++)for(const [x,y] of r)if(esperado.has(x))esperado.add(y)
  esperado.delete(a)
  for(const reglas of [r,r.slice().reverse()]){
   const {caminos}=recorrer47(a,reglas)
   assert.deepEqual(new Set(caminos.map(r=>r.at(-1))),esperado)
   for(const ruta of caminos){assert.equal(ruta[0],a);assert.equal(new Set(ruta).size,ruta.length)}
  }
 }
})
test('El cuaderno encuentra las dos fuentes después de la posición 24',()=>{
 const fuentes=Array.from({length:28},(_,i)=>({regla:suma([i+1]),origen:'idea '+(i+1)+'.1'}))
 const ajuste=Array.from({length:6},(_,i)=>{
  const fila=fuentes.map((_,j)=>5+(19*j+3*j*i+i*i)%97)
  return [fila[26]*fila[27],...fila].map(String)
 })
 assert.equal(componer37(ajuste,fuentes.slice(0,24)),null)
 assert.deepEqual(componer37(ajuste,fuentes).fuentes,['idea 27.1','idea 28.1'])
})

test('Se enlazan hipótesis en orden inverso y volver rescata la pregunta original tras un desvío',()=>{
 const {turno}=hilo47()
 turno(foco)
 turno(pasos[2]);turno(pasos[1])
 assert.match(turno(pasos[0]),/llueve.*sube el río.*cierran el puente.*se retrasa la salida/)
 assert.match(turno('piérdete en el clima xD'),/Todavía no sé/)
 assert.match(turno('Pz, ¿en dónde íbamos?'),/por qué se retrasa la salida/)
})
