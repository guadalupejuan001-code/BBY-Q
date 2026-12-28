import {resolve} from 'node:path'
import {readFileSync} from 'node:fs'
const {inducir72,transferir72,predecir72}=await import(resolve(process.argv[2]??'codigo37/app/induccion72.mjs'))
const material=f=>JSON.parse(readFileSync('Pruebas72/corte5/transferencia/'+f+'.json'))
const or=material('oraculos')
let inicio=performance.now(),correctos=0,fallos=0
const tabla=material('datos')
const filas=[]
for(let i=0;i<tabla.length;i++){
 const {id,origen,destino,pruebas}=tabla[i]
 const {nombre,correctos:real}=or[i]
 const t=performance.now(),m=inducir72(origen),tr=transferir72(m,destino),ms=performance.now()-t
 const resp=pruebas.map(x=>predecir72(tr,x).valor)
 const ok=resp.filter((v,j)=>v===real[j]).length,err=resp.filter((v,j)=>v!==null&&v!==real[j]).length
 correctos+=ok;fallos+=err
 const formulas=m.reglas.filter(x=>x.seleccionada).map(x=>x.formula)
 filas.push({id,nombre,formulas,origen:m.estado,transferencia:tr.transferencia,formulasDestino:tr.reglas.filter(x=>x.seleccionada).map(x=>x.formula),ok,err})
 if(i>=24)console.error(id,ms.toFixed(0),ok,err,formulas[0]?.slice(0,80)??'-',formulas.length,tr.transferencia)
}
console.error('exactas',correctos,'err',fallos,'tiempo',Math.round(performance.now()-inicio))
console.log(JSON.stringify(filas,null,2))
