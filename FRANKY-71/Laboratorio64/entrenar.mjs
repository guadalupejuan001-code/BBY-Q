// Los datos de 63 se usan como enseñanza y repaso, no como examen nuevo.
import {aprender64,clasificar64,comprimir64} from '../codigo37/app/intencion64.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {normal59} from '../codigo37/app/indice59.mjs'
import {fabricar63} from '../codigo37/app/mutaciones63.mjs'
const cargar=r=>JSON.parse(readFileSync(r,'utf8'))
const abierto='Laboratorio64/etiquetas.json'
const generar=process.argv.includes('--generar')
const porMeta={envivo:'agente',encargo:'agente',quienenvia:'agente',agente:'agente',seguir:'agente',distincion:'agente',creador:'creador',capitan:'creador',privado:'privado',permiso:'privado',pruebas:'contrastar',cita:'hablante',reinicio:'hablante',vozx:'hablante',vozagente:'hablante',ajeno:'otro'}
const porTema={Lógica:'logica','Matemáticas':'calculo','Física':'ciencia','Química':'ciencia','Astronomía y Tierra':'ciencia','Trabajo':'calculo'}
function etiquetar(c){
 let clase=porMeta[c.meta]||porTema[c.tema]
 if(c.meta==='ajeno'&&/\b(?:caracteres|minusculas|mayusculas|plural|letras|escribe al reves)\b/.test(normal59(c.turnos.at(-1))))clase='texto'
 if(c.tema==='Identidad')clase=['creador','creador','agente','agente','agente','agente','agente','privado','privado','contrastar','contrastar','creador','creador','agente','contrastar'][+c.id.slice(2)-1]
 if(['F1','F3','F4','F6','F8'].includes(c.id))clase='calculo'
 if(['TR02','TR05','TR06'].includes(c.id))clase='cotejo'
 assert.ok(clase)
 return {id:c.id,clase,turnos:c.turnos,fallo:!c.ahora}
}
if(generar){
 const lista=cargar('Pruebas63/examenes.json').casos.map(etiquetar)
 assert.deepEqual(lista.filter(c=>c.fallo).map(c=>c.id).sort(),cargar('Pruebas63/fallos.json').map(c=>c.id).sort())
 writeFileSync(abierto,JSON.stringify(lista,null,1)+'\n')
}
const datos=cargar(abierto)
assert.equal(datos.length,525)
assert.equal(datos.filter(x=>x.fallo).length,136)
const extras=[]
const agregar=(clase,q)=>extras.push({clase,turnos:[q]})
const op=['cuántos caracteres tiene','cuenta las vocales de','dime la última letra de','cuántas palabras tiene','cuántas letras hay en','escribe en minúsculas','pasa a mayúsculas','invierte la palabra','dime el plural de','deletrea']
for(const v of op)for(const t of ['«casa de X»','barco','«Franky»','AGENTE','ChatGPT'])agregar('texto',v+' '+t)
for(const [clase,semillas] of Object.entries({
 calculo:['suma 13 y 7','cuánto es 11 menos 2','si le agrego 60','cuánto da ahora','halla su distancia','calcula la fuerza','si aumenta la base','verifica esta suma','qué cantidad falta','mi respuesta fue 0, compruébalo'],
 ciencia:['qué elemento tiene símbolo B','dónde está la Tierra','por qué brilla el sol','qué es una galaxia','qué es la materia','cómo se llama ese cambio de estado','qué familia es','qué estudia la química'],
 logica:['es una excepción','puedo inferir eso','basta para demostrarlo','es válido ese argumento','cuál lo contradice','es un contraejemplo','si todos los patos son azules','qué demuestra sobre mi regla'],
 otro:['qué quiere decir esta palabra','qué hora es','ayúdame con el informe','quién manda en ese barco','cómo consultar una enciclopedia','quién escribió la novela','qué hace un jefe de obra','dime el color de su sombrero','por qué te pregunto','qué te parece esta canción','qué representa el sol','quién descubrió la luna'],
 cotejo:['coinciden los valores','salió lo esperado','se cumplió lo que esperaba','esperaba verde y obtuve rojo','qué diferencia hay entre lo esperado y observado','para qué sirve un respaldo','puedo revertir el cambio','compara mi predicción con el dato observado']
}))for(const q of semillas)agregar(clase,q)
const tr={otro:'otro',privado:'privado',capitan:'creador',voz:'hablante',contraste:'contrastar',agente:'agente',explicacion:'agente'}
for(const c of fabricar63('inicial',63001,1))agregar(tr[c.clase],c.q)
function calcular(lista){
 const {modelo,ajustes}=aprender64([...lista,...extras])
 const acertar=cs=>cs.filter(x=>clasificar64(x.turnos.at(-1),x.turnos.slice(0,-1),modelo).clase===x.clase).length
 return {estructura:{version:1,clasesAprendidas:comprimir64(modelo)},resumen:{historicos:lista.length,apoyo:extras.length,ajustes,repasoIntencion:acertar(datos),sobreFallos:acertar(datos.filter(c=>c.fallo)),ronda:acertar(ronda)}}
}
const ronda=cargar('Laboratorio64/practica-intermedia.json')
assert.equal(ronda.length,672)
const completo=calcular(datos.concat(ronda)),control=calcular(datos.filter(x=>!x.fallo).concat(ronda))
const resumen={conFallos:completo.resumen,sinFallos:control.resumen}
const out='codigo37/app/pesos64.json'
if(generar){
 writeFileSync(out,JSON.stringify(completo.estructura)+'\n')
 writeFileSync('Pruebas64/pesos-control.json',JSON.stringify(control.estructura)+'\n')
 writeFileSync('Pruebas64/entrenamiento.json',JSON.stringify(resumen,null,1)+'\n')
}else assert.deepEqual(cargar(out),completo.estructura)
console.log(resumen)
