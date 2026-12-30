import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const filas=JSON.parse(readFileSync('B.json'))
assert.equal(filas.length,744)
const previo='82c3b73'
const resumen={version:'4e5d4c4ed7b057b10a4b28ce21d1bedbba3cec91',sinAPI:previo,regla:'El par solo acierta con ambas respuestas correctas. Error prevalece sobre abstención. Un null explícito válido en un control ambiguo es acierto.',tareas:{}}
function vacio(){return {grupos:0,aciertos:0,errores:0,abstenciones:0}}
for(const tarea of ['induccion','transferencia','analogia']){
  const T=resumen.tareas[tarea]={determinados:vacio(),ambiguos:vacio(),familias:{},estadosPorConsulta:{}}
  for(const par of Object.values(Object.groupBy(filas.filter(r=>r.tarea===tarea),r=>r.id))){
    const tipo=par[0].esperado===null?'ambiguos':'determinados', f=par[0].f
    const F=T.familias[f]??={tipo,unidad:par.length===2?'par':'caso',...vacio()}
    const resultados=par.map(({estado,valor,esperado})=>{
      T.estadosPorConsulta[estado]=(T.estadosPorConsulta[estado]??0)+1
      if(!estado||/error|inv[aá]lid|excepci[oó]n/i.test(estado)||valor==='ERROR_valor')return 'errores'
      return valor===esperado?'aciertos':valor===null?'abstenciones':'errores'
    })
    const clave=resultados.includes('errores')?'errores':resultados.includes('abstenciones')?'abstenciones':'aciertos'
    for(let x of [T[tipo],F]){x.grupos++;x[clave]++}
  }
  console.log(tarea,T.determinados,T.ambiguos,T.estadosPorConsulta)
}
writeFileSync('comparacion.json',JSON.stringify(resumen,null,2)+'\n')
