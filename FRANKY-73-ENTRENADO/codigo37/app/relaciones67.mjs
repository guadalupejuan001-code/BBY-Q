// Contexto de una historia. Guardar por separado sujeto, categoría y atributos
// evita usar el último adjetivo del relato para todos los objetos.
import {normal59 as n} from './indice59.mjs'
import {sustantivo56,cantidad56} from './numero56.mjs'
import {reservado24} from './aprender24.mjs'
import {analizarVerbo56} from './verbos56.mjs'
const color=/\b(?:azul|verdes?|roj[oa]s?|blanc[oa]s?|negr[oa]s?|amarill[oa]s?|naranja|violeta|rosa|gris|dorado|morad[oa]|marron|cafe|celeste)\b/
const contiene=(t,k)=>k&&(' '+t+' ').includes(' '+k+' ')
const unidad=x=>/^un[ao]?$/.test(x)?1:cantidad56(x)
const quitar=t=>t.replace(/^(?:el|la|los|las|una?|unas|unos) /,'')
function ficha(tema,valor){
 const def=valor.trim().replace(/[.!,]+$/,'')
 const verbo=def.match(/ (?:que (?:sirve para |permite |puede )?|para )([\p{L}]+)( .+)?$/u)
 const funcion=verbo&&(/(?:ar|er|ir)$/.test(verbo[1])?verbo[1]:analizarVerbo56(verbo[1]).find(v=>v.persona===3&&!v.sinTilde)?.lema)
 const uso=funcion?funcion+(verbo[2]||''):''
 const clase=def.split(/ (?:que|para|con|sin) /)[0]
 return {tema:n(tema),plural:n(sustantivo56(tema)?.basePlural||''),def,clase,uso,color:n(clase).match(color)?.[0]}
}
function definir(s){
 const limpia=s.toLowerCase().replace(/[«»“”"']/gu,'').replace(/[,]+/g,'').trim()
 const a=limpia.match(/^(?:en (?:mi|nuestro|este|esta|el|la) [\p{L} ]{2,46}? |para m[ií] |recuerda que |cuando (?:yo )?dig[ao] )?(?:una? |el |la )?([\p{L}]+(?: [\p{L}]+)?) (?:es|significa|me refiero a|quiere decir) (una? [\p{L}0-9 ]{2,122})$/u)
 const b=limpia.match(/^(?:[\p{L} ]{2,55}? )?(?:le )?(?:llamamos|llamo|llaman|dicen) ([\p{L}]{2,24}) a (una? [\p{L}0-9 ]{2,122})$/u)
 const m=b||a
 return m&&{...ficha(m[1],m[2]),alias:!!b}
}
function contar(f,t){
 const cada=n(f.def).match(/\b(?:con|tiene|lleva|contiene|trae|incluye) (\w+) ([a-zñ]+)\b/)
 if(!cada||!contiene(t,f.plural)||!/\bcuant[oa]s\b/.test(t))return null
 const lista=t.split(' '),n1=unidad(cada[1]),n2=unidad(lista[lista.indexOf(f.plural)-1]||'')
 const nom=sustantivo56(cada[2])
 if(!n1||!n2||n1*n2>1000000||!nom||!contiene(t,n(nom.basePlural)))return null
 const cambios=[...t.matchAll(/\b(borr[oa]|perdi[o]?|perdieron|quito|quite|quitaron|faltan?|desaparecieron|se rompieron|agrego|agregue|anadio|anadi|sumo|sumaron|puse) (\w+) ([a-zñ]+)/g)]
 if(cambios.length!==1||/\b(?:no|nunca|quizas|excepto|si|cada una|cada uno)\b/.test(t))return null
 const [,accion,num,parte]=cambios[0],delta=unidad(num)
 if(!delta||![n(nom.baseSingular),n(nom.basePlural)].includes(parte))return null
 const signo=/^(?:agreg|anad|sum|puse)/.test(accion)?1:-1
 const total=n2*n1+delta*signo
 if(total<0)return 'La cantidad retirada supera el total inicial. ¿Qué dato debo revisar?'
 return 'En total quedan '+total+' '+(total===1?nom.baseSingular:nom.basePlural)+'. Primero, '+n2+' × '+n1+' = '+n1*n2+'. Después, '+n1*n2+(signo===1?' + ':' − ')+delta+' = '+total+'.'
}
function parejas(s,t){
 const datos=[]
 if(/\b(?:sin|no|ni|supongamos|quiza|si|imaginemos|cambio|intercambio)\b/.test(t))return []
 for(const trozo of s.split(/[,.;]|\s+(?:y|pero|mientras que)\s+/)){
  const m=trozo.trim().match(/(?:^| )([\p{L}]+) (?:eligi[oó]|escogi[oó]|tom[oó]|agarr[oó]|prefiri[oó]|compr[oó]|se qued[oó] con|lleva|tiene|usa|eleg[ií]|escog[ií]|tom[eé]|compr[eé]|me qued[eé] con|tengo|uso|llevo) (?:el|la|una?) ([\p{L} ]+)$/iu)
  if(!m)continue
  const c=n(m[2]).match(color)
  if(c)datos.push({quien:m[1],color:c[0],cosa:n(m[2]).replace(color,'').trim()})
 }
 if(datos.length<2||new Set(datos.map(x=>x.cosa).filter(Boolean)).size>1)return []
 return datos
}
function medicion(t){
 if(!/\b(?:me equivoque|corrijo|correccion|rectifico|en realidad|dato correcto|dato real|corregi)\b/.test(t)||/\b(?:menos|mas|no|si|quizas|entre|aproximadamente)\b/.test(t))return
 const datos=[...t.matchAll(/\b(\d{1,6}) (kilos?|kilogramos?|kg|gramos?|metros?|cm|centimetros?|litros?|minutos?|horas?|grados?|puntos?|paginas?|piezas?|segundos?|km)\b/g)]
 if(datos.length!==2||datos[0][2]!==datos[1][2])return
 const [a,b]=datos
 if(!/\b(?:corrijo|correccion|rectifico|en realidad|dato correcto|dato real|corregi)\b/.test(t.slice(a.index,b.index)))return
 return {antes:a[0],ahora:b[0],atributo:/\b(?:kilos?|kilogramos?|kg|gramos?)\b/.test(b[0])?'peso':'medida'}
}
export function crearRelaciones67(){
 let lista=[],eleccion=[],valor=null,ultima=null
 function soltar(){eleccion=[];valor=null;ultima=null}
 function borrar(){soltar();lista=[]}
 function turno(q){
  if(q.startsWith('/')||q.length>530||reservado24(q)){soltar();return null}
  const t=n(q)
  const declaracion=!/[¿?]/.test(q)&&!/(?:^| )(?:no guardes|si|podria|supongamos|imagina|tal vez|quiza|seria|nunca)(?: |$)/.test(t)
  if(declaracion){
   const trozos=q.split(/[.!;]+/).map(x=>x.trim()).filter(Boolean)
   const defs=trozos.map(definir)
   if(defs.length&&defs.length<=5&&defs.every(Boolean)&&!defs.some(x=>/^(?:esto|ese|esa|eso|que|quien|donde|como|cuando|por que|lo que|no |yo |es )\b/.test(x.tema))){
    soltar()
    if(defs.length>1)for(const x of defs)x.alias=true
    for(const f of defs)lista=[...lista.filter(x=>x.tema!==f.tema),f].slice(-24)
    ultima=defs.at(-1)
    if(/\b(?:llaman|llamamos|llamo|le dicen)\b/.test(t)||defs.length>1&&!defs.every(x=>x.uso)){
     return 'En este relato entiendo que '+defs.map(x=>'«'+x.tema+'» es '+x.def).join(' y ')+'.'
    }
    return null
   }
   if(/^(?:corrijo|correccion|rectifico|me equivoque)\b/.test(t)){
    const frase=trozos.at(-1).toLowerCase().replace(/^(?:(?:corrijo|corrección|rectifico)[,: ]+)?(?:una?|la|el) /,'')
    const f=lista.find(x=>frase.startsWith(x.tema+' '))
    if(f&&!/\b(?:no|nunca|sin|tal vez)\b/.test(t)){
     const antes=f.def.split(' que ')[1],despues=frase.slice(f.tema.length+1)
     if(antes&&despues.split(' ')[0]===antes.split(' ')[0]&&/^[\p{L} ]{3,75}$/u.test(despues)){
      Object.assign(f,ficha(f.tema,f.clase+' que '+despues),{alias:true})
      ultima=f
      return 'Para este relato mantengo «'+f.clase+'» y cambio «'+antes+'» por «'+despues+'».'
     }
    }
   }
   eleccion=parejas(q,t)
   valor=/\d[.,]\d|[-−]\d/.test(q)?null:medicion(t)
   if(eleccion.length)return 'Estas son las elecciones. '+eleccion.map(x=>(n(x.quien)==='yo'?'Tú':x.quien)+' → '+x.color).join('. ')+'.'
   if(valor)return 'Tomo '+valor.ahora+' como corrección de '+valor.antes+' en este hilo.'
  }
  if(eleccion.length&&/\b(?:quien|cual|color|de quien)\b/.test(t)){
   const pistas=eleccion.filter(x=>contiene(t,x.color)||contiene(t,n(x.quien))||n(x.quien)==='yo'&&/\b(?:mi[oa]|mi|me toco|elegi|escogi|compre)\b/.test(t))
   if(pistas.length===1){
    const x=pistas[0]
    return (n(x.quien)==='yo'?'Tú elegiste ':x.quien+' eligió ')+'el color '+x.color+'.'
   }
  }
  if(valor&&/\b(?:ahora|usarias|actual|ultimo|bueno|valido|correcto|me quedo|te quedas|al final)\b/.test(t)&&/\b(?:peso|pesa|medida|mide|cantidad|dato|cuanto|valor)\b/.test(t)){
   return 'Usaría '+valor.ahora+'. Tu corrección explícita reemplaza el dato anterior de '+valor.antes+'.'
  }
  const posibles=lista.filter(f=>contiene(t,f.tema)||contiene(t,f.plural))
  if(posibles.length>1)return null
  const f=posibles[0]||(/^(?:y )?(?:de que color (?:es|era)|cuando \w+|de que material es|para que sirve)$/.test(t)?ultima:null)
  if(!f)return null
  ultima=f
  if(!/[¿?]/.test(q)&&!/\b(?:cuantos|cuantas|cuando|de que|que color|para que|explica|dime)\b/.test(t))return null
  const r=contar(f,t)
  if(r)return r
  if(/(?:de que material|de que esta hech|con que (?:se hizo|esta hech)|su material|de que se compone)/.test(t)){
   const mat=n(f.def).match(/\b(?:de|en) (metal|roble|madera|papel|vidrio|acero|plastico|cristal|tela|lana|barro|cuero|piedra|hierro)\b/)
   return mat?'Según tu definición, el material es '+mat[1]+'.':'No sé de qué material está hecho. Solo dijiste que «'+f.tema+'» es '+f.def+'. Conocer la función no basta para deducir el material.'
  }
  if(/\b(?:de que color|que color|cual es el color)\b/.test(t)){
   if(f.color)return 'Según tu definición, «'+f.tema+'» es '+f.def+'. El color indicado es «'+f.color+'».'
   return null
  }
  if(/\b(?:cuando|a que hora|en que momento|que horario|por la noche|por el dia)\b/.test(t)&&/\b(?:de dia|de noche|manana|tarde|noche|durante|mediodia|amanecer|anochecer|alba)\b/.test(n(f.def)))return 'En tu historia, «'+f.tema+'» es '+f.def+'.'
  if(/\b(?:ya|todavia|tiene|tienen|hay|esta|cuenta con|se ha)\b/.test(t)&&/\b(?:sin|todavia no tiene|no tiene|aun no tiene)\b/.test(n(f.def))){
   const carencia=n(f.def).split(/\b(?:sin|no tiene) /).at(-1)
   if(carencia.split(' ').some(w=>w.length>3&&contiene(t,w))&&!/\b(?:no|sin|dejo de|antes|ya no)\b/.test(t))return 'No. Según el significado que me diste, «'+f.tema+'» es '+f.def+'.'
  }
  if(f.uso&&/^(?:y )?(?:para que (?:sirve|se usa|usamos|usarias)|que funcion tiene|que hace|como se usa)\b/.test(t)&&f.alias)return 'En tu relato sirve para '+f.uso+'.'
  return null
 }
 return {turno,borrar,soltar,definiciones:()=>lista.filter(x=>x.alias).map(x=>({tema:x.tema,v:x.def}))}
}
