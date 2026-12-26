import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {crearFrase60} from '../app/frase60.mjs'
import {crearPalabras59} from '../app/palabras59.mjs'
import {relato56} from '../app/relato56.mjs'
import {fecha56} from '../app/lengua56.mjs'

test('60 · cambiar tiempo, sujeto y objeto por separado conserva la negación',()=>{
 const f=crearFrase60()
 assert.equal(f.turno('Pon en plural el sujeto de «La niña no abre el cofre».'),'Las niñas no abren el cofre.')
 assert.equal(f.turno('¿Y esa oración en futuro con el objeto en plural?'),'Las niñas no abrirán los cofres.')
 assert.equal(f.turno('¿Y esa oración en pasado con el sujeto en singular?'),'La niña no abrió los cofres.')
 assert.equal(f.turno('¿Y en presente?'),'La niña no abre los cofres.')
 assert.equal(f.turno('Pon el sujeto de «La profesora escribe unas cartas» en plural.'),'Las profesoras escriben unas cartas.')
 assert.equal(f.turno('¿Y esa misma oración en futuro con una sola carta?'),'Las profesoras escribirán una carta.')
 f.borrar()
 assert.equal(f.turno('¿Y esa misma frase en pasado?'),null)
})
test('60 · sin inventar cantidades, asumir nombres ni reutilizar una frase privada',()=>{
 const f=crearFrase60()
 assert.match(f.turno('Pasa a singular el sujeto de «Dos alumnos compran una libreta».'),/cantidad/)
 assert.equal(f.turno('Cambia el sujeto a plural en «El vecino guardaba tres sellos».'),'Los vecinos guardaban tres sellos.')
 assert.match(f.turno('¿Y esa frase en futuro con el objeto directo en singular?'),/cantidad/)
 assert.match(f.turno('¿Y esa frase en futuro y en pasado?'),/incompatibles/)
 assert.equal(f.turno('¿Y la frase en presente?'),'Los vecinos guardan tres sellos.')
 f.borrar()
 assert.equal(f.turno('Esto es privado. Pon en futuro «La maestra lee un cuento».'),null)
 assert.equal(f.turno('¿Y esa frase en plural?'),null)
})
test('60 · verbos inventados con significado irregular, tiempo ambiguo y vuelta al tema',()=>{
 const v=crearPalabras59()
 v.turno('Para mí sulmar significa hacer.')
 assert.match(v.turno('¿Qué significa sulmé?').directa,/«hice»/)
 assert.match(v.turno('¿Y sulmaban?').directa,/«hacían» en pasado imperfecto/)
 assert.match(v.turno('¿Y qué significa sulmamos?').directa,/hicimos.*hacemos.*contexto/)
 assert.doesNotMatch(v.turno('¿Y qué significa sulmamos ayer?').directa,/hacemos/)
 assert.doesNotMatch(v.turno('¿Y qué significa sulmamos ahora?').directa,/hicimos/)
 v.turno('¿Cuándo sale el sol?')
 assert.equal(v.turno('¿Y sulmarás?'),null)
 assert.match(v.turno('Volviendo a mi verbo, ¿qué significa sulmarás?').directa,/«harás».*futuro.*tú/)
 v.borrar()
 assert.equal(v.turno('Volviendo a mi verbo, ¿qué significa sulmarás?'),null)
})
test('60 · no confundir el final de un nombre con un artículo ante la fecha',()=>{
 for(const nombre of ['Mariela','Luna','Camila']){
  assert.equal(fecha56(nombre+' ahora').marca,'ahora')
  assert.equal(fecha56(nombre+' ayer').marca,'ayer')
 }
 assert.equal(fecha56('Durante la mañana').marca,'')
})
test('60 · la vuelta a una historia conserva las personas y descarta el supuesto',()=>{
 const h=relato56()
 h.turno('Mariela tenía dos cuadernos.')
 h.turno('Mariela compró tres cuadernos.')
 assert.match(h.turno('¿Y si Mariela regalara dos cuadernos?').texto,/3 cuadernos/)
 assert.match(h.turno('¿Cuántos cuadernos tiene Mariela ahora en el relato original?').texto,/5 cuadernos/)
 h.turno('Paula tenía nueve cuadernos.')
 assert.match(h.turno('Volvamos a Mariela, ¿cuántos cuadernos le quedan?').texto,/Mariela.*5 cuadernos/)
 assert.match(h.turno('¿Y Paula?').texto,/Paula.*9 cuadernos/)
 assert.match(h.turno('¿En la historia original, cuántos cuadernos tiene Mariela ahora?').texto,/Mariela.*5 cuadernos/)
 assert.equal(h.sucesos().length,3)
})
test('60 · chat temporal con corrección, combinaciones, contexto y referentes incompletos',t=>{
 const home=mkdtempSync(join(tmpdir(),'lengua60-'))
 t.after(()=>rmSync(home,{recursive:true,force:true}))
 const turnos=[
  'Cada gollo contiene siete zunas.','Cada zuna contiene dos milos.',
  '¿Cuántos milos hay en dos gollos?','Corrijo, cada zuna contiene tres milos.',
  '¿Y cuántos milos hay ahora en dos gollos?','/nuevo',
  'Cada estuche contiene tres plumas.','Cada bote contiene cuatro plumas.',
  'Tengo dos estuches y un bote.','¿Cuántas plumas hay en cada uno?','/nuevo',
  'Cada cofre contiene cinco perlas.','Tengo dos cofres y una bolsa.',
  '¿Cuántas perlas hay en cada uno?','/nuevo',
  'Alicia tenía quince globos.','Alicia regaló cuatro globos.','Paula tenía veinte globos.',
  '¿Qué es una molécula?','Regresando a Alicia, ¿cuántos globos le quedan?','¿Y Paula?','/nuevo',
  'Pasa a plural el sujeto de «La maestra lee un libro».','¿Y esa frase en futuro?',
  '¿Y esa misma oración con el objeto en plural?','/nuevo',
  'Para mí solbar significa escribir.','¿Y qué significa solbaré?','¿Qué es una molécula?',
  'Volviendo a mi verbo, ¿qué significa solbaron?','¿Y solbaremos?','/salir',''
 ]
 const r=spawnSync(process.execPath,[fileURLToPath(new URL('../app/reverse.mjs',import.meta.url)),'--chat'],{
  cwd:home,env:{HOME:home,PATH:process.env.PATH,XDG_DATA_HOME:join(home,'datos'),OPENCODE_DB:'',REVERSE_DISTRO:'local'},
  input:turnos.join('\n'),encoding:'utf8',timeout:60000
 })
 assert.equal(r.status,0,r.stderr)
 assert.match(r.stdout,/28 milos.*42 milos/s)
 assert.match(r.stdout,/Cada estuche tiene 3 plumas\. Cada bote tiene 4 plumas\./)
 assert.match(r.stdout,/No tengo una regla para «bolsa».*¿A cuál/)
 assert.match(r.stdout,/Alicia.*11 globos.*Paula.*20 globos/s)
 assert.match(r.stdout,/Las maestras leen un libro.*Las maestras leerán un libro.*Las maestras leerán unos libros/s)
 assert.match(r.stdout,/«escribiré».*«escribieron».*«escribiremos»/s)
})
