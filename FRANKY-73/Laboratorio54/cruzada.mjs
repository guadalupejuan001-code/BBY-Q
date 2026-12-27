import {clases,normal54,entrenar54,modelo54,vector54,elegir54} from '../codigo37/app/criterio54.mjs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const datos=JSON.parse(readFileSync(new URL('ejemplos.json',import.meta.url),'utf8'))
const paquete=datos.map(d=>{
 const x=vector54(d.texto)
 const grupo=createHash('sha256').update(x.join('')).digest()[0]%5
 return {x,y:clases.indexOf(d.accion),grupo,texto:d.texto}
})
const cuenta=clases.map(()=>clases.map(()=>0)),aciertos=[],fallos=[]
for(let k=0;k<5;k++){
 const filas=paquete.filter(r=>r.grupo!==k).map(r=>[r.y,r.x])
 const pesos=entrenar54(filas)
 for(const r of paquete.filter(r=>r.grupo===k)){
  const a=elegir54(r.texto,undefined,{...modelo54(),pesos}).accion
  cuenta[r.y][clases.indexOf(a)]++
  if(a===clases[r.y])aciertos.push(r.texto)
  else fallos.push([clases[r.y],a,r.texto])
 }
}
console.log(JSON.stringify({metodo:'Cinco particiones por hash del vector. Filas reales y columnas previstas.',clases,cuenta,total:paquete.length,aciertos:aciertos.length,fallos},null,2))
