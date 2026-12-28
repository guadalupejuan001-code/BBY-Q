import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {generar} from './generador.mjs'
const modos=['solo','real','control'], banco=generar()
const datos={}, resumen={}, familias=[], contrastes=[]
const cuenta=(filas,tipo)=>filas.filter(f=>f.juicio===tipo).length
function medir(filas){
  const completas=clave=>new Set(filas.map(f=>f[clave])).size-new Set(filas.filter(f=>f.juicio!=='acierto').map(f=>f[clave])).size
  const alta=filas.filter(f=>f.valor!==null&&f.confianza>=0.8)
  return {N:filas.length,aciertos:cuenta(filas,'acierto'),abstenciones:cuenta(filas,'abstencion'),errores:cuenta(filas,'error'),
    altas:alta.length,aciertosAltos:cuenta(alta,'acierto'),erroresAltos:cuenta(alta,'error'),
    seriesCompletas:completas('serie'),familiasCompletas:completas('familia')}
}
for(const e of ['A','B']){
  const filas=readFileSync(e+'.jsonl','utf8').trim().split('\n').map(l=>JSON.parse(l))
  assert.equal(filas.length,1728)
  let i=0
  for(const s of banco)for(const modo of modos)for(const tramo of ['cerca','lejos'])for(const [x,y] of s[tramo]){
    const f=filas[i++]
    assert.deepEqual([f.serie,f.familia,f.modo,f.tramo,f.x,f.y,f.juicio],
      [s.id,s.familia,modo,tramo,x,y,f.valor===null?'abstencion':f.valor===y?'acierto':'error'])
  }
  for(const modo of modos){
    const clave=e+'-'+modo, conjunto=filas.filter(f=>f.modo===modo)
    datos[clave]=conjunto
    resumen[clave]={total:medir(conjunto)}
    for(const tramo of ['cerca','lejos']) resumen[clave][tramo]=medir(conjunto.filter(f=>f.tramo===tramo))
    for(const familia of new Set(banco.map(s=>s.familia))){
      const fs=conjunto.filter(f=>f.familia===familia)
      familias.push({clave,familia,...medir(fs),cerca:cuenta(fs.filter(f=>f.tramo==='cerca'),'acierto'),lejos:cuenta(fs.filter(f=>f.tramo==='lejos'),'acierto')})
    }
  }
}
function contraste(a,b){
  const x=datos[a],y=datos[b],delta=(k)=>resumen[a].total[k]-resumen[b].total[k]
  const cambios={puntos:[0,0,0],series:[0,0,0],familias:[0,0,0]}
  for(const [unidad,paso] of [['puntos',1],['series',12],['familias',48]]){
    const orden=z=>z.toSorted((f,g)=>f.serie<g.serie?-1:f.serie>g.serie?1:0)
    const u=orden(x),v=orden(y)
    for(let i=0;i<u.length;i+=paso){
      const d=cuenta(u.slice(i,i+paso),'acierto')-cuenta(v.slice(i,i+paso),'acierto')
      cambios[unidad][1-Math.sign(d)]++
    }
  }
  contrastes.push({diferencia:a+' menos '+b,...Object.fromEntries(Object.keys(resumen[a].total).slice(1).map(k=>[k,delta(k)])),ganan_empatan_pierden:cambios})
}
for(const modo of modos)contraste('B-'+modo,'A-'+modo)
for(const e of ['A','B'])for(const m of ['solo','control'])contraste(e+'-real',e+'-'+m)
writeFileSync('comparacion.json',JSON.stringify({resumen,contrastes,familias},null,2)+'\n')
console.table(Object.fromEntries(Object.entries(resumen).map(([k,v])=>[k,{...v.total,cerca:v.cerca.aciertos,lejos:v.lejos.aciertos}])))
console.table(contrastes.map(({ganan_empatan_pierden,...fila})=>fila))
