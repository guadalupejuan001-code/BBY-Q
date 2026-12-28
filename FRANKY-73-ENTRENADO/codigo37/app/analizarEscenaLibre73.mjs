// Una observación une un tema, una relación y un valor, y conserva el origen
// de los tres. Los nombres de entidades y valores salen siempre del diálogo.
import {leer,nucleo,afin} from './escenaCotidiano73.mjs'
import {grupo,articulo,esColor,correccion,ahora} from './semlexico72.mjs'
import {dudoso62} from './regla62.mjs'

const dias=grupo('lunes martes miercoles jueves viernes sabado domingo')
const meses=grupo('enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre')
const cliticos=grupo('le se me les nos te os lo la los las')
const prep=grupo('de del a al en con desde hacia hasta sobre bajo debajo dentro junto por para')
const relleno=grupo('ya aun ahora antes luego despues actualmente finalmente hoy entonces mientras tambien solo solamente incluso muy si mas precisamente exactamente alli aqui todavia')
const vacios=grupo('el la los las un una uno unos unas algo alguien algun alguna alguno algunos algunas cualquiera que cual quien nadie ninguno ninguna otro otra otros otras ambos ambas cada todos todas varios esto ese esa mismo igual asi ella ellos ellas eso aquel aquella nada distinto distinta diferente pendiente desconocido desconocida indefinido indefinida')
const posibles=grupo('quizas quiza supongo imagino cree creia creo pensaba penso probablemente posiblemente segun parece seria podria habria fuera si suponiendo desconozco ignoro')
const copulas=grupo('ser estar quedar seguir resultar parecer permanecer')
const ubicar=grupo('tener dejar poner guardar colocar meter esconder depositar mudar aparcar llevar mover trasladar recoger')
const elegir=grupo('elegir escoger seleccionar optar decidir preferir comprar pedir ver llevar tomar visitar buscar')
const gustos=grupo('preferir gustar encantar adorar apetecer interesar fascinar')
const favoritos=grupo('favorito favorita preferido preferida predilecto predilecta')
const fin=grupo('terminar acabar finalizar concluir')
const inicio=grupo('comenzar empezar iniciar partir salir')
const rasgos={
 nombre:'nombre titulo denominacion',apodo:'apodo mote alias sobrenombre',color:'color tono tonalidad',
 material:'material composicion',idioma:'idioma lengua lenguaje',oficio:'profesion oficio ocupacion cargo puesto',
 dia:'dia fecha',mes:'mes',destino:'destino',origen:'origen',lugar:'lugar ubicacion sitio localidad ciudad pueblo pais zona direccion'
}
const atributos=new Map(Object.entries(rasgos).flatMap(([k,s])=>s.split(' ').map(x=>[x,k])))
export const clase=x=>atributos.get(x?.k)
export const preferencia=x=>gustos.has(x?.v)||favoritos.has(x?.raiz)
export const locativo=v=>fin.has(v)?'destino':inicio.has(v)?'origen':'lugar'
export const publico=x=>/^\p{Lu}/u.test(x?.t??'')
const yo=leer('yo')
export const frase=xs=>xs.map(x=>x.t).join(' ')
const codigo=xs=>xs.map(x=>x.k).join(' ')
export const clave=xs=>xs.map(x=>x.raiz).join(' ')
const esDet=x=>articulo.has(x?.k)&&x.t.toLowerCase()!=='él'
export const tema=xs=>xs.filter(x=>!esDet(x)&&!prep.has(x.k)&&!relleno.has(x.k)&&!cliticos.has(x.k)&&x.k!==',')
const valido=xs=>xs.length>0&&xs.length<=6&&!xs.some(t=>vacios.has(t.k)||['o','sin','ni','no','aunque','porque'].includes(t.k))
function valor(xs){
 let a=0,b=xs.length
 while(a<b&&(esDet(xs[a])||relleno.has(xs[a].k)||xs[a].k===','))a++
 while(b>a&&(relleno.has(xs[b-1].k)||xs[b-1].k===','))b--
 return xs.slice(a,b)
}
function hasta(xs,limites){
 const i=xs.findIndex(x=>limites.includes(x.k))
 return i>=0?xs.slice(0,i):xs
}
const puntual=xs=>hasta(xs,['para','por','porque','desde','aunque','que','cuando','durante','con','segun'])
const eso=xs=>xs.some(x=>['su','sus','lo','la','los','las','le','les','se'].includes(x.k))
const nombrePropio=xs=>valido(xs)&&publico(xs[0])&&xs.every(x=>publico(x)||['de','del','la'].includes(x.k))
const arregla=xs=>xs.some(x=>correccion.has(x.k)||['equivoque','confundi','rectificar','corregir'].includes(x.k))||
 /\b(?:mejor dicho|en realidad|quise decir|dije mal|lei mal)\b/.test(codigo(xs))
function predicado(xs){
 // Un nombre propio puede coincidir con una forma verbal.
 const i=xs.findIndex((x,i)=>i>0&&(relleno.has(xs[i-1].k)||['se','le','les','lo','me','nos'].includes(xs[i-1].k))&&x.v&&x.k!=='se')
 if(i>0&&publico(xs[0])&&xs[0].v&&!esDet(xs[0])&&i<=3){
  const n=nucleo(xs.slice(i))
  if(n)return {...n,i:i+n.i,j:i+n.j}
 }
 // El adjetivo posnominal a veces admite análisis verbal. La cópula
 // que lo sigue tiene preferencia si no hay subordinación.
 const j=xs.findIndex((x,i)=>i>1&&x.v==='ser'&&x.persona)
 if(j>1&&esDet(xs[0])&&!xs.slice(0,j).some(x=>x.k==='que'||x.v==='haber'))return {i:j,j,v:'ser',persona:xs[j].persona}
 return nucleo(xs)
}
function partes(xs){
 const grupos=[[]]
 for(const x of xs){
  if(['y','e','pero','sino','mientras',','].includes(x.k)){
   if(grupos.at(-1).length)grupos.push([])
  }else grupos.at(-1).push(x)
 }
 return grupos.filter(t=>t.length)
}
function posicion(xs){
 return xs.findIndex(x=>['en','sobre','bajo','junto','debajo','encima','dentro','detras','frente','hacia','hasta'].includes(x.k))
}
const salto=xs=>xs[0]?.k==='de'||xs[0]?.k==='del'?1:0
export const manufactura=x=>x&&/^(?:hech|fabricad|elaborad|construid|compuest|confeccionad)[oa]s?$/.test(x.k)
const alias=x=>x&&/^(?:apod|denomin|bautiz)(?:ar|a|an|aron|amos|ad[ao]s?)$/.test(x.k)
const nombrado=x=>alias(x)||/^llamad[oa]s?$/.test(x.k)
const temporal=grupo('antes inicialmente originalmente principio antiguamente')
const marca=x=>x.k==='no'||x.k==='nunca'||x.k==='nadie'||x.k==='tampoco'
export function observar(filas){
 const datos=[],focos=[],fuentes=[]
 let pendiente=false,antecedente=null,titular=null
 for(const f of filas){
  const todos=leer(f.s)
  if(!todos.length)return null
  fuentes.push({f,xs:todos})
  if(dudoso62(codigo(todos))||todos.some(x=>posibles.has(x.k)&&x.t.toLowerCase()!=='sí')||
    /\b(?:dice|dijo|dijeron|afirma|afirmo|cuenta|supone|resulta) que\b/.test(codigo(todos)))continue
  let coordinada=null
  for(const xs of partes(todos)){
   if(arregla(xs)){
    pendiente=true
    if(xs.length<=3)continue
   }
   const actual=pendiente||xs.some(x=>ahora.has(x.k))||/\bal final\b/.test(codigo(xs))
   const historico=xs.some(x=>temporal.has(x.k))||xs.some(x=>/^(?:estaba|era)n?$/.test(x.k))&&!actual
   const negado=xs.some(marca)
   const antes=datos.length
   let n=predicado(xs)
   // En una coordinación también se puede omitir sólo el verbo.
   if(coordinada&&xs.length>1&&(!n||n.i===0&&publico(xs[0])&&publico(coordinada.cabeza[0]))){
    let z=-1
    if(xs[0].k==='a'&&gustos.has(coordinada.v))z=2
    else if(publico(xs[0])&&!esDet(xs[0])&&coordinada.v==='ser')z=1
    else if(esDet(xs[0])&&(dias.has(xs.at(-1).k)||meses.has(xs.at(-1).k)))z=xs.length-1
    if(z>0&&z<xs.length)n={...coordinada,i:z,j:z-1,elipsis:true}
   }
   if(!n){
    const j=xs.findIndex(alias)
    if(j>=0)n={i:j,j,v:'apodar'}
    else if(coordinada){
     const z=xs.findIndex((x,i)=>i>0&&prep.has(x.k))
     if(z>0)n={...coordinada,i:z,j:z-1,elipsis:true}
     else if(xs.length===1&&publico(xs[0])&&coordinada.cabeza)n={...coordinada,i:0,j:-1,abreviada:true}
    }
   }
   if(n&&['estar','ser'].includes(n.v)&&manufactura(xs[n.j+1]))n={...n,j:n.j+1,v:'hacer'}
   const v=n?.v
   const previo=datos.at(-1)
   let enlace=null,elidido=false
   function anotar(tipo,sujeto,objeto,extra={}){
    if(!sujeto.length||sujeto.length>8||elidido&&tipo!==previo.tipo)return
    const props=valor(objeto)
    const concreto=valido(props)&&!extra.vago
    datos.push({tipo,sujeto,valor:concreto?props:[],f,v,actual,historico,negado,propio:xs.some(t=>t.k==='mi'||t.k==='mis'),apoyo:enlace,...extra})
   }
   // Una aposición introduce un nombre sin convertirlo en sujeto del
   // predicado principal. Sirve además para resolver un posesivo posterior.
   const app=xs.findIndex(nombrado)
   if(app>0&&publico(xs[app+1])&&!negado){
    const nom=hasta(xs.slice(app+1),['se','que','le','fue','es','estaba'])
    if(nombrePropio(nom)){
     anotar('nombre',[xs[app-1]],nom)
     titular={xs:nom,f}
    }
   }
   if(!n)continue
   const iz=xs.slice(0,n.i),der=xs.slice(n.j+1)
   const izq=tema(iz).filter(x=>!temporal.has(x.k)&&!marca(x)),obj=valor(puntual(der))
   const primera=n.persona===1
   let sujeto=n.abreviada?coordinada.cabeza:izq
   if(iz[1]?.k==='de'&&esDet(iz[0])&&previo&&previo.f.i+1>=f.i&&!publico(previo.sujeto[0])){
    sujeto=[previo.sujeto[0],...sujeto]
    enlace=previo.f
   }
   if(!sujeto.length&&actual&&previo&&previo.f.i+1>=f.i&&copulas.has(v)&&
     ['color','material','dia','mes','lugar','nombre','apodo','idioma'].includes(previo.tipo)&&
     datos.filter(x=>x.f===previo.f&&x.tipo===previo.tipo).length===1){
    sujeto=previo.sujeto
    elidido=true
    enlace=previo.f
   }
   const pos=posicion(der)
   const local=pos>=0?der.slice(pos+1):[]
   const pre=pos>=0?der.slice(0,pos):der
   const directo=valor(puntual(pre))
   if(v==='haber'&&xs[n.i]?.k==='hay'&&!negado&&valido(directo)){
    antecedente={xs:tema(directo),f}
   }
   if(iz[0]?.k==='su'&&titular&&f.i<=titular.f.i+1&&sujeto.length===1){
    sujeto=sujeto.concat(titular.xs)
   }
   const nominal=tema(iz).find(x=>clase(x))
   const categoria=clase(nominal)
   const indice=iz.findIndex(x=>favoritos.has(x.raiz))
   if(v==='ser'&&indice>=0){
    const autor=tema(iz.slice(indice+1))
    const hereda=iz[0]?.k==='su'&&previo?.tipo==='gusto'&&previo.f.i+1>=f.i
    if(hereda)enlace=previo.f
    anotar('gusto',autor.length?autor:iz.some(x=>x.k==='mi')?yo:hereda?previo.sujeto:[],obj,{categoria:tema(iz.slice(0,indice)),preferido:true})
   }else if(gustos.has(v)){
    const dativo=['gustar','encantar','apetecer','interesar','fascinar'].includes(v)
    const tras=der.findIndex(x=>x.k==='a'||x.k==='al')
    const autor=dativo&&tras>=0?tema(der.slice(tras+1)):iz.some(x=>x.k==='me')?yo:izq.length?izq:primera?yo:[]
    const cosa=tras>=0?der.slice(0,tras):obj
    anotar('gusto',autor,cosa,{preferido:v==='preferir'||xs.some(x=>x.k==='mas')})
   }else if(v==='ser'&&categoria&&nominal===izq[0]&&izq.length>1){
    anotar(categoria,izq.slice(1),obj)
   }
   const llamada=v==='llamar'||v==='apodar'||v==='decir'&&iz.some(x=>x.k==='le'||x.k==='les')
   if(llamada&&der[0]?.k!=='que'){
    const pro=eso(iz)&&!sujeto.length&&antecedente
    const nom=valor(hasta(der,['por','desde','en','cuando']))
    const esAlias=v!=='llamar'||!iz.some(x=>['se','me'].includes(x.k))
    if(nombrePropio(nom)||!valido(nom)||negado){
     if(sujeto.length&&!negado&&valido(sujeto)&&!esAlias)antecedente={xs:sujeto,f}
     anotar(esAlias?'apodo':'nombre',pro?pro.xs:iz.some(x=>x.k==='me')?yo:sujeto,nom,{
      vago:!nombrePropio(nom),apoyo:pro?.f??(iz[0]?.k==='su'?titular?.f:enlace)
     })
    }
   }
   if(v==='ser'||v==='trabajar'&&['de','como'].includes(der[0]?.k)){
    const atributo=valor(der.slice(v==='trabajar'?1:0))
    if(nombrePropio(sujeto)&&!nombrePropio(atributo)&&!prep.has(atributo[0]?.k)&&!esColor(atributo[0])&&
      !atributo.some(x=>dias.has(x.k)||meses.has(x.k))&&!categoria&&valido(atributo)){
     anotar('oficio',sujeto,atributo)
     anotar('nombre',tema(atributo),sujeto,{inversa:true})
    }else if(nombrePropio(atributo)&&!categoria&&valido(sujeto)&&!nombrePropio(sujeto)){
     anotar('nombre',sujeto,atributo)
     anotar('oficio',atributo,sujeto,{inversa:true})
    }
   }
   // Un adjetivo de color integrado en un objeto directo aporta una
   // propiedad aun sin cópula. No usar el adjetivo de un complemento.
   if(!llamada&&!gustos.has(v)&&!copulas.has(v)&&!categoria&&esDet(der[0])&&directo.length>=2&&esColor(directo.at(-1))&&
     !directo.some(x=>prep.has(x.k)))anotar('color',directo.slice(0,-1),directo.slice(-1))
   // El objeto antepuesto al verbo se conserva en «la ... la pinté ...».
   if(copulas.has(v)||['dejar','pintar','teñir','volver','poner'].includes(v)){
    const t=der.findIndex(x=>esColor(x)||clase(x)==='color')
    if(t>=0&&!categoria&&pos<0&&indice<0){
     const inicio=der.slice(0,t).findIndex(x=>x.k==='de'||x.k==='del')
     const coloreado=tema(der.slice(0,inicio>=0?inicio:t))
     const elegida=copulas.has(v)||!coloreado.length?sujeto:coloreado
     const color=esColor(der[t])?der.slice(t,t+1):der.slice(t+1)
     anotar('color',elegida,color,{vago:!esColor(der[t])&&!esColor(color[0])&&(!valido(color)||color.length!==1||esDet(der[t-1]))})
    }
   }
   if((v==='ser'&&salto(der)||manufactura(xs[n.j])&&salto(der))&&!publico(obj[1])&&!esColor(obj[1])&&categoria!=='color'){
    const mat=valor(obj.slice(1))
    if(!esDet(obj[1]))anotar('material',sujeto,mat,{vago:clase(mat[0])==='material'})
    else if(clase(mat[0])==='material')anotar('material',sujeto,[],{vago:true})
   }
   if(negado&&v==='estar'&&der.some(t=>['alli','ahi','aqui'].includes(t.k)))anotar('lugar',sujeto,[])
   if(pos>=0){
    const sitio=valor(puntual(local))
    const ubicable=ubicar.has(v)||inicio.has(v)||fin.has(v)||v==='haber'
    const foco=ubicable&&directo.length?tema(directo):sujeto.length?sujeto:primera?yo:[]
    if(copulas.has(v)||ubicable||afin(v,'vivir')||['trabajar','estudiar','nacer','ir','viajar','hallar','encontrar'].includes(v)){
     const tipo=locativo(v)
     anotar(tipo,foco,sitio,{vago:!valido(sitio)||clase(sitio[0])==='lugar'})
     if(v==='ser'&&der[pos].k==='en'&&sitio.length&&!esDet(local[0])&&!publico(sitio[0]))
      anotar('idioma',foco,sitio,{vago:!valido(sitio)||clase(sitio.at(-1))==='idioma'})
    }
   }
   for(const [tipo,conjunto] of [['dia',dias],['mes',meses]]){
    const t=xs.find(x=>conjunto.has(x.k))
    const motivo=t?tema(iz.filter(x=>x!==t)):sujeto
    if(!llamada&&(t||der.some(x=>clase(x)===tipo))){
     const foco=motivo.length?motivo:enlace&&sujeto.length?sujeto:[xs[n.i]]
     anotar(tipo,foco,t?[t]:[],{vago:!t})
    }
   }
   // Un mismo verbo activo puede aparecer con el complemento antepuesto.
   if(!copulas.has(v)&&!llamada&&!gustos.has(v)&&v!=='haber'){
    const marco=iz[0]?.k==='en'||iz[0]?.k==='sobre'
    const agente=marco?valor(pre):izq
    const cosa=marco?izq:tema(directo)
    if(agente.length&&cosa.length&&v!=='tener'&&v!=='ir'&&(!marco||!primera)){
     anotar('agente',cosa,agente)
     if(!marco)anotar('objeto',tema(agente),directo)
    }
   }
   if(!negado&&(elegir.has(v)||v==='quedar'&&der[0]?.k==='con')){
    const x=valor(der.slice(['con','por'].includes(der[0]?.k)?1:0))
    const foco=tema(x)
    const autor=iz.some(x=>x.k==='me')||!izq.length&&primera?yo:izq
    if(foco.length&&autor.length){
     focos.push({autor,xs:foco,v,f,vago:!valido(x)})
     if(x[0]?.k==='de'||x[0]?.k==='del'||!valido(x))anotar('eleccion',autor,foco,{vago:!valido(x)})
    }
   }
   if(datos.length>antes){
    pendiente=false
   }
   coordinada={...n,cabeza:sujeto}
  }
 }
 return {datos,focos,fuentes}
}
