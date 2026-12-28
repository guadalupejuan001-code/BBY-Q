import {pathToFileURL} from 'node:url'
import {isAbsolute} from 'node:path'
import {panel,guardar,evaluar,resumen} from './evaluar.mjs'
const [version,ruta]=process.argv.slice(2)
if(version!=='B'&&(version!=='A'||!ruta||!isAbsolute(ruta)))throw Error('B o A <ruta-absoluta>')
const url=version==='B'?new URL('../../../codigo37/app/resolverEnunciado73.mjs',import.meta.url):pathToFileURL(ruta)
const {problema73}=await import(url)
const salida=[]
for(const {id,texto} of panel){
try{const {estado,valor,tema,unidad,confianza,supuestos}=await problema73(texto)
salida.push({id,respuesta:{estado,valor,tema,unidad,confianza,supuestos}})}
catch(e){salida.push({id,respuesta:{error:e.name}})}
}
guardar('salida-'+version,salida)
const casos=evaluar(salida)
guardar('fallos-'+version,casos.filter(x=>!x.correcto))
console.log(resumen(casos))
