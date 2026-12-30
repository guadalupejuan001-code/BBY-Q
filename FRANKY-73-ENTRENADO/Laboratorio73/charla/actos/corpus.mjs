import {readFileSync} from 'node:fs'
import {normal23} from '../../../codigo37/app/intencion23.mjs'

export function leer(nombre){
 const datos=[],vistas=new Set()
 let tipo
 const texto=readFileSync(new URL(nombre+'.txt',import.meta.url),'utf8')
 for(const linea of texto.trim().split(/\r?\n/)){
  if(!linea)continue
  if(/^\[[a-z]+\]$/.test(linea)){
   tipo=linea.slice(1,-1)
   continue
  }
  const [q,antes='inicio',extra]=linea.split('|')
  // Misma normalización que rasgos24, incluso si cambia la puntuación
  // o el turno previo. Evitar separar dos lecturas del mismo texto.
  const clave=normal23(q).replace(/\b\d+(?:\.\d+)?\b/g,'numero')
  if(extra!==undefined||!clave||!tipo||vistas.has(clave))throw Error('Revisar '+linea)
  vistas.add(clave)
  datos.push({q,antes,tipo,clave})
 }
 const tipos=new Set(datos.map(d=>d.tipo))
 if(tipos.size!==18||datos.some(d=>d.antes!=='inicio'&&!tipos.has(d.antes)))
  throw Error('Clase desconocida en '+nombre)
 return datos
}
