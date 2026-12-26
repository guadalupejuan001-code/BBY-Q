import {readFileSync,writeFileSync,mkdirSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import {ok} from 'node:assert'
const [etiqueta='B',ruta]=process.argv.slice(2)
ok(/^[a-zA-Z0-9_-]+$/.test(etiqueta))
const {inducir72,transferir72,predecir72,sugerir72,actualizar72}=await import(ruta?pathToFileURL(resolve(ruta)):new URL('../../../codigo37/app/induccion72.mjs',import.meta.url))
const leer=n=>JSON.parse(readFileSync(new URL(n+'.json',import.meta.url),'utf8'))
const datos=leer('datos'),oraculos=leer('oraculos'),preguntas=leer('preguntas'),ramas=leer('ramas')
const out=new URL(etiqueta+'/',import.meta.url)
mkdirSync(out,{recursive:true})
const grabar=(n,o)=>writeFileSync(new URL(n+'.json',out),JSON.stringify(o,null,2)+'\n')
const inicio=Date.now()
const filas=[], pv=[], metodos=['transferencia','solo','distractor'], excepciones=[]
function seguro(op,fn){
  try{return fn()}catch(e){excepciones.push({op,error:String(e)});return null}
}
function modelo(c,m){
  const destino=structuredClone(c.destino)
  if(m==='solo') return inducir72(destino)
  return transferir72(inducir72(structuredClone(m==='distractor'?c.distractor:c.origen)),destino)
}
function respuesta(id,m,x,y){
  const r=m===null?null:seguro(id,()=>predecir72(m,x))
  return {salida:r,emite:Number.isFinite(r?.valor),exacta:r?.valor===y,altaErronea:Number.isFinite(r?.valor)&&r.valor!==y&&Number.isFinite(r?.confianza)&&r.confianza>=0.8}
}
for(const [i,c] of datos.entries()){
  const {correctos,...tags}=oraculos[i]
  const ms=Object.fromEntries(metodos.map(m=>[m,seguro(c.id+'/'+m,()=>modelo(c,m))]))
  for(const [k,x] of c.pruebas.entries()){
    const y=correctos[k]
    const r={...tags,zona:k<6?'cercana':'lejana',x,y}
    for(const m of metodos)r[m]=respuesta(c.id+'/'+m+'/'+x,ms[m],x,y)
    filas.push(r)
  }
}
grabar('salidas',filas)
grabar('fallos',filas.filter(f=>metodos.some(m=>!f[m].exacta)))
function resumen(rs){
  const ids=[...new Set(rs.map(f=>f.id))]
  const s={consultas:rs.length,grupos:ids.length}
  for(const m of metodos){
    s[m]={exactas:rs.filter(f=>f[m].exacta).length,emitidas:rs.filter(f=>f[m].emite).length,
      completos:ids.filter(id=>rs.filter(f=>f.id===id).every(f=>f[m].exacta)).length,
      erroresAlta:rs.filter(f=>f[m].altaErronea).length}
    if(m!=='transferencia'){
      const dif=ids.map(id=>rs.filter(r=>r.id===id).reduce((a,r)=>a+Number(r.transferencia.exacta)-Number(r[m].exacta),0))
      s[m].gananciasDeTransferencia=rs.filter(f=>f.transferencia.exacta&&!f[m].exacta).length
      s[m].perdidasDeTransferencia=rs.filter(f=>!f.transferencia.exacta&&f[m].exacta).length
      s[m].gruposMejores=dif.filter(n=>n>0).length
      s[m].gruposPeores=dif.filter(n=>n<0).length
    }
  }
  return s
}
const res={total:resumen(filas)}
for(const key of ['tipo','nombre','cambio','zona','id'])res[key]=Object.fromEntries([...new Set(filas.map(r=>r[key]))].map(t=>[t,resumen(filas.filter(f=>f[key]===t))]))
for(const [i,c] of preguntas.entries()){
  const {clave,respuestas,p}=ramas[i]
  const m=seguro(c.id,()=>modelo(c,'transferencia'))
  const x=m===null?null:seguro(c.id+'/sugerir',()=>sugerir72(m,c.candidatos.slice()))
  const j=c.candidatos.indexOf(x)
  const ramasEvaluadas=respuestas.map(({y,correctos},r)=>{
    const ma=j<0?null:seguro(c.id+'/actualizar/'+r,()=>actualizar72(modelo(c,'transferencia'),x,y[j]))
    return {observacion:j<0?null:[x,y[j]],pruebas:c.pruebas.map((q,k)=>({x:q,y:correctos[k],...respuesta(c.id+'/'+r+'/'+q,ma,q,correctos[k])}))}
  })
  pv.push({id:c.id,p,clave,elegida:x??null,valida:j>=0,discrimina:clave===x,ramas:ramasEvaluadas})
}
const rp=pv.flatMap(v=>v.ramas.flatMap(r=>r.pruebas))
res.preguntas={casos:pv.length,validas:pv.filter(v=>v.valida).length,discriminantes:pv.filter(v=>v.discrimina).length,
  posteriores:rp.length,exactas:rp.filter(r=>r.exacta).length,emitidas:rp.filter(r=>r.emite).length,
  paresCompletos:pv.filter(v=>v.ramas.every(r=>r.pruebas.every(q=>q.exacta))).length}
res.excepciones=excepciones.length
grabar('preguntas',pv)
grabar('excepciones',excepciones)
grabar('resumen',res)
console.log(JSON.stringify({etiqueta,node:process.version,ms:Date.now()-inicio,total:res.total,tipo:res.tipo,preguntas:res.preguntas,excepciones:res.excepciones},null,2))
