import {hilo71} from '../codigo37/app/hilo71.mjs'
import {investigar,evaluar} from '../codigo37/app/laboratorio71.mjs'
import fs from 'node:fs'
let seed=+process.argv[2]||71
const res={seed},muestras={}
function check(k,ok,detalle){
 const r=res[k]??={n:0,ok:0};r.n++;r.ok+=+ok
 if(!ok&&(muestras[k]??=[]).length<3)muestras[k].push(detalle)
}
const int=n=>(seed=(Math.imul(1664525,seed)+1013904223)>>>0)>>>8 & 0xffffff
const r=n=>int()%n
const nombre=()=>Array.from({length:6},()=>String.fromCharCode(97+r(26))).join('')
for(let i=0;i<12000;i++){
 let p={},saved,fn=hilo71(p,()=>saved=JSON.stringify(p))
 const a=nombre(),b=nombre(),k=nombre(),lado=r(2),verb=['entrega','envía','da','regala'][r(4)]
 const def='Quien '+(lado?'recibe':verb)+' es la '+k
 const hecho=r(2)?a+' le dio una caja a '+b:b+' recibió una caja de '+a
 const q='¿Quién es la '+k+'?',exp=lado?b:a
 fn(def);fn(hecho)
 const bien=x=>x?.toLowerCase().startsWith(exp+' es ')===true
 check('papeles',bien(fn(q)),[def,hecho,q])
 fn('/guardar71 clase')
 fn=hilo71(JSON.parse(saved||'{}'),()=>{})
 fn('/usar71 clase')
 check('sin_hecho',!!fn(q)?.startsWith('Falta'),q)
 fn(hecho);check('transferencia',bien(fn(q)),[hecho,q])
 fn('Quien '+(lado?'da':'recibe')+' es la '+k)
 check('conflicto',!!fn(q)?.includes('contradicción'),q)
 fn('/nuevo');check('reinicio',fn(q)==null,q)
 const h=r(120),x=r(160),y=r(160)
 fn('Tengo '+h+' minutos para el paseo.')
 fn('El recorrido del lago dura '+x+' minutos y el del bosque dura '+y+' minutos.')
 const ans=fn('Quiero el recorrido más largo que me alcance a hacer completo.')
 const max=Math.max(-1,...[x,y].filter(n=>n<=h))
 check('duracion',max<0?ans==='Ninguno cabe.':ans?.includes('· '+max+' minutos.')&&ans.includes(max===x?'lago':'bosque'),[h,x,y,ans])
 const u=r(50)+1,v=r(30)+1,n=r(200)
 fn('Para forrar '+u+' cajas uso '+v+' pliegos.')
 fn('Para cada libreta uso la misma cantidad que para una de esas cajas.')
 const z=fn('Con '+n+' pliegos ¿cuántas libretas completas puedo forrar?')
 check('proporcion',parseInt(z)===Math.floor(n*u/v),[u,v,n,z])
 const m=r(11)-5,j=r(25)-12,t=r(3)
 const f=x=>[x*m+j,x*x*m+j,Math.abs(x)*m+j][t]
 const result=investigar(f)
 check('investigacion',!!result.modelo&&[-20,15,100].every(x=>evaluar(result.modelo,x)===f(x)),[m,j,t,result])
 check('presupuesto',investigar(f,1).modelo===null,[m,j,t])
 const off=investigar(x=>x**3+j)
 check('fuera_de_familia',!off.modelo,[off])
}
console.log(JSON.stringify({res,muestras}))
