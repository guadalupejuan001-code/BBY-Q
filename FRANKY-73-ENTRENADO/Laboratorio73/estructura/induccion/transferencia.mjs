// Aprendizaje activo y transferencia conjunta. El selector ve dos
// observaciones posibles, una de ellas incapaz de distinguir las leyes.
// El oráculo decide la ley antes de generar los ejemplos y la consulta.
import {investigarRed73} from '../../../codigo37/app/aplicarRed73.mjs'
import {inducirRed73,predecirRed73} from '../../../codigo37/app/inducirRed73.mjs'
import {transferirRed73} from '../../../codigo37/app/analogiaRed73.mjs'
import {createHash} from 'node:crypto'
import {mkdirSync,readFileSync,writeFileSync,existsSync,renameSync} from 'node:fs'
import {join} from 'node:path'
const [dir,fin='64',clave='9172391',caso]=process.argv.slice(2)
const cantidad=Number(fin),seed=Number(clave),tam=2048
if(!dir||!Number.isInteger(cantidad)||cantidad<1||cantidad>1024||!Number.isInteger(seed)||seed<=0||seed>2147483647)throw Error('Revisa carpeta, número de bloques y semilla.')
const hash=x=>createHash('sha256').update(x).digest('hex')
const version=hash([import.meta.url,...['analogiaRed73','aplicarRed73','inducirRed73'].map(s=>'../../../codigo37/app/'+s+'.mjs')].map(x=>hash(readFileSync(new URL(x,import.meta.url)))).join(''))
function problema(i){
 let estado=(Math.imul(i+1,0x9e3779b9)^seed)>>>0||1
 const r=n=>{estado^=estado<<13;estado^=estado>>>17;estado^=estado<<5;return (estado>>>0)%n}
 function mezclar(xs){
  for(let j=xs.length-1;j>0;j--){const k=r(j+1);[xs[k],xs[j]]=[xs[j],xs[k]]}
  return xs
 }
 const directa=!!r(2),n=2+i%5
 const antes=mezclar(Array.from({length:n+1},(_,j)=>'R'+j))
 const despues=mezclar(Array.from({length:n+1},(_,j)=>'T'+j))
 const sentidos=antes.map(()=>r(2)),vocab=mezclar(Array.from({length:24},(_,k)=>String.fromCharCode(65+k)))
 const entidades=(m,s)=>mezclar(vocab.slice(0,m).map(x=>x+s))
 function cadena(ids,roles,signo,igual){
  const hechos=roles.map((v,j)=>{
   const [a,b]=j===n?[ids[0],ids[igual?n:n+1]]:[ids[j],ids[j+1]]
   return signo[j]?[b,v,a]:[a,v,b]
  })
  // Una rama ajena cumple la primera relación pero no la continuación.
  if(!igual)hechos.push(sentidos[0]?[ids[n+2],roles[0],ids[0]]:[ids[0],roles[0],ids[n+2]])
  for(let k=0;k<3;k++)hechos.push([ids[r(n+1)],'Q'+k,ids[n+3+k]])
  return {hechos:mezclar(hechos),entrada:ids[0],salida:ids[!igual&&directa?n+1:n]}
 }
 const ajuste=[0,1].map(j=>cadena(entidades(n+6,j),antes,sentidos,true))
 const indice=r(2)
 const banco=[0,1].map(j=>cadena(entidades(n+6,j+2),antes,sentidos,j!==indice))
 // Puente asimétrico sin etiquetas compartidas. El orden de sus roles
 // se sortea de nuevo y no revela el orden del programa.
 const puente=mezclar(antes.map((x,j)=>j))
 function mapa(s,roles){
  const ids=entidades(n+2,s)
  return mezclar(puente.map((j,l)=>[ids[l],roles[j],ids[l+1]]))
 }
 const origen=mapa(7,antes),destino=mapa(8,despues)
 const {salida,...consulta}=cadena(entidades(n+6,9),despues,sentidos,false)
 return {tipo:directa?'directa':'compuesta',n,ajuste,banco,indice,origen,destino,consulta,salida}
}
function ejecutar(x){
 const accion=investigarRed73(x.ajuste,x.banco)
 const m=inducirRed73(accion.datos)
 const {salida,...q}=x.banco[x.indice]
 return {elegido:accion.ensayos[0]?.indice,antes:predecirRed73(inducirRed73(x.ajuste),q).valor,transferencia:transferirRed73(m,x)}
}
function guardar(p,d){
 writeFileSync(p+'.tmp',JSON.stringify(d,null,1)+'\n');renameSync(p+'.tmp',p)
}
const vacio=()=>({tareas:0,pideDato:0,elige:0,correctas:0,incorrectas:0,abstenciones:0})
function bloque(b){
 const p=join(dir,'bloque-'+String(b).padStart(3,'0')+'.json')
 if(existsSync(p)){
  const {firma,...previo}=JSON.parse(readFileSync(p))
  if(firma!==hash(JSON.stringify(previo))||previo.seed!==seed||previo.b!==b||previo.version!==version)throw Error('Bloque incompatible.')
  return previo
 }
 const t={version,seed,b,tipos:{},fallos:[]},huella=createHash('sha256'),vistos=new Set()
 for(let j=0;j<tam;j++){
  const i=b*tam+j,x=problema(i),k=JSON.stringify(x)
  if(vistos.has(k))throw Error('Tarea duplicada.')
  vistos.add(k)
  const y=ejecutar(x)
  const c=t.tipos[x.tipo+'-'+x.n]??=vacio()
  c.tareas++
  c.elige+=Number(y.elegido===x.indice)
  c.pideDato+=Number(y.antes==null)
  if(y.transferencia.valor===x.salida)c.correctas++
  else if(y.transferencia.valor==null)c.abstenciones++
  else c.incorrectas++
  if(y.antes!=null||y.elegido!==x.indice||y.transferencia.valor!==x.salida)t.fallos.push(i)
  huella.update(k+JSON.stringify(y)+'\n')
 }
 t.huella=huella.digest('hex')
 guardar(p,{...t,firma:hash(JSON.stringify(t))})
 return t
}
if(caso!=null){
 const x=problema(Number(caso))
 console.log(JSON.stringify({x,y:ejecutar(x)},null,1))
}else{
 mkdirSync(dir,{recursive:true})
 const total=vacio(),tipos={}
 for(let b=0;b<cantidad;b++){
  for(const [tipo,c] of Object.entries(bloque(b).tipos)){
   tipos[tipo]??=vacio()
   for(const k of Object.keys(total)){total[k]+=c[k];tipos[tipo][k]+=c[k]}
  }
 }
 guardar(join(dir,'resumen.json'),{version,seed,tam,cantidad,tipos,total})
 console.log(total)
}
