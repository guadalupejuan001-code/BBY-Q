import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
assert.equal(process.argv[2],'B')
execFileSync('sha256sum',['-c','SELLO.sha256'])
const {inducir73,inferir73,sondear73}=await import('../../../codigo37/app/programas73.mjs')
const panel=JSON.parse(readFileSync('oraculos.json','utf8'))
const predicciones=panel.map(({id,inicio,reserva,respuestasReserva,consultas})=>{
  const aprender=filas=>inducir73(structuredClone(filas))
  function consultar(m){
    return consultas.map(x=>{
      const p=inferir73(m,x.slice())
      return {valor:p?.valor??null,confianza:p?.confianza??null,estado:p?.estado??null}
    })
  }
  const base=consultar(aprender(inicio))
  function ampliar(activo){
    const filas=inicio.slice(), quedan=reserva.map((_,i)=>i), pasos=[]
    let m=aprender(filas)
    for(let t=0;t<3;t++){
      let pos=0, respaldo=null
      if(activo){
        const s=sondear73(m,quedan.map(i=>reserva[i].slice()))
        pos=quedan.findIndex(i=>JSON.stringify(reserva[i])===JSON.stringify(s?.x))
        if(pos<0){pos=0;respaldo=s==null?'nulo':'fuera de lista'}
      }
      const [i]=quedan.splice(pos,1)
      pasos.push({i,x:reserva[i],respaldo})
      filas.push([...reserva[i],respuestasReserva[i]])
      m=aprender(filas)
    }
    return {pasos,predicciones:consultar(m)}
  }
  return {id,base:{pasos:[],predicciones:base},azar:ampliar(false),activa:ampliar(true)}
})
writeFileSync('salidas-B.json',JSON.stringify(predicciones,null,2)+'\n')
