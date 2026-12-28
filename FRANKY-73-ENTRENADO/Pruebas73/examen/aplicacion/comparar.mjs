import {cargar,evaluar,resumen,guardar} from './evaluar.mjs'
const a=evaluar(cargar('salida-A')),b=evaluar(cargar('salida-B'))
const delta=(A,B)=>Object.fromEntries(Object.keys(A).map(k=>[k,B[k]-A[k]]))
function comparar(grupo){
const f=x=>!grupo||grupo===x.grupo
const A=resumen(a.filter(f)),B=resumen(b.filter(f))
return {A,B,diferencia:delta(A,B)}
}
const cambios={}
for(const k of ['numero','unidad','correcto','alta','abstiene']){
const ids=v=>a.filter((x,i)=>x[k]!==b[i][k]&&b[i][k]===v).map(x=>x.id)
cambios[k]={pasaASi:ids(true),pasaANo:ids(false)}
}
const total=comparar()
guardar('comparacion',{total,cambios,porGrupo:Object.fromEntries([...new Set(a.map(x=>x.grupo))].map(k=>[k,comparar(k)]))})
guardar('evaluacion',{A:a,B:b})
console.log(total,cambios)
