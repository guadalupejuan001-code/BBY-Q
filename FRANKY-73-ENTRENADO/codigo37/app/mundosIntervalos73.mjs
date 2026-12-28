// Un límite se interpreta junto a su unidad y al predicado de salida.
// La elipsis solo es válida entre dos ramas paralelas con una unidad única.
const operadores=[
 ['>=',/\b(?:al menos|como minimo|minimo de|desde)$/],
 ['<=',/\b(?:a lo sumo|como maximo|maximo de|hasta)$/],
 ['>',/\b(?:mas de|mayor que|superior a)$/],
 ['<',/\b(?:menos de|menor que|inferior a)$/]
]
const cumple=(n,op,k)=>op==='>='?n>=k:op==='<='?n<=k:op==='>'?n>k:n<k
const veto=/\b(?:quizas?|casi|no|podria|sin|entre|aproximadamente|salvo|excepto|menos de cero)\b/
const numero=xs=>xs.filter(t=>t.n!==null&&!['un','una'].includes(t.k))
const quitar=new Set('al a en hacia el la los las de un una mi mis nuestra nuestro su sus'.split(' '))
function patron(f){
 const {xs}=f
 const ns=numero(xs)
 if(ns.length!==1||!Number.isSafeInteger(ns[0].n)||veto.test(f.texto)||/-\s*\d/u.test(f.s))return null
 const k=xs.indexOf(ns[0])
 const inicio=xs.slice(0,k).map(t=>t.k).join(' ')
 let op=operadores.find(([,r])=>r.test(inicio))?.[0]
 let resto=xs.slice(k+1)
 const i=resto.findIndex(t=>t.k==='o')
 if(i===0||i===1){
  const sufijo=resto[i+1]?.k
  if(op||!['mas','menos'].includes(sufijo))return null
  op=sufijo==='mas'?'>=':'<='
  resto=[...resto.slice(0,i),...resto.slice(i+2)]
 }
 if(!op)return null
 const j=resto.findIndex((x,i)=>i<2&&x.forma)
 if(j<0||!resto[j+1])return null
 const unidad=j?resto[0]:null
 const efecto=resto.slice(j+1).filter(x=>!quitar.has(x.k))
 if(!efecto.length||efecto.length>3)return null
 return {op,f,unidad,efecto,v:resto[j].v,limite:ns[0].n}
}
export function intervalos({fs,q,supuesto,leer,igual,concluir,elegir,pedir}){
 if(!q.some(t=>['que','cual','donde'].includes(t.k))||q.some(t=>['no','antes','por'].includes(t.k)))return null
 if(!fs.some(f=>/\b(?:menos|mas|desde|hasta|mayor|menor|minimo|maximo|superior|inferior)\b/.test(f.texto)))return null
 const partes=fs.flatMap(f=>f.s.split(/[;:]|\s+y\s+(?=los |las |con |si |desde |hasta )/iu).map(s=>{
  const xs=leer(s)
  return {...f,s,xs,texto:xs.map(t=>t.k).join(' ')}
 }))
 const patrones=partes.map(f=>patron(f)).filter(Boolean)
 if(patrones.length<2||patrones.length>12)return null
 const unidades=new Set(patrones.map(r=>r.unidad?.raiz).filter(Boolean))
 if(unidades.size!==1||new Set(patrones.map(r=>r.v)).size!==1)return null
 const [u]=unidades
 if(!q.some(t=>t.v===patrones[0].v||patrones.every(r=>r.efecto.length>1&&igual(t,r.efecto[0]))))return null
 const observaciones=supuesto.length?[{xs:supuesto,texto:supuesto.map(x=>x.k).join(' ')}]:partes.filter(f=>!patrones.some(r=>r.f===f))
 const medidas=[]
 for(const f of observaciones){
  const {xs}=f
  if(!xs.some(t=>t.raiz===u)||numero(xs).length!==1||veto.test(f.texto)||/-\s*\d/u.test(f.s??''))continue
  const x=numero(xs)[0]
  const i=xs.indexOf(x)
  if(xs[i+1]?.raiz!==u||i<1||xs.slice(0,i).some(t=>['si','cuando','menos','mas','o','hasta','desde'].includes(t.k)))continue
  const sujetos=xs.slice(0,i).filter(t=>!quitar.has(t.k)&&!t.forma)
  const nombre=sujetos.find(t=>/^\p{Lu}/u.test(t.t))
  if(nombre&&!q.some(t=>t.k===nombre.k))continue
  const consultados=q.filter((t,j)=>j>0&&/^\p{Lu}/u.test(t.t))
  if(consultados.some(t=>!sujetos.some(x=>t.k===x.k)))continue
  medidas.push({f,x})
 }
 if(medidas.length!==1)return null
 const {f,x}=medidas[0]
 const rutas=patrones.filter(r=>cumple(x.n,r.op,r.limite))
 const fuentes=[...patrones.map(r=>r.f),...(f.s?[f]:[])]
 if(!rutas.length)return pedir(fuentes,'¿Qué regla se aplica a '+x.n+' '+u+'?')
 const extraer=r=>{
  const [cabeza,...resto]=r.efecto
  return (resto.length&&q.some(t=>igual(t,cabeza))?resto:r.efecto).map(t=>t.t).join(' ')
 }
 if(new Set(rutas.map(extraer)).size>1)return elegir(fuentes,'¿Qué regla tiene prioridad en el intervalo compartido?')
 const r=rutas[0]
 return concluir(fuentes,'límite para '+u+' · '+x.n+' '+r.op+' '+r.limite,extraer(r))
}
