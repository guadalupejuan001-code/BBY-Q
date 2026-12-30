import {raiz} from '../restaurar.mjs'
import {normal23} from '../../codigo37/app/intencion23.mjs'
import {entrenamiento} from './cierre/ejemplos.mjs'
import {validacion} from './cierre/validacion.mjs'
import {leer as ejemplos} from '../charla/actos/corpus.mjs'
import {join} from 'node:path'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const dir=join(raiz,'Pruebas73')
const leer=f=>JSON.parse(readFileSync(join(dir,f),'utf8'))
const norm=q=>normal23(q).replace(/\b\d+\b/g,'numero')
const guiones=r=>['platica','escucha','contexto'].flatMap(k=>leer(r+'/'+k+'/guiones.json'))
const previos=['charla/examen','charla/segunda/examen','charla/final','platicar/examen'].flatMap(guiones)
const fijos=guiones('platicar/final')
const colisiones={}
const antes=previos.map(t=>JSON.stringify(t.map(norm)))
const mensajes=fijos.flat().map(norm)
assert.equal(new Set(fijos.map(d=>JSON.stringify(d.map(norm)))).size,30)
assert(fijos.every(d=>!antes.includes(JSON.stringify(d.map(norm)))))
for(const [k,lista] of Object.entries({
 cierre:entrenamiento.map(x=>x.q),
 validacion:validacion.map(x=>x.q),
 intenciones:['entrenamiento','desarrollo'].flatMap(e=>ejemplos(e).map(x=>x.clave)),
 anteriores:previos.flat(),
 desarrollo:leer('platicar/desarrollo-chat.json').flatMap(x=>x.turnos)
})){
 const otros=new Set(lista.map(norm))
 colisiones[k]=[...new Set(mensajes.filter(t=>otros.has(t)))]
}
const resultado={dialogos:fijos.length,anteriores:previos.length,total:mensajes.length,distintos:new Set(mensajes).size,colisiones}
const salida=join(dir,'platicar/separacion.json'),datos=JSON.stringify(resultado,null,2)+'\n'
if(process.argv.includes('--verificar'))assert.equal(datos,readFileSync(salida,'utf8'))
else writeFileSync(salida,datos)
console.log(datos)
