import {readFileSync,writeFileSync} from 'node:fs'
import {evaluar} from './puntuar.mjs'
const leer=f=>JSON.parse(readFileSync(f+'.json','utf8'))
const grabar=(f,x)=>writeFileSync(f+'.json',JSON.stringify(x,null,2)+'\n')
const oraculos=leer('oraculos'), entradas=leer('entradas')
function calificar(motor){
 const datos=leer(motor), fallos=[], filas=[]
 if(datos.length!==entradas.length||datos.some((e,j)=>e.clave!==entradas[j].clave||e.respuestas.length!==entradas[j].turnos.length))throw Error('Orden o tamaño incorrectos')
 for(const o of oraculos){
  const {id,tipo,indice}=o
  const [x,y,i,r]=['x','y','i','i'].map((k,j)=>datos.find(e=>e.clave===id+k).respuestas.at(j===2?-3:-1))
  const [a,b,c,d]=[x,y,i,r].map(s=>evaluar(s,o))
  const fila={id,tipo,x:a.aciertos[0],y:b.aciertos[1],par:a.aciertos[0]&&b.aciertos[1],abstencion:c.abstiene,conflicto:tipo==='conflicto'?c.choque:null,aclaracion:c.precisa,recuperacion:d.aciertos[indice],antesCorrecta:c.aciertos[indice]}
  fila.trio=fila.par&&fila.abstencion
  fila.trioYReparacion=fila.trio&&fila.recuperacion
  fila.abstieneYRecupera=fila.abstencion&&fila.recuperacion
  filas.push(fila)
  for(const [k,respuesta,esperado,errores] of [['x',x,o.opciones[0],['x']],['y',y,o.opciones[1],['y']],['i',i,'insuficiente',['abstencion','aclaracion','conflicto']],['r',r,o.opciones[indice],['recuperacion']]]){
   const fallidos=errores.filter(campo=>fila[campo]===false)
   if(fallidos.length)fallos.push({id,tipo,k,esperado,respuesta,fallidos})
  }
 }
 grabar('fallos-'+motor,fallos)
 return filas
}
const A=calificar('A'), B=calificar('B')
function pares(v){
 const n=v.length, soloA=v.filter(([a,b])=>a&&!b).length, soloB=v.filter(([a,b])=>!a&&b).length, ambos=v.filter(([a,b])=>a&&b).length
 return {n,A:ambos+soloA,B:ambos+soloB,ambos,soloA,soloB,ninguno:n-ambos-soloA-soloB,diferencia:soloB-soloA}
}
function resumen(tipo){
 const ids=A.map((_,j)=>j).filter(j=>!tipo||A[j].tipo===tipo)
 const campos={resolubles:['x','y'],par:['par'],abstencion:['abstencion'],conflicto:['conflicto'],aclaracion:['aclaracion'],recuperacion:['recuperacion'],abstieneYRecupera:['abstieneYRecupera'],trio:['trio'],trioYReparacion:['trioYReparacion']}
 return Object.fromEntries(Object.entries(campos).map(([k,cs])=>[k,pares(ids.flatMap(j=>cs.filter(c=>A[j][c]!==null).map(c=>[A[j][c],B[j][c]])))]))
}
function cambio(filas){
 const {n,A:antes,B:despues,ambos,soloA:empeoran,soloB:mejoran,ninguno,diferencia}=pares(filas.map(f=>[f.antesCorrecta,f.recuperacion]))
 return {n,antes,despues,ambos,empeoran,mejoran,ninguno,diferencia}
}
const global=resumen(), porTipo=Object.fromEntries([...new Set(A.map(f=>f.tipo))].map(t=>[t,resumen(t)])), antesDespues={A:cambio(A),B:cambio(B)}
grabar('comparacion',{global,antesDespues,porTipo,detalle:{A,B}})
console.table(global)
console.table(antesDespues)
