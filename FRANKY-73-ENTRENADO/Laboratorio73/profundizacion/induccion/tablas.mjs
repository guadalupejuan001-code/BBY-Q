// Generación local. Las salidas se calculan sin usar el intérprete del motor.
const residuo=(a,b)=>a-b*Math.floor(a/b)
export function* tablas(entrenar){
 let semilla=entrenar?7377101:7377203
 const azar=n=>Math.floor(n*((semilla=(Math.imul(semilla,1664525)+1013904223)>>>0)/4294967296))
 const signo=()=>azar(2)?1:-1,coef=()=>signo()*(2+azar(6))
 const familias=entrenar?['afin','cuadratica','corte','mixta','piso','resto','puerta','combinada','fuera']:
  ['afin','cuadratica','corte','mixta','piso','resto','puerta','combinada','fuera','bits','extremos','desplazado']
 for(const familia of familias)for(let n=1;n<=(entrenar?3:4);n++)for(let i=0;i<(entrenar?280:30);i++){
  const w=Array.from({length:n},coef),b=signo()*(3+azar(49)),d=2+azar(10),e=2+azar(10)
  const j=azar(n),k=(j+1)%n
  const f=x=>{
   const a=x[j],t=x[k],u=x[(j+2)%n],v=x[(j+3)%n]
   const s=x.reduce((r,x,h)=>r+x*w[h],b),z=x.reduce((r,x,h)=>r+x*(h%2?-1:1),0)
   switch(familia){
    case 'afin':return s
    case 'cuadratica':return s+w[j]*a*(entrenar?a:t)
    case 'corte':return entrenar?Math.abs(b+a):Math.min(b,Math.abs(a-t)+d)
    case 'mixta':return entrenar?w[j]*Math.abs(a)+t+b:w[j]*Math.max(a,t)+w[k]*Math.abs(u-v)+b
    case 'piso':return Math.floor((entrenar?z:z+t)/d)
    case 'resto':return residuo(entrenar?z:z-a+u+b,d)
    case 'puerta':return entrenar?(a<0?w[j]*t+b:u):(a<t?u+d:w[k]*v)
    case 'combinada':return Math.floor((entrenar?t:Math.abs(t))/e)+residuo(a,d)
    case 'fuera':return (a+b)**3+Math.min(3,t)+u
    case 'bits':return n===1?a^Math.floor(a/e):(a|u)^(t&v)
    case 'extremos':return Math.max(...x)-Math.min(...x)+b
    case 'desplazado':return residuo(a,Math.abs(t)+(1+d%6))
   }
  }
  const tam=entrenar?n+2+azar(11):i%2?n+4:18
  const positivo=entrenar&&azar(5)===0
  const muestra=[],vistos=new Set()
  while(muestra.length<tam+8){
   const control=muestra.length>=tam
   const r=control?199:entrenar?20:41
   const x=Array.from({length:n},()=>!control&&positivo?azar(r+1):azar(2*r+1)-r)
   if(vistos.has(x.join(',')))continue
   vistos.add(x.join(','))
   muestra.push([...x,f(x)])
  }
  yield {familia,n,ajuste:muestra.slice(0,tam),pruebas:muestra.slice(tam)}
 }
}
