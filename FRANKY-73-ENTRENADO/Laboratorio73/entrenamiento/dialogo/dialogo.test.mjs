import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {crearGenesis72} from '../../../codigo37/app/genesis72.mjs'
import {recursosRelato72 as api} from '../../../codigo37/app/relato72.mjs'
import {dialogoEntrenado73} from '../../../codigo37/app/dialogoEntrenado73.mjs'
import {rasgos} from '../../../codigo37/app/modeloDialogo73.mjs'
import {corpus} from './corpus.mjs'
import {casos} from './validacion.mjs'

const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
const leer=ruta=>JSON.parse(readFileSync(new URL(ruta,import.meta.url)))
const motor=()=>crearGenesis72({},()=>assert.fail('No se debe guardar el hilo'))
function consultar(turnos,pregunta){
 const filas=Object.freeze(turnos.map((s,i)=>Object.freeze({s,i:i+1,j:1})))
 const q=Object.freeze(api.leer(pregunta).map(Object.freeze))
 return dialogoEntrenado73(filas,q,api)
}
test('El modelo pertenece al ajuste documentado y las particiones son distintas',()=>{
 const m=leer('../../../codigo37/app/datos/dialogoEntrenado73.json')
 const informe=leer('../../../Pruebas73/entrenamiento/dialogo/ajuste.json')
 const ajuste=corpus('ajuste'),control=corpus('desarrollo')
 assert.equal(m.corpus,huella(ajuste))
 assert.equal(informe.modelo,huella(m))
 assert.equal(informe.desarrollo.sha256,huella(control))
 assert.ok(Object.keys(m.pesos).length>1000)
 const clave=xs=>xs.map(x=>x.k).join(' ')
 const vistas=new Set(ajuste.map(f=>clave(f.xs)))
 for(const f of control)assert.ok(!vistas.has(clave(f.xs)))
 for(const c of casos)for(const s of c.turnos){
  for(const frase of s.split(/[.!?]/u))assert.ok(!vistas.has(clave(api.leer(frase))))
 }
})
test('La representación no contiene identificadores de personas ni de objetos',()=>{
 const a=rasgos(api.leer('El tapiz pertenece a Luana'),false)
 const b=rasgos(api.leer('El cáliz pertenece a Raúl'),false)
 assert.deepEqual(a,b)
})
test('Cada predicción activa está anclada en una declaración',async()=>{
 const m=motor()
 await m.turno('La bufanda blanca pertenece a Eloísa.')
 await m.turno('El piloto es dueño del avión.')
 await m.turno('¿De quién es la bufanda blanca?')
 const r=JSON.parse(await m.turno('/evidencia72'))
 assert.equal(r.valor,'Eloísa')
 assert.ok(r.dialogo&&r.minimoConsulta>=.62)
 assert.equal(r.evidencia.length,1)
 assert.equal(r.evidencia[0].turno,1)
 assert.ok(r.evidencia[0].minimo>=.62)
 await m.turno('/nuevo')
 await m.turno('¿De quién es la bufanda blanca?')
 assert.notEqual(m.detalle()?.valor,'Eloísa')
})
test('Una corrección local no borra a la otra fuente ni resuelve por mayoría',()=>{
 const q='¿A quién pertenece la pieza?'
 const a='Según la cronista, la pieza pertenece a Hugo'
 const b='El boletín anuncia que la pieza es de Renata'
 const c='El boletín rectifica: la pieza es de Valentina'
 const r=consultar([a,b,b,c],q)
 assert.equal(r.estado,'contradiccion')
 assert.match(r.texto,/Hugo/u)
 assert.match(r.texto,/Valentina/u)
 assert.doesNotMatch(r.texto,/Renata/u)
 assert.equal(r.evidencia.length,4)
 assert.equal(consultar([a,b,c],'¿De quién es la pieza según el boletín?').valor,'Valentina')
 assert.equal(consultar([a,b,c],'¿Quién dice que la pieza es de Hugo?').valor,'la cronista')
})
test('Una rectificación elíptica conserva los complementos del objeto',()=>{
 const a=['El turbante de seda es de Ximena','Rectifico, de Ferdy']
 assert.equal(consultar(a,'¿A quién pertenece el turbante de seda?').valor,'Ferdy')
 assert.equal(consultar(a,'¿Qué posee Ximena?').estado,'desconocido')
})
test('La vía estadística deja a los otros lectores los supuestos y los movimientos',()=>{
 const p='¿A quién pertenece el cincel?'
 for(const s of ['Si el cincel es de Berta, lo repara Nino','Creo que el cincel es de Berta','El otro cincel es de Berta','La pluma pertenece a Berta','El cincel fue entregado a Berta']){
  assert.equal(consultar([s],p),null)
 }
 assert.equal(consultar(['El cincel es de Berta','Berta vendió el cincel a Javi'],p),null)
 assert.equal(consultar(['El cincel no pertenece a Berta'],p).valor,null)
})
test('Al desactivar el modelo solo permanece el lector anterior',()=>{
 const antes=process.env.FRANKY_SIN_DIALOGO
 try{
  const t=['El sombrero es de Dimas'],q='¿Quién posee el sombrero?'
  process.env.FRANKY_SIN_DIALOGO='1'
  assert.equal(consultar(t,q),null)
  process.env.FRANKY_SIN_DIALOGO='0'
  assert.equal(consultar(t,q).valor,'Dimas')
 }finally{
  if(antes===undefined)delete process.env.FRANKY_SIN_DIALOGO
  else process.env.FRANKY_SIN_DIALOGO=antes
 }
})
