// Prueba por pares. Se varía el argumento, se conserva la pregunta.
// La comprobación exige el nuevo valor y rechaza que se arrastre el anterior.
import {correr} from '../Laboratorio60/lotes.mjs'
import {writeFileSync} from 'node:fs'
const entradas=[
 ['una caja','guarda','guardan','canicas','velas'],
 ['una cámara','graba','graban','partidos','conciertos'],
 ['un sensor','detecta','detectan','lluvia','niebla'],
 ['una pinza','sujeta','sujetan','alambres','brochas'],
 ['un filtro','separa','separan','hojas','pétalos'],
 ['un medidor','mide','miden','temperatura','presión'],
 ['un vehículo','transporta','transportan','mochilas','naranjas'],
 ['una bolsa','contiene','contienen','fichas','lápices'],
 ['una herramienta','corta','cortan','listones','cartón'],
 ['una pantalla','muestra','muestran','dibujos','mapas']
]
const series=[]
for(const [j,[clase,v,vs,uno,dos]] of entradas.entries()){
 for(let k=0;k<3;k++){
  const fem=clase.startsWith('una '),art=fem?'una':'un',pl=fem?'las':'los'
  const term='ve'+String.fromCharCode(98+j)+'li'+['n','p','d'][k]+(fem?'a':'o')
  const par=[uno,dos].map((dato,i)=>'En mi taller '+art+' '+term+' es '+clase+' que '+v+' '+dato+'.')
  const preguntas=['¿Qué '+v+' '+art+' '+term+'?','Traje dos '+term+'s. ¿Qué '+vs+'?','¿Para qué sirven '+pl+' '+term+'s?','¿Y qué '+v+'?']
  for(const [i,q] of preguntas.entries()){
   series.push({familia:v,forma:i+1,antes:uno,despues:dos,turnos:[par[0],q,'Corrijo. '+par[1],q]})
  }
 }
}
const v=process.argv[2]||'68'
const motor=process.argv[3]||(v==='67'?'../FRANKY-67/codigo37/app/reverse.mjs':'codigo37/app/reverse.mjs')
const rs=await correr(motor,series.map(x=>x.turnos),{lote:15,paralelo:2})
for(const [i,c] of series.entries()){
 c.respuestas=rs[i]
 const [a,b]=[rs[i][1],rs[i][3]].map(s=>s.toLowerCase())
 c.primera=a.includes(c.antes)&&!a.includes(c.despues)
 c.segunda=b.includes(c.despues)&&!b.includes(c.antes)
 c.ambas=c.primera&&c.segunda
}
writeFileSync('Pruebas68/cambios'+v+'.json',JSON.stringify(series,null,2))
console.log(v,series.filter(x=>x.ambas).length,'/',series.length)
for(const c of series.filter(c=>!c.ambas).slice(0,5))console.log(c.turnos[0],c.turnos[1],c.respuestas[1].slice(0,75),c.respuestas[3].slice(0,75))
