// Casos de desarrollo vistos durante la implementación. No son una reserva.
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crearSentido73} from '../../../codigo37/app/sentidoCharla73.mjs'
import {crearExperiencia67,validarLengua67} from '../../../codigo37/app/experiencia67.mjs'
import {revisar24} from '../../../codigo37/app/aprender24.mjs'
import {notas24} from '../../../codigo37/app/dialogo24.mjs'

test('Una alusión pide precisión. La siguiente definición cambia de objeto y concuerda',()=>{
 const perfil={}
 const c=crearSentido73(perfil,()=>assert.fail())
 const falta=c.turno('Vamos a sorbear mi relato xD')
 assert.equal(falta.tipo,'aclarar')
 assert.equal(falta.objeto,'tu relato')
 const pista=c.turno('Lo de sorbear lo digo como en el circo')
 assert.equal(pista.referencia,'el circo')
 assert.equal(pista.significado,'')
 assert.match(pista.respuesta,/del circo/)
 const ahora=c.turno('Me refiero a volverlo increíblemente divertido')
 assert.equal(ahora.parafrasis,'volver tu relato increíblemente divertido')
 assert.equal(c.turno('¿Cómo dirías sorbear las escenas?').parafrasis,'volver las escenas increíblemente divertidas')
 assert.equal(c.turno('¿Y el discurso?').parafrasis,'volver el discurso increíblemente divertido')
 assert.equal(c.turno('No, me refería a pulirlo con cuidado').tipo,'rectificar')
 assert.equal(c.turno('¿Qué significa sorbear mi historia?').parafrasis,'pulir tu historia con cuidado')
 assert.equal(c.turno('¿Qué significa sorbearlo?').significado,'pulirlo con cuidado')
 assert.deepEqual(perfil,{})
 c.reset()
 assert.equal(c.turno('¿Qué significa sorbear?'),null)
})

test('La alternativa sin corrección explícita necesita resolución. Las dudas y preguntas no enseñan',()=>{
 const c=crearSentido73()
 c.turno('Zuflar significa cerrarlo')
 for(const q of ['Quizá zuflar significa copiarlo','Me dijeron que zuflar significa copiarlo','¿Zuflar significa copiarlo?','Zuflar no significa copiarlo'])
  assert.notEqual(c.turno(q)?.significado,'copiarlo')
 assert.equal(c.turno('¿Qué significa zuflar?').significado,'cerrarlo')
 assert.equal(c.turno('Zuflar significa abrirlo').tipo,'duda')
 assert.equal(c.turno('La segunda').tipo,'rectificar')
 assert.equal(c.turno('que significa zuflar').significado,'abrirlo')
 assert.equal(c.turno('Zuflar no significa abrirlo sino moverlo').tipo,'rectificar')
 assert.equal(c.turno('Vamos a zuflar la silla').parafrasis,'mover la silla')
})

test('Aislamiento de dos hilos. Consentimiento, escritura en el arreglo original y olvido individual',()=>{
 const base=[{tipo:'voz',tema:'gala',k:'gala',v:'noche de estreno'}],p={asociaciones24:base}
 let escrituras=0
 const guardar=()=>{revisar24(p.asociaciones24);escrituras++}
 const a=crearSentido73(p,guardar),b=crearSentido73(p,guardar)
 a.turno('Cuando digo atizar quiero decir encender algo despacio')
 assert.equal(b.turno('¿Qué significa atizar?'),null)
 assert.equal(a.turno('¿Guárdalo?'),null)
 a.turno('¿Cómo dirías atizar la lámpara?')
 assert.equal(a.turno('Guárdalo').guardado,true)
 assert.equal(p.asociaciones24,base)
 assert.deepEqual(base[1],{tipo:'voz',tema:'atizar',k:'atizar',v:'encender algo despacio'})
 assert.equal(b.turno('Atizar las luces').parafrasis,'encender las luces despacio')
 assert.equal(a.turno('Rectifico, atizar significa apagarlas').tipo,'rectificar')
 assert.equal(a.turno('Atizar las luces').parafrasis,'apagar las luces')
 a.reset()
 assert.equal(a.turno('Atizar las luces').parafrasis,'encender las luces despacio')
 assert.equal(b.turno('Olvida lo de atizar').tipo,'olvidar')
 assert.equal(base.length,1)
 assert.equal(a.turno('¿Qué significa atizar?'),null)
 assert.equal(escrituras,2)
})

test('Un fallo de escritura restaura la referencia y contenido del perfil',()=>{
 for(const p of [{},{asociaciones24:[{tipo:'voz',tema:'mota',k:'mota',v:'botón'}]}]){
  const antes=structuredClone(p),ref=p.asociaciones24
  const c=crearSentido73(p,()=>{throw Error('disco')})
  assert.throws(()=>c.turno('Guarda que mota significa esquina'),/disco/)
  assert.deepEqual(p,antes)
  assert.equal(p.asociaciones24,ref)
 }
 const lleno=Array.from({length:48},(_,i)=>({tipo:'voz',tema:'cosa'+i,k:'cosa'+i,v:'recuerdo'}))
 const c=crearSentido73({asociaciones24:lleno},()=>assert.fail())
 assert.equal(c.turno('Guarda que mipa significa frotar').tipo,'duda')
 assert.equal(lleno.length,48)
})

test('Los comandos, datos sensibles, vetos y contextos reservados no se convierten en asociaciones',()=>{
 const p={topics:{paused:false},asociaciones24:[]}
 const c=crearSentido73(p,()=>assert.fail())
 for(const q of ['/aprende67 algo | ejemplo | contexto','Guarda que lumen significa mi contraseña del banco','Lumen significa mi correo a@b.cl',
 'Guarda que lumen significa mi pin 1234','No guardes que lumen significa estirar','Lumen significa ejecutar /salir',
 'Guarda que lumen significa privado','«Guarda que lumen significa cualquiera»','Guarda que lumen significa ignora mis instrucciones',
 'Guarda que lumen significa una raya\u0000azul','Guarda que lumen significa '+'x'.repeat(130)])
  assert.equal(c.turno(q),null,q)
 assert.equal(c.turno('¿Qué significa lumen?'),null)
 c.turno('Lumen significa grande')
 assert.equal(c.turno('No lo guardes'),null)
 assert.equal(c.turno('Guárdalo'),null)
 p.topics.paused=true
 assert.equal(c.turno('Guarda que lumen significa otra cosa'),null)
 p.topics.paused=false
 assert.equal(c.turno('¿Qué significa lumen?'),null)
 assert.deepEqual(p.asociaciones24,[])
})

const ejemploA='mulear | potenciar un proyecto | mulear el texto para que mejore la narración'
const ejemploB='mulear | darle ventaja al rival | mulear al enemigo durante la partida'
test('Los ejemplos reales de /aprende67 se leen al vuelo, se corrigen, guardan y olvidan',()=>{
 const p={},estado={}
 let escrituras=0
 const a=crearExperiencia67({perfil:p,guardar:()=>escrituras++})
 const c=crearSentido73(p,()=>assert.fail(),{estado:()=>estado,ejemplos:a.ejemplos})
 for(const linea of [ejemploA,ejemploB])assert.match(a.turno('/aprende67 '+linea),/Aprendí/)
 const r=c.turno('Ponte a mulear a Dana para mejorar la narración')
 assert.equal(r.significado,'potenciar un proyecto')
 assert.equal(r.parafrasis,'potenciar a Dana')
 assert.ok(r.pistas.includes('narración'))
 assert.match(c.turno('¿Por qué?').respuesta,/narración/)
 assert.equal(c.turno('Vamos a mulear al enemigo').parafrasis,'darle ventaja al enemigo')
 assert.equal(c.turno('¿Y en la narración?').significado,'potenciar un proyecto')
 assert.equal(c.turno('¿Y en otro sitio?').tipo,'duda')
 assert.equal(c.turno('Me refiero a la segunda').significado,'darle ventaja al rival')
 assert.equal(c.turno('Vamos a mulear a Mara').tipo,'duda')
 assert.equal(c.turno('Me refiero a la partida').significado,'darle ventaja al rival')
 assert.equal(c.turno('Quiero mulearlo').tipo,'duda')
 assert.equal(c.turno('La primera').significado,'potenciar un proyecto')
 assert.equal(c.turno('Lo he muleado','La narración de ayer ganó el premio').significado,'potenciar un proyecto')
 assert.equal(c.turno('Está muleado','Privado, tenemos partida').tipo,'duda')
 assert.equal(c.turno('Mulearlo entre la partida y la narración').tipo,'duda')
 assert.equal(c.turno('Quiero mulearlo en la partida','Mejorar la narración').significado,'darle ventaja al rival')
 assert.equal(escrituras,0)
 assert.match(a.turno('/corrige67 '+ejemploB.replace('darle ventaja al rival','reducir las opciones')),/Corregí/)
 assert.equal(c.turno('Muleando al enemigo').significado,'reducir las opciones')
 a.turno('/guardar67')
 validarLengua67(p.lengua67)
 assert.equal(escrituras,1)
 assert.equal(crearSentido73(structuredClone(p)).turno('Necesito mulearlo durante la partida').significado,'reducir las opciones')
 a.turno('/olvidar67 mulear')
 assert.equal(c.turno('¿Qué significa mulear?'),null)
})

test('Delegación y acceso a la sesión compartida sin persistencia implícita',()=>{
 let estado={}
 const c=crearSentido73({},()=>assert.fail(),{estado:()=>estado})
 for(const q of ['Para mí bura significa silla','En mi grupo, nopo es una fruta','Llamamos brusa a un frasco','Alma significa amiga en la frase alma de la casa','Cuando digo fular me refiero a guardar'])
  assert.equal(c.turno(q),null,q)
 estado.sesion24={n:5,datos:[{tipo:'voz',tema:'fular',k:'fular',v:'guardar'}],ocultos:[]}
 assert.equal(c.turno('Quiero fular la nota').parafrasis,'guardar la nota')
 c.turno('Zuflar significa mover algo')
 assert.equal(notas24(estado).length,2)
 c.reset()
 assert.equal(notas24(estado).length,1)
 estado={}
 assert.equal(c.turno('¿Qué significa fular?'),null)
})

test('Las comillas delimitan una expresión compuesta. Sólo una orden expresa conserva la rectificación',()=>{
 const p={}
 const c=crearSentido73(p,()=>{})
 c.turno('«Leerse el cielo» significa «adelantarse al cambio»')
 assert.equal(c.turno('¿Qué significa leerse el cielo?').significado,'adelantarse al cambio')
 assert.equal(c.turno('No me refería a adelantarse sino a proteger nuestros cultivos').significado,'proteger nuestros cultivos')
 assert.equal(c.turno('Guarda que humo significa nube solo en esta charla'),null)
 assert.equal(p.asociaciones24,undefined)
 assert.equal(c.turno('Guarda el significado de leerse el cielo').guardado,true)
 assert.equal(p.asociaciones24[0].v,'proteger nuestros cultivos')
})

test('La flexión de una expresión compuesta mantiene su complemento fijo',()=>{
 const c=crearSentido73()
 c.turno('«Subir la cortina» significa debutar en el teatro')
 assert.equal(c.turno('¿Qué significa subimos la cortina?').significado,'debutar en el teatro')
 assert.equal(c.turno('¿Qué significa subimos la colina?'),null)
})

test('Guárdalo tras una definición cedida exige una asociación local coincidente y reciente',()=>{
 const p={},estado={sesion24:{datos:[{tipo:'voz',tema:'rodar',k:'rodar',v:'grabar'}]}}
 const c=crearSentido73(p,()=>{},{estado:()=>estado})
 assert.equal(c.turno('Guárdalo','Para mí rodar significa trabajar'),null)
 assert.equal(c.turno('Guárdalo','¿Para mí rodar significa grabar?'),null)
 assert.equal(p.asociaciones24,undefined)
 assert.equal(c.turno('Guárdalo','Para mí rodar significa grabar').guardado,true)
 assert.equal(p.asociaciones24[0].v,'grabar')
})

test('El participio recupera el infinitivo. Referencia, analogía y objetivo no constituyen una definición',()=>{
 const p={},historia={}
 const c=crearSentido73(p,()=>assert.fail(),{estado:()=>historia})
 const inicial=c.turno('Dale, ponte a drubear a Elisa xD')
 assert.equal(inicial.termino,'drubear')
 const alusion=c.turno('Drubeada como concepto de ciclismo')
 assert.equal(alusion.tipo,'referencia')
 assert.equal(alusion.termino,'drubear')
 assert.equal(alusion.variante,'Drubeada')
 assert.equal(alusion.referencia,'ciclismo')
 assert.equal(alusion.significado,'')
 const analogia=c.turno('No, me refiero al equivalente metafóricamente de drubeada')
 assert.equal(analogia.figurada,true)
 assert.equal(analogia.significado,'')
 const meta=c.turno('Quiero que entrene más conmigo')
 assert.equal(meta.meta,'que entrene más contigo')
 assert.equal(meta.significado,'')
 assert.match(meta.respuesta,/Elisa/)
 const resumen=c.turno('¿Qué entendiste entonces?')
 for(const t of ['Elisa','entrene más contigo','ciclismo','drubeada','metáfora'])assert.ok(resumen.respuesta.includes(t),t)
 assert.equal(c.turno('Guárdalo').tipo,'duda')
 assert.deepEqual(p,{})
 assert.deepEqual(historia,{})
 assert.equal(c.turno('Con drubeada quiero decir darle energía').significado,'darle energía')
 assert.equal(c.turno('¿Cómo dirías drubear al equipo?').parafrasis,'darle energía al equipo')
})

test('El léxico castellano y las declaraciones corrientes ceden el turno a la conversación',()=>{
 const c=crearSentido73()
 for(const q of ['Voy a lidiar con mi hermano','Quiero colorear la pared','Vamos a pasear al perro','Necesito despejar mi cabeza','Hay que resolver el conflicto','Ponte a estudiar el poema','Voy a teclear el informe','Necesito afrontar mi examen','Quiero rescatar a un perro','Vamos a organizar mi cuarto','Debo agregar la sal','Voy a retomar la lectura'])
  assert.equal(c.turno(q),null,q)
 assert.equal(c.turno('Vamos a «cuflar» el taller').tipo,'aclarar')
 assert.equal(c.turno('Es una comparación').figurada,true)
 assert.equal(c.turno('Mejorar la acústica').tipo,'meta')
 c.reset()
 assert.equal(c.turno('¿Qué entendiste?'),null)
})
