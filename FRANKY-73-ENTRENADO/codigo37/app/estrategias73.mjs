import {inducir73,inferir73,sondear73,tabla73} from './programas73.mjs'

// La observación se elige sin leer el resultado. Se puntúan políticas
// contrafactuales con los mismos datos iniciales, presupuesto y controles.
export const metodos73=['separar','cerca','frontera','contraste']
export function categoria73(m){
 const patron=m.filas.some(f=>f.slice(0,-1).includes(f[m.n]))
 const signo=m.filas.some(f=>f[m.n]<0)
 return [m.n,Math.min(2,m.reglas.length),Number(patron),Number(signo)].join('-')
}
export function escoger73(m,entradas,politica='separar'){
 if(politica==='separar')return sondear73(m,entradas)?.x??null
 let mejor=null,peso=-Infinity
 for(const x of entradas){
  const dist=m.filas.map(f=>x.reduce((a,v,i)=>a+Math.abs(f[i]-v),0))
  const d=Math.min(...dist)
  if(!d)continue
  const puntos=politica==='cerca'?-d:politica==='frontera'?d:
   Math.max(...x)-Math.min(...x)+Number(Math.min(...x)<0&&Math.max(...x)>0)*d
  if(puntos>peso){peso=puntos;mejor=x}
 }
 return mejor
}
// Distinguir correlaciones accidentales de los primeros ejemplos.
export function estrato73(m){
 if(m.n<2||!m.filas.length)return 'otra'
 const xs=m.filas.map(f=>f.slice(0,m.n))
 const fijo=xs[0].some((_,j)=>xs.every(x=>x[j]===xs[0][j]))
 const paralelo=xs[0].some((u,i)=>xs[0].some((v,j)=>j<i&&xs.every(x=>x[i]-x[j]===u-v)))
 const lado=xs.every(x=>x.every(v=>v>=0))||xs.every(x=>x.every(v=>v<=0))
 const orden=xs.every(x=>x.every((v,i)=>!i||v>=x[i-1]))||xs.every(x=>x.every((v,i)=>!i||v<=x[i-1]))
 return fijo?'fijo':paralelo?'paralelo':lado?'signo':orden?'orden':'diverso'
}
export function estrategia73(m,base={},local={}){
 const grupo=categoria73(m)
 const ajuste=base.estratos?.[grupo+'-'+estrato73(m)]??base[grupo]
 const totales=metodos73.map((_,i)=>(ajuste?.[i]??0)+(local[grupo]?.[i]??0))
 return {grupo,totales,metodo:metodos73[totales.indexOf(Math.max(...totales))]}
}
export function registrar73(tabla,grupo,puntos){
 const v=tabla[grupo]??=metodos73.map(()=>0)
 for(let i=0;i<v.length;i++)v[i]+=puntos[i]
}
export function validarLote73(filas){
 const n=tabla73(filas)
 if(filas.length<9||filas.length>32||new Set(filas.map(f=>f.slice(0,n).join(','))).size!==filas.length)
  throw Error('Se requieren de 9 a 32 entradas distintas con sus etiquetas.')
 return n
}
export function estudiar73(filas,base={},local={},biblioteca=[]){
 const n=validarLote73(filas),inicial=filas.slice(0,3)
 const m=inducir73(inicial,biblioteca),eleccion=estrategia73(m,base,local)
 const disponibles=filas.slice(3,-3).map(f=>f.slice(0,n)),control=filas.slice(-3)
 const registros=[],reuso=new Map()
 for(const metodo of metodos73){
  const x=escoger73(m,disponibles,metodo),i=disponibles.indexOf(x)
  if(i<0)throw Error('Sin medición admisible.')
  if(!reuso.has(i)){
   const dato=filas[i+3]
   const antes=inferir73(m,x)
   const nuevo=inducir73([...inicial,dato],biblioteca)
   const predicciones=control.map(f=>inferir73(nuevo,f.slice(0,n)).valor)
   const aciertos=predicciones.filter((v,j)=>v===control[j][n]).length
   const errores=predicciones.filter((v,j)=>v!==null&&v!==control[j][n]).length
   reuso.set(i,{x,antes:antes.valor,observado:dato[n],predicciones,aciertos,errores,puntos:aciertos-2*errores})
  }
  registros.push({metodo,...reuso.get(i)})
 }
 return {...eleccion,estrato:estrato73(m),registros,control,elegido:registros.find(r=>r.metodo===eleccion.metodo),puntos:registros.map(r=>r.puntos)}
}
