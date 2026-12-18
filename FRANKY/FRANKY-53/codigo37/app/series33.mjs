// Descubrimiento de relaciones en tablas cerradas. El selector solo acepta filas numéricas.
// No importa el generador, los nombres de las columnas, un identificador, la semilla ni un objetivo.
export const metodos33=['diferencial','propiedades','metamorfico','estado','pares','precision','vuelta','modelo'];
export const nombres33=['Comparación diferencial','Pruebas por propiedades','Relación metamórfica','Secuencias con estado','Combinaciones por pares','Precisión numérica','Ida y vuelta','Modelo deducido'];
const rango=n=>Array.from({length:n},(_,i)=>i);
const unicos=a=>new Set(a).size;
const letras=a=>a.map(i=>String.fromCharCode(65+i));
const valido=s=>typeof s==='string'&&/^(?:0|-?[1-9]\d{0,20})$/.test(s);
function preparar(r){
 if(!Array.isArray(r)||!r.length||r.length>128||!Array.isArray(r[0])||r[0].length>8||!r[0].length)throw Error('Tabla fuera del intervalo.');
 const d=r[0].length;
 if(!r.every(a=>Array.isArray(a)&&a.length===d&&[...a].every(valido)))throw Error('Se esperaban enteros decimales en columnas regulares.');
 const columnas=rango(d).map(i=>r.map(f=>f[i]));
 const x=columnas.map(c=>c.map(Number));
 return {r,d,n:r.length,columnas,x,indices:rango(d),normales:rango(d).filter(i=>x[i].every(t=>Math.abs(t)<=100000000000))};
}
function mcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a||1}
function redondeo(a,b,c,f){
 // a y b son dos lecturas publicadas con error de redondeo hasta media unidad.
 if(a<=0||b<0)return false;
 const p=(b-a)*f-a*c;
 return Math.abs(p)<=f+(Math.abs(c)+a)/2+.25;
}
function agrupar(a,b){
 const por=new Map();
 for(let k=0;k<a.length;k++){if(!por.has(a[k]))por.set(a[k],[]);por.get(a[k]).push(b[k])}
 return [...por.entries()]
}
// Diferencias divididas en forma de Newton. Solo se acepta una predicción exacta en enteros.
function estimar(x,p){
 let t=BigInt(p.at(-1));
 for(let i=p.length-3;i>=0;i-=2)t=t*(x-BigInt(p[i]))+BigInt(p[i+1]);
 return t
}
function ajustar(X,Y){
 if(X.length<12||unicos(X)<10||unicos(Y)<6)return null;
 const xs=[],ds=[],usados=new Set();
 for(let i=0;i<X.length&&xs.length<5;i++){
  if(usados.has(X[i]))continue;
  usados.add(X[i]);xs.push(BigInt(X[i]));ds.push(BigInt(Y[i]))
 }
 const p=[];
 for(let k=0;k<5;k++){
  if(k>=2&&ds[0]){
   const propuesto=p.concat(String(ds[0]));
   if(X.every((s,i)=>estimar(BigInt(s),propuesto)===BigInt(Y[i])))return propuesto
  }
  p.push(String(xs[k]),String(ds[0]));
  for(let i=0;i<4-k;i++){
   const n=ds[i+1]-ds[i],d=xs[i+k+1]-xs[i];
   if(n%d!==0n)return null;
   ds[i]=n/d
  }
 }
 return null
}
function mostrarModelo(a,b,p){
 let t=String(p.at(-1));
 for(let i=p.length-3;i>=0;i-=2)t=p[i+1]+' + ('+a+' − '+p[i]+') × ('+t+')';
 return b+' = '+t
}

function descubrir(tab){
 const {columnas:t,x,n,normales:ns,indices}=tab;
 const g=metodos33.map(()=>({s:0,c:[],p:[]}));
 const proponer=(i,c,v,p=[])=>{const s=v/n;if(s>g[i].s)g[i]={s,c,p}};
 const cuenta=(compara)=>{let v=0;for(let k=0;k<n;k++)v+=+compara(k);return v};
 const variados=indices.filter(i=>unicos(t[i])>1);
 const vars=ns.filter(i=>unicos(t[i])>1);
 for(const a of variados){
  // El riesgo de conversión se observa en las magnitudes. Se verifica después con enteros exactos.
  proponer(6,[a],cuenta(i=>!Number.isSafeInteger(x[a][i])));
  for(const b of variados)if(a<b)proponer(0,[a,b],cuenta(i=>t[a][i]===t[b][i]));
 }
 for(const a of vars){
  const u=unicos(t[a]);
  if(u>=2&&u<=n/2)for(const b of vars)if(a!==b){
   const niveles=[...new Set(t[b])].sort();
   if(niveles.length<2||niveles.length>6||u* niveles.length!==n)continue;
   const grupos=agrupar(t[a],t[b]);
   const completos=grupos.filter(([,g])=>unicos(g)===niveles.length&&g.length===niveles.length);
   proponer(4,[a,b],completos.length*niveles.length,niveles)
  }
  for(const b of vars)if(a!==b){
   const A=x[a],B=x[b];
   const pol=ajustar(t[a],t[b]);if(pol)proponer(7,[a,b],n,pol);
   if(a<b){
    const i=A.findIndex((v,k)=>v!==0&&B[k]!==0&&v!==B[k]);
    if(i>=0){
     const d=mcd(A[i],B[i]),m=B[i]/d,h=A[i]/d;
     if(Math.abs(m)<=10000&&Math.abs(h)<=10000&&m!==h)
      proponer(2,[a,b],cuenta(k=>A[k]*m===B[k]*h),[m,h])
    }
   }
   const estado=(c,signo)=>{const C=c===null?null:x[c];let ok=0;
    for(let i=1;i<n;i++)if(A[i]-A[i-1]===B[i]+(C?signo*C[i]:0))ok++;
    proponer(3,C?[a,b,c]:[a,b],ok*n/(n-1),[signo])
   };
   estado(null,0);
   for(const c of vars)if(c!==a&&c!==b){
    estado(c,-1);if(c>b)estado(c,1);
    const C=x[c];
    if(A[0]>0&&B[0]>=0)for(const f of [10000,1000,100]){
     if([0,1,2].every(i=>redondeo(A[i],B[i],C[i],f)))
      proponer(5,[a,b,c],cuenta(i=>redondeo(A[i],B[i],C[i],f)),[f])
    }
   }
  }
 }
 // Descubre un total a partir de dos o más sumandos. El total puede ser constante.
 for(const a of ns){
  const resto=vars.filter(i=>i!==a);
  for(let bits=1;bits<(1<<resto.length);bits++){
   if((bits&(bits-1))===0)continue;
   const cs=resto.filter((_,i)=>bits&(1<<i)),A=x[a];
   const coincide=i=>{let total=0;for(const c of cs)total+=x[c][i];return total===A[i]};
   if(!coincide(0)&&!coincide(1))continue;
   proponer(1,[a,...cs],cuenta(coincide))
  }
 }
 return g
}
export function analizar33(filas){
 const t=preparar(filas);
 if(t.n<4)return {d:t.d,n:t.n,reglas:[],senales:metodos33.map(()=>0)};
 const reglas=descubrir(t);
 return {d:t.d,n:t.n,reglas,senales:reglas.map(r=>r.s)}
}
export function pronostico33(politica,muestra){
 const v=[1,...muestra.senales.map(x=>x**(politica.potencia??4))];
 return politica.pesos.map(w=>w.reduce((s,a,i)=>s+a*v[i],0))
}
export function decidir33(politica,filas){
 const muestra=analizar33(filas),valores=pronostico33(politica,muestra);
 const elegidas=muestra.reglas.flatMap((r,i)=>r.s>0&&valores[i]>=politica.umbral?[{...r,i,metodo:metodos33[i],valor:+valores[i].toFixed(6)}]:[]).sort((a,b)=>b.valor-a.valor||a.i-b.i);
 return {d:muestra.d,n:muestra.n,elegidas,apoyo:muestra.senales.map(t=>+t.toFixed(5))}
}
export function explicar33(regla){
 const {i,c,p}=regla,[a,b,z,...otras]=letras(c);
 if(i===7)return mostrarModelo(a,b,p);
 return [a+' = '+b,a+' = '+[b,z,...otras].join(' + '),a+' × '+p[0]+' = '+b+' × '+p[1],
  'Δ'+a+' = '+b+(z?(p[0]===1?' + ':' − ')+z:''),'Cada '+a+' se observa una vez por valor de '+b,
  z+' ≈ ('+b+' − '+a+') × '+p[0]+' / '+a,'Conservar todas las cifras de '+a+' al guardar y volver a leer'][i]
}
function comprobar(regla,t,exacto){
 const {i,c,p}=regla,[a,b,z]=c,errores=[],{r,columnas}=t;
 if(i===4){
  for(const [clave,lista]of agrupar(columnas[a],columnas[b])){
   if(lista.length!==p.length||[...lista].sort().some((e,j)=>e!==p[j]))errores.push({clave,esperado:p,obtenido:lista})
  }
 }else for(let k=i===3?1:0;k<r.length;k++){
  const f=r[k],num=j=>BigInt(f[j]);
  let debe,da;
  if(i===0){debe=f[a];da=f[b]}
  else if(i===1){debe=String(c.slice(1).reduce((s,j)=>s+num(j),0n));da=f[a]}
  else if(i===2){debe=String(num(a)*BigInt(p[0]));da=String(num(b)*BigInt(p[1]))}
  else if(i===3){debe=String(BigInt(r[k-1][a])+num(b)+(z===undefined?0n:BigInt(p[0])*num(z)));da=f[a]}
  else if(i===5){
   if(c.some(j=>Math.abs(Number(f[j]))>100000000000))throw Error('Fuera del intervalo de redondeo.');
   if(redondeo(Number(f[a]),Number(f[b]),Number(f[z]),p[0]))continue;
   debe=Number(f[a])>0?'Dentro de la tolerancia de redondeo':'Base positiva';da=f[z]
  }else if(i===6){
   debe=f[a];da=exacto?JSON.parse(JSON.stringify(debe)):String(BigInt(JSON.parse(debe)))
  }else if(i===7){debe=String(estimar(num(a),p));da=f[b]}
  else throw Error('Método no admitido.');
  if(debe!==da)errores.push({fila:k+1,esperado:debe,obtenido:da})
 }
 return {...regla,regla:explicar33(regla),errores}
}
export function revisar33(plan,filas,exacto=false){
 const t=preparar(filas);if(t.d!==plan.d)throw Error('Cambió la anchura de la tabla.');
 if(t.n<4||!plan.elegidas.length)return {estado:'insuficiente',resultados:[],errores:0};
 const resultados=plan.elegidas.map(regla=>comprobar(regla,t,exacto));
 const errores=resultados.reduce((s,q)=>s+q.errores.length,0);
 return {estado:errores?'diferencia':'coincide',resultados,errores}
}
