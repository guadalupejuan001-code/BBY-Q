// Desde FRANKY-60: node Laboratorio60/composiciones.mjs [semilla] [entrada]
// El oráculo genera todos los casos antes de abrir la CLI. No importa el motor.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {correr} from './lotes.mjs'

const semilla=Number(process.argv[2]??602491)
const entrada=process.argv[3]||'codigo37/app/reverse.mjs'
assert(Number.isInteger(semilla)&&semilla>=0&&semilla<=0xffffffff)
let estado=semilla
function azar(n){
 estado=(Math.imul(estado,1664525)+1013904223)>>>0
 return Math.floor(estado/4294967296*n)
}
function mezclar(xs){
 for(let i=xs.length-1;i>0;i--){
  const j=azar(i+1),temp=xs[j]
  xs[j]=xs[i];xs[i]=temp
 }
 return xs
}
const nombres=mezclar(['navi','zulo','mira','seno','dari','vepi','kuro','neri','juno','roli']
 .flatMap(inicio=>['mo','va','ni','lo','ru','te','sa','pi'].map(fin=>inicio+fin)))
const usadas=new Set()
const valor=({a,b,c},x)=>(a*x+b)*x+c
const mostrar=pares=>pares.map(({x,y})=>x+'→'+y).join(', ')
function leccion(nombre,coef){
 const pares=[1,2,3].map(x=>({x,y:valor(coef,x)}))
 const controles=[4,5].map(x=>({x,y:valor(coef,x)}))
 const turnos=['Aprende la regla '+nombre+': '+mostrar(pares),...controles.map(({x,y})=>'Para '+x+' da '+y)]
 return {nombre,coef,pares,controles,turnos}
}
function funcion(cuadratica){
 return cuadratica?{a:1+azar(2),b:1+azar(5),c:1+azar(9)}:{a:0,b:2+azar(6),c:1+azar(10)}
}
function crear(_,i){
 const familia=['dos afines','mixta','dos cuadráticas'][i%3]
 const inversa=i%2===1
 // El lugar de la cuadrática mixta cambia independientemente del orden de aplicación.
 const primeraCuad=i%3===2||(i%3===1&&Math.floor(i/2)%2===0)
 const segundaCuad=i%3===2||(i%3===1&&!primeraCuad)
 for(let intento=0;intento<1000;intento++){
  const coef=[funcion(primeraCuad),funcion(segundaCuad)]
  const claves=coef.map(k=>JSON.stringify(k))
  if(claves[0]===claves[1]||claves.some(k=>usadas.has(k)))continue
  const [f,g]=inversa?[coef[1],coef[0]]:coef
  const xs=mezclar(Array.from({length:11},(_,j)=>6+j)).slice(0,5)
  if(i%4>=2)xs[4]*=-1
  const datos=xs.map(x=>{
   const intermedio=valor(f,x)
   return {x,intermedio,y:valor(g,intermedio)}
  })
  if(datos.some(({intermedio,y})=>Math.abs(intermedio)<6||Math.abs(y)>1e6))continue
  if(new Set(datos.map(t=>t.y)).size<5)continue
  const pares=datos.slice(0,3).map(({x,y})=>({x,y}))
  const reservadas=datos.slice(3)
  // Descartar tablas indistinguibles entre las dos reglas simples y las cuatro
  // composiciones de longitud dos. Ninguna respuesta del chat interviene aquí.
  const rutas=[[f],[g],[f,f],[g,g],[f,g],[g,f]]
  const compatibles=rutas.filter(ruta=>pares.every(({x,y})=>ruta.reduce((z,h)=>valor(h,z),x)===y))
  if(compatibles.length!==1)continue
  if(reservadas.some(({x,y})=>valor(f,valor(g,x))===y))continue
  claves.forEach(k=>usadas.add(k))
  const reglas=coef.map(k=>leccion(nombres.pop(),k))
  const ruta=reglas.map(t=>t.nombre)
  if(inversa)ruta.reverse()
  const consultas=[mostrar(pares)+'. ¿Para '+reservadas[0].x+'?', '¿Y con '+reservadas[1].x+'?']
  return {id:i+1,familia,orden:inversa?'inverso':'directo',reglas,ruta,pares,consultas,reservadas}
 }
 throw Error('No pude generar el caso '+(i+1))
}

const muestra=Array.from({length:30},crear)
const huella=createHash('sha256').update(JSON.stringify(muestra)).digest('hex')
// Cada brazo empieza en procesos separados con hogares temporales. /nuevo
// separa casos y nunca se guarda una regla. No se confirma la primera reserva.
const opciones={lote:10,paralelo:3}
const sin=await correr(entrada,muestra.map(c=>c.consultas),opciones)
const con=await correr(entrada,muestra.map(c=>[...c.reglas.flatMap(r=>r.turnos),...c.consultas]),opciones)

function evaluar(c,respuestas){
 return c.reservadas.map(({x,intermedio,y},j)=>{
  const respuesta=respuestas[j]
  // Leer el pronóstico declarado. Un número en la explicación no es un acierto.
  const m=respuesta.match(/^(?:Predigo\s+)?([−-]?\d+(?:[.,]\d+)?)(?=\.(?:\s|$)|\s|$)/u)
  const predicho=m?Number(m[1].replace('−','-').replace(',','.')):null
  const resultado=predicho===null?'abstencion':predicho===y?'exacto':'error'
  const pasos=c.ruta[0]+'('+x+') = '+intermedio+', luego '+c.ruta[1]+'('+intermedio+') = '+y+'.'
  return {respuesta,predicho,resultado,pasosExactos:respuesta.includes(pasos)}
 })
}
const casos=muestra.map((c,i)=>{
 const reglas=c.reglas.map((r,j)=>{
  const respuestas=con[i].slice(3*j,3*j+3)
  const contrastes=r.controles.map(({x,y},k)=>respuestas[k].includes('Para x = '+x+' predigo '+y+'.')&&
   respuestas[k+1].includes('Para '+x+' predije '+y+' y coincide con tu dato.'))
  return {...r,respuestas,contrastes}
 })
 return {...c,reglas,sinLecciones:evaluar(c,sin[i]),conLecciones:evaluar(c,con[i].slice(6))}
})
function resumenBrazo(lista,brazo){
 const resultados=lista.flatMap(c=>c[brazo])
 const contar=t=>resultados.filter(r=>r.resultado===t).length
 return {predicciones:resultados.length,exactos:contar('exacto'),abstenciones:contar('abstencion'),errores:contar('error'),
  pasosExactos:resultados.filter(r=>r.pasosExactos).length,
  casosCompletos:lista.filter(c=>c[brazo].every(r=>r.resultado==='exacto')).length}
}
function comparar(lista){
 return {casos:lista.length,sinLecciones:resumenBrazo(lista,'sinLecciones'),conLecciones:resumenBrazo(lista,'conLecciones')}
}
const agrupar=campo=>Object.fromEntries([...new Set(casos.map(c=>c[campo]))].map(k=>[k,comparar(casos.filter(c=>c[campo]===k))]))
const controles=casos.flatMap(c=>c.reglas.flatMap(r=>r.contrastes))
const resumen={...comparar(casos),controles:controles.length,controlesAcertados:controles.filter(Boolean).length,
 porOrden:agrupar('orden'),porFamilia:agrupar('familia')}
console.log(JSON.stringify({semilla,entrada,node:process.version,sha256Muestra:huella,
 formula:'a·x² + b·x + c',criterio:'Dos predicciones en turnos sucesivos sin revelar los resultados. Se puntúa el número anunciado al inicio. Sin predicción numérica se registra abstención. Los pasos se cotejan por separado.',
 resumen,casos},null,2))
