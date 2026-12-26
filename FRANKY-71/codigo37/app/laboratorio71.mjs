// Espacio finito declarado. El investigador solo ve consultar(x).
export const modelos=[]
for(let a=-5;a<=5;a++)for(let b=-12;b<=12;b++){
 for(const tipo of ['lineal','cuadrado','absoluto']){
  if(!a&&tipo!=='lineal')continue
  modelos.push({tipo,a,b})
 }
}
export function evaluar({tipo,a,b},x){
 return a*(tipo==='lineal'?x:tipo==='cuadrado'?x*x:Math.abs(x))+b
}
export const compatibles=datos=>modelos.filter(m=>datos.every(([x,y])=>evaluar(m,x)===y))
export function elegir(ms,usados){
 let mejor, costo=Infinity
 for(let x=-10;x<=10;x++){
  if(usados.has(x))continue
  const hist=new Map()
  for(const m of ms){const y=evaluar(m,x);hist.set(y,(hist.get(y)||0)+1)}
  const c=[...hist.values()].reduce((s,v)=>s+v*v,0)
  if(c<costo){costo=c;mejor=x}
 }
 return mejor
}
const primera=elegir(modelos,new Set())
export function investigar(consultar,presupuesto=8){
 const datos=[],traza=[],vistos=new Set()
 let ms=modelos,validaciones=0
 for(let i=0;i<Math.min(presupuesto,21)&&ms.length&&validaciones<4;i++){
  const x=i===0?primera:ms.length===1?[0,3,-23,21,-4,7,1].find(n=>!vistos.has(n)):elegir(ms,vistos)
  if(x===undefined)break
  const y=consultar(x),antes=ms.length
  if(!Number.isSafeInteger(y))throw Error('Medición inválida')
  vistos.add(x);datos.push([x,y])
  ms=ms.filter(m=>evaluar(m,x)===y)
  if(antes===1&&ms.length===1)validaciones++
  traza.push({x,y,antes,despues:ms.length})
 }
 return {modelo:validaciones===4?ms[0]:null,traza,estado:!ms.length?'refutada':validaciones===4?'contrastada':'pendiente'}
}

// Banco local. Cada ronda entrega una función, sin etiquetas al investigador.
// Verificación externa a las consultas adaptativas. No memoriza las respuestas.
export function ronda71(numero){
 const s=numero%1100,a=s%11-5,b=Math.floor(s/11)%25-12,c=Math.floor(s/275)
 const f=x=>a*[x,x*x,Math.abs(x),x*x*x][c]+b
 const r=investigar(f)
 const verificado=r.modelo&&[-17,14,27].every(x=>evaluar(r.modelo,x)===f(x))
 const ley=verificado?r.modelo:null
 return {numero,ley,estado:ley?'verificada':r.modelo?'descartada':r.estado,traza:r.traza}
}
export function avanzar71(p,n=1){
 const anterior=p.bitacora71||{siguiente:0,verificadas:0,registro:[]}
 const b={...anterior,registro:[...anterior.registro]}
 for(let i=0;i<n;i++){
  const x=ronda71(b.siguiente++)
  if(x.ley)b.verificadas++
  b.registro.push(x)
  if(b.registro.length>12)b.registro.shift()
 }
 p.bitacora71=b
 return 'Laboratorio local · '+b.verificadas+' de '+b.siguiente+' reglas verificadas. Última ronda '+b.registro.at(-1).estado+'.'
}
