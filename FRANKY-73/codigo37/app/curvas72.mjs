// Regresión simbólica exacta. Sólo se usa el cuerpo finito para descartar
// columnas. Una coincidencia requiere reconstrucción y verificación entera.
const P=6700417, MAX_M=16, MAX_CLASE=16, MAX_AJUSTES=128
const resto=(z,m)=>(z%m+m)%m
function inverso(z){
  let a=P,b=resto(z,P),u=0,v=1
  while(b){
    const q=Math.floor(a/b)
    a-=q*b;u-=q*v
    const t=a;a=b;b=t
    const w=u;u=v;v=w
  }
  return u
}
function periodoComun(a,b){
  if(!a||!b)return 0
  let x=a,y=b
  while(y){const v=x%y;x=y;y=v}
  return a/x*b
}

// Árboles construidos internamente, de profundidad acotada. El cubo sólo
// aparece como columna aislada, las demás operaciones caben en 53 bits.
function calcular(t,x){
  switch(t.op){
    case 'x':return x
    case 'abs':return Math.abs(x+t.k)
    case 'piso':return Math.floor(calcular(t.a,x)/t.m)
    case 'mod':return resto(calcular(t.a,x),t.m)
    case 'centro':return 2*calcular(t.a,x)-t.a.m+1
    case 'cuadrado':return calcular(t.a,x)**2
    case 'producto':return calcular(t.a,x)*calcular(t.b,x)
    case 'suma':return t.k*x+t.l*calcular(t.a,x)
  }
}
function exacto(t,x){
  return t.op==='cubo'?BigInt(x)**3n:BigInt(calcular(t,x))
}
function nombre(t){
  switch(t.op){
    case 'x':return 'x'
    case 'cubo':return 'x³'
    case 'abs':return t.k?'|x'+(t.k>0?'+':'')+t.k+'|':'|x|'
    case 'piso':return '⌊'+nombre(t.a)+'/'+t.m+'⌋'
    case 'mod':return '('+nombre(t.a)+' mod '+t.m+')'
    case 'centro':return '(2·'+nombre(t.a)+'−'+(t.a.m-1)+')'
    case 'cuadrado':return nombre(t.a)+'²'
    case 'producto':return nombre(t.a)+'·'+nombre(t.b)
    case 'suma':return '('+t.k+'·x'+(t.l>0?'+':'')+t.l+'·'+nombre(t.a)+')'
  }
}

export function evaluarCurva72(r,x){
  const {terminos,pesos}=r.curva
  const d=BigInt(pesos.at(-1))
  let y=BigInt(pesos[0])+BigInt(pesos[1])*BigInt(x)
  for(let i=0;i<terminos.length;i++)y+=BigInt(pesos[i+2])*exacto(terminos[i],x)
  if(y%d)return null
  const v=Number(y/d)
  return Math.abs(v)<=1e12?v:null
}
function fases(t,datos){
  if(!t)return []
  const propias=t.m?[{a:t.a,m:t.m,presentes:[...new Set(datos.map(([x])=>resto(calcular(t.a,x),t.m)))]}]:[]
  return [...propias,...fases(t.a,datos),...fases(t.b,datos)]
}
export function faseCurva72(r,x){
  return r.curva.fases.some(t=>!t.presentes.includes(resto(calcular(t.a,x),t.m)))
}

// Resolver con dos anclas y uno o dos pivotes interiores de rango completo.
// El determinante se toma con BigInt aunque la huella que lo sugirió
// usara valores pequeños. El cociente final queda reducido y con d>0.
function ajustar(datos,muestra,terminos,j,mcd,verificar){
  const [x,z]=muestra.map(([u])=>BigInt(u)),h=z-x
  function columna(f){
    const valores=muestra.map(f)
    const inicio=valores[0],salto=valores[1]-inicio
    const p=i=>(valores[i]-inicio)*h-(BigInt(muestra[i][0])-x)*salto
    return {inicio,salto,u:p(2),v:p(j)}
  }
  const y=columna(([,v])=>BigInt(v))
  const cols=terminos.map(t=>columna(([u])=>exacto(t,u)))
  const [a,b]=cols
  const d=b?a.u*b.v-a.v*b.u:a.u
  const pesos=b?[y.u*b.v-y.v*b.u,a.u*y.v-a.v*y.u]:[y.u]
  if(!d||pesos.includes(0n))return null
  let k=y.salto*d,c=y.inicio*d
  for(let i=0;i<pesos.length;i++){
    k-=pesos[i]*cols[i].salto
    c-=pesos[i]*cols[i].inicio
  }
  const p=[c*h-k*x,k,...pesos.map(t=>t*h),d*h]
  const g=p.reduce(mcd,0n)*(d<0n?-1n:1n)
  const reducidos=p.map(t=>t/g)
  const variables=['','·x',...terminos.map(t=>'·'+nombre(t))]
  const suma=variables.map((v,i)=>reducidos[i]?reducidos[i]+v:'').filter(Boolean).join('+').replaceAll('+-','−')
  const formula=reducidos.at(-1)===1n?suma:'('+suma+')/'+reducidos.at(-1)
  const curva={terminos,pesos:reducidos.map(String),fases:terminos.flatMap(t=>fases(t,datos))}
  const periodoAfin=terminos.reduce((p,t)=>periodoComun(p,t.periodo),1)
  const parametros=2+terminos.reduce((p,t)=>p+1+t.coste,0)
  return verificar({tipo:'curva',curva,formula,parametros,controles:[datos[0],datos.at(-1)],
    ...(periodoAfin?{periodoAfin}:{})},datos,0)
}

const X={op:'x',coste:0}
const cuadrado=a=>({op:'cuadrado',a,coste:a.coste+1,periodo:a.periodo})
const producto=(a,b)=>({op:'producto',a,b,coste:a.coste+b.coste+1,
  periodo:periodoComun(a.periodo,b.periodo)})
const modulo=(a,m,periodo)=>({op:'mod',a,m,periodo,coste:a.coste+1})
const centro=a=>({op:'centro',a,coste:a.coste+1,periodo:a.periodo})
const piso=(a,m)=>({op:'piso',a,m,coste:a.coste+1})

// Operaciones de coste bajo. El primer nivel se indexa para poder sumarle
// una segunda columna arbitraria. Las expansiones caras se prueban solas.
function explorar(limite,probar,cantidad,xs,filtro){
  const bases=[X,cuadrado(X)],ondas=[]
  probar(bases[1])
  probar({op:'cubo',coste:1})
  for(let m=2;m<=limite;m++){
    const r=modulo(X,m,m)
    ondas.push(r,centro(r))
  }
  // Para descartar un producto basta una ecuación de cuatro puntos.
  // Cada onda se reutiliza en muchos productos, se pondera una sola vez.
  const pesos=ondas.map(t=>filtro.map((w,i)=>w*calcular(t,xs[i])))
  function cruzar(a){
    const u=calcular(a,xs[0]),v=calcular(a,xs[1]),s=calcular(a,xs[2]),t=calcular(a,xs[3])
    for(let i=0;i<ondas.length;i++){
      const p=pesos[i]
      if((u*p[0]+v*p[1]+s*p[2]+t*p[3])%P===0)probar(producto(a,ondas[i]),false)
    }
  }
  for(let k=-MAX_M;k<=MAX_M;k++)bases.push({op:'abs',k,coste:k?2:1})
  for(const a of bases){
    if(a.op==='abs')probar(a)
    for(const onda of ondas)probar(producto(a,onda))
    for(let m=2;m<=limite;m++){
      const r=modulo(a,m,a.op==='abs'?0:m),q=piso(a,m)
      probar(r);probar(q)
      probar(cuadrado(r));probar(cuadrado(centro(r)))
      if(cantidad<11||cantidad<12&&a!==X)continue
      if(a===X)cruzar(r)
      for(let n=2;n<=limite;n++){
        const u=modulo(q,n,a.op==='abs'?0:m*n)
        probar(u)
        if(a!==X)continue
        for(const v of [u,centro(u),cuadrado(u),cuadrado(centro(u))])cruzar(v)
      }
    }
  }
  if(cantidad<11)return
  // Mezclas enteras antes del pliegue periódico. Sólo los coeficientes
  // distintos módulo m producen una columna nueva.
  const simples=[cuadrado(X),{op:'abs',k:0,coste:1}]
  for(let d=2;d<=limite;d++)simples.push(piso(X,d))
  for(const a of simples)for(let m=2;m<=limite;m++){
    const tope=Math.min(4,Math.floor(m/2))
    for(let k=-tope;k<=tope;k++)for(let l=-tope;l<=tope;l++){
      if(!k||!l||2*k===-m||2*l===-m)continue
      const s={op:'suma',a,k,l,coste:a.coste+2}
      const r=modulo(s,m,a.op==='abs'?0:(a.m||1)*m)
      probar(r,false)
      if(Math.abs(k)+Math.abs(l)+Number(!!a.m)<=4)cruzar(r)
    }
  }
}

export function buscarCurvas72(datos,verificar,mcd){
  if(datos.length<10||datos.length>256)return []
  // Los extremos quedan fuera de todas las huellas y ajustes. Se espacian
  // hasta doce puntos interiores para cubrir regiones de signos distintos.
  const interior=datos.slice(1,-1),n=Math.min(interior.length,12)
  const muestra=Array.from({length:n},(_,i)=>interior[Math.round(i*(interior.length-1)/(n-1))])
  const x=muestra[0][0],h=muestra[1][0]-x
  const y=muestra[0][1],delta=(muestra[1][1]-y)%P
  const objetivo=([u,v])=>(((v-y)%P)*h-delta*(u-x))%P
  const pivote=interior.find(par=>objetivo(par))
  if(!pivote)return []
  if(!objetivo(muestra[2])){
    const k=muestra.indexOf(pivote)
    if(k>=0)muestra[k]=muestra[2]
    muestra[2]=pivote
  }
  const xs=muestra.map(([u])=>u),dy=muestra.map(objetivo)
  const indice=new Map(),lista=[]
  let intentos=0,comparaciones=0,saturada=false,mejor=datos.length-2
  function aceptar(terminos,j){
    const coste=terminos.reduce((n,t)=>n+t.coste+1,2)
    if(coste>mejor)return
    if(++intentos>MAX_AJUSTES){saturada=true;return}
    const r=ajustar(datos,muestra,terminos,j,mcd,verificar)
    if(!r)return
    if(coste<mejor){mejor=coste;lista.length=0}
    if(lista.length<=MAX_CLASE)lista.push(r)
  }
  const p=new Float64Array(n)
  function probar(t,indexar=true){
    if(saturada||t.coste+3>mejor)return
    const cubo=t.op==='cubo'
    const inicio=cubo?Number(exacto(t,xs[0])%BigInt(P)):calcular(t,xs[0])
    const segundo=cubo?Number(exacto(t,xs[1])%BigInt(P)):calcular(t,xs[1])
    const salto=(segundo-inicio)%P
    let j=0
    for(let i=2;i<n;i++){
      const z=cubo?Number(exacto(t,xs[i])%BigInt(P)):calcular(t,xs[i])
      const r=(((z-inicio)%P)*h-salto*(xs[i]-x))%P
      if(i===2){p[2]=r;continue}
      p[i]=(r*dy[2]-p[2]*dy[i])%P
      if(!p[i]||j)continue
      if(!indexar||t.coste+5>mejor)return
      j=i
    }
    if(!j){
      if(p[2])aceptar([t],2)
      return
    }
    // Dos columnas complementarias son proporcionales tras quitar
    // (1,x,y). La coordenada de y distingue las parejas independientes.
    const inv=inverso(p[j]),altura=resto(p[2]*inv,P)
    let clave=j
    for(let i=j+1;i<n;i++)clave=Math.imul(clave,16777619)^resto(p[i]*inv,P)
    let grupo=indice.get(clave)
    if(!grupo){
      grupo={altura,mixto:false,columnas:[]}
      indice.set(clave,grupo)
    }
    if(altura!==grupo.altura)grupo.mixto=true
    // Una clase grande de columnas colineales no genera parejas. Ante
    // demasiados cruces o alias se descarta la búsqueda completa.
    if(grupo.mixto)for(const otra of grupo.columnas){
      if(++comparaciones>16384){saturada=true;return}
      if(otra.altura!==altura)aceptar([otra.t,t],j)
    }
    grupo.columnas.push({altura,t})
  }
  // Coeficientes de la primera ecuación tras eliminar 1, x e y.
  const a=xs[2]-x,b=xs[3]-x
  const filtro=[(b-h)*dy[2]-(a-h)*dy[3],a*dy[3]-b*dy[2],-h*dy[3],h*dy[2]].map(v=>v%P)
  explorar(Math.min(MAX_M,interior.at(-1)[0]-x),probar,datos.length,xs,filtro)
  return saturada||lista.length>MAX_CLASE?[]:lista
}
