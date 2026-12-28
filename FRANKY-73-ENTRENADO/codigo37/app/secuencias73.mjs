// Inducción sobre unidades discretas. Los programas sólo existen en memoria.
// Se infieren simultáneamente sobre todos los pares. Nunca se ejecuta texto.
const exigir=(ok,m)=>{if(!ok)throw Error(m)}
const unico=a=>[...new Set(a)]
const texto=s=>{
 exigir(typeof s==='string'&&s.length<=360&&s.trim()&&!/[\p{C}]/u.test(s),'Revisa el texto de la secuencia.')
 return s.trim().normalize('NFC').replace(/\s+/gu,' ')
}
const cortar=(s,sep)=>s.split(sep)
const cadena=(xs,sep)=>xs?.length?xs.join(sep):null
export function comprobarSecuencia73(pares){
 exigir(Array.isArray(pares)&&pares.length>=3&&pares.length<=20,'Necesito de 3 a 20 pares de texto.')
 const p=pares.map(f=>{
  exigir(Array.isArray(f)&&f.length===2,'Incluye entrada y salida en cada ejemplo.')
  return f.map(texto)
 })
 exigir(new Set(p.map(f=>f[0])).size>=3,'Necesito tres entradas distintas.')
 return p
}
const rotar=(a,n)=>a.slice(n).concat(a.slice(0,n))
const invertir=a=>a.slice().reverse()
const alternas=(a,r,k=2)=>a.filter((_,i)=>i%k===r)
const pares=a=>a.map((x,i)=>a[i^1]??x)
const plegar=a=>a.map((_,i)=>a.at(i%2?-(i+1)/2:i/2))
const deduplicar=a=>a.filter((v,i)=>i===0||v!==a[i-1])
const invertirGrupos=a=>a.map(x=>[...x].reverse().join(''))
const intercalar=a=>a.map((_,i)=>a[Math.floor(i/2)+(i%2)*Math.ceil(a.length/2)])
const cambiarExtremos=a=>a.length<2?a:[a.at(-1),...a.slice(1,-1),a[0]]
const basicas=[
 ['invertir',invertir],['pares vecinos',pares],['desde extremos',plegar],['intercalar mitades',intercalar],
 ['extremos cruzados',cambiarExtremos],['únicos',unico],['comprimir rachas',deduplicar],
 ['ordenar',a=>a.slice().sort()],['duplicar cada uno',a=>a.flatMap(x=>[x,x])],
 ['índices pares',a=>alternas(a,0)],['índices impares',a=>alternas(a,1)],
 ['rotar derecha',a=>rotar(a,-1)],['rotar izquierda',a=>rotar(a,1)],
 ['sin primero',a=>a.slice(1)],['sin último',a=>a.slice(0,-1)],['interior',a=>a.slice(1,-1)],
 ['mitad inicial',a=>a.slice(0,Math.ceil(a.length/2))],['mitad final',a=>a.slice(Math.ceil(a.length/2))],
 ['únicos por frecuencia',a=>a.filter(x=>a.indexOf(x)===a.lastIndexOf(x))],
 ['mayúsculas',a=>a.map(x=>x.toUpperCase())],['minúsculas',a=>a.map(x=>x.toLowerCase())]
]
function piezas(xs,ys,sep){
 const r=[]
 const agregar=(nombre,f,coste=2)=>r.push({nombre,f,coste})
 agregar('entrada',a=>a,1)
 const ops=basicas.slice()
 if(sep===' ')ops.push(['invertir letras',invertirGrupos],['iniciales',a=>a.map(x=>x[0])],['finales',a=>a.map(x=>x.at(-1))])
 for(const [n,f] of ops)agregar(n,f)
 for(const [n,f] of ops)for(const [m,g] of ops){
  if(m===n||m==='duplicar cada uno'||n==='duplicar cada uno')continue
  agregar(n+' → '+m,a=>g(f(a)),4)
 }
 const l=Math.min(12,...xs.map(x=>x.length))
 for(let i=0;i<l;i++){
  agregar('posición '+(i+1),a=>a.slice(i,i+1),i?3:2)
  agregar('posición '+(-i-1),a=>a.slice(-i-1,i?-i:undefined),i?3:2)
  if(i<1)continue
  agregar('primeros '+(i+1),a=>a.slice(0,i+1),3)
  agregar('últimos '+(i+1),a=>a.slice(-i-1),3)
  agregar('desde '+(i+2),a=>a.slice(i+1),3)
  agregar('sin últimos '+(i+1),a=>a.slice(0,-i-1),3)
  agregar('rotar '+(i+1),a=>rotar(a,i+1),3)
  agregar('rotar '+(-i-1),a=>rotar(a,-i-1),3)
  if(i<=3)for(let j=0;j<=i;j++)agregar('índices '+j+' mod '+(i+1),a=>alternas(a,j,i+1),3)
 }
 // Dos anclas comunes delimitan un argumento de longitud variable. Deben
 // aparecer una sola vez y en el mismo orden también en la consulta.
 const anclas=xs[0].filter(t=>xs.every(a=>a.indexOf(t)>=0&&a.indexOf(t)===a.lastIndexOf(t))).slice(0,14)
 const rango=(a,t)=>a.indexOf(t)===a.lastIndexOf(t)?a.indexOf(t):-1
 for(const izq of [null,...anclas])for(const der of [...anclas,null]){
  if(izq===der)continue
  const f=a=>{
   const i=izq===null?0:rango(a,izq)+1,j=der===null?a.length:rango(a,der)
   return (izq===null||i>0)&&j>i?a.slice(i,j):[]
  }
  if(!xs.every(a=>f(a).length))continue
  agregar('entre '+JSON.stringify([izq,der]),f,2)
 }
 for(const v of unico(ys[0]).filter(t=>ys.every(y=>y.includes(t))))r.push({nombre:'literal '+JSON.stringify(v),f:()=>[v],coste:3,literal:true})
 for(const v of anclas)agregar('omitir '+JSON.stringify(v),a=>a.filter(x=>x!==v),3)
 return r.sort((a,b)=>a.coste-b.coste)
}
function buscar(xs,ys,sep){
 // Caminos de coste mínimo en un grafo acíclico. Un vértice contiene
 // cuántas unidades de cada salida están justificadas hasta ahora.
 const db=piezas(xs,ys,sep),estados=new Map(),mejores=[],inicio=ys.map(()=>0)
 let limite=24,trabajo=0,agotado=false
 const bandejas=Array.from({length:limite+1},()=>[])
 const avanza=(p,ns)=>{
  const pos=[]
  for(let i=0;i<ns.length;i++){
   const a=p.f(xs[i]),j=ns[i]
   if(!a?.length||j+a.length>ys[i].length||a.some((v,k)=>ys[i][j+k]!==v))return null
   pos.push(j+a.length)
  }
  return pos
 }
 bandejas[0].push({pos:inicio,camino:[]})
 for(let c=0;c<limite;c++)for(const {pos,camino} of bandejas[c]){
  if(camino.length>=10)continue
  for(const p of db){
   const coste=c+p.coste
   if(coste>limite)break
   if(++trabajo>70000)return {caminos:[],agotado:true}
   const ns=avanza(p,pos)
   if(!ns)continue
   if(ns[0]===ys[0].length){
    if(!ns.every((n,i)=>ys[i].length===n))continue
    const programa=[...camino,p]
    if(programa.every(q=>q.literal))continue
    if(coste<limite){mejores.length=0;agotado=false;limite=coste}
    if(mejores.length<64)mejores.push(programa)
    else agotado=true
   }else if(coste<limite&&ns.every((n,i)=>n<ys[i].length)){
    const k=ns.join(),v=estados.get(k)
    if(v&&v.coste<coste)continue
    const n=v?.coste===coste?v.n+1:1
    if(n>12)continue
    estados.set(k,{coste,n})
    bandejas[coste].push({pos:ns,camino:[...camino,p]})
   }
  }
 }
 return {caminos:mejores,agotado,coste:mejores.length?limite:null}
}
export function inducirSecuencia73(pares){
 const datos=comprobarSecuencia73(pares),tabla=new Map(datos)
 if(datos.some(([x,y])=>tabla.get(x)!==y))return {estado:'contradiccion',caminos:[],ejemplos:tabla.size}
 const sep=datos.some(f=>f.some(s=>s.includes(' ')))?' ':''
 const unidad=sep?'palabras':'caracteres'
 const xs=[...tabla.keys()].map(x=>sep?cortar(x,sep):[...x]),ys=[...tabla.values()].map(y=>sep?cortar(y,sep):[...y])
 exigir([...xs,...ys].every(a=>a.length<=56),'Usa como máximo 56 unidades por secuencia.')
 const {caminos,agotado,coste}=buscar(xs,ys,sep)
 const estado=agotado?'limite':caminos.length?'hipotesis':'desconocido'
 return {estado,unidad,sep,ejemplos:xs.length,coste,caminos:agotado?[]:caminos,
  programas:caminos.slice(0,6).map(ps=>ps.map(p=>p.nombre))}
}
export function resolverSecuencia73(m,entrada){
 const s=texto(entrada),a=m.sep?cortar(s,m.sep):[...s]
 exigir(a.length<=56,'Entrada excesiva.')
 const ys=unico(m.caminos.map(ps=>{
  const partes=ps.map(p=>p.f(a))
  if(partes.some(v=>!v?.length))return null
  const y=cadena(partes.flat(),m.sep)
  return y&&y.length<=360?y:null
 }))
 const valor=ys.length===1?ys[0]:null
 const estado=valor?'hipotesis':ys.length>1?'ambiguo':m.caminos.length?'fuera de dominio':m.estado
 return {estado,valor,alternativas:ys,confianza:valor?Math.min(.79,.42+.04*m.ejemplos):0,
  evidencia:{ejemplos:m.ejemplos,programas:m.programas,coste:m.coste,unidad:m.unidad}}
}
export function sondearSecuencia73(m,entradas){
 exigir(Array.isArray(entradas)&&entradas.length>0&&entradas.length<=96,'Propón de 1 a 96 pruebas.')
 let mejor=null
 for(const x of entradas){
  const {alternativas}=resolverSecuencia73(m,x)
  if(alternativas.length>1&&alternativas.length>(mejor?.alternativas.length??0))mejor={x,alternativas}
 }
 return mejor
}
export function aplicarSecuencia73(p,nombre,x){
 const e=p.memoria73?.esquemas?.find(t=>t.nombre===nombre&&t.tipo==='secuencia')
 exigir(e,'Falta el patrón solicitado.')
 const m=inducirSecuencia73(e.pares)
 return Array.isArray(x)?sondearSecuencia73(m,x):resolverSecuencia73(m,x)
}

// Aprendizaje por demostración durante un hilo. Sólo se leen pares
// delimitados y contiguos, sin convertir cualquier pregunta en ejemplo.
export function porDemostracion73(pregunta,filas){
 const citas=s=>[...s.matchAll(/[«"“]([^«»"“”]{1,200})[»"”]/gu)]
 const actual=citas(pregunta)
 if(actual.length!==1||filas.length<1)return null
 const ejemplos=[],evidencia=[]
 for(const {s,i,j} of filas.slice(-20).reverse()){
  const cs=citas(s),tramo=[]
  if(cs.length<2||cs.length%2)break
  for(let k=0;k<cs.length;k+=2){
   const a=cs[k],b=cs[k+1]
   const nexo=s.slice(a.index+a[0].length,b.index).trim().toLowerCase()
   if(!['→','->','=>','da','produce','sale','se vuelve','se convierte en','pasa a','se transforma en'].includes(nexo))break
   tramo.push([a[1],b[1]])
  }
  if(tramo.length*2!==cs.length||ejemplos.length+tramo.length>20)break
  evidencia.unshift({turno:i,frase:j,metodo:'demostración'})
  ejemplos.unshift(...tramo)
 }
 if(ejemplos.length<3)return null
 try{
  const m=inducirSecuencia73(ejemplos)
  const r=resolverSecuencia73(m,actual[0][1])
  const consulta=r.estado==='contradiccion'?'Hay salidas incompatibles. ¿Qué ejemplo debo corregir?':
   'No tengo una predicción única. ¿Qué salida observas con «'+actual[0][1]+'»?'
  return {...r,texto:r.valor??consulta,evidencia:[...evidencia,r.evidencia],decisivo:true}
 }catch{return null}
}
