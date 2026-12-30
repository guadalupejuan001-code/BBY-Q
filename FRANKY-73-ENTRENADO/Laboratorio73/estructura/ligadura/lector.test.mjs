import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ligadura73} from '../../../codigo37/app/resolverLigadura73.mjs'

const filas=(...frases)=>frases.flatMap((s,i)=>s.split('. ').map((s,j)=>({s,i:i+1,j:j+1})))
function comprobar(esperado,pregunta,...texto){
 const fs=filas(...texto)
 const r=ligadura73(pregunta,fs)
 assert.ok(r,JSON.stringify({pregunta,texto}))
 const estado=esperado===null?'desconocido':esperado===false?'contradiccion':'hipotesis'
 assert.equal(r.estado,estado,JSON.stringify({texto,pregunta,r}))
 assert.equal(r.valor,esperado||null)
 assert.equal(r.decisivo,true)
 assert.ok(r.evidencia.length)
 for(const e of r.evidencia)assert.ok(fs.some(x=>x.i===e.turno&&x.j===e.clausula&&x.s===e.contenido))
 if(esperado)assert.ok(r.evidencia.some(e=>e.contenido.includes(esperado)))
 else{assert.equal(r.confianza,0);assert.match(r.pregunta,/^¿.+\?$/u)}
 return r
}
test('El predicado se comparte. Los objetos permanecen separados',()=>{
 comprobar('naranjas','¿Qué compró Delia?','Mara compró peras y Delia naranjas')
 comprobar('peras','¿Qué compró Delia?','Delia compró peras y Mara naranjas')
 comprobar('lápices','¿Qué compró Carlos?','Luna, Carlos y Vida compraron libros, lápices y tela, respectivamente')
 comprobar('Reus','¿Dónde vive Carlos?','Luna y Carlos viven en Rubí y Reus, respectivamente')
 comprobar(null,'¿Qué compró Mara?','Mara y Delia compraron peras y naranjas')
})
test('La inversión distingue destinatario y objeto',()=>{
 comprobar('Dora','¿Quién recibió el ramo?','Félix entregó el ramo a Dora')
 comprobar('Félix','¿A quién entregó Dora el ramo?','Dora entregó el ramo a Félix')
 comprobar('arcilla','¿Qué le toca a mi socio?','Preparé arcilla para mi socio y harina para mi abuela')
 comprobar('harina','¿Qué le toca a mi abuela?','Preparé arcilla para mi socio y harina para mi abuela')
})
test('Dos identidades con un mismo nombre requieren desambiguación',()=>{
 const q='¿Dónde vive la gerente?', escena='Ari Lima vive en Loja. Ari Soto vive en Zamora'
 comprobar(null,q,escena,'La gerente se llama Ari')
 comprobar('Loja',q,escena,'La gerente se llama Ari','La gerente es Ari Lima')
 const r=comprobar('Zamora',q,escena,'La gerente es Ari Soto')
 assert.deepEqual(r.evidencia.map(e=>[e.turno,e.clausula]),[[1,2],[2,1]])
})
test('La prioridad entre fuentes no depende del orden',()=>{
 const q='¿De qué color es la cometa?',a='Según Elsa, la cometa es azul',b='Según Marc, la cometa es verde'
 comprobar(false,q,a,b)
 comprobar(false,q,b,a)
 comprobar('azul',q,a,b,'Marc se equivocó')
 comprobar('azul',q,a,'El aviso dice que la cometa es azul')
 comprobar(false,q,'El aviso dice que la cometa es azul y el boletín dice que es verde')
})
test('Una baja tiene alcance local y nunca rellena un hueco',()=>{
 const q='¿De qué metal es la nave?',f='La nave es de cobre'
 comprobar(null,q,f,'Me equivoqué')
 comprobar('cobre',q,f,'La puerta es de oro','Me equivoqué')
 comprobar('hierro',q,f,'Retiro lo de cobre','La nave es de hierro')
 comprobar(null,'¿Qué día es la cita?','La cita es el lunes','Cambiaron el día de la cita')
 comprobar(null,'¿Dónde vive Mara?','Mara vive en Altea','Mara no vive en Altea')
 comprobar(null,'¿De qué color es la aurora?','La aurora es roja','La aurora ahora es de otro color')
})
test('Identidad, argumento y atributo se comprueban por separado',()=>{
 comprobar('K73','¿Qué matiz tiene Zorga?','El matiz de Zorga es K73','El tono de Zorga es J19','El matiz de Rima es J70')
 comprobar(null,'¿Qué pidió Alma?','Alma pidió un plato. Olga pidió fideos')
 comprobar(null,'¿Qué compró Nino?','Nino compró un objeto')
 comprobar(null,'¿Dónde vive Mara?','Mara trabaja en Mérida. Otra mujer vive en Murcia')
 comprobar(null,'¿Quién lleva la medalla?','Un hombre lleva la medalla')
 comprobar(null,'¿Dónde vive Maia?','Quizá Maia vive en Bilbao')
})
test('La consulta es de sólo lectura y delega otros dominios',()=>{
 const fs=filas('Mara vive en Altea')
 const copia=structuredClone(fs)
 assert.equal(ligadura73('¿Y ahora?',fs,'¿Dónde vive Mara?')?.valor,'Altea')
 assert.equal(ligadura73('¿Cuánto es 6 por 4?',fs),null)
 assert.equal(ligadura73('¿Quién salta?',[]),null)
 assert.equal(ligadura73('¿Dónde vive Mara?',Array(25).fill(fs[0])),null)
 assert.deepEqual(fs,copia)
})
