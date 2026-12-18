// Contrastes por parejas dentro de cada ronda. El observador elige el
// margen en la unidad de medida ANTES de registrar los resultados.
// No se necesita independencia entre condiciones de una misma ronda.
// Para interpretar el límite de error se requieren rondas independientes
// y un régimen estable, sin selección de rondas a posteriori.
export const cortes44=Object.freeze([12,24,48,96])
const superior=new Map()
function cola(n,k){
 // P{Binomial(n,1/2) >= k}, calculada desde el término más pequeño.
 if(!superior.has(n)){
  const valores=[]
  let p=2**(-n),total=0
  for(let j=n;j>=0;j--){total+=p;valores[j]=Math.min(1,total);p*=j/(n-j+1)}
  superior.set(n,valores)
 }
 return superior.get(n)[k]
}
function clase(x,y,m){
 const d=y-x
 const error=4*Number.EPSILON*Math.max(Math.abs(x),Math.abs(y),m)
 return d>m+error?1:d< -m-error?-1:0
}
const bits=(x,n)=>x.toString(2).padStart(n,'0')
const red=x=>Math.round(x*1e6)/1e6
export function evaluar44(n,rondas,margen){
 if(!Number.isInteger(n)||n<2||n>5||!Number.isFinite(margen)||margen<0||margen>1e9)
  throw Error('Usa de dos a cinco factores y un margen no negativo.')
 const ancho=1<<n,t=rondas?.length
 if(!Array.isArray(rondas)||t>96)throw Error('El máximo es de 96 rondas.')
 for(const fila of rondas){
  if(!Array.isArray(fila)||fila.length!==ancho)throw Error('Cada ronda debe incluir todas las condiciones.')
  for(const x of fila)if(!Number.isFinite(x)||Math.abs(x)>1e9)throw Error('Cada medida debe ser finita, entre −1000000000 y 1000000000.')
 }
 const controles=cortes44.filter(c=>c<=t),corte=controles.at(-1)??0
 const comparaciones=n*(ancho>>1)
 // Bonferroni unilateral sobre cada una de las tres categorías posibles,
 // todos los contrastes y los cuatro momentos de decisión predefinidos.
 const limite=.05/(3*comparaciones*cortes44.length)
 const pares=[],factores=new Set()
 let alerta=null,pendientes=0,provisional=0
 for(let factor=0;factor<n;factor++){
  const bit=1<<(n-1-factor)
  for(let a=0;a<ancho;a++)if(!(a&bit)){
   const b=a|bit,cuenta=[0,0,0],deltas=[]
   let signo=null,anterior=null,racha=0,previos=0,desde=0,opuestos=0,grandes=0,previasGrandes=0,fuertes=0,coherente=false
   for(let k=0;k<t;k++){
    const s=clase(rondas[k][a],rondas[k][b],margen)
    deltas.push(rondas[k][b]-rondas[k][a])
    cuenta[s+1]++
    const fuerte=Math.abs(deltas.at(-1))>2*margen
    if(anterior===s)racha++
    else{
     // Si las observaciones anteriores ya alternaban continuamente,
     // una racha breve puede deberse solo a esa variación.
     coherente=k>0&&cuenta[anterior+1]>=.8*k
     previos=racha;previasGrandes=grandes
     grandes=0;racha=1;anterior=s;opuestos=0;fuertes=0
    }
    if(fuerte)grandes++
    // Alertas descriptivas. Exigir discrepancias en la MISMA dirección,
    // no contar oscilaciones a ambos lados de la tolerancia como una racha.
    if(signo!==null&&s!==signo){opuestos++;if(fuerte)fuertes++}
    else{opuestos=0;fuertes=0}
    const salto=opuestos>=4&&(signo!==0||fuertes>=3)||opuestos>=8
    const ruptura=coherente&&previos>=5&&racha>=6&&(previasGrandes>=4||grandes>=5)||previos>=10&&racha>=10
    if((salto||ruptura)&&(!alerta||alerta.ronda>k+1))
     alerta={ronda:k+1,factor,a:bits(a,n),b:bits(b,n),motivo:salto?opuestos+' discrepancias seguidas en la misma dirección':'dos tramos estables con respuestas distintas'}
    if(controles.includes(k+1)){
     const h=cuenta.findIndex(v=>cola(k+1,v)<=limite),nuevo=h<0?null:h-1
     if(signo!==nuevo){desde=k+1;opuestos=0;fuertes=0}
     signo=nuevo
    }
   }
   if(signo===null)pendientes++
   else if(signo!==0)factores.add(factor)
   if(opuestos>0)provisional++
   deltas.sort((x,y)=>x-y)
   const mediana=t?red((deltas[(t-1)>>1]+deltas[t>>1])/2):null
   pares.push({factor,a:bits(a,n),b:bits(b,n),signo,cuenta,mediana,desde,opuestos})
  }
 }
 const estado=alerta?'cambio':pendientes?t===96?'incierto':'abierto':'resuelto'
 return {estado,factores:estado==='resuelto'?[...factores]:[],rondas:t,corte,
  siguiente:estado==='abierto'?cortes44.find(c=>c>t):null,pendientes,provisional,pares,alerta,limite}
}
