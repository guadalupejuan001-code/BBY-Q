// Proyectar una mención sobre una clase más amplia. Una coincidencia temática
// sola no asigna el papel de la entidad ni identifica a su dueño.
import {crearRed67} from './redPalabras67.mjs'
import {normal59,raiz59} from './indice59.mjs'
import {grupo} from './semlexico72.mjs'
import {marco73} from './vozLibre73.mjs'

let objetos
function vocabulario(){
 if(!objetos){
  // Solamente las fichas comunes de la red, sin conectarla al perfil.
  objetos=new Map()
  for(const f of crearRed67().conceptos()){
   if(!f.clase.includes(' ')&&!f.k.includes(' '))objetos.set(f.k,raiz59(normal59(f.clase)))
  }
 }
 return objetos
}
const posesivos=grupo('mi mis nuestro nuestra nuestros nuestras')
const musicales=grupo('tocar ensayar practicar')
const pieza=grupo('concierto cancion disco ritmo melodia banda ensayo musica canto')
const familia=grupo('familia casa')
const afecto=grupo('novio novia esposo esposa marido')
const animales=grupo('adoptar adopte mascota')
const deportivo=grupo('jugar practicar entrenar')
const competicion=grupo('consola juego partida partido liga equipo videojuego gimnasio deporte')
const posesion=grupo('adoptar tener criar cuidar acoger rescatar')
const otraPersona=grupo('ella ellos ellas el tu ustedes vosotros')
const dominio=(k,x)=>marco73(k)?.kw.has(x)
const nominal=(xs,i)=>posesivos.has(xs[i-1]?.k)||posesivos.has(xs[i-2]?.k)&&!xs[i-1]?.v

export function tiposHilo73(e){
 const {xs,nucleo,incierto,negativo}=e
 const clases=new Set()
 if(!nucleo||incierto||negativo||e.yo||e.ajeno)return clases
 const i=xs.findIndex(x=>x.raiz===nucleo)
 if(i<0)return clases
 const antes=xs.slice(0,i)
 const propio=nominal(xs,i)
 const verbo=antes.findLast(x=>x.v&&x.k!=='se'&&x.k!=='para')
 const sujeto=antes.find(x=>x.persona&&x.k!=='se'&&x.k!=='para')
 const personal=sujeto?.persona===1||antes.some(x=>x.k==='me'||x.k==='yo')
 const ajeno=antes.some(x=>otraPersona.has(x.k)&&(x.k!=='el'||x.t.toLowerCase()==='él'))
 if(ajeno||!propio&&!personal)return clases
 const actividad=verbo?.v
 const tipo=vocabulario().get(nucleo)
 // Hay sustantivos polisémicos en las fichas de objetos. La relación del
 // relato decide si es apropiado aplicar esa clasificación.
 if(dominio('música',nucleo)&&!pieza.has(nucleo)&&
   (musicales.has(actividad)||!tipo&&(propio||['tener','comprar','aprender'].includes(actividad)))){
  clases.add('instrumento')
  clases.add('musical')
 }else if(tipo&&(propio||actividad)&&!['persona','objeto'].includes(tipo)){
  clases.add(tipo)
 }
 if(dominio('mascota',nucleo)&&!animales.has(nucleo)&&(propio||posesion.has(actividad))){
  clases.add('mascota')
  clases.add('animal')
 }
 if(propio&&dominio('familia',nucleo)&&!familia.has(nucleo)){
  clases.add('familia')
  clases.add('familiar')
 }
 if(propio&&dominio('pareja',nucleo)&&afecto.has(nucleo))clases.add('pareja')
 if(dominio('deporte',nucleo)&&!competicion.has(nucleo)&&deportivo.has(actividad))clases.add('deporte')
 return clases
}
