// Sólo IDs latentes. Se evalúa cada miembro del par de nuevo desde sus ternas.
export const pasos = {
  flecha:[1], reversa:[-2], dosSaltos:[2,1], retorno:[-3,-1],
  zigzag:[1,-3,2], eco:[1,1,1], trenza:[-2,4,1,-2], larga:[4,-1,3,1,-2,5]
}
export const familias = [...Object.keys(pasos),'cruce','predecesorComun','diferencia','cruceMixto',
 'mayorGrado','exactamenteDos','compuerta','primeraMarca','mediador','ancestro','pasoArbol']
const unico = xs => xs.length===1?xs[0]:null
export function resolver(f,h,entrada) {
  const [a,b]=Array.isArray(entrada)?entrada:[entrada]
  const vec=(x,k)=>h.filter(([u,r,v])=>r===Math.abs(k)&&(k>0?u:v)===x).map(([u,,v])=>k>0?v:u)
  const ir=(x,k)=>unico(vec(x,k))
  if(pasos[f])return pasos[f].reduce(ir,a)
  if(f==='compuerta')return ir(a,vec(a,3).includes(b)?1:2)
  if(f==='primeraMarca'){
    let x=a
    for(let i=0;i<h.length;i++){
      x=ir(x,1)
      if(vec(x,2).includes(x))return x
    }
    return null
  }
  if(f==='ancestro'){
    const linea=x=>{let l=[];while(x!=null){l.push(x);x=ir(x,-1)}return l}
    const t=linea(b)
    return linea(a).find(x=>t.includes(x))
  }
  if(f==='pasoArbol'){
    const q=[[a]],v=new Set([a])
    for(let p of q)for(let x of vec(p.at(-1),1)){
      if(x===b)return p[1]??b
      if(!v.has(x)){v.add(x);q.push([...p,x])}
    }
    return null
  }
  let X=vec(a,1),Y=vec(b,2)
  if(f==='predecesorComun'){X=vec(a,-1);Y=vec(b,-2)}
  if(f==='mediador')Y=vec(b,-2)
  if(f==='cruceMixto')X=vec(ir(a,-3),1)
  if(f==='diferencia')return unico(X.filter(x=>!Y.includes(x)))
  if(f==='mayorGrado'||f==='exactamenteDos'){
    const grado=x=>vec(x,2).length
    let d=f==='mayorGrado'?Math.max(...X.map(grado)):2
    return unico(X.filter(x=>grado(x)===d))
  }
  return unico(X.filter(x=>Y.includes(x)))
}
