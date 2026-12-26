// node Laboratorio64/ciencia.mjs > Pruebas64/ciencia.json
// Pruebas reproducibles del módulo aislado. No se comunica con el chat ni toca el perfil.
import assert from 'node:assert/strict'
import {crearCiencia64} from '../codigo37/app/ciencia64.mjs'
import {elemento60} from '../codigo37/app/quimica59.mjs'

const semilla=640317
let estado=semilla
const entero=n=>((estado=(Math.imul(estado,1664525)+1013904223)>>>0)>>>8)%n
const elige=a=>a[entero(a.length)]
const cuenta={},muestras=[]
function prueba(serie,preguntas,criterios){
 const s=crearCiencia64(),respuestas=[]
 for(const [i,q] of preguntas.entries()){
  if(q===null){s.borrar();continue}
  const r=s.turno(q)
  const criterio=criterios[i],detalle=JSON.stringify({preguntas,i,r,esperado:String(criterio)})
  if(criterio===null)assert.equal(r,null,detalle)
  else{
   assert(r&&Object.keys(r).length===5,detalle)
   for(const k of ['texto','operacion','datos','prueba','estado'])assert(typeof r[k]==='string'&&r[k].trim(),detalle)
   assert(['recuperado','deducido','pendiente'].includes(r.estado),detalle)
   if(typeof criterio==='function')assert(criterio(r),detalle)
   else assert.match(r.texto,criterio,detalle)
  }
  respuestas.push(r?.texto??null)
 }
 const c=(cuenta[serie]??={casos:0,turnos:0})
 c.casos++;c.turnos+=respuestas.length
 if(c.casos<=2)muestras.push({serie,preguntas,respuestas})
}
// Oráculo de símbolos independiente de la lectura de nombres, con referencias de grupo y período.
const simbolos=('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Nb Mo Tc Ru Rh Pd Ag Cd In Sn Sb Te I Xe Cs Ba La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu Hf Ta W Re Os Ir Pt Au Hg Tl Pb Bi Po At Rn Fr Ra Ac Th Pa U Np Pu Am Cm Bk Cf Es Fm Md No Lr Rf Db Sg Bh Hs Mt Ds Rg Cn Nh Fl Mc Lv Ts Og').split(' ')
assert.equal(simbolos.length,118)
const ejemplos=[
 ['carbono',14,2],['hierro',8,4],['azufre',16,3],['oro',11,6],['hidrógeno',1,1],['oxígeno',16,2],
 ['sodio',1,3],['cloro',17,3],['argón',18,3],['helio',18,1],['neón',18,2],['plata',11,5],
 ['bromo',17,4],['potasio',1,4],['calcio',2,4],['litio',1,2],['magnesio',2,3],['zinc',12,4]
]
for(const [i,sim] of simbolos.entries()){
 const z=i+1,e=elemento60(z)
 assert.equal(e.sim,sim)
 const patron=new RegExp('\\b'+sim+'\\b')
 prueba('Símbolo y protones',[
  elige(['¿Qué elemento es ','¿Qué elemento representa ','En la tabla periódica, ¿qué elemento corresponde a '])+sim+'?',
  '¿Cuántos protones tiene?', '¿Y el símbolo de '+e.nombre+'?'
 ],[r=>r.texto.toLowerCase().includes(e.nombre),new RegExp('\\b'+z+' prot[oó]n'),patron])
 prueba('Número e identidad',['¿Qué elemento tiene '+z+' protones?'],[patron])
 const otro=1+(z+entero(117))%118
 prueba('Contradicción',['¿Es verdad que '+e.nombre+' tiene '+otro+' protones?'],[r=>r.estado==='deducido'&&r.texto.includes('no coinciden')&&r.texto.includes('('+sim+')')&&r.texto.includes('('+simbolos[otro-1]+')')])
}
for(let i=0;i<300;i++){
 const [a,g1,p1]=elige(ejemplos),[b,g2,p2]=elige(ejemplos.filter(x=>x[0]!==a))
 const grupo=entero(2),eje=grupo?'grupo':'período',v1=grupo?g1:p1,v2=grupo?g2:p2
 const inicio=elige(['¿A qué '+eje+' pertenece '+a+'?','¿Cuál es el '+eje+' de '+a+'?'])
 const seguimiento=elige(['¿Y el '+b+' pertenece al mismo '+eje+'?','¿El '+b+' está en ese mismo '+eje+'?'])
 prueba('Posiciones y comparación',[inicio,seguimiento],[new RegExp(eje+' '+v1+'\\b'),r=>r.estado==='deducido'&&r.texto.startsWith(v1===v2?'Sí.':'No.')])
}
for(const [a,b,directo,inverso] of [
 ['líquido','gas',/vaporización/,/condensación/],['hielo','vapor',/sublimación/,/deposición/],
 ['sólido','líquido',/fusión/,/solidificación/],['vapor','líquido',/condensación/,/vaporización/]
]){
 for(const forma of ['¿Y al revés?','¿Y el proceso inverso?','¿Cómo se llama el cambio contrario?']){
  prueba('Fases y reversión',['¿Cómo se llama el paso de '+a+' a '+b+'?',forma,forma],[directo,inverso,directo])
 }
}
for(const [criterio,orden] of [['más grande',['Júpiter','Saturno','Urano','Neptuno','Tierra','Venus','Marte','Mercurio']],['más lejano al Sol',['Neptuno','Urano','Saturno','Júpiter','Marte','Tierra','Venus','Mercurio']]]){
 for(const [i,x] of ['primer','segundo','tercer','cuarto','quinto','sexto','séptimo','octavo'].entries()){
  prueba('Clasificación planetaria',['¿Cuál es el '+x+' planeta '+criterio+'?'],[r=>r.texto.startsWith(orden[i]+' ')])
 }
}
for(const [m,u] of [['fuerza','N'],['potencia','W'],['energía','J'],['masa','kg'],['tiempo','s'],['presión','Pa'],['corriente','A'],['temperatura','K'],['frecuencia','Hz'],['volumen','m³'],['carga eléctrica','C']]){
 prueba('Unidades y cambio de magnitud',['¿En qué unidades se mide la '+m+'?','¿Y la aceleración?'],[r=>r.texto.includes('('+u+')'),/m\/s²/])
}
prueba('Preservar la relación',['¿Viaja la luz por el vacío?','¿Y el sonido?'],[/luz sí/,/no viaja/])
prueba('Preservar la relación',['¿Cuál es el satélite natural de la Tierra?','¿Por qué brilla?'],[/Luna/,/refleja/])
prueba('Preservar la relación',['¿Qué capa está debajo de la corteza?','¿Y debajo?','¿Y encima?'],[/es el manto/,/es el núcleo externo/,/es el manto/])
prueba('Preservar la relación',['¿Cuánto dura la rotación terrestre?','¿Y la vuelta alrededor del Sol?'],[/23 horas y 56 minutos/,/365 días/])
prueba('Contexto borrado',['¿Qué elemento es Fe?',null,'¿Y a qué grupo pertenece?'],[/hierro/i,null,null])
prueba('Contexto borrado',['¿El sonido se propaga por el vacío?','¿Por qué es azul el cielo?','¿Y la luz?'],[/no viaja/,null,null])
prueba('Pendiente',['¿Qué elemento tiene 119 protones?'],[r=>r.estado==='pendiente'])
for(const q of [null,42,{},'',[],true,'/encargo','¿Qué elemento es CO?','¿Cuántos neutrones tiene el carbono 14?',
 '¿Qué planeta está más cerca de la Tierra?', '¿Hay día y noche en Marte?', '¿A qué grupo pertenece mi hermano?',
 '¿Qué hay debajo de la corteza de un árbol?', '¿Qué grupo ganó el concurso?', '¿Cuántas horas dura la noche polar?',
 '¿Cuál es la carga neta en unidades elementales?', '¿Tiene luz propia el Sol?', '¿Cuál es el gas más abundante en Marte?',
 '¿Qué día es hoy?', '¿La masa cambia al ir a la Luna?', '¿Qué masa tiene una caja con 5 kg?', '¿Cuál es el origen de Franky?',
 '¿Cuál es la unidad de la familia?', '¿En qué se distingue una familia de otra?', '¿Cómo cambio este archivo?', '¿Cómo se mide el tiempo en una carrera?',
 'Al final del estudio, ¿qué grupo tuvo mejores resultados?', '¿Puede viajar el sonido en el agua?', '¿Cuál es el grupo de música de la fiesta?',
 '¿Puedes crear tabla.png?', '¿Cómo se llama el símbolo del dólar?', '¿Qué se ve en la imagen de la Tierra?','¿Cuál es el símbolo de x?'.repeat(40)]){
 prueba('Delegación',[q??undefined],[null])
}
const totales=Object.values(cuenta).reduce((a,c)=>({casos:a.casos+c.casos,turnos:a.turnos+c.turnos}),{casos:0,turnos:0})
console.log(JSON.stringify({alcance:'Módulo aislado. Variaciones generadas y controles dirigidos. No es un examen ciego.',semilla,totales,cuenta,muestras},null,2))
