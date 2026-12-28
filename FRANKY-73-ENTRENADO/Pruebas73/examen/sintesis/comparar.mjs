import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {claves,reserva} from './generador.mjs'
const R=reserva()
const [A,B]=['A','B'].map(v=>{
  const r=JSON.parse(readFileSync(new URL(v+'.json',import.meta.url)))
  assert.equal(r.length,R.length)
  r.forEach(({id,...c},i)=>{
    assert.equal(id,R[i].id)
    for(const k of claves)assert.deepEqual(c[k].predicciones.map(({x,y})=>({x,y})),JSON.parse(JSON.stringify(R[i].prueba)))
  })
  return r
})
const ac=p=>p.clase==='acierto'
const bien=(c,m)=>c[m].predicciones.every(ac)
const obj=lista=>Object.fromEntries(lista)
const contar=(ps,clase)=>ps.filter(p=>p.clase===clase).length
function puntos(ps){
  const errorAlto=contar(ps,'errorAlto')
  return {n:ps.length,aciertos:ps.filter(ac).length,errores:contar(ps,'error')+errorAlto,errorAlto,abstenciones:contar(ps,'abstencion')}
}
function medir(datos,m){
  const ps=datos.flatMap(c=>c[m].predicciones)
  const grupos=[...new Set(datos.map(c=>c.familia))]
  const completas=datos.filter(c=>bien(c,m)).map(c=>c.id)
  const enteros=grupos.filter(g=>datos.filter(c=>c.familia===g).every(c=>bien(c,m)))
  return {...puntos(ps),leyes:completas.length,grupos:enteros.length,completas,enteros,
    elegidas:datos.flatMap(c=>c[m].consultas).filter(s=>s.origen==='sondeo').length,
    tramos:obj(['interior','exterior'].map(t=>[t,puntos(ps.filter(p=>p.tramo===t))])),
    porFamilia:obj(grupos.map(g=>[g,puntos(datos.filter(c=>c.familia===g).flatMap(c=>c[m].predicciones))]))}
}
function cambios(a,b,m,n){
  const ganadas=[],perdidas=[],transiciones={},porLey={}
  a.forEach((c,i)=>{
    const d=b[i]
    assert.equal(c.id,d.id)
    if(bien(c,m)!==bien(d,n))(bien(d,n)?ganadas:perdidas).push(c.id)
    let delta=0
    c[m].predicciones.forEach((p,j)=>{
      const q=d[n].predicciones[j]
      const t=p.clase+'->'+q.clase
      transiciones[t]=(transiciones[t]??0)+1
      delta+=Number(ac(q))-Number(ac(p))
    })
    if(delta)porLey[c.id]=delta
  })
  return {ganadas,perdidas,transiciones,porLey}
}
function seccion(control){
  const [a,b]=[A,B].map(r=>r.filter(c=>c.control===control))
  const edicion=r=>({...obj(claves.map(m=>[m,medir(r,m)])),baseASondeo:cambios(r,r,'base','sondeo'),azarASondeo:cambios(r,r,'azar','sondeo')})
  if(control)for(const r of [a,b])for(let i=0;i<r.length;i+=2)for(const m of claves){
    const observable=c=>[c[m].consultas,c[m].predicciones.map(({x,valor,confianza,estado})=>({x,valor,confianza,estado}))]
    assert.deepEqual(observable(r[i]),observable(r[i+1]))
  }
  return {A:edicion(a),B:edicion(b),deAaB:obj(claves.map(m=>[m,cambios(a,b,m,m)]))}
}
const resultado={leyes:seccion(false),controles:seccion(true)}
writeFileSync(new URL('comparacion.json',import.meta.url),JSON.stringify(resultado,null,2)+'\n')
for(const [s,t] of Object.entries(resultado))for(const v of ['A','B'])for(const m of claves){
 const {aciertos,errores,errorAlto,abstenciones,leyes,grupos,elegidas}=t[v][m]
 console.log(s,v,m,aciertos,errores,errorAlto,abstenciones,leyes,grupos,elegidas)
}
