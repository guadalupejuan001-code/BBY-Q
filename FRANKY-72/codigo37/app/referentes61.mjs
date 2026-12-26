// Selección por rasgos, posición y tamaño en la escena, con referentes de la
// pregunta anterior. Solo se resuelven propiedades medibles o etiquetas tentativas.
import {normal59 as norm} from './indice59.mjs'
import {predecir61} from './aprenderVista61.mjs'
import {region61,breve61} from './metodo61.mjs'

const normal=s=>norm(s).replace(/\b(roj|negr|blanc|amarill|morad|cuadrad|redond|verdos)a(s?)\b/g,'$1o$2').replace(/\bredondo(s?)\b/g,'circulo$1')
const ordinales=['primer','segund','tercer','cuart','quint','sext','septim','octav','noven','decim']
const ordinal=s=>s.replace(/\b(?:primer[ao]?|segund[ao]|tercer[ao]?|cuart[ao]|quint[ao]|sext[ao]|septim[ao]|octav[ao]|noven[ao]|decim[ao])\b/g,m=>String(1+ordinales.findIndex(k=>m.startsWith(k))))
const formas=['circulo','cuadrado','elipse','triangulo','rectangulo','irregular']
const colores=['rojo','verde','azul','cian','amarillo','naranja','negro','blanco','gris','morado','marron','magenta','rosa']
const mencionado=(s,k)=>(' '+s+' ').includes(' '+k+' ')||(' '+s+' ').includes(' '+k+'s ')||(' '+s+' ').includes(' '+k+'es ')
const direcciones={izquierda:['x',1],derecha:['x',-1],arriba:['y',1],abajo:['y',-1],encima:['y',1],debajo:['y',-1]}
const resumen=(v,r)=>{
 const dentro=v.palabras.filter(o=>o.region===r.id).map(o=>o.texto).join(' ')
 return region61(r,r.id)+(dentro?' El OCR sugiere «'+breve61(dentro)+'».':'')
}
export function referentes61(d,pregunta){
 const v=d.vista
 if(!v)return null
 const n=ordinal(normal(pregunta)).replace(/^(?:(?:entonces|ahora|y|pero|dime|oye) )+/,'')
 const pred=predecir61(d.vocabulario,v.regiones)
 const etiquetas=[...new Set(d.vocabulario?.ejemplos?.map(x=>x.etiqueta)||[])]
 const etiqueta=etiquetas.find(k=>mencionado(n,normal(k)))
 const f=formas.find(k=>mencionado(n,k)),c=colores.find(k=>mencionado(n,k))
 const pos=n.match(/\b(izquierda|derecha|arriba|abajo|encima|debajo)\b/)?.[1]
 const tam=(/\bmas (?:espacio|area|pixeles|superficie)\b/.test(n)?'mayor':/\bmenos (?:espacio|area|pixeles|superficie)\b/.test(n)?'menor':null)||n.match(/\b(mayor|menor|mas (?:grande|peque[nñ][ao]|anch[ao]|alt[ao]|chic[ao]))\b/)?.[0]
 const i=n.match(/(?:\b(?:region|zona|figura|numero) (\d+)\b|\b(\d+) (?:region|zona|figura)\b|\b(?:la|el) (\d+)$)/)
 const id=i?+(i[1]||i[2]||i[3]):null
 const cuenta=/^cuant[oa]s\b/.test(n)
 if(v.hipotesis?.length&&/\b(?:tapad[oa]|ocult[oa]|detras|imagina\w*|hipotesis|complet[oa]|posible|asegurar|certeza|segur[oa]|demostrar)\b/.test(n))return 'No puedo confirmar la figura completa. '+v.hipotesis[0].texto
 if(!etiqueta&&!f&&!pos&&!tam&&!id&&!c){
   if(/^(?:que|cuales|muestra\w*|dime)\b/.test(n)&&/\b(?:figuras|formas|zonas|regiones|contornos)\b/.test(n)){
     d.grupo=v.regiones.map(r=>r.id)
     return v.regiones.length?v.regiones.slice(0,10).map(r=>resumen(v,r)).join(' '):'No distinguí regiones de tamaño suficiente.'
   }
   return null
 }
 if(!/^(?:cuant[oa]s?|cual(?:es)?|que|hay|ves|donde|como|de que|describe\w*|muestra\w*|sigue|todavia|se ve|es |tiene|en que|el |la |los |las |por que|parece|identifica|puedes)\b/.test(n))return null
 if(/\b(?:porcentaje|proporcion|predomina|fondo)\b/.test(n))return null
 const todas=v.regiones
 let a=todas
 if(id!==null)a=a.filter(r=>r.id===id)
 if(f)a=a.filter(r=>norm(r.forma)===f)
 if(etiqueta)a=a.filter(r=>pred.some(p=>p.indice===r.id&&p.etiqueta===etiqueta))
 const sinColor=a
 if(c)a=a.filter(r=>norm(r.color)===c)
 if(!a.length&&c&&sinColor.length&&(f||id||etiqueta)&&!cuenta){
   return 'No la distingo de color '+c+'. '+sinColor.slice(0,4).map(r=>resumen(v,r)).join(' ')
 }
 if(pos){
   const [eje,signo]=direcciones[pos]
   if(/\b(?:izquierda|derecha|encima|debajo|arriba|abajo) (?:de|del|respecto)\b/.test(n)){
     if(a.length!==1)return 'Para comparar posiciones necesito una sola figura de referencia. Indica el número de región.'
     const ref=a[0]
     a=todas.filter(r=>r!==ref&&signo*(r.centro[eje]-ref.centro[eje])<0)
   }else if(a.length){
     const extremo=Math.min(...a.map(r=>signo*r.centro[eje]))
     a=a.filter(r=>r.centro[eje]*signo===extremo)
   }
 }else if(tam){
   if(!f&&!etiqueta&&!c&&!id&&d.grupo?.length)a=todas.filter(r=>d.grupo.includes(r.id))
   const k=tam.includes('anch')?'ancho':tam.includes('alt')?'alto':'pixeles'
   const valor=/menor|peque|chic/.test(tam)?Math.min(...a.map(r=>r[k])):Math.max(...a.map(r=>r[k]))
   a=a.filter(r=>r[k]===valor)
 }
 if(!a.length)return (cuenta?'Encontré 0 coincidencias. ':'')+(etiqueta?'No tengo candidatos suficientes para «'+etiqueta+'» en esta imagen.':'No encuentro una región que coincida con esa descripción.')
 d.grupo=a.map(r=>r.id)
 let razon=''
 if(etiqueta)razon=' '+pred.find(x=>x.etiqueta===etiqueta&&a.some(r=>r.id===x.indice)).motivo
 const cab=etiqueta?'Veo '+a.length+(a.length===1?' candidato':' candidatos')+' a «'+etiqueta+'». ':cuenta?'Cuento '+a.length+' coincidencias. ':tam?'Por tamaño de la zona medida, '+(a.length>1?'hay empate. ':'destaca una región de '+a[0].pixeles+' píxeles. '):''
 return cab+a.slice(0,5).map(r=>resumen(v,r)).join(' ')+razon
}
