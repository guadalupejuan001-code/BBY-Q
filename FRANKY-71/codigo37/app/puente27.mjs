// Motor de relaciones tipadas. Ningún texto del usuario se evalúa como código.
const unidades={t:'s',l:'m',w:'m',h:'m',a:'m²',v:'m/s',r:'m²/s',p:'px',u:'px',z:'px',d:'B/px',b:'B',s:'B/s',f:'px/s',j:'J',o:'W',g:'L',q:'L/s',n:'tareas',k:'tareas/s',dens:'px/m²'};
const significado={t:'duración',l:'distancia',w:'ancho',h:'alto',a:'superficie',v:'velocidad',r:'superficie por segundo',p:'píxeles totales',u:'ancho en píxeles',z:'alto en píxeles',d:'bytes por píxel',b:'tamaño',s:'bytes por segundo',f:'píxeles por segundo',j:'energía',o:'potencia',g:'volumen',q:'caudal',n:'cantidad de tareas',k:'tareas por segundo',dens:'píxeles por metro cuadrado'};
// C = A × B. Se permiten ambos despejes sólo cuando el divisor es positivo.
const relaciones=[['w','h','a'],['u','z','p'],['a','dens','p'],['p','d','b'],['s','t','b'],['f','t','p'],['v','t','l'],['r','t','a'],['o','t','j'],['q','t','g'],['k','t','n']];
const fmt=n=>String(+n.toPrecision(10)).replace('.',',');
const medida=(valor,k)=>fmt(valor)+' '+unidades[k];
const igual=(x,y)=>Math.abs(x-y)<1e-9*Math.max(Math.abs(x),Math.abs(y),1e-9);
export function deducir27(hechos,objetivo='t'){
 const tabla=new Map(),conflictos=[],pasos=[];
 for(const [k,v]of Object.entries(hechos)){
  if(!Object.hasOwn(unidades,k)||!Number.isFinite(v)||v<0||v>1e16)return {error:'Revisa las unidades o el intervalo numérico.'};
  tabla.set(k,{valor:v,ruta:[]})
 }
 function intentar(a,b,c,divide){
  const A=tabla.get(a),B=tabla.get(b);if(!A||!B||(divide&&!B.valor))return;
  const valor=divide?A.valor/B.valor:A.valor*B.valor;
  if(tabla.has(c)){if(!igual(valor,tabla.get(c).valor))conflictos.push(c);return}
  if(!Number.isFinite(valor)||valor>1e16)return;
  const paso=medida(A.valor,a)+(divide?' ÷ ':' × ')+medida(B.valor,b)+' = '+medida(valor,c);
  const ruta=[...new Set([...A.ruta,...B.ruta,paso])];
  pasos.push(paso);tabla.set(c,{valor,ruta})
 }
 let prev;
 do{prev=tabla.size;for(const [a,b,c]of relaciones){intentar(a,b,c,false);intentar(c,a,b,true);intentar(c,b,a,true)}}while(tabla.size!==prev);
 if(conflictos.length)return {error:'Los datos se contradicen al calcular '+significado[conflictos[0]]+'. ¿Qué medida corrijo?'};
 if(!tabla.has(objetivo)){
  let falta=relaciones.filter(tr=>tr.includes(objetivo)&&tr.filter(k=>tabla.has(k)).length===1).flat().filter(k=>!tabla.has(k)&&k!==objetivo);
  if(tabla.has('p')&&tabla.has('s')&&!tabla.has('d'))falta=['d'];
  return {error:'Me falta '+(falta.map(k=>significado[k]+' ('+unidades[k]+')').join(' o ')||'una cantidad y su ritmo en unidades compatibles')+' para calcular '+significado[objetivo]+'.'}
 }
 return {...tabla.get(objetivo),objetivo}
}
function preparar(q){
 return q.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\b([kKMGT]?i?)B\b/g,'$1byte').replace(/\b([kKMGT])b\b/g,'$1bit').toLowerCase()
 .replace(/(\d),(\d)/g,'$1.$2').replace(/²|\^2/g,'2').replace(/×/g,'x')
 .replace(/\bmetros? cuadrados?\b/g,'m2').replace(/\bmetros?\b/g,'m').replace(/\bkilometros?\b/g,'km').replace(/\bhoras?|hrs?\b/g,'h')
 .replace(/\bminutos?|mins?\b/g,'min').replace(/\bsegundos?|segs?\b/g,'s').replace(/\bpor cada\b/g,'por').replace(/\bpixeles?\b|\bpixel\b/g,'px')
 .replace(/\b(litros?|lts?)\b/g,'l').replace(/\b(vatios?|watts?)\b/g,'w').replace(/\b(julios?|joules?)\b/g,'j')
 .replace(/\b(?:archivos?|tareas?|operaciones|operacion|paginas?)\b/g,'tareas')
 .replace(/\b(?:por|al|cada|a la) (m2|px|s|min|h)\b/g,'/$1').replace(/\s*\/\s*/g,'/').replace(/\s+/g,' ')
}
const simple={m:['l',1],cm:['l',.01],km:['l',1000],m2:['a',1],cm2:['a',.0001],km2:['a',1e6],px:['p',1],s:['t',1],min:['t',60],h:['t',3600],l:['g',1],ml:['g',.001],w:['o',1],kw:['o',1000],j:['j',1],kj:['j',1000],tareas:['n',1]};
function unidad(u){
 if(simple[u])return simple[u];
 const m=u.match(/^([kmgt]?)(i?)(bytes?|bits?|b)$/);
 if(!m)return null;
 return ['b',(m[2]?1024:1000)**' kmgt'.indexOf(m[1]||' ')/(m[3].startsWith('bit')?8:1)]
}
const medidaPat='(?:[kmgt]?i?(?:bytes?|bits?|b)|tareas|px|km2|cm2|m2|km|cm|min|ml|kw|kj|m|h|s|l|w|j)';
export function leer27(q){
 let s=preparar(q),hechos={},error=null;
 function agregar(k,x){
  if(!(x>=0)||!Number.isFinite(x)||x>1e16)error='Usa cantidades no negativas y de tamaño moderado.';
  else if(hechos[k]!==undefined&&!igual(hechos[k],x))error='Veo dos valores de '+significado[k]+'. ¿Cuál uso?';
  else hechos[k]=x
 }
 s=s.replace(/(-?\d+(?:\.\d+)?)\s*(px|km|cm|m)?\s*(?:por|x)\s*(-?\d+(?:\.\d+)?)\s*(px|km|cm|m)\b/g,(todo,w,uw,h,uh)=>{
  const U=unidad(uw||uh),V=unidad(uh);
  if(U[0]!==V[0])error='El ancho y el alto deben tener unidades compatibles.';
  else{agregar(U[0]==='p'?'u':'w',+w*U[1]);agregar(V[0]==='p'?'z':'h',+h*V[1])}
  return ' '
 });
 const re=new RegExp('(-?\\d+(?:\\.\\d+)?)\\s*('+medidaPat+')(?:/(s|min|h|m2|px))?\\b','g');
 for(const [,n,u,r]of s.matchAll(re)){
  const [tipo,mul]=unidad(u);let k=tipo,v=+n*mul;
  if(r){
   if(r==='px'&&tipo==='b')k='d';
   else if(r==='m2'&&tipo==='p')k='dens';
   else if(['s','min','h'].includes(r)){k={l:'v',a:'r',p:'f',b:'s',g:'q',n:'k'}[tipo];v/=simple[r][1]}
   else k=null;
   if(!k){error='La razón '+u+'/'+r+' no entra en mis relaciones actuales.';continue}
   if(!v)error='El ritmo es cero. No puedo garantizar un tiempo de finalización.'
  }
  agregar(k,v)
 }
 return {hechos,error}
}
export function puente27(q,prev=null,forzar=false){
 const s=preparar(q),continuar=!!prev&&/^(?:[¿ ]*y |[¿ ]*(?:ahora|cambia|en vez|corrijo|mejor|si |con |serian |son |a |en |pon |usa |\d))/.test(s);
 const objetivo=/que (?:velocidad|rapidez)|cual (?:es|era|seria) (?:su|la|mi) (?:velocidad|rapidez)|a cuanto va|a que ritmo|cuantos m\/s/.test(s)?'v':/que distancia|cuantos (?:m|km)\b|cuanto (?:recorre|avanza)/.test(s)?'l':/cuant[oa]s? (?:bytes|kb|mb)|que tamano|cuanto (?:ocupa|pesa)/.test(s)?'b':/cuantos px|numero de px/.test(s)?'p':/cuanta energia|cuantos j\b/.test(s)?'j':/que area|cuantos m2/.test(s)?'a':/cuantos l\b/.test(s)?'g':/cuanto (?:se |me )?(?:tard|demor|dura|tiempo)|en cuanto tiempo|cuantos (?:s|min|h)\b|duracion|cuando (?:acaba|termina)|calcula (?:el )?tiempo/.test(s)?'t':continuar?prev.objetivo:forzar?'t':null;
 if(!objetivo||!/\d/.test(q)||(!forzar&&!continuar&&!/(?:\/(?:h|s|min|px|m2)\b|\d\s*(?:km|cm|m|px|l|kw|j|w|m2|tareas|[kmgt]?i?bytes?)\b)/.test(s)))return null;
 const {hechos,error}=leer27(q);
 if(!Object.keys(hechos).length&&!forzar)return null;
 if(error)return {texto:error};
 const datos=continuar?{...prev.datos,...hechos}:hechos;
 const r=deducir27(datos,objetivo),recuerdo={objetivo,datos};
 if(r.error)return {texto:r.error,recuerdo};
 const extra=objetivo==='t'&&r.valor>=60?' ('+fmt(r.valor/60)+' min)':'';
 return {texto:'El resultado es '+medida(r.valor,objetivo)+extra+'.'+(r.ruta.length?'\n\n'+r.ruta.join('\n')+'\n\nSupongo un ritmo constante, sin pausas ni costes adicionales.':' Esa medida ya está en los datos.'),recuerdo,resultado:r}
}
