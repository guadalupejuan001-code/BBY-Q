// Realización de una variable ligada y de una interrogativa indirecta.
// El contenido léxico se recupera del dato y de la pregunta, respectivamente.
import {conjugar56} from './verbos56.mjs'
import {verbo,grupo} from './semlexico72.mjs'
import {resultado} from './semrespuesta72.mjs'

const interrogativos=grupo('que quien quienes cual cuales donde adonde cuando como cuanto cuanta cuantos cuantas')
const preposiciones=grupo('en de por a con para')
const segunda=new Map([['mi','tu'],['mis','tus'],['me','te'],['nos','os']])
export function sinDato(c,e=[],estado='desconocido'){
 const {xs,nombre}=c
 const i=xs.findIndex(x=>interrogativos.has(x))
 const a=xs.slice(i>0&&preposiciones.has(xs[i-1])?i-1:Math.max(0,i))
 let conjugado=false
 const partes=a.map((x,j)=>{
  if(x==='yo')return ''
  if(['se','de','del','como','a','en','le','la','las','lo','los','el','un','una'].includes(x)&&j>0)return x
  if(segunda.has(x))return segunda.get(x)
  const v=verbo(x,nombre)
  const opciones=!conjugado&&v?.persona===1&&v.numero==='singular'&&v.modo==='simple'
  if(v&&j>0&&!['el','la','un','una','de'].includes(a[j-1]))conjugado=true
  if(opciones&&j>0&&!['el','la','un','una','de'].includes(a[j-1])&&
    !/^\p{Lu}/u.test(nombre(x)))return conjugar56(v.lema,v.tiempo,2,v.numero)??nombre(x)
  return nombre(x)
 }).filter(Boolean)
 let tema=partes.join(' ').replace(/ ,/g,',').replace(/^./u,x=>x.toLowerCase())
 const p=xs.indexOf('segun')
 if(p>=0&&p<i&&xs[p+1])tema+=' según '+nombre(xs[p+1])
 return resultado(estado,null,'No sé '+tema+'.',e,0,'¿'+tema+'?')
}
export function expresar(c,r,valor=r.valor){
 if(r.estado==='desconocido')return sinDato(c,r.evidencia)
 if(r.estado!=='conocido')return r
 const texto=String(valor)
 return resultado('conocido',r.valor,texto[0].toUpperCase()+texto.slice(1)+'.',r.evidencia,r.confianza)
}
