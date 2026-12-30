// Desarrollo abierto. Comprueba sintaxis y memoria entre turnos, sin perfil.
import assert from 'node:assert/strict'
import {opinar73,pideOpinion73} from '../../../codigo37/app/opinar73.mjs'
import {leerAfecto73} from '../../../codigo37/app/maticesCharla73.mjs'

function sesion(modo={preguntas:true}){
 const historia=[]
 return q=>{
  const a=leerAfecto73(q),ultimo=historia.at(-1)
  const c={q,a,historia,ultimo,modo}
  const r=opinar73(c)
  if(r)assert.ok(pideOpinion73(q,a,ultimo))
  const turno={q,a,r,postura:c.postura}
  historia.push(turno)
  return turno
 }
}
const hablar=sesion()
const inicial=hablar('Esta semana salimos lejos del ruido. ¿Qué te llama más la atención para pasar la tarde el bosque o la costa?')
assert.deepEqual(inicial.postura.opciones.map(o=>o.nombre),['el bosque','la costa'])
const razon=hablar('¿Por qué?')
assert.notEqual(razon.r,inicial.r)
const defensa=hablar('Defiende lo contrario')
assert.match(defensa.r,/la costa/)
assert.equal(defensa.postura.voto,inicial.postura.voto)
assert.notEqual(hablar('Cambia de opinión').postura.voto,inicial.postura.voto)
assert.equal(inicial.postura.voto,0)
assert.match(hablar('¿Y ahora entre la costa y el bosque?').r,/la costa/)
const probar=sesion()
assert.deepEqual(probar('Tenemos dos opciones, café o té. ¿Tú qué eliges?').postura.opciones.map(o=>o.nombre),['café','té'])
assert.match(probar('¿Y la otra?').r,/té/)
const dialogo=sesion()
const abre=dialogo('Empieza tú')
assert.match(abre.r,/¿/)
const pasos=[abre,dialogo('Adelante'),dialogo('Sigue'),dialogo('Cuéntame más')]
assert.equal(new Set(pasos.map(t=>t.r)).size,4)
assert.equal(new Set(pasos.map(t=>t.postura.tema)).size,1)
assert.notEqual(dialogo('Otro tema').postura.tema,abre.postura.tema)
assert.doesNotMatch(sesion({preguntas:false})('Inicia tú').r,/\?/)
const gusto=sesion()
gusto('Me encanta caminar de noche')
assert.match(gusto('¿Y a ti?').r,/caminar de noche/)
for(const q of ['¿Es correcta o incorrecta la afirmación?','¿Dónde vive Eva o su primo?','¿Qué recuerdas de mi plan?','Necesito desahogarme','No sé si salir o quedarme'])assert.equal(sesion()(q).r,null,q)
assert.equal(sesion({escucha:true})('¿Un café o un té?').r,null)
console.log('Gustos, contrapuntos e iniciativa de charla verificados')
