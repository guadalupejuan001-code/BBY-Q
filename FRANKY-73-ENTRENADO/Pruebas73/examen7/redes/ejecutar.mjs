import {inducirRed73,predecirRed73} from '../../../codigo37/app/inducirRed73.mjs'
import {analogiaRed73,transferirRed73} from '../../../codigo37/app/analogiaRed73.mjs'
import {casos} from './generar.mjs'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
assert.equal(process.argv[2],'B')
const datos=[]
for (const {id,f,demos,p,filas} of casos()){
  let modelo,fallo
  if(demos)try{modelo=inducirRed73(structuredClone(demos))}catch(e){fallo=e.name}
  for(const {tarea,consulta,esperado} of filas){
    let estado,valor
    try{
      if(fallo)throw {name:fallo}
      let r=tarea==='analogia'?analogiaRed73(structuredClone(p)):
        tarea==='induccion'?predecirRed73(modelo,structuredClone(consulta)):
        transferirRed73(modelo,structuredClone({...p,consulta}))
      estado=typeof r?.estado==='string'?r.estado:'ERROR_estado'
      valor=r?.valor===null||typeof r?.valor==='string'?r.valor:'ERROR_valor'
    }catch(e){estado='ERROR_'+e.name;valor=null}
    datos.push({id,f,tarea,esperado,estado,valor})
  }
}
writeFileSync('B.json',JSON.stringify(datos)+'\n')
console.log(datos.length)
