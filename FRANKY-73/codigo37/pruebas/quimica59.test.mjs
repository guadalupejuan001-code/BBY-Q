import test from 'node:test'
import assert from 'node:assert/strict'
import {conceptosQuimica59 as conceptos,resolverQuimica59 as leer,continuarQuimica59 as continuar} from '../app/quimica59.mjs'

function leerDato(q){
 const x=leer(q)
 assert.ok(x?.respuesta,q+' → '+JSON.stringify(x))
 for(const p of ['tema','metodo','respuesta','fuente'])assert.ok(typeof x[p]==='string'&&x[p].length,q)
 assert.match(x.fuente,/^https:\/\//u)
 assert.ok(Array.isArray(x.datos)&&x.datos.length,q)
 assert.doesNotMatch(x.respuesta,/undefined|NaN|Infinity|\[object Object\]/)
 return x
}
function numero(q,esperado,unidad){
 const x=leerDato(q)
 assert.ok(Number.isFinite(x.valor)&&Math.abs(x.valor-esperado)<=Math.max(1,Math.abs(esperado))*1e-10,q+' → '+JSON.stringify(x))
 if(unidad)assert.equal(x.unidad,unidad,q)
 return x
}
function sinRespuesta(q){
 const x=leer(q)
 assert.ok(x===null||typeof x.duda==='string'&&!x.respuesta,q+' → '+JSON.stringify(x))
}
test('59 · vocabulario químico con conceptos, ejemplos propios, relaciones y referencias',()=>{
 assert.ok(conceptos.length>=50)
 assert.equal(new Set(conceptos.map(x=>x.id)).size,conceptos.length)
 assert.equal(new Set(conceptos.map(x=>x.nombre)).size,conceptos.length)
 for(const c of conceptos){
  assert.match(c.id,/^qui-[a-z-]+$/)
  assert.equal(leer('¿Qué es '+c.nombre+'?'),null,'Conservar la ruta conceptual para '+c.nombre)
  assert.equal(c.area,'quimica')
  assert.ok(c.alias.length&&c.conexiones.length>=2)
  assert.ok(c.explicacion.length>50&&c.ejemplo.length>20&&c.limite.length>20,c.id)
  assert.match(c.fuente,/^https:\/\/(?:doi.org\/10.1351\/goldbook\.|www.nist.gov\/|iupac.org\/|openstax\.org\/books\/chemistry-2e\/)/u)
 }
})
test('59 · 118 números atómicos distintos y vuelta por símbolo, sin inventar pesos',()=>{
 const nombres=new Set(),simbolos=new Set()
 let conPeso=0
 for(let z=1;z<=118;z++){
  const id=leerDato('¿Qué elemento tiene número atómico '+z+'?')
  const m=id.respuesta.match(/^([\p{L}]+) \(([A-Z][a-z]?)\)/u)
  assert.ok(m,id.respuesta);nombres.add(m[1]);simbolos.add(m[2])
  const nom=m[1].toLowerCase()
  numero('¿Cuál es el número atómico de '+nom+'?',z)
  const simbolo=leerDato('¿Qué elemento tiene el símbolo '+m[2]+'?')
  assert.equal(simbolo.respuesta,id.respuesta)
  const valor=leerDato('¿Cuál es el peso atómico de '+nom+'?')
  if(valor.valor===undefined)assert.match(valor.respuesta,/no asigna/)
  else {assert.ok(valor.valor>0);conPeso++}
 }
 assert.deepEqual([nombres.size,simbolos.size,conPeso],[118,118,84])
 numero('¿Cuántos elementos contiene la tabla periódica?',118)
 sinRespuesta('¿Qué elemento tiene número atómico 119?')
})
test('59 · carga electrónica, nucleones e isótopos sin redondear el peso estándar',()=>{
 numero('¿Cuántos electrones tiene Mg²⁺?',10,'electrones')
 numero('¿Cuántos electrones tiene Cl⁻?',18,'electrones')
 numero('¿Cuántos protones tiene el hidrógeno?',1,'protones')
 numero('¿Cuántos neutrones hay en el carbono-13?',7,'neutrones')
 numero('¿Cuántos neutrones hay en C-14?',8,'neutrones')
 assert.match(leerDato('¿En qué grupo está el sodio?').respuesta,/grupo 1\./)
 assert.match(leerDato('¿Cuál es el símbolo químico del potasio?').respuesta,/Potasio \(K\)/)
 for(const q of ['¿Cuántos neutrones hay en el carbono?','¿Cuántos neutrones hay en C-3?','¿Cuántos electrones tiene el ion aluminio?',
 '¿Cuántos electrones tiene un átomo neutro de Na⁺?','¿Cuántos electrones tiene H²⁺?'])sinRespuesta(q)
})
test('59 · case sensible en las fórmulas y masa molar con agrupaciones, sales hidratadas y subíndices',()=>{
 for(const [f,valor] of [['H₂O',18.015],['NaCl',58.44],['CO',28.01],['Co',58.933],['Mg(OH)2',58.319],
 ['C₆H₁₂O₆',180.156],['Al2(SO4)3',342.132],['Ca₃(PO₄)₂',310.174],['CaSO₄·2H₂O',172.164],['el agua',18.015],['oxígeno molecular',31.998]])
  numero('Calcula la masa molar de '+f,valor,'g/mol')
 numero('¿Cuál es la masa molecular de H2O?',18.015,'u')
 numero('¿Cuál es la masa molecular relativa de H2O?',18.015,'adimensional')
 assert.match(leerDato('¿Cuál es la fórmula empírica de C6H12O6?').respuesta,/CH2O/)
 assert.match(leerDato('¿Cuál es la fórmula química del agua?').respuesta,/H2O/)
 assert.match(leerDato('¿Qué es NaCl?').respuesta,/cloruro de sodio/)
})
test('59 · grupos variables, composición, conteo elemental y multiplicidades',()=>{
 for(let k=2;k<21;k++){
  const formula='C'+k+'H'+(2*k+2)
  numero('¿Cuántos átomos hay en '+formula+'?',3*k+2,'átomos')
  numero('¿Cuántos átomos de carbono hay en '+(k+1)+' moléculas de '+formula+'?',k*(k+1))
  numero('Masa molar de '+formula,k*12.011+(2*k+2)*1.008,'g/mol')
 }
 numero('¿Cuántos átomos de oxígeno hay en tres moléculas de dióxido de carbono?',6)
 numero('¿Cuántos átomos de hidrógeno hay en 3 H2O?',6)
 numero('¿Cuántos átomos hay en 2H2O?',6)
 numero('¿Cuántos átomos de O hay en Ca₃(PO₄)₂?',8)
 numero('¿Cuántos átomos hay en Al2(SO4)3?',17)
 numero('¿Cuántos átomos tiene una molécula de glucosa?',24)
 numero('¿Cuántos átomos hay en [Ca(OH)2]2?',10)
 numero('¿Cuántos elementos distintos hay en la glucosa?',3)
 numero('¿Cuántos átomos de carbono hay en el agua?',0)
})
test('59 · ida y vuelta entre masa y cantidad, decimal, mg, kg y masa molar suministrada',()=>{
 for(const [f,M] of [['agua',18.015],['NaCl',58.44],['H2O',18.015],['glucosa',180.156]]){
  for(const n of [0,0.125,0.5,3,11.5]){
   const m=n*M
   numero('¿Cuántos gramos corresponden a '+n+' mol de '+f+'?',m,'g')
   numero('¿Cuántos moles hay en '+m+' g de '+f+'?',n,'mol')
  }
 }
 numero('¿Cuántos moles tengo en 36 gramos de agua si M=18 g/mol?',2,'mol')
 numero('¿Cuántos moles hay en 18,015 mg de H₂O?',0.001,'mol')
 numero('¿Cuántos moles hay en 0,05844 kg de NaCl?',1,'mol')
 numero('¿Cuántos miligramos hay en 0.3 mol de agua?',5404.5,'mg')
 numero('¿Cuántos gramos son dos moles de sustancia con masa molar de 35 g/mol?',70,'g')
 numero('¿Qué masa molar resulta de 12 g para 3 mol?',4,'g/mol')
})
test('59 · constante de Avogadro aplicada al tipo de entidad solicitado',()=>{
 const A=6.02214076e23
 numero('¿Cuántas moléculas hay en medio mol de CO2?',A/2,'moléculas')
 numero('¿Cuántas partículas hay en dos moles?',2*A)
 numero('¿Cuántos átomos hay en un mol de agua?',3*A)
 numero('¿Cuántos átomos de oxígeno hay en dos moles de agua?',2*A)
 numero('¿Cuántos moles de átomos hay en 4 moles de H₂O?',12,'mol')
 numero('¿Cuántos moles hay en 6.02214076 × 10²³ moléculas?',1,'mol')
 numero('¿Cuántos moles hay en 3,01107038e23 moléculas?',0.5,'mol')
 sinRespuesta('¿Cuántas moléculas hay en un mol de NaCl?')
})
test('59 · concentración, cantidad y volumen final con unidades coherentes',()=>{
 for(let k=1;k<=8;k++){
  numero('¿Qué molaridad tienen '+k+' moles en '+(100*k)+' mL de solución?',10,'mol/L')
  numero('¿Cuántos moles hay en '+k+' L de solución 0,25 M?',k/4,'mol')
  numero('¿Qué volumen tiene una solución 2 M con '+k+' mol?',k/2,'L')
 }
 numero('¿Cuál es la concentración molar de 29.22 g de NaCl en 500 ml de solución?',1,'mol/L')
 numero('¿Cuántos gramos de NaCl hay en 250 mL de solución 0.5 M?',7.305,'g')
 numero('Molaridad de 5 mmol en 200 mL de disolución',0.025,'mol/L')
 numero('¿Cuántos moles por litro son 2 moles en 3 litros?',2/3,'mol/L')
 numero('¿Cuántos mL de disolución con concentración 2 M contienen 1 mol?',500,'mL')
 sinRespuesta('¿Cuál es la molaridad de 2 moles en 1 litro de agua?')
 sinRespuesta('¿Cuál es la molaridad si hay 1 mol en 0 mL de disolución?')
})
test('59 · el pH se basa en actividad o en un supuesto explícito de dilución ideal',()=>{
 numero('¿Cuál es el pH si la actividad de H⁺ es 1 × 10⁻⁵?',5)
 assert.match(numero('¿Qué pH corresponde a [H+] = 1e-6 M?',6).respuesta,/ideal/)
 for(const q of ['pH con [H+] = 0 M','pH con [H+] = -2 M','pH con [H+] = 1 M','pH con [H+] = 0.001'])sinRespuesta(q)
})
test('59 · fórmulas inválidas e incompletas, entradas incompatibles y preguntas fuera de área',()=>{
 for(const f of ['Ca(OH','Xx2','H0O','H-2O','C(2O)','Mg[]O','Tc','Ca(]','H2O + NaCl','H2O y NaCl','C0004','(OH)0','C1.5H2','('.repeat(24)+'O'+')'.repeat(24),'agua salada','oxígeno'])sinRespuesta('Calcula la masa molar de '+f)
 for(const q of ['¿Cuántos moles hay en -2 g de agua?','¿Cuántos moles tengo en 1/2 g de agua?','¿Cuántos moles tengo en 30 gramos?','¿Cuántos moles corresponden a 5 g de agua y 10 g de azúcar?',
 '¿Cuántos gramos hay en 1 mol de sustancia?','¿Cuántas moléculas hay en 2 litros de gas?','¿Cuántos moles son 2 g si M=0 g/mol?'])sinRespuesta(q)
 for(const q of ['¿Qué es el mol?','¿Qué es la masa molar?','¿Qué es una molécula?','¿Qué es pH?','¿Cómo calculo la velocidad?',
 '¿Cuántas manzanas tengo?','¿En qué grupo está Diego?','¿Cuántos gramos pesan tres cocos?','¿Qué elementos hay en mi lista?',
 'Recuerda que mol es una palabra inventada.','En mi juego el oxígeno tiene 5 protones.','/ayuda59',null,{},'H'.repeat(600)])assert.equal(leer(q),null,JSON.stringify(q))
})

test('59 · no convertir magnitudes incompatibles ni ocultar datos que contradicen la especie',()=>{
 for(const q of [
  '¿Cuántos átomos hay en 2 L de agua?',
  '¿Cuántos átomos contiene un metro de agua?',
  '¿Cuántos átomos hay en 2s de agua?',
  '¿Cuántos átomos hay en 2 m de agua?',
  '¿Cuántos átomos hay en 100 ºC de H2O?',
  '¿Cuántas moléculas hay en 2 g/L de agua?',
  '¿Cuántos moles hay en 5 gramos de agua y 12 amperios?',
  '¿Cuántos moles hay en 5 kg de agua y 2 segundos?',
  '¿Cuántos moles hay en 1 Mg de agua?',
  '¿Cuántos moles hay en 2 M de solución?',
  '¿Cuántos moles de oxígeno hay en 18 g de agua?',
  '¿Cuántos gramos de carbono hay en 2 mol de CO2?',
  '¿Cuántos gramos hay en 2 mol de NaCl y 2 litros de solución 0.3 M?',
  '¿Cuántos moles hay en 3 gramos de agua si M=90 g/mol?',
  '¿Cuál es la masa molar de glucosa y NaCl?',
  '¿Qué masa molar de 1 kg/mol Tc?',
  '¿Cuál es el pH si la actividad de H⁺ es 0.0001 g?',
  '¿Qué pH corresponde a [H+] = 1e-6 m?',
  '¿Cuál es el período de rotación de Mercurio?'
 ])sinRespuesta(q)
})
test('59 · distinguir grupos, períodos, tabla completa y conteos por átomo',()=>{
 assert.match(numero('¿Qué elementos hay en el grupo 18 de la tabla periódica?',7,'elementos').respuesta,/He, Ne, Ar, Kr, Xe, Rn, Og/)
 numero('¿Cuántos elementos hay en el período 4 de la tabla periódica?',18)
 numero('¿Cuántos elementos hay en el grupo 1?',7)
 for(const q of ['¿Qué elementos hay en el período 8 de la tabla periódica?','¿Qué elementos hay en el grupo 3?','¿Cuántos protones tienen tres átomos de carbono?'])sinRespuesta(q)
})

function conversar(...preguntas){
 let anterior=null
 return preguntas.map(q=>{
  const r=continuar(q,anterior)??leer(q)
  assert.ok(r?.respuesta,q+' → '+JSON.stringify(r))
  anterior={q,r}
  return r
 })
}
test('59 · clasificación por evidencia y contraste de rasgos',()=>{
 assert.match(leerDato('Dos núcleos poseen igual número de protones y diferente cantidad de neutrones. ¿Qué son?').respuesta,/isótopos.*protones.*número atómico.*masa/)
 sinRespuesta('¿Son isótopos dos átomos con distintos protones e iguales neutrones?')
 assert.match(leerDato('En un enlace los átomos comparten dos pares de electrones. ¿Cómo se llama?').respuesta,/covalente doble/)
 assert.match(leerDato('¿Qué tipo de mezcla es una con composición uniforme?').respuesta,/homogénea/)
 assert.match(leerDato('Una mezcla tiene sedimento. ¿Qué tipo es?').respuesta,/heterogénea/)
 assert.match(leerDato('En la fórmula, ¿qué expresa la cifra inferior derecha del símbolo?').respuesta,/subíndice.*átomos/)
})
test('59 · números de nucleones, de protones y de neutrones en ambos sentidos',()=>{
 for(let z=4;z<=19;z++){
  const n=z+2,a=z+n
  numero('Si un núcleo posee '+n+' neutrones y '+z+' protones, ¿cuál es su número de masa?',a)
  numero('Con número de masa '+a+' y '+n+' neutrones, ¿qué número atómico le corresponde?',z)
  numero('Si hay '+n+' neutrones y el número másico vale '+a+', ¿cuántos protones tiene?',z)
  numero('¿Cuántos neutrones contiene el núcleo si su número atómico es '+z+' y tiene número másico '+a+'?',n)
 }
 sinRespuesta('Un núcleo tiene número másico 8 y 9 neutrones. ¿Cuál es su número atómico?')
 sinRespuesta('El carbono tiene número másico 12 y número atómico 9. ¿Cuántos neutrones tiene?')
})
test('59 · fracciones y porcentajes en masa con orden y unidades diferentes',()=>{
 numero('¿Qué porcentaje en masa hay con 2 g de soluto en 0.08 kg de solución?',2.5,'%')
 numero('De 80 gramos de mezcla, 2 gramos son sal. Calcula la fracción en masa.',0.025,'adimensional')
 sinRespuesta('¿Qué porcentaje en masa suponen 500 mg de azúcar en 20 mg de mezcla?')
 sinRespuesta('¿Qué porcentaje en masa son 9 g de sal y 80 g de harina?')
 sinRespuesta('¿Qué porcentaje en masa hay con 7 g de soluto y 20 mL de solución?')
})
test('59 · respetar los valores molares locales y el alcance de los paréntesis',()=>{
 numero('Para Mg(OH)2 toma O = 16, Mg = 24 y H = 1 en g/mol. Calcula su masa molar.',58,'g/mol')
 numero('Si usamos Ca=40 g/mol, C=12 g/mol y O=16 g/mol, ¿cuál es la masa molar de CaCO3?',100,'g/mol')
 numero('Si la masa molar de mi muestra es 8 g/mol, ¿cuántos moles hay en 46 g?',5.75,'mol')
 sinRespuesta('Para Mg(OH)2 toma O=16 y Mg=24 en g/mol. Calcula su masa molar.')
 sinRespuesta('Para CO2 usa C=12, C=14 y O=16 en g/mol. Calcula la masa molar.')
})
test('59 · contar átomos en moléculas, grupos y fórmulas repetidas',()=>{
 for(let n=2;n<=10;n++){
  numero('Cuento '+n+' moléculas de C2H6. ¿Cuántos átomos veo?',8*n)
  numero('¿Cuántos átomos de carbono tienen '+n+' moléculas de C2H6?',2*n)
  numero('¿Cuántos átomos de oxígeno hay en '+n+' unidades de fórmula de Mg(OH)2?',2*n)
  numero('Si repito la fórmula de Al2(SO4)3 '+n+' veces, ¿cuántos átomos hay?',17*n)
  for(const par of [[n+' moléculas de C2H6','5 moléculas de CO2'],['5 moléculas de CO2',n+' moléculas de C2H6']])
   numero('Dibujé '+par.join(' y ')+'. ¿Cuántos átomos de carbono hay?',n*2+5)
 }
 sinRespuesta('¿Cuántos átomos hay en 2.3 moléculas de CO2 y 3 moléculas de agua?')
})
test('59 · retener el compuesto y volver a elegir el elemento que se pregunta',()=>{
 const r=conversar('¿Cuántos átomos de carbono tiene C2H6?', '¿Cuántos átomos de hidrógeno hay en cinco moléculas iguales?', '¿Y cuántos átomos de carbono en cuatro de esas moléculas?')
 assert.equal(r[0].valor,2)
 assert.equal(r[1].valor,30)
 assert.equal(r[2].valor,8)
 assert.equal(continuar('¿Qué pasa con mis ahorros?',{q:'¿Cuántos átomos hay en CO2?',r:r[0]}),null)
})
test('59 · concentración en masa, cambio de volumen y límites de unidad',()=>{
 const r=conversar('Con 6 gramos de soluto en 750 mL de solución, calcula la concentración en gramos por litro.', 'Con la misma masa y 3 L de volumen final, ¿cuál es la nueva concentración?')
 assert.deepEqual(r.map(x=>[x.valor,x.unidad]),[[8,'g/L'],[2,'g/L']])
 numero('¿Cuál es la concentración en mg/L de 1 g de soluto en medio litro de solución?',2000,'mg/L')
 sinRespuesta('¿Qué concentración en g/L corresponde a 5 g de sal en 1 L de agua?')
 sinRespuesta('¿Qué concentración en g/L tienen 5 moles en 2 litros?')
 sinRespuesta('¿Qué concentración en g/L hay con 5 g en 0 L de solución?')
})
test('59 · dirección de los cambios de estado y de los recorridos por tabla',()=>{
 const fases=conversar('¿Cómo se denomina el paso de sólido a gas?', '¿Y al revés?')
 assert.match(fases[0].respuesta,/sublimación/)
 assert.match(fases[1].respuesta,/deposición/)
 assert.match(leerDato('¿Cómo se llama el cambio de vapor a líquido?').respuesta,/condensación/)
 sinRespuesta('¿Qué diferencia hay entre el estado sólido y el líquido?')
 const ruta=conversar('¿Qué elemento está en la tabla periódica en el grupo 17 del quinto período?', 'Subo dos filas sin salir del grupo.', '¿Y si avanzo a la derecha una columna?')
 assert.match(ruta[0].respuesta,/([YI])odo/)
 assert.match(ruta[1].respuesta,/Cloro/)
 assert.match(ruta[2].respuesta,/Argón/)
 assert.equal(continuar('Subo dos filas.',null),null)
})

