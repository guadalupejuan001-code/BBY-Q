// Lenguaje de expresiones numéricas puras. La serialización sólo contiene operadores y enteros.
export const atributos29=['primero','último','longitud','mínimo','máximo','suma','distintos','pares','positivos','negativos','moda','mediana inferior','cuadrados','variación','cambios','racha','posicional','amplitud','ascensos','descensos','alternada','adyacentes','repetidos','ceros'];
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
export function entrada29(x){assert(Array.isArray(x)&&x.length<=64&&x.every(n=>Number.isSafeInteger(n)&&Math.abs(n)<=512),'Necesito una lista de hasta 64 enteros entre −512 y 512.');return x}
export function rasgos29(x){
 entrada29(x);const f=new Map();let s=0,c=0,p=0,n=0,q=0,v=0,r=0,u=0,con=0,pos=0,sub=0,baj=0,alt=0,ady=0;
 for(const [i,a]of x.entries()){
  f.set(a,(f.get(a)||0)+1);s+=a;q+=a*a;c+=+(a%2===0);p+=+(a>0);n+=+(a<0);pos+=(i+1)*a;alt+=(i%2?-1:1)*a;
  if(i){const d=a-x[i-1];v+=Math.abs(d);sub+=+(d>0);baj+=+(d<0);ady+=a*x[i-1];con+=+(d!==0)}
  u=i&&a===x[i-1]?u+1:1;r=Math.max(u,r)
 }
 let m=0,mx=0;for(const [a,l]of f)if(l>mx){m=a;mx=l}
 const z=x.slice().sort((a,b)=>a-b),min=z[0]??0,max=z.at(-1)??0;
 return [x[0]??0,x.at(-1)??0,x.length,min,max,s,f.size,c,p,n,m,z[Math.floor((x.length-1)/2)]??0,q,v,con,r,pos,max-min,sub,baj,alt,ady,x.length-f.size,x.length-p-n]
}
const unarios=['cuad','abs'],binarios=['+','-','*','min','max','dist'];
export function arbol29(a,nivel=0,cuenta={n:0}){
 const msg='Expresión inválida o demasiado profunda.';
 assert(nivel<=7&&++cuenta.n<=32&&Array.isArray(a)&&typeof a[0]==='string',msg);
 const [op,t,b,c]=a;
 if(op==='f'){assert(a.length===2&&Number.isInteger(t)&&t>=0&&t<atributos29.length,msg);return [op,t]}
 if(op==='serie'){assert(a.length===2&&Number.isInteger(t)&&Math.abs(t)<=4,msg);return [op,t]}
 if(op==='afin'){assert(a.length===4&&Number.isInteger(b)&&b&&Math.abs(b)<=64&&Number.isInteger(c)&&Math.abs(c)<=10000,msg);return [op,arbol29(t,nivel+1,cuenta),b,c]}
 if(unarios.includes(op)){assert(a.length===2,msg);return [op,arbol29(t,nivel+1,cuenta)]}
 assert(binarios.includes(op)&&a.length===3,msg);return [op,arbol29(t,nivel+1,cuenta),arbol29(b,nivel+1,cuenta)]
}
function exacto(n){if(!Number.isSafeInteger(n))throw Error('La expresión superó el intervalo de enteros exactos.');return n===0?0:n}
export function operar29(op,a,b){
 switch(op){case '+':return exacto(a+b);case '-':return exacto(a-b);case '*':return exacto(a*b);case 'min':return Math.min(a,b);case 'max':return Math.max(a,b);case 'dist':return Math.abs(exacto(a-b));case 'abs':return Math.abs(a);case 'cuad':return exacto(a*a)}
 throw Error('Operación desconocida.')
}
export function computar29(a,x,f=rasgos29(x)){
 const [op,t,b,c]=a;
 if(op==='f')return f[t];
 if(op==='serie')return x.reduce((s,z)=>exacto(exacto(t*s)+z),0);
 const u=computar29(t,x,f);
 if(op==='afin')return exacto(exacto(b*u)+c);
 return operar29(op,u,b?computar29(b,x,f):undefined)
}
export function forma29(a){
 const [op,l,b,c]=a;
 if(op==='f')return atributos29[l];
 if(op==='serie')return 'recurrencia(s₀ = 0, sᵢ = '+l+'·sᵢ₋₁ + xᵢ)';
 const u=forma29(l);
 if(op==='afin')return (b===1?u:b+'·('+u+')')+(c>0?' + '+c:c<0?' − '+(-c):'');
 if(op==='cuad')return '('+u+')²';
 if(op==='abs')return '|'+u+'|';
 const v=forma29(b);
 if(op==='dist')return '|'+u+' − '+v+'|';
 return op==='max'||op==='min'?op+'('+u+', '+v+')':'('+u+' '+op+' '+v+')'
}
export function complejidad29(a){
 const [op,l,r,c]=a;
 if(op==='f')return 1+[0,0,.1,.3,.3,.25,.5,.5,.5,.5,.7,.7,.7,.8,.7,.75,.9,.5,.6,.6,.8,.9,.45,.4][l];
 if(op==='serie')return 2.4;
 return complejidad29(l)+(op==='afin'?(1+(r===1?0:.45)+(c?0.35:0)+Math.log2(1+Math.abs(c)+Math.abs(r))/10):unarios.includes(op)?1:1+complejidad29(r))
}
export function huella29(a){return JSON.stringify(a)}
export function contiene29(a,b){return huella29(a)===huella29(b)||a.slice(1).some(k=>Array.isArray(k)&&contiene29(k,b))}
export function datos29(g,min=1){
 assert(Array.isArray(g)&&g.length>=min&&g.length<=28,'Usa entre '+min+' y 28 observaciones.');
 const claves=new Set();
 for(const z of g){assert(Array.isArray(z)&&z.length===2&&Number.isSafeInteger(z[1]),'Se esperan pares de lista y resultado entero.');const key=huella29(entrada29(z[0]));assert(!claves.has(key),'Hay una entrada repetida o contradictoria. Necesito entradas diferentes.');claves.add(key)}
 return g
}
