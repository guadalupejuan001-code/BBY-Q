import {readFileSync} from 'node:fs'
import {entrenar66,validarOficio66,reconocer66} from './oficio66.mjs'
let inicial
export function modelo66(p){
 if(p.oficio66!=null)return p.oficio66
 if(!inicial){
  const d=JSON.parse(readFileSync(new URL('./datos/oficio-inicial66.json',import.meta.url),'utf8'))
  if(!d||!validarOficio66(d))throw Error('No pude comprobar el ajuste inicial de tareas.')
  inicial=d
 }
 return inicial
}
export function repasar66(semilla,p){
 const base=modelo66(p)
 const r=entrenar66(semilla,base,modelo66({}))
 if(p.oficio66==null&&!r.aceptar){
  // En el primer repaso fijar en el perfil local la base que ya usaba el
  // chat. Una propuesta descartada nunca reemplaza los pesos en uso.
  return {...r,fijar:true,propuesta:structuredClone(base),detalle:r.detalle+' Se mantiene la formación incluida en la edición 66.'}
 }
 return {...r,fijar:r.aceptar}
}
export function interpretar66(frase,perfil){
 return reconocer66(frase,modelo66(perfil),modelo66({}))
}
