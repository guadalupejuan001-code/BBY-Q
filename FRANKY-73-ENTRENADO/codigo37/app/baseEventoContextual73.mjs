// Un símbolo conserva su grafía. El análisis de preguntas y declaraciones
// se comparte, pero solo las declaraciones pueden ser premisas.
import {normal59,raiz59} from './indice59.mjs'
import {analizarVerbo56,lemas56,participio56,gerundio56} from './verbos56.mjs'
import {cantidad56} from './numero56.mjs'

const derivados=new Map()
for(const v of lemas56())for(const t of [participio56(v),gerundio56(v)])if(t)derivados.set(normal59(t),normal59(v))
export function leer(s){
 return (s.normalize('NFC').match(/[\p{L}\d]+(?:[-_][\p{L}\d]+)*/gu)??[]).slice(0,96).map(t=>{
  const k=normal59(t),forma=analizarVerbo56(t)[0]
  return {t,k,raiz:raiz59(k),n:cantidad56(k),v:normal59(forma?.lema??derivados.get(k)??k),forma}
 })
}
export const unico=a=>[...new Set(a)]
export const hay=(xs,re)=>xs.some(t=>re.test(t.k))
export const con=(xs,key)=>xs.some(t=>t.k===key)
export const nombre=t=>!!t&&/^\p{Lu}/u.test(t.t)&&!det.test(t.k)&&!tiempo.test(t.k)&&!/^(?:a|al|de|en|del|con|por|pero|entre|segun|no|si|desde|hasta|para|sin|se|me|le|lo|ya|hay|tras|solo|somos|una|yo|ella|el|otro|otra)$/.test(t.k)
export const det=/^(?:el|la|los|las|un|una|unos|unas|su|sus|mi|mis|este|ese|esta|esa)$/
export const tiempo=/^(?:hoy|ayer|ahora|luego|despues|antes|primero|finalmente|posteriormente|entonces|actualmente|ayer|inicialmente|tambien)$/
export const incierto=/^(?:quizas?|talvez|supongo|imagino|ignoro|desconozco|podria|parece|cree|creia|considera|duda|piensa|segun|dijo|dice|afirma|asegura|acaso|probablemente|posiblemente|si)$/
export const sinIdentificar=/^(?:otra?s?|otros?|algo|alguien|alguno?s?|algunas?|cualquiera|ninguno?|ninguna|nadie|distint[oa]s?|desconocid[oa]s?|inciert[oa]s?)$/
export const claves=xs=>xs.map(t=>t.k).join(' ')
export function partes(f){
 return f.s.split(/[,;:]|\s+(?:pero|luego|después|entonces|finalmente|y(?!\s+(?:un[oa]?|dos|tres|cuatro|cinco|seis|siete|ocho|nueve)\b))\s+/iu)
  .map(leer).filter(xs=>xs.length)
}
export function respuesta(fs,metodo,valor,pregunta='',contradiccion=false,pasos=fs.length){
 const evidencia=unico(fs).sort((a,b)=>a.i-b.i||a.j-b.j).map(f=>({
  turno:f.i,clausula:f.j,contenido:f.s,metodo
 }))
 const estado=contradiccion?'contradiccion':valor==null?'desconocido':'hipotesis'
 const texto=contradiccion?'Hay una contradicción. '+pregunta:
  valor==null?'Falta información. '+pregunta:String(valor)+'.'
 return {valor:valor==null?null:String(valor),estado,evidencia,texto,confianza:valor==null?0:.82,decisivo:true,pasos,pregunta}
}
