import {readFileSync} from 'node:fs'
import {ordenar73} from './gramaticaSintesis73.mjs'

// Se activa una sola vez por proceso. Las dos ablaciones no leen el modelo.
export const modoSintesis73=process.env.FRANKY_SIN_SINTESIS==='1'?'inicial':
 process.env.FRANKY_SINTESIS_UNIFORME==='1'?'uniforme':'entrenado'
const cache=new Map()
const topes=[0,40,512,1152,1152]
let pesos
export function buscarSintesis73(n,pasa,restante){
 if(!cache.has(n)){
  if(modoSintesis73==='entrenado')pesos??=JSON.parse(readFileSync(new URL('./datos/sintesis73.json',import.meta.url),'utf8'))
  cache.set(n,ordenar73(n,pesos,topes[n]))
 }
 const planes=cache.get(n)
 if(planes.length>restante)return {estado:'presupuesto',reglas:[],extra:0}
 const reglas=planes.filter(pasa)
 return {estado:reglas.length?'hipotesis':'sin ajuste',reglas,extra:planes.length}
}
