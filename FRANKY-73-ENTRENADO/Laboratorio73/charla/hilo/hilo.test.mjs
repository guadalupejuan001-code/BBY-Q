// Comprobaciones de desarrollo de la memoria. No miden el clasificador de
// actos ni la conversación completa. Los ejemplos son escritos para esta capa.
import test from 'node:test'
import assert from 'node:assert/strict'
import {crearHiloCharla73} from '../../../codigo37/app/hiloCharla73.mjs'

const contiene=(r,...piezas)=>piezas.forEach(p=>assert(r.respuesta.includes(p),JSON.stringify(r)))
const omite=(r,...piezas)=>piezas.forEach(p=>assert(!r.respuesta.includes(p),JSON.stringify(r)))

test('Asocia el nombre posterior, el pronombre y el lugar con el mismo sujeto',()=>{
 const {turno}=crearHiloCharla73()
 assert.equal(turno('Ayer adopté un gato naranja','relato').tema,'gato')
 assert.equal(turno('Le puse Mango','relato').protagonista,'Mango')
 const f=turno('Duerme en la mecedora','relato')
 assert.equal(f.tema,'gato')
 assert.equal(f.detalle,'Duerme en la mecedora')
 assert.equal(f.recuerdos.length,3)
 contiene(turno('¿Dónde duerme Mango?'),'mecedora')
 contiene(turno('¿Cómo se llama mi gato?'),'Mango')
 contiene(turno('¿Quién es Mango?'),'gato','Mango')
})

test('Cambia de tema sin mezclar los testimonios y vuelve por su nombre',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi tía Lupe trabaja en Murcia')
 turno('Tiene dos hijos')
 const x=turno('Cambiando de tema, el lunes tengo una entrevista de trabajo')
 assert.equal(x.cambio,true)
 assert.equal(x.anterior,'tía')
 assert.equal(x.tema,'entrevista de trabajo')
 const r=turno('Retomemos lo de Lupe','retoma')
 assert.equal(r.retoma,true)
 contiene(r,'Murcia','dos hijos')
 omite(r,'entrevista')
 contiene(turno('¿Y qué te dije de mi entrevista?'),'lunes')
 contiene(turno('Volvamos al tema anterior','retoma'),'Lupe')
})

test('Distingue al hablante y a terceros incluso en cláusulas coordinadas',()=>{
 const {turno}=crearHiloCharla73()
 turno('Me llamo Violeta y mi hermana se llama Beatriz')
 turno('Mi madre se llama Azul')
 contiene(turno('¿Cómo me llamo?'),'Violeta')
 contiene(turno('¿Y mi hermana?'),'Beatriz')
 contiene(turno('¿Y mi madre?'),'Azul')
 assert.equal(turno('¿Cómo te llamas?','identidad').respuesta,'')
})

test('No mezcla el predicado heredado en un seguimiento elíptico',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi amiga Ada duerme en una hamaca')
 turno('Mi amigo Juan trabaja en la biblioteca')
 contiene(turno('¿Dónde duerme Ada?'),'hamaca')
 const r=turno('¿Y Juan?','seguimiento')
 contiene(r,'No tengo')
 omite(r,'biblioteca')
})

test('La corrección sustituye sólo el nombre y deja de recuperar el anterior',()=>{
 const {turno}=crearHiloCharla73()
 turno('Tengo una tortuga')
 turno('Se llama Mara')
 turno('Es verde')
 contiene(turno('No era Mara, era Bruma','rectifica'),'Bruma')
 contiene(turno('¿Cómo se llama mi tortuga?'),'Bruma')
 const r=turno('¿Qué te he contado de Bruma?')
 contiene(r,'verde','Bruma')
 omite(r,'Mara')
 contiene(turno('¿Qué recuerdas de Mara?'),'No tengo')
})

test('Retira una fecha errónea y permite retirar sin dar un sustituto',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi examen de dibujo es el jueves')
 turno('Perdón, es el sábado','rectifica')
 const r=turno('¿Cuándo es mi examen?')
 contiene(r,'sábado')
 omite(r,'jueves')
 turno('No es el sábado','rectifica')
 omite(turno('¿Recuerdas cuándo es mi examen?'),'sábado','jueves')
})

test('Un nombre compartido por dos descripciones exige desambiguar',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi amiga Carla llegó a Toledo')
 turno('Mi amiga Inés llegó a Granada')
 contiene(turno('¿Cómo se llama mi amiga?'),'¿A cuál','Carla','Inés')
 const i=turno('¿Qué te conté de Inés?')
 contiene(i,'Granada')
 omite(i,'Toledo')
})

test('Conserva el alcance de las preguntas y distingue resumen y encargo',()=>{
 const {turno}=crearHiloCharla73()
 turno('Trabajo en una cafetería')
 turno('Estoy aprendiendo a tocar el ukelele')
 turno('¿Me puedes aconsejar sobre una guitarra?','idea')
 turno('Escribe un anuncio de mi banda','tarea')
 turno('¿Recuerdas que vivo en Toledo?')
 const r=turno('Resume nuestra conversación')
 contiene(r,'cafetería','ukelele')
 omite(r,'guitarra','banda','Toledo','Resume')
})

test('No da por ciertas hipótesis, negaciones ni preguntas sobre un nombre',()=>{
 const {turno}=crearHiloCharla73()
 turno('Adopté un cachorro')
 turno('Quizás se llama Frodo')
 turno('No se llama Paco','relato')
 turno('¿Será que se llama Polo?')
 const r=turno('¿Cómo se llama mi cachorro?')
 contiene(r,'No tengo')
 omite(r,'Frodo','Paco','Polo')
})

test('Separa preferencias y días aportados en momentos diferentes',()=>{
 const {turno}=crearHiloCharla73()
 turno('Me encanta el blues')
 turno('Me gusta tocar el piano')
 contiene(turno('¿Qué me gusta?'),'blues','piano')
 turno('Ayer fui a una exposición')
 turno('Hoy estuve en la piscina')
 const r=turno('¿Qué te conté que hice ayer?')
 contiene(r,'exposición')
 omite(r,'piscina')
})

test('No incorpora al resumen entradas reservadas ni órdenes de la aplicación',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi gata se llama Lila')
 turno('Mi contraseña es cascabel')
 turno('No guardes esto, voy a Valencia')
 turno('/calcula73 posicion [123]')
 const r=turno('Resume todo')
 contiene(r,'Lila')
 omite(r,'cascabel','Valencia','123')
})

test('Restringe la memoria a esta instancia y permite limpiar la sesión',()=>{
 const a=crearHiloCharla73(),b=crearHiloCharla73()
 const t=a.turno('Mi amiga se llama Soledad')
 t.recuerdos.push('Una respuesta inventada')
 omite(b.turno('¿Cómo se llama mi amiga?'),'Soledad')
 omite(a.turno('Resume todo'),'inventada')
 a.reset()
 const r=a.turno('¿Cómo se llama mi amiga?')
 omite(r,'Soledad')
 assert.deepEqual(r.recuerdos,[])
 assert.equal(r.tema,'')
})

test('Caduca después de doce turnos declarativos, las consultas no los gastan',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi hermana se llama Ilse')
 for(let i=0;i<15;i++)contiene(turno('¿Cómo se llama mi hermana?'),'Ilse')
 for(let i=0;i<12;i++)turno('Tengo un cuaderno de dibujo')
 omite(turno('¿Cómo se llama mi hermana?'),'Ilse')
})

test('La etiqueta tarea por sí sola no separa una pregunta personal de su hilo',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi perro se llama Calcetín','relato')
 contiene(turno('¿Cómo se llama mi perro?','tarea'),'Calcetín')
 assert.equal(turno('¿Cómo se llama la unidad de presión?','tarea').respuesta,'')
 contiene(turno('Resume todo lo que hablamos','tarea'),'Calcetín')
})

test('Una clase de objeto permite volver a una actividad sin repetir el sustantivo',()=>{
 const {turno}=crearHiloCharla73()
 turno('Me llamo Julia y estoy aprendiendo a tocar la batería','relato')
 turno('ayer tuve mi primer concierto','relato')
 const c=turno('la verdad me fue fatal jaja','animo')
 assert.equal(c.tema,'concierto')
 assert.equal(c.detalle,'me fue fatal')
 assert.equal(c.cambio,false)
 contiene(turno('¿te acuerdas de mi instrumento?','retoma'),'batería')
 contiene(turno('¿qué instrumento toco?','seguimiento'),'batería')
 contiene(turno('¿cómo me llamo?'),'Julia')
 contiene(turno('¿qué te conté del concierto?'),'fatal')
})

test('No presupone una interpretación musical a partir de palabras aisladas',()=>{
 const {turno}=crearHiloCharla73()
 turno('Necesito cargar mi batería')
 turno('Toco una canción')
 turno('Mi prima toca el piano')
 const r=turno('¿Recuerdas mi instrumento?')
 contiene(r,'No tengo')
 omite(r,'piano','batería','canción')
})

test('Recupera herramientas de la red y señala instrumentos ambiguos',()=>{
 const {turno}=crearHiloCharla73()
 turno('Me compré un martillo')
 contiene(turno('¿Qué te conté de mi herramienta?'),'martillo')
 turno('Ensayo con mi guitarra')
 turno('Estoy aprendiendo a tocar el piano')
 contiene(turno('¿Recuerdas mi instrumento?'),'¿A cuál','guitarra','piano')
})

test('La categoría enlaza la mención inicial y el nombre posterior',()=>{
 const {turno}=crearHiloCharla73()
 turno('Adopté una gata')
 turno('Se llama Nube')
 contiene(turno('¿Cómo se llama mi mascota?'),'Nube')
 turno('También tengo un perro llamado Sultán')
 contiene(turno('¿Cómo se llama mi mascota?'),'¿A cuál','Nube','Sultán')
 contiene(turno('¿Y mi perro?'),'Sultán')
})

test('No aplica al objeto el nombre del sujeto de la misma frase',()=>{
 const {turno}=crearHiloCharla73()
 turno('Mi hermana Laura adoptó un gato')
 contiene(turno('¿Cómo se llama mi hermana?'),'Laura')
 omite(turno('¿Cómo se llama el gato?'),'Laura')
})

test('La corrección con un sujeto expreso recupera su hilo y conserva el atributo',()=>{
 const {turno}=crearHiloCharla73()
 turno('mi novia se llama Vero')
 turno('mi hermano se llama Daniel')
 contiene(turno('¿cómo se llama mi novia?'),'Vero')
 turno('perdón, mi hermano se llama Matías','rectifica')
 contiene(turno('¿y mi hermano?','retoma'),'Matías')
 contiene(turno('¿cómo se llama mi pareja?'),'Vero')
 omite(turno('¿qué te conté de mi hermano?'),'Daniel','Vero')
})

test('Una declaración nueva puede cambiar el foco después de una valoración',()=>{
 const {turno}=crearHiloCharla73()
 turno('Tengo una entrevista de trabajo')
 assert.equal(turno('Pues la neta, me fue fatal jaja','animo').tema,'entrevista de trabajo')
 const c=turno('Me mudé a Barcelona')
 assert.equal(c.tema,'Barcelona')
 assert.equal(c.cambio,true)
 omite(turno('¿Qué recuerdas de la entrevista?'),'Barcelona')
})

test('Los verbos introductorios no desplazan al sujeto ni a su actividad',()=>{
 const {turno}=crearHiloCharla73()
 turno('Resulta que mi gata se llama Vega')
 contiene(turno('¿Qué nombre tiene mi gata?'),'Vega')
 turno('Te cuento que mi hermana Dirogu trabaja en Lafoce')
 turno('Mi primo Sabaro trabaja en Nuropi')
 const r=turno('¿Dónde trabaja Dirogu?')
 contiene(r,'Lafoce')
 omite(r,'Nuropi')
})
