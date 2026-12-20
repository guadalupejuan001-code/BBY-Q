import {inferir54} from './inferir54.mjs'
const clave=JSON.stringify
// La validación es temporal y no concede puntos ni guarda fórmulas.
export function taller54(){
 let actual=null
 const borrar=()=>{actual=null}
 function proponer(ajuste,sondas){
  const r=inferir54(ajuste,sondas)
  actual={ajuste,sondas,r,usadas:new Set([...ajuste.map(p=>p[0]),...sondas].map(x=>clave(x)))}
  if(r.sonda)return 'Hay '+r.candidatas+' hipótesis. Mide '+clave(r.sonda)+' y usa /medir54 ['+clave(r.sonda)+',valor].'
  if(r.formula===null){borrar();return 'No encontré una regla con evidencia suficiente. Prueba otro ajuste con más ejemplos.'}
  return 'Hipótesis · f(a,b,c) = '+r.formula+'. Falta validarla con datos nuevos. Usa /validar54.'
 }
 function turno(q){
  const cmd=q.split(/\s/,1)[0].toLowerCase(),arg=q.slice(cmd.length).trim()
  if(cmd==='/inferir54'&&arg==='borrar'){borrar();return 'Cerré la hipótesis temporal.'}
  try{
   const x=JSON.parse(arg)
   if(cmd==='/inferir54'){
    borrar()
    if(!x||!Array.isArray(x.ajuste)||x.ajuste.length<4||Object.keys(x).some(k=>!['ajuste','sondas'].includes(k)))return 'Usa un ajuste de 4 a 128 pares y, opcionalmente, una lista de sondas.'
    return proponer(x.ajuste,x.sondas??[])
   }
   if(!actual)return 'Empieza con /inferir54.'
   const {r,ajuste,sondas,usadas}=actual
   if(cmd==='/medir54'){
    if(!r.sonda||!Array.isArray(x)||x.length!==2||clave(x[0])!==clave(r.sonda)||!Number.isSafeInteger(x[1]))return 'Solo puedo añadir la medición solicitada.'
    return proponer([...ajuste,x],sondas)
   }
   if(r.formula===null)return 'Falta medir '+clave(r.sonda)+'.'
   if(cmd==='/predecir54'){
    const v=r.predecir(x)
    if(usadas.size>=512)return 'Se alcanzó el límite del ensayo.'
    usadas.add(clave(x))
    return v===null?'Resultado fuera del intervalo exacto.':'Predicción · '+v
   }
   if(!Array.isArray(x)||x.length<6||x.length>128)return 'Usa de 6 a 128 pares de control nuevos.'
   const vistos=new Set(usadas)
   let bien=0
   for(const par of x){
    if(!Array.isArray(par)||par.length!==2||!Number.isSafeInteger(par[1]))return 'Se esperaba [terna, entero seguro].'
    const id=clave(par[0])
    if(vistos.has(id))return 'Esa entrada ya se utilizó. Cambia el control.'
    vistos.add(id)
    if(r.predecir(par[0])===par[1])bien++
   }
   borrar()
   return bien+'/'+x.length+' controles. '+(bien===x.length?'La hipótesis coincide en esta muestra.':'Hipótesis refutada.')+' Ensayo cerrado sin puntos.'
  }catch(e){
   if(cmd==='/inferir54')borrar()
   if(e instanceof SyntaxError)return 'El argumento debe ser JSON válido. Consulta /ayuda54.'
   if(e instanceof TypeError||e instanceof RangeError)return e.message
   throw e
  }
 }
 return {borrar,turno}
}
