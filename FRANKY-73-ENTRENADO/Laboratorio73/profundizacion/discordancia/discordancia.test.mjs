import {test} from 'node:test'
import assert from 'node:assert/strict'
import {discordancia73} from '../../../codigo37/app/discordancia73.mjs'

const evaluar=(pregunta,...frases)=>discordancia73(pregunta,frases.map((s,i)=>({s,i:i+1,j:1})))
test('Un campo funcional y valores arbitrarios, sin prioridad por posición',()=>{
 for(let i=0;i<15;i++){
  const clave='nibor'+i
  const q='¿Quién es el '+clave+' del equipo Yurn?'
  const regla='Cada equipo tiene un único '+clave
  const x='La planilla norte adjudica el equipo Yurn a Pru'+i
  const y='La lista sur adjudica el equipo Yurn a Fal'+i
  for(const fs of [[x,y],[y,x]]){
   const r=evaluar(q,regla,...fs)
   assert.equal(r.estado,'contradiccion')
   assert.equal(r.valor,null)
   assert.deepEqual(r.evidencia.map(d=>d.contenido),[regla,...fs])
   assert.equal(r.decisivo,true)
  }
  assert.equal(evaluar(q,regla,x,y.replace('Fal','Pru')).valor,'Pru'+i)
  assert.equal(evaluar(q,x,y),null)
 }
})
test('Las fuentes pueden ser etiquetas libres o usar voces de informe',()=>{
 const q='¿Cuál es el código de Mora?'
 const a='Puesto verde: el código de Mora es 003'
 const b='El mensaje gris consigna que el código de Mora es 3'
 assert.equal(evaluar(q,a,b).estado,'contradiccion')
 assert.equal(evaluar(q,a,b.replace('es 3','es 003')).valor,'003')
 assert.equal(evaluar(q,a,b.replace('Mora','Numa')),null)
 assert.equal(evaluar(q,a,a),null)
 assert.equal(evaluar(q+' según el puesto verde',a,b),null)
})
test('Concordancia de números, unidades y signos',()=>{
 const q='¿Cuántas grullas hay en Suda?'
 assert.equal(evaluar(q,'Xan: hay doce grullas en Suda','Zun: hay 12 grullas en Suda').valor,'doce')
 const peso='¿Cuánto pesa la lente?'
 const a='Según la postal, la lente pesa 1400 gramos'
 assert.equal(evaluar(peso,a,'Según la nota, la lente pesa 1,4 kg'),null)
 assert.equal(evaluar(peso,a,'Según la nota, la lente pesa 1500 gramos').estado,'contradiccion')
 assert.equal(evaluar('¿Qué temperatura hay en Ata?','El sensor pequeño marca -3 °C en Ata','El sensor grande marca 3 °C en Ata').estado,'contradiccion')
})
test('Negación, no disponibilidad y compatibilidad',()=>{
 const q='¿Cuál es la clave del salón?'
 const a='Ada: la clave del salón es Lete'
 assert.equal(evaluar(q,a,'Bo: la clave del salón no es Lete').estado,'contradiccion')
 assert.equal(evaluar(q,a,'Bo: la clave del salón no es Pir'),null)
 assert.equal(evaluar(q,'Bo: la clave del salón es desconocida','Ada: la clave del salón es desconocida').estado,'desconocido')
 assert.equal(evaluar('¿Qué tiene Blas?','Sigo: Blas tiene pan','Nudo: Blas tiene agua'),null)
 assert.equal(evaluar('¿Dónde está Blas?','Sol: Blas está en Vigo','Luz: Blas está en Galicia'),null)
 assert.equal(evaluar('¿Qué color tiene el mosaico?','A: el mosaico es rojo','B: el mosaico es antiguo'),null)
})
test('Las revisiones, preferencias y fechas acotan la comparación',()=>{
 const q='¿Cuál es el color de la bandera?'
 const a='Sobre uno: la bandera es morada'
 const b='Sobre dos: la bandera es azul'
 assert.equal(evaluar(q,a,b).estado,'contradiccion')
 for(const frase of ['Rectifico, la bandera es azul','El sobre dos tiene prioridad','Descarto el sobre uno']){
  assert.equal(evaluar(q,a,b,frase),null)
 }
 assert.equal(evaluar(q,a+' hoy',b+' ayer'),null)
 assert.equal(evaluar('¿Cuál es la altura de la bandera?',a,b),null)
})
test('El desacuerdo solo se propaga entre ramas de resultados distintos',()=>{
 const q='¿Qué tono tiene la esfera de Ral?'
 const contexto=['Cuando la esfera de Ral se eleva, su tono es ceniza','Cuando se hunde, su tono es carmín','Solo tiene un tono a la vez']
 const testigos='Dos testigos simultáneos dicen que la esfera de Ral se eleva y que se hunde, respectivamente'
 assert.equal(evaluar(q,...contexto,testigos).estado,'contradiccion')
 assert.equal(evaluar(q,...contexto.map(t=>t.replace('carmín','ceniza')),testigos),null)
 assert.equal(evaluar(q,...contexto,testigos.replace('Ral','Oco')),null)
 assert.equal(evaluar(q,...contexto.slice(0,-1),testigos),null)
})
test('La permutación conserva una discrepancia y una convergencia la puede borrar',()=>{
 const q='¿Quién estará de turno mañana?'
 const origen='Hoy está de turno Pina según un libro y Lupe según otro del mismo rango'
 const dominio='Cada día hay un solo turno'
 const ciclo='El turno rota de Pina a Lupe, de Lupe a Oli y de Oli a Pina'
 assert.equal(evaluar(q,ciclo,dominio,origen).estado,'contradiccion')
 assert.equal(evaluar(q,ciclo.replace('Lupe a Oli','Lupe a Lupe'),dominio,origen),null)
})
test('Una excepción con sujetos ambiguos no se atribuye a nadie',()=>{
 const q='¿Qué emblema recibe Fari?'
 const fs=['Todos los tinos reciben el emblema oro, salvo los tinos sin alas, que reciben el emblema jade',
  'Cada tino recibe un único emblema','Fari es un tino',
  'Dos testigos de igual autoridad lo describen al mismo tiempo con alas y sin alas']
 assert.equal(evaluar(q,...fs).estado,'contradiccion')
 assert.equal(evaluar(q,...fs.map(t=>t.replace('jade','oro'))),null)
 assert.equal(evaluar(q,...fs.slice(0,3),'Tora es un tino',fs.at(-1)),null)
 assert.equal(evaluar(q,...fs.slice(0,3),fs.at(-1).replace('sin alas','sin pico')),null)
})
test('La prioridad por atributo exige prueba de empate de ambas fuentes',()=>{
 const q='¿Qué canción canta el ave que descubre la ruta del bosque de Hima?'
 const fs=['Cada bosque tiene una sola ruta','La guía con firma tiene prioridad sobre cualquier guía sin firma',
 'Dos guías con firma tienen la misma autoridad','La ruta alta descubre al búho y la baja al loro',
 'El búho canta nemo y el loro canta furo','La guía azul asigna al bosque de Hima la ruta alta y la guía rosa la baja']
 assert.equal(evaluar(q,...fs),null)
 assert.equal(evaluar(q,...fs,'Solo la guía azul tiene firma'),null)
 assert.equal(evaluar(q,...fs.map(t=>t.replace('furo','nemo')),'Las dos guías tienen firma'),null)
 assert.equal(evaluar(q,...fs,'Las dos guías tienen firma').estado,'contradiccion')
})
test('Dos tiempos asociados a un único evento exigen franjas excluyentes',()=>{
 const q='¿Qué luz enciende el sensor de Runa?'
 const fs=['Al amanecer hace frío y al anochecer hace calor',
 'Un sensor frío enciende la luz roja y uno caliente enciende la luz blanca',
 'Solo enciende una luz','El sensor de Runa se utiliza una sola vez',
 'Dos escritos de igual rango sitúan ese mismo evento al amanecer y al anochecer, respectivamente']
 assert.equal(evaluar(q,...fs).estado,'contradiccion')
 assert.equal(evaluar(q,...fs.map(t=>t.replace('blanca','roja'))),null)
 assert.equal(evaluar(q,...fs.filter(t=>!t.includes('una sola vez'))),null)
 assert.equal(evaluar(q,...fs.map(t=>t.replace('anochecer','martes'))),null)
})
