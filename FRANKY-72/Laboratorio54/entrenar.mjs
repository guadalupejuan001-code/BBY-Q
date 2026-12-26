// El conjunto de entrenamiento es el único insumo. No importa el evaluador.
import {readFileSync,writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {clases,rasgos,normal54,vector54,entrenar54,validarModelo54} from '../codigo37/app/criterio54.mjs'
const ruta=s=>new URL(s,import.meta.url)
const datos=readFileSync(ruta('ejemplos.json'))
const hash=b=>createHash('sha256').update(b).digest('hex')
const unicos=new Set()
const filas=JSON.parse(datos).map(({accion,texto})=>{
 if(!clases.includes(accion)||typeof texto!=='string'||!normal54(texto)||texto.length>1200||unicos.has(normal54(texto)))throw Error('Entrada de práctica inválida o duplicada')
 unicos.add(normal54(texto))
 return [clases.indexOf(accion),vector54(texto)]
})
const modelo={version:1,clases,rasgos:rasgos.map(r=>r[0]),iteraciones:180,tasa:0.58,regularizacion:0.05,
 ejemplos:clases.map((_,i)=>filas.filter(([j])=>j===i).length),datos:hash(datos),
 fuente:hash(readFileSync(ruta('../codigo37/app/criterio54.mjs'))),pesos:entrenar54(filas)}
validarModelo54(modelo)
const salida=ruta('../codigo37/app/datos/milthon54.json'),raw=JSON.stringify(modelo)+'\n'
if(process.argv.includes('--comprobar')){
 if(readFileSync(salida,'utf8')!==raw)throw Error('Los pesos entregados no se reproducen.')
}else writeFileSync(salida,raw)
console.log(JSON.stringify({filas:filas.length,porClase:modelo.ejemplos,sha256:hash(raw)}))
