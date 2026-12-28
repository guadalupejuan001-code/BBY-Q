// Sólo las recompensas por método y categoría se distribuyen al chat.
import {caso73} from './universos.mjs'
import {estudiar73,registrar73,metodos73} from '../codigo37/app/estrategias73.mjs'
import {writeFileSync} from 'node:fs'
const base={},n=8000
function episodio(semilla,ajustar){
 const t=Object.fromEntries([...metodos73,'aprendida'].map(k=>[k,{aciertos:0,errores:0,puntos:0}]))
 const filas=new Set()
 for(let i=0;i<n;i++){
  const d=caso73('metaaprendizaje',i,semilla).entrada
  const clave=JSON.stringify(d)
  if(filas.has(clave))throw Error('Tarea repetida')
  filas.add(clave)
  const h=estudiar73(d,base)
  for(const a of [...h.registros,{...h.elegido,metodo:'aprendida'}])
   for(const k in t[a.metodo])t[a.metodo][k]+=a[k]
  if(ajustar)registrar73(base,h.grupo,h.puntos)
 }
 return {semilla,tareas:n,consultas:n*3,metodos:t}
}
const entrenamiento=episodio(44107,true),validacion=episodio(50239,false)
writeFileSync(process.argv[2],JSON.stringify(base,null,1)+'\n')
console.log(JSON.stringify({entrenamiento,validacion},null,1))
