import {investigar,evaluar} from '../codigo37/app/laboratorio71.mjs'
import {hilo71} from '../codigo37/app/hilo71.mjs'
import {createHash} from 'node:crypto'
const salida={}
function caso(k,ok){const f=salida[k]??={n:0,bien:0};f.n++;f.bien+=+!!ok}
for(let i=0;i<10000;i++){
 const s=createHash('sha256').update('cura-'+i).digest('hex').replace(/\d/g,x=>'rstuvwxyzn'[x])
 const [a,b,c,d,e,f]=s.match(/.{8}/g)
 const t=hilo71({},()=>{})
 t(a+' puso el '+b+' en la '+c+'.')
 t('Sin que ella lo viera lo pasé al '+d+'.')
 t('Mientras ella estaba fuera lo moví al '+e+'.')
 caso('doble_movimiento',t('¿Dónde piensa '+a+' que está el '+b+'?')?.includes(c)&&t('¿Dónde está ahora el '+b+'?')?.includes(e))
 caso('persona_diferente',t('¿Dónde cree '+f+' que está el '+b+'?')?.startsWith('Falta'))
 const u=hilo71({},()=>{})
 u('Quien da es '+f)
 u('Quien recibe es '+e)
 u(a+' le entregó un cuaderno a '+b)
 u('Más tarde '+c+' recibió una llave de '+d)
 caso('voz_inversa',u('¿Quién fue '+e+'?')?.startsWith(c[0].toUpperCase()+c.slice(1)+' ')&&u('¿Quién fue '+f+'?')?.toLowerCase().startsWith(d+' '))
 const v=hilo71({},()=>{})
 v('Planeaba pedir un '+a+' pero terminé pidiendo un '+b)
 v('Corrijo, mi plan era un '+c)
 caso('correccion_plan',v('¿Qué planeaba pedir?')?.includes(c)&&v('¿Qué pedí?')?.includes(b))
 const x=i%29-14,y=i%7-3,k=i%19-9
 const sensor=n=>n*y+k+(n===x?1:0)
 const r=investigar(sensor)
 caso('anomalia_movil',!r.modelo||evaluar(r.modelo,x)===sensor(x))
 const salto=n=>n*y+k+(n>25+i%60?100:0)
 const z=investigar(salto)
 caso('extrapolacion_a_100',!z.modelo||evaluar(z.modelo,100)===salto(100))
}
console.log(JSON.stringify(salida))
