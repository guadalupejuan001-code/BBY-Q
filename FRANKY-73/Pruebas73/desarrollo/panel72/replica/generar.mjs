// Banco Cauce. Los índices y etiquetas sólo se usan en la evaluación externa.
import {writeFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const piso=Math.floor, abs=Math.abs, resto=(x,d)=>x-d*piso(x/d)
const triangular=x=>x*(x+1)/2
const leyes=[
 ['Tarifa de pórtico',(x,k)=> (k+3)*x-17],
 ['Vigas acumuladas',(x,k)=> triangular(x+2)-k*x+4],
 ['Lastre de proa',(x,k)=> x**3-(k+3)*x+2],
 ['Tensión de amarras',(x,k)=> (k+2)*abs(x-2)+x],
 ['Rebose de canal',(x,k)=> x+Math.max(0,x+3)*(k+1)],
 ['Rueda de compuertas',(x,k)=> resto(x+3,k+4)],
 ['Cubetas por turno',(x,k)=> piso((x-2)/(k+3))],
 ['Pago por tandas',(x,k)=> 3*x-(k+3)*piso((x+1)/4)],
 ['Cinta reversible',(x,k)=> x*(1-2*resto(x,2))+k*resto(x,2)],
 ['Carriles del muelle',(x,k)=> (1+resto(x,3))*x-k*resto(x,3)],
 ['Eco de boyas',(x,k)=> abs(resto(x+1,2*(k+3))-(k+3))],
 ['Pulso de salmuera',(x,k)=> 2*x+(resto(x+3,k+4)===0?9:0)],
 ['Frentes de escamas',(x,k)=> triangular(piso((x+k)/3))+resto(x,3)],
 ['Doble torno',(x,k)=> resto(x,4)*(k+1)-resto(x+3,5)],
 ['Umbral de esclusa',(x,k)=> Math.min(k+5,Math.max(-k-2,x-1))**2+x],
 ['Dientes del ancla',(x,k)=> (abs(x+k).toString(2).split('1').length-1)*(k+4)+x]
]
const casos=[]
for(const [i,[familia,ley]] of leyes.entries()){
 for(const [j,[s,h,a,b,u,v]] of [[1,0,2,15,0,1],[1,3,-1,27,11,2],[-1,-2,3,-19,-13,3]].entries()){
   const k=j+1
   // La segunda y tercera codificación cambian el cero de registro y la orientación o la unidad.
   const f=x=>v*ley(x,k)+u
   const g=x=>a*ley(s*x+h,k)+b
   const destino=[-9,-4,0,3,10].map(x=>[x,g(x)])
   const consultas=[-23,-19,-16,-13,-11,-10,-8,-7,-6,-5,-3,-2,-1,1,2,4,5,6,7,8,9,11,13,16,19,23].map(x=>[x,g(x)])
   const fuente=Array.from({length:64},(_,p)=>p-32)
   const origen=fuente.map(x=>[x,f(x)])
   const distractor=fuente.map(x=>[x,v*leyes[(i+7)%leyes.length][1](x,k)+u])
   for(const pares of [origen,distractor,[...destino,...consultas]]){
     assert.equal(new Set(pares.map(([x])=>x)).size,pares.length)
     for(const [x,y] of pares)assert(Number.isSafeInteger(x)&&abs(x)<=1e6&&Number.isSafeInteger(y)&&abs(y)<=1e12)
   }
   assert.notDeepEqual(origen,distractor)
   casos.push({id:casos.length+1,familia,codificacion:k,origen,distractor,destino,consultas})
 }
}
assert.equal(casos.length,48)
writeFileSync('reserva.json',JSON.stringify(casos,null,1)+'\n')
