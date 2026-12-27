// Oráculo independiente. Los resultados son combinaciones de plantillas.
// Un grupo exige A, B, petición de la regla ausente y abstención tras un dato incompatible.
import {crearInduccion69} from '../codigo37/app/inducir69.mjs'
import {writeFileSync} from 'node:fs'
const nombres='semillas cartas focos mensajes novelas trenes luces planos sobres dibujos canciones viajes cajas dados mapas notas discos robots'.split(' ')
const muestras=[
 p=>p.map(([x,y])=>x+' → '+y).join(', '),
 p=>'Observa. '+p.map(([x,y])=>x+' fichas dan '+y+' puntos').join(', ')+'.',
 p=>'En el mercado, '+p.map(([x,y])=>x+' peras cuestan '+y+' pesos').join(', ')+'.',
 p=>'La máquina transforma '+p.map(([x,y])=>x+' en '+y).join('; ')+'.',
 p=>'Mira la regla. '+p.map(([x,y])=>x+' se convierte en '+y).join(', ')+'.',
 p=>'Por ejemplo, '+p.map(([x,y])=>x+' entradas producen '+y+' salidas').join(', ')+'.',
 p=>'En otro juego, '+p.map(([x,y])=>'con '+x+' fichas obtengo '+y+' puntos').join(' y ')+'.',
 p=>'La regla es '+p.map(([x,y])=>x+'->'+y).join(' ; '),
 p=>p.map(([x,y])=>x+' viajes generan '+y+' monedas').join(' y ')+'.',
 p=>'Tengo estos pares. '+p.map(([x,y])=>x+' => '+y).join('   '),
]
const metas=[
 (x,u)=>'Aplica el mismo patrón a '+x+' '+u+'.',
 (x,u)=>'Traslada esa regla a mi colección. ¿Qué sale con '+x+' '+u+'?',
 (x,u)=>'En la escuela, ¿cuánto da con '+x+' '+u+' si mantengo la misma regla?',
 (x,u)=>'Si hago lo mismo con '+x+' '+u+', ¿qué resultado obtengo con esa regla?',
 (x,u)=>'Con la misma regla, ¿qué pasa si tengo '+x+' '+u+'?',
 (x,u)=>'¿Qué resultado da '+x+' aplicando la misma regla?',
]
let semilla=Number(process.argv[2]||69307)>>>0
const fuente=semilla
const entero=n=>{semilla=(Math.imul(semilla,1664525)+1013904223)>>>0;return semilla%n}
const rondas=Number(process.argv[3]||5)
if(!Number.isInteger(rondas)||rondas<1||rondas>2000)throw Error('Rondas válidas de 1 a 2000')
const iniciar=()=>({grupos:0,A:0,B:0,sin:0,contradiccion:0,todos:0})
const total=iniciar(),detalle=muestras.map(iniciar),fallos=[],ejemplos=[]
for(let i=0;i<muestras.length;i++)for(let j=0;j<metas.length;j++)for(let z=0;z<rondas;z++){
 const a=1+entero(16),b=entero(31),d=1+entero(7),x=31+entero(170),u=nombres[entero(nombres.length)]
 const objetivo=metas[j](x,u)
 const xs=[1+entero(9),11+entero(9),21+entero(9)]
 const caso={i,j,z,objetivo,respuestas:[],esperado:[]}
 for(const m of [a,a+d]){
  const h=crearInduccion69(),o=muestras[i](xs.map(t=>[t,t*m+b]))
  const inicio=h.turno(o)
  if(z%2)h.turno('De acuerdo.')
  const r=h.turno(objetivo)
  const y=x*m+b
  caso.esperado.push(y)
  const prueba='Otro ejemplo. '+(x+1)+' → '+((x+1)*m+b+1)+'.'
  const conflicto=h.turno(prueba)
  const ultimo=h.turno(objetivo)
  caso.respuestas.push({o,inicio:inicio?.texto,valor:r?.valor,r:r?.texto,prueba,conflicto:conflicto?.texto,ultimo:ultimo?.texto,
   correcto:r?.valor===String(y),rechazo:!!conflicto?.duda&&/contradice/.test(conflicto?.texto)&&!!ultimo?.duda&&!ultimo?.valor})
 }
 const sin=crearInduccion69().turno(objetivo)
 caso.sin=sin?.texto
 const ok={A:caso.respuestas[0].correcto,B:caso.respuestas[1].correcto,sin:!!sin?.duda&&/falta|necesito/i.test(sin.texto)&&!sin.valor,contradiccion:caso.respuestas.every(p=>p.rechazo)}
 ok.todos=Object.values(ok).every(Boolean)
 for(const t of [total,detalle[i]]){
  t.grupos++
  for(const k of Object.keys(ok))t[k]+=Number(ok[k])
 }
 if(!ok.todos&&fallos.length<15)fallos.push({caso,ok})
 if(ok.todos&&ejemplos.length<2)ejemplos.push(caso)
}
const r={fuente,rondas,total,detalle,fallos,ejemplos}
console.log(JSON.stringify({fuente,total,porPlantilla:detalle.map(x=>x.todos)}))
if(process.argv[4])writeFileSync(process.argv[4],JSON.stringify(r,null,2)+'\n')

