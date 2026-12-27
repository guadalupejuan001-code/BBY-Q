// Modelo causal acíclico. Cada regla especifica las condiciones suficientes
// de una causa. Los mecanismos de un nodo se unen por disyunción.
// Los valores son -1 (desconocido), 0, 1 y 2 (evidencia incompatible).
export function estructura73(n,reglas){
 if(!Number.isInteger(n)||n<1||n>64||!Array.isArray(reglas)||reglas.length>128)throw Error('Se requieren 1–64 nodos y hasta 128 mecanismos.')
 const padres=Array.from({length:n},()=>[]),orden=[],marcas=new Uint8Array(n)
 for(const [fin,...origen] of reglas){
  if(!Number.isInteger(fin)||fin<1||fin>n||!origen.length||origen.length>16||
   origen.some(x=>!Number.isInteger(x)||!x||Math.abs(x)>n))throw Error('Usa nodos numerados desde 1 y requisitos con signo.')
  padres[fin-1].push(origen)
 }
 function visitar(i){
  if(marcas[i]===2)return
  if(marcas[i])throw Error('Ciclo causal. Separa los instantes antes de simular.')
  marcas[i]=1
  for(const xs of padres[i])for(const x of xs)visitar(Math.abs(x)-1)
  marcas[i]=2;orden.push(i)
 }
 for(let i=0;i<n;i++)visitar(i)
 return {orden,padres}
}
function datos(n,xs){
 if(!Array.isArray(xs)||xs.length>128)throw Error('Observaciones fuera de límite.')
 const fila=new Int8Array(n).fill(-1)
 for(const f of xs){
  if(!Number.isInteger(f)||!f||Math.abs(f)>n)throw Error('Nodo ausente.')
  const i=Math.abs(f)-1,b=Number(f>0)
  fila[i]=fila[i]===-1||fila[i]===b?b:2
 }
 return fila
}
export function consecuencias73(m,hechos,intervenciones=[],traza=null){
 const n=m.padres.length,v=datos(n,hechos),fijas=datos(n,intervenciones)
 for(const i of m.orden){
  const observado=v[i],reglas=m.padres[i]
  if(fijas[i]!==-1)v[i]=fijas[i]
  else if(reglas.length){
   let pred=0
   for(const xs of reglas){
    let cumple=1
    for(const x of xs){
     const b=v[Math.abs(x)-1]
     if(b===2)cumple=2
     else if(b===-1&&cumple!==2)cumple=-1
     else if(b>=0&&b!==Number(x>0)){cumple=0;break}
    }
    if(cumple===1){pred=1;break}
    if(cumple===2||cumple===-1&&!pred)pred=cumple
   }
   if(pred!==-1)v[i]=observado===-1||observado===pred?pred:2
  }
  if(traza)traza.push({nodo:i+1,observado,intervencion:fijas[i],mecanismos:reglas,valor:v[i]})
 }
 return [...v]
}
export function simular73({n,reglas,hechos=[],intervenciones=[]}){
 const m=estructura73(n,reglas),traza=[]
 const base=consecuencias73(m,hechos)
 const alterna=consecuencias73(m,hechos,intervenciones,traza)
 return {base,alterna,cambios:base.flatMap((a,i)=>a===alterna[i]?[]:[i+1]),traza}
}
