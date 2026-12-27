import { writeFileSync } from 'node:fs'
import assert from 'node:assert/strict'

let semilla = 0x13e7af93
function azar(n) {
  semilla ^= semilla << 13
  semilla ^= semilla >>> 17
  semilla ^= semilla << 5
  return (semilla >>> 0) % n
}
function barajar(a) {
  for (let i=a.length-1;i>0;i--) {
    const j=azar(i+1)
    ;[a[i],a[j]]=[a[j],a[i]]
  }
  return a
}
const {abs,min,max,floor,sign}=Math
const mod = (x,m) => ((x%m)+m)%m
const mediana=(...xs)=>xs.sort((a,b)=>a-b)[1]
const digitos=x=>[...String(abs(x))].reduce((s,c)=>s+Number(c),0)
const mcd=(x,y)=>y?mcd(y,x%y):abs(x)
// Los perfiles fijan solo las filas de arranque. N usa entradas mixtas,
// P fuerza entradas positivas, D las iguala, Z anula la última y C las ordena.
const leyes=[
 ['traslacion','N',x=>x-8],
 ['escala_invertida','P',x=>-3*x+2],
 ['cuadrado_desplazado','N',x=>(x-2)**2],
 ['valor_absoluto','P',x=>abs(x)],
 ['cociente_inferior','N',x=>floor((x+2)/3)],
 ['diente_invertido','P',x=>abs(mod(x+2,8)-4)],
 ['suma_digital','N',x=>digitos(x)],
 ['pulso','P',x=>x%2===0?x+1:1-x],
 ['suma','D',(x,y)=>x+y],
 ['diferencia','N',(x,y)=>x-y],
 ['producto','N',(x,y)=>x*y],
 ['distancia','C',(x,y)=>abs(x-y)],
 ['techo','C',(x,y)=>max(x,y)],
 ['peso_fijo','N',(x,y)=>2*x-3*y+7],
 ['divisor','D',(x,y)=>mcd(x,y)],
 ['peldaños','N',(x,y)=>floor(x/(1+abs(y)))],
 ['suma_triple','Z',(x,y,z)=>x+y+z],
 ['producto_y_sesgo','N',(x,y,z)=>x*y+z],
 ['central','C',(x,y,z)=>mediana(x,y,z)],
 ['direccion','N',(x,y,z)=>x+sign(y-x)*abs(z)],
 ['mezcla','Z',(x,y,z)=>x*(1-z)+y*z],
 ['rango','N',(x,y,z)=>max(x,y,z)-min(x,y,z)],
 ['interruptor','P',(x,y,z)=>z<0?x:y],
 ['balance','N',(a,b,c,d)=>a+b-c-d],
 ['area_orientada','D',(a,b,c,d)=>a*d-b*c],
 ['proyeccion','N',(a,b,c,d)=>a*c+b*d],
 ['dos_tramos','C',(a,b,c,d)=>abs(b-a)+abs(d-c)],
 ['filtro','N',(a,b,c,d)=>max(min(a,b),min(c,d))],
 ['tension','Z',(a,b,c,d)=>sign(a-b)*max(0,abs(c-d)-2)],
 ['reloj','N',(a,b,c,d)=>mod(a+2*b-c,abs(d)+2)]
]
const panel=leyes.map(([id,perfil,f],i)=>{
  const n=f.length
  const usadas=new Set()
  function extraer(k,crear){
    const xs=[]
    for (let t=0;xs.length<k;t++) {
      assert(t<1000)
      const x=crear(), key=JSON.stringify(x)
      if (!usadas.has(key)) {usadas.add(key); xs.push(x)}
    }
    return xs
  }
  const vector=fn=>Array.from({length:n},fn)
  const mixto=()=>vector(()=>azar(25)-12)
  const inicio=extraer(i%4<2?3:4,()=>{
    const v=mixto()
    if(perfil==='P')return v.map(x=>1+abs(x))
    if(perfil==='D')return v.fill(v[0])
    if(perfil==='Z')v[n-1]=0
    if(perfil==='C')v.sort((a,b)=>a-b)
    return v
  })
  const reserva=barajar([
    ...extraer(6,mixto),
    ...extraer(3,()=>vector(()=>13+azar(18))),
    ...extraer(3,()=>vector(()=>-13-azar(18)))
  ])
  const consultas=[
    ...extraer(3,mixto),
    ...extraer(2,()=>vector(()=>-31-azar(42))),
    ...extraer(2,()=>vector(()=>31+azar(42))),
    ...extraer(1,()=>vector(()=> (azar(2)?1:-1)*(100+azar(800))))
  ]
  function etiqueta(x){
    const y=f(...x)
    assert(x.every(a=>Number.isSafeInteger(a)&&abs(a)<1e6))
    assert(Number.isSafeInteger(y)&&abs(y)<1e12)
    return y===0?0:y
  }
  return {id,n,perfil,inicio:inicio.map(x=>[...x,etiqueta(x)]),reserva,consultas,
          respuestasReserva:reserva.map(etiqueta),respuestasConsulta:consultas.map(etiqueta)}
})
writeFileSync('oraculos.json',JSON.stringify(panel,null,2)+'\n')
