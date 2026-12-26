import test from 'node:test'
import assert from 'node:assert/strict'
import {transferir60 as resolver} from '../app/transferir60.mjs'
const ley=(nombre,f)=>({nombre,fallo:null,ajuste:[1,2,3].map(x=>[x,f(x)]),controles:[4,5].map(x=>[x,f(x)])})
const a=ley('rayo',x=>2*x+1),b=ley('lago',x=>x*x),leyes=[a,b]
test('Identifica una composición sin dar los nombres y conserva el orden',()=>{
 const r=resolver('6→169, 7→225, 8→289. ¿Para 9?',leyes)
 assert.match(r.texto,/361.*rayo → lago/)
 assert.match(resolver('¿Y con 10?',leyes,r.estado).texto,/441/)
 assert.match(resolver('¿Cómo lo hiciste?',leyes,r.estado).texto,/x²/)
 assert.match(resolver('Usa lago y luego rayo con 9',leyes).texto,/163/)
 assert.match(resolver('lago(rayo(9))',leyes).texto,/361/)
})
test('No toma evidencia de la predicción y detiene las suspendidas',()=>{
 const {estado}=resolver('6→169, 7→225. ¿Y con 9?',leyes)
 const otras=[a,{...b,fallo:[6,37]}]
 assert.match(resolver('¿Y con 10?',otras,estado).texto,/no está activa/)
 assert.match(resolver('6→169, 7→225. ¿Para 8?',otras).texto,/Ninguna/)
 assert.match(resolver('Usa rayo y luego lago para 8',[a,{...b,controles:[]}]).texto,/dos controles/)
 assert.equal(resolver('La distancia es de 45 metros y hay 30 cajas',leyes),null)
 assert.equal(resolver('Aprende la regla delta: 1→3, 2→5, 3→7',leyes),null)
 assert.equal(leyes[0].controles.length,2)
})
test('Pregunta por una entrada que separe candidatos y mantiene el objetivo',()=>{
 const c=ley('mar',x=>x+1)
 const d=ley('ola',x=>x*x+1)
 const z=resolver('0→1, 1→2. ¿Para 9?',[c,d])
 assert.match(z.texto,/Encajan/)
 const control=z.estado.espera
 const r=resolver('Para '+control+' da '+(control+1),[c,d],z.estado)
 assert.match(r.texto,/Predigo 10/)
})
