import {decidir33 as elegir,revisar33 as verificar} from './criterio33.mjs';
import {explicar33} from './series33.mjs';
// Si los criterios iniciales se abstienen, induce una segunda ley en un subconjunto.
// El resto de la tabla debe confirmarla antes de mirar los casos de verificación.
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
const mod=(a,m)=>((a%m)+m)%m;
const letra=n=>String.fromCharCode(65+n);
function pronostico(h,f){
 const [y,a,b,c]=h.c,x=f[a],z=f[b];
 if(h.tipo==='orden')return [x,z,f[c]].sort((a,b)=>a-b)[h.k];
 if(h.tipo==='periodo')return mod(h.k*x+(b===undefined?0:z),h.m);
 const v=mod(x-z,h.m);return Math.min(v,h.m-v)
}
function deducir(filas){
 if(filas.length<18)return null;
 const f=filas.map(r=>r.map(Number));
 if(f.some(t=>t.some(x=>!Number.isSafeInteger(x)||Math.abs(x)>1e10)))return null;
 const n=Math.floor(f.length*2/3),ajuste=f.slice(0,n);
 const cols=f[0].map((_,i)=>i).filter(i=>new Set(ajuste.map(t=>t[i])).size>=6);
 const candidatos=[];
 function guardar(h){
  if(!ajuste.every(t=>pronostico(h,t)===t[h.c[0]]))return;
  candidatos.push(h)
 }
 for(const y of cols){
  const otros=cols.filter(i=>i!==y);
  for(const a of otros)for(const b of otros)if(b>a){
   for(const c of otros)if(c>b){
    for(const k of [0,1,2])guardar({tipo:'orden',c:[y,a,b,c],k})
   }
   const pliegues=ajuste.filter(t=>Math.abs(t[a]-t[b])>t[y]);
   if(pliegues.length>=2){
    const z=pliegues[0],m=Math.abs(z[a]-z[b])+z[y];
    if(m>1)guardar({tipo:'circular',c:[y,a,b],m})
   }
  }
  if(ajuste.some(t=>t[y]<0))continue;
  const max=Math.max(...ajuste.map(t=>t[y]));
  for(const a of otros)for(const b of [undefined,...otros])if(a!==b){
   for(let k=1;k<=16;k++){
    if(k===1&&b!==undefined&&a>b)continue;
    let m=0;for(const t of ajuste){
     m=gcd(m,k*t[a]+(b===undefined?0:t[b])-t[y]);if(m>0&&m<=max)break
    }
    if(m>max)guardar({tipo:'periodo',c:b===undefined?[y,a]:[y,a,b],m,k})
   }
  }
 }
 const aprobadas=candidatos.filter(h=>f.slice(n).every(t=>pronostico(h,t)===t[h.c[0]]));
 if(aprobadas.length!==1)return null;
 const h=aprobadas[0],[y,a,b,c]=h.c.map(letra);
 const ley=h.tipo==='orden'?['mínimo','mediana','máximo'][h.k]+'('+[a,b,c].join(', ')+')':h.tipo==='circular'?'distancia circular entre '+a+' y '+b+' con periodo '+h.m:'('+h.k+' × '+a+(b?' + '+b:'')+') módulo '+h.m;
 return {...h,ley:y+' = '+ley,ajuste:n,validacion:f.length-n,i:7,metodo:'modelo',s:1,adicional:true}
}
export function ley33(q){return q.adicional?q.ley:explicar33(q)}
export function decidir33(m,filas){
 const p=elegir(m,filas);
 if(!p.elegidas.length){
  const h=deducir(filas);if(h)p.elegidas=[h]
 }
 return p
}
export function revisar33(plan,filas,exacto=false){
 const e=plan.elegidas[0];
 if(!e?.adicional)return verificar(plan,filas,exacto);
 const base=verificar({...plan,elegidas:[]},filas,exacto);
 if(filas.length<4||filas.some(f=>f.some(v=>Math.abs(Number(v))>1e10)))return base;
 const errores=[];
 for(const [i,f]of filas.entries()){
  const esperado=String(pronostico(e,f.map(Number))),obtenido=f[e.c[0]];
  if(esperado!==obtenido)errores.push({fila:i+1,esperado,obtenido})
 }
 return {estado:errores.length?'diferencia':'coincide',resultados:[{...e,regla:e.ley,errores}],errores:errores.length,firmes:errores.length,revisar:0}
}
