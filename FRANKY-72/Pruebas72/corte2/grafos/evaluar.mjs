import {readFileSync} from 'node:fs'
import {crearSemantica72} from '../../../codigo37/app/semantica72.mjs'
import {abstraer72,proyectar72} from '../../../codigo37/app/relaciones72.mjs'
function preparar(h){
  const g=crearSemantica72()
  for(const [s,r,o,positivo=true,tiempo=0,perspectiva='',corregir=false] of h)
    g.hecho(s,r,o,{positivo,tiempo,perspectiva,corregir})
  return g
}
function ejecutar({h,peticion:[op,s,r,o,tiempo,perspectiva]}){
  const g=preparar(h)
  switch(op){
    case 'q':return g.consulta(s,r,o,{tiempo,perspectiva})
    case 'a':return g.analogia(s,r,o)
    case 'p':return g.predecir(s,r)
    case 'm':return proyectar72(abstraer72(g,s),preparar(r),o)
    default:throw Error(op)
  }
}
const abst=new Set(['desconocido','ambiguo','incierto','indeterminado'])
const positivo=[true,'afirmado','verdadero','presente','sí','si']
const negativo=[false,'refutado','falso','ausente','no']
function correcto(e,a,estado,valor){
  if(e==='abstener')return a===null||abst.has(estado)
  if(Array.isArray(e)){
    if(e[0]==='conocido')return estado==='conocido'&&valor===e[1]
    return !abst.has(estado)&&estado!=='contradiccion'&&valor===e[1]
  }
  if(e==='si'||e==='no'){
    if(estado==='contradiccion'||abst.has(estado))return false
    const [ok,mal]=e==='si'?[positivo,negativo]:[negativo,positivo]
    return [estado,valor].some(k=>ok.includes(k))&&![estado,valor].some(k=>mal.includes(k))
  }
  return estado===e
}
for(const linea of readFileSync('corpus.jsonl','utf8').trim().split('\n')){
  const c=JSON.parse(linea)
  try{
    const a=ejecutar(c)
    const estado=typeof a==='string'?a:a?.estado
    const valor=typeof a==='object'?a?.valor:a
    const confianza=Number.isFinite(a?.confianza)&&a.confianza>=0&&a.confianza<=1?a.confianza:null
    console.log(JSON.stringify({id:c.id,ok:correcto(c.esperado,a,estado,valor),estado,valor,confianza,campos:a&&typeof a==='object'?Object.keys(a):typeof a}))
  }catch(err){console.log(JSON.stringify({id:c.id,ok:false,error:String(err),confianza:null}))}
}
