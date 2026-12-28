// Clasificador logístico multiclase por token. Se entrena con las mismas
// características que se usan en la conversación. No recibe nombres,
// sustantivos libres, respuestas ni la identidad del diálogo.
import {grupo,esColor} from './semlexico72.mjs'

export const etiquetas = ['o','s','v','r','p','l','c','m','n']
export const articulos = grupo('el la los las un una unos unas')
export const posesivos = grupo('mi mis tu tus su sus')
const funcion = grupo('de del a al con en por para se le es son pertenece pertenecen posee poseen corresponde corresponden dueño dueña propietario propietaria titular propiedad que quien quienes cual cuales donde como esta estan encuentra encuentran halla hallan ubicado ubicada situado situada llama llaman nombre color material fabricada fabricado hecha hecho tiene tienen objeto cosa persona')
const forma = t=>{
 if(articulos.has(t.k))return 'art'
 if(posesivos.has(t.k))return 'pos'
 if(funcion.has(t.k))return t.k
 if(/^\p{Lu}/u.test(t.t))return 'may'
 if(esColor(t))return 'tono'
 if(t.forma?.persona===3)return 'ver'
 return 'lex'
}

export function rasgos(xs,pregunta){
 const x=xs.map(forma)
 const inicio=pregunta?'?':'.'
 const tipo=pregunta?x.find(k=>['que','quien','cual','donde','como'].includes(k)):''
 const sintaxis=[...new Set(x.filter(k=>!['may','lex','art','ver','pos','tono'].includes(k)))]
 return x.map((t,i)=>{
  const a=x[i-2]??inicio,b=x[i-1]??inicio,d=x[i+1]??'$',e=x[i+2]??'$'
  const v=['1','0:'+t,'-:'+b,'+:'+d,'-2:'+a,'+2:'+e,'<>:'+b+'/'+d]
  for(const p of [inicio,tipo||'_']){
   v.push(p+t,p+b+'/'+t,p+t+'/'+d,p+a+'/'+b+'/'+t,p+t+'/'+d+'/'+e,p+b+'/'+t+'/'+d)
  }
  const fin=x.at(-1)
  v.push(inicio+'final/'+t+'/'+fin,inicio+b+'/'+t+':'+fin,inicio+t+'/'+d+':'+fin,
   inicio+'largo/'+Math.min(5,x.length-i)+'/'+t,inicio+'pos/'+Math.min(5,i)+'/'+t,
   inicio+'fin/'+t+'/'+x.slice(-3).join('/'),inicio+'antes/'+x.slice(Math.max(0,i-3),i+1).join('/'))
  for(const k of sintaxis){
   const dir=x.indexOf(k)<i?'<':x.indexOf(k)>i?'>':'='
   v.push(inicio+dir+k,inicio+t+dir+k)
  }
  return v
 })
}

export function softmax(p){
 let max=-Infinity,suma=0
 for(const x of p)max=Math.max(x,max)
 for(let i=0;i<p.length;i++)suma+=p[i]=Math.exp(p[i]-max)
 for(let i=0;i<p.length;i++)p[i]/=suma
 return p
}

export function etiquetar(modelo,xs,pregunta){
 const grupos={},datos=[]
 let minimo=1
 for(const [i,fs] of rasgos(xs,pregunta).entries()){
  const p=new Float64Array(etiquetas.length)
  for(const f of fs){
   const w=modelo.pesos[f]
   if(w)for(let j=0;j<p.length;j++)p[j]+=w[j]
  }
  softmax(p)
  const confianza=Math.max(...p)
  minimo=Math.min(minimo,confianza)
  const papel=etiquetas[p.indexOf(confianza)]
  ;(grupos[papel]??=[]).push(xs[i])
  datos.push({palabra:xs[i].t,papel,p:+confianza.toFixed(4)})
 }
 return {grupos,datos,minimo}
}
