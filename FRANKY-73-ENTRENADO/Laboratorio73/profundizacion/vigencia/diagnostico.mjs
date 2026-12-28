// Uso de material retirado para entender los fallos iniciales. Estas
// puntuaciones no miden generalización. No se modifica el examen anterior.
import {readFileSync} from 'node:fs'
import {vigencia73} from '../../../codigo37/app/razonarVigencia73.mjs'
import {casos} from '../../../Pruebas73/examen/revision/historias.mjs'
import {evaluar} from '../../../Pruebas73/examen/revision/evaluar.mjs'
const dialogos=JSON.parse(readFileSync(new URL('../../../Pruebas73/examen/dialogo/casos.json',import.meta.url),'utf8'))
function ejecutar({turnos}){
 const filas=turnos.slice(0,-1).flatMap((s,i)=>s.split('.').map((s,j)=>({s:s.trim(),i:i+1,j:j+1})).filter(f=>f.s))
 return vigencia73(turnos.at(-1),filas)
}
const revision={}
for(const c of casos){
 const r=ejecutar(c)
 const conteo=revision[c.tipo]??={aciertos:0,cedidos:0,total:0}
 conteo.total++
 if(r===null)conteo.cedidos++
 else if(evaluar(c,r.texto))conteo.aciertos++
}
const dialogo={total:dialogos.length,intervenciones:dialogos.filter(c=>ejecutar(c)!==null).map(c=>c.id)}
console.log(JSON.stringify({revision,dialogo},null,2))
