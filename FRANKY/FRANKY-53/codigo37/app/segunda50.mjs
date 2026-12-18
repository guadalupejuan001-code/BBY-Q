// Contraste opcional de resultados ya verificados. No modifica la respuesta,
// el perfil ni la prueba original. null distingue una consulta sin cálculo.
import {obtener38} from './entrenamiento38.mjs'

const exigir=ok=>{if(!ok)throw Error('La comprobación adicional no coincide con el resultado.')}
const abs=x=>x<0n?-x:x
function decimal(t){
 const [a,b='']=String(t).replace(',','.').split('.')
 return [BigInt(a+b),10n**BigInt(b.length)]
}
// En la ruta original se redondean a Number el numerador y el denominador,
// y después el cociente. Se admite el error de esas conversiones, sin piso
// absoluto que enmascare valores pequeños. Los ceros se cotejan exactamente.
function cotejar(valor,n,d){
 if(!d)return exigir(valor===null)
 exigir(Number.isFinite(valor))
 if(n===0n)return exigir(valor===0)
 const x=Number(n),y=valor*Number(d)
 exigir(Math.abs(x-y)<=4*Number.EPSILON*Math.abs(x))
}
function cuenta({datos,prueba}){
 const {op,a,b,resultado}=datos
 const [x,p]=decimal(a),[y,q]=decimal(b)
 // Los denominadores dependen de los decimales escritos en cada argumento.
 const par={'+':[x*q+y*p,p*q],'-':[x*q-y*p,p*q],'×':[x*y,p*q],
  '/':[x*q,p*y],'%':[x*y,100n*p*q],parte:[100n*x*q,p*y]}[op]
 if(!Array.isArray(par))return null
 const [n,d]=par
 exigir(d!==0n)
 cotejar(resultado,n,d)
 const f=/^Valor exacto · (-?\d+)(?: \/ (\d+))?\./u.exec(prueba)
 exigir(f&&BigInt(f[2]??1)>0n&&BigInt(f[1])*d===n*BigInt(f[2]??1))
 return 'Reconstruí la fracción con los decimales originales y comprobé su valor por productos cruzados.'
}

// Conversión racional directa a la unidad solicitada, sin pasar por una
// resta de números de coma flotante ni redondear las tasas intermedias.
const duraciones={ms:1n,s:1000n,min:60000n,h:3600000n}
const tiempo=u=>Object.hasOwn(duraciones,u)
function convertir({valor,unidad:u},v){
 const [n,d]=decimal(valor)
 if(u===v)return [n,d]
 if(tiempo(u)&&tiempo(v))return [n*duraciones[u],d*duraciones[v]]
 const [nombre,a]=u.split('/'),[destino,b]=v.split('/')
 exigir(nombre===destino&&tiempo(a)&&tiempo(b))
 return [n*duraciones[b],d*duraciones[a]]
}
function medidas({datos,calculo:c}){
 const u=c.unidad,[a,p]=convertir(datos.inicio,u),[b,q]=convertir(datos.fin,u)
 const x=a*q,y=b*p,d=p*q
 cotejar(c.inicio,a,p)
 cotejar(c.fin,b,q)
 cotejar(c.diferencia,y-x,d)
 cotejar(c.porcentaje,100n*(y-x),x)
 cotejar(c.factor,y,x)
 cotejar(c.puntos,y-x,u==='%'?d:0n)
 const tasa=u.includes('/')||u==='rps'||u==='fps'
 const base=tasa?x:tiempo(u)&&x?y:0n
 const nuevo=tasa?y:x
 cotejar(c.porcentajeRendimiento,100n*(nuevo-base),base)
 cotejar(c.factorRendimiento,nuevo,base)
 return 'Convertí las medidas como fracciones y contrasté la diferencia y las razones con sus respectivas bases.'
}

// Lee la fórmula del banco y calcula solo los rasgos que necesita. Ni la
// salida del intérprete ni las cifras de su explicación nutren el contraste.
function catalogo({id,lista,resultado}){
 if(resultado===undefined||!Array.isArray(lista))return null
 const regla=obtener38(id)
 exigir(regla&&Number.isSafeInteger(resultado))
 const n=lista.length,v=lista.map(BigInt)
 const suma=f=>v.reduce((s,x,i)=>s+f(x,i),0n)
 const par=f=>suma((x,i)=>i?f(v[i-1],x):0n)
 const hist=new Map()
 for(const x of v)hist.set(x,(hist.get(x)||0)+1)
 const orden=[...v].sort((a,b)=>Number(a-b))
 const min=orden[0]??0n,max=orden.at(-1)??0n
 const rasgos=[
  ()=>v[0]??0n,()=>v.at(-1)??0n,()=>BigInt(n),()=>min,()=>max,()=>suma(x=>x),
  ()=>BigInt(hist.size),()=>suma(x=>BigInt(x%2n===0n)),()=>suma(x=>BigInt(x>0n)),()=>suma(x=>BigInt(x<0n)),
  ()=>[...hist].sort((a,b)=>b[1]-a[1])[0]?.[0]??0n,()=>orden[Math.ceil(n/2)-1]??0n,
  ()=>suma(x=>x*x),()=>par((a,b)=>abs(a-b)),()=>par((a,b)=>BigInt(a!==b)),
  ()=>{
   let inicio=0,mayor=0
   for(let i=0;i<n;i++){
    if(v[i]!==v[i-1])inicio=i
    mayor=Math.max(mayor,i-inicio+1)
   }
   return BigInt(mayor)
  },
  ()=>suma((x,i)=>BigInt(i+1)*x),()=>max-min,()=>par((a,b)=>BigInt(b>a)),()=>par((a,b)=>BigInt(b<a)),
  ()=>suma((x,i)=>i%2?-x:x),()=>par((a,b)=>a*b),()=>BigInt(n-hist.size),()=>BigInt(hist.get(0n)??0)
 ]
 function evaluar([op,a,b,c]){
  if(op==='f')return rasgos[a]()
  if(op==='serie')return v.reduceRight(([s,k],x)=>[s+x*k,k*BigInt(a)],[0n,1n])[0]
  const x=evaluar(a)
  if(op==='abs')return abs(x)
  if(op==='cuad')return x*x
  if(op==='afin')return BigInt(b)*x+BigInt(c)
  const y=evaluar(b)
  // min y max por suma y distancia, sin decidir qué rama del árbol ganó.
  const z=abs(x-y)
  return {'+':x+y,'-':x-y,'*':x*y,dist:z,min:(x+y-z)/2n,max:(x+y+z)/2n}[op]
 }
 exigir(evaluar(regla.a)===BigInt(resultado))
 return 'Volví a evaluar la fórmula del catálogo con la lista original y enteros exactos.'
}

export function segunda50(tipo,r){
 if(r?.estado!=='verificada'||!r.datos)return null
 if(tipo==='cuenta')return cuenta(r)
 if(tipo==='medidas'&&r.calculo)return medidas(r)
 if(tipo==='catalogo')return catalogo(r.datos)
 return null
}
