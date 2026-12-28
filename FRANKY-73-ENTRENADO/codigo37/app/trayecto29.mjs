// Movimiento uniformemente acelerado. Se trabaja con tiempo normalizado en [0,1].
const suma=(u,v,f=1)=>u.map((x,i)=>x+f*v[i]);
const escala=(x,k)=>x.map(a=>a*k);
const dot=(x,y)=>x.reduce((s,a,i)=>s+a*y[i],0);
const valor=(p,x)=>p.reduceRight((s,a)=>s*x+a,0);
const fin=x=>Number.isFinite(x)&&Math.abs(x)<=1e4;
const red=x=>Number(x.toFixed(7));
function exigir(ok,s){if(!ok)throw Error(s)}
function derivada(p){return p.slice(1).map((a,i)=>a*(i+1))}
function ceros(p){
 while(p.length>1&&p.at(-1)===0)p.pop();
 if(p.length===1)return [];
 if(p.length===2){const x=-p[0]/p[1];return x>=0&&x<=1?[x]:[]}
 const cortes=[0,...ceros(derivada(p)),1],r=[],eps=64*Number.EPSILON*p.reduce((s,x)=>s+Math.abs(x),0);
 for(let k=0;k<cortes.length;k++){
  let a=cortes[k],b=cortes[k+1],fa=valor(p,a);
  if(Math.abs(fa)<=eps)r.push(a);
  if(b===undefined||fa*valor(p,b)>=0)continue;
  for(let i=0;i<70;i++){const m=(a+b)/2,w=valor(p,m);if(w===0){a=m;b=m;break}if(w*fa<0)b=m;else{a=m;fa=w}}
  r.push((a+b)/2)
 }
 return [...new Set(r)].sort((a,b)=>a-b)
}
export function punto29(e,t){return e.p.map((x,i)=>x+t*e.v[i]+.5*t*t*(e.a?.[i]||0))}
function acercamiento(A,B,T){
 const p=suma(A.p,B.p,-1),v=escala(suma(A.v,B.v,-1),T),a=escala(suma(A.a,B.a,-1),T*T/2),r=A.r+B.r;
 // Derivada de la distancia al cuadrado, dividida entre dos.
 const extremos=ceros([dot(p,v),dot(v,v)+2*dot(p,a),3*dot(v,a),2*dot(a,a)]);
 const cortes=[0,...extremos,1],dist=t=>Math.hypot(...suma(suma(p,v,t),a,t*t))-r;
 let margen=Infinity,t=0,inicio=null;
 const eps=1e-10+16*Number.EPSILON*(Math.hypot(...p)+Math.hypot(...v)+Math.hypot(...a));
 for(const [i,c]of cortes.entries()){
  const d=dist(c);
  if(d<margen){margen=d;t=c*T}
  if(d<=eps&&inicio===null){
   let l=cortes[i-1]??0,h=c;
   if(d<-eps)for(let k=0;k<70;k++){const m=(l+h)/2;if(dist(m)>0)l=m;else h=m}
   inicio=h*T
  }
 }
 return {par:[A.id,B.id],t,margen,inicio}
}
export function espacio29(d){
 exigir(d&&fin(d.t)&&d.t>0&&d.t<=1000&&Array.isArray(d.cuerpos)&&d.cuerpos.length>=2&&d.cuerpos.length<=32,'Indica 2 a 32 cuerpos y un tiempo positivo de hasta 1000.');
 const dim=d.cuerpos[0]?.p?.length;
 exigir(Number.isInteger(dim)&&dim>0&&dim<=8,'Usa de una a ocho dimensiones.');
 const vec=x=>Array.isArray(x)&&x.length===dim&&x.every(fin),vistos=new Set();
 const esferas=d.cuerpos.map((e,k)=>{
  const id=e?.id??'P'+k,a=e?.a??Array(dim).fill(0);
  exigir(e&&typeof id==='string'&&/^[A-Za-z][A-Za-z0-9_]{0,19}$/.test(id)&&!vistos.has(id)&&vec(e.p)&&vec(e.v)&&vec(a)&&fin(e.r??0)&&(e.r??0)>=0,'Revisa nombres, radios, coordenadas y dimensiones de las aceleraciones.');vistos.add(id);
  return {id,p:e.p,v:e.v,a,r:e.r??0}
 });
 function medir(cuerpos){
  let minimo=null;const eventos=[];
  for(let i=0;i<cuerpos.length;i++)for(let k=i+1;k<cuerpos.length;k++){
   const z=acercamiento(cuerpos[i],cuerpos[k],d.t);
   if(!minimo||z.margen<minimo.margen)minimo=z;
   if(z.inicio!==null)eventos.push(z)
  }
  eventos.sort((a,b)=>a.inicio-b.inicio);return {minimo,eventos}
 }
 const actual=medir(esferas),alts=d.alternativas??[];
 exigir(Array.isArray(alts)&&alts.length<=48,'Hasta 48 alternativas explícitas por simulación.');
 const propuestas=alts.slice();
 if(d.buscar){
  const {id,paso,niveles=3}=d.buscar,e=esferas.find(z=>z.id===id);
  exigir(e&&fin(paso)&&paso>0&&Number.isInteger(niveles)&&niveles>0&&niveles<=6,'La búsqueda necesita id, paso positivo y de 1 a 6 niveles.');
  for(let i=0;i<dim;i++)for(const sign of [-1,1])for(let k=1;k<=niveles;k++){
   const v=e.v.slice();v[i]+=sign*paso*k;if(vec(v))propuestas.push({id,v})
  }
 }
 const ensayos=propuestas.map(alt=>{
  const i=esferas.findIndex(e=>e.id===alt?.id);
  exigir(i>=0&&vec(alt?.v),'Alternativa sin nombre conocido o velocidad válida.');
  const z=medir(esferas.map((e,k)=>k===i?{...e,v:alt.v}:e));
  return {id:alt.id,v:alt.v,coste:Math.hypot(...suma(alt.v,esferas[i].v,-1)),margen:z.minimo.margen,n:z.eventos.length}
 });
 const mejor=actual.eventos.length?ensayos.filter(t=>!t.n&&t.margen>1e-8).sort((a,b)=>a.coste-b.coste||b.margen-a.margen)[0]??null:null;
 return {...actual,esferas,horizonte:d.t,dimension:dim,ensayos,mejor}
}
export function escena29(d,h,simulada=false){
 const r=espacio29(d),e=r.eventos[0],m=r.minimo,b=r.mejor;
 if(!simulada){h.escena=r;h.original=d}
 const eventos=e?'Primer contacto de '+e.par.join(' y ')+' en t = '+red(e.inicio)+'.':'Sin contacto durante el intervalo.';
 const res=e&&r.ensayos.length?(b?'De '+r.ensayos.length+' cambios evaluados, el menor que evita todos los contactos da a '+b.id+' la velocidad '+JSON.stringify(b.v)+'. Margen mínimo de la alternativa · '+red(b.margen)+'.':'Ninguna de las '+r.ensayos.length+' velocidades propuestas evitó todos los contactos.'):'';
 return ['trayectoria',(simulada?'Supuesto · ':'')+r.dimension+'D + tiempo · '+eventos+'\nMargen mínimo · '+red(m.margen)+' en t = '+red(m.t)+'. '+res+'\n'+(simulada?'El escenario original sigue intacto.':'Trayectorias con aceleración constante. El movimiento continúa sin rebotes.'),'Calculé los extremos de la distancia de cada par y busqué el primer cruce en cada intervalo. La mejor alternativa solo se compara con las velocidades ensayadas.']
}
export function movimiento29(q,n,h){
 if(/^\/(?:simular|trayectoria) /.test(q)){
  const d=JSON.parse(q.slice(q.indexOf(' ')+1));
  if(d?.buscar||Array.isArray(d?.cuerpos)&&d.cuerpos.some(z=>z?.a!==undefined))return escena29(d,h);
  h.escena=null;h.original=null;return null
 }
 if(!h.escena)return null;
 if(n==='/eventos'||/^(?:que paso primero|que paso despues|resume los contactos|en que orden ocurrieron|dame los eventos)$/.test(n)){
  const ev=h.escena.eventos;return ['eventos',ev.length?ev.map(x=>'t = '+red(x.inicio)+' · '+x.par.join(' y ')).join('\n'):'No hay contactos en el intervalo.','Cada par figura una vez, en el primer instante de contacto.']
 }
 if(n.startsWith('/cambiar ')){
  const a=JSON.parse(q.slice(9));if(!a?.id||!h.original.cuerpos.some((e,i)=>(e.id??'P'+i)===a.id)||!['a','p','v','r'].some(k=>Object.hasOwn(a,k)))throw Error('Indica un cuerpo y una posición, radio, velocidad o aceleración.');
  return escena29({...h.original,cuerpos:h.original.cuerpos.map((e,i)=>(e.id??'P'+i)===a.id?{...e,...a}:e)},h,true)
 }
 if(/donde (?:esta|estan|estaran)|posiciones/.test(n)){
  const t=+(n.match(/(?:t\s*=|tiempo|en|a los)\s*(\d+(?:\.\d+)?)/)?.[1]??h.escena.horizonte);
  exigir(t>=0&&t<=h.escena.horizonte,'Instante fuera del intervalo.');
  return ['posición','En t = '+t+'\n'+h.escena.esferas.map(e=>e.id+' · '+JSON.stringify(punto29(e,t).map(red))).join('\n')]
 }
 return null
}
