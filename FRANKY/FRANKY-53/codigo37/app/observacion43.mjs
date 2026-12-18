import {discernir43} from './discernir43.mjs'
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
const numero='[+-]?\\d{1,9}(?:[.,]\\d{1,6})?'
const token=/^\p{L}[\p{L}\d_-]{0,19}$/u
const filas=t=>t.registro.filter(o=>!o.retirada).map(o=>[o.bits,o.y])
const lista=(t,m)=>m.map(i=>t.factores[i]).join(' + ')||'valor constante'
const hipotesis=(t,r)=>r.minimos.map(m=>lista(t,m))
const condicion=(t,b)=>t.factores.map((f,i)=>(b[i]==='1'?'con ':'sin ')+f).join(', ')
const evaluar=t=>discernir43(t.factores.length,filas(t))
const conjunto=t=>new Map(filas(t))
export function nuevaTabla43(arg){
 const [unidad,...factores]=arg.trim().split(/\s+/)
 if(!(token.test(unidad)||unidad==='%')||factores.length<2||factores.length>5||
    factores.some(f=>!token.test(f)||['con','sin','y'].includes(normal(f)))||new Set(factores.map(normal)).size!==factores.length)
  throw Error('Usa /loto comparar UNIDAD FACTOR FACTOR con 2 a 5 nombres distintos de una palabra. Ejemplo · /loto comparar s flow caché')
 return {unidad,factores,registro:[]}
}
export function describir43(t){
 const mapa=conjunto(t),r=evaluar(t),n=t.factores.length
 const lineas=['Orden · '+t.factores.join(' / ')+' · '+mapa.size+' de '+(1<<n)+' combinaciones.']
 if(r.conflictos.length)return [...lineas,'Suspendo la conclusión. Hay valores distintos para '+r.conflictos.join(', ')+'. Puede haber variación o una condición sin registrar. Repite el ensayo o revisa /loto datos. Retira solo errores de registro. Para estudiar la variación con rondas independientes, conserva estos datos y consulta /ayuda44.'].join('\n')
 if(!mapa.size)return [...lineas,'0 significa sin el factor y 1 con él. Empieza con /loto dato '+'0'.repeat(n)+' VALOR en '+t.unidad+'.'].join('\n')
 if(mapa.size<2)lineas.push('Una combinación no permite distinguir explicaciones.')
 else if(r.minimos.length>1)lineas.push('Hay '+r.minimos.length+' explicaciones mínimas compatibles · '+hipotesis(t,r).join(' | ')+'. Aún no puedo elegir una.')
 else if(!r.imprescindibles.length)lineas.push('Todas las lecturas coinciden. Aún no observo diferencias.')
 else{
  const elegido=lista(t,r.imprescindibles)
  lineas.push('Explicación mínima para estas lecturas · '+elegido+'.')
  for(const i of r.imprescindibles){
   const par=[...mapa].find(([b,y])=>b[i]==='0'&&mapa.has(cambiar(b,i))&&mapa.get(cambiar(b,i))!==y)
   if(par){
    const [b,y]=par,c=cambiar(b,i)
    lineas.push('Al cambiar solo '+t.factores[i]+' · '+b+' → '+c+' · '+y+' → '+mapa.get(c)+' '+t.unidad+'.')
   }
  }
 }
 if(r.siguiente){
  const b=r.siguiente
  lineas.push('Mediría '+b+' ('+condicion(t,b)+') con la misma carga.')
  if(r.desacuerdos){
   const salidas=r.minimos.flatMap(m=>{
    const f=[...mapa].find(([x])=>m.every(i=>x[i]===b[i]))
    return f?[lista(t,m)+' predice '+f[1]+' '+t.unidad]:[]
   })
   lineas.push('Predicciones antes de medir · '+salidas.join(' | ')+'.')
  }
  if(mapa.size>=2)lineas.push('El resultado es provisional. Faltan combinaciones.')
 }else lineas.push('Tabla completa. Solo describe estas condiciones. Repite en otro orden y verifica que la tarea y la salida sean las mismas antes de atribuir una causa.')
 if(t.registro.some(o=>o.retirada))lineas.push('Se excluyeron lecturas por indicación tuya. Puedes verlas en /loto datos.')
 return lineas.join('\n')
}
function cambiar(b,i){return b.slice(0,i)+'1'+b.slice(i+1)}
export function datos43(t){
 return t.registro.map(({bits,y,retirada},i)=>'#'+(i+1)+' · '+bits+' · '+y+' '+t.unidad+(retirada?' · retirada':'')).join('\n')||'Sin lecturas.'
}
// En lenguaje natural deben nombrarse todos los factores, una sola vez.
// La unidad no se normaliza para no confundir MB con Mb.
export function frase43(t,q){
 const m=q.trim().replace(/[.]$/,'').match(new RegExp('^((?:con|sin) .+?)(?:,? (?:tard[oó]|dio|da|midi[oó]|fueron|son|sale|tarda)| =) ('+numero+')\\s*(\\S+)$','iu'))
 if(!m)return null
 const entradas=normal(m[1]).split(/\s*(?:,\s*(?:y\s+)?|\s+y\s+)\s*/)
 const bits=new Array(t.factores.length).fill(null)
 for(const par of entradas){
  const x=par.match(/^(con|sin) (\S+)$/)
  const i=x?t.factores.findIndex(f=>normal(f)===x[2]):-1
  if(i<0||bits[i]!==null)throw Error('Menciona cada factor una sola vez y usa con o sin.')
  bits[i]=x[1]==='con'?'1':'0'
 }
 if(bits.includes(null))throw Error('Falta indicar alguna condición. El orden es '+t.factores.join(' / ')+'.')
 return bits.join('')+' '+m[2]+' '+m[3]
}
export function registrar43(t,accion,arg){
 const antes=evaluar(t),registro=t.registro.slice()
 let aviso=''
 if(accion==='retirar'){
  if(!/^[1-9]\d{0,2}$/.test(arg)||!registro[+arg-1]||registro[+arg-1].retirada)throw Error('Elige el número de una lectura vigente de /loto datos.')
  registro[+arg-1]={...registro[+arg-1],retirada:true}
  aviso='Retiraste #'+arg+'. La mantengo visible en el historial de la sesión.'
 }else{
  const m=arg.match(new RegExp('^([01]+)\\s+('+numero+')(?:\\s+(\\S+))?$'))
  if(!m||m[1].length!==t.factores.length||m[3]&&m[3]!==t.unidad)
   throw Error('Indica '+t.factores.length+' bits y una medida en '+t.unidad+'. No mezcles unidades.')
  const bits=m[1],y=Number(m[2].replace(',','.'))
  if(registro.some(o=>!o.retirada&&o.bits===bits&&o.y===y))return 'Esa lectura ya figura. Repetirla no aporta evidencia distinta.\n'+describir43(t)
  if(registro.length>=128)throw Error('Llegaste a 128 registros. Cierra esta sesión antes de iniciar otra.')
  registro.push({bits,y})
  aviso='Lectura #'+registro.length+' · '+bits+' · '+y+' '+t.unidad+'.'
 }
 const nueva={...t,registro},despues=evaluar(nueva)
 if(accion==='dato'&&!despues.conflictos.length&&!antes.conflictos.length&&conjunto(t).size>=2){
  const descartes=antes.minimos.filter(m=>filas(t).some(([x,y])=>m.every(i=>x[i]===registro.at(-1).bits[i])&&y!==registro.at(-1).y))
  if(descartes.length)aviso+=' Estas explicaciones ya no bastan · '+descartes.map(m=>lista(t,m)).join(' | ')+'.'
 }
 const respuesta=aviso+'\n'+describir43(nueva)
 t.registro=registro
 return respuesta
}
