// Mismo dato, preguntas diferentes. La segunda definición detecta respuestas memorizadas.
import {correr} from '../Laboratorio60/lotes.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const v=process.argv[2]||'68'
const preguntas=readFileSync('Laboratorio68/preguntas.txt','utf8').trim().split('\n')
assert.equal(preguntas.length,100)
assert.equal(new Set(preguntas).size,100)
const grupos=preguntas.map(q=>['En mi proyecto un piflo es un cable que conecta la pantalla con la placa.',q])
const salida=await correr(process.argv[3]||(v==='68'?'codigo37/app/reverse.mjs':'../FRANKY-67/codigo37/app/reverse.mjs'),grupos,{lote:20,paralelo:2})
const datos=salida.map(([def,r],i)=>({id:i+1,q:preguntas[i],def,r,ambos:/\bpantalla\b/i.test(r)&&/\bplaca\b/i.test(r)}))
writeFileSync('Pruebas68/variantes'+v+'.json',JSON.stringify(datos,null,2))
console.log(v,datos.filter(x=>x.ambos).length,'de',datos.length)
