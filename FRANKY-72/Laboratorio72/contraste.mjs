// Reproduce los sensores históricos con el orden y presupuesto de 71.
// La segunda vista revela mediciones nuevas y mantiene oculto el objetivo.
import {investigar,evaluar} from '../codigo37/app/laboratorio71.mjs'
import {predecir72,inducir72} from '../codigo37/app/induccion72.mjs'
const res={},vistos=new Map(),ejemplos=[]
function anotar(k,p,objetivo,observado,datos){
 const f=res[k]??={n:0,exactas:0,yaVistas:0,abstenciones:0,incorrectas:0,incorrectasAlta:0,solicitaControl:0}
 f.n++
 if(p.valor===null)f.abstenciones++
 else if(p.valor===objetivo){f.exactas++;if(observado)f.yaVistas++}
 else{f.incorrectas++;if(p.confianza>=.8)f.incorrectasAlta++}
 if(p.pregunta)f.solicitaControl++
 if(f.n===1)ejemplos.push({k,datos,objetivo,p})
}
function medir(nombre,fn,x,extra){
 const r=investigar(fn),d=r.traza.map(({x,y})=>[x,y]),observada=d.some(([u])=>u===x)
 const v=vistos.get(nombre)??new Set()
 v.add(JSON.stringify([d,x,fn(x)]));vistos.set(nombre,v)
 anotar(nombre+'/71', {valor:r.modelo?evaluar(r.modelo,x):null},fn(x),observada,d)
 anotar(nombre+'/72',predecir72(inducir72(d),x),fn(x),observada,d)
 const nuevos=extra.filter(u=>u!==x&&!d.some(([n])=>n===u)).map(u=>[u,fn(u)])
 const observado=d.concat(nuevos)
 anotar(nombre+'/72 ampliado',predecir72(inducir72(observado),x),fn(x),observada,observado)
}
const localizacion={aciertos:0,falsos:0,n:0}
for(let i=0;i<10000;i++){
 const x=i%29-14,y=i%7-3,k=i%19-9
 const sensor=u=>y*u+k+Number(u===x)
 const salto=u=>y*u+k+(u>25+i%60?100:0)
 medir('anomalia',sensor,x,[-29,-18,17,19,20,26])
 medir('salto',salto,100,[40,59,86,91,98])
 const ventana=Array.from({length:9},(_,j)=>x+j-4).map(u=>[u,sensor(u)])
 const m=inducir72(ventana)
 localizacion.n++;localizacion.aciertos+=Number(m.anomalias.includes(x))
 localizacion.falsos+=m.anomalias.filter(u=>u!==x).length
}
console.log(JSON.stringify({res,distintos:Object.fromEntries([...vistos].map(([k,v])=>[k,v.size])),localizacion,ejemplos},null,2))
