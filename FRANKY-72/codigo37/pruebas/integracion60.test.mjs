import test from 'node:test'
import assert from 'node:assert/strict'
import {crearCiencias59,catalogo60,catalogo59} from '../app/ciencias59.mjs'
import {lectura60} from '../app/lectura60.mjs'
import {dato60,cantidades60,producto60} from '../app/cantidades60.mjs'
import {transferir60} from '../app/transferir60.mjs'

const hilo=(perfil={},estado={},save=()=>{})=>{
 const c=crearCiencias59()
 c.validar(perfil.aprendiz59,perfil.recorridos60)
 return (q,omitir=false)=>c.turno(q,{perfil,estado,save,omitir})
}
const lecciones=['Aprende la regla rayo: 1→3, 2→5, 3→7','Para 4 da 9','Para 5 da 11','Aprende la regla lago: 1→1, 2→4, 3→9','Para 4 da 16','Para 5 da 25']
const combinada='6→169, 7→225, 8→289. ¿Para 9?'
test('La ampliación mantiene las fichas antiguas y la procedencia de las nuevas',()=>{
 const i=catalogo60(),viejo=catalogo59()
 assert.equal(i.porId.size,492)
 assert.equal(i.titulos.size,470)
 for(const [id,f] of viejo.porId)assert.equal(i.porId.get(id),f)
 for(const nombre of ['planeta','exoplaneta']){
  const f=i.porNombre(nombre),q=hilo()
  assert.ok(q('¿Qué es un '+nombre+'?').includes(f.explicacion))
  assert.ok(q('Dame un ejemplo').includes(f.ejemplo))
  assert.ok(q('/fuente60').includes(f.fuente))
  assert.ok(f.conexiones.every(x=>i.porNombre(x)))
 }
})
test('La red de menciones conserva la evidencia. No se inventan aristas confirmadas',()=>{
 const i=catalogo60(),antes=i.relaciones,g=lectura60(i),q=hilo()
 assert.equal(g.fichas,470)
 assert.ok(g.aristas>300&&g.cruces>50&&g.nuevos>150)
 for(const p of g.pares.values()){
  assert.ok(p.origen[p.campo].includes(p.frase))
  assert.ok(g.red.get(p.mencion.id).has(p.origen.id))
  assert.notEqual(p.mencion.id,p.origen.id)
 }
 assert.match(q('Conecta exoplaneta con estrella'),/orbitan otras estrellas/)
 assert.equal(q('/fuente60').split('\n').length,2)
 assert.equal(i.relaciones,antes)
 assert.match(q('/puentes60'),/470 fichas/)
})
test('Se cotejan dos pistas personales sin diluirlas en una sola intención',()=>{
 const q=hilo()
 assert.match(q('Cuando diga murla me refiero a densidad'),/Relacioné/)
 assert.match(q('Cuando diga brisa verde me refiero a masa'),/Relacioné/)
 assert.match(q('Conecta murla con brisa verde'),/densidad.*masa/is)
 q('/olvidar60 murla')
 assert.doesNotMatch(q('Conecta murla con brisa verde')||'',/densidad/i)
})
test('Reanudación con decimales y separación ante una solicitud privada',()=>{
 for(const x of ['3,5','3.5']){
  const q=hilo()
  assert.match(q('Calcula la energía cinética de 2 kg a 3 m/s.'),/9 J/)
  q('¿Qué es un planeta?')
  assert.match(q('Volvamos a la energía cinética, ¿y con '+x+' m/s?'),/12[.,]25 J/)
  assert.match(q('/hilo60'),/planeta/)
  assert.equal(q('Esto es privado',true),null)
  assert.doesNotMatch(q('/hilo60'),/planeta|cinética/)
 }
})
test('Relaciones condicionales, correcciones y negación dentro del hilo de ciencias',()=>{
 const q=hilo()
 q('Todos los arbos son aves. Todas las aves son animales.')
 q('Lila es un arbo.')
 assert.match(q('¿Lila es animal?'),/Sí.*arbo.*ave.*animal/)
 assert.match(q('Si Paula es arbo, ¿Paula es animal?'),/supuesto.*Sí/)
 assert.doesNotMatch(q('¿Paula es animal?')||'',/^Sí/)
 q('Ningún arbo es ave.')
 assert.match(q('¿Lila es animal?'),/contradicción/)
 q('Corrijo, todos los arbos son aves.')
 assert.match(q('¿Lila es animal?'),/^Sí/)
 assert.match(q('¿Todos los animales son arbos?'),/no puedo/)
 q('/nuevo')
 assert.doesNotMatch(q('¿Lila es animal?')||'',/^Sí/)
})
test('Un producto controlado pasa por dos equivalencias, una fracción, una resta y una proporción',()=>{
 const estado={sesion24:{datos:[{tipo:'voz',k:'cesto',tema:'cesto',v:'tiene cuatro frascos'},{tipo:'voz',k:'frasco',tema:'frasco',v:'tiene dos fichas'}]}}
 const q=hilo({},estado)
 q('Todos los leros son cestos.')
 assert.match(q('¿Cuántas fichas hay en tres leros?'),/24 fichas/)
 assert.match(q('¿Y en 6 leros?'),/48 fichas/)
 assert.match(q('Si regalo la mitad de esas fichas, ¿cuántas me quedan?'),/24 fichas/)
 assert.match(q('Si vendo 6 fichas, ¿cuántas me quedan?'),/18 fichas/)
 assert.match(q('De ese total, 9 ya se usaron. ¿Qué porcentaje se usó?'),/50 %/)
})
test('No transfiere cifras de una respuesta arbitraria ni descuenta otras unidades',()=>{
 assert.equal(producto60('60 pelotas para 5 cajas. 5 × 2 × 3 = 60.'),null)
 assert.equal(producto60('60 pelotas para 5 cajas. 5 × 4 × 3 = 60.').valor,60)
 assert.equal(cantidades60('Si vendo 6 sillas, ¿cuántas me quedan?',dato60(50,'fichas')),null)
 assert.equal(cantidades60('Si vendo 6 fichas, ¿cuántas sillas me quedan?',dato60(50,'fichas')),null)
 assert.ok(!cantidades60('¿Cómo llegaste al resultado?',dato60(3,'kg')))
})
test('Una ruta guardada se suspende también en la búsqueda sin nombre',()=>{
 const perfil={},q=hilo(perfil)
 for(const s of lecciones)q(s)
 assert.match(q(combinada),/361.*rayo → lago/)
 assert.match(q('Llama marea a esa combinación'),/dos comprobaciones/)
 q('Para 9 da 361')
 q('/guardar60')
 assert.equal(perfil.recorridos60,undefined)
 q('Para 10 da 441');q('/guardar60')
 assert.equal(perfil.recorridos60.length,1)
 const r=hilo(perfil)
 assert.match(r('Calcula marea con 11'),/529/)
 assert.match(r('Para 11 da 520'),/Suspendí/)
 const t=hilo(perfil)
 assert.match(t(combinada),/suspendida/)
 assert.match(t('Aplica rayo y luego lago con 11'),/suspendida/)
 assert.match(t('Aplica lago y luego rayo con 11'),/243/)
 assert.match(t('Calcula lago con 12'),/144/)
 t('/olvidar60 rayo')
 assert.equal(perfil.recorridos60,undefined)
 assert.equal(perfil.aprendiz59.reglas.length,1)
})
test('Guardar es atómico y una ruta manipulada no se convierte en evidencia',()=>{
 const p={},q=hilo(p,{},()=>{throw Error('disco')})
 for(const t of lecciones)q(t)
 assert.throws(()=>q('/guardar60'),/disco/)
 assert.deepEqual(p,{})
 assert.throws(()=>hilo({recorridos60:[{nombre:'roca'}]}),/combinaciones/)
 assert.equal(transferir60('¿Cómo estás?',[]),null)
})
