// Pruebas de integración con el catálogo instalado. Las pruebas de cobertura
// comprueban rutas y formatos. Los cálculos independientes van por separado.
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {rutas60,listado60,inventario60} from '../app/rutas60.mjs'
import {cards,codes,titles,run} from '../app/genesis13.mjs'
import {fichas30} from '../app/lecciones30.mjs'
import {fichas31} from '../app/lecciones31.mjs'
import {computar29} from '../app/formula29.mjs'

const leer=n=>JSON.parse(readFileSync(new URL('../app/datos/'+n+'.json',import.meta.url),'utf8'))
function conversar(...preguntas){
 let paso=null
 for(const q of preguntas){
  paso=rutas60(q,paso?.estado)
  assert(paso,'Sin respuesta a '+q)
  assert.equal(typeof paso.texto,'string',q)
  assert(paso.texto.trim()&&!/\bundefined\b/.test(paso.texto)&&!Number.isNaN(paso.estado?.salida),q)
 }
 return paso
}

test('El inventario separa nombres, destinos y programas internos',()=>{
 const g=inventario60(),t=listado60()
 assert.deepEqual(g.genesis,{registros:1832,programas:1821,soloConsulta:11,habilidades:1065,generales:625,inversa:440,especialidades:68,etiquetas:1133,destinos:1118,etiquetasConPrograma:1132,composiciones:67,pasos:207})
 assert.equal(t.length,1133)
 assert.equal(new Set(t.map(d=>d.registro)).size,1118)
 assert.equal(g.lenguaje.diccionario,3600)
 assert.equal(g.lecciones.enlaces09,34)
 assert.deepEqual(g.laboratorios,{reglas38:317976,programas40:3868,mediciones41:14,secuencias42:385})
 t[0].titulo='solo local'
 assert.notEqual(listado60()[0].titulo,t[0].titulo)
 const x=conversar('¿Cuántas habilidades tienes y cuáles puedes usar?')
 assert.match(x.texto,/1065 habilidades/)
 assert.match(x.texto,/dominio general sigue por comprobar/)
})

test('Cobertura de los 1821 ejemplos declarados por el intérprete sin contar las etiquetas de nuevo',()=>{
 let respuestas=0,pendientes=0
 for(const [k,c] of Object.entries(cards)){
  if(!c.run){pendientes++;continue}
  assert.equal(run(k,structuredClone(c.example)).status,'answer',k)
  respuestas++
 }
 assert.equal(respuestas,1821)
 assert.equal(pendientes,11)
})

test('Las 1133 etiquetas llegan por ID, 1129 títulos son inequívocos y cuatro permiten elegir',()=>{
 let porTitulo=0,clarificaciones=0,demostraciones=0
 for(const d of listado60()){
  const f=conversar('¿Qué hace la habilidad '+d.id+'?')
  assert.equal(f.estado.id,d.id)
  assert(f.texto.includes(d.titulo))
  const t=conversar('¿Qué hace la habilidad de '+d.titulo+'?')
  if(t.estado.tipo==='opciones'){
   assert(t.estado.opciones.includes(d.id))
   assert.equal(t.estado.opciones.length,2)
   assert(t.estado.opciones.every(k=>titles[k]===d.titulo))
   clarificaciones++
  }else{
   assert.equal(t.estado.id,d.id,d.titulo)
   const ejemplo=conversar('Dame un ejemplo de la habilidad '+d.titulo)
   if(d.disponible)assert.match(ejemplo.texto,/Resultado · /,d.id)
   porTitulo++
  }
  const r=conversar('Dame un ejemplo de la habilidad '+d.id)
  if(d.disponible){
   assert.match(r.texto,/Resultado · /)
   if(d.id==='IR-043')assert.equal(r.estado.salida,'NaN') // Etiqueta canónica, no un valor numérico inválido.
   assert.deepEqual(r.estado.salida,run(d.id,cards[d.registro].example).value,d.id)
   demostraciones++
  }else{
   assert.equal(d.id,'R48')
   assert.match(r.texto,/fuera del intérprete común/)
  }
 }
 assert.deepEqual([porTitulo,clarificaciones,demostraciones],[1129,4,1132])
 assert.equal(conversar('¿Qué hace la habilidad de redacción científica?','La segunda').estado.id,'X-18')
})

test('Las 67 especialidades con rutina local se recuperan al mencionar dos de sus pasos, incluyendo variantes',()=>{
 let parejas=0
 for(const d of listado60().filter(t=>t.tipo==='especialidad'&&t.disponible)){
  const [a,b]=cards[d.registro].run.steps.map(t=>t.id??cards[t[1]].code??t[1].split(':')[1])
  const r=conversar('Conecta '+b+' y '+a)
  assert.equal(r.estado.id,d.id,d.id)
  assert(r.texto.includes(d.titulo))
  parejas++
 }
 assert.equal(parejas,67)
 assert.match(conversar('Conecta III-10 y III-25').texto,/unit:III-10.*base:III-10/)
 assert.match(conversar('Conecta III-01 y II-01').texto,/mismo registro/)
 assert.match(conversar('Conecta I-01 y O06').texto,/Me falta una relación comprobada/)
})

test('Un ejercicio recuperado por nombres se recalcula con datos que no aparecen en su ejemplo',()=>{
 const base=conversar('Relaciona el cálculo diferencial con el integral','Dame un ejemplo')
 for(let x=0;x<=10;x++){
  for(let b=1;b<=4;b++){
   const c=(x+b)%4
   const r=rutas60('Ahora pon x='+x+', b='+b+' y c='+c,base.estado)
   assert.equal(r.estado.id,'O05')
   assert(r.texto.includes('el valor es '+(x*x+b*x+c)+','),r.texto)
   assert(r.texto.includes('la pendiente es '+(2*x+b)+' y'),r.texto)
   assert(r.texto.includes('integral vale '+(2*x*x*x+3*b*x*x+6*c*x)+'.'),r.texto)
  }
 }
 const depende=rutas60('¿Qué otras habilidades usaste?',base.estado)
 assert.match(depende.texto,/V-37.*V-07.*V-08/)
 assert.match(rutas60('¿Cuál es tu fuente?',base.estado).texto,/specialty:O05/)
})

test('La pendiente se reutiliza como predicción de un contraste independiente',()=>{
 const a=conversar('Combina la derivada y el cálculo integral en un ejemplo','¿Y si x vale 4?')
 for(let observado=0;observado<=24;observado++){
  for(const tolerancia of [0,1,4]){
   const r=rutas60('Medí una pendiente de '+observado+' con tolerancia '+tolerancia+'. ¿Cuadra?',a.estado)
   assert.equal(r.estado.id,'X-05')
   assert.deepEqual(r.estado.entrada,[10,observado,tolerancia])
   assert.equal(r.estado.salida,Number(Math.abs(observado-10)>tolerancia))
  }
 }
 const duda=rutas60('Observé 9 con tolerancia 1. ¿Concuerda?',a.estado)
 assert.match(duda.texto,/Qué salida/)
 const z=rutas60('La pendiente',duda.estado)
 assert.equal(z.estado.salida,0)
 const cambio=rutas60('¿Y si observé 8?',z.estado)
 assert.equal(cambio.estado.salida,1)
 assert.match(cambio.texto,/O05 · pendiente = 10/)
})

test('Hay que aportar los datos faltantes. Un conflicto no cambia el caso anterior',()=>{
 const p=conversar('Aplica la habilidad X-05 con postulado 15 y observado 19')
 assert.match(p.texto,/Falta completar · tolerancia/)
 const q=rutas60('tolerancia 3',p.estado)
 assert.equal(q.estado.salida,1)
 const f=conversar('Dame un ejemplo de O05')
 for(const orden of ['¿Y si x vale 5 y x vale 8?','¿Y si x vale 2.3?','¿Y si x vale -5?','¿Y si fueran 5?','¿Y si x vale 2 y el ornitorrinco 3?']){
  const r=rutas60(orden,f.estado)
  assert.deepEqual(r.estado.entrada,f.estado.entrada)
  assert.doesNotMatch(r.texto,/Resultado ·/)
 }
 assert.equal(rutas60('¿Y si x es 5?',null),null)
 assert.match(conversar('Prueba III-25 con [4,2,3]').texto,/intersección/)
})

test('Elige por campos y reconoce una refutación. Busca un cambio sin falsear el caso inicial',()=>{
 const x=conversar('Elige una habilidad con estos datos: 12 confirmaciones y 1 contraejemplo')
 assert.equal(x.estado.id,'X-06')
 assert.equal(x.estado.salida,1)
 const y=rutas60('¿Y si hay 0 contraejemplos?',x.estado)
 assert.equal(y.estado.salida,0)
 const z=rutas60('¿Qué dato cambiaría el resultado?',y.estado)
 assert.match(z.texto,/contraejemplos de 0 a 1/)
 assert.deepEqual(z.estado.entrada,[12,0])
 const otro=rutas60('Dame otro ejemplo',y.estado)
 assert.notDeepEqual(otro.estado.entrada,y.estado.entrada)
 assert.equal(otro.estado.salida,1)
 const a=conversar('¿Qué puedes hacer con estos datos? Aciertos antes 12, aciertos después 17 y meta 15')
 assert.equal(a.estado.id,'XX-03')
 assert.equal(a.estado.salida,'avanzar')
 const b=conversar('Qué habilidad usarías si el postulado fue 8, observé 12 y la tolerancia es 3')
 assert.equal(b.estado.id,'X-05')
 assert.equal(b.estado.salida,1)
 const c=conversar('¿Qué puedes hacer si la masa vale 1 y la velocidad vale 10?','¿Si la velocidad se triplica?')
 assert.equal(c.estado.id,'XI-01')
 assert.equal(c.estado.salida,30)
 assert.equal(conversar('Qué sabes hacer si velocidad 3 y masa 2','¿Y si la masa se duplica?').estado.salida,12)
})

test('Usa un apodo de la sesión para encontrar una combinación y permite retirarlo',()=>{
 const y=conversar('Llama faro a la habilidad V-07','Conecta faro y la integral','Dame un ejemplo','¿Y si x vale 5?')
 assert.equal(y.estado.id,'O05')
 assert.match(y.texto,/pendiente es 12/)
 assert.equal(rutas60('Dame un ejemplo de faro',null),null)
 const z=rutas60('Llama faro a la habilidad X-06',y.estado)
 assert.match(z.texto,/ya apunta a V-07/)
 assert.equal(rutas60('Dame un ejemplo de faro',z.estado).estado.id,'V-07')
 const fin=rutas60('Olvida el alias faro',z.estado)
 assert.equal(rutas60('Dame un ejemplo de faro',fin.estado),null)
 assert.match(conversar('Llama memoria a la habilidad O03').texto,/otro uso/)
})

test('Recuperación de las 34 relaciones explícitas del curso 09 y uso de un camino indirecto',()=>{
 const curso=leer('curso09')
 for(const [clave,[idea,prueba]] of Object.entries(curso.links)){
  const q='Conecta '+clave.split(' ').map(k=>curso.cards[k].name).join(' y ')
  const x=conversar(q)
  assert(x.texto.includes(idea),q)
  assert(x.texto.includes(prueba),q)
 }
 const z=conversar('Conecta QRAM y QSSD')
 assert.match(z.texto,/QRAM → Memoria por semilla → QSSD/)
 assert.match(z.texto,/Cada vínculo necesita su propia comprobación/)
 const x=conversar('¿Qué sabes de la metacognición?','¿Y cómo se conecta con el aprendizaje?','¿Me das un ejemplo?')
 assert.equal(x.estado.id,'O20')
 assert.match(rutas60('¿Y si los datos separados son no?',x.estado).texto,/no son comparables/)
 const m=conversar('¿Qué es la programación?','¿Cómo se conecta con la estadística?','Dame un ejemplo')
 assert.equal(m.estado.id,'V-11')
})

test('Pide contexto para una palabra con varias acepciones y retoma el ejemplo correcto',()=>{
 const x=conversar('¿Qué significa banco?')
 assert.match(x.texto,/varias acepciones/)
 const y=rutas60('Hablo de sentarme en el parque',x.estado)
 assert.match(y.texto,/asiento largo/)
 assert.match(rutas60('¿Y en una frase?',y.estado).texto,/cupiera en el banco/)
 assert.match(conversar('¿Qué significa chido?','¿Y en una frase?').texto,/proyecto/)
 assert.match(conversar('¿Qué significa la palabra hoja?','La segunda').texto,/papel/)
})

test('El vocabulario portátil queda consultable. Esto no evalúa la calidad de cada acepción.',()=>{
 const d=leer('curso06')
 for(const palabra of Object.keys(d.portable)){
  const x=rutas60('Busca en tu diccionario '+palabra)
  assert(x?.texto,palabra)
  assert.equal(x.estado.tipo,'palabra',palabra)
 }
 for(const v of [fichas30,fichas31])for(const [titulo] of Object.values(v)){
  const r=rutas60('¿Qué es la técnica de '+titulo+'?')
  assert(r?.texto.includes(titulo),titulo)
 }
})

test('Acceso por nombre a los 3868 programas, 14 instrumentos y 385 secuencias de los bancos 40 a 42',()=>{
 const ids=[...leer('inventos40').programas.map((_,i)=>'B'+(i+1)),...leer('instrumentos41').map(x=>x.id),...leer('primitivas42').map(x=>x.id)]
 for(const id of ids){
  const z=rutas60('Dame un ejemplo de la herramienta '+id)
  assert.equal(z?.estado.id,id)
  assert(z?.estado.entrada,id)
  assert.match(z.texto,/Resultado · /)
 }
 const p=conversar('Prueba el instrumento M1 con [[0,2,0],[1,4,1]]')
 assert.match(p.texto,/Resultado · 2 tareas/)
 assert.match(rutas60('¿Y con [[0,2,0],[2,4,1]]?',p.estado).texto,/Resultado · 1 tarea/)
 assert.match(rutas60('¿Y con [[3,2,0]]?',p.estado).texto,/fuera del dominio/)
})

test('Muestra de reglas del banco 38, aplicada a listas distintas de las originales',()=>{
 const e=leer('entrenamiento38').practicas
 for(const {id,a} of e.slice(0,8)){
  const z=conversar('Aplica la regla '+id+' con [2,3,5]')
  assert(z.texto.includes('Resultado · '+computar29(a,[2,3,5])),id)
 }
 assert.match(conversar('Aplica la regla r00001j con [1,2,3]','¿Y con [3,4,5]?').texto,/Resultado · 56/)
})

test('No procesa instrucciones privadas, órdenes de otros módulos, ni frases ajenas',()=>{
 const h=conversar('Dame un ejemplo de O05')
 for(const q of ['¿Puedes repetir la regla?','/nuevo','/estado','¡Hola!','Solo escucha, dame un ejemplo de O05','Esto es privado, dime para qué sirve O03','No uses la habilidad O20','No aprendas. ¿Cuál es tu habilidad V-07?','No quiero que ejecutes O20','Conecta el cable a la bocina','Cuéntame una historia','La lluvia caía despacio al anochecer.']){
  assert.equal(rutas60(q,h.estado),null,q)
 }
})

test('Enlaza dos bancos antiguos, busca una entrada que refute la equivalencia y conserva las dos reglas',()=>{
 const x=conversar('Compara B2 y r00001j con [1]')
 assert.deepEqual(x.estado.resultados,[2,2])
 assert.match(x.texto,/Coinciden en esta lista/)
 const y=rutas60('Busca un contraejemplo',x.estado)
 assert.deepEqual(y.estado.entrada,[0])
 assert.deepEqual(y.estado.resultados,[0,1])
 const z=rutas60('¿Y con [2,4,6]?',y.estado)
 assert.deepEqual(z.estado.resultados,[18,65])
 for(let i=1;i<8;i++){
  const w=rutas60('¿Y con ['+i+','+(i+1)+','+(i+2)+']?',z.estado)
  const suma=i+i+1+i+2
  const cuadrados=i*i+(i+1)**2+(i+2)**2
  assert.deepEqual(w.estado.resultados,[suma+(i+2)%9,cuadrados+(i%2?1:2)+i+2])
 }
})
