const resto = (n,p) => ((n % p) + p) % p
const unos = n => n.toString(2).replaceAll('0','').length
function orden2(n) {
  let k=0
  while(n>0 && n%2===0){k++; n/=2}
  return k
}
// Para cada columna se fijan parámetros diferentes. Todas las leyes son enteras.
export function familias(j) {
  const a=[2,3,5,7][j], b=[5,-7,4,-3][j], h=[1,3,2,5][j]
  const p=[13,17,19,23][j], q=[5,7,8,9][j], r=[-2,3,-1,2][j], c=[17,-13,23,-19][j]
  return [
    ['rampa_modular', x=>a*resto(b*x+h,p)+h*x, (f,x)=>r*f(x)+c],
    ['escalera', x=>a*Math.floor((x+h)/q)+b*x-h, (f,x)=>f(x)+r*x+c],
    ['triangulo', x=>a*Math.abs(resto(x+h,2*q)-q)+b*x, (f,x)=>r*f(x)+h*x+c],
    ['cuadraticas_alternas', x=>x%2 ? b*x*x+h*x+a : a*x*x-b*x-h, (f,x)=>f(x)+r*x*x+c],
    ['tres_carriles', x=> (a+b*(x%3))*Math.floor(x/3)+h*(x%3)**2, (f,x)=>f(x+h)+c],
    ['bits', x=>a*unos(x)+b*x, (f,x)=>r*f(x)+c],
    ['orden_binario', x=>a*orden2(x+1)+h, (f,x)=>f(x)**2+b],
    ['ondas_superpuestas', x=>a*(x%4)+b*resto(x+h,5), (f,x)=>f(x)+r*x+c],
    ['resto_cuadratico', x=>resto(a*x*x+b*x+h,p), (f,x)=>-f(x+h)+c],
    ['cubica', x=>a*x**3+b*x*x+h*x+c, (f,x)=>r*f(x)+h*x*x+b*x],
    ['raiz_entera', x=>Math.floor(Math.sqrt(a*x+h))+b*x, (f,x)=>f(2*x+1)+c],
    ['recurrencia_modular', x=>{
      let u=h,v=a
      for(let i=0;i<x;i++) [u,v]=[v,resto(u+v,p)]
      return u
    }, (f,x)=>r*f(x)+c]
  ]
}
