import {readFileSync} from 'node:fs'
import {analizar,alternativas,ordenar,indicios,producto,preparar} from './modeloSelector73.mjs'

let modelo
const vacio=estado=>({estado,id:null,candidatos:[]})
export function recomendar73(texto){
  const q=analizar(texto)
  if(q.estado)return vacio(q.estado)
  modelo??=preparar(JSON.parse(readFileSync(new URL('./datos/selector73.json',import.meta.url),'utf8')))
  const m=modelo
  const lista=ordenar(m,alternativas(m,q))
  if(!lista.length)return vacio('insuficiente')
  const candidatos=lista.slice(0,5).map(({i,p})=>{
    const {id,titulo,alias}=m.fichas[i]
    return {id,titulo,puntaje:+p.toFixed(5),alias:[...alias]}
  })
  const [a,b]=lista
  const empate=b&&(a.p-b.p<1e-6||a.x[8]&&b.x[8]&&!q.forma)
  const confianza=producto(indicios(q,lista),m.elegir)
  const incompatible=q.forma&&!a.forma
  const estado=incompatible?'insuficiente':empate?'ambiguo':confianza>=m.umbral?'recomendado':
    b&&a.p-b.p<a.p*0.24?'ambiguo':'insuficiente'
  return {estado,id:estado==='recomendado'?candidatos[0].id:null,candidatos}
}
