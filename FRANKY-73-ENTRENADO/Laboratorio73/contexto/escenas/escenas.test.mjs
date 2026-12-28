import {test} from 'node:test'
import assert from 'node:assert/strict'
import {escenaLibre73} from '../../../codigo37/app/leerEscenaLibre73.mjs'

function resolver(s,q,previa){
 const filas=s.split('. ').map((s,i)=>Object.freeze({s,i:i+1,j:1}))
 const salida=escenaLibre73(q,Object.freeze(filas),previa)
 if(salida){
  assert.ok(salida.evidencia.length)
  for(const e of salida.evidencia)assert.equal(e.contenido,filas[e.turno-1].s)
  if(salida.valor)assert.ok(s.includes(salida.valor))
 }
 return salida
}
const responde=(s,q,v,p)=>assert.equal(resolver(s,q,p)?.valor,v,s+' | '+q)
const noAfirma=(s,q)=>assert.ok(resolver(s,q)?.valor==null,s+' | '+q)
test('Cambios de nombre, orden y relleno conservan las asignaciones',()=>{
 for(const [a,b] of [['Alisa','Alix'],['Tino','Dino'],['Yara','Yuri'],['Luz','Sol']]){
  for(const [x,y] of [['pianista','dentista'],['diseñadora','piloto'],['zulema','tiloma']]){
   const iz=a+' es la '+x,der=b+' es la '+y
   for(const texto of [iz+' y '+der,der+'. '+iz,iz+'. Me falta un bolígrafo. '+der]){
    responde(texto,'¿Cómo se llama la '+x+'?',a)
    responde(texto,'¿Quién es la '+y+'?',b)
    responde(texto,'¿Qué oficio tiene '+a+'?',x)
   }
  }
 }
})
test('Consulta de gustos en ambos sentidos con elipsis y categorías',()=>{
 const texto='A Hugo le gusta la natación y a Beto el patinaje'
 responde(texto,'¿Qué le gusta a Beto?','patinaje')
 responde(texto,'¿A quién le gusta la natación?','Hugo')
 noAfirma(texto,'¿Qué bebida le gusta a Hugo?')
 const clasificado='El color favorito de Noa es el verde. Su bebida favorita es el té'
 responde(clasificado,'¿Qué bebida prefiere Noa?','té')
 responde(clasificado,'¿Cuál es el color favorito de Noa?','verde')
})
test('No se mezcla un apodo con un nombre de otra persona',()=>{
 const s='A Diana le dicen Gala. A Pablo le dicen Pico'
 responde(s,'¿Quién es Gala?','Diana')
 responde(s,'¿Cómo le dicen a Pablo?','Pico')
 noAfirma(s,'¿Cómo le dicen a Paula?')
 responde('Mi tortuga se llama Luna. Le decimos Cuca','¿Cuál es el apodo de mi tortuga?','Cuca')
})
test('Seguimiento con el mismo atributo y otro referente',()=>{
 const s='La llave es de bronce y el aro de hierro'
 responde(s,'¿De qué está hecha la llave?','bronce')
 responde(s,'¿Y el aro?','hierro','¿De qué está hecha la llave?')
 noAfirma(s,'¿De qué está hecha la copa?')
})
test('El complemento de propiedad distingue dos objetos con la misma cabeza',()=>{
 const s='La pelota de Adela es roja y la de Miriam es verde'
 responde(s,'¿De qué color es la pelota de Miriam?','verde')
 noAfirma(s,'¿De qué color es la pelota de Ana?')
 assert.equal(resolver(s,'¿De qué color es la pelota?').estado,'desconocido')
})
test('Una rectificación depende del sujeto y del atributo',()=>{
 const s='La pelota es amarilla. Perdón, la bolsa es morada'
 responde(s,'¿De qué color es la pelota?','amarilla')
 responde(s+'. Corrijo, la pelota es gris','¿De qué color es la pelota?','gris')
 responde('La copa es roja. La copa es de acero','¿De qué color es la copa?','roja')
 const r=resolver('La copa es roja. La copa es azul','¿De qué color es la copa?')
 assert.equal(r.estado,'contradiccion')
 assert.deepEqual(r.evidencia.map(x=>x.turno),[1,2])
})
test('Lugar desmentido, otro lugar desmentido y movido sin destino',()=>{
 const s='La radio está en el armario',q='¿Dónde está la radio?'
 responde(s+'. La radio no está en el patio',q,'armario')
 noAfirma(s+'. La radio ya no está allí',q)
 noAfirma(s+'. La moví a otro lugar',q)
 const r=resolver(s+'. La radio ahora está en otro lugar',q)
 assert.equal(r.estado,'desconocido')
 assert.match(r.pregunta,/lugar.*radio/u)
})
test('Los papeles del verbo y la dirección de la pregunta importan',()=>{
 const s='Rita cosió el vestido y Daniel cosió la manta'
 responde(s,'¿Quién cosió el vestido?','Rita')
 responde(s,'¿Qué cosió Daniel?','manta')
 noAfirma(s,'¿Quién pintó el vestido?')
 responde('Luz ganó la final y Eva ganó la semifinal','¿Quién ganó la final?','Luz')
 noAfirma('Nora trabaja en Haro','¿En qué ciudad vive Nora?')
})
test('Elección de un elemento, sin sobreescribir una consulta directa',()=>{
 const s='La novela es en japonés y el drama en portugués. Voy a ver el drama'
 const r=resolver(s,'¿En qué idioma está la obra que voy a ver?')
 assert.equal(r.valor,'portugués')
 assert.deepEqual(r.evidencia.map(x=>x.turno),[1,2])
 responde(s,'¿En qué idioma está la novela?','japonés')
})
test('Negación, condiciones e informes indirectos no afirman el dato',()=>{
 for(const s of ['Si la silla es amarilla, la compro','Nadie dijo que la silla es amarilla',
  'La silla no es amarilla','Creo que la silla es amarilla'])noAfirma(s,'¿De qué color es la silla?')
})
test('Las consultas son efímeras y acotadas',()=>{
 responde('La mesa es de pino','¿De qué material es la mesa?','pino')
 assert.equal(escenaLibre73('¿De qué material es la mesa?',[]),null)
 assert.equal(escenaLibre73('¿De qué material es la mesa?',Array(25).fill({s:'La mesa es de cobre'})),null)
 assert.equal(escenaLibre73('¿Qué tal?',[{s:'Hola',i:1,j:1}]),null)
})
test('Elipsis del sujeto y actualización de otro objeto',()=>{
 responde('El balón es blanco. Pinté el florero de gris','¿De qué color es el balón?','blanco')
 responde('El vaso está en la despensa. Guardé la bufanda en la entrada','¿Dónde está el vaso?','despensa')
 responde('El bolígrafo es rojo. Ahora es negro','¿De qué color es el bolígrafo?','negro')
 responde('La taza era de metal. Ahora es de barro','¿De qué está hecha la taza?','barro')
})
