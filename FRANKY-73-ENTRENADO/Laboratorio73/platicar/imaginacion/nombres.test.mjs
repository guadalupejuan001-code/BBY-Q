// Desarrollo abierto, sin perfil ni estado externo.
import test from 'node:test'
import assert from 'node:assert/strict'
import {imaginarCharla73,pideJuego73,pideNombre73} from '../../../codigo37/app/imaginarCharla73.mjs'
import {leerAfecto73} from '../../../codigo37/app/maticesCharla73.mjs'

function sesion(){
 const historia=[]
 return (q,modo={})=>{
  const a=leerAfecto73(q),ultimo=historia.at(-1),c={q,a,ultimo,modo,historia}
  const r=imaginarCharla73(c)
  if(!modo.escucha&&!modo.sinEco)assert.equal(pideJuego73(q,a,ultimo,historia),!!r,q)
  if(c.juego)Object.freeze(c.juego)
  historia.push({q,a,r,juego:c.juego})
  return {r,j:c.juego}
 }
}

test('la llamada coloquial al oyente no inicia una fantasía',()=>{
 for(const q of ['Hoy el reloj se paró dos veces, imagínate.','Nos dejaron un piano en el pasillo. ¿Te imaginas?','Me quedé dormido en el ensayo, imagina nada más']){
  assert.equal(sesion()(q).r,null)
 }
 assert.match(sesion()('¿Te imaginas si los lápices pudieran hablar?').r,/lápices/)
})
test('propone algo usando detalles nuevos y conserva el material',()=>{
 const decir=sesion()
 const uno=decir('¿Qué nombre le pondrías a una linterna con alas de cobre?')
 assert.equal(uno.j.tipo,'nombre')
 assert.match(uno.r,/alas|cobre/i)
 const dos=decir('¿Y otro?')
 assert.notEqual(dos.j.usadas.at(-1),uno.j.usadas.at(-1))
 assert.equal(uno.j.usadas.length,1)
 assert.deepEqual(uno.j.pistas,dos.j.pistas)
})
test('la acción de nombrar y su objeto pueden venir en turnos distintos',()=>{
 const decir=sesion()
 decir('Encontré un pez con bufanda y sombrero.')
 const t=decir('¿Cómo lo llamarías?')
 assert.match(t.r,/bufanda|sombrero|pez/i)
 assert.doesNotMatch(t.r,/llamarías|pondrías/i)
 const otro=sesion()
 otro('Hoy vi una bicicleta de cristal junto al lago.')
 assert.match(otro('¿Un título para esta historia?').r,/cristal|bicicleta|lago/i)
})
test('pedidos en plural y propuestas de apodo',()=>{
 const t=sesion()('Inventa tres nombres para una librería con gatos.')
 assert.equal(new Set(t.j.usadas).size,3)
 assert.equal(sesion()('¿Qué apodo sugieres para mi perro de ojos verdes?').j.clase,'apodo')
})
test('recuperar un nombre no es inventarlo',()=>{
 for(const q of ['¿Cómo se llama mi gato?', '¿Qué nombre le puse?', '¿Qué nombre me sugeriste antes?', '¿Recuerdas el título de la historia?', 'No le inventes apodos', '¿Cómo me llamo?']){
  assert.equal(pideNombre73(leerAfecto73(q)),false)
  const decir=sesion()
  decir('Ponle nombre a un barco de papel')
  assert.equal(decir(q).r,null,q)
 }
 for(const modo of [{sinEco:true},{escucha:true}])assert.equal(sesion()('Dame un título para el relato del lobo.',modo).r,null)
})
