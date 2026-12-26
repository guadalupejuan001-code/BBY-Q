// Red auxiliar de vocabulario del material publicado. No modifica el catálogo,
// los pesos de la red personal ni las relaciones científicas verificadas.
// Cada enlace conserva la oración que lo motivó y se vuelve a calcular al leer.
import {normal59 as norm,raiz59} from './indice59.mjs'
const cache=new WeakMap()
const stop=new Set('trabajo media medio peso tanto limite errores error dato datos razon prueba control cambio rango sentido reposo muestra grupo vida orden forma estado enlace movimiento energia fuerza tiempo masa sistema campo proceso funcion temperatura producto solucion presion base luz valor diferencia variacion unidad distancia longitud cuerpo potencia corriente efecto equilibrio dominio tiempo numero numeros escala area parte punto cantidad color serie relacion mezcla promedio altura carga'.split(' '))
const forma=s=>norm(s).split(' ').map(raiz59).join(' ')
const par=(a,b)=>[a.id,b.id].sort().join('|')
function construir(i){
 const titulos=new Map(),pares=new Map(),red=new Map()
 const fichas=[...i.titulos.values()].map(grupo=>grupo[0])
 for(const f of fichas){
  const k=forma(f.nombre)
  if(k.length>=5&&!stop.has(k)&&!k.match(/\d/))titulos.set(k,f)
  red.set(f.id,new Map())
 }
 function conectar(a,b,prueba){
  if(a.id===b.id||!red.has(a.id)||!red.has(b.id))return
  const k=par(a,b)
  if(pares.has(k))return
  pares.set(k,prueba)
  red.get(a.id).set(b.id,{f:b,prueba});red.get(b.id).set(a.id,{f:a,prueba})
 }
 for(const f of fichas)for(const [campo,nombre] of [['explicacion','explicación'],['ejemplo','ejemplo']]){
  for(const frase of f[campo].split(/(?<=[.!?]) +/u)){
   const palabras=forma(frase).split(' ')
   for(let j=0;j<palabras.length;j++)for(let k=Math.min(j+8,palabras.length);k>j;k--){
    const t=titulos.get(palabras.slice(j,k).join(' '))
    if(!t)continue
    if(!forma(f.nombre).includes(forma(t.nombre)))conectar(f,t,{origen:f,mencion:t,campo,nombre,frase})
    j=k-1;break
   }
  }
 }
 const cruces=[...pares.values()].filter(p=>p.origen.area!==p.mencion.area)
 const nuevos=[...pares.values()].filter(p=>!i.grafo.get(p.origen.id).has(p.mencion.id))
 const aristas=pares.size
 return {pares,red,fichas:fichas.length,aristas,cruces:cruces.length,nuevos:nuevos.length}
}
export function lectura60(i){
 if(!cache.has(i))cache.set(i,construir(i))
 return cache.get(i)
}
export function indicios60(i,a,b){
 if(!a||!b||a.id===b.id)return null
 const g=lectura60(i)
 const prueba=g.pares.get(par(a,b))
 const explicar=p=>'En '+p.origen.nombre+' aparece «'+p.mencion.nombre+'». La '+(p.campo==='ejemplo'?'ficha da este ejemplo':p.nombre+' dice')+' «'+p.frase+'»'
 if(prueba)return {temas:[a,b],texto:'Hay una mención en el material de estudio. '+explicar(prueba)}
 // La rareza solo sirve para priorizar una lectura entre varias posibles.
 const x=g.red.get(a.id),y=g.red.get(b.id)
 if(!x||!y)return null
 const candidatos=[...x.values()].filter(z=>y.has(z.f.id)&&g.red.get(z.f.id).size<=9)
 const comunes=candidatos.sort((u,v)=>g.red.get(u.f.id).size-g.red.get(v.f.id).size)
 if(!comunes.length)return null
 const {f,prueba:p}=comunes[0],t=y.get(f.id).prueba
 return {temas:[a,f,b],texto:'Encontré una posible conexión de lectura. '+a.nombre+' → '+f.nombre+' → '+b.nombre+'.\n'+explicar(p)+'\n'+explicar(t)+'\nEstas menciones dan una pista. Por sí solas no establecen una causa.'}
}
