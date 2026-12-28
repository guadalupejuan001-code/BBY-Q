// Los oráculos se usan únicamente en el laboratorio. El motor recibe árboles
// de operadores o cláusulas contrastadas, sin claves de recuperación por fila.
import {inducir73} from '../../../codigo37/app/programas73.mjs'
import {aprenderMecanismo73} from '../../../codigo37/app/mecanismos73.mjs'
import {aplicarTema73} from '../../../codigo37/app/cursoEntrenado73.mjs'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const areas={
 fisica:[
 ['recorrido','rapidez tiempo','m',(v,t)=>v*t],
 ['posicion','inicial velocidad tiempo','m',(s,v,t)=>s+v*t,{naturales:[2]}],
 ['impulso','fuerza tiempo','N·s',(f,t)=>f*t,{naturales:[1]}],
 ['trabajo','fuerzaParalela desplazamiento','J',(f,d)=>f*d,{naturales:[]}],
 ['potencial','masa gravedad altura','J',(m,g,h)=>m*g*h],
 ['carga','corriente tiempo','C',(i,t)=>i*t,{naturales:[1]}],
 ['tension','corriente resistencia','V',(i,r)=>i*r,{naturales:[1]}],
 ['energia','potencia tiempo','J',(p,t)=>p*t],
 ['energiainicial','acumulada potencia tiempo','J',(e,p,t)=>e+p*t],
 ['momento','masa velocidad','kg·m/s',(m,v)=>m*v,{naturales:[0]}],
 ['fuerzaneta','masaA aceleracionA masaB aceleracionB','N',(m,a,n,b)=>m*a+n*b,{naturales:[0,2]}]],
 quimica:[
 ['atomos','moleculas porMolecula','átomos',(m,n)=>m*n,{positivos:[1]}],
 ['muestra','moles masaMolar','g',(n,m)=>n*m,{positivos:[1]}],
 ['masas','masaA unidadesA masaB unidadesB','g',(m,n,p,q)=>m*n+p*q],
 ['particulas','protones neutrones','nucleones',(p,n)=>p+n],
 ['ion','protones electrones','e',(p,e)=>p-e]],
 ecologia:[
 ['poblacion','inicial nacimientos bajas','individuos',(p,n,b)=>p+n-b,{saldo:true}],
 ['balance','llegadas salidas','individuos',(l,s)=>l-s],
 ['conteo','grupos individuosPorGrupo sueltos','individuos',(g,i,s)=>g*i+s],
 ['censo','sectorA sectorB comunes','individuos',(a,b,c)=>a+b-c,{comunes:true}]],
 matematica:[
 ['rectangulo','base altura','u²',(a,b)=>a*b],
 ['perimetro','base altura','u',(a,b)=>2*(a+b)],
 ['prisma','largo ancho alto','u³',(a,b,c)=>a*b*c],
 ['normacuadrada','x y','u²',(x,y)=>x*x+y*y,{naturales:[]}],
 ['escalar','x y u v','u²',(x,y,u,v)=>x*u+y*v,{naturales:[]}],
 ['determinante','a b c d','u²',(a,b,c,d)=>a*d-b*c,{naturales:[]}],
 ['diferencia','primero segundo','u',(a,b)=>Math.abs(a-b),{naturales:[]}]],
 programacion:[
 ['indice','fila ancho columna','índice desde cero',(f,a,c)=>f*a+c,{positivos:[1],indice:true}],
 ['bloques','longitud capacidad','bloques completos',(l,c)=>Math.floor(l/c),{positivos:[1]}],
 ['sobrante','longitud capacidad','unidades',(l,c)=>l%c,{positivos:[1]}],
 ['anillo','actual salto longitud','índice desde cero',(i,s,n)=>((i+s)%n+n)%n,{naturales:[0,2],positivos:[2],anillo:true}],
 ['libre','capacidad usados','elementos restantes',(c,u)=>Math.max(0,c-u)],
 ['tiempoparalelo','ramaA ramaB comun','ms',(a,b,c)=>Math.max(a,b)+c],
 ['espera','llegada inicio','ms',(a,b)=>Math.max(0,b-a)],
 ['almacen','registros bytesPorRegistro cabecera','bytes',(n,b,c)=>n*b+c]],
 memoria:[
 ['variacion','fin inicio','registros',(a,b)=>a-b],
 ['pendientes','total procesados','registros',(a,b)=>Math.max(0,a-b)]]
}
// Convenciones operativas explícitas. Las proposiciones sin evidencia no se
// convierten por defecto en falsas. Las entradas son indicadores observados.
const logica=[
 ['argumentacion','defensa','apoyo ataque replica ataqueDos replicaDos veto',(a,b,c,d,e,f)=>a&&(!b||c)&&(!d||e)&&!f],
 ['argumentacion','discordia','afirmacion negacion otra otraNegada duda silencio',(a,b,c,d)=>a&&b||c&&d],
 ['investigacion','replica','discrepancia costeViable inestable pendiente cancelada permitido',(a,b,c,d,e,f)=>(a||c||d)&&b&&!e&&f],
 ['logica','coincidencia','a b c d e f',(a,b,c,d,e,f)=>a&&b||c&&d||e&&f],
 ['simulacion','alarma','entrada respaldo bloqueado energia bateria averia',(a,b,c,d,e,f)=>(a||b)&&!c&&(d||e)&&!f],
 ['memoria','revision','error refutacion nuevoControl validado congelado permiso',(a,b,c,d,e,f)=>(a||b)&&c&&d&&!e&&f],
 ['logica','exclusion','a b c d e f',(a,b,c,d,e,f)=>(a!==b)||(c!==d)||(e!==f)]
]
const banco={},expedientes=[]
let semilla=1303153
const r=n=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return Math.floor(semilla*n/2**32)}
const sha=d=>createHash('sha256').update(JSON.stringify(d)).digest('hex')
function ajustar(t,datos,controles,nombre){
 const esBit=t.tipo==='binario',m=esBit?aprenderMecanismo73(datos):inducir73(datos)
 const q={...t,reglas:m.reglas,ajuste:datos.length,control:controles.length}
 const errores=controles.flatMap(f=>{
  const y=aplicarTema73(q,f.slice(0,-1)).valor
  return y===f.at(-1)?[]:[{f,y}]
 })
 const usar=!!m.reglas.length&&!errores.length
 if(usar)banco[nombre]=q
 expedientes.push({nombre,area:t.area,tipo:t.tipo,ajuste:datos.length,control:controles.length,
  distinta:new Set([...datos,...controles].map(f=>f.slice(0,-1).join())).size===datos.length+controles.length,
  aprendidas:m.reglas.length,aceptada:usar,fallos:errores.length,ejemplos:errores.slice(0,3),
  shaAjuste:sha(datos),shaControl:sha(controles),revisadas:m.revisadas})
}
for(const [area,tareas] of Object.entries(areas))for(const [nombre,campos,unidad,f,opts={}] of tareas){
 const entradas=campos.split(' '),naturales=entradas.map((_,i)=>i)
 const t={area,tipo:'entero',entradas,unidad,naturales,...opts}
 const vistos=new Set()
 function muestra(k,max){
  const datos=[]
  while(datos.length<k){
   const x=entradas.map((_,i)=>t.naturales.includes(i)?r(max):r(2*max+1)-max)
   if(t.positivos?.some(i=>x[i]===0))continue
   if(t.comunes&&x[2]>Math.min(x[0],x[1])||t.anillo&&x[0]>=x[2]||t.indice&&x[2]>=x[1]||t.saldo&&x[0]+x[1]<x[2])continue
   if(vistos.has(x.join()))continue
   vistos.add(x.join());datos.push([...x,f(...x)])
  }
  return datos
 }
 ajustar(t,muestra(18,39),muestra(192,941),nombre)
}
for(const [area,nombre,campos,f] of logica){
 const entradas=campos.split(' '),t={area,tipo:'binario',entradas,unidad:'bit'}
 const filas=Array.from({length:64},(_,i)=>{
  const x=entradas.map((_,j)=>i>>j&1)
  return [...x,Number(f(...x))]
 })
 for(let i=63;i>0;i--){const j=r(i+1);[filas[i],filas[j]]=[filas[j],filas[i]]}
 ajustar(t,filas.slice(0,52),filas.slice(52),nombre)
}
if(banco.posicion)banco.trayectoria={area:'simulacion',tipo:'vector',entradas:['origen','velocidad','tiempo'],unidad:'m',componente:'posicion'}
writeFileSync(process.argv[2],JSON.stringify(banco,null,1)+'\n')
console.log(JSON.stringify({inicial:1303153,aceptadas:expedientes.filter(t=>t.aceptada).length,expedientes},null,1))
