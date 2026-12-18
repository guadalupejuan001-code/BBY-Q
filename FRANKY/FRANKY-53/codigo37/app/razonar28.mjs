import {texto28} from './selector28.mjs';
const red=x=>Number(x.toFixed(6)).toString();
const fin=(x,n=1e6)=>typeof x==='number'&&Number.isFinite(x)&&Math.abs(x)<=n;
const objeto=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
function exigir(c,t){if(!c)throw Error(t)}
const clave=s=>/^[A-Za-z][A-Za-z0-9_]{0,23}$/.test(s)&&!['constructor','prototype'].includes(s);
const ids=a=>Object.keys(a);
export function causal28(d){
 exigir(objeto(d)&&objeto(d.base)&&objeto(d.reglas)&&objeto(d.cambiar),'Usa un modelo con base, reglas y cambiar.');
 const todos=ids(d.base).concat(ids(d.reglas));
 exigir(todos.length>=2&&todos.length<=40&&ids(d.cambiar).length&&todos.every(clave)&&new Set(todos).size===todos.length,'Usa de 2 a 40 nombres únicos entre las entradas y las reglas e indica una intervención.');
 for(const [k,v]of [...Object.entries(d.base),...Object.entries(d.cambiar)])exigir(todos.includes(k)&&fin(v),'Valor o intervención desconocida.');
 const orden=[],marca=new Set();
 function visitar(k){
  if(orden.includes(k))return;
  exigir(!marca.has(k),'Hay un ciclo en el modelo. Define una etapa temporal o quita el ciclo.');marca.add(k);
  if(Object.hasOwn(d.reglas,k)){
   const r=d.reglas[k];exigir(objeto(r)&&ids(r).length>0,'Escribe los coeficientes de cada regla.');
   for(const [x,w]of Object.entries(r)){exigir(fin(w)&&(x==='_'||todos.includes(x)),'Coeficiente o causa desconocida en '+k+'.');if(x!=='_')visitar(x)}
  }
  orden.push(k)
 }
 for(const k of todos)visitar(k);
 const calcular=c=>{
  const a=Object.create(null);
  for(const k of orden){
   const y=Object.hasOwn(c,k)?c[k]:Object.hasOwn(d.base,k)?d.base[k]:Object.entries(d.reglas[k]).reduce((s,[x,w])=>s+w*(x==='_'?1:a[x]),0);
   exigir(fin(y,1e12),'La proyección excede la escala admitida.');a[k]=y
  }return a
 };
 const real=calcular({}),alterno=calcular(d.cambiar);
 const partes=[];
 for(const k of orden){
  if(!Object.hasOwn(d.reglas,k)||Object.hasOwn(d.cambiar,k))continue;
  for(const [x,w]of Object.entries(d.reglas[k]))if(x!=='_'&&real[x]!==alterno[x]&&w!==0)partes.push({de:x,a:k,aporte:w*(alterno[x]-real[x])})
 }
 return {orden,real,alterno,partes}
}
const mediana=a=>{const r=a.slice().sort((a,b)=>a-b),n=r.length;return (r[Math.floor((n-1)/2)]+r[Math.floor(n/2)])/2};
export function factorial28(d){
 const x=['base','A','B','AB'].map(k=>d?.[k]);
 exigir(x.every(a=>Array.isArray(a)&&a.length>=3&&a.length<=256&&a.every(z=>fin(z,1e10))),'Usa cuatro listas de 3 a 256 mediciones cada una. Llama a los grupos base, A, B y AB.');
 const ms=x.map(mediana),[a,b,c,f]=ms;
 const ruido=x.map((m,i)=>mediana(m.map(v=>Math.abs(v-ms[i]))));
 const intervalos=x.map(m=>[Math.min(...m),Math.max(...m)]),[r,s,t,u]=intervalos;
 return {ms,ruido,A:b-a,B:c-a,AconB:f-c,BconA:f-b,interaccion:f-b-c+a,envolvente:[u[0]-s[1]-t[1]+r[0],u[1]-s[0]-t[0]+r[1]]}
}
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const vec=(a,b,f=1)=>a.map((x,i)=>x+f*b[i]);
export function espacio28(d){
 exigir(objeto(d)&&fin(d.t,1e5)&&d.t>0&&Array.isArray(d.cuerpos)&&d.cuerpos.length>=2&&d.cuerpos.length<=32,'Indica el horizonte t y entre 2 y 32 esferas.');
 const dimension=d.cuerpos[0]?.p?.length;
 exigir(Number.isInteger(dimension)&&dimension>=1&&dimension<=8,'Admito de una a ocho coordenadas espaciales.');
 const vector=a=>Array.isArray(a)&&a.length===dimension&&a.every(x=>fin(x,10000));
 const nombres=new Set();
 const esferas=d.cuerpos.map((e,i)=>{
  const id=e?.id??'P'+i;
  exigir(objeto(e)&&vector(e.p)&&vector(e.v)&&fin(e.r??0,10000)&&(e.r??0)>=0&&typeof id==='string'&&clave(id)&&!nombres.has(id),'Revisa las posiciones, velocidades, identificadores únicos y radios no negativos.');
  nombres.add(id);return {id,p:e.p,v:e.v,r:e.r??0}
 });
 function calcular(a){
  const eventos=[];let minimo=null;
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){
   const u=a[i],v=a[j],p=vec(u.p,v.p,-1),w=vec(u.v,v.v,-1),s=dot(w,w),b=dot(p,w);
   const r=u.r+v.r,t=s?Math.max(0,Math.min(d.t,-b/s)):0;
   const dist=Math.hypot(...vec(p,w,t)),margen=dist-r,c=dot(p,p)-r*r;
   let inicio=null;
   if(c<=0)inicio=0;
   else if(s>0&&b<0&&margen<=1e-9){
    const libre=vec(p,w,-b/s),disc=s*(r*r-dot(libre,libre));
    if(disc>=-1e-9*Math.max(1,s*r*r)){const raiz=c/(-b+Math.sqrt(Math.max(0,disc)));if(raiz<=d.t+1e-9)inicio=Math.min(d.t,raiz)}
   }
   const z={par:[u.id,v.id],t,margen,inicio};if(!minimo||margen<minimo.margen)minimo=z;
   if(inicio!==null)eventos.push(z)
  }
  eventos.sort((x,y)=>x.inicio-y.inicio);
  return {minimo,eventos,final:a.map(e=>vec(e.p,e.v,d.t))}
 }
 const escenario=calcular(esferas),candidatos=d.alternativas??[];
 exigir(Array.isArray(candidatos)&&candidatos.length<=48,'Hasta 48 cambios de velocidad por consulta.');
 const ensayos=candidatos.map(alt=>{
  const k=esferas.findIndex(e=>e.id===alt?.id);
  exigir(k>=0&&vector(alt.v),'Cada alternativa requiere id y v.');
  const y=calcular(esferas.map((e,i)=>i===k?{...e,v:alt.v}:e));
  return {id:alt.id,v:alt.v,coste:Math.hypot(...vec(esferas[k].v,alt.v,-1)),margen:y.minimo.margen,n:y.eventos.length}
 });
 const mejor=ensayos.filter(e=>!e.n).sort((a,b)=>a.coste-b.coste||b.margen-a.margen)[0]??null;
 return {dimension,horizonte:d.t,esferas,...escenario,ensayos,mejor}
}
function causalTexto(d,h){
 const c=causal28(d);h.causa=d;
 const cambio=c.orden.filter(k=>c.real[k]!==c.alterno[k]);
 return ['modelo causal',cambio.length?cambio.map(k=>k+' · '+red(c.real[k])+' → '+red(c.alterno[k])+' (Δ '+red(c.alterno[k]-c.real[k])+')').join('\n'):'El resultado se mantiene en todas las variables.',(c.partes.length?'Aportes directos\n'+c.partes.map(v=>v.de+' → '+v.a+' · '+red(v.aporte)).join('\n')+'\n':'')+'Mantengo intacto el escenario de partida. Estas conclusiones dependen de las ecuaciones que propusiste.','Intervine en '+ids(d.cambiar).join(', ')+', sustituí sus ecuaciones y recalculé los efectos en orden causal.']
}
export function razonar28(q,h){
 if(q.startsWith('/causa '))return causalTexto(JSON.parse(q.slice(7)),h);
 if(q.startsWith('/supuesto ')){
  exigir(h.causa,'Primero define el modelo con /causa.');return causalTexto({...h.causa,cambiar:JSON.parse(q.slice(10))},h)
 }
 if(q.startsWith('/factorial ')){
  const f=factorial28(JSON.parse(q.slice(11))),[x,y]=f.envolvente;
  return ['contraste factorial','Medianas de base, A, B y AB · '+f.ms.map(red).join(' / ')+'.','A cambia la medida en '+red(f.A)+' sin B y '+red(f.AconB)+' con B. B la cambia en '+red(f.B)+' sin A y '+red(f.BconA)+' con A. Interacción · '+red(f.interaccion)+'.\nAl combinar extremos observados obtengo ['+red(x)+', '+red(y)+']. '+(x<=0&&y>=0?'El signo de la interacción es incierto.':'El signo se mantiene en los extremos observados.')+' Estos límites describen la muestra. Falta comprobar la asignación de los ensayos para atribuir causas.','Resté los efectos individuales al cambio conjunto. Usé medianas y comprobé sensibilidad a valores extremos.']
 }
 if(q.startsWith('/simular ')||q.startsWith('/trayectoria ')){
  const d=JSON.parse(q.slice(q.indexOf(' ')+1)),r=espacio28(d),e=r.eventos[0],m=r.minimo,b=r.mejor;
  h.escena=r;
  return ['movimiento continuo',r.dimension+'D + tiempo · '+(e?'Primer contacto de '+e.par.join(' y ')+' en t = '+red(e.inicio)+'.':'Sin contacto en el intervalo [0, '+d.t+'].'),'Margen mínimo entre superficies · '+red(m.margen)+' en t = '+red(m.t)+' para '+m.par.join(' y ')+'. '+(r.ensayos.length?(b?'De '+r.ensayos.length+' cambios probados, el de menor variación sin contacto pone v de '+b.id+' en '+JSON.stringify(b.v)+' con margen '+red(b.margen)+'.':'Ningún cambio propuesto elimina todos los contactos.'):'')+'\nSupongo velocidades constantes. Después del primer contacto proyecto las trayectorias sin rebotes.','Minimicé la distancia relativa de cada par en el intervalo y resolví el primer contacto de las superficies en tiempo continuo.']
 }
 const n=texto28(q);
 if(h.causa&&!q.startsWith('/')&&/^y si /.test(n)){
  const a=q.match(/(?:si|cambio)\s+(\w+)\s*(?:=|es|vale|fuese|fuera|a|sube a|baja a)\s*(-?\d+(?:\.\d+)?)/i);
  if(a){const k=[...ids(h.causa.base),...ids(h.causa.reglas)].find(k=>k.toLowerCase()===a[1].toLowerCase());if(k)return causalTexto({...h.causa,cambiar:{[k]:+a[2]}},h)}
 }
 if(h.escena&&/\b(?:donde estan|posiciones|donde estaran)\b/.test(n)){
  const a=q.match(/(?:t\s*=|tiempo|en|a los)\s*(\d+(?:\.\d+)?)/i),t=a?+a[1]:h.escena.horizonte;exigir(t<=h.escena.horizonte,'La consulta se sale del horizonte.');
  return ['proyección','En t = '+t+'\n'+h.escena.esferas.map(e=>e.id+' · ['+vec(e.p,e.v,t).map(red).join(', ')+']').join('\n')]
 }
 const reloj=q.match(/(?:a las|desde|son las|inicio|empiezo)\s+(\d{1,2}):(\d{2})/i);
 if(reloj&&/trabaj|acabo|termin|dura|tard|lleg|despues|minuto/.test(n)){
  const deltas=[...n.matchAll(/(\d+)\s*(minutos?|mins?|horas?|h)\b/g)];
  if(deltas.length){
   exigir(+reloj[1]<24&&+reloj[2]<60,'Revisa la hora de inicio.');
   const dur=deltas.reduce((a,x)=>a+(x[2][0]==='h'?60:1)*+x[1],0);
   exigir(fin(dur,1e6),'Duración fuera de rango.');
   const total=(+reloj[1]*60+ +reloj[2])+dur,k=Math.floor(total/1440);
   return ['reloj','Terminas a las '+String(Math.floor(total/60)%24).padStart(2,'0')+':'+String(total%60).padStart(2,'0')+(k===1?' del día siguiente':k?' tras cruzar '+k+' medianoches':'')+'.','Sumé '+dur+' minutos a la hora inicial.']
  }
 }
 const s=q.toLowerCase().replace(/(\d),(\d)/g,'$1.$2');
 const fl=[...s.matchAll(/(entran?|ingresan?|llegan?|recibe|salen?|pierde|extraen?|escapan?|consume|drena)\s+(\d+(?:\.\d+)?)\s*(?:l|litros?)\s*(?:\/|por)\s*(minutos?|min|s|segundos?|h|horas?)\b/g)];
 if(fl.length>=2){
  const total=s.match(/(?:llegar a|alcanzar|hasta|llenar|acumular|obtener|juntar)\s*(\d+(?:\.\d+)?)\s*(?:l|litros?)\b/),inicial=s.match(/(?:empieza con|hay|contiene|parte de|tiene inicialmente|comienza con)\s*(\d+(?:\.\d+)?)\s*(?:l|litros?)\b/);
  if(!total||!inicial&&!/vaci[oa]|desde cero/.test(n))return ['balance de volumen','¿Con cuántos litros empiezas y cuántos buscas alcanzar?'];
  const neto=fl.reduce((a,m)=>a+( /^(entr|ingres|lleg|recib)/.test(m[1])?1:-1)*+m[2]*(m[3][0]==='s'?60:m[3][0]==='h'?1/60:1),0),resta=+total[1]-Number(inicial?.[1]??0);
  return ['balance de volumen','El caudal neto es '+red(neto)+' L/min.',resta===0?'Ya está en el objetivo.':!neto||resta/neto<0?'Con ese flujo no alcanzará la meta.':'Tarda '+red(resta/neto)+' minutos.','Sumé las entradas y resté las salidas, después dividí el cambio de volumen entre el caudal neto.']
 }
 const pasos=[...s.matchAll(/(\d+(?:\.\d+)?)\s*([kmgt]i?b)\s+(?:a|con|a razón de)\s*(\d+(?:\.\d+)?)\s*([kmgt]i?b)\s*\/\s*(s|min)\b/g)];
 if(pasos.length>=2){
  const factor=u=>(u.includes('i')?1024:1000)**('kmgt'.indexOf(u[0])+1),dur=pasos.map(([,x,u,v,w,t])=>+x*factor(u)/factor(w)/+v*(t==='s'?1:60));
  exigir(dur.every(x=>fin(x,1e12)),'Comprueba las velocidades, deben ser positivas.');
  const serie=/despues|sucesiv|sin solapar|en serie|una tras otra|luego/.test(n),paralelo=/simultane|al mismo tiempo|paralelo/.test(n);
  if(serie===paralelo)return ['dependencias','¿Se ejecutan en serie o en paralelo con enlaces independientes?'];
  return ['dependencias','Total · '+red(serie?dur.reduce((a,b)=>a+b,0):Math.max(...dur))+' segundos.',dur.map((d,i)=>'Etapa '+(i+1)+' · '+red(d)+' s').join('\n'),serie?'Las etapas están encadenadas, así que sumé sus tiempos.':'Las etapas parten juntas y usan recursos independientes. El total lo fija la más lenta.']
 }
 const logic=n.match(/tod(?:os los|as las) ([\w ]{2,42}?) son (?:los |las )?([\w ]{2,42}?) (?:est[ae]|un[ao]?|si|entonces|puedo|algun)/);
 if(logic&&/puedo|asegur|deduc|implica|conclu|entonces/.test(n)){
  const [_,a,b]=logic,acentos=t=>t.replace(/rectangulo/g,'rectángulo').replace(/triangulo/g,'triángulo'),raiz=t=>t.split(' ')[0].replace(/s$/,'');
  const parte=n.split(' son ')[1].split(/puedo|entonces|conclu|implica/)[0];
  if(parte.includes(raiz(a))&&!parte.includes(' no es '))return ['inclusión','Sí, si pertenece a la clase de '+a+', la premisa la incluye entre '+b+'.'];
  if(parte.includes(raiz(b)))return ['inclusión','No se puede asegurar. La inclusión de '+acentos(a)+' en '+acentos(b)+' solo está dada en una dirección.',/cuadrad/.test(a)&&/rectangul/.test(b)?'Un rectángulo de 2 × 3 tiene sus cuatro ángulos rectos y lados desiguales. Es un contraejemplo.':'Es compatible con la premisa que algún miembro de '+b+' quede fuera de '+a+'.']
 }
 if(/cache/.test(n)&&/trabajador|hilos|workers|nucleos/.test(n)&&/cambi|baj|subi|aument|reduj|ayudo/.test(n)){
  const dur=n.match(/de (\d+) a (\d+) (?:segundos|ms|minutos)/);
  return ['diseño de experimento',(dur?'El cambio total fue de '+(+dur[2]- +dur[1])+' '+dur[0].split(' ').at(-1)+'. ':'')+'Cambiaste la caché y el número de trabajadores a la vez. La comparación no separa sus efectos.','Prueba cuatro configuraciones con la misma entrada y estado inicial. Mide la base, solo la caché nueva, solo los trabajadores nuevos y ambos cambios. Alterna el orden al azar, repite y comprueba las salidas.','Compara medianas con /factorial. Si el efecto de la caché cambia al variar los trabajadores hay interacción.']
 }
 if(/horno|termostato/.test(n)&&/corta|temperatura|calor|retroalimentacion/.test(n))return ['control por retroalimentación','El sensor compara la temperatura con la elegida. Al llegar al objetivo corta el calor. Si baja lo suficiente, vuelve a calentar.','Es retroalimentación negativa. La corrección se opone a la desviación. La inercia térmica puede provocar un exceso temporal.'];
 if(/color/.test(n)&&/visib|noche|de noche|se vea|oscur/.test(n)&&/dej|import|ten|tom|consider/.test(n))return ['cambio de objetivo','Ahora sí conservaría el color en el modelo. Al buscar visibilidad de noche importan el contraste con el fondo, la iluminación y los reflectantes.','Compararía la distancia de detección con luz y fondo constantes. Si solo calculara el tiempo de reparto, el color podría quedar fuera.'];
 return null
}
