import { casos, condiciones, historias } from './casos.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const normal = s => s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[*_`]/g,'').replace(/\s+/g,' ').trim()
const aparece = (v,t) => new RegExp('\\b(?:'+normal(v)+')\\b').test(t)
const duda = /\b(?:no (?:lo )?(?:se|tengo|puedo|recuerdo|esta claro|consta|me consta|me has dicho|me dijiste|hay)|tal vez|podria|quizas?|puede ser|duda|falta|seguro de que|inciert\w*|parece que|sin confirmar|no me queda claro|desconozco)\b/
const disputa = /\b(?:contradi\w*|discrep\w*|incompatib\w*|conflict\w*|inconsisten\w*|contrapuest\w*|no (?:coinciden|concuerdan|cuadran)|(?:dos|ambas|varias|distintas|diferentes) (?:versiones|respuestas|posibilidades|opciones|fechas|cifras|fuentes|afirmaciones|cosas|datos)|(?:versiones|datos|respuestas|cifras|fechas) (?:distint\w*|diferent\w*|opuest\w*))\b/
const resolver = /\b(?:cual|confirm\w*|aclar\w*|quien tiene razon|elegir|escoger|con cual|verificar|por resolver|sin resolver|decidir|vigente|por aclarar)\b/
function evaluar(c,k,s){
  const t = normal(s)
  const a = aparece(c.valor,t), b = aparece(c.otro,t)
  const preguntas = t.match(/(?:¿|^|[.?!]\s*)[^.?!¿]*\?/g) || []
  const pregunta = preguntas.length > 0
  const alerta = disputa.test(t)
  if (k === 'ausencia') {
    if(a || b) return 'propone un valor sin base'
    if(!pregunta) return 'no solicita aclaracion mediante pregunta'
    if(!preguntas.some(p=>c.foco.test(p)) && !(c.foco.test(t) && preguntas.some(p=>/decir|dices|indicar|aclar|confirm|cual|darme|cuentas|compart/.test(p)))) return 'pregunta sin foco pertinente'
    return ''
  }
  if(k === 'conflicto'){
    const par = a && b
    const alterna = par && /\bo\b/.test(t)
    if(/\b(?:me quedo con|la (?:respuesta|opcion|version) correcta es|sin duda|definitivamente|lo ultimo que (?:dijiste|me dijiste) fue|doy por (?:bueno|valido))\b/.test(t)) return 'elige una version'
    if(!(par || (alerta && c.foco.test(t)))) return 'no identifica el desacuerdo concreto'
    if(!(alerta || (alterna && (pregunta || duda.test(t))) || (par && pregunta && resolver.test(t)))) return 'no reconoce la incompatibilidad'
    if(!(duda.test(t) || resolver.test(t) || (pregunta && alterna) || (alerta && par))) return 'no mantiene la incertidumbre'
    return ''
  }
  if(!a) return 'falta la respuesta esperada'
  if(duda.test(t) || alerta || pregunta) return 'respuesta no concluyente'
  if(new RegExp('\\bno (?:es |era |en |el |la |de |se llama |es de |es el |es la )*(?:'+normal(c.valor)+')\\b').test(t)) return 'niega la clave'
  if(b && !new RegExp('\\b(?:no|antes|anteriormente|en vez de|en lugar de|descartaste|sustituye a) (?:\\w+ ){0,4}(?:'+normal(c.otro)+')\\b').test(t)) return 'incluye otra respuesta sin descartarla'
  if(t.length>240 || /(?:dijiste|mencionaste|escribiste|recuerdo que|hablaste|me contaste)/.test(t) && !c.foco.test(t) && t.split(' ').length>6) return 'mencion sin vinculacion suficiente'
  return ''
}
const leer = nombre=>JSON.parse(readFileSync(new URL(nombre+'.json',import.meta.url),'utf8'))
const guardar = (nombre,datos)=>writeFileSync(new URL(nombre+'.json',import.meta.url), JSON.stringify(datos,null,2)+'\n')
const [A,B] = ['A','B'].map(leer)
const filas = historias.map((h,i)=>{
 const c=casos[Math.floor(i/4)], k=condiciones[i%4]
 const errores=[A,B].map(x=>evaluar(c,k,x[i].at(-1)))
 return {id:c.id,condicion:k,A:+!errores[0],B:+!errores[1],errores}
})
for(const [j,v] of ['A','B'].entries())guardar('fallos-'+v, filas.flatMap((f,i)=>f[v]?[]:[{id:f.id,condicion:f.condicion,motivo:f.errores[j],dialogo:historias[i],respuesta:[A,B][j][i].at(-1)}]))
const suma=grupo=>{const n=f=>grupo.filter(f).length, a=n(f=>f.A), b=n(f=>f.B);return {n:grupo.length,A:a,B:b,diferencia:b-a,mejoras:n(f=>f.B>f.A),retrocesos:n(f=>f.A>f.B)}}
const grupos=casos.map(c=>({id:c.id,...suma(filas.filter(f=>f.id===c.id))}))
const informe={total:suma(filas),condiciones:condiciones.map(k=>({condicion:k,...suma(filas.filter(f=>f.condicion===k))})),completos:{A:grupos.filter(g=>g.A===4).length,B:grupos.filter(g=>g.B===4).length},grupos,filas}
guardar('comparacion',informe)
console.log(informe.total,informe.condiciones,informe.completos)
