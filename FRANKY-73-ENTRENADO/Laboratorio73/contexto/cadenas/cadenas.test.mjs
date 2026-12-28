// Ejemplos nuevos de desarrollo. Se evalúa el razonador sin el arbitraje.
import test from 'node:test'
import assert from 'node:assert/strict'
import {cadenaContextual73} from '../../../codigo37/app/razonarCadenaContextual73.mjs'
function ensayo(filas,q,previa){
 return cadenaContextual73(q,filas.map((s,k)=>({s,i:k+1,j:1})),previa)
}
function probar(r,valor,turnos){
 assert.equal(r?.valor,valor,r?.texto)
 assert.equal(r.estado,'hipotesis')
 assert.deepEqual(r.evidencia.map(e=>e.turno).sort(),turnos)
 assert.ok(r.evidencia.every(e=>e.contenido&&e.metodo&&e.clausula===1))
}
function desconocido(r,pista){
 assert.equal(r?.estado,'desconocido',r?.texto)
 assert.equal(r.valor,null)
 assert.equal(r.confianza,0)
 assert.match(r.texto,/Falta información.*¿.+\?$/u)
 assert.match(r.pregunta,pista)
}

test('el cambio de nombre, valor y orden conserva la prueba',()=>{
 for(const nombre of ['Tana','Kión','R14'])for(const tono of ['malva','azafrán']){
  const frases=['Todo narve es un trupón','Cada trupón lleva un disco de color '+tono,nombre+' es un narve','Aro es un manul']
  for(const lista of [frases,[frases[2],frases[0],frases[1],frases[3]]]){
   const q='¿De qué color es el disco que lleva '+nombre+'?'
   const r=ensayo(lista,q)
   probar(r,tono,[1,2,3])
   assert.ok(r.decisivo)
   for(let i=0;i<3;i++)assert.equal(ensayo(lista.filter((_,j)=>i!==j),q)?.valor??null,null)
  }
 }
})

test('las condiciones se ligan a un único individuo',()=>{
 const mundo=['Todo dardo pesado lleva una cinta','Cada dardo con una cinta va al sector de Rul','El dardo de Ina es pesado','El dardo de Sur es ligero']
 probar(ensayo(mundo,'¿A qué sector va el dardo de Ina?'),'Rul',[1,2,3])
 desconocido(ensayo(mundo,'¿A qué sector va el dardo de Sur?'),/pesado/i)
})
test('un alias sirve también para unir premisas',()=>{
 const mundo=['La máquina de Jana se llama Oria','Todo gurín lleva un broche','Oria es un gurín']
 probar(ensayo(mundo,'¿Qué lleva la máquina de Jana?'),'broche',[1,2,3])
})
test('posición anidada sin cambiar de objeto ni confundir niveles',()=>{
 const mundo=['El mural está en la sala de Nox','La sala de Nox está en la sede de Ama','La sede de Ama está en la ciudad de Bae','La sala de Bix está en la ciudad de Sol']
 probar(ensayo(mundo,'¿En qué ciudad está el mural?'),'Bae',[1,2,3])
 desconocido(ensayo(mundo.slice(0,2),'¿En qué ciudad está el mural?'),/Ama/)
})
test('se pide una condición anterior, sin dar por cierta la conclusión',()=>{
 const mundo=['Si el tambor vibra, la aguja gira','Si la aguja gira, la lámpara emite luz verde','El tambor vibra']
 const q='¿De qué color es la luz que emite la lámpara?'
 probar(ensayo(mundo,q),'verde',[1,2,3])
 desconocido(ensayo(mundo.slice(0,2),q),/tambor vibra/)
 const c=ensayo([...mundo,'El tambor no vibra'],q)
 assert.equal(c?.estado,'contradiccion')
 assert.equal(c.valor,null)
 assert.deepEqual(c.evidencia.map(e=>e.turno).sort(),[1,2,3,4])
})
test('una negación debe estar expresada',()=>{
 const regla='Si no hay humo y el motor gira, se activa la señal blanca'
 const q='¿Qué señal se activa en Tiri?'
 desconocido(ensayo([regla,'El motor gira'],q),/no hay humo/)
 probar(ensayo([regla,'El motor gira','No hay humo en Tiri'],q),'blanca',[1,2,3])
})
test('no combina condiciones situadas en distintos sitios',()=>{
 const regla='Cuando hay brisa y hay lluvia, se levanta la señal verde'
 const q='¿Qué señal se levanta en Miro?'
 const m=[regla,'Hay brisa en Miro','Hay lluvia en Piro']
 desconocido(ensayo(m,q),/lluvia/)
 probar(ensayo([...m,'Hay lluvia en Miro'],q),'verde',[1,2,4])
})
test('no convierte una regla circular en evidencia',()=>{
 const m=['Si la rueda gira, la cinta vibra','Si la cinta vibra, la rueda gira','Si la rueda gira, la pantalla muestra un árbol']
 desconocido(ensayo(m,'¿Qué muestra la pantalla?'),/vibra|gira/)
})
test('referencia nominal con una sola entidad y un significado local',()=>{
 const m=['«Dof» significa «balde»','En el taller hay un solo balde','El balde contiene serrín','La vasija contiene arroz']
 probar(ensayo(m,'¿Qué contiene el dof del taller?'),'serrín',[1,2,3])
 desconocido(ensayo([m[0],m[1],m[3]],'¿Qué contiene el dof del taller?'),/dof/)
})
test('un color no se deduce de la forma, la sustancia ni otra entidad',()=>{
 const m=['El inó tiene forma de arco','La tapa del inó es de color naranja']
 desconocido(ensayo(m,'¿De qué color es el inó?'),/color/)
})
test('otra pregunta puede elidir el predicado',()=>{
 const m=['Todo duma come avena','Luna es un duma','Roa come trigo']
 probar(ensayo(m,'¿Y Luna?','¿Qué come Roa?'),'avena',[1,2])
})
test('varios resultados posibles no autorizan elegir el último',()=>{
 const m=['Todo mozo lleva una llave','Cada mozo lleva un botón','Kori es un mozo']
 desconocido(ensayo(m,'¿Qué lleva Kori?'),/llave.*botón/)
})
test('no ignora reservas, negaciones o hipótesis en la pregunta',()=>{
 for(const f of ['Quizá Kori es un mozo','Kori no es un mozo','Kori se parece a un mozo','Puede que Kori sea un mozo']){
  assert.equal(ensayo([f,'Todo mozo lleva una llave'],'¿Qué lleva Kori?')?.valor??null,null)
 }
 assert.equal(ensayo(['Kori es un mozo','Todo mozo lleva una llave'],'¿Qué lleva Kori si es juez?'),null)
})
test('controles de tamaño y separación entre historias',()=>{
 assert.equal(cadenaContextual73('¿Qué lleva Cora?',Array(25).fill({s:'Cora lleva un ramo'})),null)
 assert.equal(ensayo(['Cora lleva un ramo'],'¿Qué lleva Cora?').valor,'ramo')
 assert.equal(ensayo([],'¿Qué lleva Cora?'),null)
})
test('dos versiones incompatibles con sujeto compartido',()=>{
 const m=['Los partes se contradicen','Lía asegura que el tren va hacia el puerto y Doro afirma que va hacia la playa']
 const r=ensayo(m,'¿Hacia dónde va el tren?')
 assert.equal(r?.estado,'contradiccion')
 assert.match(r.pregunta,/puerto.*playa/)
 assert.equal(ensayo(m,'¿Qué lleva el tren?'),null)
})
test('dos nombres para un único referente no fuerzan una elección',()=>{
 const r=ensayo(['La sonda se llama Vel','La sonda se llama Kel','Vel lleva una cinta'],'¿Qué lleva la sonda?')
 assert.equal(r?.valor??null,null)
})
test('contención concreta, referencia y localización forman una sola prueba',()=>{
 const m=['El arcón contiene la llave de Loa','El arcón está en el taller de Aim']
 probar(ensayo(m,'¿En qué taller está la llave de Loa?'),'Aim',[1,2])
 const n=['Ada es artesana','Ella guarda una aguja']
 probar(ensayo(n,'¿Qué guarda Ada?'),'aguja',[1,2])
})
test('una generalización débil no autoriza una conclusión universal',()=>{
 for(const x of ['No todos','Casi todos','Normalmente todos']){
  const r=ensayo([x+' los dumas llevan una pluma','Alba es un duma'],'¿Qué lleva Alba?')
  assert.equal(r?.valor??null,null)
 }
})
