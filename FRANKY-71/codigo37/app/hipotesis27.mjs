// El buscador recibe pares numéricos y una función de medida. No conoce el generador.
const bases=[['x',x=>x],['x²',x=>x*x],['|x|',Math.abs]];
for(let i=2;i<=7;i++)bases.push(['⌊x/'+i+'⌋',x=>Math.floor(x/i)],['(x mod '+i+')',x=>((x%i)+i)%i]);
for(let d=-6;d<=6;d++)bases.push(['máx(0, x'+(d>0?' − '+d:d<0?' + '+(-d):'')+')',x=>Math.max(0,x-d)]);
const rango=Array.from({length:49},(_,i)=>i-24);
const matriz=bases.map(([,f])=>rango.map(f));
const limite=6;
const usable=(v,n)=>Number.isSafeInteger(v)&&Math.abs(v)<=n;
export function validaLey27(l){
 return Array.isArray(l)&&l.length===5&&l.every(Number.isSafeInteger)&&l[0]>=0&&l[0]<bases.length&&usable(l[1],limite)&&l[2]>=0&&l[2]<bases.length&&usable(l[3],limite)&&usable(l[4],90)
}
export function calcular27([i,a,j,b,c],x){return a*bases[i][1](x)+b*bases[j][1](x)+c}
export function formula27([i,a,j,b,c]){
 const t=[];
 for(const [k,v] of [[i,a],[j,b],[-1,c]])if(v)t.push((v<0?' − ':t.length?' + ':'')+(Math.abs(v)===1&&k>=0?'':Math.abs(v)+(k<0?'':'·'))+(k>=0?bases[k][0]:''));
 return t.join('').trim()||'0'
}
const coste=([i,a,j,b,c])=>(a?i===0?2:4:0)+(b?j===0?2:4:0)+(c?1:0)+.01*(Math.abs(a)+Math.abs(b))+.0001*Math.abs(c);
export function proponer27(pares){
 if(!Array.isArray(pares)||pares.length<3||pares.length>49||!pares.every(p=>Array.isArray(p)&&p.length===2&&usable(p[0],24)&&usable(p[1],100000))||new Set(pares.map(p=>p[0])).size!==pares.length)throw Error('Usa de 3 a 49 pares de enteros, con entradas distintas entre −24 y 24 y salidas entre −100000 y 100000.');
 const vistos=new Set(pares.map(p=>p[0])),xs=pares.map(([x])=>x+24),ys=pares.map(([,y])=>y);
 const posibles=new Map();let intentos=0;
 // Resuelve coeficientes enteros. Si una columna es constante, también explora
 // los pesos no identificables. Colapsa sólo comportamientos idénticos en el dominio.
 for(let i=0;i<bases.length;i++){
  const F=matriz[i];
  for(let j=i;j<bases.length;j++){
   const G=matriz[j],t=xs.findIndex(k=>G[k]!==G[xs[0]]);
   for(let a=-limite;a<=limite;a++){
    if(i!==j&&a===0)continue;
    const bruto=i===j?0:t===-1?null:(ys[t]-ys[0]-a*(F[xs[t]]-F[xs[0]]))/(G[xs[t]]-G[xs[0]]);
    if(bruto!==null&&!usable(bruto,limite))continue;
    for(let b=bruto??-limite;b<=(bruto??limite);b++){
     if(i!==j&&!b)continue;
     const c=ys[0]-a*F[xs[0]]-b*G[xs[0]];
     intentos++;
     if(!usable(c,90)||xs.some((k,r)=>a*F[k]+b*G[k]+c!==ys[r]))continue;
     const l=[i,a,j,b,c],p=F.map((u,k)=>a*u+b*G[k]+c),firma=p.join(',');
     if(!posibles.has(firma)||coste(posibles.get(firma).l)>coste(l))posibles.set(firma,{l,p})
    }
   }
  }
 }
 const lista=Array.from(posibles.values()).sort((u,v)=>coste(u.l)-coste(v.l));
 function separar(pool){
  let mejor=null;
  for(const x of pool){
   if(vistos.has(x))continue;
   const conteos=new Map();for(const {p} of lista){const y=p[x+24];conteos.set(y,(conteos.get(y)||0)+1)}
   if(conteos.size<2)continue;
   const ramas=[...conteos.values()],peor=Math.max(...ramas),suma=ramas.reduce((a,v)=>a+v*v,0);
   if(!mejor||peor<mejor.peor||peor===mejor.peor&&suma<mejor.suma)mejor={x,peor,suma,opciones:conteos.size}
  }
  return mejor
 }
 return {n:lista.length,intentos,mejor:lista[0]?.l??null,segunda:lista[1]?.l??null,separar,proxima:lista.length>1?separar(rango):null}
}
// Un examen se congela antes de recibir sus soluciones. No se usa para elegir parámetros.
// Los umbrales de las bisagras están entre -6 y 6. Para conservar la posibilidad
// de medir ambos lados, separamos los doce controles del intervalo de cambio.
// El primer protocolo queda en Pruebas27/piloto y se puede repetir con la opción piloto.
export const reserva27=[-23,-19,-16,-14,-11,-8,8,10,13,15,17,21];
export function explorar27(medir,previa=null,reserva=reserva27){
 if(!Array.isArray(reserva)||reserva.length!==12||new Set(reserva).size!==12||reserva.some(x=>!rango.includes(x)||[-12,0,12].includes(x)))throw Error("Reserva no válida.");
 const disponibles=rango.filter(x=>!reserva.includes(x)),ciclos=[],pares=[],consultas=new Set();
 function pedir(x){if(consultas.has(x)||!disponibles.includes(x))throw Error('Consulta inválida');consultas.add(x);const y=medir(x);pares.push([x,y]);return y}
 for(const x of [-12,0,12])pedir(x);
 const candidata=previa&&validaLey27(previa)&&pares.every(([x,y])=>calcular27(previa,x)===y);
 let intentos=0,quedan=null,ley=null;
 const traza={pares,ciclos,anterior:!previa?'ninguna':candidata?'compatible':'refutada'};
 for(let ronda=0;ronda<15;ronda++){
  const h=proponer27(pares);intentos+=h.intentos;quedan=h.n;
  if(!h.mejor)break;
  if(h.n===1){ley=h.mejor;break}
  const s=h.separar(disponibles);
  if(!s)break;
  const x=s.x,pronostico=calcular27(h.mejor,x),observado=pedir(x);
  ciclos.push({n:h.n,hipotesis:formula27(h.mejor),x,pronostico,observado,peor:s.peor,refutada:pronostico!==observado})
 }
 if(!ley)return {...traza,quedan,intentos,apta:false,motivo:quedan?'ambigüedad':'fuera de la familia',prueba:[]};
 const pronosticos=reserva.map(x=>({x,previsto:calcular27(ley,x)}));
 // Congela las predicciones antes de pedir controles. Una sola lectura de cada entrada.
 const faltantes=disponibles.filter(x=>!consultas.has(x)).map(x=>({x,previsto:calcular27(ley,x)}));
 const contraste=faltantes.map(t=>({...t,real:medir(t.x)}));
 const prueba=pronosticos.map(p=>({...p,real:medir(p.x)})),aciertos=prueba.filter(p=>p.real===p.previsto).length;
 const excepciones=[...contraste,...prueba].filter(v=>v.real!==v.previsto);
 const cobertura=pares.length+contraste.length+prueba.length;
 const apta=cobertura===49&&excepciones.length===0;
 return {...traza,quedan,intentos,ley,formula:formula27(ley),apta,cobertura,excepciones,contraste,motivo:apta?'dominio completo':'contraejemplo en control',aciertos,prueba}
}
// Traducción de una representación ya validada a dos sintaxis, sin evaluar texto de entrada.
export function compilarLey27(ley,idioma='python'){
 if(!validaLey27(ley)||!['python','js'].includes(idioma))throw Error('Se necesita una regla válida. Elige python o js.');
 const js=idioma==='js';
 function parte(i){
  if(i===0)return 'x';
  if(i===1)return '(x * x)';
  if(i===2)return js?'Math.abs(x)':'abs(x)';
  if(i<15){
   const d=Math.floor((i-3)/2)+2;
   if(i%2)return js?'Math.floor(x / '+d+')':'(x // '+d+')';
   return js?'(((x % '+d+') + '+d+') % '+d+')':'(x % '+d+')'
  }
  const delta=i-21;
  return (js?'Math.max':'max')+'(0, x'+(delta<0?' + '+(-delta):delta>0?' - '+delta:'')+')'
 }
 const [i,a,j,b,c]=ley;
 const terminos=[[a,i],[b,j],[c,null]].filter(([v])=>v).map(([v,k],n)=>(v<0?n?' - ':'-':n?' + ':'')+(k==null?Math.abs(v):(Math.abs(v)===1?'':Math.abs(v)+' * ')+parte(k)));
 const salida=terminos.join('')||'0';
 return js?'function regla(x) {\n  if (!Number.isInteger(x) || Math.abs(x) > 24) throw new RangeError("fuera de dominio");\n  return '+salida+';\n}':'def regla(x):\n    if type(x) is not int or abs(x) > 24:\n        raise ValueError("fuera de dominio")\n    return '+salida
}
