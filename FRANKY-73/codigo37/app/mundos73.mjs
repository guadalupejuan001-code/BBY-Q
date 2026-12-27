// Intérprete efímero. Los ejemplos, las transiciones y las instancias de
// variables se vuelven a construir en cada consulta, también en una hipótesis.
import {resultado,falta,ambiguo,conflicto,binario} from './semrespuesta72.mjs'
import {simular,traducir} from './mundosEstados73.mjs'
import {deducir} from './mundosReglas73.mjs'
import {intervalos} from './mundosIntervalos73.mjs'

function salidas(){
 const evidencia=(fs,metodo)=>[...new Set(fs)].map(({s,i,j})=>
  Object.freeze({turno:i,clausula:j,contenido:s,metodo}))
 const local=(r,decisivo=false)=>Object.freeze({...r,contextual:true,decisivo})
 return {
  concluir:(fs,metodo,valor,decisivo=false)=>local(resultado('hipotesis',valor,String(valor)+'.',evidencia(fs,metodo),.74),decisivo),
  verificar:(fs,metodo,valor)=>local(binario(valor,'Según las reglas del relato.',evidencia(fs,metodo),.76)),
  pedir:(fs,p)=>local(falta(p,evidencia(fs,'condición pendiente'))),
  elegir:(fs,p)=>local(ambiguo(evidencia(fs,'reglas con resultados distintos'),p)),
  oponer:fs=>local(conflicto(evidencia(fs,'afirmación y negación en el relato')))
 }
}
const riesgo=/\b(?:creo|parece|quizas?|rumor|sospech\w+|dudo|dicen|tal vez|probablemente|posiblemente|supon\w+|supongo|cree|piensa|imagina|segun|corrijo|rectifico|excepto|salvo|a menos que|solo si|no se si)\b/u

export function mundos73(filas,q,api){
 if(!filas.length||filas.length>24||!q.length||q.length>64)return null
 // El lector entrega «Si X, ¿…?» íntegro como consulta.
 // El supuesto no se incorpora a la lista de hechos.
 const {leer}=api
 const fs=[]
 let partes=0
 for(const f of filas){
  const xs=leer(f.s)
  if(xs.length>=96)return null
  if(!xs.length)continue
  partes+=f.s.split(/[,;:]/u).length
  if(partes>64)return null
  const texto=xs.map(t=>t.k).join(' ')
  if(riesgo.test(texto))return null
  fs.push({...f,xs,texto})
 }
 if(!fs.length||riesgo.test(q.map(x=>x.k).join(' ')))return null
 const cond=t=>t.k==='si'&&t.t.toLowerCase()!=='sí'
 const i=q.findIndex(cond)
 let supuesto=[]
 if(i>0){supuesto=q.slice(i+1);q=q.slice(0,i)}
 else if(i===0){
  const j=q.findIndex(t=>['que','cual','donde','quien','como','cuantos','cuantas'].includes(t.k))
  if(j<2)return null
  supuesto=q.slice(1,j);q=q.slice(j)
 }
 if(!fs.length||!q.length||supuesto.some(cond))return null
 const contexto={...api,...salidas(),fs,q,supuesto}
 return simular(contexto)??traducir(contexto)??intervalos(contexto)??deducir(contexto)
}
