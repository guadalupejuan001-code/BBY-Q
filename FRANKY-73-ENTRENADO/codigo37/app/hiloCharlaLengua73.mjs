// Análisis del turno personal. Las palabras funcionales orientan la lectura.
// Los temas, nombres y valores salen de los propios turnos.
import {leer,nucleo} from './escenaCotidiano73.mjs'
import {literal73,leerAfecto73} from './maticesCharla73.mjs'
import {grupo,articulo,esColor,correccion} from './semlexico72.mjs'

const nexo=grupo('a al ante bajo con de del desde en entre hacia hasta para por sobre tras sin junto dentro debajo encima detras frente durante')
const union=grupo('y e o u ni pero que sino porque como cuando mientras aunque donde si pues entonces luego tambien ademas despues')
const pro=grupo('lo le les me nos se te yo tu ella ellas ellos eso esto aquello conmigo contigo usted ustedes ti vos algo alguien nada nadie')
const vago=grupo('nuestro nuestra nuestros nuestras muy mas mucho mucha muchos muchas tanto poco casi tan bastante realmente aqui ahi alli ya ahora antes aun todavia solo tampoco bien mal muy bastante si no nunca siempre hoy ayer mañana vez veces dias pronto hace todo toda todos todas mismo misma otro otra otros otras primer primera primero ultimo ultima nuevo nueva gran buen buena mejor mejores')
const inicio=grupo('bueno oye hola mira pues bueno ver resulta pasa sabes franky che bro eh vaya perdon disculpa gracias vale ok claro dale ademas algo ver')
const interrog=grupo('que cual cuales quien quienes cuando cuanto cuantas cuantos cuanta donde adonde como')
const memoria=grupo('recuerdas recordas recordais acuerdas acordas recuerdame recordarme recordame recuerdeme recordarias recuerden repiteme refrescame recapitulamos')
const resumen=grupo('resume resumen resumir resumeme resumirme resumamos recapitula recapitulemos repasa repasemos recuento')
const relato=grupo('conte dije decia mencione comente explique platique habia contado dicho mencionado explicado comentado contando diciendo hablando hablamos hablabamos hablado charlamos conversamos conversado conversabamos tratando tratabamos quedamos ibamos')
const meta=grupo('tema temas asunto asuntos haz conversacion conversando charla hablamos hablar hablamos antes anterior anteriores previo ultima vez rato principio inicio hasta primero final rato eso detalle detalles acordas dicho pasado aqui esta hoy todo historia cosa cosas pasado otro otra nuevo nueva favor porfa porfi puedes podes dime decirme hazme dame quiero saber me recuerdas sabes pasar paso hacer hice hacia hablamos mas solo ahora poco entonces exactamente referente respecto acerca sobre cuentame')
const retorno=grupo('vuelvo retorno retoma retomar retomemos retomamos retomo retomando retomalo volvamos volviendo regresemos regresando continuemos continuar sigamos seguir volvemos')
const cambio=grupo('cambiando cambio cambiemos cambiamos cambiar pasemos pasamos hablemos')
const centro=grupo('tema asunto cosa')
const revision=new Set([...correccion,...grupo('equivoque confundi equivocacion disculpa quise referia error corrijamos rectificar rectifico equivocaste confundiste')])
const reserva=grupo('quizas quiza podria seria habria hubiera supongamos imagina sueño soñe imagino ojala posiblemente seguramente creo')
const vacio=new Set([...articulo,...nexo,...pro,...union,...vago,...inicio,...interrog])
const operadores=new Set([...meta,...memoria,...relato,...retorno,...resumen,...cambio,...revision])
const fecha=grupo('lunes martes miercoles jueves viernes sabado domingo ayer hoy mañana anoche anteayer pasado enero febrero marzo abril mayo junio julio agosto septiembre setiembre octubre noviembre diciembre')
const lugar=grupo('en sobre debajo encima bajo dentro entre junto hacia hasta al')
const nombre=grupo('nombre nombres apodo llamarse llamado llamada bautice apode bautizamos llame llaman llama llamo llamaba llamamos')
const nominacion=grupo('llamado llamada apodado apodada llamado bautice bautizamos apode bautizado bautizada')
const predicativo=grupo('ser estar tener haber hacer quedar seguir poder dar sentir querer ir')
const pose=grupo('mi mis nuestro nuestra nuestros nuestras')
const propio=x=>!!x&&x.t[0]!==x.t[0].toLowerCase()
const algun=(xs,g)=>xs.some(x=>g.has(x.k))
const textos=xs=>xs.map(x=>x.t).join(' ')
const util=x=>x&&!vacio.has(x.k)&&!fecha.has(x.k)&&x.k!==','&&x.n===null
const articuloDe=x=>!!x&&(articulo.has(x.k)||pose.has(x.k)||x.k==='al'||x.k==='del')
export const claves=xs=>xs.filter(x=>util(x)&&!operadores.has(x.k)).map(x=>x.raiz)

// Los marcadores de actitud pueden funcionar también como sustantivos.
// Sólo se apartan en el margen ante una pausa o una cláusula independiente.
const enfasis=grupo('verdad neta realidad serio')
const directo=grupo('yo me nos mi mis se le les lo pero hoy ayer mañana')
const relleno=grupo('bueno pues oye mira eh uf uff che bro')
const presentacion=grupo('cuento comento explico digo resulta pasa veras contar contarte decirte comentarte aclararte')
function bordes(xs,s){
 const fin=literal73(s.slice(xs[0].i,xs.at(-1).j),1200)
 if(fin){
  const desde=s.slice(xs[0].i,xs.at(-1).j).lastIndexOf(fin)
  const ultimo=xs[0].i+desde+fin.length
  if(desde>=0)while(xs.length&&xs.at(-1).i>=ultimo)xs.pop()
 }
 while(xs.length&&xs.at(-1).k===',')xs.pop()
 while(xs.length>1&&(relleno.has(xs[0].k)||xs[0].k===','))xs.shift()
 let i=['la','en','de'].includes(xs[0]?.k)?1:0
 if(enfasis.has(xs[i]?.k)){
  i++
  if(xs[i]?.k==='es'&&xs[i+1]?.k==='que')i+=2
  if(xs[i]?.k===','||xs[i]?.k==='que')i++
  else if(!directo.has(xs[i]?.k)&&xs[i]?.persona!==1)return xs
  return xs.slice(i)
 }
 return xs
}

// Se conserva el intervalo del texto aportado, incluso cuando el lector omite
// signos de apertura o devuelve lemas diferentes de las formas superficiales.
export function segmentos(texto){
 const s=texto.normalize('NFC'),xs=leer(s)
 let p=0
 for(const x of xs){
  x.i=s.indexOf(x.t,p)
  x.j=p=x.i+x.t.length
 }
 const partes=[]
 let a=0
 function emitir(b,fin){
  const trozo=xs.slice(a,b)
  if(!trozo.length)return
  const pregunta=s.slice(trozo.at(-1).j,fin).includes('?')
  let t=bordes(trozo,s)
  // Analizar el predicado subordinado cuando el principal sólo introduce
  // el relato del hablante. Mantener intactas las preguntas indirectas.
  const nexo=t.findIndex(x=>x.k==='que')
  if(!pregunta&&nexo>0&&nexo<6&&t.length>nexo+2&&presentacion.has(t[nexo-1].k)&&
    t.slice(0,nexo-1).every(x=>['yo','te','les','quiero','queria','lo','que'].includes(x.k)))t=t.slice(nexo+1)
  if(t.length)partes.push({xs:t,pregunta})
 }
 for(let i=1;i<xs.length;i++){
  const corte=s.slice(xs[i-1].j,xs[i].i)
  const coord=(xs[i].k==='y'||xs[i].k===','&&!algun(xs,revision)&&!xs.some(x=>x.k==='no'))&&xs[i-1].k!==','&&i>a+1&&
    nucleo(xs.slice(a,i))&&nucleo(xs.slice(i+1,i+7))&&!s.includes('?')
  if(coord||[...corte].some(c=>'.?!;¿\n'.includes(c))){
   emitir(i,xs[i].i)
   a=i+Number(!!coord)
  }
 }
 emitir(xs.length,s.length)
 return partes
}

export function intencion({xs,pregunta},acto){
 const ks=xs.map(x=>x.k),primero=xs.find(x=>!inicio.has(x.k)&&x.k!==','&&x.k!=='y')
 const incluye=k=>ks.includes(k)
 const preguntaLibre=pregunta||interrog.has(primero?.k)&&!['animo','alegria'].includes(acto)||algun(xs,memoria)||algun(xs,resumen)
 const nominal=xs.some(x=>nombre.has(x.k)&&x.t.toLowerCase()!=='llamó')||incluye('puse')&&(incluye('le')||incluye('les'))
 const yo=nominal&&(incluye('me')&&!incluye('se')&&!incluye('le')&&!incluye('mi')||ks[ks.indexOf('nombre')-1]==='mi'&&!incluye('de'))
 const cita=algun(xs,relato)&&!incluye('dijiste')&&!incluye('contaste')
 const solicita=algun(xs,memoria)||algun(xs,resumen)||cita&&preguntaLibre
 const pronombre=algun(xs,pose)||incluye('yo')||incluye('me')
 const llamada=incluye('te')&&!cita&&!algun(xs,memoria)
 const vuelta=algun(xs,retorno)&&(acto==='retoma'||incluye('lo')||algun(xs,centro)||incluye('antes')||xs.some(x=>retorno.has(x.k)&&!['vuelvo','seguir','continuar','volvemos'].includes(x.k)))
 const retoma=vuelta||acto==='retoma'&&!solicita&&(incluye('antes')||incluye('anterior')||incluye('lo')||incluye('tema'))
 const consulta=solicita||retoma||preguntaLibre||acto==='retoma'&&ks[0]==='y'
 const cambioTema=algun(xs,cambio)&&(algun(xs,centro)||incluye('hablemos')||incluye('pasemos'))||
   algun(xs,centro)&&ks.slice(0,3).some(k=>k==='otro'||k==='otra'||k==='nuevo'||k==='nueva')
 const corregir=!consulta&&(acto==='rectifica'||algun(xs.slice(0,4),revision)||incluye('sino')||
  incluye('no')&&incluye(',')&&algun(xs,nombre))
 const previa=incluye('anterior')||incluye('antes')||incluye('antesito')
 const antesDe=ks.some((k,i)=>k==='antes'&&['de','del'].includes(ks[i+1]))
 const persona=xs.some(x=>x.persona===1&&!operadores.has(x.k)&&!vacio.has(x.k))||incluye('me')&&xs.some(x=>x.v==='gustar'||x.v==='encantar')
 const abierta=incluye('sabes')&&preguntaLibre&&!incluye('te')||ks[0]==='y'&&['retoma','seguimiento'].includes(acto)&&pronombre||
   preguntaLibre&&pronombre&&(incluye('cual')||incluye('que')&&xs.some(x=>x.persona===3))
 const completa=algun(xs,resumen)||ks.some(k=>['todo','temas','conversacion','charla','hasta','hemos'].includes(k))||xs.some(x=>x.t.toLowerCase()==='mí')
 const ejes=nominal?'nombre':incluye('adonde')||incluye('donde')&&!cita?'lugar':
  incluye('cuando')||incluye('dia')&&!cita||incluye('fecha')?'fecha':incluye('hora')?'hora':
  incluye('edad')||incluye('años')&&incluye('cuantos')?'edad':incluye('color')?'color':incluye('cuantos')||incluye('cuantas')?'cantidad':''
 const terminos=xs.filter(x=>util(x)&&!operadores.has(x.k)&&!nombre.has(x.k)&&
  !['dia','fecha','hora','edad','años','color','llamaba','puse','eramos','era','habia','ahora','podemos','podrias','si','todavia'].includes(x.k)&&
  (!x.v||!predicativo.has(x.v)||articuloDe(xs[xs.indexOf(x)-1])))
 return {consulta,solicita,abierta,retoma,cambioTema,corregir,previa,yo,nominal,pronombre,persona,
  ejes,terminos,completa,llamada,antesDe,quien:incluye('quien'),fecha:xs.find(x=>fecha.has(x.k))?.k}
}

export function reparar(xs){
 if(xs[0]?.k==='no'&&xs[1]?.k===',')xs=xs.slice(2)
 const neg=xs.findIndex(x=>x.k==='no')
 const separador=xs.findIndex((x,i)=>i>neg&&(x.k==='sino'||x.k===','&&neg>=0))
 let nuevo=xs,retirado=[]
 if(neg>=0&&separador>=0){
  retirado=xs.slice(neg+1,separador)
  nuevo=xs.slice(separador+1)
 }else if(neg>0&&xs[neg-1].k===','){
  retirado=xs.slice(neg+1)
  nuevo=xs.slice(0,neg-1)
 }else if(neg>=0&&xs[neg+1]?.k!==','){
  return {nuevo:[],retirado:xs.slice(neg+1)}
 }
 while(nuevo.length&&(revision.has(nuevo[0].k)||[',','me','en','realidad','decir','era','sino','bien','mas','es','que','fue'].includes(nuevo[0].k)&&nuevo[1]?.k!=='llamo'))nuevo=nuevo.slice(1)
 return {nuevo,retirado}
}

function sintagma(xs,i){
 const r=[]
 for(let j=i;j<xs.length&&j<i+5;j++){
  const x=xs[j]
  if(j!==i&&(x.k==='de'||x.k==='del')&&util(xs[j+1])){r.push(x);continue}
  if(!util(x)||nominacion.has(x.k)||j>i&&(propio(x)&&!propio(xs[i])&&xs[j-1].k!=='de'||
    x.v&&!propio(x)&&xs[j-1].k!=='de'&&xs[j-1].k!=='del'||esColor(x)))break
  r.push(x)
 }
 return r
}
function etiqueta(xs,n,marca){
 const candidatas=[]
 for(let i=0;i<xs.length;i++){
  const x=xs[i],ant=xs[i-1]
  if(!util(x)||i>=marca||x.k==='nombre'||n&&i>=n.i&&i<=n.j||esColor(x)&&!propio(x))continue
  const det=!!(articuloDe(ant)||articuloDe(xs[i-2])&&vago.has(ant?.k))
  const sujeto=!!(n&&i<n.i&&!nexo.has(ant?.k))
  if(!det&&x.v&&!propio(x)&&x.persona&&x.v!=='trabajar')continue
  const grupo=sintagma(xs,i)
  if(!grupo.length)continue
  const peso=Number(det)*6+Number(sujeto)*4+Number(pose.has(ant?.k))*2+
    Number(propio(x))*2+Number(n&&i===n.j+1)*2-Number(!!x.v&&!det)-i/30+
    Number(x.v===x.k&&n&&['gustar','encantar','empezar'].includes(n.v)&&!articuloDe(xs[i+1]))*6
  candidatas.push({grupo,peso,det,sujeto,ant,despues:xs[i+grupo.length]})
 }
 return candidatas.sort((a,b)=>b.peso-a.peso)[0]
}
function valor(xs,i){
 if(!util(xs[i])||articuloDe(xs[i]))return []
 let j=i+1
 while(j<xs.length&&j<i+3&&propio(xs[j])&&util(xs[j]))j++
 return xs.slice(i,j)
}

export function leerDetalle(xs){
 const n=nucleo(xs),ks=xs.map(x=>x.k)
 const enlaza=algun(xs.slice(0,4),grupo('le les ella ellos ellas lo su sus eso esto'))||
   xs[0]?.t.toLowerCase()==='él'||['la','las','los'].includes(ks[0])&&n?.i===1
 const incierto=algun(xs,reserva)||ks[0]==='si'&&xs[0].t.toLowerCase()!=='sí'||ks.includes('o')
 const negativo=ks.includes('no')||ks.includes('nunca')
 const marca=xs.findIndex((x,i)=>nominacion.has(x.k)||x.v==='llamar'&&x.t.toLowerCase()!=='llamó'&&['se','me','le','lo','la','les'].includes(ks[i-1])||
  x.v==='poner'&&ks.includes('le')||x.k==='nombre'&&['es','era'].includes(ks[i+1]))
 const quien=etiqueta(xs,n,marca<0?xs.length:marca)
 const propioUsuario=marca>=0&&((ks[marca-1]==='me'&&xs[marca]?.v==='llamar')||
  ks[marca]==='nombre'&&ks[marca-1]==='mi')||n?.v==='ser'&&ks[n.i]==='soy'&&propio(xs[n.j+1])
 let alias=[]
 if(marca>=0){
  let i=marca+1
  while(['de','nombre','es','era','como'].includes(ks[i]))i++
  if(xs[marca].v!=='poner'||propio(xs[i])||i>marca+1||i===xs.length-1)alias=valor(xs,i)
 }else if(propioUsuario)alias=valor(xs,n.j+1)
 else if(quien&&propio(quien.despues)&&!quien.grupo.some(propio))alias=valor(xs,xs.indexOf(quien.despues))
 else if(quien?.despues?.k===','&&propio(xs[xs.indexOf(quien.despues)+1])&&ks[xs.indexOf(quien.despues)+2]===',')alias=valor(xs,xs.indexOf(quien.despues)+1)
 else if(quien&&propio(quien.grupo[0])&&quien.sujeto)alias=quien.grupo
 if(negativo||incierto)alias=[]
 const tema=propioUsuario?'tu nombre':textos(quien?.grupo??[])
 const ajeno=['su','sus'].includes(quien?.ant?.k)||quien?.grupo.some(x=>x.k==='del')
 const afecto=!quien?.det&&!quien?.sujeto&&leerAfecto73(textos(xs))
 const valoracion=!!afecto?.eje&&afecto.personal
 const fechaD=xs.find(x=>fecha.has(x.k))?.t
 const hora=xs.find((x,i)=>x.n!==null&&['a','desde','hasta'].includes(ks[i-2])&&['las','la'].includes(ks[i-1]))?.t
 const edad=xs.find((x,i)=>x.n!==null&&['año','años','meses','mes'].includes(ks[i+1]))?.t
 const color=xs.find(x=>esColor(x)&&!alias.includes(x))?.t
 const sitio=xs.some((x,i)=>lugar.has(x.k)&&xs[i+1]||['detras','delante','frente'].includes(x.k)&&xs[i+1])
 const cantidad=xs.some(x=>x.n!==null)
 const campos={fecha:fechaD,hora,edad,color,lugar:sitio,nombre:textos(alias),cantidad}
 return {tema,nombre:campos.nombre,campos,claves:new Set(claves(xs)),xs,verbo:n?.v,yo:propioUsuario,
  nucleo:quien?.grupo[0]?.raiz,ajeno,explicito:!!(quien?.det||quien?.sujeto),
  continua:valoracion||enlaza&&!quien?.sujeto||n?.v==='estar'&&n.i===n.j&&(!quien?.det||quien?.ant?.k==='poco')||marca>=0&&!quien||n?.persona===3&&!quien?.sujeto&&n.i<=1&&!ks.includes('me')&&!pose.has(quien?.ant?.k),
  incierto,negativo,marca}
}
