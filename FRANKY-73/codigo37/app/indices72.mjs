// Efectos por clase. La dirección de una celda se induce separadamente de
// su contenido. Las diferencias dentro de una celda eliminan ese contenido.
const MAX=16, MAX_RIVALES=12
const mod=(x,m)=>{const r=x%m;return r<0?r+m:r}
function mcd(a,b){
  while(b){const t=a%b;a=b;b=t}
  return Math.abs(a)
}
const combinar=(a,b)=>a/mcd(a,b)*b
const cociente=(x,q)=>q===1?x:Math.floor(x/q)

function direccion({q,p,b,k,m},x){
  const signo=b&&mod(cociente(x,b),2)?-1:1
  return mod(cociente(x,q)+k*signo*(p?mod(x,p):1),m)
}

export function evaluarIndice72(r,x){
  if(!Number.isSafeInteger(x)||Math.abs(x)>1e6)return null
  const z=x+(r.desfase||0)
  const c=direccion(r.indice,z)
  let v=r.tabla[c]
  if(r.pendiente){
    const {a,d,t}=r.pendiente
    const n=BigInt(v)+BigInt(a)*BigInt(cociente(z,t))
    if(n%BigInt(d))return null
    v=Number(n/BigInt(d))
  }
  if(r.capa)v+=r.capa[mod(z,r.capa.length)]
  return Number.isSafeInteger(v)&&Math.abs(v)<=1e12?v:null
}

function describir(r){
  const {q,p,b,k,m}=r.indice
  const x=r.desfase?'(x'+(r.desfase>0?'+':'')+r.desfase+')':'x'
  const piso=t=>t===1?x:'⌊'+x+'/'+t+'⌋'
  const fase=u=>'('+x+' mod '+u+')'
  let clave=piso(q)
  if(k)clave+=(k>0?'+':'')+k+(p?'·'+fase(p):'')+(b?'·(−1)^'+piso(b):'')
  let f='['+r.tabla.join(',')+'][('+clave+') mod '+m+']'
  // Avanzar q·m conserva la celda del cociente. Cada otra operación
  // periódica exige además un múltiplo de su período.
  let periodo=combinar(combinar(q*m,p||1),b?2*b:1)
  if(r.pendiente){
    const {a,d,t}=r.pendiente
    f+=(a>0?'+':'')+a+'·'+piso(t)
    if(d>1)f='('+f+')/'+d
    periodo=combinar(periodo,t)
  }
  if(r.capa){
    f+='+['+r.capa.join(',')+']['+fase(r.capa.length)+']'
    periodo=combinar(periodo,r.capa.length)
  }
  return {...r,formula:f,periodoAfin:periodo}
}

// Una permutación de las celdas puede representar la misma función.
// Con período afín común, una vuelta entera y su primer incremento
// bastan para reconocer la equivalencia. Ante fracciones no fusionar.
function equivalentes(a,b){
  const periodo=a.periodoAfin
  if(periodo!==b.periodoAfin||periodo>256)return false
  for(let i=0;i<=periodo;i++){
    const y=evaluarIndice72(a,i)
    if(y===null||y!==evaluarIndice72(b,i))return false
  }
  return true
}

// Los cocientes de diferencias sólo filtran. Reconstruir el numerador
// con enteros y verificar el ajuste completo, incluidos los controles.
function inclinar(tabla,anclas,t,dy,dz){
  const g=mcd(dy,dz)*(dz<0?-1:1),a=dy/g,d=dz/g
  return {tabla:tabla.map((y,c)=>String(BigInt(y)*BigInt(d)-BigInt(a)*BigInt(cociente(anclas[c],t)))),
    pendiente:{a,d,t}}
}

// U[fase(i)] − U[fase(j)] = y[i] − y[j]. Cada componente conserva
// diferencias respecto a su raíz. Un ciclo incoherente refuta el ajuste.
// Sólo se admite una componente, fijando U[0]=0 para eliminar la constante.
function superponer(p,fases,desde,hasta,dy,n,padre,delta){
  for(let i=0;i<p;i++){padre[i]=i;delta[i]=0}
  let componentes=p
  for(let h=0;h<n;h++){
    let i=fases[hasta[h]],j=fases[desde[h]],v=dy[h]
    while(i!==padre[i]){v-=delta[i];i=padre[i]}
    while(j!==padre[j]){v+=delta[j];j=padre[j]}
    if(i===j){if(v)return null}
    else{padre[i]=j;delta[i]=v;componentes--}
  }
  if(componentes!==1)return null
  const u=Array.from({length:p},(_,i)=>{
    let v=0
    while(i!==padre[i]){v+=delta[i];i=padre[i]}
    return v
  })
  return u.map(v=>v-u[0])
}

export function indices72(datos){
  if(datos.length<24||datos.length>256)return []
  const muestra=datos.slice(1,-1),n=muestra.length
  const xs=muestra.map(([x])=>x),ys=muestra.map(([,y])=>y)
  const controles=[datos[0],datos.at(-1)]
  const pisos=[null],fases=[null],signos=[null]
  const limite=Math.min(MAX,Math.floor(n/2)),topeCapa=Math.min(8,limite)
  for(let p=1;p<=MAX;p++){
    pisos.push(xs.map(x=>cociente(x,p)))
    fases.push(xs.map(x=>mod(x,p)))
    signos.push(pisos[p].map(x=>x%2?-1:1))
  }
  // Una diferencia no nula descarta toda segunda tabla que también
  // reuniría esas dos entradas en una misma celda.
  const compatibles=new Int32Array(n*n)
  for(let i=1;i<n;i++)for(let j=0;j<i;j++){
    const dx=xs[i]-xs[j]
    for(let p=2;p<=topeCapa;p++)if(dx%p)compatibles[i*n+j]|=1<<p
  }
  const primera=new Int16Array(MAX),desde=new Int16Array(n),hasta=new Int16Array(n)
  const dy=new Float64Array(n),bruto=new Int32Array(n),lista=[]
  const padre=new Int16Array(topeCapa),delta=new Float64Array(topeCapa)
  let mejor=n-2,intentos=0
  function probar(q,p,b,k,m,coste){
    primera.fill(-1,0,m)
    const maxCapa=Math.min(topeCapa,Math.floor(n/2)-m+1,mejor-coste)
    let clases=0,repetidas=0,s=0,signo=0,pivote=-1,capas=maxCapa<2?0:(1<<(maxCapa+1))-4
    for(let i=0;i<n;i++){
      const c=mod(bruto[i],m),j=primera[c]
      if(j<0){primera[c]=i;clases++;continue}
      if(bruto[i]!==bruto[j])repetidas|=1<<c
      desde[s]=j;hasta[s]=i;dy[s]=ys[i]-ys[j]
      if(dy[s]){
        if(pivote<0){pivote=s;signo=Math.sign(dy[s])}
        else if(dy[s]*signo<0)signo=0
        capas&=compatibles[i*n+j]
        if(!signo&&!capas)return
      }
      s++
    }
    // No extrapolar celdas ausentes ni declarar periodicidad basándose
    // solamente en repeticiones de una misma dirección sin reducir.
    if(clases!==m||!(repetidas&(repetidas-1)))return
    function aceptar(parametros,t,capa){
      if(parametros>mejor||++intentos>128)return
      const anclas=[],tabla=[]
      for(let c=0;c<m;c++){
        const i=primera[c]
        anclas.push(xs[i])
        tabla.push(ys[i]-(capa?capa[fases[capa.length][i]]:0))
      }
      const ajuste=t?inclinar(tabla,anclas,t,dy[pivote],pisos[t][hasta[pivote]]-pisos[t][desde[pivote]]):
        capa?{tabla,capa}:{tabla}
      const r={tipo:'indice',indice:{q,p,b,k,m},...ajuste,parametros,controles}
      if(!datos.every(([x,y])=>evaluarIndice72(r,x)===y))return
      if(parametros<mejor){mejor=parametros;lista.length=0}
      const completa=describir(r)
      if(lista.length<=MAX_RIVALES&&!lista.some(t=>equivalentes(completa,t)))lista.push(completa)
    }
    if(pivote<0){aceptar(coste);return}
    if(signo)for(let t=1;t<=MAX;t++){
      const parametros=coste+1+Number(t>1&&t!==q)
      if(parametros>mejor)continue
      const z=pisos[t],dz=z[hasta[pivote]]-z[desde[pivote]]
      if(!dz)continue
      const a=dy[pivote]/dz
      let h=0
      for(;h<s;h++){
        const salto=z[hasta[h]]-z[desde[h]]
        if(salto?dy[h]/salto!==a:dy[h]!==0)break
      }
      if(h===s)aceptar(parametros,t)
    }
    // La segunda tabla tiene p−1 grados libres y un período.
    for(let l=2;l<=maxCapa;l++)if(capas&(1<<l)){
      const capa=superponer(l,fases[l],desde,hasta,dy,s,padre,delta)
      if(capa)aceptar(coste+l,0,capa)
    }
  }
  // Dirección = base + desplazamiento. A lo sumo dos operaciones
  // internas entre cociente, resto y cambio de signo por bloques.
  for(let q=1;q<=MAX;q++)for(let p=0;p<=MAX;p++){
    if(p===1)continue
    for(let b=0;b<=(q>1&&p?0:MAX);b++){
      const extra=1+Number(q>1)+Number(p>0)+Number(b>0)+Number(p+b>0)
      const radio=b?2:p?Math.floor(limite/2):0
      for(let k=-radio;k<=radio;k++){
        if((p||b)&&!k)continue
        for(let i=0;i<n;i++)bruto[i]=pisos[q][i]+k*(p?fases[p][i]:1)*(b?signos[b][i]:1)
        for(let m=Math.max(2,2*Math.abs(k)+Number(k<0));m<=limite&&m+extra<=mejor;m++){
          probar(q,p,b,k,m,m+extra)
          if(intentos>128)return []
        }
      }
    }
  }
  return lista.length<=MAX_RIVALES?lista:[]
}

// Una tabla por bloques puede no completar siquiera una vuelta en origen.
// Aprender conjuntamente el período y la pendiente si las dos muestras
// se superponen en varias celdas, tras un cambio de entrada entero.
export function unirIndices72(origen,destino){
  const n=destino.length
  if(origen.length<24||origen.length>256||n<8||n>256)return []
  const controles=[destino[Math.floor(n/3)],destino[Math.floor(2*n/3)]]
  const lista=[]
  let mejor=Infinity
  for(let q=2;q<=MAX;q++){
    const bloques=new Map(),repetidos=new Set()
    for(const [x,y] of origen){
      const z=cociente(x,q)
      if(bloques.has(z)){
        if(bloques.get(z)!==y){bloques.clear();break}
        repetidos.add(z)
      }
      bloques.set(z,y)
    }
    if(bloques.size<6||repetidos.size<4||new Set(bloques.values()).size<4)continue
    const fuente=[...bloques]
    for(let h=-32;h<=32;h++){
      const reservados=controles.map(([x])=>cociente(x+h,q))
      if(reservados[0]===reservados[1]||reservados.some(z=>bloques.has(z)))continue
      const ajuste=new Map()
      for(const [x,y] of destino){
        const z=cociente(x+h,q)
        if(!reservados.includes(z)&&!bloques.has(z))ajuste.set(z,y)
      }
      if(ajuste.size<4)continue
      const pares=[...fuente,...ajuste]
      for(let m=3;m<=MAX&&m<=pares.length-3;m++){
        const anclas=[],tabla=[],comunes=new Set()
        let dy,dz
        for(const [z,y] of pares){
          const c=mod(z,m)
          if(anclas[c]===undefined){
            anclas[c]=z*q;tabla[c]=y
          }else if(!bloques.has(z)&&bloques.has(anclas[c]/q)){
            comunes.add(c)
            dy=y-tabla[c];dz=z-anclas[c]/q
          }
        }
        if(comunes.size<3||!dy||Object.keys(tabla).length!==m)continue
        const nuevas=anclas.filter(x=>!bloques.has(x/q)).length
        // Cargar a destino el período, el desfase, la pendiente y cada
        // nueva celda. Deben sobrar dos filas y pasar ambos controles.
        const parametros=3+nuevas,costeConjunto=m+4
        if(parametros>n-2||costeConjunto>mejor)continue
        const r={tipo:'indice',indice:{q,p:0,b:0,k:0,m},...inclinar(tabla,anclas,q,dy,dz),
          parametros,costeConjunto,controles}
        if(!origen.every(([x,y])=>evaluarIndice72(r,x)===y))continue
        r.desfase=h
        if(!destino.every(([x,y])=>evaluarIndice72(r,x)===y))continue
        if(costeConjunto<mejor){lista.length=0;mejor=costeConjunto}
        if(lista.length<=MAX_RIVALES)lista.push(describir(r))
      }
    }
  }
  return lista.length<=MAX_RIVALES?lista.sort((a,b)=>a.parametros-b.parametros):[]
}
