import {readFileSync,writeFileSync} from 'node:fs'
import {notas} from './evaluar.mjs'
const leer=v=>notas(JSON.parse(readFileSync(new URL(v+'.json',import.meta.url))))
const salida=(f,x)=>writeFileSync(new URL(f+'.json',import.meta.url),JSON.stringify(x,null,2)+'\n')
const A=leer('A'),B=leer('B')
const suma=a=>a.filter(x=>x.ok).length
function resumen(a){
 const trios=Array.from({length:20},(_,i)=>a.slice(3*i,3*i+3))
 return {total:suma(a),positivas:suma(a.filter((_,i)=>i%3!==2)),controles:suma(a.filter((_,i)=>i%3===2)),paresCompletos:trios.filter(t=>t[0].ok&&t[1].ok).length,triosCompletos:trios.filter(t=>t.every(x=>x.ok)).length}
}
const cambios=A.flatMap((a,i)=>a.ok===B[i].ok?[]:[{caso:a.caso,cambio:B[i].ok?'mejora':'retroceso',A:a.texto,B:B[i].texto}])
const cuentas={A:resumen(A),B:resumen(B),ambas:A.filter((a,i)=>a.ok&&B[i].ok).length,soloA:cambios.filter(c=>c.cambio==='retroceso').length,soloB:cambios.filter(c=>c.cambio==='mejora').length,ninguna:A.filter((a,i)=>!a.ok&&!B[i].ok).length}
salida('fallos',{A:A.filter(x=>!x.ok),B:B.filter(x=>!x.ok)})
salida('comparacion',{...cuentas,cambios,casos:A.map((a,i)=>({caso:a.caso,A:a.ok,B:B[i].ok}))})
console.log(cuentas)
