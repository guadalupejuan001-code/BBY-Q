// Regresión simbólica dispersa sobre una tendencia afín. Las columnas se
// calculan a partir de x. El buscador desconoce la procedencia de los pares.
const banco=[
  {op:'cuadrado',nombre:'x²'},
  {op:'cubo',nombre:'x³'},
  {op:'cuarta',nombre:'x⁴'},
  {op:'magnitud',nombre:'|x|'},
  {op:'orientado',nombre:'x·|x|'},
  {op:'raiz',nombre:'⌊√|x|⌋'},
  ...[2,3,10].map(base=>({op:'digitos',base,nombre:'sumaDígitos'+base+'(|x|)'}))
]
for(let m=2;m<=16;m++){
  const nombre='(x mod '+m+')'
  banco.push({op:'fase',m,nombre},{op:'interaccion',m,nombre:'x·'+nombre})
  if(m>=3)banco.push({op:'faseCuadrada',m,nombre:nombre+'²'})
  if(m>=4)banco.push({op:'distancia',m,nombre:'distancia(x, '+m+'ℤ)'})
}

const fase=(x,m)=>(x%m+m)%m
function evaluar(t,x){
  switch(t.op){
    case 'cuadrado':return BigInt(x*x)
    case 'cubo':return BigInt(x)**3n
    case 'cuarta':return BigInt(x)**4n
    case 'magnitud':return BigInt(Math.abs(x))
    case 'orientado':return BigInt(x*Math.abs(x))
    case 'raiz':return BigInt(Math.floor(Math.sqrt(Math.abs(x))))
    case 'digitos':{
      let suma=0,n=Math.abs(x)
      while(n){suma+=n%t.base;n=Math.floor(n/t.base)}
      return BigInt(suma)
    }
    case 'fase':return BigInt(fase(x,t.m))
    case 'interaccion':return BigInt(x*fase(x,t.m))
    case 'faseCuadrada':return BigInt(fase(x,t.m)**2)
    case 'distancia':{
      const v=fase(x,t.m)
      return BigInt(Math.min(v,t.m-v))
    }
  }
}

export function evaluarEstructura72(r,x){
  const [c,b,...pesos]=r.coeficientes.map(BigInt),den=pesos.pop()
  let valor=c+b*BigInt(x)
  for(let i=0;i<pesos.length;i++)valor+=pesos[i]*evaluar(r.terminos[i],x)
  return valor%den?null:Number(valor/den)
}

function formula(coeficientes,terminos){
  const nombres=['','x',...terminos.map(t=>t.nombre)]
  const partes=[]
  for(let i=nombres.length-1;i>=0;i--){
    const k=coeficientes[i]
    if(k===0n)continue
    const signo=k<0n?'−':partes.length?'+':'',v=k<0n?-k:k
    partes.push(signo+(i===0?String(v):v===1n?'':v+'·')+nombres[i])
  }
  const suma=partes.join(''),den=coeficientes.at(-1)
  return den===1n?suma:'('+suma+')/'+den
}

// Eliminar de cada columna la recta que pasa por los dos primeros
// puntos interiores. La diferencia resultante tiene la misma escala
// entera en todas las columnas. No se utiliza ninguna salida extrema.
export function buscarEstructuras72(datos,verificar,mcd){
  if(datos.length<6)return []
  const interior=datos.slice(1,-1)
  const xs=interior.map(([x])=>x)
  const saltos=xs.map(x=>BigInt(x-xs[0])),h=saltos[1]
  function proyectar(z){
    return z.map((v,i)=>(v-z[0])*h-(z[1]-z[0])*saltos[i])
  }
  const y=interior.map(([,v])=>BigInt(v)),objetivo=proyectar(y)
  if(objetivo.every(v=>!v))return []
  const columnas=[]
  for(const t of banco){
    if(t.m&&t.m>xs.at(-1)-xs[0])continue
    const z=xs.map(x=>evaluar(t,x)),p=proyectar(z)
    const pivote=p.findIndex(v=>v!==0n)
    if(pivote>=0)columnas.push({t,z,p,pivote})
  }

  const lista=[]
  // Una solución identificable requiere rango completo. Si una columna
  // basta se omite la búsqueda de pares, mucho menos parsimoniosa.
  function probar(a,b){
    const i=a.pivote
    let den=a.p[i],u=objetivo[i],v=0n
    if(b){
      let j=2
      for(;j<xs.length;j++){
        den=a.p[i]*b.p[j]-a.p[j]*b.p[i]
        if(den)break
      }
      if(!den)return
      u=objetivo[i]*b.p[j]-objetivo[j]*b.p[i]
      v=a.p[i]*objetivo[j]-a.p[j]*objetivo[i]
      if(!v)return
    }
    if(!u)return
    for(let k=2;k<xs.length;k++)
      if(a.p[k]*u+(b?b.p[k]*v:0n)!==objetivo[k]*den)return
    const cols=b?[a,b]:[a],pesos=b?[u,v]:[u]
    let pendiente=(y[1]-y[0])*den
    for(let k=0;k<cols.length;k++){
      const z=cols[k].z
      pendiente-=pesos[k]*(z[1]-z[0])
      pesos[k]*=h
    }
    den*=h
    let inicio=y[0]*den-pendiente*BigInt(xs[0])
    for(let k=0;k<cols.length;k++)inicio-=pesos[k]*cols[k].z[0]
    const enteros=[inicio,pendiente,...pesos,den]
    const g=enteros.reduce(mcd,0n)*(den<0n?-1n:1n)
    const reducidos=enteros.map(v=>v/g)
    const terminos=cols.map(({t})=>t.m?
      {...t,presentes:[...new Set(datos.map(([x])=>fase(x,t.m)))]}:{...t})
    const r=verificar({tipo:'combinación',terminos,coeficientes:reducidos.map(String),
      formula:formula(reducidos,terminos),parametros:2+2*cols.length,
      controles:[datos[0],datos.at(-1)]},datos,0)
    // Con cuatro filas interiores sólo orientar la próxima medición.
    if(r)lista.push(datos.length<7?{...r,provisional:true}:r)
  }
  for(const a of columnas)probar(a)
  if(!lista.length&&datos.length>=8){
    for(let i=0;i<columnas.length;i++)for(let j=0;j<i;j++){
      probar(columnas[i],columnas[j])
      // No privilegiar las primeras fórmulas de una clase muy ambigua.
      if(lista.length>16)return []
    }
  }
  return lista.length<=16?lista:[]
}
