// Desarrollo reproducible. Las palabras inventadas se generan únicamente
// en este proceso. Ni el generador ni los resultados se importan al motor.
import {eleccionDialogo73 as leer} from '../../../codigo37/app/eleccionDialogo73.mjs'
const familias={},vistas=new Map()
function medir(familia,h,q,esperado){
 const caso=JSON.stringify([h,q])
 if(vistas.has(caso)){
  if(vistas.get(caso)!==esperado)throw Error('Dos oráculos distintos para la misma entrada')
  return
 }
 vistas.set(caso,esperado)
 const fs=h.map((s,i)=>({s,i:i+1,j:1})),r=leer(q,fs)
 const z=familias[familia]??={aciertos:0,errores:0,omisiones:0,rechazos:0,afirmacionesSinDato:0}
 if(esperado===null)z[r?.valor?'afirmacionesSinDato':'rechazos']++
 else z[r?.valor===esperado?'aciertos':r?.valor?'errores':'omisiones']++
}
const letras='bcdfghjklmnpqrs'
for(let n=0;n<64;n++){
 const palabra=i=>'zu'+letras[n%8]+'a'+letras[Math.floor(n/8)+i]+'i'
 const nombres=[0,1].map(i=>'F'+palabra(i))
 const cosas=[2,3].map(palabra)
 const etiquetas=[4,5].map(palabra)
 for(const j of [0,1])for(const k of [0,1]){
  const [a,b]=nombres
  const opciones=[a+' y '+b+' pueden asistir']
  const seleccion=nombres[j]+' no, el otro'
  medir('descarte',[...opciones,seleccion],'¿Quién va?',nombres[1-j])
  medir('descarte',opciones,'¿Quién va?',null)
  const h=['El '+cosas[0]+' viene en el recipiente '+etiquetas[k]+' y el '+cosas[1]+' en el '+etiquetas[1-k]]
  const actor=elige=>nombres[elige]+' escogió el '+etiquetas[elige]
  const q='¿Qué va a comer '+nombres[j]+'?'
  medir('actor',[...h,actor(0),actor(1)],q,cosas[j^k])
  medir('actor',[...h,actor(1-j)],q,null)
  const mia=[...h,'Elijo el '+etiquetas[j]]
  const consulta='¿Qué voy a comer?'
  medir('rectificación',[...mia,'No, mejor el '+etiquetas[1-j]],consulta,cosas[1-(j^k)])
  medir('rectificación',[...mia,'El '+etiquetas[j]+' se ha agotado'],consulta,null)
  const salida=['La salida será en la puerta '+(n*2+10+j),'Han anunciado un cambio de puerta']
  const destino=String(n+190+k)
  medir('sustitución',[...salida,'Ahora es la '+destino],'¿A qué puerta voy?',destino)
  medir('sustitución',salida,'¿A qué puerta voy?',null)
 }
}
console.log(JSON.stringify({uso:'desarrollo sintético del módulo aislado, sin duplicados exactos',familias},null,2))
