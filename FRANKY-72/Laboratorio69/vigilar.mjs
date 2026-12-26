// Localizar cambios de enrutamiento sin confundirlos con una evaluación del chat completo.
import {crearCruce69} from '../codigo37/app/cruce69.mjs'
import {readFileSync,writeFileSync} from 'node:fs'
const leer=p=>JSON.parse(readFileSync(p+'.json'))
const grupos=[
 ...['frontera-repaso','reserva-final','salida60',...['reservada','charlas','ineditas','variaciones','cierre'].map(k=>'previas/'+k)].map(x=>'Pruebas60/'+x),
 ...['finalista/final','cierre/final','reserva/repaso','sellado/repaso','repaso-chat','repaso94','trabajos'].map(x=>'Pruebas64/'+x),
 ...['repaso1-67','repaso2-67','reserva3-67'].map(x=>'Pruebas67/'+x),
 'Pruebas68/reserva68','Pruebas68/cambios68','Pruebas68/repaso68'
]
let cambios=[],num=0
for(const banco of grupos){
 const serie=leer(banco)
 for(const [i,c] of (serie.casos||serie).entries()){
  const chat=crearCruce69()
  for(const [j,q] of c.turnos.entries()){
   num++
   if(q==='/nuevo'){chat.borrar();continue}
   const r=chat.turno(q)
   if(r)cambios.push({banco,id:c.id??i+1,j,q,respuesta:r,antes:(c.respuestas||c.nuevas)[j]})
  }
 }
}
console.log(num,'turnos, respuestas propuestas',cambios.length)
writeFileSync(process.argv[2]||'Pruebas69/intervenciones.json',JSON.stringify({num,cambios},null,2))
for(const v of cambios.slice(0,50))console.log(v.banco.split('/').at(-1),v.id,v.j,v.q.slice(0,69),v.respuesta.slice(0,53))

