import {catalogo60,crearCiencias59} from '../codigo37/app/ciencias59.mjs'
import {lectura60} from '../codigo37/app/lectura60.mjs'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
const i=catalogo60(),l=lectura60(i)
const pares=[...l.pares.values()].map(({origen:a,mencion:b,campo,frase})=>({
 a:a.id,b:b.id,origen:a.nombre,mencion:b.nombre,area:a.area,otra:b.area,campo,frase,
 nuevo:!i.grafo.get(a.id).has(b.id),fuente:a.fuente
}))
const perfil={},e=crearCiencias59()
const material=JSON.stringify([...i.porId.values()])
const resumen={fichas:i.porId.size,titulos:i.titulos.size,terminos:i.expresiones,pares:l.aristas,entreAreas:l.cruces,nuevos:l.nuevos}
console.log(JSON.stringify({resumen,material:createHash('sha256').update(material).digest('hex'),
  archivo:createHash('sha256').update(readFileSync(new URL('../codigo37/app/lectura60.mjs',import.meta.url))).digest('hex'),
  repaso:e.turno('/estudio60',{perfil}),pares},null,1))
