// Ajuste local de relevancia. Se entrena con pares (pregunta, observación),
// no con respuestas del motor. El cambio de vocabulario se hace por bloques.
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {foco73,observaciones73,rasgosFoco73,puntuacionFoco73} from '../../../codigo37/app/focoAbierto73.mjs'
const bancos=[
 ['timbre rango nivel lema modo turno enlace símbolo ritmo sello timón modelo','Fino Brando Cira Karol Orbe Zani Nal Dumo Eliot Rosa Teo Halo','índigo ámbar somero Mora lento rizo neón aro motriz azul plano alto'],
 ['factor tramo diente distintivo perfil destino','Pilar Lucio Gor Talmo Juno Hugo','tablero ave singlo brisa firme muelle'],
 ['tinte precio parámetro lote detalle pulso patrón borde','Tera Vido Perla Sole Yago Nivo Rana Pleno','roble veta lila delta tenue gris lino rosa']
].map(b=>b.map(s=>s.split(' ')))
const firma=a=>createHash('sha256').update(JSON.stringify(a)).digest('hex')
function ejemplos(k){
 const [att,nom,val]=bancos[k]
 const registros=[],vistos=new Set(),vectores=new Map()
 for(const [j,a] of att.entries())for(const [i,n] of nom.entries()){
  const c=att[(j+1)%att.length],m=nom[(i+1)%nom.length]
  for(const ad of ['',' central',' norte']){
   const b=n+ad,z=b===n?n+' central':n
   const preguntas=['¿Cuál es el '+a+' de '+b+'?','¿Qué '+a+' tiene '+b+'?','Dime el '+a+' de '+b]
   const q=preguntas[(i+j+ad.length)%3],f=foco73(q)
   if(!f)throw Error(q)
   const destinos=[[a,b,1],[a,m+ad,0],[c,b,0],[a,z,0],[b,a,0],[c,m,0]]
   for(const [u,s,y] of destinos){
    const r=val[(i+2*j+ad.length)%val.length]
    const id='El '+u+' de '+s
    const partes=[id+' es '+r,id+' sigue pendiente','Ahora '+id.toLowerCase()+' es '+r,
     s+' tiene como '+u+' '+r,id+' ya no es '+r,'Creo que '+id.toLowerCase()+' es '+r,
     id+' es '+(y?r:b),'Para '+s+' el '+u+' es '+r]
    const entradas=k===0?partes.slice(0,-1):k===1?partes:[...partes,'El '+u+' para '+s+' era '+r]
    for(const frase of entradas){
     const llave=JSON.stringify([q,frase])
     if(vistos.has(llave))continue
     vistos.add(llave)
     const o=observaciones73([{s:frase,i:1,j:1}]).at(0)
     if(!o)continue
     const x=rasgosFoco73(f,o)
     registros.push([q,frase,y])
     const p=[y,...x].join(',')
     if(!vectores.has(p))vectores.set(p,{x,y,n:0})
     vectores.get(p).n++
    }
   }
  }
 }
 return {n:registros.length,v:[...vectores.values()],sha256:firma(registros)}
}
const [e,d,v]=bancos.map((_,i)=>ejemplos(i))
const pesos=e.v[0].x.map(()=>0)
for(let paso=0;paso<1200;paso++){
 const gradiente=pesos.map(()=>0)
 for(const {x,y,n} of e.v){
  const error=(y-puntuacionFoco73(x,pesos))*n
  for(let i=0;i<x.length;i++)gradiente[i]+=error*x[i]
 }
 for(let i=0;i<pesos.length;i++)pesos[i]+=2*(gradiente[i]/e.n-0.0001*pesos[i])
}
function medir(datos,t){
 let aciertos=0,falsosPositivos=0,falsosNegativos=0
 for(const {x,y,n} of datos.v){
  if(+(puntuacionFoco73(x,pesos)>=t)===y)aciertos+=n
  else if(y)falsosNegativos+=n
  else falsosPositivos+=n
 }
 return {pares:datos.n,patrones:datos.v.length,aciertos,falsosPositivos,falsosNegativos,sha256:datos.sha256}
}
// Una asociación inventada tiene coste triple. Validación no elige el corte.
const coste=({falsosPositivos:p,falsosNegativos:n})=>3*p+n
const umbral=Array.from({length:50},(_,i)=>(95-i)/100).sort((a,b)=>coste(medir(d,a))-coste(medir(d,b)))[0]
const json=o=>JSON.stringify(o,null,2)+'\n'
const informe={ajuste:medir(e,umbral),desarrollo:medir(d,umbral),validacion:medir(v,umbral),umbral}
console.log(informe)
const modelo={pesos,umbral}
for(const [f,o] of [['codigo37/app/datos/focoAbierto73.json',modelo],['Pruebas73/contexto/arbitraje/ajuste.json',informe]]){
 const ruta=new URL('../../../'+f,import.meta.url)
 if(process.argv.includes('--guardar'))writeFileSync(ruta,json(o))
 else if((await import('node:fs')).readFileSync(ruta,'utf8')!==json(o))throw Error('Reproducción distinta de '+f)
}
