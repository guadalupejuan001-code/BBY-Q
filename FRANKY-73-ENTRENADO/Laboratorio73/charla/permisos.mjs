// Regresión abierta con las mismas peticiones de estilo que en la práctica.
// Esta vez se observa la salida del programa completo, sin pasarle etiquetas.
import {correr} from '../../Laboratorio60/lotes.mjs'
import {raiz,restaurar73} from '../restaurar.mjs'
import {dialogo} from './practica/pares.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const control=[]
for(const i of [0,100,200,300,400])for(const b of [0,1]){
 const turnos=dialogo('preferencia',i,b).map(x=>x.q||x)
 control.push({turnos,permiso:!!b})
}
const destino=join(raiz,'Pruebas73/charla/permisos.json')
const registros=[]
for(const corte of ['charla2','charla']){
 const c=restaurar73(corte)
 try{
  const r=await correr(join(c.actual,'codigo37/app/reverse.mjs'),control.map(x=>x.turnos),{paralelo:1})
  c.verificar()
  const casos=control.map(({turnos,permiso},i)=>{
   const pregunta=s=>/[¿?]/u.test(s)
   const cumple=!pregunta(r[i][1])&&permiso===pregunta(r[i].at(-1))
   return {permiso,turnos,respuestas:r[i],cumple}
  })
  const cumplidos=casos.filter(x=>x.cumple).length
  if(corte==='charla')assert.equal(cumplidos,10)
  console.log(corte,cumplidos,casos.length)
  registros.push({corte,cumplidos,casos})
 }finally{c.limpiar()}
}
const json=JSON.stringify(registros,null,2)+'\n'
if(process.argv.includes('--verificar'))assert.equal(readFileSync(destino,'utf8'),json)
else writeFileSync(destino,json)
