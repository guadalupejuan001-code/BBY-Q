import {readFileSync,writeFileSync} from 'node:fs'
import {evaluar} from './criterio.mjs'
const leer=x=>JSON.parse(readFileSync(new URL(x+'.json',import.meta.url),'utf8'))
const guardar=(x,obj)=>writeFileSync(new URL(x+'.json',import.meta.url),JSON.stringify(obj,null,2)+'\n')
const oraculos=leer('oraculos'), textos=leer('textos')
const notas={}
for(const v of ['A','B']){
  const res=leer(v)
  if(res.length!==oraculos.length)throw Error(v)
  notas[v]=res.map(({clave,respuestas},i)=>{
    const o=oraculos[i], t=textos[i]
    if(clave!==t.clave||clave!==o.clave||respuestas.length!==t.turnos.length)throw Error(clave)
    const respuesta=respuestas.at(-1)
    return {clave,esperada:o.esperada,respuesta,...evaluar(respuesta,o)}
  })
  guardar('fallos'+v,notas[v].filter(x=>!x.acierto))
}
const pares=oraculos.map(({clave,id,nivel,formato,esperada},i)=>({clave,id,nivel,formato,tipo:['abierto','conflicto'].includes(esperada)?esperada:'concreto',A:notas.A[i].acierto,B:notas.B[i].acierto}))
function contar(p){
  const cuenta=f=>p.filter(f).length
  const sube=cuenta(x=>!x.A&&x.B), baja=cuenta(x=>x.A&&!x.B)
  return {n:p.length,A:cuenta(x=>x.A),B:cuenta(x=>x.B),diferencia:sube-baja,sube,baja,ambos:cuenta(x=>x.A&&x.B),ninguno:cuenta(x=>!x.A&&!x.B)}
}
function por(k){return Object.fromEntries([...new Set(pares.map(p=>p[k]))].map(g=>[g,contar(pares.filter(p=>p[k]===g))]))}
function grupos(n){return [...new Set(pares.map(p=>p.id))].map(id=>{const p=pares.filter(x=>x.id===id).slice(0,n);return {id,A:p.every(x=>x.A),B:p.every(x=>x.B)}})}
const resultados={global:contar(pares),tipo:por('tipo'),nivel:por('nivel'),formato:por('formato'),dosConcretas:contar(grupos(2)),trios:contar(grupos(3)),mejoran:pares.filter(p=>p.B&&!p.A).map(p=>p.clave),empeoran:pares.filter(p=>p.A&&!p.B).map(p=>p.clave),pares}
guardar('comparacion',resultados)
console.log(JSON.stringify({...resultados,pares:undefined},null,2))
