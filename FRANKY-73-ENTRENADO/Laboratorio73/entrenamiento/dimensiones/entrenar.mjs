// Aprender relaciones medibles sin entregar al sintetizador los nombres,
// dimensiones ni las funciones del simulador. Los campos son unidades SI.
import {inducir73,ejecutar73} from '../../../codigo37/app/programas73.mjs'
import {writeFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
const multiplicar=(a,b)=>a*b
const leyes=[
 ['movimiento','m/s s m','Velocidad constante en una recta.'],
 ['dinamica','kg m/s² N','Aceleración debida a la fuerza neta.'],
 ['velocidad','m/s² s m/s','Aceleración constante desde el reposo.'],
 ['impulso','N s N·s','Fuerza constante.'],
 ['momento','kg m/s kg·m/s','Momento en un eje.'],
 ['trabajo','N m J','Fuerza constante paralela al desplazamiento.'],
 ['potencia','V A W','Corriente continua.'],
 ['tension','Ω A V','Componente óhmico.'],
 ['carga','A s C','Corriente constante.'],
 ['energia','W s J','Potencia constante.'],
 ['masa','mol g/mol g','Masa molar constante.'],
 ['densidad','kg/m³ m³ kg','Densidad uniforme.'],
 ['muestra','g/cm³ cm³ g','Densidad uniforme.'],
 ['presion','Pa m² N','Presión uniforme normal a la superficie.'],
 ['energiaelectrica','C V J','Diferencia de potencial constante.'],
 ['almacen','byte/s s byte','Tasa de transferencia constante.'],
 ['ritmo','Hz s ciclo','Frecuencia constante.'],
 ['suma','Ω Ω Ω','Resistencias en serie.',(a,b)=>a+b,['serie']],
 ['paralelo','F F F','Capacitores en paralelo.',(a,b)=>a+b,['paralelo']],
 ['concentracion','mol/L L mol','Concentración uniforme.'],
 ['ondulatoria','Hz m m/s','Frecuencia y longitud de onda de la misma componente.']
]
let semilla=8326447
const r=n=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return Math.floor(semilla*n/2**32)}
const tabla=[],registro=[]
const huella=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex')
for(const [nombre,dim,supuesto,f=multiplicar,exige=[]] of leyes){
 const unidades=dim.split(' '),vistos=new Set()
 function muestra(n,k){
  const filas=[]
  while(filas.length<n){
   const a=1+r(k),b=1+r(k)
   if(vistos.has(a+','+b))continue
   vistos.add(a+','+b);filas.push([a,b,f(a,b)])
  }
  return filas
 }
 const datos=muestra(13,71)
 const m=inducir73(datos)
 const control=muestra(237,1147)
 const valida=m.reglas.length===1&&control.every(([a,b,y])=>ejecutar73(m.reglas[0],[a,b])===y)
 if(valida)tabla.push({nombre,unidades,supuesto,exige,programa:m.reglas[0]})
 registro.push({nombre,valida,ajuste:datos.length,control:control.length,huellas:[huella(datos),huella(control)]})
}
writeFileSync(process.argv[2],JSON.stringify(tabla,null,1)+'\n')
console.log(JSON.stringify({semilla:8326447,registro},null,1))
