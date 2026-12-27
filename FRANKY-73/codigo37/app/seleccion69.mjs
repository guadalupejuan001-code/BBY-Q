// Criterio de admisión aprendido en el enunciado. Solo se retiene el atributo
// discriminante. Se puede trasladar un corte entre conteos explícitos.
import {normal59 as n} from './indice59.mjs'
const paleta='azul|roja|rojo|verde|blanc[oa]|negr[oa]|amarill[oa]|naranja|gris|morad[oa]|lila|rosa|cafe|violeta|dorado|dorada|plateada|celeste'
const color=s=>s.replace(/^(roj|negr|blanc|amarill|morad|dorad|platead)a$/,'$1o')
// Lista positiva. Una unidad desconocida puede representar una magnitud física.
// El singular y el plural representan el mismo objeto contable. Registrar las
// dos formas evita recortar la s de símbolos físicos como ms.
const nombres=[
 'unidad elemento objeto articulo pieza ficha caja botella tarjeta tornillo semilla canica paleta',
 'persona excursionista viajero viajera alumno alumna estudiante participante integrante pasajero pasajera miembro visitante equipo jugador jugadora',
 'libro archivo documento entrada boleto palabra pagina punto voto paso tramo salto vuelta mensaje ejemplar copia cuaderno lapiz hoja foto imagen',
 'voz cantante actor actriz musico instrumento nota luz lampara asiento socio socia vecino vecina'
]
const conteos=new Map()
for(const nombre of nombres.join(' ').split(' ')){
 const plural=nombre.endsWith('z')?nombre.slice(0,-1)+'ces':nombre+(/[aeiou]$/.test(nombre)?'s':'es')
 conteos.set(nombre,nombre)
 conteos.set(plural,nombre)
}
const unidad=s=>conteos.get(s)??(/^(?:ms|us|s|lbs)$/.test(s)?s:s.replace(/([aeiou])s$/,'$1'))
const atributo=u=>conteos.has(u)?'tamaño del grupo (cantidad de '+u+')':/^(?:[mk]?g|(?:kilo|mili)?gramos?|kilos?|libras?)$/.test(u)?'peso en '+u:'valor en '+u
const remite=/\b(?:mism[oa] (?:criterio|filtro|seleccion|regla|condicion|corte|umbral|limite)|ese (?:filtro|criterio|corte|umbral|limite)|esa (?:regla|seleccion|condicion)|(?:regla|criterio|condicion|corte|filtro) anterior)\b/
const invalido=q=>/\d[,.]\d|[-−+]\s*\d|[%/]|\d\s*[-–—]\s*\d/.test(q)||/\b(?:por (?:hora|minuto|segundo|dia|cada)|al (?:dia|mes|año)|cuadrados|cubicos|unidad(?:es)? de (?:masa|peso|tiempo|temperatura|distancia|volumen|energia|longitud|presion|medida|velocidad|fuerza))\b/.test(n(q))
function candidatos(q,t){
 const lista=t.match(/\b(\d+(?: (?:y |e )?\d+){1,15}) ([a-zñ]+)\b/)
 if(!lista||invalido(q)||lista[1].match(/\d+/g).length!==t.match(/\d+/g)?.length)return null
 const xs=lista[1].match(/\d+/g).map(Number)
 return xs.some(x=>x>1000000)?null:{xs,u:lista[2],remite:remite.test(t)}
}
const admite=/\b(?:solo|solamente|unicamente|exclusivamente|nada mas|exclusivo)\b/
const accion=/\b(?:inscrib\w*|inscrit[oa]s?|matricul\w*|acept\w*|admit\w*|recib\w*|autoriz\w*|permite\w*|atravies\w*|pasa\w*|entr\w*|clasific\w*|filtra\w*|seleccion\w*|elije\w*|elige\w*|conserva\w*|escoge\w*|admite\w*|deja\w*|cruza\w*|super\w*|califica\w*|valen?)\b/
// «¿Con cuáles te quedas?» pide una selección, aunque no nombre el corte.
const elegir=/\b(?:[tm]e qued(?:as|o|arias|aria)|nos quedamos|escog(?:e[ns]?|o|erias)|elij[oa]|elig(?:es?|en)|elegirias|seleccionarias|se inscriben?|se admiten?)\b/
const pasa=/\b(?:pasa\w*|filtra\w*|filtro|mismo criterio|acept\w*|admite\w*|clasific\w*|seleccion\w*|elegir\w*|elijo|entra\w*|cruz\w*|quedan|cumpl\w*)\b/
const comparadores=[
 [/\b(?:como minimo|minimo(?: de)?|al menos|por lo menos|no menos de|a partir de|mayor(?:es)? o igual(?:es)? (?:que|a)) (\d+) ([a-z]+)/,'≥',(x,y)=>x>=y],
 [/\b(?:como maximo|maximo(?: de)?|a lo sumo|no mas de|hasta|menor(?:es)? o igual(?:es)? (?:que|a)) (\d+) ([a-z]+)/,'≤',(x,y)=>x<=y],
 [/\b(?:mas de|por encima de|mayor(?:es)? (?:que|a)|superior(?:es)? a|superan?(?: los)?) (\d+) ([a-z]+)/,'>',(x,y)=>x>y],
 [/\b(?:menos de|por debajo de|menor(?:es)? (?:que|a)|inferior(?:es)? a) (\d+) ([a-z]+)/,'<',(x,y)=>x<y],
 [/\b(?:exactamente|igual (?:que|a)) (\d+) ([a-z]+)/,'=',(x,y)=>x===y]
]
const falta='¿Cuál es el criterio de selección? Necesito saber qué atributo se admite o qué límite se aplica.'
const unir=xs=>xs.length<2?xs.join(''):xs.slice(0,-1).join(', ')+' y '+xs.at(-1)
const limite='Solo puedo trasladar el corte a otro conteo si me pides aplicar la misma regla. Las medidas físicas requieren unidades compatibles y cualquier excepción exige revisar el criterio.'
const detener=(txt=falta)=>({texto:txt,prueba:txt,patron:'Falta el criterio de selección.',limite,fuente:'',duda:true})
function criterio(q,t,u=''){
 const posterior=t.match(/\b(\d+) ([a-zñ]+) (o mas|o menos|como minimo|como maximo|en adelante)$/)
 if(posterior){
  // No interpretar como una sola regla dos condiciones contrapuestas.
  const prefijo=t.slice(0,posterior.index)
  if(/\b(?:menos|mas|minimo|maximo|hasta|exactamente|menor|mayor|superior|inferior)\b/.test(prefijo))return null
  t=(/^(?:o mas|como minimo|en adelante)$/.test(posterior[3])?'al menos ':'como maximo ')+posterior[1]+' '+posterior[2]
 }
 if(invalido(q)||n(q).match(/\d+/g)?.length!==1||/\b(?:y menos|y mas|o menos|o mas|por hora|por minuto)\b/.test(t))return null
 for(const [re,signo,comparar] of comparadores){
  const m=(u&&/\d$/.test(t)?t+' '+u:t).match(re)
  if(m&&m[1].length<=5)return {signo,comparar,tope:Number(m[1]),u:m[2],regla:'El valor debe cumplir '+signo+' '+m[1]+' '+m[2]+'.'}
 }
 return null
}
export function crearSeleccion69(){
 let memoria=null
 function borrar(){memoria=null}
 function aplicar(h,lista){
  if(!lista)return detener('Necesito los valores de los candidatos con su unidad común para compararlos.')
  const {xs,u}=lista
  const cambia=unidad(u)!==unidad(h.u)
  if(cambia&&!(conteos.has(u)&&conteos.has(h.u))){
   memoria={...h,pendiente:lista}
   return detener('Se mezclan '+h.u+' y '+u+'. Necesito una equivalencia válida o un criterio específico en '+u+'.')
  }
  if(cambia&&!lista.remite){
   memoria={pendiente:lista,confirmar:h}
   return detener('¿Quieres aplicar el mismo criterio de cantidad a '+u+'?')
  }
  const si=xs.filter(x=>h.comparar(x,h.tope)),no=xs.filter(x=>!h.comparar(x,h.tope))
  const regla=(cambia?'Conservo el corte por cantidad. ':'')+'El valor debe cumplir '+h.signo+' '+h.tope+' '+u+'.'
  const texto=(si.length?(si.length===1?'Pasa el de ':'Pasan los de ')+unir(si)+' '+u+'.':'No pasa ninguno.')+' '+(no.length?(no.length===1?'No pasa el de ':'No pasan los de ')+unir(no)+' '+u+'. ':'')+regla
  memoria={signo:h.signo,comparar:h.comparar,tope:h.tope,u,regla}
  return {patron:regla,fuente:h.regla,limite,texto,prueba:xs.map(x=>x+' '+h.signo+' '+h.tope+' · '+(h.comparar(x,h.tope)?'sí':'no')).join('. ')+'.'}
 }
 function turno(q){
  const h=memoria,t=n(q)
  borrar()
  if(!t||q.startsWith('/')||q.length>800)return null
  if(h?.confirmar&&/^(?:si|vale|adelante|si por favor|aplicalo|si aplicalo|de acuerdo)$/.test(t))return aplicar(h.confirmar,{...h.pendiente,remite:true})
  if(h?.pendiente&&/^\d{1,5}(?: [a-zñ]+)?$/.test(t)){
   memoria=h
   return detener('¿Pasan los valores mayores, menores o iguales a '+t+'? Dime el criterio completo e indica si se incluye el límite.')
  }
  if(/^(?:de acuerdo|ok|entendido|listo|bien|gracias|perfecto)$/.test(t)&&h&&!h.pausa){memoria={...h,pausa:true};return null}
  if(!/[¿?]/.test(q)&&(accion.test(t)||h?.pendiente)&&!/\b(?:nunca|excepto|salvo|no (?!mas de|menos de)|a veces|quiza|siempre que|depende|o bien|ni)\b/.test(t)){
   const nueva=criterio(q,t,h?.pendiente?.u)
   if(h?.pendiente&&nueva)return aplicar(nueva,h.pendiente)
   memoria=nueva
   const colores=t.match(new RegExp('\\b(?:'+paleta+')\\b','g'))||[]
   if(!memoria&&admite.test(t)&&colores.length===1&&/\b(?:marca|ficha|bandera|sello|pase|señal|etiqueta|distintivo|color|credencial|pulsera|insignia|boleto|entrada|cinta|luz|piedras?|frutas?|objetos?)\b/.test(t))memoria={color:colores[0],regla:'Se admite únicamente el color '+color(colores[0])+'.'}
   if(memoria)return {texto:'Entendido. '+memoria.regla,fuente:memoria.regla,patron:memoria.regla,prueba:'Es la condición que indicaste.',limite}
  }
  const referencia=remite.test(t)
  if(!(pasa.test(t)||elegir.test(t))||!/[?¿]/.test(q)&&!referencia)return null
  if(!h||h.pendiente&&!h.comparar){
   if(!referencia||!elegir.test(t)&&!/\b(?:pasa\w*|cumplen|elige|entran|selecciona|filtra\w+|se acepta\w*)\b/.test(t))return null
   const lista=candidatos(q,t)
   if(lista){
    memoria={pendiente:lista}
    return detener('Esos valores no determinan el corte. ¿Qué criterio de '+atributo(lista.u)+' aplico? Dime el umbral, si pasan los mayores o los menores y si se incluye el límite.')
   }
   return /\b(?:filtro|criterio)\b/.test(t)?detener():null
  }
  if(/\b(?:salvo|excepto|otra condicion|no|nunca|distinto|al azar|se invierte)\b/.test(t))return detener('La condición pudo cambiar. ¿Sigue vigente el criterio anterior o hay una excepción?')
  const resultado={patron:h.regla,fuente:h.regla,limite}
  if(h.comparar)return aplicar(h,candidatos(q,t))
  const candidatas=q.split(/\s*(?:[,;.]|\s+y\s+|\s+pero\s+|\s+mientras que\s+|¿)\s*/iu)
  const pares=[]
  for(const parte of candidatas){
   const c=n(parte).match(new RegExp('\\b('+paleta+')\\b','g'))
   if(!c)continue
   const m=parte.match(/(?:\bde\s+|(?:^|\s)(?=[\p{Lu}]))([\p{L}][\p{L}\d_-]{0,29})(?=\s+(?:lleva|tiene|presenta|trae|porta|con|usa|exhibe|muestra|una?|el|la|de color)\b)/u)
   if(!m||c.length!==1)return detener('Necesito identificar el color de cada candidato por separado.')
   pares.push([m[1],c[0]])
  }
  if(pares.length<2||new Set(pares.map(x=>n(x[0]))).size!==pares.length)return detener('Faltan los nombres y colores de los candidatos.')
  const si=pares.filter(([,c])=>color(c)===color(h.color)).map(([s])=>s)
  memoria=h
  return {...resultado,texto:(si.length?(si.length===1?'Pasa ':'Pasan ')+si.join(' y ')+'.':'No pasa nadie.')+' '+h.regla,prueba:pares.map(([s,c])=>s+' lleva '+c).join('. ')+'. '+h.regla}
 }
 return {turno,borrar}
}

