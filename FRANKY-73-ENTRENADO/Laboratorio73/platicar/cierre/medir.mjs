import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {cierre73} from '../../../codigo37/app/despedir73.mjs'
import {entrenamiento} from './ejemplos.mjs'
import {validacion} from './validacion.mjs'
import {ajustar,contexto} from './ajustar.mjs'

export function medir(){
 const {pesos,perdida}=ajustar(entrenamiento)
 const contraste=entrenamiento.filter(f=>f.grupo==='contraste').length
 const ajuste={originales:entrenamiento.length-contraste,contraste,coeficientes:Object.keys(pesos).length,
  pasos:[0,600,1200,1800],entropiaCruzada:perdida}
 const conteo={vp:0,fp:0,vn:0,fn:0}
 const grupos={},errores=[]
 for(const [i,f] of validacion.entries()){
  const {cerrar,puntuacion}=cierre73(f.q,contexto(f.tipo))
  conteo[(cerrar===f.cerrar?'v':'f')+(cerrar?'p':'n')]++
  const g=grupos[f.grupo]??={n:0,aciertos:0}
  g.n++
  if(cerrar===f.cerrar)g.aciertos++
  else errores.push({fila:i+1,esperado:f.cerrar,puntuacion:+puntuacion.toFixed(4)})
 }
 const {vp,fp,fn}=conteo
 return {ajuste,validacion:{n:validacion.length,...conteo,precision:+(vp/(vp+fp)).toFixed(4),
  sensibilidad:+(vp/(vp+fn)).toFixed(4),grupos,errores}}
}

if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const resultado=medir()
 writeFileSync(new URL('./resultado.json',import.meta.url),JSON.stringify(resultado,null,2)+'\n')
 console.log(resultado.validacion)
}
