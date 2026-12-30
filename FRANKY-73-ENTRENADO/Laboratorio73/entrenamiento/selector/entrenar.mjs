import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {alternativas,analizar,indicios,ordenar,producto,normalizar,palabras} from '../../../codigo37/app/modeloSelector73.mjs'
import {construir,porRegistro,inventario,preguntas,lineas,hash,archivo,destino} from './banco.mjs'

// Regresión logística binaria. En el primer ajuste x es una diferencia de
// rasgos entre la ficha correcta y un rival, en el segundo describe al ganador.
// Descenso por lotes determinista con regularización L2.
export function ajustar(ejemplos,iteraciones,lambda,positivo){
  const w=ejemplos[0][0].map(()=>0)
  const traza=[], total=ejemplos.reduce((s,t)=>s+t[2],0)
  for(let paso=0;paso<iteraciones;paso++){
    const grad=w.map(()=>0)
    let perdida=0
    for(const [x,y,peso] of ejemplos){
      const z=y*producto(x,w)
      perdida+=peso*Math.log1p(Math.exp(-z))
      const d=peso*y/(1+Math.exp(z))
      for(let i=0;i<w.length;i++)grad[i]+=d*x[i]
    }
    if(paso%40===0||paso===iteraciones-1)traza.push([paso,+(perdida/total).toFixed(6)])
    const tasa=(positivo?3:2)/(1+paso/iteraciones)
    for(let i=0;i<w.length;i++){
      const v=w[i]+tasa*(grad[i]/total-lambda*w[i])
      w[i]=positivo?Math.max(0,v):v
    }
  }
  return {pesos:w.map(v=>+v.toFixed(7)),traza,n:ejemplos.length}
}
function parcial(tokens,offset){
  if(tokens.length<3)return tokens
  return tokens.filter((t,i)=>(i+offset)%3!==0).slice(0,7)
}
export function entrenar(manual=true){
  const {m,datos,fuentes}=construir(manual)
  const comparaciones=[], ejemplos=[], vistos=new Set()
  const q=(tokens,forma='',frase='')=>({tokens,forma,frase})
  const porId=new Map(inventario.map(({id},i)=>[id,i]))
  const conteo=inventario.map(()=>0)
  function incluir(i,q){
    const k=i+JSON.stringify(q)
    if(vistos.has(k))return
    vistos.add(k)
    const r=inventario[i].registro
    const filas=alternativas(m,q)
    const meta=filas.find(f=>f.i===i)
    if(!meta)return
    const otros=ordenar(m,filas,true).filter(f=>inventario[f.i].registro!==r).slice(0,4)
    for(const rival of otros){
      const dif=meta.x.map((v,j)=>v-rival.x[j])
      comparaciones.push([dif,1,1/otros.length])
    }
    ejemplos.push([r,q]); conteo[i]++
  }
  for(const [i,{grupos:g,firmas}] of fuentes.entries()){
    const t=inventario[i].titulo
    incluir(i,q(g[0],'',normalizar(t)))
    if(g[1].length)incluir(i,q(parcial(g[1],i)))
    if(g[2].length)incluir(i,q(parcial(g[2],i+1)))
    incluir(i,q(parcial([...new Set([...g[0],...g[1],...g[2]])],i+2)))
    incluir(i,q(parcial(g[1].length?g[1]:g[0],i+1),firmas[0]))
    for(const f of firmas)incluir(i,q([],f))
  }
  if(manual)for(const [id,texto] of preguntas)incluir(porId.get(id),analizar(texto))
  const orden=ajustar(comparaciones,160,.002,true)
  datos.orden=m.orden=orden.pesos
  const calibracion=[]
  function medir(objetivo,consulta,peso=1){
    const lista=ordenar(m,alternativas(m,consulta))
    if(!lista.length)return
    const correcto=inventario[lista[0].i].registro===objetivo && lista[0].p>(lista[1]?.p??0)+1e-6
    calibracion.push([indicios(consulta,lista),correcto?1:-1,peso])
  }
  for(const [r,c] of ejemplos)medir(r,c)
  for(const [i,{grupos:[t,d]}] of fuentes.entries()){
    const a=d.length>=3?d:t, v=parcial(a,i+1)
    if(v.length>=2)medir(inventario[i].registro,q([...v,'vendria','bien']))
    const otro=fuentes[(i+137)%fuentes.length].grupos[0]
    // Dos solicitudes simultáneas sin preferencia y fragmentos irrelevantes.
    medir(null,q([...t,...otro]))
    if(a.length)medir(null,q([a[i%a.length],'viajar','mañana','urgente']))
    if(a.length>2&&i%2===0)medir(null,q([a[i%a.length]]))
  }
  for(const n of lineas('negativos.txt'))medir(null,analizar(n),18)
  const elegir=ajustar(calibracion,320,.001,false)
  datos.elegir=elegir.pesos
  datos.umbral=.55
  return {datos,detalle:{orden,elegir,umbral:datos.umbral,consultas:ejemplos.length,porId:conteo,
    calibracionPositiva:calibracion.filter(([,y])=>y===1).length,
    calibracionNegativa:calibracion.filter(([,y])=>y===-1).length}}
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const {datos,detalle}=entrenar()
  const serial=JSON.stringify(datos)+'\n'
  const resumen={...detalle,sha256:hash(serial),bytes:Buffer.byteLength(serial),
    etiquetas:inventario.length,registros:porRegistro.size,
    descriptores:new Set(inventario.map(t=>t.descriptor)).size,
    firmas:datos.formas.length,rasgos:datos.terminos.length,
    entradasAjuste:[...porRegistro.values()].reduce((s,t)=>s+t.ajuste.length,0),
    reservas:[...porRegistro.values()].reduce((s,t)=>s+t.reserva.length,0),
    preguntas:preguntas.length,negativos:lineas('negativos.txt').length}
  if(process.argv[2]==='--verificar'){
    if(readFileSync(archivo,'utf8')!==serial)throw Error('El ajuste no reproduce el modelo')
  }else{
    writeFileSync(archivo,serial)
    writeFileSync(destino('ajuste.json'),JSON.stringify(resumen,null,2)+'\n')
  }
  console.log({...resumen,porId:undefined,minimoPorId:Math.min(...detalle.porId)})
}
