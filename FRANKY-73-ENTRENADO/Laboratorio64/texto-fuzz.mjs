// Diseño dirigido de pruebas. Los resultados se forman con las cadenas de origen.
import {sesion64} from '../codigo37/app/dialogo64.mjs'
import {azar30} from '../codigo37/app/ejercicios30.mjs'
import {writeFileSync} from 'node:fs'
const semilla=Number(process.argv[2]||64527),azar=azar30(semilla)
const muestra=a=>a[azar(a.length)]
const letras='aeiíóúaeBNYLCzmwpÑfghyjüñQ'
const secuencia=()=>Array.from({length:3+azar(10)},()=>muestra(letras)).join('')
const grupos={},vistos=new Set(),fallos=[]
let k=0
function probar(familia,qs,valor,validar){
 const huella=JSON.stringify(qs)
 if(vistos.has(huella))return
 vistos.add(huella)
 const h=sesion64()
 const respuestas=qs.map(q=>h.turno(q,{},false))
 const r=respuestas.at(-1),f=grupos[familia]??={n:0,bien:0}
 f.n++;k+=qs.length
 const hecho=h.detalle()
 if(validar(r)&&hecho?.estado==='comprobado'&&hecho.prueba)f.bien++
 else fallos.push({familia,turnos:qs,respuestas,valor,estado:hecho?.estado})
}
for(let i=0;i<240;i++){
 const x=secuencia(),y=secuencia(),w=[x,y,muestra(['ChatGPT','agente','X','capitán','FRANKY','Pirata'])],s=w.join(' '),cita=muestra(['«»','“”','""'])
 const t=cita[0]+s+cita[1],f=muestra(['','Bro, ','Oye Franky, ','Pz '])
 const cuenta=(fam,q,v)=>probar(fam,q,v,r=>parseInt(r,10)===v)
 cuenta('letras',[f+'¿Cuántas letras hay en '+t+'?'],s.length-2)
 cuenta('grafemas',[f+'¿Cuántos caracteres tiene '+t+'?'],s.length)
 cuenta('vocales',[f+'Cuenta las vocales de '+t],(s.match(/[aeiouáéíóúü]/gi)||[]).length)
 cuenta('palabras',[f+'¿Cuántas palabras hay en '+t+'?'],w.length)
 cuenta('seguimiento',[f+'Cuenta los caracteres de '+t+'.','¿Y sin los espacios?'],s.length-2)
 const letra=muestra(x).toLowerCase()
 cuenta('repeticiones',[f+'¿Cuántas veces se repite la letra «'+letra+'» en '+t+'?'],s.toLowerCase().split(letra).length-1)
 probar('invertir',[f+'Invierte '+t],s,r=>typeof r==='string'&&r.split('').reverse().join('')===s)
 probar('caja',[f+'Escribe '+t+' en minúsculas'],s.toLowerCase(),r=>r===s.toLowerCase())
 const propuesta=s.length-2+(i%2)
 probar('juicio',[f+'Dicen que '+t+' tiene '+propuesta+' letras. ¿Es correcto?'],i%2===0,r=>r?.startsWith(i%2===0?'Sí, coincide.':'No coincide.')&&r.includes((s.length-2)+' letras.'))
 const a=azar(10000)+1,b=azar(10000)+1
 probar('resta con prueba',['Espero '+a+' aciertos.','Observé '+b+' aciertos.','¿Qué diferencia hay?'],a-b,r=>r?.includes(String(Math.abs(a-b))+' aciertos')&&(a>b?/Faltaron/.test(r):b>a?/exceso/.test(r):/Coinciden/.test(r)))
 probar('resultado previsto',['Esperaba recuperar la palabra '+x+'.','Al abrirlo aparece '+(i%2?x:y)+' en lugar del texto previsto.','¿Coincide con lo esperado?'],i%2===1,r=>r?.startsWith(i%2?'Sí,':'No se'))
}
const n=vistos.size
const reporte={semilla,n,bien:n-fallos.length,turnos:k,grupos,fallos}
console.log(semilla,n,n-fallos.length,k,Object.entries(grupos).filter(([,s])=>s.n!==s.bien))
writeFileSync(process.argv[3]||'Pruebas64/texto-'+semilla+'.json',JSON.stringify(reporte,null,1)+'\n')
