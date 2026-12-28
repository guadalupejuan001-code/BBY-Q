import {columna73,formaSerie73} from './rasgosSeries73.mjs'
// Síntesis de una tendencia y hasta dos columnas enteras. En cada columna se
// permiten operaciones cerradas sobre una entrada. Ninguna fórmula se ejecuta.
const modulo=(x,m)=>(x%m+m)%m
function mcd(a,b){
  while(b){const z=a%b;a=b;b=z}
  return Math.abs(a)
}
const mcm=(a,b)=>a&&b?a/mcd(a,b)*b:0
const MAX_PERIODO=64, MAX_RADIO=16, MAX_REGLAS=12
const MAX_COLUMNAS=8192, MAX_PAREJAS=1024, MAX_AJUSTES=96

function valor(t,x){
  if(t.serie)return columna73(t.serie,x)
  const {op,m,h=0,k=1}=t
  if(op==='x')return x
  if(op==='piso')return Math.floor(x/m)
  if(op==='digitos'){
    let z=Math.abs(x+h),s=0
    while(z){s+=z%m;z=Math.floor(z/m)}
    return s
  }
  if(t.a){
    const a=valor(t.a,x)+h,b=valor(t.b,x)
    const v=op==='xor'?a^b:op==='y'?a&b:op==='o'?a|b:
      op==='producto'?a*b:op==='suma'?a+b:Math.abs(a-b)
    return m?modulo(v,m):v
  }
  const r=modulo(k*x+h,m)
  return op==='fase'?r:op==='distancia'?Math.min(r,m-r):Math.min(r,m-1-r)
}
function nombre(t){
  if(t.serie)return formaSerie73(t.serie)
  const {op,m,h=0,k=1}=t
  const mas=h>0?'+'+h:h||''
  if(op==='x')return 'x'
  if(op==='piso')return '⌊x/'+m+'⌋'
  if(op==='digitos')return 'sumaDígitos'+m+'(|x'+mas+'|)'
  if(t.a){
    const a=mas?'('+nombre(t.a)+mas+')':nombre(t.a)
    const b=nombre(t.b)
    const signo={producto:'·',suma:'+',xor:' XOR ',y:' AND ',o:' OR '}
    const v=op==='distancia'?'|'+a+'−'+b+'|':'('+a+signo[op]+b+')'
    return m?'('+v+' mod '+m+')':v
  }
  const r='(('+ (k===1?'':k+'·')+'x'+mas+') mod '+m+')'
  return op==='fase'?r:'min('+r+','+(op==='distancia'?m:m-1)+'−'+r+')'
}
export function evaluarAbstraccion73({abstraccion},x){
  const {columnas,pesos}=abstraccion
  let suma=BigInt(pesos[0])+BigInt(x)*BigInt(pesos[1])
  for(let i=0;i<columnas.length;i++)suma+=BigInt(pesos[i+2])*BigInt(valor(columnas[i],x))
  const d=BigInt(pesos.at(-1))
  if(suma%d)return null
  const y=Number(suma/d)
  return Number.isSafeInteger(y)&&Math.abs(y)<=1e12?y:null
}

// Si f(x+p)−f(x) es constante, muestras separadas por múltiplos de p
// deben compartir pendiente. Descartar con una desigualdad, sin rellenar
// fases desconocidas. El filtro sólo orienta la generación de columnas.
function periodos(interior){
  const posibles=[]
  const limite=Math.min(MAX_PERIODO,interior.at(-1)[0]-interior[0][0])
  for(let p=2;p<=limite;p++){
    const anclas=[],repetidas=new Set()
    let pendiente=null
    for(const par of interior){
      const [x,y]=par,r=modulo(x,p)
      if(!anclas[r]){anclas[r]=par;continue}
      const [u,v]=anclas[r],salto=(y-v)/(x-u)
      if(pendiente===null)pendiente=salto
      if(pendiente!==salto){pendiente=null;break}
      repetidas.add(r)
    }
    if(pendiente!==null&&repetidas.size>=3)posibles.push(p)
  }
  return posibles
}

function* columnas(interior){
  const radio=Math.min(MAX_RADIO,Math.floor(interior.length/2))
  const X={op:'x',coste:0}
  for(let m=2;m<=radio;m++){
    const q={op:'piso',m,coste:1},r={op:'fase',m,coste:1,periodo:m}
    for(let h=0;h<m;h++)yield {...r,h,coste:h?2:1}
    for(const op of ['xor','y','o','producto','distancia']){
      for(const [a,b] of [[X,q],[X,r],[q,r]])yield {op,a,b,coste:1+a.coste+b.coste}
    }
    for(let h=-radio;h<=radio;h++)yield {op:'digitos',m,h,coste:h?2:1}
  }
}

// Cuando hay evidencia de una deriva periódica, también se pueden examinar
// transformaciones de fase y operaciones internas que conserven el periodo.
function* periodicas(interior){
  for(const periodo of periodos(interior)){
    for(let q=2;q<periodo;q++){
      if(periodo%q)continue
      const m=periodo/q
      const u={op:'piso',m:q},v={op:'fase',m:q}
      for(const op of ['suma','producto'])for(const [a,b] of [[u,v],[v,u],[u,u]]){
        // Basta un representante de cada desplazamiento módulo m.
        if(op==='suma'&&a===v)continue
        for(let j=0;j<m;j++){
          const h=j<=m/2?j:j-m
          if(h===0&&a===v)continue
          yield {op,a,b,h,m,periodo,coste:h?5:4}
        }
      }
    }
    // Las orientaciones opuestas se obtienen cambiando el signo de salida
    // o desplazando el centro. Los multiplicadores no coprimos tienen un
    // periodo fundamental menor.
    for(let k=1;k<=periodo/2;k++){
      if(mcd(k,periodo)!==1)continue
      for(let h=0;h<periodo;h++)for(const op of ['fase','distancia','pliegue']){
        yield {op,m:periodo,k,h,periodo,coste:1+Number(h!==0)+Number(k!==1)+Number(op!=='fase')}
      }
    }
  }
}

function crear(cols,pesos,datos){
  const etiquetas=['','·x',...cols.map(t=>'·'+nombre(t))]
  const suma=etiquetas.map((s,i)=>pesos[i]?pesos[i]+s:'').filter(Boolean).join('+').replaceAll('+-','−')
  const formula=pesos.at(-1)===1n?suma:'('+suma+')/'+pesos.at(-1)
  const periodoAfin=cols.reduce((p,t)=>mcm(p,t.periodo),1)
  const fases=[...new Set(cols.map(t=>t.periodo).filter(Boolean))].map(m=>({
    m,presentes:[...new Set(datos.map(([x])=>modulo(x,m)))]
  }))
  return {tipo:'abstracción',abstraccion:{columnas:cols,pesos:pesos.map(String),fases},
    formula,parametros:Number(!!pesos[0])+Number(!!pesos[1])+cols.reduce((s,t)=>s+1+t.coste,0),
    controles:[datos[0],datos.at(-1)],...(periodoAfin?{periodoAfin}:{})}
}

// Ajuste exacto por eliminación. Tras eliminar 1 y x, dos columnas son
// complementarias sólo si al proyectarlas a su vez fuera de la dirección
// de y dan vectores proporcionales. La firma primitiva indexa esos pares.
export function buscarAbstracciones73(datos,verificar,divisor,aprendidas=null){
  if(datos.length<14||datos.length>256)return []
  const interior=datos.slice(1,-1)
  const n=Math.min(12,interior.length)
  const muestra=Array.from({length:n},(_,i)=>interior[Math.floor(i*(interior.length-1)/(n-1))])
  const xs=muestra.map(([x])=>x),x0=BigInt(xs[0])
  const dx=xs.map(x=>BigInt(x)-x0),h=dx[1]
  function proyectar(z){
    const inicio=z[0],salto=z[1]-inicio
    return {inicio,salto,p:z.map((v,i)=>h*(v-inicio)-dx[i]*salto)}
  }
  const y=proyectar(muestra.map(([,v])=>BigInt(v))),i=y.p.findIndex(v=>v!==0n)
  if(i<0)return []
  const indice=new Map(),lista=[]
  let mejor=interior.length-3,pares=0,ajustes=0,saturada=false,cuenta=0
  function ajustar(a,b,j){
    const cols=b?[a,b]:[a]
    const minimo=cols.reduce((s,u)=>s+1+u.t.coste,0)
    if(minimo>mejor)return
    const d=b?a.p[i]*b.p[j]-b.p[i]*a.p[j]:a.p[i]
    if(!d)return
    const u=b?[y.p[i]*b.p[j]-y.p[j]*b.p[i],y.p[j]*a.p[i]-y.p[i]*a.p[j]]:[y.p[i]]
    if(u.includes(0n))return
    if(++ajustes>MAX_AJUSTES){saturada=true;return}
    let inicio=y.inicio*d,salto=y.salto*d
    for(let l=0;l<cols.length;l++){
      inicio-=u[l]*cols[l].inicio
      salto-=u[l]*cols[l].salto
    }
    const p=[inicio*h-salto*x0,salto,...u.map(v=>v*h),d*h]
    const g=p.reduce(divisor,0n)*(d<0n?-1n:1n)
    const r=verificar(crear(cols.map(z=>z.t),p.map(v=>v/g),datos),datos,0)
    if(!r||r.parametros>mejor)return
    const coste=r.parametros
    if(coste<mejor){mejor=coste;lista.length=0}
    if(lista.length<=MAX_REGLAS&&!lista.some(z=>z.formula===r.formula))lista.push(r)
  }
  function probar(t,pareja){
    if(t.coste+1>mejor)return
    const z={t,...proyectar(xs.map(x=>BigInt(valor(t,x))))}
    const clave=[]
    let j=-1,g=0n
    for(let l=2;l<n;l++){
      const v=z.p[l]*y.p[i]-y.p[l]*z.p[i]
      if(v!==0n){
        if(!pareja||t.coste+3>mejor)return
        if(j<0)j=l
        g=divisor(g,v)
      }
      clave.push(v)
    }
    if(j<0){if(z.p[i])ajustar(z);return}
    if(clave[j-2]<0n)g=-g
    const firma=clave.map(v=>v/g).join(',')
    if(!indice.has(firma))indice.set(firma,[])
    const clase=indice.get(firma)
    for(const a of clase){
      if(++pares>MAX_PAREJAS){saturada=true;return}
      ajustar(a,z,j)
    }
    clase.push(z)
  }
  for(const t of columnas(interior)){
    if(saturada||++cuenta>MAX_COLUMNAS)return []
    probar(t,true)
  }
  if(aprendidas)for(const t of aprendidas){
    if(saturada||++cuenta>MAX_COLUMNAS)return []
    probar(t,true)
  }
  if(!aprendidas&&!lista.length)for(const t of periodicas(interior)){
    if(++cuenta>MAX_COLUMNAS)break
    if(saturada)return []
    probar(t,false)
  }
  return saturada||lista.length>MAX_REGLAS?[]:lista
}
