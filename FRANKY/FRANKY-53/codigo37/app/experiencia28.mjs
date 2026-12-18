import {evaluar,validar,descripcion,finales} from './motor15.mjs';
import {sintesis28} from './sintesis28.mjs';
const j=JSON.stringify;
const tipos=['pares','impares','unicos','positivos','negativos','sinCeros','ceros','asc','desc','invertir','cuadrado','doble','triple','absoluto','opuesto','acumular','deltas','comprimir','suma','cuenta','min','max','primero','ultimo','rango'];
const coincide=(p,x,y)=>{try{return j(evaluar(p,x))===j(y)}catch{return false}};
export function corregir28(p,tests){
 // Solo vecinos que cambian un paso. La ambigüedad se mide con entradas sin respuesta conocida.
 const opciones=new Map(),actual=p.ops;
 function probar(ops){
  const t={ops};if(opciones.has(j(t))||j(ops)===j(actual))return;
  try{validar(t)}catch{return}
  if(tests.every(([x,y])=>coincide(t,x,y)))opciones.set(j(t),t)
 }
 for(let i=0;i<=actual.length;i++){
  const iz=actual.slice(0,i),der=actual.slice(i+1);
  if(i<actual.length)probar(iz.concat(der));
  for(const op of tipos){
   if(finales.has(op)&&i+1<actual.length)continue;
   if(i<actual.length)probar([...iz,{op},...der]);
   probar([...iz,{op},...actual.slice(i)])
  }
  if(i>0&&i<actual.length)probar([...iz.slice(0,-1),actual[i],actual[i-1],...der])
 }
 const pool=[...opciones.values()].sort((a,b)=>a.ops.length-b.ops.length);
 if(!pool.length)return {n:0};
 let pregunta=null;
 for(const x of [[-1,0,1],[-2,-2,3,3,4],[0],[2,3,5],[],[3,-4,2,0],[-1,-3,2,2,7]]){
  if(tests.some(t=>j(t[0])===j(x)))continue;
  const m=new Map();
  for(const a of pool){try{const y=j(evaluar(a,x));m.set(y,(m.get(y)||0)+1)}catch{}}
  if(m.size<2)continue;
  const peor=Math.max(...m.values());if(!pregunta||pregunta.peor>peor)pregunta={x,peor,valores:[...m.keys()].slice(0,3)}
 }
 return {n:pool.length,p:pool[0],pregunta}
}
export function consejo28(h){
 const c=corregir28(h.ultimoPrograma,h.controles);h.reparacion=c;
 if(!c.n)return 'Ningún cambio de un solo paso explica todos tus controles. Reformula la operación completa.';
 const opciones=c.n===1?'Encontré un cambio compatible. ':'Encontré '+c.n+' cambios compatibles. ';
 if(c.pregunta)return opciones+'¿Qué debería dar '+j(c.pregunta.x)+'? Prueba con /control28 '+j(c.pregunta.x)+' → salida.';
 return opciones+'Una propuesta es '+descripcion(c.p)+'. Para comprobarla usa «Aplica la corrección» y añade un control nuevo.'
}
export function desdePython28(s){
 const {expr,v,cond}=s,compacta=z=>z.replace(/\s/g,'').replace(new RegExp('\\b'+v+'\\b','g'),'X');
 const f=compacta(expr),g=compacta(cond),ops=[];
 const filtros={'X%2==0':'pares','X%2==1':'impares','X%2!=0':'impares','X>0':'positivos','X<0':'negativos','X!=0':'sinCeros','X==0':'ceros'};
 if(Object.hasOwn(filtros,g))ops.push({op:filtros[g]});
 else if(g!=='1'){
  const m=g.match(/^X(>=|<=|<|>)(-?\d+)$/);if(!m)return null;ops.push({op:({'>=':'desde','<=':'hasta','<':'menores','>':'mayores'})[m[1]],k:+m[2]})
 }
 if(f==='X*X'||f==='X**2')ops.push({op:'cuadrado'});
 else if(f!=='X'&&f!=='1'){
  const m=f.match(/^X([+*-])(-?\d+)$/);if(!m)return null;
  ops.push({op:m[1]==='*'?'porK':'sumarK',k:+m[2]*(m[1]==='-'?-1:1)})
 }
 ops.push({op:f==='1'?'cuenta':'suma'});return validar({ops})
}
export function ejemplosVerbales28(q,h,d,anotar){
 const inicio=q.match(/^(?:aprende|descubre|deduce|infiere|llamemos a esta regla)\s+(?:(?:la |una )?(?:función|funcion|regla|operación|operacion|habilidad) )?([a-z][a-z0-9_-]{1,27})\s*[.,: ]/i);
 const control=/^(?:ahora )?(?:valida|verifica|comprueba|prueba con|controles|verifica con|contrasta)\b/i.test(q),extra=/^(?:con |para |adem[aá]s |en realidad )?\[/i.test(q);
 if(!inicio&&!(h.busca&&(control||extra)))return null;
 const pares=[...q.matchAll(/(\[[\d,\s-]*\])\s*(?:→|=>|->|da|produce|se convierte en|devuelve|sale|debe dar)\s*(\[[\d,\s-]*\]|-?\d+)/gi)].map(t=>[JSON.parse(t[1]),JSON.parse(t[2])]);
 if(!pares.length)return null;
 if(inicio)return sintesis28('/descubre '+inicio[1].toLowerCase()+' '+j(pares),h,d,anotar);
 if(control)return sintesis28('/valida '+j(pares),h,d,anotar);
 let r;for(const p of pares)r=sintesis28('/evidencia '+j(p),h,d,anotar);return r
}
