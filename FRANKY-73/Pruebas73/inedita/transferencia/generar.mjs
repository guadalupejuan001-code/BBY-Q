import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const d=(x,k)=>Math.floor(x/k), r=(x,k)=>x-k*d(x,k), a=Math.abs, p=x=>Math.max(x,0)
const zig=(x,k)=>Math.min(r(x,2*k),2*k-r(x,2*k))
const s=x=>Math.sign(x)
const lista=[
  ['recta',x=>3*x-11,x=>3*x-11+r(x,3)],
  ['parabola',x=>x*x-2*x+9,x=>x*x-2*x+9-3*a(x)],
  ['cubica',x=>x**3-5*x,x=>x**3-5*x+2*x*x],
  ['vertice',x=>a(x-2),x=>a(x-2)+2*x],
  ['periodica',x=>r(x,7),x=>r(x,7)-r(x,3)],
  ['escalera',x=>d(x,4),x=>d(x,4)+x],
  ['alternancia',x=>r(x,2)?-x:x,x=>r(x,2)?4-x:x],
  ['umbral',x=>p(x-1),x=>p(x-1)-p(x-7)],
  // h modifica la estructura del destino en la tercera condición.
  ['horquilla', (x,h)=>2*a(x+3)-a(x-3)+h*p(x)],
  ['carriles', (x,h)=>x*(1+r(x,3))+r(x,3)**2+h*r(x,2)],
  ['baldosas', (x,h)=>4*d(x,5)+zig(x,2+h)],
  ['fuelle', (x,h)=>a(x)*zig(x+1,3)+h*x],
  ['borde', (x,h)=>d(x,4)*(1+r(x,4))+h*d(x,3)],
  ['corona', (x,h)=>a(r(x,9)-4)**2-h*r(x,5)],
  ['pestana', (x,h)=>p(a(x+2)-4)*(1+h*s(x+2))],
  ['dientes', (x,h)=>d(3*x+zig(x,4),5)+h*r(x,3)],
  ['salto', (x,h)=>x+(r(x,5)<2?4:-1)*(1+h*s(x))],
  ['espejos', (x,h)=>a(a(x-1)-5)+h*a(x+1)],
  ['peine', (x,h)=>d(x,3)**2-2*r(x,3)+h*x],
  ['cizalla', (x,h)=>r(x,2)?a(x+1):d((2+h)*x,3)],
  ['bisagra', (x,h)=>r(x*a(x-2),11)+h*zig(x,5)],
  ['trenza', (x,h)=>d(x,3)-d(x,5)+r(x+1,2+h)]
]
const modos=['salida','traslacion','parentesco']
const bloques=[]
const pares=(xs,f)=>xs.map(x=>[x,f(x)])
const validar=grupos=>{
  const datos=grupos.flat()
  assert.equal(new Set(datos.map(([x])=>x)).size,datos.length)
  for(const [x,y] of datos) assert(Number.isSafeInteger(x)&&a(x)<=1e6&&Number.isSafeInteger(y)&&a(y)<=1e12)
}
for(const [i,[familia,base,hermana]] of lista.entries()) {
  const origenX=Array.from({length:50},(_,j)=>j-24)
  const origen=pares(origenX,x=>base(x,0))
  const otra=lista[(i+9)%lista.length]
  const distractor=pares(origenX,x=>otra[1](x,0))
  validar([origen]); validar([distractor])
  assert.notDeepEqual(origen,distractor)
  for (const [k,modo] of modos.entries()){
    const id='T'+String(bloques.length+1).padStart(2,'0')
    const despl=[0,13,-9][k], gan=[-2,3,1][k], sesgo=[7,-4,5][k]
    const ley=z=>k===2?(hermana??base)(z,1):base(z,0)
    const cod=zs=>pares(zs.map(z=>z+despl),x=>gan*ley(x-despl)+sesgo)
    const destino=cod([-14,-9,-5,-3,-1,0,1,4,8,15])
    const cercano=cod([-12,-8,-4,2,6,11])
    const lejano=cod([-97,-58,-29,31,62,109])
    validar([destino,cercano,lejano])
    const preguntas=[...cercano,...lejano]
    if(k===2) assert(destino.some(([x,y])=>y!==gan*base(x-despl,0)+sesgo))
    bloques.push({id,tipo:i<8?'ordinaria':'compuesta',familia,modo,despl,gan,sesgo,origen,distractor,otra:otra[0],destino,preguntas})
  }
}
const retos=[]
function duelo(nombre,xs,us,f,g){
  const inicio=pares(xs,f)
  assert.deepEqual(inicio,pares(xs,g))
  validar([inicio,pares(us,f)]); validar([inicio,pares(us,g)])
  const opciones=us.map(x=>[x,f(x),g(x)])
  assert(opciones.some(([,y,z])=>y===z)&&opciones.filter(([,y,z])=>y!==z).length>=2)
  retos.push({id:'E'+String(retos.length+1).padStart(2,'0'),nombre,inicio,opciones})
}
const enteros=[0,1,2,3,4,5,6,7], mixtos=[-3,-2,-1,0,1,2,3,4]
duelo('signo',enteros,[8,-4,11,-1,18,-7],x=>2*x+1,x=>2*a(x)+1)
duelo('saturacion',mixtos,[5,-10,14,6,12,8],x=>x-3,x=>Math.min(6,x)-3)
duelo('vuelta',enteros,[13,8,11,-5,9,15],x=>x,x=>r(x,10))
duelo('escalon',enteros,[8,9,11,-5,20,17],x=>d(x,4),x=>Math.min(2,d(x,4)))
duelo('paridad',[-8,-6,-4,-2,0,2,4,6],[-3,9,12,-10,1,8],x=>x*x,x=>x*x+r(x,2))
duelo('multiplo',[-7,-5,-4,-2,-1,1,2,4],[-6,6,8,10,15,16],x=>x+2,x=>x+2+Number(r(x,3)===0))
duelo('redondeo',enteros,[-1,9,-4,11,-8,-5],x=>d(x,4),x=>Math.trunc(x/4)||0)
duelo('polinomio',[-2,-1,0,1,2],[-3,9,4,-7,3,8],x=>x*x+2,x=>x*x+2+(x+7)*(x-9)*x*(x*x-1)*(x*x-4))
duelo('reflexion',enteros,[8,-6,12,-5,10,9],x=>r(x,9),x=>zig(x,8))
duelo('ciclos',[-8,-6,-3,-2,0,2,3,8],[7,-12,9,6,-9,11],x=>r(x,2),x=>r(x,2)*Number(r(x,3)===0))
duelo('digitos',enteros,[11,8,20,13,9,16],x=>r(x,10),x=>r(x,10)+d(x,10))
duelo('potencias',mixtos,[6,5,-5,7,-9,8],x=>x**3,x=>x**3+p(a(x)-5)**3)
duelo('arco',mixtos,[10,6,-6,9,5,8],x=>a(x),x=>a(a(x)-6)*(-1)+6)
duelo('progresion',[-9,-6,-3,0,3,6,9,12],[5,17,15,24,-1,7],x=>d(x,3),x=>Math.ceil(x/3)||0)
duelo('ventana',enteros,[-4,11,12,-3,9,8],x=>2*r(x,3),x=>2*r(x,3)+Number(x>=9&&x<=12))
duelo('cocientes',[-6,-4,-3,-1,0,2,3,5],[-8,10,7,9,6,-7],x=>d(x,3),x=>d(x+1,3)-Number(r(x,3)===2)+Number(r(x,3)===1))
writeFileSync('reserva.json',JSON.stringify({bloques,retos})+'\n')
