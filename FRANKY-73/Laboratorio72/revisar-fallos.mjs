// Repetición dirigida de fallos ya abiertos. Se informa por separado el
// coste de observar más datos. Nunca se entrega al motor la salida objetivo.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {caso,familias} from './fuzz.mjs'
import {inducir72,sugerir72,actualizar72,predecir72} from '../codigo37/app/induccion72.mjs'
const [dir,destino]=process.argv.slice(2)
const total={},muestras=[]
for(const k of familias){
 const {seed,fallos}=JSON.parse(readFileSync(join(dir,k+'.json')))
 for(const i of fallos){
  const e=await caso(familias.indexOf(k),i,seed)
  const r=total[k]??={n:0,corregidos:0,abstenciones:0,erroneos:0,requierenOtroCriterio:0,mejoranConMedidas:0,mediciones:0}
  r.n++
  if(e.ok){r.corregidos++;muestras.push({familia:k,i,revisado:e.real});continue}
  const numerica=!!e.medir,valor=Array.isArray(e.real)?e.real[0]:e.real
  if(valor===null)r.abstenciones++
  else r.erroneos++
  if(!numerica){r.requierenOtroCriterio++;muestras.push({familia:k,i,estado:'pendiente'});continue}
  const [datos,x]=e.entrada,a=Math.min(...datos.map(t=>t[0])),b=Math.max(...datos.map(t=>t[0]))
  let modelo=inducir72(datos)
  const prueba=()=>{const y=predecir72(modelo,x);return k==='matematicas'?[y.valor,modelo.anomalias]:y.valor}
  const causa=predecir72(modelo,x).motivo,medidas=[]
  for(let j=0;j<4;j++){
   const candidatos=Array.from({length:b-a+21},(_,j)=>a-10+j).concat(x-1,x+1).filter(u=>u!==x&&!modelo.datos.some(t=>t[0]===u))
   const u=sugerir72(modelo,candidatos)
   if(u===null||!candidatos.includes(u))break
   const y=e.medir(u)
   modelo=actualizar72(modelo,u,y)
   medidas.push([u,y])
   r.mediciones++
  }
  const despues=prueba()
  const cambio=JSON.stringify(despues)===JSON.stringify(e.esperado)
  if(cambio)r.mejoranConMedidas++
  muestras.push({familia:k,i,clase:e.nota,causa,previa:e.real,esperado:e.esperado,medidas,despues,cambio})
 }
}
writeFileSync(destino,JSON.stringify({total,muestras},null,1)+'\n')
console.log(JSON.stringify(total))
