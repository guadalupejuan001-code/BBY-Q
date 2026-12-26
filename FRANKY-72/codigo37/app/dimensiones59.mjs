// Inferencia monomial y contraste dimensional. Cada columna representa las
// potencias en las unidades básicas kg, m, s, A, K, mol y cd, en ese orden.
// No ejecuta texto ni busca fórmulas completas en un banco de respuestas.
import {normal59} from './indice59.mjs'
const fuente='https://openstax.org/books/university-physics-volume-1/pages/1-4-dimensional-analysis'
const si='https://www.nist.gov/pml/owm/metric-si/si-units'
const tabla=new Map()
function definir(nombres,...columnas){
 const e=Array.from({length:7},(_,j)=>columnas[j]||0)
 for(const s of nombres.split('|'))tabla.set(s,e)
}
definir('adimensional|uno|indice|angulo|rendimiento')
definir('masa',1)
definir('longitud|radio|altura|ancho|distancia|desplazamiento|longitud de onda|amplitud|diametro|lado',0,1)
definir('tiempo|duracion|periodo|tiempo de caida|periodo del pendulo|periodo de oscilacion',0,0,1)
definir('intensidad de corriente|corriente|corriente electrica',0,0,0,1)
definir('temperatura|temperatura absoluta|cambio de temperatura',0,0,0,0,1)
definir('cantidad de sustancia|cantidad en moles',0,0,0,0,0,1)
definir('intensidad luminosa',0,0,0,0,0,0,1)
definir('frecuencia|frecuencia angular|velocidad angular',0,0,-1)
definir('area|superficie',0,2)
definir('volumen',0,3)
definir('velocidad|rapidez|velocidad de la luz|velocidad inicial|velocidad final',0,1,-1)
definir('aceleracion|gravedad|aceleracion gravitatoria|aceleracion de la gravedad',0,1,-2)
definir('fuerza|fuerza neta|peso|empuje|tension mecanica',1,1,-2)
definir('energia|energia cinetica|energia potencial|trabajo|trabajo mecanico|calor|momento de fuerza|torque',1,2,-2)
definir('potencia|potencia electrica',1,2,-3)
definir('presion|modulo de young|densidad de energia',1,-1,-2)
definir('densidad|densidad de masa',1,-3)
definir('momento|impulso|momento lineal|cantidad de movimiento',1,1,-1)
definir('momento angular|accion|constante de planck',1,2,-1)
definir('momento de inercia',1,2)
definir('constante elastica|constante del resorte|tension superficial',1,0,-2)
definir('constante de gravitacion universal|constante gravitatoria',-1,3,-2)
definir('carga|carga electrica',0,0,1,1)
definir('tension|tension electrica|voltaje|potencial electrico|diferencia de potencial',1,2,-3,-1)
definir('resistencia|resistencia electrica',1,2,-3,-2)
definir('capacidad electrica|capacitancia',-1,-2,4,2)
definir('campo electrico',1,1,-3,-1)
definir('campo magnetico|densidad de flujo magnetico',1,0,-2,-1)
definir('entropia|constante de boltzmann|capacidad calorifica',1,2,-2,0,-1)
definir('calor especifico',0,2,-2,0,-1)
definir('masa molar',1,0,0,0,0,-1)
definir('concentracion molar|molaridad',0,-3,0,0,0,1)
definir('viscosidad dinamica',1,-1,-1)
definir('viscosidad cinematica|difusividad',0,2,-1)
const unidades=['kg','m','s','A','K','mol','cd']
const normal=s=>normal59(s).replace(/^(?:el|la|los|las|un|una|del|de la|de|al) /,'')
const epsilon=1e-9
const expresion=e=>e.flatMap((x,i)=>!x?[]:[unidades[i]+(x===1?'':'^'+x)]).join('·')||'1'
function racional(x){
 for(let d=1;d<100;d++){
  const n=Math.round(x*d)
  if(Math.abs(n/d-x)<epsilon)return d===1?String(n):n+'/'+d
 }
 return null
}
const potencia=(v,p)=>v+(p==='1'?'':p==='2'?'²':p==='3'?'³':'^('+p+')')
function ajustar(meta,datos){
 const n=datos.length,a=meta.map((y,i)=>[...datos.map(x=>x[i]),y])
 let fila=0
 for(let j=0;j<n;j++){
  const k=a.findIndex((r,h)=>h>=fila&&Math.abs(r[j])>epsilon)
  if(k===-1)continue
  ;[a[k],a[fila]]=[a[fila],a[k]]
  const pivote=a[fila][j]
  a[fila]=a[fila].map(x=>x/pivote)
  for(let h=0;h<7;h++)if(fila!==h){
   const factor=a[h][j]
   a[h]=a[h].map((x,i)=>x-factor*a[fila][i])
  }
  fila++
 }
 if(a.some(r=>r.slice(0,n).every(x=>Math.abs(x)<epsilon)&&Math.abs(r[n])>epsilon))return {duda:'Las dimensiones no cuadran. Ningún producto de potencias de esas entradas alcanza la dimensión buscada. Revisa si falta otra magnitud.'}
 if(fila<n)return {duda:'Hay varias combinaciones dimensionalmente compatibles. Hace falta otra restricción física o algún dato experimental.'}
 const e=a.slice(0,n).map(r=>r[n])
 if(!meta.every((y,i)=>Math.abs(y-e.reduce((t,p,j)=>t+p*datos[j][i],0))<epsilon))return {duda:'No pude comprobar las potencias obtenidas.'}
 const texto=e.map(racional)
 return texto.every(Boolean)?{e:texto}:{duda:'No pude expresar todas las potencias con precisión.'}
}
const salida=(respuesta,datos)=>({tema:'análisis dimensional',metodo:'Comparar los exponentes de las siete unidades básicas',respuesta,datos,fuente,fuentes:[fuente,si]})
function inferir(nombre,entradas){
 const destino=tabla.get(normal(nombre)),columnas=entradas.map(s=>tabla.get(normal(s)))
 if(!destino||!columnas.every(Boolean))return {duda:'No conozco las dimensiones de '+[nombre,...entradas].filter(s=>!tabla.has(normal(s))).join(', ')+'. Usa nombres de magnitudes, por ejemplo, masa y velocidad.'}
 if(entradas.length>7||entradas.length===0)return {duda:'Usa de una a siete magnitudes independientes.'}
 const r=ajustar(destino,columnas)
 if(!r.e)return r
 const partes=r.e.flatMap((p,i)=>p==='0'?[]:[potencia(entradas[i],p)])
 const datos=entradas.map((s,i)=>s+' ['+expresion(columnas[i])+']')
 const ceros=entradas.filter((s,j)=>r.e[j]==='0')
 return salida('Si la relación es un producto de potencias, obtengo '+nombre+' = C'+(partes.length?' · '+partes.join(' · '):'')+'. Debe tener dimensiones '+expresion(destino)+'. '+datos.join(', ')+'.'+(ceros.length?' Exponente cero para '+ceros.join(' y ')+'.':'')+' C es adimensional. Las unidades no fijan su valor ni demuestran que este modelo describa el fenómeno.',datos)
}
function termino(s){
 const partes=s.split(/([*/·×])/u)
 if(!partes.length||partes.length>27)return null
 const suma=unidades.map(()=>0)
 for(let j=0;j<partes.length;j+=2){
  const t=partes[j].trim().replace(/²/g,'^2').replace(/³/g,'^3').replace(/ al cuadrado$/i,'^2').replace(/ al cubo$/i,'^3')
  if(/^(?:[1-9]\d{0,3}|0[.,]\d{1,5})$/.test(t))continue
  const m=t.match(/^([\p{L} ]+?)(?:\^(-?[1-6]))?$/u)
  if(!m)return null
  const e=tabla.get(normal(m[1]))
  if(!e)return null
  const p=Number(m[2]||1)*(partes[j-1]==='/'?-1:1)
  e.forEach((v,i)=>suma[i]+=v*p)
 }
 return suma
}
export function resolverDimensiones59(q){
 if(typeof q!=='string'||q.length>350||!/(?:dimensi[oó]n|cuadran las unidades|compatible con las unidades)/iu.test(q))return null
 const t=q.trim().replace(/^[¿¡ ]+|[?!. ]+$/gu,'').replace(/[áéíóúü]/giu,c=>c.normalize('NFD')[0]).toLowerCase()
 const m=t.match(/^(?:deduce|infiere|estima|deriva|calcula|obten|busca) (?:por dimensiones|por analisis dimensional|dimensionalmente) (?:la |el )?([\p{L} ]+?) (?:a partir de|usando|con|en funcion de|segun) (.+)$/u)
 if(m)return inferir(m[1],m[2].split(/\s*(?:,|;| y | e )\s*/u).map(x=>x.trim()))
 const ver=t.match(/^(?:comprueba (?:las )?dimensiones(?: de)?|comprueba dimensionalmente|es dimensionalmente (?:correct[oa]|coherente)|cuadran las unidades(?: de)?|analisis dimensional(?: de)?)[: ]+(.+?)\s*=\s*(.+)$/u)
 if(!ver)return null
 const meta=termino(ver[1]),terminos=ver[2].replace(/ por /g,'*').replace(/ entre /g,'/').split(/\s*\+\s*| - /).map(termino)
 if(!meta||!terminos.every(Boolean))return {duda:'Usa magnitudes completas separadas por × o /. Puedo comprobar potencias enteras y sumas, por ejemplo, «Comprueba dimensiones de fuerza = masa × aceleración».'}
 const coincide=terminos.every(e=>e.every((n,j)=>n===meta[j]))
 return salida((coincide?'Las dimensiones coinciden. ':'Las dimensiones son incompatibles. ')+ver[1].trim()+' tiene '+expresion(meta)+' y el otro lado contiene '+terminos.map(expresion).join(', ')+'. '+(coincide?'Falta comprobar los factores numéricos y las hipótesis físicas.':'La igualdad así escrita no se sostiene entre esas magnitudes.'),[ver[1],ver[2]])
}
