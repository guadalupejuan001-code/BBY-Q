// Identificador, dificultad, aridad, oráculo, ejemplo de control manual,
// dominio, condición de muestreo para que el ajuste contenga varios resultados.
const mod=(x,n)=>((x%n)+n)%n
const ordenar=(...xs)=>xs.sort((a,b)=>a-b)
function mcd(a,b){while(b) [a,b]=[b,a%b]; return a}
const digitos=x=>[...String(x)].map(Number)
const familias={
  L:'Combinaciones lineales y afines',
  P:'Productos y polinomios',
  D:'Distancias y orden estadístico',
  R:'Cocientes y residuos',
  B:'Cambios de régimen',
  N:'Representación y divisibilidad',
  S:'Relaciones y recuentos'
}
const tabla=[
 ['L1',1,1,x=>5-3*x,[-2,11]],
 ['L2',1,2,(a,b)=>2*a-3*b+7,[2,3,2]],
 ['L3',2,3,(a,b,c)=>1+2*a+b-c,[-2,3,4,-4]],
 ['L4',2,4,(a,b,c,d)=>a+b-c-d,[1,5,-2,3,5]],
 ['L5',2,3,(a,b,c)=>11-2*(a-b+c),[2,5,1,15]],
 ['L6',3,4,(a,b,c,d)=>-3*a+5*b+2*c-d-4,[2,4,1,7,5]],

 ['P1',1,1,x=>x*x-5,[-4,11]],
 ['P2',1,3,(a,b,c)=>a*b+c,[2,-3,4,-2]],
 ['P3',2,2,(a,b)=>(a-b)*(a+b),[2,-3,-5]],
 ['P4',2,1,n=>n*(n-1)/2,[6,15],'natural'],
 ['P5',2,4,(a,b,c,d)=>a*b-c*d,[2,4,5,-2,18]],
 ['P6',3,4,(a,b,c,d)=>(a-2*b)*(c+1)+d,[3,4,-3,2,12]],

 ['D1',1,1,x=>Math.abs(x-4),[-2,6]],
 ['D2',1,2,(a,b)=>Math.min(a,b),[3,-2,-2]],
 ['D3',2,4,(a,b,c,d)=>Math.abs(a-b)+Math.abs(c-d),[2,-3,3,8,10]],
 ['D4',2,3,(...x)=>ordenar(...x)[1],[9,1,5,5]],
 ['D5',2,3,(...x)=>Math.max(...x)-Math.min(...x),[-5,8,3,13]],
 ['D6',3,4,(...x)=>ordenar(...x).slice(-2).reduce((a,b)=>a+b),[4,3,4,-2,8]],

 ['R1',1,1,x=>mod(x,5),[-6,4]],
 ['R2',2,1,x=>Math.floor((x+2)/4),[-3,-1]],
 ['R3',2,2,(n,d)=>Math.ceil(n/d),[7,3,3],'positivo'],
 ['R4',2,2,(a,b)=>mod(a+2*b,7),[1,-2,4]],
 ['R5',3,2,(a,b)=>Math.abs(a-b)%4,[-3,4,3]],
 ['R6',2,3,(a,b,c)=>Math.floor((a+b+c)/3),[1,-6,1,-2]],

 ['B1',1,1,x=>Math.max(0,x-3),[7,4],null,x=>x>3],
 ['B2',2,1,n=>n%2===0?n:-n,[-3,3],null,n=>n%2===0],
 ['B3',2,3,(a,b,c)=>a>=b?c:0,[3,3,-2,-2],null,(a,b)=>a>=b],
 ['B4',3,1,x=>x<0?x*x:x+1,[-4,16],null,x=>x<0],
 ['B5',3,4,(a,b,c,d)=>a<=b?c:d,[8,3,1,-2,-2],null,(a,b)=>a<=b],
 ['B6',3,2,(a,b)=>Math.abs(a)<=Math.abs(b)?a:b,[-4,4,-4],null,(a,b)=>Math.abs(a)<=Math.abs(b)],

 ['N1',1,1,n=>n%10,[43,3],'natural'],
 ['N2',3,1,n=>n.toString(2).replaceAll('0','').length,[13,3],'natural'],
 ['N3',2,1,n=>digitos(n).reduce((a,b)=>a+b),[108,9],'natural'],
 ['N4',3,2,mcd,[18,12,6],'positivo',(a,b)=>mcd(a,b)>1],
 ['N5',2,1,n=>Number(digitos(n).reverse().join('')),[120,21],'natural'],
 ['N6',3,1,n=>Array.from({length:n},(_,i)=>i+1).filter(k=>n%k===0).length,[12,6],'positivo'],

 ['S1',1,2,(a,b)=>+(a===b),[-2,-2,1],'reducido',(a,b)=>a===b],
 ['S2',2,3,(a,b,c)=>+(Math.min(a,c)<=b&&b<=Math.max(a,c)),[5,2,-1,1],null,(a,b,c)=>(a-b)*(c-b)<=0],
 ['S3',2,3,(a,b,c)=>+(a<b&&b<c),[1,2,2,0],null,(a,b,c)=>a<b&&b<c],
 ['S4',3,4,(...x)=>new Set(x).size,[1,2,1,2,2],'reducido'],
 ['S5',2,4,(...x)=>x.filter(a=>a>0).length,[-1,0,2,3,2]],
 ['S6',3,4,(a,b,c,d)=>+(a>b)+(b>c)+(c>d),[3,2,2,1,2]]
]
export const leyes=tabla.map(([id,nivel,k,f,ejemplo,tipo,partir])=>({
 id,familia:familias[id[0]],nivel,k,f,ejemplo,tipo,partir
}))
