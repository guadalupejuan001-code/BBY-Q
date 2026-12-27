// Ensayos de integración con cambio de una premisa en cada recorrido.
// El primer cruce usa una convención de juego. Cada metro y cada animal conceden un turno de simulación.
import {crearGenesis72} from '../codigo37/app/genesis72.mjs'
import {plan72} from '../codigo37/app/planes72.mjs'
import assert from 'node:assert/strict'
const p={},m=crearGenesis72(p,()=>{}),g=m.grafo,resultados=[]
const paso=(id,da,usa,campo)=>({id,da,usa,...campo===undefined?{}:{campo}})
function comprobar(nombre,datos,cambio,pasos,a,b){
 const plan={datos,meta:'fin',pasos}
 const r=plan72(p,g,plan),s=plan72(p,g,{...plan,datos:{...datos,...cambio}})
 assert.equal(r.estado,'resuelto',JSON.stringify(r));assert.equal(s.estado,'resuelto',JSON.stringify(s))
 assert.deepEqual(r.valor,a);assert.deepEqual(s.valor,b);assert.notDeepEqual(a,b)
 resultados.push({nombre,plan,cambio,antes:r,despues:s})
}
await m.turno('/aprende72 uno -2→-3,0→1,2→5,4→9')
await m.turno('/aprende72 dos -7→49,-4→16,0→0,1→1,3→9,5→25')
await m.turno('/sintetiza72 programa {"usar":["dos","uno"],"ajuste":[[1,9],[2,25],[-2,9]],"control":[[6,169],[7,225]]}')
comprobar('Física, español, conteo ecológico, aritmética y trayectoria en cuatro dimensiones',
 {frase:'Un coche viaja a 6 m/s durante 5 segundos. ¿Qué distancia recorre?',
  relato:'Si había 20 conejos, nacen 6 y mueren 3, ¿cuántos quedan?',z:0,pos:[0,3,-7,2],vel:[1,-2,0,5]},
 {relato:'Si había 20 conejos, nacen 6 y mueren 8, ¿cuántos quedan?'},
 [paso('trayectoria','fin',['pos','vel','t']),paso('I-07','t',['d','n','z','z']),
  paso('ciencia','n',['relato']),paso('ciencia','d',['frase'])],[53,-103,-7,267],[48,-93,-7,242])
for(const [s,t,u] of [['r','m','cobre'],['l','j','plata']]){
 g.hecho(s,'envia',t);g.hecho(t,'designa',u)
}
await m.turno('/guardar72 base')
await m.turno('/enlace72 conecta base [["r","cobre"],["l","plata"]]')
m.borrar()
g.hecho('sol','envia','gema');g.hecho('gema','designa','oxígeno')
g.hecho('abril','envia','mora');g.hecho('mora','designa','carbono')
comprobar('Abstracción relacional, tabla periódica e invención de un programa corto',
 {inicio:'sol'},{inicio:'abril'},[paso('^conecta','elemento',['inicio']),paso('elemento','z',['elemento'],'z'),paso('~programa','fin',['z'])],289,169)
await m.turno('/tabla72 aforo [[0,2],[1,6],[2,10],[3,14],[4,18],[5,22],[6,26],[7,30]]')
await m.turno('/investiga72 8')
comprobar('Recuerdo de un experimento, recuento metacognitivo y programa del banco',
 {tabla:'aforo',indice:1,z:0},{indice:2},[paso('experiencia','dato',['tabla','indice']),
  paso('balance','n',['tabla'],'ventana'),paso('I-07','fin',['dato','n','z','z'])],14,18)
g.hecho('foro','tema','publicar');g.hecho('asamblea','tema','objeción')
comprobar('Representación de una tesis, objeciones y lógica de argumentación',
 {s:'foro',r:'tema',tesis:['publicar','objeción','consentimiento'],objeciones:[['objeción','publicar'],['consentimiento','objeción']]},
 {s:'asamblea'},[paso('consulta','debate',['s','r']),paso('argumentos','fin',['tesis','objeciones','debate'])],'admisible','refutada')
console.log(JSON.stringify(resultados,null,2))
