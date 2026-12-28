// Vincular una etiqueta visible a un destino exige dos fuentes independientes.
// Las coordenadas nunca se usan para tocar una pantalla ni para inventar una URL.
import {normal59 as norm} from './indice59.mjs'
import {ubicacion61} from './explicar61.mjs'
import {breve61} from './metodo61.mjs'
const unido=x=>norm(x).replaceAll(' ','')
function cifras(s){
 return (s.match(/[+−-]?\d+(?:[.,]\d+)?/gu)||[]).map(z=>z.replace(',','.').replace('−','-')).join('|')
}
export function anclas61(imagen,pagina){
 const v=imagen.vista,p=pagina.pagina
 if(!v||!p)throw Error('Necesito una captura y una página con etiquetas de enlaces.')
 if(!v.palabras.length)throw Error('Necesito texto legible en la captura. Sin OCR no puedo asociarlo con los enlaces del HTML.')
 const a=unido(v.texto),b=unido(p.texto)
 if(!a||!b||a.length<16||a!==b||cifras(v.texto)!==cifras(p.texto)){
   throw Error('La lectura de la captura y el texto de la página no coinciden lo suficiente. No asocié enlaces por su posición.')
 }
 const candidatos=[]
 for(const [i,e] of p.enlaces.entries()){
   const k=unido(e.texto)
   if(k.length<3||k.length>80||a.indexOf(k)===-1||a.indexOf(k)!==a.lastIndexOf(k)||p.enlaces.filter(x=>unido(x.texto)===k).length!==1)continue
   const caja=ubicacion61(v,e.texto)
   if(!caja)continue
   const visible=caja.match(/«([^»]+)»/)?.[1]
   const corregido=visible&&norm(visible)!==norm(e.texto)
   const detalle='Enlace '+(i+1)+' · '+breve61(e.texto,80)+'. '+caja+(corregido?' El HTML permite separar «'+visible+'» como «'+breve61(e.texto,80)+'».':'')
   candidatos.push({id:i+1,clave:k,detalle})
 }
 if(!candidatos.length)throw Error('El texto coincide, pero no encontré un rótulo de enlace único con posición comprobable.')
 const fuente='Cotejé '+imagen.nombre+' con '+pagina.nombre+'. Coinciden las letras y cifras normalizadas. Los destinos salen del HTML.'
 return {candidatos,fuente,resumen:fuente+'\n'+candidatos.slice(0,8).map(z=>z.detalle).join('\n')}
}
export function elegirAncla61(d,rotulo){
 const a=d?.anclas?.candidatos.find(x=>x.clave===unido(rotulo))
 if(!a)throw Error('No tengo un destino único cotejado. Vincula primero una captura con su página, por ejemplo «Vincula panel.png con panel.html».')
 return a
}
