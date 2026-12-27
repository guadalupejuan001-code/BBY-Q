// Memoria de cálculo temporal. Separamos el propietario de los objetos de
// los papeles de la conversación. Un movimiento corregido se sustituye.
import {cantidad56,sustantivo56} from './numero56.mjs'
import {normal59 as norm} from './indice59.mjs'
import {lema62} from './regla62.mjs'
import {reservado24} from './aprender24.mjs'

const medidas=/\b(?:kilogramos?|gramos?|miligramos?|kilos?|litros?|mililitros?|metros?|centimetros?|kilometros?|horas?|minutos?|segundos?|kg|ml|mg|cm|km|g|l|h|s|m|min|newtons?|julios?|volts?|voltios?|ohms?|joules?|vatios?|energia|potencia|distancia|rapidez|velocidad|aceleracion|masa|peso corporal|densidad|volumen|tiempo|perimetro|altura|area|fuerzas?|moles?|atomos?|moleculas?)\b/
const cambio=/\b(?:corrijo|correccion|rectifico|me equivoque|quise decir|en realidad|mejor dicho|perdon|quise poner)\b/
const elegir=/\b(?:que operacion|cual operacion|la operacion|operacion (?:va|hago|uso)|sumar o restar|restar o sumar|dividir o multiplicar|multiplicar o dividir|que cuenta (?:va|hago|uso)|uso la suma|suma o resta)\b/
const pregunta=/\b(?:cuant[oa]s?|calcul[ae]|dime|averigua|que porcentaje|cual es el total|que cantidad|que fraccion|que diferencia)\b/
const prohibido=/\b(?:traduce|conjuga|reescribe|copia la frase|copiar|invierte|olvida|otra cosa|cambio de tema|borra|sin recordar|no aprendas|no guardes|no lo guardes|no analices|privado|solo escucha|sin registrar|no recuerdes|no anotes|no memorices|no registres|pausa|supongamos|imagina|hipotesis|si fuera|si tuviera|seria falso|nunca|aproximadamente|al menos|mas de|menos de|casi|tal vez|unos|unas|alguna[so]?|varios|varias|no (?:tengo|tenia|tiene|regalo|recibio|regale|recibi|compre|gaste|hay|eran|fueron|son|calcules|quiero|debes|hagas))\b/
const inicios='tenia|tiene|tengo|teniamos|tenemos|habia|empezo con|empece con|arranque con|arranco con|contaba con|inicie con|inicio con|llevaba|traia'
const suma='recibi|recibio|compre|compro|gane|gano|obtuve|obtuvo|agregue|agrego|añadi|añadio|encontre|encontro|consegui|consiguio|me dieron|me regalaron|le regalaron|le dieron|me llegaron|le llegaron'
const resta='regalo|regale|perdio|perdi|gasto|gaste|entrego|entregue|vendio|vendi|dio|di|uso|use|retiro|retire|consumio|consumi|repartio|reparti|presto|preste|devolvio|devolvi|pago|pague|saco|saque'
const mover=new RegExp('^(?:(?:el |la |mi )?([a-zñ]+) )?('+inicios+'|'+suma+'|'+resta+') (\\d+)(?: ([a-zñ]+))?(?: (?:mas|en total|de regalo))?$','u')
const inicia=new RegExp('^(?:'+inicios+')$'),entra=new RegExp('^(?:'+suma+')$')
const plural=(n,p)=>{const f=sustantivo56(p);return (n===1?f?.baseSingular:f?.basePlural)||p}
const datos=(texto,operacion,info,prueba,estado='comprobado')=>({texto,operacion,datos:info,prueba,estado})
const pedir=(t,info)=>datos(t,'precisar el inventario',info,'Falta un dato inequívoco para cerrar la cuenta.','pendiente')
const fmt=x=>String(Number(x.toPrecision(12)))
const exacto=x=>Number.isSafeInteger(x)&&x>=0
const articulo=/^(?:un|una)$/
function numerar(n){
 const t=n.split(' '),salida=[]
 for(let i=0;i<t.length;i++){
  let s=t[i]
  if(!articulo.test(s)&&(cantidad56(s)!==null||s==='ciento')&&!/^\d/.test(s)){
   for(let j=Math.min(i+9,t.length);j>i;j--){
    const p=t.slice(i,j).join(' ')
    if(/\d/.test(p))continue
    const v=cantidad56(p)
    if(v!==null){s=String(v);i=j-1;break}
   }
  }
  salida.push(s)
 }
 return salida.join(' ')
}
const nombre=(q,k)=>q.match(/[\p{L}]+/gu)?.find(z=>norm(z)===k)||k
const mismas=(a,b)=>lema62(a)===lema62(b)
function leerFicha(n,q){
 const nums=n.replace(/\bcada 1\b/g,'cada uno').match(/\d+/g)||[]
 let m
 if((m=n.match(/\b(\d+) ([a-zñ]+) (?:de|con) (\d+) ([a-zñ]+)\b/))&&/\b(?:cada|paquetes?|grupos?|lotes?|cajas?|bolsas?|filas?|cajones?|costales?|botes?|equipos?|estuches?)\b/.test(n)){
  const ya=n.slice(m.index+m[0].length).match(/\b(?:tengo|tiene|consegui|junte|reuni|llevo|prepare|compre|hay) (\d+)(?: ([a-zñ]+))?/)
  if(ya&&ya[2]&&!mismas(ya[2],m[4]))return null
  if(nums.length!==(ya?3:2))return null
  return {tipo:'lote',a:+m[1],b:+m[3],obj:nombre(q,m[4]),ya:ya?+ya[1]:null}
 }
 if((m=n.match(/\b(\d+) ([a-zñ]+) (?:(?:me )?(?:cuesta|cuestan|costaron|costaba|vale|valen)|por) (\d+) (pesos?|euros?|dolares?)\b/))&&!/\b(?:oferta|impuestos?|envio|recargo|descuento|gratis)\b/.test(n))
  return {tipo:'precio',a:+m[1],b:+m[3],obj:nombre(q,m[2]),moneda:m[4]}
 if((m=n.match(/\b(?:vendi|vendio|vendimos) (\d+) ([a-zñ]+) a (\d+) (pesos?|euros?|dolares?) (?:cada|por)\b/)))
  return {tipo:'venta',a:+m[1],b:+m[3],obj:nombre(q,m[2]),moneda:m[4]}
 if((m=n.match(/\b(?:conte|contamos|habia|guarde|anote|tenia|esperaba|registre|eran) (\d+) ([a-zñ]+) .{0,80}?\b(?:vi|encontre|quedaron|habia|hay|aparecen|aparecieron|lei|conte|solo veo) (?:solo )?(\d+)\b/))&&nums.length===2)
  return {tipo:'conteo',a:+m[1],obj:nombre(q,m[2]),b:+m[3]}
 if((m=n.match(/\b(?:revise|revisamos|comprobe|procesamos|hay|son|de) (\d+) ([a-zñ]+) (?:y |de ellos |de ellas )?(\d+) (.{0,40}?)\b(error(?:es)?|mal|fallaron|fallas?|defectuos[ao]s?|incorrect[ao]s?|correct[oa]s?|bien|pasaron)\b/))&&nums.length===2)
  return {tipo:'parte',a:+m[1],obj:nombre(q,m[2]),b:+m[3],positiva:/^(?:correct|bien|pasaron)/.test(m[5])}
 if((m=n.match(/\b(?:hice|hizo|termine|termino|fabrique|produje|produjo|vendi|vendio) (\d+) ([a-zñ]+) y (?:hoy |despues |luego )?(?:hice|hizo|termine|termino|fabrique|produje|produjo|vendi|vendio) el (doble|triple|cuadruple)\b/)))
  return {tipo:'periodos',a:+m[1],b:({doble:2,triple:3,cuadruple:4})[m[3]],obj:nombre(q,m[2])}
 if((m=n.match(/\b(?:tengo|tenemos|repartir|distribuir|acomodar|reparto|hay|son|tiene) (\d+) ([a-zñ]+) .{0,60}?\b(?:entre|en) (\d+) ([a-zñ]+)\b/))&&/\b(?:misma cantidad|igual(?:es)?|equitativa\w*|por igual|repart\w*|distribu\w*)\b/.test(n))
  return {tipo:'reparto',a:+m[1],b:+m[3],obj:nombre(q,m[2])}
 if((m=n.match(/\b(?:juntaron|junte|reuni|reunimos|tengo|tenia|hay|habia|tiene|tenemos) (\d+) ([a-zñ]+)(?: ([a-zñ]+))? y (\d+) ([a-zñ]+)\b/))&&nums.length===2){
  if(mismas(m[2],m[5])||m[3]&&/^(?:roj|azul|verde|morad|amarill|negr|blanc|gris|ros|naranj|marron|grande|pequeñ)/.test(m[5]))
   return {tipo:'grupos',a:+m[1],b:+m[4],obj:nombre(q,m[2])}
 }
 if(/\b(?:juntar|juntando|sumando|reunir|combinar)\b/.test(n)&&/\b(?:importes|cantidades|gastos|grupos|totales)\b/.test(n))return {tipo:'juntar'}
 return null
}
function operar(f,n){
 const {a,b,tipo,obj,ya}=f
 const solo=elegir.test(n),sinResultado=solo&&/\b(?:sin (?:calcular|resolver|hacer|dar)|no (?:hace falta|lo resuelvas|necesito)|solo dime)\b/.test(n)
 const resolver=(op,motivo,exp,v,prueba,unidad='',ok=true)=>{
  const t=op+' para '+motivo+'. '+exp
  if(sinResultado)return datos(t+'.',op,exp,motivo,'deducido')
  if(!ok||!Number.isFinite(v)||Math.abs(v)>1e12)return pedir('No pude verificar la operación con esos datos.',exp)
  return datos(t+' = '+fmt(v)+(unidad?' '+plural(v,unidad):'')+'.',op,exp,prueba)
 }
 if(tipo==='juntar')return solo?datos('Usa la suma para juntar los importes.','Sumar','Se busca reunir cantidades.','No necesito inventar los valores para elegir la operación.','deducido'):null
 if(!solo&&!pregunta.test(n)&&!/(?:puedes decirme|dime|calcular) (?:la |mi )?(?:ganancia|utilidad|beneficio)/.test(n))return null
 if(tipo==='reparto'&&/\b(?:cada|por (?:persona|grupo|caja)|operacion|reparte)\b/.test(n)){
  if(!b)return pedir('Para repartir necesito un número positivo de grupos.',String(b))
  if(a%b&&!solo)return datos('En cada grupo van '+Math.floor(a/b)+' y sobran '+a%b+'.','Dividir con residuo',a+' ÷ '+b,b+' × '+Math.floor(a/b)+' + '+a%b+' = '+a+'.')
  return resolver('Dividir','repartir en partes iguales',a+' ÷ '+b,a/b,'La cantidad de cada grupo por '+b+' debe dar '+a+'.',obj)
 }
 if(tipo==='grupos'||tipo==='conteo'){
  const resta=/\b(?:diferencia|faltan|faltaron|perdieron|sobran|mas que|menos que|cuantos menos|cuantos mas|faltantes)\b/.test(n)
  if(!resta&&!/\b(?:total|sum[aá]n|en conjunto|juntos|juntas)\b/.test(n))return null
  if(tipo==='conteo'&&!resta)return null
  if(resta&&tipo==='conteo'&&b>a&&/falt/.test(n))return datos('No faltan elementos. Hay '+(b-a)+' más.','Comparar inventarios',a+' y '+b,b+' − '+a+' = '+(b-a)+'.')
  const mayor=Math.max(a,b),menor=Math.min(a,b),v=mayor-menor
  return resta?resolver('Restar','hallar la diferencia',mayor+' − '+menor,v,v+' + '+menor+' = '+mayor+'.',obj,v+menor===mayor):
    resolver('Sumar','reunir ambos grupos',a+' + '+b,a+b,(a+b)+' − '+b+' = '+a+'.',obj,a+b-b===a)
 }
 if(tipo==='lote'){
  const total=a*b
  if(/\b(?:faltan|falta|me hacen falta|mas necesito)\b/.test(n)){
   if(ya===null)return pedir('¿Cuántas unidades tienes ya?',a+' × '+b)
   const v=Math.max(0,total-ya)
   return resolver('Multiplicar y restar','calcular lo que falta',a+' × '+b+' = '+total+'. '+(ya>total?'Ya alcanzaste el total. Faltan':'Del total, '+total+' − '+ya),v,'Objetivo '+total+', reunidas '+ya+'.',obj,exacto(total)&&v+ya>=total)
  }
  if(!solo&&!/\b(?:total|hay|necesito|en conjunto|suman|son)\b/.test(n))return null
  return resolver('Multiplicar','contar unidades de todos los grupos',a+' × '+b,total,'Hay '+a+' grupos de '+b+' unidades.',obj,exacto(total)&&(b===0||total/b===a))
 }
 if(tipo==='periodos'&&/\b(?:total|entre|juntos|en los|ambos)\b/.test(n)){
  const v=a+a*b
  return resolver('Multiplicar y sumar','reunir ambos periodos',a+' + '+a+' × '+b,v,v+' − '+a+' = '+a*b+'.',obj,v-a===a*b)
 }
 if(tipo==='parte'&&/\b(?:porcentaje|por ciento)\b/.test(n)){
  if(!a||b>a)return pedir('Revisa el total y el tamaño del grupo.',b+' de '+a)
  const buena=/\b(?:bien|correct\w*|sin error\w*|pasaron|sin fallas)\b/.test(n)
  const mala=/\b(?:mal|incorrect\w*|defectu\w*|con error\w*|fallaron)\b/.test(n)
  if(!buena&&!mala)return null
  const parte=buena===f.positiva?b:a-b
  return resolver('Dividir y multiplicar por cien','obtener el porcentaje',parte+' ÷ '+a+' × 100',parte/a*100,parte+' de '+a+' '+obj+'.','%')
 }
 if(tipo==='precio'&&/\b(?:cuesta|cuestan|pagaria|por pieza|unitario|pagare|costaria|costarian|precio|serian|valen)\b/.test(n)){
  const k=n.match(/\b(?:serian|cuesta|cuestan|pagaria por|por|valen|costarian) (\d+|un|una)(?: ([a-zñ]+))?/)
  if(k?.[2]&&!mismas(k[2],obj)&&!['al','por','del','solo','sola'].includes(k[2]))return null
  if(!k&&!/\b(?:cada|unitario|por pieza)\b/.test(n))return null
  if(!a)return pedir('¿Cuántas piezas compraste?',String(a))
  const cant=k?cantidad56(k[1]):1,v=b*cant/a
  return resolver('Dividir y multiplicar','usar el mismo precio por pieza',b+' ÷ '+a+' × '+cant,v,fmt(b/a)+' '+f.moneda+' por unidad.',f.moneda,Math.abs(v*a-b*cant)<1e-7)
 }
 if(tipo==='venta'&&/\b(?:ganancia|utilidad|gane|ganancia neta|beneficio)\b/.test(n)&&exacto(a*b))
  return pedir('El ingreso fue de '+a*b+' '+f.moneda+'. Para calcular la ganancia neta me faltan los costos y gastos.',a+' × '+b)
 return null
}
export function crearSaldos64(){
 let libro=[],ficha=null,turnos=0
 function borrar(){libro=[];ficha=null;turnos=0}
 function turno(q){
  if(typeof q!=='string'||q.length>640||!q.trim()||q.trim().startsWith('/')||reservado24(q)){borrar();return null}
  const plano=norm(q)
  if(prohibido.test(plano)||/\d[.,]\d|[-−+]\s*\d|[≈<>±~="«»]/.test(q)){borrar();return null}
  turnos++
  libro=libro.filter(x=>turnos-x.t<=7)
  if(ficha&&turnos-ficha.t>4)ficha=null
  if(medidas.test(plano))return null
  const n=numerar(plano)
  if((n.match(/\d+/g)||[]).some(x=>+x>1e6))return null
  const nueva=leerFicha(n,q)
  if(nueva){ficha={...nueva,t:turnos};return operar(ficha,n)}
  const corregir=cambio.test(n)
  const inicio=n.split(/\b(?:cuantas?|cuantos?|dime|para averiguar|que operacion|calcula|tendria que)\b/)[0]
  const pedazos=inicio.replace(cambio,' ').trim().split(/ +(?:y |luego |despues |entonces |pero )+/)
  let activo=libro.at(-1),escrito=false
  for(const pedazo of pedazos){
   const trozo=pedazo.replace(/^(?:(?:ayer|hoy|ahora|luego|despues|primero|al principio|al inicio|franky|oye|en realidad|al final) )+/,'').trim()
   const m=trozo.match(mover)
   if(!m)continue
   const [,persona,verb,cantidad,s]=m
   const base=inicia.test(verb)
   const actor=persona||(base&&!corregir?'yo':activo?.actor)
   let obj=s&&s!=='mas'?nombre(q,s):null
   if(!actor||base&&!obj&&!corregir)continue
   let registro=libro.findLast(z=>z.actor===actor&&(!obj||mismas(z.obj,obj)))
   if(base){
    if(!obj)obj=registro?.obj
    if(!obj)continue
    registro={actor,nombre:actor==='yo'?'Saldo':nombre(q,actor),obj,base:+cantidad,movs:corregir&&registro?registro.movs:[]}
   }else{
    if(!registro)continue
    const valor=(entra.test(verb)?1:-1)*Number(cantidad)
    if(corregir&&registro.movs.length)registro.movs.pop()
    registro.movs.push(valor)
   }
   registro.t=turnos
   libro=[...libro.filter(z=>z.actor!==actor||!mismas(z.obj,registro.obj)).slice(-7),registro]
   escrito=true;activo=registro;ficha=null
  }
  if(!escrito&&ficha){
   const r=operar(ficha,n)
   if(r)return r
  }
  if(!activo)return null
  if(!elegir.test(n)&&!(/\bcuant[oa]s?\b/.test(n)&&/\b(?:quedan?|quedaron|tienen?|tengo|tenemos|restan?|sobran?|hay|conserva)\b/.test(n)))return null
  const consulta=n.split(/\bcuant[oa]s?\b/).at(-1).trim()
  const h=consulta.match(/^(?:tener|queda|quedan|quedaron|hay|tengo|le|me|tiene|tenemos|sobran|restan|mas|menos|conserva)\b/)?null:consulta.split(' ')[0]
  const partes=consulta.split(' ')
  const quienes=libro.filter(z=>partes.includes(z.actor)).map(z=>z.actor)
  const nombrePedido=consulta.match(/\b(?:tiene|conserva|le quedan a) (?:ahora )?(?:el |la )?([a-zñ]+)$/)?.[1]
  if(nombrePedido&&!['ahora','total','final','hoy'].includes(nombrePedido)&&!libro.some(z=>z.actor===nombrePedido))return null
  const posibles=libro.filter(z=>(!quienes.length||quienes.includes(z.actor))&&(!h||mismas(z.obj,h)))
  if(!posibles.length)return null
  // Para retomar un actor por nombre, el hilo de cantidades anterior
  // conserva tanto el referente como las preguntas elípticas que le siguen.
  if(posibles.length>1&&!escrito&&/\b(?:volviendo|regresando|retomando|volvamos|regresemos|vuelvo|sobre)\b/.test(n)&&libro.some(z=>n.split(' ').includes(z.actor)))return null
  if(posibles.length>1&&!escrito)return pedir('¿De quién y de qué objeto necesitas el saldo?','Varios inventarios posibles.')
  const {base,movs,obj,nombre:dueno}=posibles.at(-1)
  if(!movs.length)return null
  const total=movs.reduce((v,x)=>v+x,base)
  const cuenta=base+movs.map(v=>v<0?' − '+(-v):' + '+v).join('')
  const op=movs.every(x=>x<0)?'Restar':movs.every(x=>x>=0)?'Sumar':'Sumar entradas y restar salidas'
  if(!exacto(total)||movs.slice().reverse().reduce((v,x)=>v-x,total)!==base)return pedir('Hay más salidas que existencias. ¿Falta una entrada?',cuenta)
  if(elegir.test(n)&&/\b(?:sin resolver|no hace falta|solo la operacion)\b/.test(n))return datos(op+'. '+cuenta+'.',op,cuenta,'Usé los signos de cada movimiento.','deducido')
  return datos((elegir.test(n)?op+'. ':'')+dueno+' · '+total+' '+plural(total,obj)+'. '+cuenta+' = '+total+'.',op,cuenta,'Al deshacer los movimientos desde '+total+' recupero el saldo inicial de '+base+'.')
 }
 return {turno,borrar}
}
