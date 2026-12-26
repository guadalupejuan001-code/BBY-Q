// Induce operaciones sobre una magnitud a partir de cláusulas con disparador.
// La etiqueta de un evento puede ser una palabra desconocida o una descripción.
// Se exige la misma unidad que en la consulta y un orden de ejecución explícito.
const grupo=s=>new Set(s.split(' '))
const sumar=grupo('ganar sumar crecer aumentar incrementar recuperar recibir subir agregar añadir')
const restar=grupo('perder descontar consumir restar reducir disminuir quitar gastar bajar retirar')
const veces=grupo('doblar duplicar duplica duplican doble triplicar triplica triplican triple multiplicar')
const partir=grupo('dividir mitad partir')
const inicio=grupo('comenzar iniciar partir tener poseer empezar arrancar haber')
const omitir=grupo('la el los las un una unos unas su sus lo que se le de del en con al a mi tu aparece hay se da cae da sale llega ocurre cada tras cuando si por durante bajo vez veces recibe tiene hace caso pasa es toca')
const duda=grupo('nunca tampoco excepto salvo sin quizas puede podria quiza seria no supongo ignoro o')
const sujeto=grupo('yo nosotros me mi se su ella el')
const marcas=grupo('cada por cuando si tras')
const algun=(xs,g)=>xs.some(x=>g.has(x.k))
const separar=s=>s.split(/[.,;:]|\s+(?:y|e|luego|después|entonces|pero|finalmente)\s+/iu).filter(t=>t.trim())
function accion(xs){
 const ops=[]
 for(const [j,x] of xs.entries()){
  const v=x.v??x.k
  if(sumar.has(v)||restar.has(v)||veces.has(v)||partir.has(v))ops.push({j,v})
 }
 if(ops.length!==1)return null
 const {j,v}=ops[0]
 const argumentos=xs.slice(j+1)
 const ns=argumentos.filter(t=>t.n!==null)
 if(ns.length>1)return null
 const n=ns[0]?.n
 let a=1,b=0,c=1
 if(sumar.has(v)||restar.has(v)){
  if(n==null)return null
  b=restar.has(v)?-n:n
 }else if(veces.has(v)){
  if(v==='multiplicar'&&n==null)return null
  a=v==='multiplicar'?n:v.startsWith('tri')?3:2
 }else{
  if(!n&&!xs.some(t=>t.k==='mitad'))return null
  c=n??2
 }
 if(![a,b,c].every(Number.isSafeInteger)||a<0||c<=0)return null
 const unidad=ns.length?argumentos[argumentos.indexOf(ns[0])+1]:null
 return {a,b,c,j,unidad}
}
function compilar(f,leer){
 const partes=separar(f.s).map(leer)
 const reglas=[]
 for(let i=0;i<partes.length;i++){
  const xs=partes[i]
  const m=xs.findIndex((t,j)=>marcas.has(t.k)&&
   !(t.k==='por'&&['multiplicar','dividir'].includes(xs[j-1]?.v)&&xs[j+1]?.n!=null))
  let efecto,condicion
  // Un disparador puede preceder o seguir al efecto.
  if(m>=0){
   if(m>0&&accion(xs.slice(0,m))){
    efecto=xs.slice(0,m)
    condicion=xs.slice(m+1)
   }else{
    const op=accion(xs.slice(m+1))
    if(op?.j>0){
     condicion=xs.slice(m+1,m+1+op.j)
     efecto=xs.slice(m+1+op.j)
    }else if(partes[i+1]&&accion(partes[i+1])){
     condicion=xs.slice(m+1)
     efecto=partes[++i]
    }
   }
  }else{
   const op=accion(xs)
   // Un sujeto nominal situado delante de la operación es la señal.
   if(op?.j>0&&['un','una','el','la'].includes(xs[0].k)){
    condicion=xs.slice(0,op.j)
    efecto=xs.slice(op.j)
   }
  }
  if(!condicion||!efecto)continue
  const op=accion(efecto)
  const evento=condicion.filter(x=>x.n===null&&!omitir.has(x.k))
  if(!op||!evento.length||evento.length>4)continue
  reglas.push({evento,op,f})
 }
 return reglas
}
export function acciones72(filas,q,{leer,prueba,igual}){
 const k=q.findIndex(x=>x.k==='cuantos'||x.k==='cuantas')
 if(k<0||k+1>=q.length||filas.length<2||algun(q,duda))return null
 const meta=q[k+1]
 const reglas=[],hechos=[]
 let base=null
 for(const f of filas){
  const xs=leer(f.s)
  if(algun(xs,duda))return null
  if(!base){
   const nuevas=compilar(f,leer)
   if(nuevas.length){reglas.push(...nuevas);continue}
   const cant=xs.filter((x,i)=>x.n!==null&&xs[i+1]&&igual(xs[i+1],meta))
   if(cant.length!==1||!xs.some(x=>inicio.has(x.v)||x.k==='inicial'))continue
   base={valor:cant[0].n,f,xs}
  }else{
   for(const p of separar(f.s))hechos.push({f,xs:leer(p)})
  }
 }
 if(!base||!reglas.length||reglas.length>12||!hechos.length||hechos.length>32)return null
 if(reglas.some(({op})=>op.unidad&&!omitir.has(op.unidad.k)&&!igual(op.unidad,meta)))return null
 const nombres=xs=>xs.filter((t,i)=>i>0&&/^\p{Lu}/u.test(t.t)&&!sujeto.has(t.k))
 const persona=nombres(q)
 if(persona.length&&!persona.every(t=>base.xs.some(x=>igual(x,t))))return null
 let valor=base.valor
 const traza=[base.f],pasos=[]
 for(const {f,xs} of hechos){
  if(!xs.length)continue
  const presentes=reglas.filter(r=>r.evento.every(e=>xs.some(x=>igual(x,e))))
  // Recuperar una cabeza nominal omitida solo si queda un modificador distintivo.
  const cortas=!presentes.length&&pasos.length?reglas.filter(r=>r.evento.length>1&&
   r.evento.slice(1).every(e=>xs.some(x=>igual(x,e)))&&r.evento[0].k===pasos.at(-1).evento[0].k):[]
  const candidatas=presentes.length?presentes:cortas
  if(candidatas.length!==1)return null
  const regla=candidatas[0],{a,b,c}=regla.op
  const numeros=xs.filter(t=>t.n!==null)
  const n=numeros[0]?.n??1
  if(numeros.length>1||n>128||n<0||!Number.isSafeInteger(n))return null
  if(nombres(xs).some(t=>!regla.evento.some(x=>igual(x,t))&&!base.xs.some(x=>igual(x,t))))return null
  for(let j=0;j<n;j++){
   const num=valor*a+b
   if(!Number.isSafeInteger(num)||num<0||num%c!==0)return null
   valor=num/c
  }
  traza.push(regla.f,f)
  pasos.push({...regla,n,valor})
 }
 if(!pasos.length)return null
 const secuencia=pasos.map(r=>r.evento.map(x=>x.t).join(' ')+' × '+r.n+' → '+r.valor).join(', ')
 return prueba([...new Set(traza)],'efectos sucesivos desde '+base.valor+' · '+secuencia,valor,.58)
}
