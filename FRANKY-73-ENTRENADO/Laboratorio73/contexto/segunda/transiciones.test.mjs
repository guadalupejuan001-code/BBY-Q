import test from 'node:test'
import assert from 'node:assert/strict'
import {transicionesRelato73} from '../../../codigo37/app/transicionesRelato73.mjs'

const evaluar=(q,...ss)=>transicionesRelato73(q,ss.map((s,i)=>({s,i:1+Math.floor(i/2),j:i%2+1})))
function comprobar(r,valor,indices){
 assert.equal(r?.valor,valor,r?.texto)
 assert.equal(r.estado,'hipotesis')
 assert.ok(r.confianza>0&&r.decisivo)
 assert.deepEqual(r.evidencia.map(e=>2*(e.turno-1)+e.clausula),indices)
 assert.ok(r.evidencia.every(e=>e.metodo&&e.contenido))
}
function falta(r,foco,estado='desconocido'){
 assert.equal(r?.estado,estado,r?.texto)
 assert.equal(r.valor,null)
 assert.equal(r.confianza,0)
 assert.match(r.pregunta,foco)
}

test('cada impulso mueve varias posiciones y el ciclo admite vueltas completas',()=>{
 const q='¿Qué posición señala el disco?'
 const m=['El ciclo es: Vía, Ñora, Miel, Liz y otra vez Vía','Cada impulso hace avanzar dos posiciones','El disco empieza en Ñora']
 for(const n of [0,1,2,3,10,1000000001]){
  const r=evaluar(q,...m,'Recibe '+n+' impulsos')
  comprobar(r,n%2?'Liz':'Ñora',[1,2,3,4])
 }
 falta(evaluar(q,...m),/impulso/)
 falta(evaluar(q,...m.slice(0,2),'Recibe siete impulsos'),/posición.*inicio/)
})

test('la función dirigida puede tener una cola y un bucle sin recorrer toda la tabla',()=>{
 const q='¿Qué figura queda al final?'
 const tabla='Cada pulso cambia la figura según la tabla: M pasa a N, N a P, P a N y J a K'
 const inicio='La figura inicial es M'
 comprobar(evaluar(q,inicio,'Se registran ocho pulsos',tabla),'P',[1,2,3])
 falta(evaluar(q,'La figura inicial es J','Hay dos pulsos',tabla),/K/)
 falta(evaluar(q,inicio,'Hay dos pulsos',tabla+', N a U'),/N/,'contradiccion')
})

test('se eligen las transformaciones en el orden indicado por el relato',()=>{
 const q='¿De qué color acaba el cristal?'
 const m=['Al girar, el cristal mate se vuelve rojo y el cristal liso se vuelve gris',
  'Al rodar, el cristal mate se vuelve liso y el cristal rojo se vuelve azul',
  'El cristal empieza en mate']
 comprobar(evaluar(q,...m,'Primero gira y después rueda'),'azul',[1,2,3,4])
 comprobar(evaluar(q,...m,'Primero rueda y después gira'),'gris',[1,2,3,4])
 falta(evaluar(q,...m.slice(0,2),'Primero rueda y después gira'),/color.*inicio/)
 falta(evaluar(q,...m),/orden/)
 assert.equal(evaluar('¿De qué color acaba la arena?',...m,'Primero rueda y después gira'),null)
 falta(evaluar(q,...m,'Primero gira y después gira'),/rojo/)
})

test('el traspaso conserva la fuente de cada eslabón y detecta la unicidad',()=>{
 const q='¿Quién la tiene después del segundo pase?'
 const m=['Amal empieza con la cinta','Dora la pasa a Pol','Elo la pasa a Jen','Amal pasa la cinta a Elo']
 comprobar(evaluar(q,...m),'Jen',[1,3,4])
 falta(evaluar(q,...m,'Amal la pasa a Dora'),/Amal/)
 falta(evaluar(q,...m,'Amal la pasa a Dora','Cada participante pasa la cinta a una sola persona'),/Amal/,'contradiccion')
})

test('las rutas se siguen en el sentido declarado',()=>{
 const q='Si parto de Sira y recorro dos puentes, ¿adónde llego?'
 const m=['De Niro sale un puente hacia Brea','De Sira sale un puente hacia Niro']
 comprobar(evaluar(q,...m),'Brea',[1,2])
 falta(evaluar(q,m[1]),/Niro/)
 falta(evaluar(q,...m,'De Niro sale un puente hacia Rom'),/Niro/)
})

test('se respetan los límites de la consulta y las premisas dudosas',()=>{
 const m=['Cada pulso cambia la figura según esta tabla: M pasa a T y T a J','La figura inicial es M','Recibe dos pulsos']
 const q='¿Qué figura queda al final?'
 for(const otra of ['¿Qué persona queda al final?','¿Dónde está mi libro?','¿Qué figura cree Ana que queda al final?'])assert.equal(evaluar(otra,...m),null)
 assert.equal(evaluar(q,...m,...Array(22).fill('Rosa corre')),null)
 assert.equal(evaluar(q,...m.slice(0,2),'Quizás recibe dos pulsos'),null)
})

test('admite un desplazamiento explícito sin inventar una frecuencia',()=>{
 const m=['La rueda sigue el ciclo: Niebla, Álamo y Río','Al principio estaba en Río','Avanza dos posiciones']
 comprobar(evaluar('¿En qué posición queda la rueda?',...m),'Álamo',[1,2,3])
})
