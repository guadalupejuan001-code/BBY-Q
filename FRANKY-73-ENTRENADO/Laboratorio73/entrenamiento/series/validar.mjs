import {inducir72,transferir72,predecir72} from '../../../codigo37/app/induccion72.mjs'
import {createHash} from 'node:crypto'
const mod=(x,m)=>(x%m+m)%m
const leyes={
 fase:(x,m)=>x*mod(x,m),pliegue:(x,m)=>Math.abs(x)%m,escalon:(x,m)=>Math.floor(Math.abs(x)/m),
 distancia:(x,m)=>Math.min(mod(x,m),mod(-x,m)),ciclo:(x,m)=>mod(x,m)**2,
 rayos:(x,m)=>Math.sign(x)*mod(x,m),puerta:(x,m)=>x*(x%m===0),
 suma:(x,m)=>{let r=0;for(let k=Math.abs(x);k;k=Math.floor(k/m))r+=k%m;return r},
 mezcla:(x,m)=>mod(x,m)+mod(x,m+2)**2,
 cruce:(x,m)=>Math.abs(x)*mod(x,m),desfase:(x,m)=>mod(x+1,m)**2,
 recorte:(x,m)=>Math.max(mod(x,m),mod(x,7)),
 pendiente:(x,m)=>Math.abs(x-m)+Math.floor(x/(m+1)),
 signo:(x,m)=>x===0?0:Math.sign(x)*Math.floor(Math.abs(x)/m),
 ordinal:(x,m)=>Math.floor(Math.sqrt(Math.abs(x)))*mod(x,m)
}
let semilla=732701
const r=n=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return Math.floor(semilla*n/4294967296)}
const salida={semilla,porFamilia:24,familias:{},total:{},cambios:[],regresiones:[]},h=createHash('sha256')
for(const [nombre,f] of Object.entries(leyes)){
 const suma=salida.familias[nombre]={}
 for(let i=0;i<salida.porFamilia;i++){
  const m=4+i%12,a=r(6)+1,b=r(10)-5,c=r(50),k=(i%2?-1:1)*(2+r(5)),z=r(81)-40
  const origen=x=>a*f(x,m)+b*x+c,destino=x=>k*origen(x)+z
  const disponibles=new Set()
  function muestra(n,l,p=0){
   const xs=[]
   while(xs.length<n){
    const x=(p+r(l))*(r(2)?-1:1)
    if(!disponibles.has(x)){disponibles.add(x);xs.push(x)}
   }
   return xs
  }
  const datos=muestra(40,201).map(x=>[x,origen(x)]),anclas=muestra(9,201).map(x=>[x,destino(x)])
  const test=[...muestra(4,201),...muestra(8,3500,500)]
  const obs={}
  for(const modo of ['anterior','entrenada']){
   process.env.FRANKY_SIN_SERIES=modo==='anterior'?'1':'0'
   const src=inducir72(datos),dst=transferir72(src,anclas)
   for(const [panel,modelo,fn] of [['origen',src,origen],['destino',dst,destino]]){
    const k=panel+'_'+modo
    const valores=obs[k]=test.map(x=>predecir72(modelo,x))
    h.update(JSON.stringify([nombre,i,datos,anclas,test,k,valores.map(t=>t.valor)]))
    for(const total of [suma,salida.total]){
     const g=total[k]??={n:0,bien:0,error:0,alta:0,abstenciones:0,seriesCompletas:0}
     let aciertos=0
     valores.forEach(({valor,confianza},j)=>{
      g.n++
      if(valor===fn(test[j])){g.bien++;aciertos++}
      else if(valor===null)g.abstenciones++
      else{g.error++;g.alta+=Number(confianza>=.8)}
     })
     g.seriesCompletas+=Number(aciertos===test.length)
    }
   }
  }
  test.forEach((x,j)=>{
   const antes=obs.destino_anterior[j].valor,ahora=obs.destino_entrenada[j].valor
   if(ahora===antes)return
   const t=salida[antes===destino(x)?'regresiones':'cambios']
   if(t.length<12)t.push({nombre,i,x,antes,ahora,esperado:destino(x)})
  })
 }
}
salida.huella=h.digest('hex')
console.log(JSON.stringify(salida,null,1))
