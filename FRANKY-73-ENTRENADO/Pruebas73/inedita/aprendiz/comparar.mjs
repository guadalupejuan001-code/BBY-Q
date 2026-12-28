import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import assert from 'node:assert/strict'
execFileSync('sha256sum',['-c','SELLO.sha256'])
const leer=archivo=>JSON.parse(readFileSync(archivo,'utf8'))
const panel=leer('oraculos.json'), salidas=leer('salidas-B.json')
assert.deepEqual(salidas.map(s=>s.id),panel.map(p=>p.id))
const modos=['base','azar','activa']
const fallos=[]
const detalle=panel.map(({id,n,perfil,reserva,inicio,consultas,respuestasConsulta},k)=>{
  const datos={id,n,perfil,iniciales:inicio.length}
  for(const modo of modos){
    const {pasos,predicciones}=salidas[k][modo]
    assert.equal(predicciones.length,consultas.length)
    assert.equal(pasos.length,modo==='base'?0:3)
    assert.equal(new Set(pasos.map(p=>p.i)).size,pasos.length)
    pasos.forEach(({i,x},j)=>{assert.deepEqual(x,reserva[i]);if(modo==='azar')assert.equal(i,j)})
    let cubiertas=0,aciertos=0,erroresAlta=0
    const marcas=predicciones.map(({valor,confianza,estado},i)=>{
      const responde=Number.isFinite(valor)
      const esperado=respuestasConsulta[i]
      if(responde)cubiertas++
      if(valor===esperado){aciertos++;return 1}
      const errorAlta=responde&&Number.isFinite(confianza)&&confianza>=0.8
      if(errorAlta)erroresAlta++
      fallos.push({id,modo,i,x:consultas[i],esperado,valor,confianza,estado,errorAlta})
      return 0
    })
    datos[modo]={marcas,aciertos,cubiertas,erroresAlta,completos:+(aciertos===marcas.length),respaldos:pasos.filter(p=>p.respaldo).length}
  }
  return datos
})
function resumen(filas){
  const r={leyes:filas.length,consultas:filas.reduce((a,f)=>a+f.base.marcas.length,0)}
  for(const modo of modos){
    const t={}
    for(const campo of ['aciertos','cubiertas','erroresAlta','completos','respaldos']){
      t[campo]=filas.reduce((a,f)=>a+f[modo][campo],0)
    }
    t.abstenciones=r.consultas-t.cubiertas
    t.errores=t.cubiertas-t.aciertos
    r[modo]=t
  }
  for(const [a,b] of [['azar','base'],['activa','base'],['activa','azar']]){
    let ganancias=0,perdidas=0,leyesMejor=0,leyesPeor=0
    for(const f of filas){
      if(f[a].aciertos>f[b].aciertos)leyesMejor++
      if(f[a].aciertos<f[b].aciertos)leyesPeor++
      f[a].marcas.forEach((x,i)=>{
        const d=x-f[b].marcas[i]
        if(d>0)ganancias++
        if(d<0)perdidas++
      })
    }
    r[a+'Sobre'+b]={ganancias,perdidas,neto:ganancias-perdidas,leyesMejor,leyesPeor}
  }
  return r
}
const total=resumen(detalle)
const porEntradas=Object.fromEntries([1,2,3,4].map(n=>[n,resumen(detalle.filter(f=>f.n===n))]))
const porInicio={mixto:resumen(detalle.filter(f=>f.perfil==='N')),restringido:resumen(detalle.filter(f=>f.perfil!=='N'))}
const guardar=(archivo,obj)=>writeFileSync(archivo,JSON.stringify(obj,null,2)+'\n')
guardar('resumen.json',{total,porEntradas,porInicio,detalle})
guardar('fallos.json',fallos)
writeFileSync('RESULTADOS.sha256',execFileSync('sha256sum',['SELLO.sha256','salidas-B.json','resumen.json','fallos.json']))
console.log(JSON.stringify(total,null,2))
